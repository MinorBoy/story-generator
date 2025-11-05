// API服务类型定义

import { APIProvider } from '../../types';

// 通用API请求配置
export interface APIRequestConfig {
  baseUrl: string;
  apiKey: string;
  modelId: string;
  provider: APIProvider;
}

// 文本生成请求
export interface TextGenerationRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

// 文本生成响应
export interface TextGenerationResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// 图片生成请求
export interface ImageGenerationRequest {
  prompt: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  numImages?: number;
}

// 图片生成响应
export interface ImageGenerationResponse {
  imageUrl: string;
  imageData?: string; // Base64编码的图片数据
}

// 语音生成请求
export interface VoiceGenerationRequest {
  text: string;
  voiceId?: string;
  speed?: number;
  pitch?: number;
}

// 语音生成响应
export interface VoiceGenerationResponse {
  audioUrl: string;
  audioData?: string; // Base64编码的音频数据
  duration?: number;
}

// API错误
export class APIError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public provider?: APIProvider
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// API响应包装
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    statusCode?: number;
  };
}
