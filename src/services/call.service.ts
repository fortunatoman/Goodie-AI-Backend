import supabase from '../config/supabase'
import OpenAI from 'openai'
import { characterService } from './character.service'
import { messageService } from './message.service'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

// In-memory call sessions (can be moved to database if needed)
const activeCalls = new Map<string, {
    callId: string
    characterId: string
    chatId: string
    userId: string
    status: 'calling' | 'active' | 'ended'
    startedAt: Date
    endedAt?: Date
}>()

export const callService = {
    /**
     * Initiate an outgoing call to a character
     */
    initiateCall: async (characterId: string, chatId: string, userId: string) => {
        try {
            // Verify character exists
            const characterData = await characterService.getCharacter(characterId)
            if (!characterData || (Array.isArray(characterData) && characterData.length === 0)) {
                throw new Error('Character not found')
            }

            // Create call session
            const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const callSession = {
                callId,
                characterId,
                chatId,
                userId,
                status: 'calling' as const,
                startedAt: new Date(),
            }

            // Store call session
            activeCalls.set(callId, callSession)

            return {
                success: true,
                data: {
                    callId,
                    status: 'calling',
                    message: 'Call initiated successfully'
                }
            }
        } catch (error: any) {
            console.error('Error initiating call:', error)
            return {
                success: false,
                error: error.message || 'Failed to initiate call'
            }
        }
    },

    /**
     * Answer the call (automatically called after 5 seconds)
     */
    answerCall: async (characterId: string, chatId: string, userId: string) => {
        try {
            // Find active call
            const callSession = Array.from(activeCalls.values()).find(
                call => call.characterId === characterId && 
                        call.chatId === chatId && 
                        call.userId === userId &&
                        call.status === 'calling'
            )

            if (!callSession) {
                throw new Error('Call session not found')
            }

            // Update call status to active
            callSession.status = 'active'
            activeCalls.set(callSession.callId, callSession)

            // Get character data for voice
            const characterData = await characterService.getCharacter(characterId)
            const character = Array.isArray(characterData) && characterData.length > 0 
                ? characterData[0] 
                : (characterData || {})

            // Generate greeting message
            const greeting = await callService.generateCallGreeting(character)

            return {
                success: true,
                data: {
                    callId: callSession.callId,
                    status: 'active',
                    greeting,
                    message: 'Call answered successfully'
                }
            }
        } catch (error: any) {
            console.error('Error answering call:', error)
            return {
                success: false,
                error: error.message || 'Failed to answer call'
            }
        }
    },

    /**
     * Generate AI voice response during call
     */
    generateVoiceResponse: async (
        characterId: string,
        chatId: string,
        userId: string,
        userMessage: string
    ) => {
        try {
            // Verify call is active
            const callSession = Array.from(activeCalls.values()).find(
                call => call.characterId === characterId && 
                        call.chatId === chatId && 
                        call.userId === userId &&
                        call.status === 'active'
            )

            if (!callSession) {
                throw new Error('Call session not found or not active')
            }

            // Get character profile
            const characterData = await characterService.getCharacter(characterId)
            const character = Array.isArray(characterData) && characterData.length > 0
                ? characterData[0]
                : (characterData || {})
            const characterProfile = character?.chatProfile || ''

            // Get chat history for context
            let chatHistory: any[] = []
            try {
                chatHistory = await messageService.getMessages(chatId) || []
            } catch (error) {
                chatHistory = []
            }

            // Generate AI text response
            const aiTextResponse = await messageService.generateAIResponse(
                userMessage,
                characterProfile,
                chatHistory
            )

            // Determine voice based on character gender
            const voice = callService.getCharacterVoice(character?.attributes?.gender)

            // Generate audio from text using OpenAI TTS
            const audioResponse = await openai.audio.speech.create({
                model: 'tts-1',
                voice: voice as 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer',
                input: aiTextResponse,
            })

            // Convert audio to buffer
            const audioBuffer = Buffer.from(await audioResponse.arrayBuffer())
            const audioBase64 = audioBuffer.toString('base64')

            // Save messages to database
            await messageService.createMessage({
                chatId,
                type: 'user',
                content: userMessage,
            })

            await messageService.createMessage({
                chatId,
                type: 'ai',
                content: aiTextResponse,
            })

            return {
                success: true,
                data: {
                    text: aiTextResponse,
                    audio: audioBase64,
                    audioFormat: 'mp3',
                    message: 'Voice response generated successfully'
                }
            }
        } catch (error: any) {
            console.error('Error generating voice response:', error)
            return {
                success: false,
                error: error.message || 'Failed to generate voice response'
            }
        }
    },

    /**
     * End the call
     */
    endCall: async (characterId: string, chatId: string, userId: string) => {
        try {
            // Find active call
            const callSession = Array.from(activeCalls.values()).find(
                call => call.characterId === characterId && 
                        call.chatId === chatId && 
                        call.userId === userId &&
                        (call.status === 'calling' || call.status === 'active')
            )

            if (callSession) {
                // Update call status
                callSession.status = 'ended'
                callSession.endedAt = new Date()
                activeCalls.set(callSession.callId, callSession)

                // Clean up after 1 hour
                setTimeout(() => {
                    activeCalls.delete(callSession.callId)
                }, 3600000) // 1 hour
            }

            return {
                success: true,
                data: {
                    message: 'Call ended successfully'
                }
            }
        } catch (error: any) {
            console.error('Error ending call:', error)
            return {
                success: false,
                error: error.message || 'Failed to end call'
            }
        }
    },

    /**
     * Get call status
     */
    getCallStatus: async (callId: string) => {
        try {
            const callSession = activeCalls.get(callId)
            if (!callSession) {
                throw new Error('Call session not found')
            }

            return {
                success: true,
                data: {
                    callId: callSession.callId,
                    status: callSession.status,
                    startedAt: callSession.startedAt,
                    endedAt: callSession.endedAt,
                }
            }
        } catch (error: any) {
            console.error('Error getting call status:', error)
            return {
                success: false,
                error: error.message || 'Failed to get call status'
            }
        }
    },

    /**
     * Generate a natural call greeting
     */
    generateCallGreeting: async (character: any) => {
        try {
            const characterProfile = character?.chatProfile || ''
            const characterName = character?.name || 'Character'

            const prompt = `Generate a natural, friendly phone call greeting. The character is ${characterName}. 
            Character profile: ${characterProfile}
            Make it sound natural and conversational, like answering a phone call from a friend. Keep it short (1-2 sentences).`

            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: 'You generate natural, conversational phone call greetings. Keep responses short and friendly.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.8,
                max_tokens: 100,
            })

            const greetingText = response.choices[0]?.message?.content || `Hello! This is ${characterName}. How can I help you?`

            // Generate audio for greeting
            const voice = callService.getCharacterVoice(character?.attributes?.gender)
            const audioResponse = await openai.audio.speech.create({
                model: 'tts-1',
                voice: voice as 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer',
                input: greetingText,
            })
            
            const audioBuffer = Buffer.from(await audioResponse.arrayBuffer())
            const audioBase64 = audioBuffer.toString('base64')

            return {
                text: greetingText,
                audio: audioBase64,
                audioFormat: 'mp3',
            }
        } catch (error: any) {
            console.error('Error generating greeting:', error)
            // Return default greeting
            return {
                text: 'Hello! How can I help you today?',
                audio: '',
                audioFormat: 'mp3',
            }
        }
    },

    /**
     * Get voice based on character gender
     */
    getCharacterVoice: (gender?: string): string => {
        // OpenAI TTS voices: alloy, echo, fable, onyx, nova, shimmer
        // Female voices: nova, shimmer
        // Male voices: alloy, echo, fable, onyx
        if (!gender || gender === 'girls') {
            // Default to female voices for 'girls' or undefined
            const femaleVoices = ['nova', 'shimmer']
            return femaleVoices[Math.floor(Math.random() * femaleVoices.length)]
        } else {
            // Use male voices for 'guys' or any other value
            const maleVoices = ['alloy', 'echo', 'fable', 'onyx']
            return maleVoices[Math.floor(Math.random() * maleVoices.length)]
        }
    },
}

