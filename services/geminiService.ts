
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MATH_SYSTEM_INSTRUCTION } from "../constants";
import { MathSolution } from "../types";

// Always use process.env.API_KEY directly when initializing.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const solveMathProblem = async (input: string, imageData?: string): Promise<MathSolution> => {
  const ai = getAI();
  const model = 'gemini-3-pro-preview';

  let contents: any;
  if (imageData) {
    contents = {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: imageData.split(',')[1] } },
        { text: `Solve this math problem from the image. If there is text, solve that too: ${input}` }
      ]
    };
  } else {
    contents = input;
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: MATH_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          detectedProblem: { type: Type.STRING },
          hint: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                explanation: { type: Type.STRING },
                expression: { type: Type.STRING }
              },
              required: ["title", "explanation", "expression"]
            }
          },
          finalAnswer: { type: Type.STRING },
          graphData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER }
              }
            }
          }
        },
        required: ["topic", "detectedProblem", "hint", "steps", "finalAnswer"]
      }
    }
  });

  try {
    // Access response.text property directly.
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI response", response.text);
    throw new Error("Invalid math solution format received.");
  }
};

export const generateSpeech = async (text: string): Promise<ArrayBuffer> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data generated");

  return decodeBase64ToArrayBuffer(base64Audio);
};

function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
