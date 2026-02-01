
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Language, AdvisoryResult, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY as string });

// Audio state management
let currentAudioSource: AudioBufferSourceNode | null = null;
let currentAudioCtx: AudioContext | null = null;

const ADVISORY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    problem: { type: Type.STRING, description: "Clear name of the detected disease or pest." },
    reason: { type: Type.STRING, description: "Why it happened (e.g. humidity, soil deficiency)." },
    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Step-by-step immediate actions." },
    pesticides: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific pesticide or chemical names if applicable." },
    prevention: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Future prevention measures." },
    confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." }
  },
  required: ["problem", "reason", "steps", "pesticides", "prevention", "confidence"]
};

export async function analyzeCrop(
  language: Language, 
  image?: string, 
  text?: string, 
  audio?: string
): Promise<AdvisoryResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are Krisheye, a senior agricultural expert specializing in Indian crops. 
    Your goal is to help farmers diagnose crop problems.
    RULES:
    - Language: Response MUST be exclusively in the requested language: ${language}.
    - Style: Use simple, non-technical words. Focus on action.
    - If you are unsure (confidence < 0.6), explicitly state that in the instructions.
    - Be specific about pesticide names common in local markets.
  `;

  const parts: any[] = [];
  if (text) parts.push({ text: `Query: ${text}` });
  if (image) {
    const base64Data = image.split(',')[1];
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: ADVISORY_SCHEMA,
    }
  });

  const resultData = JSON.parse(response.text || "{}");
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
    language,
    imageUrl: image,
    queryText: text,
    ...resultData
  };
}

export async function translateResult(result: AdvisoryResult, targetLanguage: Language): Promise<AdvisoryResult> {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `Translate the following agricultural advisory report into ${targetLanguage}. Keep the tone helpful and use simple farming terminology. Return the same JSON structure.`;
  
  const response = await ai.models.generateContent({
    model,
    contents: `Report to translate: ${JSON.stringify(result)}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: ADVISORY_SCHEMA,
    }
  });

  const translatedData = JSON.parse(response.text || "{}");
  return {
    ...result,
    ...translatedData,
    language: targetLanguage
  };
}

export async function chatWithResearch(
  language: Language,
  messages: ChatMessage[],
  useResearch: boolean = false
): Promise<ChatMessage> {
  const model = "gemini-3-flash-preview";

  const systemInstruction = `
    You are Krisheye AI, an advanced agricultural advisor. 
    Use a helpful, friendly, and expert tone.
    Your primary focus is Indian agriculture, crops, pests, and local farming practices.
    RESPONSE RULES:
    1. Language: Always respond exclusively in ${language}.
    2. Format: Use Markdown for lists and bold text.
    3. Accuracy: If "Deep Research" (Google Search) is enabled, use the web results to provide up-to-date pesticide prices, weather-related advice, and trending pest outbreaks.
    4. Citations: If you use search results, the URLs will be extracted and displayed by the UI, but you should mention the sources if helpful.
    5. Be concise but thorough.
  `;

  const lastMsg = messages[messages.length - 1];
  const parts: any[] = [];
  
  const historyText = messages.slice(0, -1).map(m => `${m.role === 'user' ? 'Farmer' : 'Krisheye'}: ${m.text}`).join('\n');
  
  if (lastMsg.image) {
    const base64Data = lastMsg.image.split(',')[1];
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data
      }
    });
  }
  
  parts.push({ text: `Context History:\n${historyText}\n\nCurrent Question: ${lastMsg.text}` });

  const config: any = {
    systemInstruction,
  };

  if (useResearch) {
    config.tools = [{ googleSearch: {} }];
  }

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts }],
    config
  });

  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.filter((chunk: any) => chunk.web)
    ?.map((chunk: any) => ({
      title: chunk.web.title,
      uri: chunk.web.uri
    }));

  return {
    role: 'model',
    text: response.text || "I'm sorry, I couldn't process that. Please try again.",
    sources: sources?.length ? sources : undefined
  };
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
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

export async function stopSpeech(): Promise<void> {
  if (currentAudioSource) {
    try {
      currentAudioSource.stop();
    } catch (e) {}
    currentAudioSource = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowserFallback(text: string, language: Language, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  const langMap: Record<Language, string> = {
    en: 'en-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    kn: 'kn-IN',
    hi: 'hi-IN'
  };
  utterance.lang = langMap[language] || 'en-IN';
  utterance.rate = 0.9;
  utterance.onend = () => { if (onEnd) onEnd(); };
  utterance.onerror = () => { if (onEnd) onEnd(); };
  window.speechSynthesis.speak(utterance);
}

export async function generateSpeech(text: string, language: Language, onEnd?: () => void): Promise<void> {
  try {
    await stopSpeech();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this agricultural advice clearly and naturally in ${language}: ${text}` }] }],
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
    if (!base64Audio) throw new Error("No audio data");
    if (!currentAudioCtx) {
      currentAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const audioBuffer = await decodeAudioData(decode(base64Audio), currentAudioCtx, 24000, 1);
    const source = currentAudioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(currentAudioCtx.destination);
    source.onended = () => {
      if (onEnd) onEnd();
      currentAudioSource = null;
    };
    currentAudioSource = source;
    source.start();
  } catch (err: any) {
    speakWithBrowserFallback(text, language, onEnd);
  }
}
