// OpenAI兼容格式的API适配器

import { BaseAPIClient } from './BaseAPIClient';
import {
  TextGenerationRequest,
  TextGenerationResponse,
  ImageGenerationRequest,
  ImageGenerationResponse,
  VoiceGenerationRequest,
  VoiceGenerationResponse,
  APIResponse,
  APIError,
} from './types';

/**
 * OpenAI兼容格式的API客户端
 * 支持: OpenAI, MiniMax, DeepSeek, 等
 */
export class OpenAICompatibleClient extends BaseAPIClient {
  /**
   * 文本生成 - Chat Completions
   */
  async generateText(req: TextGenerationRequest): Promise<APIResponse<TextGenerationResponse>> {
    try {
      const response = await this.request<any>('/chat/completions', {
        method: 'POST',
        body: {
          model: this.config.modelId,
          messages: [
            {
              role: 'user',
              content: req.prompt,
            },
          ],
          max_tokens: req.maxTokens || 2000,
          temperature: req.temperature || 0.7,
          stream: false,
        },
      });

      const text = response.choices?.[0]?.message?.content || '';
      
      return {
        success: true,
        data: {
          text,
          usage: response.usage ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          } : undefined,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof APIError ? error.message : '文本生成失败',
          code: error instanceof APIError ? error.code : 'GENERATION_ERROR',
          statusCode: error instanceof APIError ? error.statusCode : undefined,
        },
      };
    }
  }

  /**
   * 图片生成
   */
  async generateImage(req: ImageGenerationRequest): Promise<APIResponse<ImageGenerationResponse>> {
    try {
      const response = await this.request<any>('/images/generations', {
        method: 'POST',
        body: {
          model: this.config.modelId,
          prompt: req.prompt,
          n: req.numImages || 1,
          size: req.aspectRatio === '16:9' ? '1792x1024' :
                req.aspectRatio === '9:16' ? '1024x1792' :
                '1024x1024',
        },
        timeout: 120000, // 图片生成需要更长时间
      });

      const imageUrl = response.data?.[0]?.url || '';
      
      return {
        success: true,
        data: {
          imageUrl,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof APIError ? error.message : '图片生成失败',
          code: error instanceof APIError ? error.code : 'IMAGE_GENERATION_ERROR',
          statusCode: error instanceof APIError ? error.statusCode : undefined,
        },
      };
    }
  }

  /**
   * 语音生成
   */
  async generateVoice(req: VoiceGenerationRequest): Promise<APIResponse<VoiceGenerationResponse>> {
    try {
      const response = await this.request<any>('/audio/speech', {
        method: 'POST',
        body: {
          model: this.config.modelId,
          input: req.text,
          voice: req.voiceId || 'alloy',
          speed: req.speed || 1.0,
        },
        timeout: 120000, // 语音生成需要更长时间
      });

      // 不同提供商的响应格式可能不同
      const audioUrl = response.url || response.audio_url || '';
      const audioData = response.data || response.audio_data || '';
      
      return {
        success: true,
        data: {
          audioUrl,
          audioData,
          duration: response.duration,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof APIError ? error.message : '语音生成失败',
          code: error instanceof APIError ? error.code : 'VOICE_GENERATION_ERROR',
          statusCode: error instanceof APIError ? error.statusCode : undefined,
        },
      };
    }
  }

  /**
   * 测试连接 - 覆盖基类方法
   */
  async testConnection(): Promise<boolean> {
    try {
      // 使用最小的请求来测试连接
      const response = await this.request<any>('/chat/completions', {
        method: 'POST',
        body: {
          model: this.config.modelId,
          messages: [{ role: 'user', content: 'test' }],
          max_tokens: 5,
        },
        timeout: 10000,
        retries: 1,
      });
      
      return !!response.choices;
    } catch (error) {
      console.error('连接测试失败:', error);
      return false;
    }
  }
}
