import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { Textarea } from './Input';
import { Moon, Star, Heart, BookOpen, Languages, Coffee, Lightbulb, Laugh, ArrowLeft } from 'lucide-react';
import { StoryTheme, ThemeCardData } from '../types';

const themeData: ThemeCardData[] = [
  {
    id: 'bedtime',
    name: '睡前故事',
    description: '温馨宁静的睡前时光',
    icon: 'moon',
    color: 'lavender-purple',
  },
  {
    id: 'goodHabits',
    name: '好习惯故事',
    description: '培养良好的生活习惯',
    icon: 'heart',
    color: 'grass-green',
  },
  {
    id: 'traditional',
    name: '传统故事',
    description: '经典的文化传承',
    icon: 'book',
    color: 'coral-red',
  },
  {
    id: 'poetry',
    name: '诗歌故事',
    description: '充满韵律的诗意世界',
    icon: 'star',
    color: 'pink-dream',
  },
  {
    id: 'english',
    name: '英文故事',
    description: '快乐学习英语',
    icon: 'languages',
    color: 'sky-blue',
  },
  {
    id: 'lifeStory',
    name: '生活趣事',
    description: '日常生活中的小故事',
    icon: 'coffee',
    color: 'vibrant-orange',
  },
  {
    id: 'creative',
    name: '创意故事',
    description: '天马行空的想象力',
    icon: 'lightbulb',
    color: 'sunny-yellow',
  },
  {
    id: 'funny',
    name: '搞笑故事',
    description: '欢乐有趣的冒险',
    icon: 'laugh',
    color: 'turquoise',
  },
];

const iconMap: Record<string, React.ReactNode> = {
  moon: <Moon className="w-10 h-10" />,
  heart: <Heart className="w-10 h-10" />,
  book: <BookOpen className="w-10 h-10" />,
  star: <Star className="w-10 h-10" />,
  languages: <Languages className="w-10 h-10" />,
  coffee: <Coffee className="w-10 h-10" />,
  lightbulb: <Lightbulb className="w-10 h-10" />,
  laugh: <Laugh className="w-10 h-10" />,
};

export const Step2ThemeSelection: React.FC = () => {
  const { state, setThemeSelection, setCurrentStep } = useApp();
  const [selectedTheme, setSelectedTheme] = useState<StoryTheme | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

  const handleContinue = () => {
    if (!selectedTheme) {
      alert('请选择一个故事主题');
      return;
    }
    setThemeSelection({
      theme: selectedTheme,
      customPrompt: selectedTheme === 'custom' ? customPrompt : undefined,
    });
    setCurrentStep(3);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(1)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            选择你喜欢的故事主题
          </h2>
          <p className="text-xl text-medium-gray">
            为 <span className="font-bold text-coral-red">{state.childInfo?.name}</span> 选择一个故事类型
          </p>
        </div>

        {/* Theme cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-12">
          {themeData.map((theme) => (
            <button
              key={theme.id}
              onClick={() => setSelectedTheme(theme.id)}
              className={`
                group bg-white rounded-lg p-8 shadow-card
                bounce-transition hover:-translate-y-4 hover:rotate-[-2deg] hover:shadow-card-hover
                ${
                  selectedTheme === theme.id
                    ? 'ring-4 ring-offset-4 ring-' + theme.color + ' scale-105'
                    : ''
                }
              `}
            >
              <div
                className={`
                  w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center
                  bounce-transition group-hover:scale-110 group-hover:rotate-[10deg]
                  bg-${theme.color} text-white shadow-card
                `}
                style={{
                  backgroundColor: `var(--${theme.color}, #ff6b6b)`,
                }}
              >
                {iconMap[theme.icon]}
              </div>
              <h3 className="text-2xl font-bold text-dark-gray mb-2">
                {theme.name}
              </h3>
              <p className="text-base text-medium-gray">
                {theme.description}
              </p>
            </button>
          ))}
        </div>

        {/* Custom theme option */}
        <div className="bg-white rounded-lg shadow-card p-8 md:p-12 max-w-3xl mx-auto mb-12">
          <div className="flex items-center gap-3 mb-4">
            <input
              type="checkbox"
              id="custom"
              checked={selectedTheme === 'custom'}
              onChange={(e) => setSelectedTheme(e.target.checked ? 'custom' : null)}
              className="w-6 h-6 rounded border-2 border-border-gray text-coral-red focus:ring-coral-red"
            />
            <label htmlFor="custom" className="text-xl font-bold text-dark-gray">
              自定义主题
            </label>
          </div>
          {selectedTheme === 'custom' && (
            <Textarea
              placeholder="请描述你想要的故事主题，例如：关于小恐龙学会分享的故事..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="mt-4"
            />
          )}
        </div>

        {/* Continue button */}
        <div className="flex justify-center gap-4">
          <Button variant="secondary" onClick={() => setCurrentStep(1)}>
            返回
          </Button>
          <Button onClick={handleContinue}>
            继续
          </Button>
        </div>
      </div>
    </div>
  );
};
