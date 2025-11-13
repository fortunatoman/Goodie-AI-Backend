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
                    type: 'user',
                    content: content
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

    // getOrCreateChat: async (content: string, characterId: string, userId: string) => {
    //     try {
    //         // Try to get existing chat
    //         const chat = await chatService.getChat(characterId, userId)
    //         return chat
    //     } catch (error: any) {
    //         // If chat doesn't exist, create it
    //         if (error.code === 'PGRST116') { // Not found error
    //             await chatService.createChat(content, characterId, userId)
    //         }
    //         throw error
    //     }
    // },

    deleteChat: async (chatId: string) => {
        const { data, error } = await supabase
            .from('chats')
            .delete()
            .eq('id', chatId)

        if (error) {
            throw error
        }
        return data
    }
}

