import { Router } from 'express'
import authRouter from './auth.router'
import characterRouter from './character.router'
import messageRouter from './message.router'
import chatsRouter from './chats.router'
import callRouter from './call.router'
import myAIRouter from './myAI.router'
import generateImageRouter from './generateImage.router'
const router = Router()

// API routes
router.use('/auth', authRouter)
router.use('/characters', characterRouter)
router.use('/messages', messageRouter)
router.use('/chats', chatsRouter)
router.use('/calls', callRouter)
router.use('/my-ai', myAIRouter)
router.use('/generate-image', generateImageRouter)
export default router

