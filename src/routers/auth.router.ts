import { Router } from 'express'
import authController from '../controllers/auth.controller'
import { authenticateToken } from '../middleware/auth.middleware'
import {
  registerValidation,
  loginValidation,
  emailValidation,
  passwordValidation
} from '../middleware/validator.middleware'

const router = Router()

// Public routes
router.post('/register', registerValidation, authController.register)
router.post('/login', loginValidation, authController.login)
router.post('/forgot-password', emailValidation, authController.forgotPassword)
router.post('/resend-confirmation', emailValidation, authController.resendConfirmation)

// Token verification route (public endpoint to verify Supabase Google auth token)
router.get('/oauth/verify-token', authController.verifyToken)

// Protected routes
router.post('/logout', authenticateToken, authController.logout)
router.get('/me', authenticateToken, authController.getCurrentUser)
router.post('/reset-password', authenticateToken, passwordValidation, authController.resetPassword)

export default router

