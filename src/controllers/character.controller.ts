import { Request, Response } from 'express'
import { characterService } from '../services/character.service'
import { AuthRequest } from '../middleware/auth.middleware'

export const createCharacter = async (req: AuthRequest, res: Response) => {
    try {
        const characterData = req.body
        const userId = req.user?.id
        const character = await characterService.createCharacter(characterData, userId)
        if (character.success) {
            res.status(200).json(character)
        } else {
            res.status(500).json({ message: 'Failed to create character', error: character.message || character.error })
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Failed to create character', error: error.message })
    }
}

export const getCharacters = async (req: Request, res: Response) => {
    try {
        const characters = await characterService.getCharacters()
        res.status(200).json(characters)
    } catch (error: any) {
        res.status(500).json({ message: 'Failed to get characters', error: error.message })
    }
}

export const getCharacter = async (req: Request, res: Response) => {
    const { id } = req.params
    try {
        const character = await characterService.getCharacter(id)
        res.status(200).json(character)
    } catch (error: any) {
        res.status(500).json({ message: 'Failed to get character', error: error.message })
    }
}

export const updateCharacter = async (req: Request, res: Response) => {
    const { id } = req.params
    const characterData = req.body
    try {
        const character = await characterService.updateCharacter(id, characterData)
        res.status(200).json(character)
    } catch (error: any) {
        res.status(500).json({ message: 'Failed to update character', error: error.message })
    }
}

export const deleteCharacter = async (req: Request, res: Response) => {
    const { id } = req.params
    try {
        const character = await characterService.deleteCharacter(id)
        res.status(200).json(character)
    } catch (error: any) {
        res.status(500).json({ message: 'Failed to delete character', error: error.message })
    }
}