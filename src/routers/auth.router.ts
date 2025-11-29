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
router.get('/oauth/callback', authController.oauthCallback)

// Protected routes
router.post('/logout', authenticateToken, authController.logout)
router.get('/me', authenticateToken, authController.getCurrentUser)
router.post('/reset-password', authenticateToken, passwordValidation, authController.resetPassword)

export default router

