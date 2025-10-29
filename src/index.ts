import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import config from './config'
import router from './routers'
import { errorHandler, notFoundHandler } from './middleware/error.middleware'

// Load environment variables
dotenv.config()

// Create Express app
const app: Application = express()
const PORT = config.port

// Middleware
app.use(helmet()) // Security headers
app.use(cors({
  origin: config.frontendUrl,
  credentials: true
})) // CORS
app.use(morgan('dev')) // Logging
app.use(express.json()) // Parse JSON bodies
app.use(express.urlencoded({ extended: true })) // Parse URL-encoded bodies

// API Routes
app.use('/api', router)

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Goodie AI API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        me: 'GET /api/auth/me',
        forgotPassword: 'POST /api/auth/forgot-password',
        resetPassword: 'POST /api/auth/reset-password',
        resendConfirmation: 'POST /api/auth/resend-confirmation'
      }
    }
  })
})

// Error handlers (must be last)
app.use(notFoundHandler)
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║                                        ║
  ║       Goodie AI Backend Server         ║
  ║                                        ║
  ║   Port: ${PORT}                        ║
  ║   Environment: ${config.nodeEnv}       ║
  ║   Frontend: ${config.frontendUrl}      ║
  ║                                        ║
  ╚════════════════════════════════════════╝
  `)
  console.log(`📡 Server is running on http://localhost:${PORT}`)
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`)
  console.log(`📚 API Documentation: http://localhost:${PORT}/`)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('Unhandled Promise Rejection:', err)
  process.exit(1)
})

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception:', err)
  process.exit(1)
})

export default app
