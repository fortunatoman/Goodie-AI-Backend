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
    }
}

