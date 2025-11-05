import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { supabase, Story, ChildCharacter, Subscription } from '../lib/supabase';
import { BookOpen, Users, Sparkles, Crown, Plus, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    totalStories: 0,
    totalCharacters: 0,
    storiesUsed: 0,
    storiesLimit: 3,
    isPaid: false
  });
  const [recentStories, setRecentStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  async function loadDashboardData() {
    if (!user) return;

    try {
      setLoading(true);

      // Load stories
      const { data: stories } = await supabase
        .from('stories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Load characters
      const { data: characters } = await supabase
        .from('child_characters')
        .select('*')
        .eq('user_id', user.id);

      // Check subscription
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      const isPaid = !!subscriptions;
      
      // Get limits from system config
      const limitKey = isPaid ? 'paid_user_limits' : 'free_user_limits';
      const { data: config } = await supabase
        .from('system_configs')
        .select('config_value')
        .eq('config_key', limitKey)
        .maybeSingle();

      const limits = config?.config_value || { max_stories: 3, max_words: 2000 };

      setStats({
        totalStories: stories?.length || 0,
        totalCharacters: characters?.length || 0,
        storiesUsed: stories?.length || 0,
        storiesLimit: limits.max_stories,
        isPaid
      });

      setRecentStories(stories?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('加载仪表板数据失败');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  const quotaPercentage = (stats.storiesUsed / stats.storiesLimit) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            欢迎回来，{profile?.full_name || '用户'}
          </h1>
          <p className="text-gray-600">准备创作新的故事了吗？</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Quota Card */}
          <div className="col-span-2 bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold opacity-90">故事配额</h3>
                <div className="text-3xl font-bold mt-1">
                  {stats.storiesUsed} / {stats.storiesLimit}
                </div>
              </div>
              {stats.isPaid ? (
                <Crown className="w-12 h-12 opacity-80" />
              ) : (
                <Sparkles className="w-12 h-12 opacity-80" />
              )}
            </div>
            
            <div className="bg-white/20 rounded-full h-3 mb-3">
              <div
                className="bg-white rounded-full h-3 transition-all"
                style={{ width: `${Math.min(quotaPercentage, 100)}%` }}
              ></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm opacity-90">
                {stats.isPaid ? '付费会员' : '免费用户'}
              </span>
              {!stats.isPaid && (
                <Link
                  to="/pricing"
                  className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition-all"
                >
                  升级会员
                </Link>
              )}
            </div>
          </div>

          {/* Total Stories */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">总故事数</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalStories}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Total Characters */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">角色数量</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalCharacters}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/create-story"
            className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">创作新故事</h3>
            <p className="text-gray-600 text-sm">为孩子生成专属故事</p>
          </Link>

          <Link
            to="/characters"
            className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all group"
          >
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">管理角色</h3>
            <p className="text-gray-600 text-sm">添加或编辑孩子信息</p>
          </Link>

          <Link
            to="/stories"
            className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">故事库</h3>
            <p className="text-gray-600 text-sm">查看所有创作的故事</p>
          </Link>
        </div>

        {/* Recent Stories */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">最近的故事</h2>
            <Link to="/stories" className="text-purple-600 text-sm font-semibold hover:text-purple-700">
              查看全部
            </Link>
          </div>

          {recentStories.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">还没有创作任何故事</p>
              <Link
                to="/create-story"
                className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
              >
                创作第一个故事
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentStories.map((story) => (
                <Link
                  key={story.id}
                  to={`/story/${story.page_slug}`}
                  className="block p-4 border border-gray-200 rounded-2xl hover:border-purple-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{story.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{story.content}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-xs text-gray-500">
                          {story.word_count || 0} 字
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(story.created_at).toLocaleDateString('zh-CN')}
                        </span>
                        {story.theme && (
                          <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                            {story.theme}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
