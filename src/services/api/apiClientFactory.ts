// API客户端工厂

import { APIRequestConfig } from './types';
import { OpenAICompatibleClient } from './OpenAICompatibleClient';

/**
 * API客户端接口
 */
export interface IAPIClient {
  generateText(req: any): Promise<any>;
  generateImage(req: any): Promise<any>;
  generateVoice(req: any): Promise<any>;
  testConnection(): Promise<boolean>;
}

/**
 * 创建API客户端
 */
export function createAPIClient(config: APIRequestConfig): IAPIClient {
  // 大多数提供商使用OpenAI兼容格式
  switch (config.provider) {
    case 'minimax':
    case 'deepseek':
    case 'openai':
    case 'volcengine':
    case 'modelscope':
    case 'aliyun':
    case 'custom':
      return new OpenAICompatibleClient(config);
    
    default:
      // 默认使用OpenAI兼容格式
      return new OpenAICompatibleClient(config);
  }
}
