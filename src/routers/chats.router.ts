import { Router } from 'express'
import { createChat, getChats, deleteChat, getUserCollection } from '../controllers/chats.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const chatsRouter = Router()

chatsRouter.get('/', authenticateToken, getChats)
chatsRouter.post('/create', authenticateToken, createChat)
chatsRouter.delete('/:chatId', authenticateToken, deleteChat)
chatsRouter.get('/collection', authenticateToken, getUserCollection)

export default chatsRouter