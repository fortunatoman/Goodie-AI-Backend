import { Router } from 'express'
import { createCharacter, getCharacters, getCharacter, updateCharacter, deleteCharacter } from '../controllers/character.controller'
import { verifySupabaseToken } from '../middleware/auth.middleware'

const characterRouter = Router()

characterRouter.get('/', getCharacters)
characterRouter.get('/:id', getCharacter)
characterRouter.post('/', verifySupabaseToken, createCharacter)
characterRouter.put('/:id', verifySupabaseToken, updateCharacter)
characterRouter.delete('/:id', verifySupabaseToken, deleteCharacter)

export default characterRouter