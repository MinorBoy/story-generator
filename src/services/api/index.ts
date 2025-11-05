// API服务模块导出

export { APIService, createAPIService } from './APIService';
export { createAPIClient } from './apiClientFactory';
export type { IAPIClient } from './apiClientFactory';
export { BaseAPIClient } from './BaseAPIClient';
export { OpenAICompatibleClient } from './OpenAICompatibleClient';

export type {
  APIRequestConfig,
  TextGenerationRequest,
  TextGenerationResponse,
  ImageGenerationRequest,
  ImageGenerationResponse,
  VoiceGenerationRequest,
  VoiceGenerationResponse,
  APIResponse,
} from './types';

export { APIError } from './types';
