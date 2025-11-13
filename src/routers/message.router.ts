import { Router } from 'express'
import { getMessages, sendMessage, deleteMessages } from '../controllers/message.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const messageRouter = Router()

// All message routes require authentication
// IMPORTANT: /send must come before /:chatId to avoid route conflicts
messageRouter.post('/send', authenticateToken, sendMessage)
messageRouter.get('/:chatId', authenticateToken, getMessages)
messageRouter.delete('/:chatId', authenticateToken, deleteMessages)

export default messageRouter

