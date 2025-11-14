import { Router } from 'express'
import {
    initiateCall,
    answerCall,
    generateVoiceResponse,
    endCall,
    getCallStatus
} from '../controllers/call.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const callRouter = Router()

// All call routes require authentication
callRouter.post('/initiate', authenticateToken, initiateCall)
callRouter.post('/answer', authenticateToken, answerCall)
callRouter.post('/voice-response', authenticateToken, generateVoiceResponse)
callRouter.post('/end', authenticateToken, endCall)
callRouter.get('/:callId/status', authenticateToken, getCallStatus)

export default callRouter

