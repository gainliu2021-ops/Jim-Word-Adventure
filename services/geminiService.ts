import { GoogleGenAI, Type } from "@google/genai";
import { GameMode, QuizQuestion } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates quiz questions based on a list of words using Gemini.
 */
export const generateGameContent = async (
  words: string[],
  mode: GameMode
): Promise<QuizQuestion[]> => {
  
  if (words.length === 0) return [];

  const wordsToProcess = words;

  const prompt = `
    Generate a strictly structured JSON response for a vocabulary game for kids.
    The words to test are: ${wordsToProcess.join(", ")}.
    
    For each word, generate a quiz question based on the mode: ${mode}.
    
    - If mode is DEFINITION: Provide a kid-friendly definition as 'questionText'. Options should be the target word and 3 distractors.
    - If mode is FILL_BLANK: Provide a sentence with the word replaced by '______' as 'questionText'. Options should be the target word and 3 distractors.
    - If mode is SYNONYM_ANTONYM: 'questionText' should be "What is a synonym for [Word]?" or "What is the opposite of [Word]?". Options should be the correct answer and 3 distractors.
    
    - If mode is LETTER_BLOCKS: Provide the definition as 'questionText'. The 'correctAnswer' is the word itself. You still need to provide 3 random 'distractors' just to keep the JSON structure consistent, but they won't be used.
    
    - If mode is TRUE_FALSE:
      For each word, randomly choose to either:
      1. Match the word with its CORRECT definition.
      2. Match the word with an INCORRECT definition (from a totally different word).
      
      Set 'displayedWord' to the word being tested.
      Set 'questionText' to the definition you chose (correct or incorrect).
      Set 'correctAnswer' to exactly "True" if they match, or "False" if they don't.
      Set 'options' to ["True", "False"].
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              questionText: { type: Type.STRING },
              displayedWord: { type: Type.STRING, description: "Only used for True/False mode" },
              correctAnswer: { type: Type.STRING, description: "For True/False this is True or False. For others it is the answer." },
              distractors: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              explanation: { type: Type.STRING }
            },
            required: ["word", "questionText", "correctAnswer", "distractors", "explanation"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return rawData.map((item: any, index: number) => {
      let allOptions: string[] = [];

      if (mode === GameMode.TRUE_FALSE) {
        allOptions = ["True", "False"];
      } else {
        allOptions = [...item.distractors, item.correctAnswer];
        // Shuffle options
        for (let i = allOptions.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
        }
      }

      return {
        id: `q-${index}-${Date.now()}`,
        type: mode,
        questionText: item.questionText,
        correctAnswer: item.correctAnswer,
        displayedWord: item.displayedWord, // Special field for True/False
        options: allOptions,
        explanation: item.explanation
      };
    });

  } catch (error) {
    console.error("Gemini generation failed:", error);
    return wordsToProcess.map((w, i) => ({
      id: `err-${i}`,
      type: mode,
      questionText: `What is the meaning of ${w}? (AI Error)`,
      correctAnswer: w,
      options: [w, "Error", "Retry", "Later"].sort(() => Math.random() - 0.5),
      explanation: "Please check your API Key."
    }));
  }
};

// Removed generateWordImage logic as it is no longer used in the new game modes
export const generateWordImage = async (word: string): Promise<string | null> => {
  return null; 
};