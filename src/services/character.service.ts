import supabase from '../config/supabase'
import OpenAI from 'openai'
import dotenv from 'dotenv'
dotenv.config()

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export const characterService = {
    createCharacter: async (characterData: any, userId: string) => {
        try {
            // Simple, focused prompt for chat and image generation
            const prompt = `Create a character profile with these details:

APPEARANCE: ${characterData.gender || ''}, ${characterData.age || ''} years old, ${characterData.ethnicity || ''}, ${characterData.hairColor || ''} ${characterData.hairStyle || ''} hair, ${characterData.eyeColor || ''} eyes, ${characterData.bodyType || ''} build, ${characterData.style || ''} style, wearing ${characterData.clothing || ''}

PERSONALITY: ${characterData.personality || ''}, ${characterData.voice || ''} voice, works as ${characterData.occupation || ''}, enjoys ${characterData.hobbies || ''}, relationship type: ${characterData.relationship || ''}

Generate:
1. Visual Description: A detailed image prompt describing their appearance for photo generation
2. Chat Profile: Brief personality, communication style, and conversation topics
3. Name: Suggest a fitting name
4. Introduction: A short, catchy one-sentence introduction that combines their occupation and hobbies (e.g., "Passionate dancer and avid gamer, blending rhythm and strategy in every move he makes.")

Format as JSON: { "visualDescription": "...", "chatProfile": "...", "name": "...", "introduction": "..." }`

            const response = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: "You create character profiles. Return valid JSON only with visualDescription (for image generation), chatProfile (for conversations), name, and introduction fields. The introduction should be a short, catchy one-sentence description combining their occupation and hobbies."
                    },
                    { role: "user", content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 1000,
                response_format: { type: "json_object" }
            })
            const characterProfile = JSON.parse(response.choices[0].message.content || '{}')

            // Generate character image using DALL-E
            let imageUrl = ''
            if (characterProfile.visualDescription) {
                try {
                    const resp = await fetch('https://api.deepai.org/api/text2img', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'api-key': process.env.DEEPAI_API_KEY || ''
                        },
                        body: JSON.stringify({
                            text: characterProfile.visualDescription,
                            image_generator_version: "hd",
                            width: "1024",
                            height: "1024",
                        })
                    });

                    const data = await resp.json();
                    console.log(data, 'data')
                    imageUrl = data.share_url || ''
                } catch (imageError) {
                    console.error("Error generating image:", imageError)
                    // Continue without image if generation fails
                }
            }

            const { data, error } = await supabase.from('characters').insert({
                attributes: characterData,
                name: characterProfile.name || 'Character',
                imgPrompt: characterProfile.visualDescription || '',
                chatProfile: characterProfile.chatProfile || '',
                introduction: characterProfile.introduction || '',
                imgUrl: imageUrl,
                created_by: userId
            }).select().single()
            if (error) {
                throw error
            }

            return {
                success: true,
                data: {
                    name: characterProfile.name || 'Character',
                    image: imageUrl,
                    chatProfile: characterProfile.chatProfile || '',
                    introduction: characterProfile.introduction || '',
                    id: data?.id || ''
                }
            }
        } catch (error) {
            console.error("Error creating character", error)
            return { success: false, message: "Error creating character", error: error }
        }
    },
    getCharacters: async () => {
        const { data, error } = await supabase.from('characters').select('*')
        if (error) {
            throw error
        }
        return data.filter((character: any) => character.created_by === null)
    },
    getCharacter: async (id: string) => {
        const { data, error } = await supabase.from('characters').select('*').eq('id', id)
        if (error) {
            throw error
        }
        return data
    },
    updateCharacter: async (id: string, characterData: any) => {
        const { data, error } = await supabase.from('characters').update(characterData).eq('id', id)
        if (error) {
            throw error
        }
        return data
    },
    deleteCharacter: async (id: string) => {
        const { data, error } = await supabase.from('characters').delete().eq('id', id)
        if (error) {
            throw error
        }
        return data
    }
}