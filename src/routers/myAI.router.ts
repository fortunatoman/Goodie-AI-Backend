import { Router } from 'express'
import { authenticateToken } from '../middleware/auth.middleware'
import { getMyAIController } from '../controllers/myAI.controller'

const myAIRouter = Router()

myAIRouter.get('/', authenticateToken, getMyAIController)
// myAIRouter.post('/', authenticateToken, createMyAI)
// myAIRouter.put('/:id', authenticateToken, updateMyAI)
// myAIRouter.delete('/:id', authenticateToken, deleteMyAI)

export default myAIRouter