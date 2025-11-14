import { Response } from 'express'
import { AuthRequest } from '../middleware/auth.middleware'
import { callService } from '../services/call.service'

/**
 * Initiate an outgoing call to a character
 */
export const initiateCall = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId, chatId } = req.body
        const userId = req.user?.id

        if (!characterId || !chatId) {
            return res.status(400).json({
                success: false,
                error: 'characterId and chatId are required'
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            })
        }

        const result = await callService.initiateCall(characterId, chatId, userId)

        if (result.success) {
            res.status(200).json(result)
        } else {
            res.status(400).json(result)
        }
    } catch (error: any) {
        console.error('Error in initiateCall controller:', error)
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to initiate call'
        })
    }
}

/**
 * Answer the call (automatically called after 5 seconds)
 */
export const answerCall = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId, chatId } = req.body
        const userId = req.user?.id

        if (!characterId || !chatId) {
            return res.status(400).json({
                success: false,
                error: 'characterId and chatId are required'
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            })
        }

        const result = await callService.answerCall(characterId, chatId, userId)

        if (result.success) {
            res.status(200).json(result)
        } else {
            res.status(400).json(result)
        }
    } catch (error: any) {
        console.error('Error in answerCall controller:', error)
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to answer call'
        })
    }
}

/**
 * Generate AI voice response during call
 */
export const generateVoiceResponse = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId, chatId, userMessage } = req.body
        const userId = req.user?.id

        if (!characterId || !chatId || !userMessage) {
            return res.status(400).json({
                success: false,
                error: 'characterId, chatId, and userMessage are required'
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            })
        }

        const result = await callService.generateVoiceResponse(
            characterId,
            chatId,
            userId,
            userMessage
        )

        if (result.success) {
            res.status(200).json(result)
        } else {
            res.status(400).json(result)
        }
    } catch (error: any) {
        console.error('Error in generateVoiceResponse controller:', error)
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate voice response'
        })
    }
}

/**
 * End the call
 */
export const endCall = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId, chatId } = req.body
        const userId = req.user?.id

        if (!characterId || !chatId) {
            return res.status(400).json({
                success: false,
                error: 'characterId and chatId are required'
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            })
        }

        const result = await callService.endCall(characterId, chatId, userId)

        if (result.success) {
            res.status(200).json(result)
        } else {
            res.status(400).json(result)
        }
    } catch (error: any) {
        console.error('Error in endCall controller:', error)
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to end call'
        })
    }
}

/**
 * Get call status
 */
export const getCallStatus = async (req: AuthRequest, res: Response) => {
    try {
        const { callId } = req.params
        const userId = req.user?.id

        if (!callId) {
            return res.status(400).json({
                success: false,
                error: 'callId is required'
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            })
        }

        const result = await callService.getCallStatus(callId)

        if (result.success) {
            res.status(200).json(result)
        } else {
            res.status(404).json(result)
        }
    } catch (error: any) {
        console.error('Error in getCallStatus controller:', error)
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to get call status'
        })
    }
}

