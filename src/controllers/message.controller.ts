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
        const { chatId, content, characterId, timestamp } = req.body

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
            content,
            timestamp
        })

        // Generate AI response using history before the new message
        const aiResponse = await messageService.generateAIResponse(content, characterProfile, chatHistory)

        // Save AI message
        const aiMessage = await messageService.createMessage({
            chatId,
            type: 'ai',
            content: aiResponse,
            timestamp: new Date().toISOString()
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
