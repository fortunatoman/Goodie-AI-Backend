import { Request, Response } from 'express'
import { myAIService } from '../services/myAI.service'
import { AuthRequest } from '../middleware/auth.middleware'

export const getMyAIController = async (req: AuthRequest, res: Response) => {
    try {
        const myAI = await myAIService.getMyAI(req.user?.id)
        if (myAI.success) {
            res.status(200).json({ success: true, data: myAI.data, message: myAI.message })
        } else {
            res.status(500).json({ success: false, message: myAI.message, error: myAI.error })
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to get my AI', error: error.message })
    }
}