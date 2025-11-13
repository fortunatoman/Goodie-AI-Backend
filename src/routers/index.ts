import { Router } from 'express'
import authRouter from './auth.router'
import characterRouter from './character.router'

const router = Router()

// API routes
router.use('/auth', authRouter)
router.use('/characters', characterRouter)

export default router

