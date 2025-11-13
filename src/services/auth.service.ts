import { supabase, supabaseAdmin } from '../config/supabase'

export class AuthService {
  /**
   * Register a new user with email and password
   */
  async register(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.FRONTEND_URL}/auth/callback`
        }
      })

      if (error) {
        throw error
      }

      return {
        user: data.user,
        session: data.session
      }
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed')
    }
  }

  /**
   * Login user with email and password
   */
  async login(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        throw error
      }

      return {
        user: data.user,
        session: data.session
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed')
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { message: 'Logged out successfully' }
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed')
    }
  }

  /**
   * Get current user (uses admin SDK for server-side verification)
   */
  async getCurrentUser(token: string) {
    try {
      const { data, error } = await supabaseAdmin.auth.getUser(token)
      if (error || !data?.user) {
        throw new Error('Invalid or expired token')
      }
      return data.user
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get user')
    }
  }

  /**
   * Resend confirmation email
   */
  async resendConfirmationEmail(email: string) {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      })

      if (error) throw error
      return { message: 'Confirmation email sent' }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to resend confirmation email')
    }
  }

  /**
   * Reset password request
   */
  async resetPassword(email: string) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.FRONTEND_URL}/auth/reset-password`
      })

      if (error) throw error
      return { message: 'Password reset email sent' }
    } catch (error: any) {
      throw new Error(error.message || 'Password reset failed')
    }
  }

  /**
   * Update password
   */
  async updatePassword(token: string, newPassword: string) {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error
      return { message: 'Password updated successfully' }
    } catch (error: any) {
      throw new Error(error.message || 'Password update failed')
    }
  }

  /**
   * OAuth sign in (Google, Discord, X/Twitter)
   */
  async oauthSignIn(provider: 'google' | 'discord' | 'twitter') {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${process.env.FRONTEND_URL}/auth/callback`
        }
      })

      if (error) throw error
      return data
    } catch (error: any) {
      throw new Error(error.message || 'OAuth sign in failed')
    }
  }

  /**
   * Verify OTP
   */
  async verifyOtp(email: string, token: string) {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email'
      })

      if (error) throw error
      return data
    } catch (error: any) {
      throw new Error(error.message || 'OTP verification failed')
    }
  }

  /**
   * Verify Supabase token (Google OAuth or any Supabase auth token)
   * Uses admin SDK for server-side verification
   */
  async verifySupabaseToken(token: string) {
    try {
      const { data, error } = await supabaseAdmin.auth.getUser(token)
      if (error || !data?.user) {
        throw new Error('Invalid or expired token')
      }
      return data.user
    } catch (error: any) {
      throw new Error(error.message || 'Token verification failed')
    }
  }
}

export default new AuthService()

