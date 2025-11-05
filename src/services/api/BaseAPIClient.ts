// 基础API客户端

import { APIRequestConfig, APIError } from './types';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

export class BaseAPIClient {
  protected config: APIRequestConfig;

  constructor(config: APIRequestConfig) {
    this.config = config;
  }

  /**
   * 执行HTTP请求
   */
  protected async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const {
      method = 'POST',
      headers = {},
      body,
      timeout = 60000,
      retries = 3,
      retryDelay = 1000,
    } = options;

    const url = `${this.config.baseUrl}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await this.requestWithRetry<T>(
        url,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
            ...headers,
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        },
        retries,
        retryDelay
      );

      return response;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * 带重试机制的请求
   */
  private async requestWithRetry<T>(
    url: string,
    options: RequestInit,
    retries: number,
    retryDelay: number,
    attempt = 1
  ): Promise<T> {
    try {
      const response = await fetch(url, options);

      // 检查响应状态
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new APIError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          errorData.code || 'HTTP_ERROR',
          response.status,
          this.config.provider
        );
      }

      const data = await response.json();
      return data as T;

    } catch (error) {
      // 如果是最后一次尝试，抛出错误
      if (attempt >= retries) {
        throw this.handleError(error);
      }

      // 判断是否应该重试
      if (this.shouldRetry(error)) {
        console.warn(`请求失败，${retryDelay}ms后重试 (${attempt}/${retries})`, error);
        await this.delay(retryDelay);
        return this.requestWithRetry<T>(url, options, retries, retryDelay, attempt + 1);
      }

      throw this.handleError(error);
    }
  }

  /**
   * 判断错误是否应该重试
   */
  private shouldRetry(error: any): boolean {
    // 网络错误
    if (error.name === 'TypeError' || error.name === 'NetworkError') {
      return true;
    }

    // API错误 - 某些状态码可以重试
    if (error instanceof APIError) {
      const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
      return error.statusCode ? retryableStatusCodes.includes(error.statusCode) : false;
    }

    // 超时错误
    if (error.name === 'AbortError') {
      return true;
    }

    return false;
  }

  /**
   * 处理错误
   */
  private handleError(error: any): APIError {
    if (error instanceof APIError) {
      return error;
    }

    if (error.name === 'AbortError') {
      return new APIError(
        '请求超时，请检查网络连接',
        'TIMEOUT',
        undefined,
        this.config.provider
      );
    }

    if (error.name === 'TypeError' || error.name === 'NetworkError') {
      return new APIError(
        '网络连接失败，请检查网络设置',
        'NETWORK_ERROR',
        undefined,
        this.config.provider
      );
    }

    return new APIError(
      error.message || '未知错误',
      'UNKNOWN_ERROR',
      undefined,
      this.config.provider
    );
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 测试API连接
   */
  async testConnection(): Promise<boolean> {
    try {
      // 简单的健康检查 - 各提供商可以覆盖此方法
      await this.request('/health', {
        method: 'GET',
        timeout: 5000,
        retries: 1,
      });
      return true;
    } catch (error) {
      console.error('API连接测试失败:', error);
      return false;
    }
  }
}
