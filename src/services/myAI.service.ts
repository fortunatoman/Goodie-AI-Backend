import supabase from "../config/supabase"

export const myAIService = {
    getMyAI: async (userId: string) => {
        const { data, error } = await supabase
            .from('characters')
            .select('*')
            .eq('created_by', userId)
        if (error) {
            return {
                success: false,
                message: 'Failed to get my AI',
                error: error.message
            }
        }
        return {
            success: true,
            message: 'My AI fetched successfully',
            data: data
        }
    }
}