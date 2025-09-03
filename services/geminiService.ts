
import { GoogleGenAI, Modality } from '@google/genai';
import type { EditedImageResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Parses a data URL to extract the MIME type and base64 data.
 * @param dataUrl The data URL string (e.g., "data:image/png;base64,...").
 * @returns An object containing the mimeType and base64 data, or null if parsing fails.
 */
function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1],
    data: match[2],
  };
}

export const editImageWithGemini = async (
  imageDataUrl: string,
  prompt: string
): Promise<EditedImageResult> => {
  const imageParts = parseDataUrl(imageDataUrl);

  if (!imageParts) {
    throw new Error('Invalid image data URL format.');
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageParts.data,
              mimeType: imageParts.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let editedImage: string | null = null;
    let textResponse: string | null = null;

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes = part.inlineData.data;
          const mimeType = part.inlineData.mimeType;
          editedImage = `data:${mimeType};base64,${base64ImageBytes}`;
        } else if (part.text) {
          textResponse = (textResponse || '') + part.text;
        }
      }
    }
    
    return { editedImage, textResponse };

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to communicate with the AI model. Please check your prompt or try again later.');
  }
};
