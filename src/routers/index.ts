import { Router } from 'express'
import authRouter from './auth.router'

const router = Router()

// API routes
router.use('/auth', authRouter)

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  })
})

export default router

