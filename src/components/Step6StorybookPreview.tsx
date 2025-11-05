import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { ArrowLeft, RefreshCw, Loader, X, ZoomIn, AlertCircle } from 'lucide-react';
import { createAPIService, APIError } from '../services/api';

export const Step6StorybookPreview: React.FC = () => {
  const { state, updateScene, setCurrentStep } = useApp();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedScene, setSelectedScene] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generatingScenes, setGeneratingScenes] = useState<Set<string>>(new Set());

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedScene) {
        setSelectedScene(null);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [selectedScene]);

  useEffect(() => {
    // Check if images need to be generated
    const needsGeneration = state.scenes.some(scene => !scene.imageUrl);
    if (needsGeneration) {
      generateImages();
    }
  }, []);

  const generateImages = async () => {
    setLoading(true);
    setProgress(0);
    setError(null);
    
    try {
      // 检查必需数据
      if (!state.apiConfigs) {
        throw new Error('请先配置API服务');
      }

      if (state.scenes.length === 0) {
        throw new Error('请先生成分镜');
      }

      // 创建API服务实例
      const apiService = createAPIService(state.apiConfigs);
      
      // 为每个场景生成图片
      for (let i = 0; i < state.scenes.length; i++) {
        const scene = state.scenes[i];
        
        try {
          // 调用真实API生成图片
          const response = await apiService.generateSceneImage(
            scene.description,
            state.aspectRatio
          );

          if (response.success && response.data) {
            updateScene(scene.id, { 
              imageUrl: response.data.imageUrl,
              subtitle: scene.description.substring(0, 100), // 使用描述的前100字作为字幕
            });
          } else {
            console.error(`场景 ${scene.sceneNumber} 图片生成失败:`, response.error);
            // 使用占位图片
            updateScene(scene.id, {
              imageUrl: `https://placehold.co/800x600/ff6b6b/white?text=Scene+${scene.sceneNumber}`,
              subtitle: scene.description.substring(0, 100),
            });
          }
        } catch (err) {
          console.error(`场景 ${scene.sceneNumber} 图片生成失败:`, err);
          // 使用占位图片
          updateScene(scene.id, {
            imageUrl: `https://placehold.co/800x600/ff6b6b/white?text=Scene+${scene.sceneNumber}`,
            subtitle: scene.description.substring(0, 100),
          });
        }
        
        setProgress(((i + 1) / state.scenes.length) * 100);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '图片生成失败，请重试';
      setError(errorMessage);
      console.error('图片生成错误:', err);
      
      // 显示友好的错误提示
      if (err instanceof APIError) {
        if (err.statusCode === 401 || err.statusCode === 403) {
          setError('API认证失败，请检查API Key是否正确');
        } else if (err.statusCode === 429) {
          setError('API调用次数已达上限，请稍后再试');
        } else if (err.code === 'TIMEOUT') {
          setError('请求超时，图片生成可能需要较长时间');
        } else if (err.code === 'NETWORK_ERROR') {
          setError('网络连接失败，请检查网络设置');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const regenerateImage = async (sceneId: string) => {
    // 防止重复点击
    if (generatingScenes.has(sceneId)) {
      return;
    }

    setGeneratingScenes(prev => new Set(prev).add(sceneId));
    
    try {
      if (!state.apiConfigs) {
        throw new Error('请先配置API服务');
      }

      const scene = state.scenes.find(s => s.id === sceneId);
      if (!scene) return;

      // 创建API服务实例
      const apiService = createAPIService(state.apiConfigs);
      
      // 调用真实API重新生成图片
      const response = await apiService.generateSceneImage(
        scene.description,
        state.aspectRatio
      );

      if (response.success && response.data) {
        updateScene(sceneId, { 
          imageUrl: response.data.imageUrl,
        });
      } else {
        throw new Error(response.error?.message || '图片生成失败');
      }
    } catch (err) {
      console.error('图片重新生成失败:', err);
      alert('图片重新生成失败，请稍后再试');
    } finally {
      setGeneratingScenes(prev => {
        const next = new Set(prev);
        next.delete(sceneId);
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(5)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            {loading ? '正在生成绘本...' : error ? '生成失败' : '绘本预览'}
          </h2>
          <p className="text-xl text-medium-gray">
            {loading ? '请耐心等待，画面正在生成中...' : error ? '部分图片生成失败' : '查看生成的绘本页面'}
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
                  onClick={generateImages}
                  className="mt-4 px-6 py-3 bg-error text-white rounded-sm font-bold hover:bg-error/90 smooth-transition"
                >
                  <RefreshCw className="w-5 h-5 inline mr-2" />
                  重新生成全部
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          /* Loading with progress */
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 mb-6 animate-bounce-scale">
              <Loader className="w-24 h-24 text-coral-red animate-spin" />
            </div>
            <div className="w-full max-w-md">
              <div className="h-4 bg-border-gray rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-coral-red to-vibrant-orange smooth-transition"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center mt-4 text-medium-gray">
                生成进度：{Math.round(progress)}%
              </p>
              <p className="text-center text-sm text-light-gray mt-2">
                图片生成可能需要1-2分钟，请耐心等待
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Storybook grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {state.scenes.map((scene) => (
                <div
                  key={scene.id}
                  className="bg-white rounded-lg shadow-card p-6 hover:-translate-y-2 hover:shadow-card-hover bounce-transition group"
                >
                  {/* Page number badge */}
                  <div className="relative mb-4">
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-coral-red text-white rounded-full flex items-center justify-center text-sm font-bold shadow-button z-10">
                      {scene.sceneNumber}
                    </div>
                    
                    {/* Image */}
                    <div className="relative aspect-video bg-gradient-to-br from-gradient-start to-gradient-end rounded-lg overflow-hidden">
                      {scene.imageUrl ? (
                        <img
                          src={scene.imageUrl}
                          alt={`场景 ${scene.sceneNumber}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-light-gray">
                          图片生成中...
                        </div>
                      )}
                      
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-dark-gray/80 opacity-0 group-hover:opacity-100 smooth-transition flex items-center justify-center gap-4">
                        <button
                          onClick={() => setSelectedScene(scene.id)}
                          className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 bounce-transition"
                        >
                          <ZoomIn className="w-6 h-6 text-coral-red" />
                        </button>
                        <button
                          onClick={() => regenerateImage(scene.id)}
                          disabled={generatingScenes.has(scene.id)}
                          className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 bounce-transition disabled:opacity-50"
                        >
                          <RefreshCw className={`w-6 h-6 text-coral-red ${generatingScenes.has(scene.id) ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Subtitle */}
                  <p className="text-base text-dark-gray leading-relaxed line-clamp-2">
                    {scene.subtitle || scene.description}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Action buttons */}
        {!loading && (
          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => setCurrentStep(5)}>
              返回
            </Button>
            <Button onClick={() => setCurrentStep(7)}>
              继续生成语音
            </Button>
          </div>
        )}

        {/* Modal for full image view */}
        {selectedScene && (
          <div
            className="fixed inset-0 bg-dark-gray/80 z-50 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setSelectedScene(null)}
          >
            <div className="relative max-w-4xl w-full">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedScene(null);
                }}
                className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-modal hover:scale-110 bounce-transition z-10"
              >
                <X className="w-6 h-6 text-coral-red" />
              </button>
              <img
                src={state.scenes.find(s => s.id === selectedScene)?.imageUrl}
                alt="放大预览"
                className="w-full rounded-lg shadow-modal cursor-default"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
