import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { supabase, Story } from '../lib/supabase';
import { BookOpen, Search, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StoriesPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [filteredStories, setFilteredStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadStories();
  }, [user]);

  useEffect(() => {
    filterStories();
  }, [searchQuery, stories]);

  async function loadStories() {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStories(data || []);
      setFilteredStories(data || []);
    } catch (error) {
      console.error('Error loading stories:', error);
      toast.error('加载故事列表失败');
    } finally {
      setLoading(false);
    }
  }

  function filterStories() {
    if (!searchQuery.trim()) {
      setFilteredStories(stories);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = stories.filter(story =>
      story.title.toLowerCase().includes(query) ||
      story.content.toLowerCase().includes(query) ||
      story.theme?.toLowerCase().includes(query)
    );
    setFilteredStories(filtered);
  }

  async function handleDelete(storyId: string) {
    if (!confirm('确定要删除这个故事吗？')) return;

    try {
      const { error } = await supabase
        .from('stories')
        .delete()
        .eq('id', storyId);

      if (error) throw error;
      toast.success('故事已删除');
      loadStories();
    } catch (error) {
      console.error('Error deleting story:', error);
      toast.error('删除失败');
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">我的故事</h1>
            <p className="text-gray-600 mt-1">共 {stories.length} 个故事</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              placeholder="搜索故事标题、内容或主题..."
            />
          </div>
        </div>

        {filteredStories.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery ? '没有找到匹配的故事' : '还没有创作任何故事'}
            </h3>
            {!searchQuery && (
              <>
                <p className="text-gray-600 mb-6">开始创作第一个故事吧</p>
                <Link
                  to="/create-story"
                  className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
                >
                  创作故事
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => (
              <div key={story.id} className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all">
                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                  {story.title}
                </h3>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {story.content}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>{story.word_count || 0} 字</span>
                  <span>{new Date(story.created_at).toLocaleDateString('zh-CN')}</span>
                </div>

                {story.theme && (
                  <div className="mb-4">
                    <span className="inline-block bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-xs font-medium">
                      {story.theme}
                    </span>
                  </div>
                )}

                <div className="flex space-x-2">
                  <Link
                    to={`/story/${story.page_slug}`}
                    className="flex-1 flex items-center justify-center space-x-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-xl text-sm font-semibold hover:shadow-md transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    <span>查看</span>
                  </Link>
                  
                  <button
                    onClick={() => handleDelete(story.id)}
                    className="px-4 py-2 border border-red-300 text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
