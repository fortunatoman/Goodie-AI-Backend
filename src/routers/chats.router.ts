import { Router } from 'express'
import { createChat, getChats, deleteChat } from '../controllers/chats.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const chatsRouter = Router()

chatsRouter.get('/', authenticateToken, getChats)
chatsRouter.post('/create', authenticateToken, createChat)
chatsRouter.delete('/:chatId', authenticateToken, deleteChat)

export default chatsRouter