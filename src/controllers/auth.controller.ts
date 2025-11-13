import { Request, Response } from 'express'
import authService from '../services/auth.service'
import { validationResult } from 'express-validator'

export class AuthController {
  /**
   * Register new user
   */
  async register(req: Request, res: Response) {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password } = req.body

      const result = await authService.register(email, password)

      return res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email for confirmation.',
        data: result
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Registration failed'
      })
    }
  }

  /**
   * Login user
   */
  async login(req: Request, res: Response) {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password } = req.body

      const result = await authService.login(email, password)

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      })
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        message: error.message || 'Login failed'
      })
    }
  }

  /**
   * Logout user
   */
  async logout(req: Request, res: Response) {
    try {
      const result = await authService.logout()

      return res.status(200).json({
        success: true,
        message: result.message
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Logout failed'
      })
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(req: Request, res: Response) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        })
      }

      const user = await authService.getCurrentUser(token)

      return res.status(200).json({
        success: true,
        data: user
      })
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        message: error.message || 'Failed to get user'
      })
    }
  }

  /**
   * Resend confirmation email
   */
  async resendConfirmation(req: Request, res: Response) {
    try {
      const { email } = req.body

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        })
      }

      const result = await authService.resendConfirmationEmail(email)

      return res.status(200).json({
        success: true,
        message: result.message
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to resend confirmation'
      })
    }
  }

  /**
   * Request password reset
   */
  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        })
      }

      const result = await authService.resetPassword(email)

      return res.status(200).json({
        success: true,
        message: result.message
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Password reset request failed'
      })
    }
  }

  /**
   * Reset password
   */
  async resetPassword(req: Request, res: Response) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      const { newPassword } = req.body

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        })
      }

      if (!newPassword) {
        return res.status(400).json({
          success: false,
          message: 'New password is required'
        })
      }

      const result = await authService.updatePassword(token, newPassword)

      return res.status(200).json({
        success: true,
        message: result.message
      })
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Password reset failed'
      })
    }
  }

  /**
   * Verify Supabase Google Auth token (or any Supabase auth token)
   */
  async verifyToken(req: Request, res: Response) {
    try {
      const auth = req.headers.authorization
      if (!auth) {
        return res.status(401).json({
          success: false,
          error: 'No authorization header'
        })
      }

      const token = auth.split(' ')[1]
      if (!token) {
        return res.status(401).json({
          success: false,
          error: 'Malformed authorization header'
        })
      }

      const user = await authService.verifySupabaseToken(token)

      return res.status(200).json({
        success: true,
        message: 'Token is valid',
        data: {
          user: {
            id: user.id,
            email: user.email,
            email_verified: user.email_confirmed_at ? true : false,
            user_metadata: user.user_metadata,
            created_at: user.created_at
          }
        }
      })
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        error: error.message || 'Token verification failed'
      })
    }
  }
}

export default new AuthController()

