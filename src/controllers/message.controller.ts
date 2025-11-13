import { Response } from 'express'
import { AuthRequest } from '../middleware/auth.middleware'
import { messageService } from '../services/message.service'
import { characterService } from '../services/character.service'
import { chatService } from '../services/chats.service'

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
        const { chatId, content, characterId } = req.body
        console.log(req.body)
        const userId = req.user?.id || req.user?.sub || 'user' // Get user ID from JWT

        // // Ensure chat exists (create if it doesn't)
        // try {
        //     await chatService.getOrCreateChat(chatId, userId, characterId)
        // } catch (error) {
        //     console.error('Error creating/getting chat:', error)
        //     // Continue anyway - chat might not be required if messages table doesn't have foreign key
        // }

        // Get character profile for AI response
        let characterProfile = ''
        if (characterId) {
            try {
                const characterData = await characterService.getCharacter(characterId)
                // characterService.getCharacter returns an array from Supabase
                if (Array.isArray(characterData) && characterData.length > 0) {
                    const char = characterData[0] as any
                    characterProfile = char.chatProfile || ''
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
            content
        })

        // Generate AI response using history before the new message
        const aiResponse = await messageService.generateAIResponse(content, characterProfile, chatHistory)

        // Save AI message
        const aiMessage = await messageService.createMessage({
            chatId,
            type: 'ai',
            content: aiResponse
        })
        
        res.status(200).json({
            success: true,
            data: {
                userMessage,
                aiMessage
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
        await messageService.deleteMessages(chatId)
        res.status(200).json({ success: true, message: 'Messages deleted successfully' })
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to delete messages', error: error.message })
    }
}

