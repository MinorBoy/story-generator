import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { ArrowLeft, RefreshCw, Loader, AlertCircle } from 'lucide-react';
import { Scene, AspectRatio } from '../types';
import { createAPIService, APIError } from '../services/api';

export const Step5StoryboardDesign: React.FC = () => {
  const { state, setScenes, updateScene, setAspectRatio, setCurrentStep } = useApp();
  const [loading, setLoading] = useState(false);
  const [localScenes, setLocalScenes] = useState<Scene[]>(state.scenes);
  const [ratio, setRatio] = useState<AspectRatio>(state.aspectRatio);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState<string | null>(null);

  useEffect(() => {
    if (state.scenes.length === 0) {
      generateScenes();
    }
  }, []);

  const generateScenes = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // 检查必需数据
      if (!state.apiConfigs) {
        throw new Error('请先配置API服务');
      }

      if (!state.story) {
        throw new Error('请先生成故事');
      }

      if (!state.childInfo) {
        throw new Error('缺少儿童信息');
      }

      // 创建API服务实例
      const apiService = createAPIService(state.apiConfigs);
      
      // 调用真实API生成分镜描述
      const response = await apiService.generateScenes(
        state.story.content,
        state.childInfo,
        6
      );

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || '分镜生成失败');
      }

      // 转换为Scene对象
      const newScenes: Scene[] = response.data.map((description, index) => ({
        id: `${Date.now()}-${index}`,
        sceneNumber: index + 1,
        description,
      }));
      
      setLocalScenes(newScenes);
      setScenes(newScenes);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '分镜生成失败，请重试';
      setError(errorMessage);
      console.error('分镜生成错误:', err);
      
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

  const regenerateScene = async (sceneId: string) => {
    setRegenerating(sceneId);
    
    try {
      if (!state.apiConfigs || !state.story || !state.childInfo) {
        throw new Error('缺少必要信息');
      }

      const scene = localScenes.find(s => s.id === sceneId);
      if (!scene) return;

      // 为单个分镜重新生成描述
      const apiService = createAPIService(state.apiConfigs);
      const prompt = `请为以下故事的第${scene.sceneNumber}个场景重新生成一个详细的画面描述：\n\n${state.story.content}\n\n要求：描述要详细、具体，适合生成儿童绘本插画。`;
      
      const response = await apiService.generateScenes(prompt, state.childInfo, 1);
      
      if (response.success && response.data && response.data[0]) {
        const newDescription = response.data[0];
        updateScene(sceneId, { description: newDescription });
        setLocalScenes(prev =>
          prev.map(s => s.id === sceneId ? { ...s, description: newDescription } : s)
        );
      }
    } catch (err) {
      console.error('单个分镜重新生成失败:', err);
      alert('分镜重新生成失败，请稍后再试');
    } finally {
      setRegenerating(null);
    }
  };

  const handleContinue = () => {
    if (localScenes.length === 0) {
      alert('请先生成分镜');
      return;
    }
    setAspectRatio(ratio);
    setCurrentStep(6);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(4)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            {loading ? '正在设计分镜...' : error ? '生成失败' : '分镜设计'}
          </h2>
          <p className="text-xl text-medium-gray">
            {loading ? '请稍候...' : '为故事的每个场景设计画面描述'}
          </p>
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
                  onClick={generateScenes}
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
            <p className="text-xl text-medium-gray">正在设计分镜画面...</p>
            <p className="text-sm text-light-gray mt-2">AI正在根据故事内容生成画面描述</p>
          </div>
        ) : !error && (
          <>
            {/* Aspect ratio selection */}
            <div className="bg-white rounded-lg shadow-card p-6 mb-8">
              <label className="block text-lg font-bold text-dark-gray mb-4">
                画面比例
              </label>
              <div className="flex gap-4">
                {(['16:9', '9:16', 'custom'] as AspectRatio[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRatio(r)}
                    className={`
                      px-6 py-3 rounded-lg font-bold bounce-transition
                      ${
                        ratio === r
                          ? 'bg-coral-red text-white shadow-button'
                          : 'bg-white border-2 border-border-gray text-medium-gray hover:border-coral-red'
                      }
                    `}
                  >
                    {r === 'custom' ? '自定义' : r}
                  </button>
                ))}
              </div>
            </div>

            {/* Scenes list */}
            <div className="space-y-6 mb-12">
              {localScenes.map((scene) => (
                <div
                  key={scene.id}
                  className="bg-white rounded-lg shadow-card p-6 flex gap-6 hover:shadow-card-hover smooth-transition"
                >
                  {/* Scene number */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-coral-red to-vibrant-orange text-white flex items-center justify-center text-2xl font-bold shadow-button">
                      {scene.sceneNumber}
                    </div>
                  </div>

                  {/* Scene description */}
                  <div className="flex-1">
                    <label className="block text-sm font-bold text-medium-gray mb-2">
                      画面描述
                    </label>
                    <textarea
                      value={scene.description}
                      onChange={(e) => {
                        updateScene(scene.id, { description: e.target.value });
                        setLocalScenes(prev =>
                          prev.map(s => s.id === scene.id ? { ...s, description: e.target.value } : s)
                        );
                      }}
                      className="w-full min-h-[80px] px-4 py-3 rounded-lg border-2 border-border-gray focus:border-sky-blue focus:outline-none text-base smooth-transition"
                    />
                  </div>

                  {/* Regenerate button */}
                  <div className="flex-shrink-0">
                    <button
                      onClick={() => regenerateScene(scene.id)}
                      disabled={regenerating === scene.id}
                      className="w-12 h-12 rounded-full bg-white border-2 border-border-gray flex items-center justify-center hover:border-coral-red hover:text-coral-red smooth-transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-5 h-5 ${regenerating === scene.id ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Regenerate all button */}
            <div className="text-center mb-8">
              <Button
                variant="secondary"
                onClick={generateScenes}
                disabled={loading}
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                重新生成全部
              </Button>
            </div>
          </>
        )}

        {/* Action buttons */}
        {!loading && !error && localScenes.length > 0 && (
          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => setCurrentStep(4)}>
              返回
            </Button>
            <Button onClick={handleContinue}>
              生成绘本图片
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
