import { Response } from 'express'
import { chatService } from '../services/chats.service'
import { AuthRequest } from '../middleware/auth.middleware'

export const createChat = async (req: AuthRequest, res: Response) => {
    try {
        const { content, characterId } = req.body
        const userId = req.user?.id // Get user ID from JWT
        const chat = await chatService.createChat(content, characterId, userId)
        if (chat.success) {
            res.status(200).json({ success: true, data: chat.data, message: chat.message })
        } else {
            res.status(500).json({ success: false, message: chat.message })
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to create chat', error: error.message })
    }
}

export const getChats = async (req: AuthRequest, res: Response) => {
    try {
        const chats = await chatService.getChats()
        res.status(200).json({ success: true, data: chats, message: 'Chats fetched successfully' })
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to get chats', error: error.message })
    }
}

export const deleteChat = async (req: AuthRequest, res: Response) => {
    try {
        const { chatId } = req.params
        await chatService.deleteChat(chatId)
        res.status(200).json({ success: true, message: 'Chat deleted successfully' })
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to delete chat', error: error.message })
    }
}

export const getUserCollection = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.id
        const result = await chatService.getUserCollection(userId)
        if (result.success) {
            res.status(200).json({ success: true, data: result.data })
        } else {
            res.status(500).json({ success: false, message: 'Failed to get collection' })
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to get collection', error: error.message })
    }
}