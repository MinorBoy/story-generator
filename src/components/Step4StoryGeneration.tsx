import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { Textarea } from './Input';
import { ArrowLeft, RefreshCw, Loader, AlertCircle } from 'lucide-react';
import { createAPIService, APIError } from '../services/api';

export const Step4StoryGeneration: React.FC = () => {
  const { state, setStory, setCurrentStep } = useApp();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!state.story) {
      generateStory();
    } else {
      setTitle(state.story.title);
      setContent(state.story.content);
      setWordCount(state.story.wordCount);
    }
  }, []);

  useEffect(() => {
    setWordCount(content.length);
  }, [content]);

  const generateStory = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // 检查API配置
      if (!state.apiConfigs) {
        throw new Error('请先配置API服务');
      }

      if (!state.childInfo) {
        throw new Error('请先填写儿童信息');
      }

      if (!state.themeSelection) {
        throw new Error('请先选择故事主题');
      }

      // 创建API服务实例
      const apiService = createAPIService(state.apiConfigs);
      
      // 调用真实API生成故事
      const response = await apiService.generateStory(
        state.childInfo,
        state.themeSelection
      );

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || '故事生成失败');
      }

      const { title: generatedTitle, content: generatedContent } = response.data;
      
      setTitle(generatedTitle);
      setContent(generatedContent);
      setWordCount(generatedContent.length);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '故事生成失败，请重试';
      setError(errorMessage);
      console.error('故事生成错误:', err);
      
      // 显示友好的错误提示
      if (err instanceof APIError) {
        if (err.statusCode === 401 || err.statusCode === 403) {
          setError('API认证失败，请检查API Key是否正确');
        } else if (err.statusCode === 429) {
          setError('API调用次数已达上限，请稍后再试');
        } else if (err.code === 'TIMEOUT') {
          setError('请求超时，请检查网络连接');
        } else if (err.code === 'NETWORK_ERROR') {
          setError('网络连接失败，请检查网络设置');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!title.trim() || !content.trim()) {
      alert('请确保标题和内容都已填写');
      return;
    }
    setStory({ title: title.trim(), content: content.trim(), wordCount });
    setCurrentStep(5);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(3)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            {loading ? '正在创作故事...' : error ? '生成失败' : '故事生成完成'}
          </h2>
          {!loading && !error && (
            <p className="text-xl text-medium-gray">
              你可以编辑故事内容，让它更加完美
            </p>
          )}
        </div>

        {/* Error message */}
        {error && !loading && (
          <div className="mb-8 p-6 bg-error/10 border-2 border-error/30 rounded-sm">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-error flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-error mb-2">生成失败</h3>
                <p className="text-medium-gray">{error}</p>
                <button
                  onClick={generateStory}
                  className="mt-4 px-6 py-3 bg-error text-white rounded-sm font-bold hover:bg-error/90 smooth-transition"
                >
                  <RefreshCw className="w-5 h-5 inline mr-2" />
                  重新生成
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          /* Loading animation */
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 mb-6 animate-bounce-scale">
              <Loader className="w-24 h-24 text-coral-red animate-spin" />
            </div>
            <p className="text-xl text-medium-gray">正在为 {state.childInfo?.name} 创作专属故事...</p>
            <p className="text-sm text-light-gray mt-2">这可能需要几秒钟时间，请耐心等待</p>
          </div>
        ) : !error && (
          /* Story content */
          <div className="bg-white rounded-lg shadow-card p-8 md:p-12 space-y-6">
            {/* Title input */}
            <div>
              <label className="block text-lg font-bold text-dark-gray mb-2">
                故事标题
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-2xl md:text-3xl font-bold px-4 py-3 rounded-lg border-2 border-border-gray focus:border-sky-blue focus:outline-none smooth-transition"
              />
            </div>

            {/* Content textarea */}
            <div>
              <label className="block text-lg font-bold text-dark-gray mb-2">
                故事内容
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[400px] text-lg leading-relaxed"
              />
            </div>

            {/* Word count */}
            <div className="flex items-center justify-between pt-4 border-t border-border-gray">
              <span className={`text-sm ${wordCount > 800 ? 'text-error' : 'text-medium-gray'}`}>
                当前字数：{wordCount} / 800
              </span>
              <Button
                variant="secondary"
                onClick={generateStory}
                className="!h-12 !px-6 !py-0"
                disabled={loading}
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                重新生成
              </Button>
            </div>
          </div>
        )}

        {/* Action buttons */}
        {!loading && !error && (
          <div className="flex justify-center gap-4 mt-12">
            <Button variant="secondary" onClick={() => setCurrentStep(3)}>
              返回
            </Button>
            <Button onClick={handleContinue}>
              确认并继续
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
