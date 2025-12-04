import { Router } from 'express'
import { generateImage, getImages } from '../controllers/generateImage.controller'
import { authenticateToken } from '../middleware/auth.middleware'

const generateImageRouter = Router()

generateImageRouter.post('/', authenticateToken, generateImage)
generateImageRouter.get('/', authenticateToken, getImages)

export default generateImageRouter