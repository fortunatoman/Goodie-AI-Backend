import supabase from '../config/supabase'
import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export const messageService = {
    getMessages: async (chatId: string) => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('chat_id', chatId)
            .order('created_at', { ascending: true })

        if (error) {
            throw error
        }
        return data || []
    },

    createMessage: async (messageData: {
        chatId: string
        type: 'ai' | 'user'
        content: string
        timestamp?: string
        isImage?: boolean
        imageUrl?: string
    }) => {
        const { data, error } = await supabase
            .from('messages')
            .insert({
                chat_id: messageData.chatId,
                type: messageData.type,
                content: messageData.content,
                timestamp: messageData.timestamp,
                isImage: messageData.isImage || false,
                imageUrl: messageData.imageUrl || null
            })
            .select()
            .single()

        if (error) {
            throw error
        }
        return data
    },

    deleteMessages: async (chatId: string) => {
        try {
            const { error } = await supabase.from('messages')
                .delete()
                .eq('chat_id', chatId)
                .eq("isImage", false)
            if (error) {
                throw error
            }
            return {
                success: true,
                message: 'Messages deleted successfully'
            }
        } catch (error: any) {
            console.error('Error deleting messages:', error)
            throw new Error(error.message || 'Failed to delete messages')
        }
    },

    generateAIResponse: async (userMessage: string, characterProfile: string, chatHistory: any[] = []) => {
        try {
            // Build conversation history for context
            type MessageRole = 'system' | 'user' | 'assistant'
            const messages: Array<{ role: MessageRole; content: string }> = [
                {
                    role: 'system',
                    content: `You are an AI companion character. Here is your character profile: ${characterProfile}. Stay in character and respond naturally based on this profile.`
                }
            ]

            // Add chat history (last 10 messages for context)
            const recentHistory = chatHistory.slice(-10)
            recentHistory.forEach((msg: any) => {
                if (msg.type === 'user') {
                    messages.push({
                        role: 'user',
                        content: msg.content
                    })
                } else if (msg.type === 'ai') {
                    messages.push({
                        role: 'assistant',
                        content: msg.content
                    })
                }
            })

            // Add current user message
            messages.push({
                role: 'user',
                content: userMessage
            })

            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: messages as any,
                temperature: 0.8,
                max_tokens: 500
            })

            return response.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'
        } catch (error) {
            console.error('Error generating AI response:', error)
            throw error
        }
    }
}

