
import { GoogleGenAI } from "@google/genai";
import { MoodEntry } from "../types";
import { MOODS } from "../constants";

export const getMoodInsight = async (entries: MoodEntry[]): Promise<string> => {
  if (!process.env.API_KEY) return "Set an API key to get personalized insights!";
  
  const recentEntries = entries.slice(-7);
  const moodHistory = recentEntries.map(e => MOODS[e.mood].label).join(", ");
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `I am a cute mood tracker app. My user has had these moods recently: ${moodHistory}. 
  Write a very short (2 sentence max), extremely cute, encouraging, and supportive message for them using cat-themed puns if possible. Keep it sweet and soft.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a tiny, cute, supportive digital cat named Purr-cy.",
      }
    });
    return response.text || "You're doing great, meow!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "You're paws-itively amazing! Keep going! 🐾";
  }
};
