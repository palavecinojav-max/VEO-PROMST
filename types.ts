export interface PromptTemplate {
  id: string;
  title: string;
  category: PromptCategory;
  description: string;
  content: string;
  contentEs: string;
  videoUrl?: string; // New field for preview video
}

export enum PromptCategory {
  CINEMATIC = 'Cinematográfico',
  ANIMATION = 'Animación 3D',
  NATURE = 'Naturaleza',
  ABSTRACT = 'Abstracto',
  FUTURISTIC = 'Futurista',
  SURREAL = 'Surrealista',
  CAMERA = 'Técnica de Cámara'
}

export interface GeneratedVideo {
  uri: string;
  audioUri?: string; // New field for audio
  prompt: string;
  createdAt: Date;
}

export interface VideoGenerationConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

export interface AudioGenerationConfig {
  enabled: boolean;
  type: 'voice' | 'sound'; // 'voice' uses TTS, 'sound' uses Native Audio
  prompt: string;
  voiceName?: string; // 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
}

export interface UploadedImage {
  preview: string;     // Full data URL for UI display
  base64Data: string;  // Raw base64 string for API
  mimeType: string;    // e.g., 'image/png'
  fileName: string;
}

export interface ImageStylePreset {
  id: string;
  label: string;
  emoji: string;
  prompt: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

// --- CHARACTER & CLOTHING TYPES ---

export interface Character {
  id: string;
  name: string;
  description: string; // Physical description for consistency
  image: UploadedImage;
}

export interface ClothingItem {
  id: string;
  label: string;
  gender: 'male' | 'female' | 'unisex';
  emoji: string;
  prompt: string; // Description of the outfit
}

// --- SOCIAL FEED TYPES ---

export interface SocialComment {
  id: string;
  user: string;
  text: string;
}

export interface SocialPost {
  id: string;
  videoUri: string;
  audioUri?: string | null;
  prompt: string;
  author: string;
  likes: number;
  comments: SocialComment[];
  timestamp: Date;
}

export enum ViewState {
  LIBRARY = 'LIBRARY',
  BUILDER = 'BUILDER',
  GENERATOR = 'GENERATOR', // Now acts as "Drafts"
  IMAGE_GEN = 'IMAGE_GEN', // New Image Generator
  CHARACTERS = 'CHARACTERS', // New Character Manager
  VIVIDEO = 'VIVIDEO',     // New Social Feed
  CHAT = 'CHAT'
}