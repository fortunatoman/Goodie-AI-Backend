import { Router } from 'express'
import authRouter from './auth.router'
import characterRouter from './character.router'
import messageRouter from './message.router'
import chatsRouter from './chats.router'

const router = Router()

// API routes
router.use('/auth', authRouter)
router.use('/characters', characterRouter)
router.use('/messages', messageRouter)
router.use('/chats', chatsRouter)

export default router

