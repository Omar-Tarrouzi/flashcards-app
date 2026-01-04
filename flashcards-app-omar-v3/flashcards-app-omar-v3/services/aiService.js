// ⚠️ IMPORTANT: Set EXPO_PUBLIC_HF_API_KEY in your .env file
// Get your key from: https://huggingface.co/settings/tokens
const HF_API_KEY = process.env.EXPO_PUBLIC_HF_API_KEY || "";

if (!HF_API_KEY) {
    console.warn("⚠️ HF_API_KEY not set. AI generation will not work.");
}

// Qwen 2.5 7B Instruct - Hugging Face Serverless Router
const MODEL_ID = "Qwen/Qwen2.5-7B-Instruct";

/**
 * Generates flashcards from a given text using Hugging Face's Qwen model.
 * 
 * @param {string} text - The source text to generate flashcards from.
 * @returns {Promise<Array>} - A JSON array of flashcard objects {question, answer}.
 */
export const generateFlashcards = async (text) => {
    try {
        console.log("Generating with Hugging Face (Qwen)...");
        const response = await fetch(
            "https://router.huggingface.co/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${HF_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: MODEL_ID,
                    messages: [
                        {
                            role: "system",
                            content: `You are an expert tutor. Create a JSON array of flashcards from the user text.
                            Format rules:
                            1. Output ONLY valid JSON.
                            2. Array of objects with "question" and "answer" keys.
                            3. No markdown blocks.
                            4. Keep answers concise.`
                        },
                        { role: "user", content: text }
                    ],
                    max_tokens: 1000,
                    temperature: 0.7
                }),
            }
        );

        if (!response.ok) {
            const errText = await response.text();
            if (response.status === 503) {
                throw new Error("Model is loading (503). Please wait 30 seconds and try again.");
            }
            throw new Error(`HF API Error: ${response.status} - ${errText}`);
        }

        const data = await response.json();
        let generatedText = data.choices[0]?.message?.content || "";

        console.log("Raw AI Output:", generatedText.substring(0, 100) + "...");

        // Attempt to clean JSON blocks
        generatedText = generatedText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Extract the JSON array part
        const start = generatedText.indexOf('[');
        const end = generatedText.lastIndexOf(']');

        if (start !== -1 && end !== -1) {
            generatedText = generatedText.substring(start, end + 1);
        }

        try {
            const flashcards = JSON.parse(generatedText);
            if (!Array.isArray(flashcards)) throw new Error("Output is not an array");
            return flashcards;
        } catch (e) {
            console.error("JSON Parse Error:", generatedText);
            throw new Error("AI failed to generate valid JSON. Try shorter text.");
        }

    } catch (error) {
        console.error("HF Generation Error:", error);
        throw error;
    }
};

export const generateFlashcardsFromImage = async (base64Data, mimeType) => {
    throw new Error("Image support is coming in a future update!");
};
