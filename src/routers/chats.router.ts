import { Router } from 'express'
import { createChat, getChats } from '../controllers/chats.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const chatsRouter = Router()

chatsRouter.get('/', authenticateToken, getChats)
chatsRouter.post('/create', authenticateToken, createChat)

export default chatsRouter