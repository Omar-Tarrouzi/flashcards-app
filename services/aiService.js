// ⚠️ IMPORTANT: Set EXPO_PUBLIC_HF_API_KEY in your .env file
// Get your key from: https://huggingface.co/settings/tokens
// Debugging Env Vars
console.log("Debug - Env Config:", {
    hasProcessEnv: !!process.env,
    keyLength: process.env.EXPO_PUBLIC_HF_API_KEY ? process.env.EXPO_PUBLIC_HF_API_KEY.length : 0,
    allKeys: Object.keys(process.env).filter(k => k.startsWith('EXPO_PUBLIC'))
});

// Fallback to the known working key if env var fails
const HF_API_KEY = process.env.EXPO_PUBLIC_HF_API_KEY;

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
                            content: `You are a strict JSON generator. You do NOT reply with conversational text.
                            
                            TASK: Generate 15 flashcards based on the user's input (Topic or Notes).
                            
                            RESPONSE FORMAT:
                            You must output ONLY a raw JSON array of objects. Do not wrap in markdown code blocks.
                            
                            EXAMPLE OUTPUT:
                            [
                              {"question": "Who was the first Roman Emperor?", "answer": "Augustus"},
                              {"question": "What is the capital of France?", "answer": "Paris"}
                            ]
                            
                            If the user speaks French, generate the flashcards in French.`
                        },
                        { role: "user", content: `Generate flashcards for: ${text}` }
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
            console.warn("JSON Parse Failed. Attempting fallback parsing...");
            const extracted = extractFlashcardsFromText(generatedText);
            if (extracted.length > 0) {
                console.log("Fallback parsing successful:", extracted.length, "cards found.");
                return extracted;
            }
            console.error("All parsing attempts failed:", generatedText);
            throw new Error("AI generated text instead of data. Please try again.");
        }

    } catch (error) {
        console.error("HF Generation Error:", error);
        throw error;
    }
};

/**
 * Fallback parser to extract flashcards from common AI Markdown formats
 */
const extractFlashcardsFromText = (text) => {
    const cards = [];

    // Strategy 1: Markdown Table (Item | Definition)
    // Matches lines like: "| Term | Definition |" or "**Term** | Definition"
    const tableRegex = /^\|?(.+?)\|(.+?)\|?$/gm;
    let match;
    while ((match = tableRegex.exec(text)) !== null) {
        // Skip header rows (usually contain "Term", "Definition", or separators "---")
        if (match[1].includes('---') || match[1].toLowerCase().includes('term') || match[1].toLowerCase().includes('front')) continue;

        const question = match[1].replace(/\*\*/g, '').trim();
        const answer = match[2].replace(/\*\*/g, '').trim();

        if (question && answer) {
            cards.push({ question, answer });
        }
    }
    if (cards.length > 0) return cards;

    // Strategy 2: Structured Key-Value pairs (**Term:** Definition)
    // Matches: **Term:** value \n **Definition:** value
    const termRegex = /\*\*Term:?\*\*[:\s]*(.+?)\n(?:\*\*Definition:?\*\*[:\s]*)(.+?)(?=\n\n|\n\*\*|$)/gs;
    while ((match = termRegex.exec(text)) !== null) {
        cards.push({
            question: match[1].trim(),
            answer: match[2].trim()
        });
    }
    if (cards.length > 0) return cards;

    // Strategy 3: Numbered Lists (1. Question: Answer)
    const listRegex = /^\d+\.?\s*\*\*?(.+?)\*\*?[:\-]\s*(.+)$/gm;
    while ((match = listRegex.exec(text)) !== null) {
        cards.push({
            question: match[1].trim(),
            answer: match[2].trim()
        });
    }

    return cards;
};

export const generateFlashcardsFromImage = async (base64Data, mimeType) => {
    throw new Error("Image support is coming in a future update!");
};
