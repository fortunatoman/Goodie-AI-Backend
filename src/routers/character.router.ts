import { Router } from 'express'
import { createCharacter, getCharacters, getCharacter, updateCharacter, deleteCharacter } from '../controllers/character.controller'

const characterRouter = Router()

characterRouter.post('/', createCharacter)
characterRouter.get('/', getCharacters)
characterRouter.get('/:id', getCharacter)
characterRouter.put('/:id', updateCharacter)
characterRouter.delete('/:id', deleteCharacter)

export default characterRouter