import supabase from '../config/supabase'

export const chatService = {
    getChats: async () => {
        const { data, error } = await supabase
            .from('chats')
            .select('*, messages(*), characters(*)')

        if (error) {
            return {
                success: false,
                message: 'Failed to get chats',
                error: error.message
            }
        }
        return {
            success: true,
            message: 'Chats fetched successfully',
            data: data
        }
    },

    createChat: async (content: string, characterId: string, userId: string) => {
        try {
            const { data: chatExistsData } = await supabase
                .from('chats')
                .select('*')
                .eq('character_id', characterId)
                .eq('user_id', userId)
                .single()
            if (chatExistsData) {
                return {
                    success: true,
                    message: 'Chat already exists'
                }
            }
            const { data, error } = await supabase
                .from('chats')
                .insert({
                    character_id: characterId,
                    user_id: userId
                })
                .select()
                .single()
            if (error) {
                throw error
            }

            const { error: chatError } = await supabase
                .from('messages')
                .insert({
                    chat_id: data.id,
                    type: 'ai',
                    content: content,
                    timestamp: new Date().toISOString()
                })
                .select()
                .single()

            if (chatError) {
                throw chatError
            }
            return {
                success: true,
                message: 'Chat created successfully',
                data: data
            }
        } catch (error) {
            console.error('Error creating chat:', error)
            throw error
        }
    },

    deleteChat: async (chatId: string) => {
        try {
            const { error: messagesError } = await supabase
                .from('messages')
                .delete()
                .eq('chat_id', chatId)
            if (messagesError) {
                throw messagesError
            }
            const { error } = await supabase
                .from('chats')
                .delete()
                .eq('id', chatId)

            if (error) {
                throw error
            }
            return {
                success: true,
                message: 'Chat deleted successfully',
            }
        } catch (error: any) {
            console.error('Error deleting chat:', error)
            throw new Error(error.message || 'Failed to delete chat')
        }
    },

    getUserCollection: async (userId: string) => {
        try {
            // Get all chats for the user with character info
            const { data: chats, error: chatsError } = await supabase
                .from('chats')
                .select('character_id, characters(*), id')
                .eq('user_id', userId)

            if (chatsError) {
                console.error('Error fetching chats:', chatsError)
                throw chatsError
            }

            if (!chats || chats.length === 0) {
                return {
                    success: true,
                    data: []
                }
            }

            console.log('Found chats:', chats.length)

            // Get unique characters with all their chat IDs (in case user has multiple chats with same character)
            const characterMap = new Map()
            chats.forEach((chat: any) => {
                const character = chat.characters
                if (character) {
                    if (!characterMap.has(character.id)) {
                        characterMap.set(character.id, { character, chatIds: [chat.id] })
                    } else {
                        // Add chat ID if not already present
                        const existing = characterMap.get(character.id)
                        if (!existing.chatIds.includes(chat.id)) {
                            existing.chatIds.push(chat.id)
                        }
                    }
                }
            })

            const characters = Array.from(characterMap.values())
            console.log('Unique characters:', characters.length)

            // For each character, get their generated images from both images table and messages table
            const charactersWithImages = await Promise.all(
                characters.map(async ({ character, chatIds }: any) => {
                    // Get images from images table
                    // const { data: imagesFromTable, error: imagesError } = await supabase
                    //     .from('images')
                    //     .select('image_url, created_at')
                    //     .eq('character_id', character.id)
                    //     .eq('user_id', userId)
                    //     .order('created_at', { ascending: false })

                    // if (imagesError) {
                    //     console.error('Error fetching images from table for character:', character.id, imagesError)
                    // }

                    // Also get images from messages table (image messages) - check all chats for this character
                    let allImageMessages: any[] = []
                    for (const chatId of chatIds) {
                        const { data: imageMessages, error: messagesError } = await supabase
                            .from('messages')
                            .select('imageUrl, created_at')
                            .eq('chat_id', chatId)
                            .eq('isImage', true)
                            .not('imageUrl', 'is', null)
                            .order('created_at', { ascending: false })

                        if (messagesError) {
                            console.error('Error fetching image messages for chat:', chatId, messagesError)
                        } else if (imageMessages) {
                            allImageMessages = allImageMessages.concat(imageMessages)
                        }
                    }

                    // Combine images from both sources, removing duplicates
                    const allImages = new Map()
                    
                    // Add images from images table
                    // if (imagesFromTable) {
                    //     imagesFromTable.forEach((img: any) => {
                    //         if (img.image_url && !allImages.has(img.image_url)) {
                    //             allImages.set(img.image_url, img)
                    //         }
                    //     })
                    // }

                    // Add images from messages table
                    if (allImageMessages && allImageMessages.length > 0) {
                        allImageMessages.forEach((msg: any) => {
                            if (msg.imageUrl && !allImages.has(msg.imageUrl)) {
                                allImages.set(msg.imageUrl, { imageUrl: msg.imageUrl, created_at: msg.created_at })
                            }
                        })
                    }

                    const uniqueImages = Array.from(allImages.values())
                        .sort((a: any, b: any) => {
                            const dateA = new Date(a.created_at).getTime()
                            const dateB = new Date(b.created_at).getTime()
                            return dateB - dateA // Newest first
                        })
                        .map((img: any) => img.imageUrl)

                    console.log(`Character ${character.name} (${character.id}): ${uniqueImages.length} images`)

                    return {
                        id: character.id,
                        name: character.name,
                        avatar: character.imgUrl,
                        images: uniqueImages
                    }
                })
            )

            // Filter out characters with no images
            const charactersWithImagesOnly = charactersWithImages.filter((char: any) => char.images.length > 0)
            console.log('Characters with images:', charactersWithImagesOnly.length)

            return {
                success: true,
                data: charactersWithImagesOnly
            }
        } catch (error: any) {
            console.error('Error getting user collection:', error)
            throw new Error(error.message || 'Failed to get user collection')
        }
    }
}

