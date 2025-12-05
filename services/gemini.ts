
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, SettingsState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using standard flash for text logic
const TEXT_MODEL = 'gemini-2.5-flash';
// Using standard flash-image for visuals
const IMAGE_MODEL = 'gemini-2.5-flash-image';

export const validateIngredients = async (ingredients: string): Promise<boolean> => {
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Are the following items generally considered food ingredients or edible items safe for cooking? Items: "${ingredients}". Answer with boolean only via schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                isFood: { type: Type.BOOLEAN }
            }
        }
      }
    });
    const result = JSON.parse(response.text || '{"isFood": false}');
    return result.isFood;
  } catch (e) {
    console.error("Validation error", e);
    // If validation fails due to API error, we allow it to proceed to avoid blocking user
    return true; 
  }
};

export const generateRecipeText = async (
  ingredients: string, 
  settings: SettingsState,
  badRecipes: string[]
): Promise<Omit<Recipe, 'id' | 'timestamp' | 'imageBase64' | 'isGenerated'>> => {
  
  const badContext = badRecipes.length > 0 
    ? `Avoid creating recipes similar to these (which the user disliked): ${badRecipes.slice(-5).join(', ')}.`
    : '';

  const preferencesContext = Object.entries(settings.preferences)
    .filter(([_, value]) => value && value !== 'Any' && value !== 'None')
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');

  const prompt = `
    You are Kema, a world-class creative chef. 
    Create a unique, delicious recipe using these ingredients: ${ingredients}.
    
    Constraints:
    - User Allergies (MUST AVOID): ${settings.allergies.join(', ') || 'None'}.
    - User Preferences: ${preferencesContext}.
    - ${badContext}
    
    If the ingredients are insufficient, assume basic pantry staples (oil, salt, pepper, water) are available.
    
    Return a structured JSON object.
  `;

  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          cookTime: { type: Type.STRING },
          servings: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
        }
      }
    }
  });

  const data = JSON.parse(response.text || '{}');
  return {
    title: data.title || 'Mystery Dish',
    description: data.description || 'A delicious creation.',
    cookTime: data.cookTime || '30 mins',
    servings: data.servings || '2 servings',
    ingredients: data.ingredients || [],
    instructions: data.instructions || [],
  };
};

export const generateRecipeImage = async (title: string, description: string): Promise<string> => {
  try {
    const prompt = `A professional, appetizing food photography shot of ${title}. ${description}. 
    High resolution, rustic style, warm lighting, photorealistic, culinary magazine quality. 
    Presented on a beautiful plate.`;

    // Note: responseMimeType is NOT supported for gemini-2.5-flash-image
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: prompt,
    });
    
    // Check all parts for the image
    for (const candidate of response.candidates || []) {
        for (const part of candidate.content.parts || []) {
            if (part.inlineData && part.inlineData.data) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image generated");

  } catch (error) {
    console.error("Image gen error:", error);
    // Return a fallback placeholder if generation fails
    return `https://picsum.photos/800/600?grayscale&blur=2`; 
  }
};
