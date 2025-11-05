import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { ArrowLeft, Play, Pause, RefreshCw, Loader, SkipForward, AlertCircle } from 'lucide-react';
import { createAPIService, APIError } from '../services/api';

export const Step7VoiceGeneration: React.FC = () => {
  const { state, setVoiceSettings, setCurrentStep } = useApp();
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!state.voiceSettings?.audioUrl) {
      generateVoice();
    } else {
      setDuration(state.voiceSettings.duration || 0);
      // 创建音频元素
      const audio = new Audio(state.voiceSettings.audioUrl);
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });
      audio.addEventListener('ended', () => {
        setPlaying(false);
      });
      setAudioElement(audio);

      return () => {
        audio.pause();
        audio.src = '';
      };
    }
  }, []);

  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const generateVoice = async () => {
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
      
      // 调用真实API生成语音
      const response = await apiService.generateVoiceNarration(
        state.story.content,
        state.childInfo
      );

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || '语音生成失败');
      }

      const { audioUrl, audioData, duration: audioDuration } = response.data;
      
      // 如果返回的是base64数据，创建blob URL
      let finalAudioUrl = audioUrl;
      if (audioData && !audioUrl) {
        const blob = base64ToBlob(audioData, 'audio/mpeg');
        finalAudioUrl = URL.createObjectURL(blob);
      }

      setVoiceSettings({ 
        audioUrl: finalAudioUrl, 
        duration: audioDuration || 0 
      });
      
      // 创建音频元素
      const audio = new Audio(finalAudioUrl);
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration || audioDuration || 0);
      });
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });
      audio.addEventListener('ended', () => {
        setPlaying(false);
      });
      setAudioElement(audio);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '语音生成失败，请重试';
      setError(errorMessage);
      console.error('语音生成错误:', err);
      
      // 显示友好的错误提示
      if (err instanceof APIError) {
        if (err.statusCode === 401 || err.statusCode === 403) {
          setError('API认证失败，请检查API Key是否正确');
        } else if (err.statusCode === 429) {
          setError('API调用次数已达上限，请稍后再试');
        } else if (err.code === 'TIMEOUT') {
          setError('请求超时，语音生成可能需要较长时间');
        } else if (err.code === 'NETWORK_ERROR') {
          setError('网络连接失败，请检查网络设置');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (!audioElement) return;

    if (playing) {
      audioElement.pause();
    } else {
      audioElement.play();
    }
    setPlaying(!playing);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioElement) return;
    
    const time = parseFloat(e.target.value);
    audioElement.currentTime = time;
    setCurrentTime(time);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSkip = () => {
    if (audioElement) {
      audioElement.pause();
    }
    setCurrentStep(8);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(6)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            {loading ? '正在生成语音...' : error ? '生成失败' : '语音生成完成'}
          </h2>
          <p className="text-xl text-medium-gray">
            {loading ? '请耐心等待...' : error ? '语音生成失败' : '播放故事语音'}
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
                  onClick={generateVoice}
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
            <p className="text-xl text-medium-gray">正在生成语音文件...</p>
            <p className="text-sm text-light-gray mt-2">语音生成可能需要1-2分钟，请耐心等待</p>
          </div>
        ) : !error && (
          <div className="bg-white rounded-lg shadow-card p-12">
            {/* Audio player */}
            <div className="space-y-8">
              {/* Play button */}
              <div className="flex justify-center">
                <button
                  onClick={togglePlay}
                  disabled={!audioElement}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-coral-red to-vibrant-orange text-white shadow-button flex items-center justify-center hover:scale-110 bounce-transition disabled:opacity-50"
                >
                  {playing ? (
                    <Pause className="w-10 h-10" />
                  ) : (
                    <Play className="w-10 h-10 ml-1" />
                  )}
                </button>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={duration}
                  value={currentTime}
                  onChange={handleSeek}
                  disabled={!audioElement}
                  className="w-full h-2 bg-border-gray rounded-pill appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #ff6b6b 0%, #ff8e53 ${(currentTime / duration) * 100}%, #e2e8f0 ${(currentTime / duration) * 100}%, #e2e8f0 100%)`,
                  }}
                />
                <div className="flex justify-between text-sm text-medium-gray">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Wave visualization (decorative) */}
              <div className="flex items-center justify-center gap-1 h-20">
                {Array.from({ length: 50 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 bg-gradient-to-t from-coral-red to-vibrant-orange rounded-full ${playing ? 'animate-pulse' : ''}`}
                    style={{
                      height: `${Math.random() * 60 + 20}%`,
                      animationDelay: `${i * 50}ms`,
                      animationDuration: '1s',
                    }}
                  />
                ))}
              </div>

              {/* Regenerate button */}
              <div className="flex justify-center pt-4">
                <Button
                  variant="secondary"
                  onClick={generateVoice}
                  disabled={loading}
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  重新生成语音
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Action buttons */}
        {!loading && (
          <div className="flex justify-center gap-4 mt-12">
            <Button variant="secondary" onClick={handleSkip}>
              <SkipForward className="w-5 h-5 mr-2" />
              跳过此步
            </Button>
            <Button onClick={() => setCurrentStep(8)}>
              完成并下载
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
