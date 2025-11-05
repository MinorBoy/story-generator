// 统一的API服务

import { APIConfigs, ChildInfo, ThemeSelection } from '../../types';
import { createAPIClient } from './apiClientFactory';
import {
  TextGenerationRequest,
  ImageGenerationRequest,
  VoiceGenerationRequest,
  APIResponse,
  TextGenerationResponse,
  ImageGenerationResponse,
  VoiceGenerationResponse,
} from './types';

/**
 * API服务类
 */
export class APIService {
  private configs: APIConfigs;

  constructor(configs: APIConfigs) {
    this.configs = configs;
  }

  /**
   * 生成故事
   */
  async generateStory(
    childInfo: ChildInfo,
    themeSelection: ThemeSelection
  ): Promise<APIResponse<{ title: string; content: string }>> {
    const client = createAPIClient({
      ...this.configs.text,
      baseUrl: this.configs.text.baseUrl,
      apiKey: this.configs.text.apiKey,
      modelId: this.configs.text.modelId,
      provider: this.configs.text.provider,
    });

    const prompt = this.buildStoryPrompt(childInfo, themeSelection);
    
    const response = await client.generateText({
      prompt,
      maxTokens: 2000,
      temperature: 0.8,
    } as TextGenerationRequest);

    if (!response.success || !response.data) {
      return {
        success: false,
        error: response.error,
      };
    }

    // 解析生成的故事，提取标题和内容
    const { title, content } = this.parseStoryResponse(response.data.text);

    return {
      success: true,
      data: { title, content },
    };
  }

  /**
   * 生成分镜描述
   */
  async generateScenes(
    story: string,
    childInfo: ChildInfo,
    numScenes: number = 6
  ): Promise<APIResponse<string[]>> {
    const client = createAPIClient({
      ...this.configs.text,
      baseUrl: this.configs.text.baseUrl,
      apiKey: this.configs.text.apiKey,
      modelId: this.configs.text.modelId,
      provider: this.configs.text.provider,
    });

    const prompt = this.buildScenesPrompt(story, childInfo, numScenes);
    
    const response = await client.generateText({
      prompt,
      maxTokens: 1500,
      temperature: 0.7,
    } as TextGenerationRequest);

    if (!response.success || !response.data) {
      return {
        success: false,
        error: response.error,
      };
    }

    // 解析生成的分镜描述
    const scenes = this.parseScenesResponse(response.data.text, numScenes);

    return {
      success: true,
      data: scenes,
    };
  }

  /**
   * 生成单个分镜图片
   */
  async generateSceneImage(
    sceneDescription: string,
    aspectRatio: string
  ): Promise<APIResponse<ImageGenerationResponse>> {
    const client = createAPIClient({
      ...this.configs.image,
      baseUrl: this.configs.image.baseUrl,
      apiKey: this.configs.image.apiKey,
      modelId: this.configs.image.modelId,
      provider: this.configs.image.provider,
    });

    // 增强图片提示词
    const enhancedPrompt = this.enhanceImagePrompt(sceneDescription);

    const response = await client.generateImage({
      prompt: enhancedPrompt,
      aspectRatio,
      numImages: 1,
    } as ImageGenerationRequest);

    return response;
  }

  /**
   * 生成语音
   */
  async generateVoiceNarration(
    text: string,
    childInfo: ChildInfo
  ): Promise<APIResponse<VoiceGenerationResponse>> {
    const client = createAPIClient({
      ...this.configs.voice,
      baseUrl: this.configs.voice.baseUrl,
      apiKey: this.configs.voice.apiKey,
      modelId: this.configs.voice.modelId,
      provider: this.configs.voice.provider,
    });

    const response = await client.generateVoice({
      text,
      voiceId: childInfo.gender === 'boy' ? 'male_child' : 'female_child',
      speed: 1.0,
    } as VoiceGenerationRequest);

    return response;
  }

  /**
   * 测试API配置
   */
  async testConfig(type: 'text' | 'image' | 'voice'): Promise<boolean> {
    const config = this.configs[type];
    const client = createAPIClient({
      ...config,
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      modelId: config.modelId,
      provider: config.provider,
    });

    return client.testConnection();
  }

  // ========== 私有辅助方法 ==========

  /**
   * 构建故事生成提示词
   */
  private buildStoryPrompt(childInfo: ChildInfo, themeSelection: ThemeSelection): string {
    const themeDescriptions: Record<string, string> = {
      bedtime: '温馨的睡前故事，帮助孩子安心入睡',
      goodHabits: '培养良好习惯的教育故事，如刷牙、洗手、整理玩具等',
      traditional: '经典的中国传统故事，传承文化价值',
      poetry: '优美的诗歌故事，培养语言美感',
      english: '简单的英语启蒙故事，学习基础英语',
      lifeStory: '贴近生活的成长故事，帮助孩子理解生活',
      creative: '激发想象力的创意故事，开发创造力',
      funny: '轻松幽默的趣味故事，带来欢乐',
    };

    const themeDesc = themeSelection.theme === 'custom' && themeSelection.customPrompt
      ? themeSelection.customPrompt
      : themeDescriptions[themeSelection.theme] || '适合儿童的有趣故事';

    return `请为${childInfo.age}岁的${childInfo.gender === 'boy' ? '男孩' : '女孩'}${childInfo.name}创作一个${themeDesc}。

要求：
1. 故事要适合${childInfo.age}岁儿童理解
2. 故事主角是${childInfo.name}
3. 字数在600-800字之间
4. 语言生动有趣，充满童趣
5. 包含积极向上的价值观
6. 故事结构完整，有开头、发展、高潮和结局

请按以下格式输出：
标题：[故事标题]

正文：
[故事内容]`;
  }

  /**
   * 构建分镜生成提示词
   */
  private buildScenesPrompt(story: string, childInfo: ChildInfo, numScenes: number): string {
    return `请根据以下故事内容，设计${numScenes}个绘本分镜画面描述。

故事内容：
${story}

要求：
1. 每个分镜描述要详细、具体，便于生成图片
2. 描述要包含场景、人物、动作、表情等细节
3. 保持故事的连贯性和逻辑性
4. 适合${childInfo.age}岁儿童阅读
5. 画面要生动有趣，富有童趣

请按以下格式输出，每个分镜一行：
1. [第一个分镜的详细描述]
2. [第二个分镜的详细描述]
3. [第三个分镜的详细描述]
...`;
  }

  /**
   * 解析故事响应
   */
  private parseStoryResponse(text: string): { title: string; content: string } {
    // 尝试提取标题和内容
    const titleMatch = text.match(/标题[：:]\s*(.+?)[\n\r]/);
    const title = titleMatch ? titleMatch[1].trim() : '精彩故事';

    // 提取正文
    const contentMatch = text.match(/正文[：:]?\s*[\n\r]+([\s\S]+)/);
    const content = contentMatch ? contentMatch[1].trim() : text.trim();

    return { title, content };
  }

  /**
   * 解析分镜响应
   */
  private parseScenesResponse(text: string, expectedNum: number): string[] {
    // 按行分割
    const lines = text.split('\n').filter(line => line.trim());
    
    const scenes: string[] = [];
    
    for (const line of lines) {
      // 匹配 "1. xxx" 或 "1、xxx" 或 "场景1：xxx" 格式
      const match = line.match(/^\d+[.、：:]\s*(.+)/) || line.match(/场景\d+[：:]\s*(.+)/);
      if (match) {
        scenes.push(match[1].trim());
      }
    }

    // 如果解析的数量不够，填充空描述
    while (scenes.length < expectedNum) {
      scenes.push(`场景${scenes.length + 1}的画面描述`);
    }

    return scenes.slice(0, expectedNum);
  }

  /**
   * 增强图片提示词
   */
  private enhanceImagePrompt(description: string): string {
    // 添加绘本风格提示
    return `儿童绘本插画风格，温馨明亮的色彩，可爱的卡通人物。${description}。高质量插画，细节丰富，适合儿童绘本。`;
  }
}

/**
 * 创建API服务实例
 */
export function createAPIService(configs: APIConfigs): APIService {
  return new APIService(configs);
}
