import { GoogleGenAI, Modality, Chat } from "@google/genai";
import { VideoGenerationConfig, UploadedImage, AudioGenerationConfig } from "../types";

// Chat session singleton for the module
let chatSession: Chat | null = null;

export const getFriendlyErrorMessage = (error: any): string => {
  const msg = (error?.message || error?.toString() || '').toLowerCase();

  // API Key / Auth / Project Errors
  if (msg.includes('requested entity was not found') || msg.includes('404') || msg.includes('not found')) {
    return "No se pudo validar tu API Key o Proyecto. Es posible que la sesión haya expirado. Por favor, intenta conectar tu llave nuevamente.";
  }
  if (msg.includes('403') || msg.includes('permission denied') || msg.includes('api key not valid')) {
    return "Acceso denegado. Verifica que tu API Key sea válida, que tengas la facturación habilitada en Google Cloud y permisos para usar el modelo Veo/Audio.";
  }
  
  // Quota & Billing
  if (msg.includes('429') || msg.includes('quota') || msg.includes('exhausted')) {
    return "Has excedido tu cuota de uso de la API (Error 429). Por favor revisa los límites de tu proyecto en Google Cloud Console o espera unos minutos.";
  }

  // Safety Filters
  if (msg.includes('safety') || msg.includes('blocked') || msg.includes('finishreason')) {
    return "La generación fue detenida por los filtros de seguridad de IA. Intenta suavizar tu prompt.";
  }

  // Network
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('offline')) {
    return "Error de conexión. Por favor verifica tu conexión a internet e inténtalo de nuevo.";
  }

  // Invalid Input
  if (msg.includes('invalid argument') || msg.includes('400')) {
    return "La solicitud no es válida. Revisa los parámetros de entrada.";
  }

  // Default fallback
  return `Ocurrió un error inesperado del sistema: ${msg.substring(0, 150)}${msg.length > 150 ? '...' : ''}`;
};

export const enhancePrompt = async (userInput: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Transforma la siguiente idea breve en un prompt altamente detallado y profesional para un modelo de generación de video por IA (como Google Veo). 
      
      Reglas:
      1. El prompt debe ser en Inglés (optimizado para modelos de video).
      2. Incluye detalles sobre iluminación, estilo de cámara, movimiento, texturas y atmósfera.
      3. No incluyas explicaciones, solo devuelve el prompt final.
      
      Idea original: "${userInput}"`,
    });
    
    return response.text || "No se pudo generar el prompt.";
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    throw error;
  }
};

export const generateCreativePrompt = async (): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Actúa como un director de cine experto en IA. Genera UN solo prompt en Inglés para generar un video impresionante con Google Veo. La idea puede ser de ciencia ficción, naturaleza, fantasía o cinematográfica. Debe ser muy descriptivo, visual y detallado. Devuelve SOLAMENTE el texto del prompt en inglés, sin introducción ni comillas.",
    });
    return response.text || "A cinematic drone shot flying through a bioluminescent forest at night...";
  } catch (error) {
    console.error("Error generating creative prompt:", error);
    throw error;
  }
};

// --- CHAT SERVICES ---

export const sendChatMessage = async (message: string): Promise<string> => {
  // Always create a fresh client to ensure we have the latest key (if user switched it)
  // We check if session exists, but we might need to recreate it if key changed. 
  // For simplicity in this demo, we assume key is consistent or we recreate if null.
  if (!chatSession) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'Eres "VeoMate", un experto cineasta y asistente de IA para la comunidad de creadores de video. Tu tono es amigable, entusiasta y muy útil. Ayudas a los usuarios a crear prompts para video, resolver dudas sobre dirección de arte, sugerir ángulos de cámara y opinar sobre ideas. Habla en español de forma coloquial pero profesional. Mantén las respuestas concisas para un formato de chat.'
      }
    });
  }

  try {
    const response = await chatSession.sendMessage({ message });
    return response.text || "Lo siento, no pude procesar eso.";
  } catch (error) {
    console.error("Chat Error", error);
    // If chat fails (e.g. expired session or key issue), force reset for next time
    chatSession = null;
    throw error;
  }
};

export const resetChatSession = () => {
  chatSession = null;
};


export const checkApiKeySelection = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    return await win.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const openApiKeySelection = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  } else {
    alert("La selección de API Key no está disponible en este entorno.");
  }
};

// --- VIDEO GENERATION ---

export const generateVideo = async (
  prompt: string, 
  config: VideoGenerationConfig,
  image?: UploadedImage
): Promise<string | null> => {
  // CRITICAL: Create a new instance to pick up the user-selected key from window.aistudio flow
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const requestParams: any = {
      model: 'veo-3.1-fast-generate-preview',
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio
      }
    };

    // Add prompt if it exists (Veo can work with just image, but prompt is recommended)
    if (prompt && prompt.trim().length > 0) {
      requestParams.prompt = prompt;
    } else if (!image) {
      throw new Error("Se requiere al menos un prompt de texto o una imagen para generar video.");
    }

    // Add image if provided
    if (image) {
      requestParams.image = {
        imageBytes: image.base64Data,
        mimeType: image.mimeType
      };
    }

    let operation = await ai.models.generateVideos(requestParams);

    // Polling loop
    while (!operation.done) {
      // Wait 5 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
      throw new Error("La operación finalizó pero no se devolvió ninguna URI de video.");
    }

    return videoUri;

  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
};

export const downloadVideoUrl = (uri: string): string => {
  // Append the key for the download link as per documentation
  return `${uri}&key=${process.env.API_KEY}`;
};

// --- IMAGE GENERATION ---

export const generateImage = async (prompt: string, aspectRatio: '1:1' | '16:9' | '4:3' = '16:9'): Promise<string | null> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image', // Or 'gemini-3-pro-image-preview' for higher quality
            contents: {
                parts: [{ text: prompt }],
            },
            config: {
                imageConfig: {
                    aspectRatio: aspectRatio
                }
            }
        });

        // Loop parts to find inlineData
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        
        throw new Error("No image data found in response");

    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
}

// --- AUDIO SERVICES ---

// Helper to convert Base64 PCM to WAV Blob URL
const pcmToWav = (base64Data: string, sampleRate: number = 24000): string => {
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  // Create WAV header
  const buffer = new ArrayBuffer(44 + bytes.length);
  const view = new DataView(buffer);
  
  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // file length
  view.setUint32(4, 36 + bytes.length, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw)
  view.setUint16(20, 1, true);
  // channel count (1 for mono)
  view.setUint16(22, 1, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sampleRate * blockAlign)
  view.setUint32(28, sampleRate * 2, true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, 2, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, bytes.length, true);
  
  // Write PCM samples
  const pcmData = new Uint8Array(buffer, 44);
  pcmData.set(bytes);
  
  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

export const generateAudio = async (
  config: AudioGenerationConfig
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    let response;
    
    if (config.type === 'voice') {
      // Use TTS Model
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: config.prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: config.voiceName || 'Kore' },
            },
          },
        },
      });
    } else {
      // Use Native Audio Model for "Soundscapes/Effects"
      // We explicitly prompt it to generate audio
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        contents: [{ parts: [{ text: `Generate audio for: ${config.prompt}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
        },
      });
    }

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No se generó audio en la respuesta del modelo.");
    }

    // Convert raw PCM to WAV Blob URL
    // Gemini Audio is typically 24kHz mono
    return pcmToWav(base64Audio, 24000);
    
  } catch (error) {
    console.error("Error generating audio:", error);
    throw error;
  }
};