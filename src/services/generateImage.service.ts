import supabase from "../config/supabase";

export const generateImageService = {
    generateImage: async (userId: string, characterId: string, prompt: string) => {
        try {
            console.log("generateImage params:", { userId, characterId, prompt });

            const { data, error } = await supabase
                .from("characters")
                .select("*")
                .eq("id", characterId)
                .limit(1);

            if (error) {
                console.error("Supabase error:", error);
                return {
                    success: false,
                    error,
                    message: "Failed to generate an image (Supabase error).",
                };
            }

            const character = data?.[0];
            if (!character?.imgUrl) {
                return {
                    success: false,
                    error: null,
                    message: "Character or imgUrl not found.",
                };
            }

            const resp = await fetch('https://api.deepai.org/api/image-editor', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': process.env.DEEPAI_API_KEY || ''
                },
                body: JSON.stringify({
                    image: character.imgUrl,    
                    text: prompt,
                    image_generator_version: "genius",
                })
            });

            const imageResponse = await resp.json();
            console.log(imageResponse, 'imageResponse');
            await supabase.from('images').insert({
                image_url: imageResponse.share_url,
                user_id: userId,
                character_id: characterId,
                prompt: prompt,
            });

            return {
                success: true,
                imageUrl: imageResponse.share_url,
                message: "Image generated successfully.",
            };
        } catch (err) {
            console.error("generateImage unexpected error:", err);
            return {
                success: false,
                error: err,
                message: "Failed to generate an image (unexpected error).",
            };
        }
    },

    getImages: async (userId: string, characterId?: string) => {
        try {
            let query = supabase
                .from("images")
                .select("*")
                .eq("user_id", userId)
                .order("created_at", { ascending: false });

            if (characterId) {
                query = query.eq("character_id", characterId);
            }

            const { data, error } = await query;

            if (error) {
                console.error("Supabase error:", error);
                return {
                    success: false,
                    error,
                    message: "Failed to fetch images (Supabase error).",
                    images: [],
                };
            }

            return {
                success: true,
                images: data || [],
                message: "Images fetched successfully.",
            };
        } catch (err) {
            console.error("getImages unexpected error:", err);
            return {
                success: false,
                error: err,
                message: "Failed to fetch images (unexpected error).",
                images: [],
            };
        }
    }
};
