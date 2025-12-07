import { GoogleGenAI, Type } from "@google/genai";
import { ParticleConfig, ParticleShape, AIResponse } from "../types";
import { DEFAULT_CONFIG } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateParticleConfig = async (userPrompt: string): Promise<AIResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: `You are a creative coder graphics engine. 
        Your goal is to translate user natural language descriptions (e.g., "Make it look like a firestorm", "Calm blue ocean", "Matrix rain") into a specific JSON configuration for a 3D particle system.
        
        Analyze the sentiment and description to adjust:
        - Colors: Pick a palette that matches the mood.
        - Speed: High for energetic/chaotic, low for calm.
        - Noise: High for chaos, low for organized.
        - Movement Pattern: 
          0: Float (calm, random drifting)
          1: Vortex (tornado, drain, intense spiral)
          2: Explosion (outward burst, big bang)
          3: Wave (rhythmic sine waves, ocean)
          4: Galaxy (The Milky Way. Use this if user asks for space, universe, or galaxy).
        
        IMPORTANT: If the user asks for "Galaxy", "Milky Way", or "Space", you MUST:
        1. Set movementPattern to 4.
        2. Set shape to "SPHERE".
        3. Set noiseStrength to roughly 0.5 to 1.0 (for arm spread).
        4. Set colors to ["#ffddaa", "#ffffff", "#4488ff"] (Gold/White/Blue) to mimic real star temperatures, or let the simulation override it.
        
        Return a JSON object.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            thought: { type: Type.STRING, description: "Brief explanation of the design choices." },
            config: {
              type: Type.OBJECT,
              properties: {
                speed: { type: Type.NUMBER, description: "0.1 to 8.0" },
                noiseStrength: { type: Type.NUMBER, description: "0.0 to 3.0" },
                count: { type: Type.INTEGER, description: "1000 to 15000" },
                colors: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Array of 2-5 hex color strings"
                },
                size: { type: Type.NUMBER, description: "0.05 to 0.5" },
                shape: { type: Type.STRING, enum: [ParticleShape.SPHERE, ParticleShape.CUBE, ParticleShape.TETRAHEDRON] },
                movementPattern: { type: Type.INTEGER, description: "0: Float, 1: Vortex, 2: Explosion, 3: Wave, 4: Galaxy" }
              },
              required: ["speed", "noiseStrength", "count", "colors", "size", "shape", "movementPattern"]
            }
          },
          required: ["thought", "config"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback if AI fails
    return {
      thought: "Failed to connect to the creative mind. Reverting to default.",
      config: DEFAULT_CONFIG
    };
  }
};