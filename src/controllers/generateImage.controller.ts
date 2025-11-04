import { Response } from 'express'
import { AuthRequest } from "../middleware/auth.middleware";
import { generateImageService } from '../services/generateImage.service'

export const generateImage = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId, prompt, count } = req.body;
        const user = req.user;
        const generatedImage = await generateImageService.generateImage(user.id, characterId, prompt)
        if (generatedImage.success) {
            res.status(200).json({ success: true, imageUrl: generatedImage.imageUrl, message: generatedImage.message })
        } else {
            res.status(500).json({ success: false, message: generatedImage.message })
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to generate an image' })
    }
}

export const getImages = async (req: AuthRequest, res: Response) => {
    try {
        const { characterId } = req.query;
        const user = req.user;
        const result = await generateImageService.getImages(user.id, characterId as string | undefined)
        if (result.success) {
            res.status(200).json({ success: true, images: result.images, message: result.message })
        } else {
            res.status(500).json({ success: false, message: result.message, images: [] })
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch images', images: [] })
    }
}