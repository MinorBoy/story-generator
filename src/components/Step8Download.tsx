import React from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { FileText, Image, Music, Download, Sparkles } from 'lucide-react';

export const Step8Download: React.FC = () => {
  const { state, resetApp } = useApp();

  const handleDownloadPDF = () => {
    // In real implementation, generate PDF from story content
    alert('PDF 下载功能将生成故事文本的 PDF 文件');
  };

  const handleDownloadImages = () => {
    // In real implementation, create ZIP with all images
    alert('图片下载功能将打包所有绘本图片为 ZIP 文件');
  };

  const handleDownloadAudio = () => {
    // In real implementation, download the audio file
    alert('语音下载功能将下载生成的 MP3 音频文件');
  };

  const handleNewStory = () => {
    resetApp();
    setTimeout(() => {
      window.location.href = window.location.origin + window.location.pathname;
    }, 100);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Celebration animation */}
        <div className="text-center mb-12 relative">
          {/* Confetti */}
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 animate-confetti-fall"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-50px',
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#ff6b6b', '#ff8e53', '#ffe66d', '#51cf66', '#4dabf7', '#9775fa'][
                  Math.floor(Math.random() * 6)
                ],
              }}
            />
          ))}

          <div className="inline-block animate-bounce-scale mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-coral-red to-vibrant-orange rounded-full flex items-center justify-center shadow-button">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-4 gradient-text">
            太棒了！绘本创作完成！
          </h1>
          <p className="text-xl md:text-2xl text-medium-gray">
            《{state.story?.title}》已经准备好了
          </p>
        </div>

        {/* Download cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12">
          {/* PDF Download */}
          <div className="bg-white rounded-lg shadow-card p-8 hover:-translate-y-2 hover:shadow-card-hover bounce-transition">
            <div className="w-16 h-16 bg-coral-red/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-coral-red" />
            </div>
            <h3 className="text-xl font-bold text-dark-gray mb-2 text-center">
              故事文本
            </h3>
            <p className="text-sm text-medium-gray mb-4 text-center">
              PDF 格式
            </p>
            <p className="text-xs text-light-gray mb-4 text-center">
              约 {Math.round((state.story?.wordCount || 0) / 1000)} KB
            </p>
            <Button onClick={handleDownloadPDF} className="w-full !h-12 !py-0">
              <Download className="w-5 h-5 mr-2" />
              下载
            </Button>
          </div>

          {/* Images Download */}
          <div className="bg-white rounded-lg shadow-card p-8 hover:-translate-y-2 hover:shadow-card-hover bounce-transition">
            <div className="w-16 h-16 bg-sky-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Image className="w-8 h-8 text-sky-blue" />
            </div>
            <h3 className="text-xl font-bold text-dark-gray mb-2 text-center">
              绘本图片
            </h3>
            <p className="text-sm text-medium-gray mb-4 text-center">
              ZIP 压缩包
            </p>
            <p className="text-xs text-light-gray mb-4 text-center">
              {state.scenes.length} 张图片
            </p>
            <Button onClick={handleDownloadImages} className="w-full !h-12 !py-0">
              <Download className="w-5 h-5 mr-2" />
              下载
            </Button>
          </div>

          {/* Audio Download */}
          <div className="bg-white rounded-lg shadow-card p-8 hover:-translate-y-2 hover:shadow-card-hover bounce-transition">
            <div className="w-16 h-16 bg-lavender-purple/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Music className="w-8 h-8 text-lavender-purple" />
            </div>
            <h3 className="text-xl font-bold text-dark-gray mb-2 text-center">
              故事语音
            </h3>
            <p className="text-sm text-medium-gray mb-4 text-center">
              MP3 格式
            </p>
            <p className="text-xs text-light-gray mb-4 text-center">
              约 {Math.round((state.voiceSettings?.duration || 0) / 60)} 分钟
            </p>
            <Button onClick={handleDownloadAudio} className="w-full !h-12 !py-0">
              <Download className="w-5 h-5 mr-2" />
              下载
            </Button>
          </div>
        </div>

        {/* Important notice */}
        <div className="bg-warning/10 border-2 border-warning/30 rounded-lg p-6 mb-12">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-warning rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-sm font-bold">!</span>
            </div>
            <div>
              <h4 className="font-bold text-dark-gray mb-2">重要提示</h4>
              <p className="text-sm text-medium-gray leading-relaxed">
                所有生成的文件将在 24 小时后自动删除。请及时下载保存。
                我们不会保存任何您的数据和 API 配置信息。
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-center gap-4">
          <Button variant="secondary" onClick={handleNewStory} size="large">
            创建新故事
          </Button>
        </div>

        {/* Thank you message */}
        <div className="text-center mt-12">
          <p className="text-lg text-medium-gray">
            感谢使用魔法故事屋！希望 {state.childInfo?.name} 喜欢这个故事
          </p>
        </div>
      </div>
    </div>
  );
};
