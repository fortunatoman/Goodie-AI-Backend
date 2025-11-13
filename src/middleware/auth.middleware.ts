import { Request, Response, NextFunction } from 'express'
import { supabaseAdmin } from '../config/supabase'

export interface AuthRequest extends Request {
  user?: any
}

/**
 * Middleware to verify Supabase JWT token (uses admin SDK)
 * This is the recommended approach for server-side token verification
 */
export const verifySupabaseToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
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

    // Use server SDK (admin) to fetch user from token
    const { data, error } = await supabaseAdmin.auth.getUser(token)
    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      })
    }

    // Attach user to request and continue
    req.user = data.user
    next()
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      error: 'Authentication failed'
    })
  }
}

/**
 * Middleware to verify JWT token (alias for verifySupabaseToken for backward compatibility)
 */
export const authenticateToken = verifySupabaseToken

/**
 * Middleware to check if user is admin
 */
export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    })
  }
  next()
}

export default { verifySupabaseToken, authenticateToken, isAdmin }

