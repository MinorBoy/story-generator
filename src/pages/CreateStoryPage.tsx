import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { supabase, ChildCharacter } from '../lib/supabase';
import { apiConfigManager } from '../lib/apiConfigManager';
import { Sparkles, Mic, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const THEMES = [
  { id: 'bedtime', name: '睡前故事', emoji: '🌙', color: 'from-purple-400 to-purple-600' },
  { id: 'adventure', name: '冒险故事', emoji: '🗺️', color: 'from-orange-400 to-orange-600' },
  { id: 'educational', name: '教育故事', emoji: '📚', color: 'from-blue-400 to-blue-600' },
  { id: 'friendship', name: '友情故事', emoji: '🤝', color: 'from-green-400 to-green-600' },
  { id: 'fairy', name: '童话故事', emoji: '🧚', color: 'from-pink-400 to-pink-600' },
  { id: 'science', name: '科学故事', emoji: '🔬', color: 'from-cyan-400 to-cyan-600' },
];

export default function CreateStoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [characters, setCharacters] = useState<ChildCharacter[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<ChildCharacter | null>(null);
  const [selectedTheme, setSelectedTheme] = useState('');
  const [generatingStory, setGeneratingStory] = useState(false);
  const [generatingVoice, setGeneratingVoice] = useState(false);
  const [story, setStory] = useState<any>(null);
  const [apiConfig, setApiConfig] = useState<any>(null);

  useEffect(() => {
    loadCharacters();
    loadApiConfig();
  }, [user]);

  async function loadCharacters() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('child_characters')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true);

      if (error) throw error;
      setCharacters(data || []);
    } catch (error) {
      console.error('Error loading characters:', error);
      toast.error('加载角色列表失败');
    }
  }

  async function loadApiConfig() {
    try {
      // 使用本地存储的API配置
      const localConfig = apiConfigManager.load();
      if (localConfig) {
        setApiConfig(localConfig);
      } else {
        // 如果没有本地配置，使用默认配置
        const defaultConfig = apiConfigManager.getDefault();
        setApiConfig(defaultConfig);
      }
    } catch (error) {
      console.error('Error loading API config:', error);
    }
  }

  async function handleGenerateStory() {
    if (!selectedCharacter || !selectedTheme) {
      toast.error('请选择角色和主题');
      return;
    }

    if (!apiConfig?.text?.apiKey) {
      toast.error('API配置未完成，请先配置API密钥');
      // 跳转到API配置页面
      navigate('/characters?setup=api');
      return;
    }

    setGeneratingStory(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const token = userData?.user;

      if (!token) throw new Error('未登录');

      const response = await supabase.functions.invoke('generate-story', {
        body: {
          characterInfo: selectedCharacter,
          theme: THEMES.find(t => t.id === selectedTheme)?.name || selectedTheme,
          apiConfig: apiConfig.text
        }
      });

      if (response.error) throw response.error;

      if (response.data?.error) {
        throw new Error(response.data.error.message);
      }

      const generatedStory = response.data?.data?.story;
      if (!generatedStory) throw new Error('故事生成失败');

      setStory(generatedStory);
      setStep(3);
      toast.success('故事创作成功！');
    } catch (error: any) {
      console.error('Story generation error:', error);
      toast.error(error.message || '故事生成失败');
    } finally {
      setGeneratingStory(false);
    }
  }

  async function handleGenerateVoice() {
    if (!story) return;

    if (!apiConfig?.voice?.apiKey) {
      toast.error('语音API配置未完成');
      return;
    }

    setGeneratingVoice(true);
    try {
      const response = await supabase.functions.invoke('generate-voice', {
        body: {
          storyId: story.id,
          storyContent: story.content,
          apiConfig: apiConfig.voice
        }
      });

      if (response.error) throw response.error;

      if (response.data?.error) {
        throw new Error(response.data.error.message);
      }

      const updatedStory = response.data?.data?.story;
      if (!updatedStory) throw new Error('语音生成失败');

      setStory(updatedStory);
      toast.success('语音生成成功！');
      navigate(`/story/${updatedStory.page_slug}`);
    } catch (error: any) {
      console.error('Voice generation error:', error);
      toast.error(error.message || '语音生成失败');
    } finally {
      setGeneratingVoice(false);
    }
  }

  function handleSkipVoice() {
    if (story) {
      navigate(`/story/${story.page_slug}`);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold ${
                  s <= step ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {s}
                </div>
                {s < 3 && (
                  <div className={`w-16 h-1 ${s < step ? 'bg-purple-600' : 'bg-gray-200'}`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600 max-w-md mx-auto">
            <span>选择角色</span>
            <span>选择主题</span>
            <span>生成故事</span>
          </div>
        </div>

        {/* Step 1: Select Character */}
        {step === 1 && (
          <div className="bg-white rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-center mb-6">选择角色</h2>
            
            {characters.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">还没有角色，请先创建一个</p>
                <button
                  onClick={() => navigate('/characters')}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold"
                >
                  去创建角色
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {characters.map((character) => (
                    <button
                      key={character.id}
                      onClick={() => setSelectedCharacter(character)}
                      className={`p-6 rounded-2xl border-2 text-left transition-all ${
                        selectedCharacter?.id === character.id
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xl font-bold">
                          {character.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{character.name}</h3>
                          <p className="text-sm text-gray-600">
                            {character.age}岁 · {character.gender === 'boy' ? '男孩' : '女孩'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => setStep(2)}
                  disabled={!selectedCharacter}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <span>下一步</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 2: Select Theme */}
        {step === 2 && (
          <div className="bg-white rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-center mb-6">选择故事主题</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={`p-6 rounded-2xl border-2 text-center transition-all ${
                    selectedTheme === theme.id
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="text-4xl mb-2">{theme.emoji}</div>
                  <div className="font-semibold">{theme.name}</div>
                </button>
              ))}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border-2 border-gray-300 py-4 rounded-full font-semibold hover:bg-gray-50 transition-all"
              >
                上一步
              </button>
              <button
                onClick={handleGenerateStory}
                disabled={!selectedTheme || generatingStory}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {generatingStory ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>正在创作...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>开始创作</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Story Generated */}
        {step === 3 && story && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8">
              <h2 className="text-3xl font-bold text-center mb-2">{story.title}</h2>
              <div className="text-center text-gray-600 mb-6">
                {story.word_count || 0} 字
              </div>
              
              <div className="prose prose-lg max-w-none">
                {story.content.split('\n').map((para: string, i: number) => (
                  para.trim() && <p key={i} className="mb-4 leading-relaxed">{para}</p>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-4">添加语音朗读</h3>
              <p className="text-gray-600 mb-6">
                生成温柔动听的语音朗读，让故事更加生动
              </p>
              
              <div className="flex space-x-4">
                <button
                  onClick={handleSkipVoice}
                  className="flex-1 border-2 border-gray-300 py-4 rounded-full font-semibold hover:bg-gray-50 transition-all"
                >
                  跳过此步
                </button>
                <button
                  onClick={handleGenerateVoice}
                  disabled={generatingVoice}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {generatingVoice ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>生成中...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      <span>生成语音</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
