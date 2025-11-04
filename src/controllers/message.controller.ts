import { Response } from 'express'
import { AuthRequest } from '../middleware/auth.middleware'
import { messageService } from '../services/message.service'
import { characterService } from '../services/character.service'
import supabase from '../config/supabase'

export const getMessages = async (req: AuthRequest, res: Response) => {
    try {
        const { chatId } = req.params
        // Return empty array if no messages exist (don't error)
        const messages = await messageService.getMessages(chatId)
        res.status(200).json({ success: true, data: messages || [] })
    } catch (error: any) {
        // If it's a "not found" error, return empty array instead of error
        if (error.code === 'PGRST116' || error.message?.includes('not found')) {
            return res.status(200).json({ success: true, data: [] })
        }
        res.status(500).json({ success: false, message: 'Failed to get messages', error: error.message })
    }
}

export const sendMessage = async (req: AuthRequest, res: Response) => {
    try {
        const { chatId, content, characterId, timestamp } = req.body
        const userId = req.user.id

        // Get character data for AI response and image generation
        let characterProfile = ''
        let characterImgUrl = ''
        if (characterId) {
            try {
                const characterData = await characterService.getCharacter(characterId)
                // characterService.getCharacter returns an array from Supabase
                if (Array.isArray(characterData) && characterData.length > 0) {
                    const char = characterData[0] as any
                    characterProfile = char.chatProfile || ''
                    characterImgUrl = char.imgUrl || ''
                }
            } catch (error) {
                console.error('Error fetching character:', error)
                // Continue without character profile if fetch fails
            }
        }

        // Get chat history for context (before adding the new user message)
        let chatHistory: any[] = []
        try {
            chatHistory = await messageService.getMessages(chatId) || []
        } catch (error) {
            // If no messages exist yet, that's fine - use empty array
            chatHistory = []
        }

        // Save user message
        const userMessage = await messageService.createMessage({
            chatId,
            type: 'user',
            content,
            timestamp
        })

        // Check if user is asking for a photo
        const isPhotoRequest = messageService.detectPhotoRequest(content)
        console.log('Photo request detection:', { content, isPhotoRequest, hasCharacterImg: !!characterImgUrl })
        let imageMessage = null

        // Generate image if photo is requested
        if (isPhotoRequest && characterImgUrl) {
            try {
                console.log('Photo request detected, generating image...')
                const imagePrompt = messageService.extractImagePrompt(content, chatHistory)
                console.log('Image prompt:', imagePrompt)
                const imageResult = await messageService.generateImageFromChat(characterImgUrl, imagePrompt)
                
                if (imageResult.success && imageResult.imageUrl) {
                    console.log('Image generated successfully:', imageResult.imageUrl)
                    // Save image message
                    imageMessage = await messageService.createMessage({
                        chatId,
                        type: 'ai',
                        content: 'Here\'s the photo you requested!',
                        timestamp: new Date().toISOString(),
                        isImage: true,
                        imageUrl: imageResult.imageUrl
                    })
                } else {
                    console.error('Image generation failed:', imageResult.error)
                }
            } catch (imageError) {
                console.error('Error generating image from chat:', imageError)
                // Continue with text response even if image generation fails
            }
        } else if (isPhotoRequest && !characterImgUrl) {
            console.log('Photo requested but character image not found. CharacterId:', characterId)
        }

        let aiMessage = null
        if (!isPhotoRequest) {
            const aiResponse = await messageService.generateAIResponse(content, characterProfile, chatHistory, isPhotoRequest && !!characterImgUrl)
            aiMessage = await messageService.createMessage({
                chatId,
                type: 'ai',
                content: aiResponse,
                timestamp: new Date().toISOString()
            })
        }
        // Generate AI response using history before the new message
        // Pass isPhotoRequest flag so AI knows to respond positively about sending photo
        // Pass true if photo was requested AND we have character image (even if generation failed, AI should be positive)

        
        res.status(200).json({
            success: true,
            data: {
                userMessage,
                aiMessage,
                imageMessage
            }
        })
    } catch (error: any) {
        console.error('Error sending message:', error)
        res.status(500).json({ success: false, message: 'Failed to send message', error: error.message })
    }
}

export const deleteMessages = async (req: AuthRequest, res: Response) => {
    try {
        const { chatId } = req.params
        const result = await messageService.deleteMessages(chatId)
        if (result.success) {
            res.status(200).json({ success: true, message: result.message })
        } else {
            res.status(500).json({ success: false, message: result.message })
        }
    } catch (error: any) {
        console.error('Error deleting messages:', error)
        res.status(500).json({ success: false, message: 'Failed to delete messages', error: error.message })
    }
}
