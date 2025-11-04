import supabase from '../config/supabase'
import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export const messageService = {
    getMessages: async (chatId: string) => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('chat_id', chatId)
            .order('created_at', { ascending: true })

        if (error) {
            throw error
        }
        return data || []
    },

    createMessage: async (messageData: {
        chatId: string
        type: 'ai' | 'user'
        content: string
        timestamp?: string
        isImage?: boolean
        imageUrl?: string
    }) => {
        const { data, error } = await supabase
            .from('messages')
            .insert({
                chat_id: messageData.chatId,
                type: messageData.type,
                content: messageData.content,
                timestamp: messageData.timestamp,
                isImage: messageData.isImage || false,
                imageUrl: messageData.imageUrl || null
            })
            .select()
            .single()

        if (error) {
            throw error
        }
        return data
    },

    deleteMessages: async (chatId: string) => {
        try {
            const { error } = await supabase.from('messages')
                .delete()
                .eq('chat_id', chatId)
                .eq("isImage", false)
            if (error) {
                throw error
            }
            return {
                success: true,
                message: 'Messages deleted successfully'
            }
        } catch (error: any) {
            console.error('Error deleting messages:', error)
            throw new Error(error.message || 'Failed to delete messages')
        }
    },

    // Detect if user is asking for a photo
    detectPhotoRequest: (userMessage: string): boolean => {
        const lowerMessage = userMessage.toLowerCase().trim()
        
        // Photo-related keywords
        const photoKeywords = ['photo', 'photos', 'picture', 'pictures', 'image', 'images', 'pic', 'pics', 'snap', 'snapshot']
        
        // Check for direct photo keywords first (most common case)
        const hasPhotoKeyword = photoKeywords.some(keyword => lowerMessage.includes(keyword))
        
        // If message contains photo keyword, it's likely a photo request
        // Common patterns: "send me your photo", "please send photo", "photo please", etc.
        if (hasPhotoKeyword) {
            // Check for common request patterns
            const requestPatterns = [
                /(can|could|will|would)\s+you\s+(show|send|generate|create|make|take|give).*(photo|picture|image)/i,
                /(show|send|give)\s+(me\s+)?(your\s+)?(a\s+)?(photo|picture|image)/i,
                /(please\s+)?(send|show|give)\s+(me\s+)?(your\s+)?(a\s+)?(photo|picture|image)/i,
                /(i\s+)?(want|need|would like)\s+(a\s+)?(photo|picture|image)/i,
                /(photo|picture|image)\s+(please|now|here)/i,
                /(your|a|the)\s+(photo|picture|image)/i
            ]
            
            const matchesPattern = requestPatterns.some(pattern => pattern.test(lowerMessage))
            
            // If it's a short message with photo keyword, likely a request
            if (lowerMessage.length < 50 && hasPhotoKeyword) {
                return true
            }
            
            // If it matches a pattern, it's a request
            if (matchesPattern) {
                return true
            }
            
            // Check for action keywords near photo keywords
            const actionKeywords = ['show', 'send', 'generate', 'create', 'make', 'take', 'give', 'share', 'please']
            const hasActionNearPhoto = actionKeywords.some(action => {
                const actionIndex = lowerMessage.indexOf(action)
                if (actionIndex === -1) return false
                // Check if photo keyword appears within 30 characters of action
                const searchArea = lowerMessage.substring(Math.max(0, actionIndex - 10), actionIndex + 30)
                return photoKeywords.some(photo => searchArea.includes(photo))
            })
            
            return hasActionNearPhoto
        }
        
        return false
    },

    // Extract prompt from user message for image generation
    extractImagePrompt: (userMessage: string, chatHistory: any[] = []): string => {
        let prompt = userMessage.trim()
        
        // Remove common request phrases and patterns
        prompt = prompt
            .replace(/^(can you|could you|will you|would you|please|show me|send me|give me|generate|create|make|take a|snap|i want|i need|i would like)\s*/i, '')
            .replace(/\s*(a\s+)?(photo|picture|image|pic|snapshot|photo of|picture of|image of)\s*/gi, '')
            .replace(/\s*(of\s+me|of\s+you|of\s+us)\s*/gi, '')
            .replace(/\?+$/, '') // Remove trailing question marks
            .trim()

        // If prompt is too short or generic, try to extract meaningful content
        if (prompt.length < 10 || /^(you|me|us|this|that|here|there)$/i.test(prompt)) {
            // Try to extract context from recent conversation
            const recentMessages = chatHistory.slice(-5).reverse()
            for (const msg of recentMessages) {
                if (msg.type === 'user' && msg.content && msg.content.length > 15) {
                    // Use recent user message as context, but clean it up
                    let contextPrompt = msg.content
                        .replace(/\?+$/, '')
                        .substring(0, 150)
                        .trim()
                    
                    if (contextPrompt.length > 10) {
                        prompt = contextPrompt
                        break
                    }
                }
            }
            
            // If still no good prompt, use a natural default
            if (prompt.length < 10) {
                prompt = 'standing naturally, smiling, looking at camera'
            }
        }

        // Ensure prompt is not too long (DeepAI has limits)
        if (prompt.length > 200) {
            prompt = prompt.substring(0, 200).trim()
        }

        return prompt
    },

    // Generate image from chat context
    generateImageFromChat: async (characterImgUrl: string, prompt: string): Promise<{ success: boolean; imageUrl?: string; error?: string }> => {
        try {
            if (!characterImgUrl) {
                return {
                    success: false,
                    error: 'Character image not found'
                }
            }

            const resp = await fetch('https://api.deepai.org/api/image-editor', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': process.env.DEEPAI_API_KEY || ''
                },
                body: JSON.stringify({
                    image: characterImgUrl,
                    text: prompt,
                    image_generator_version: "genius",
                })
            })

            if (!resp.ok) {
                const errorText = await resp.text()
                console.error('DeepAI API error:', errorText)
                return {
                    success: false,
                    error: `Failed to generate image: ${resp.status} ${resp.statusText}`
                }
            }

            const imageResponse = await resp.json()
            console.log('Image generated from chat:', imageResponse)

            return {
                success: true,
                imageUrl: imageResponse.share_url
            }
        } catch (error: any) {
            console.error('Error generating image from chat:', error)
            return {
                success: false,
                error: error.message || 'Failed to generate image'
            }
        }
    },

    generateAIResponse: async (userMessage: string, characterProfile: string, chatHistory: any[] = [], isPhotoRequest: boolean = false) => {
        try {
            // Build conversation history for context
            type MessageRole = 'system' | 'user' | 'assistant'
            
            // Modify system prompt if photo is being generated
            let systemPrompt = `You are an AI companion character. Here is your character profile: ${characterProfile}. Stay in character and respond naturally based on this profile.`
            
            if (isPhotoRequest) {
                systemPrompt += ` IMPORTANT: The user has requested a photo from you. You CAN and WILL send them a photo. You have photos to share. Respond enthusiastically and positively, saying something like "Of course! Here's a photo for you!" or "I'd love to share a photo with you!" Do NOT say you don't have photos or can't send photos. You are sending them a photo right now.`
            }
            
            const messages: Array<{ role: MessageRole; content: string }> = [
                {
                    role: 'system',
                    content: systemPrompt
                }
            ]
            // Add chat history (last 10 messages for context)
            const recentHistory = chatHistory.slice(-10)
            recentHistory.forEach((msg: any) => {
                if (msg.type === 'user') {
                    messages.push({
                        role: 'user',
                        content: msg.content
                    })
                } else if (msg.type === 'ai') {
                    messages.push({
                        role: 'assistant',
                        content: msg.content
                    })
                }
            })

            // Add current user message
            messages.push({
                role: 'user',
                content: userMessage
            })

            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: messages as any,
                temperature: 0.8,
                max_tokens: 500
            })

            return response.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'
        } catch (error) {
            console.error('Error generating AI response:', error)
            throw error
        }
    }
}

