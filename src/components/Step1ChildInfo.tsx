import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { Input } from './Input';
import { User, Smile } from 'lucide-react';

export const Step1ChildInfo: React.FC = () => {
  const { setChildInfo, setCurrentStep } = useApp();
  const [name, setName] = useState('');
  const [age, setAge] = useState(6);
  const [gender, setGender] = useState<'boy' | 'girl'>('boy');
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!name.trim()) {
      setError('请输入孩子的姓名');
      return;
    }
    setChildInfo({ name: name.trim(), age, gender });
    setCurrentStep(2);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-2xl">
        {/* Hero section */}
        <div className="text-center mb-12">
          <div className="inline-block animate-bounce-scale mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-coral-red to-vibrant-orange rounded-full flex items-center justify-center shadow-button">
              <Smile className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 gradient-text">
            欢迎来到魔法故事屋
          </h1>
          <p className="text-xl md:text-2xl text-medium-gray">
            让我们一起为你的宝贝创作专属的绘本故事吧
          </p>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-lg shadow-card p-8 md:p-12 space-y-8">
          {/* Name input */}
          <div>
            <Input
              label="孩子的名字"
              placeholder="请输入孩子的名字"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              error={error}
            />
          </div>

          {/* Age slider */}
          <div>
            <label className="block text-lg font-bold text-dark-gray mb-4">
              孩子的年龄：{age} 岁
            </label>
            <input
              type="range"
              min="2"
              max="12"
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value))}
              className="w-full h-2 bg-border-gray rounded-pill appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #ff6b6b 0%, #ff8e53 ${((age - 2) / 10) * 100}%, #e2e8f0 ${((age - 2) / 10) * 100}%, #e2e8f0 100%)`,
              }}
            />
            <div className="flex justify-between mt-2 text-sm text-light-gray">
              <span>2岁</span>
              <span>12岁</span>
            </div>
          </div>

          {/* Gender selection */}
          <div>
            <label className="block text-lg font-bold text-dark-gray mb-4">
              性别
            </label>
            <div className="flex gap-4">
              <button
                onClick={() => setGender('boy')}
                className={`
                  flex-1 h-24 rounded-lg border-4 flex flex-col items-center justify-center gap-2
                  bounce-transition hover:scale-105
                  ${
                    gender === 'boy'
                      ? 'border-sky-blue bg-sky-blue/10 shadow-card'
                      : 'border-border-gray bg-white hover:border-sky-blue/50'
                  }
                `}
              >
                <User className={`w-10 h-10 ${gender === 'boy' ? 'text-sky-blue' : 'text-medium-gray'}`} />
                <span className={`font-bold ${gender === 'boy' ? 'text-sky-blue' : 'text-medium-gray'}`}>
                  男孩
                </span>
              </button>
              <button
                onClick={() => setGender('girl')}
                className={`
                  flex-1 h-24 rounded-lg border-4 flex flex-col items-center justify-center gap-2
                  bounce-transition hover:scale-105
                  ${
                    gender === 'girl'
                      ? 'border-pink-dream bg-pink-dream/10 shadow-card'
                      : 'border-border-gray bg-white hover:border-pink-dream/50'
                  }
                `}
              >
                <User className={`w-10 h-10 ${gender === 'girl' ? 'text-pink-dream' : 'text-medium-gray'}`} />
                <span className={`font-bold ${gender === 'girl' ? 'text-pink-dream' : 'text-medium-gray'}`}>
                  女孩
                </span>
              </button>
            </div>
          </div>

          {/* Continue button */}
          <div className="pt-4">
            <Button onClick={handleContinue} className="w-full" size="large">
              开始创作
            </Button>
          </div>
        </div>

        {/* Decorative clouds */}
        <div className="fixed top-20 left-10 w-32 h-20 bg-white/40 rounded-full blur-xl cloud opacity-50" />
        <div className="fixed top-40 right-20 w-40 h-24 bg-white/30 rounded-full blur-xl cloud opacity-50" style={{ animationDelay: '5s' }} />
      </div>
    </div>
  );
};
