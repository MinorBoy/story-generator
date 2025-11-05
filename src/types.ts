// API Provider types
export type APIProvider = 'minimax' | 'deepseek' | 'volcengine' | 'modelscope' | 'aliyun' | 'openai' | 'custom';

// API Configuration
export interface APIConfig {
  provider: APIProvider;
  baseUrl: string;
  modelId: string;
  apiKey: string;
}

export interface APIConfigs {
  text: APIConfig;
  image: APIConfig;
  voice: APIConfig;
}

// Child information
export interface ChildInfo {
  name: string;
  age: number;
  gender: 'boy' | 'girl';
}

// Story theme
export type StoryTheme = 
  | 'bedtime'
  | 'goodHabits'
  | 'traditional'
  | 'poetry'
  | 'english'
  | 'lifeStory'
  | 'creative'
  | 'funny'
  | 'custom';

export interface ThemeSelection {
  theme: StoryTheme;
  customPrompt?: string;
}

// Story
export interface Story {
  title: string;
  content: string;
  wordCount: number;
}

// Storyboard scene
export interface Scene {
  id: string;
  sceneNumber: number;
  description: string;
  imageUrl?: string;
  subtitle?: string;
}

// Image aspect ratio
export type AspectRatio = '16:9' | '9:16' | 'custom';

// Voice settings
export interface VoiceSettings {
  audioUrl?: string;
  duration?: number;
}

// Application state
export interface AppState {
  currentStep: number;
  childInfo?: ChildInfo;
  themeSelection?: ThemeSelection;
  apiConfigs?: APIConfigs;
  story?: Story;
  scenes: Scene[];
  aspectRatio: AspectRatio;
  voiceSettings?: VoiceSettings;
}

// Theme card data
export interface ThemeCardData {
  id: StoryTheme;
  name: string;
  description: string;
  icon: string;
  color: string;
}
