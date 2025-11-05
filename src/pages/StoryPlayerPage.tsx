import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, Story } from '../lib/supabase';
import { Play, Pause, Volume2, Home, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StoryPlayerPage() {
  const { slug } = useParams();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    loadStory();
  }, [slug]);

  async function loadStory() {
    if (!slug) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('page_slug', slug)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        toast.error('故事不存在');
        return;
      }

      setStory(data);

      // Initialize audio if voice URL exists
      if (data.voice_url && audioRef.current) {
        audioRef.current.src = data.voice_url;
      }
    } catch (error) {
      console.error('Error loading story:', error);
      toast.error('加载故事失败');
    } finally {
      setLoading(false);
    }
  }

  const togglePlay = () => {
    if (!audioRef.current || !story?.voice_url) return;

    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setPlaying(!playing);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">故事不存在</p>
          <Link to="/" className="text-purple-600 hover:text-purple-700 font-semibold">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  // Determine theme color based on story theme
  const getThemeColor = () => {
    const theme = story.theme?.toLowerCase() || '';
    if (theme.includes('睡前')) return 'from-purple-500 to-indigo-600';
    if (theme.includes('冒险')) return 'from-orange-500 to-red-600';
    if (theme.includes('教育')) return 'from-blue-500 to-cyan-600';
    if (theme.includes('友情')) return 'from-green-500 to-teal-600';
    if (theme.includes('童话')) return 'from-pink-500 to-rose-600';
    if (theme.includes('科学')) return 'from-cyan-500 to-blue-600';
    return 'from-purple-500 to-pink-600';
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getThemeColor().replace('from-', 'from-').replace('to-', 'to-')}`}>
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-white hover:text-white/80 transition-colors flex items-center space-x-2">
            <Home className="w-5 h-5" />
            <span>返回首页</span>
          </Link>
          <div className="flex items-center space-x-2 text-white">
            <BookOpen className="w-5 h-5" />
            <span className="font-semibold">童话故事</span>
          </div>
        </div>
      </div>

      {/* Story Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          {/* Title */}
          <h1 className="text-4xl font-bold text-center mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {story.title}
          </h1>

          {/* Meta Info */}
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600 mb-8">
            <span>{story.word_count || 0} 字</span>
            {story.theme && (
              <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full font-medium">
                {story.theme}
              </span>
            )}
            <span>{new Date(story.created_at).toLocaleDateString('zh-CN')}</span>
          </div>

          {/* Audio Player */}
          {story.voice_url && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-center mb-4">
                <button
                  onClick={togglePlay}
                  className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white hover:shadow-lg transition-all"
                >
                  {playing ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                </button>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{formatTime(currentTime)}</span>
                  <div className="flex items-center space-x-1">
                    <Volume2 className="w-4 h-4" />
                    <span>语音朗读</span>
                  </div>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <audio
                ref={audioRef}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setPlaying(false)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            </div>
          )}

          {/* Story Content */}
          <div className="prose prose-lg max-w-none">
            {story.content.split('\n').map((paragraph, index) => (
              paragraph.trim() && (
                <p key={index} className="mb-6 leading-relaxed text-gray-800">
                  {paragraph}
                </p>
              )
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="text-center mt-8">
          <Link
            to="/create-story"
            className="inline-block bg-white text-purple-600 px-8 py-4 rounded-full font-semibold hover:shadow-xl transition-all"
          >
            创作更多故事
          </Link>
        </div>
      </div>
    </div>
  );
}
