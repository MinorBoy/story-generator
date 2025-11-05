import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { supabase, ChildCharacter } from '../lib/supabase';
import { Plus, Edit, Trash2, User, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CharactersPage() {
  const { user } = useAuth();
  const [characters, setCharacters] = useState<ChildCharacter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<ChildCharacter | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'boy' as 'boy' | 'girl',
    personality: '',
    interests: '',
    education_goals: ''
  });

  useEffect(() => {
    loadCharacters();
  }, [user]);

  async function loadCharacters() {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('child_characters')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCharacters(data || []);
    } catch (error) {
      console.error('Error loading characters:', error);
      toast.error('加载角色列表失败');
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingCharacter(null);
    setFormData({
      name: '',
      age: '',
      gender: 'boy',
      personality: '',
      interests: '',
      education_goals: ''
    });
    setShowModal(true);
  }

  function openEditModal(character: ChildCharacter) {
    setEditingCharacter(character);
    setFormData({
      name: character.name,
      age: character.age?.toString() || '',
      gender: (character.gender as 'boy' | 'girl') || 'boy',
      personality: character.personality || '',
      interests: character.interests || '',
      education_goals: character.education_goals || ''
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.name) {
      toast.error('请填写角色名称');
      return;
    }

    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      // 检查用户是否已认证
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('认证已过期，请重新登录');
        return;
      }

      if (editingCharacter) {
        // Update
        const { data, error } = await supabase
          .from('child_characters')
          .update({
            name: formData.name,
            age: formData.age ? parseInt(formData.age) : null,
            gender: formData.gender,
            personality: formData.personality,
            interests: formData.interests,
            education_goals: formData.education_goals
          })
          .eq('id', editingCharacter.id)
          .eq('user_id', user.id);

        if (error) {
          console.error('Update error:', error);
          throw error;
        }
        toast.success('角色更新成功');
      } else {
        // Create
        const { data, error } = await supabase
          .from('child_characters')
          .insert({
            user_id: user.id,
            name: formData.name,
            age: formData.age ? parseInt(formData.age) : null,
            gender: formData.gender,
            personality: formData.personality,
            interests: formData.interests,
            education_goals: formData.education_goals
          });

        if (error) {
          console.error('Insert error:', error);
          throw error;
        }
        toast.success('角色创建成功');
      }

      setShowModal(false);
      loadCharacters();
    } catch (error: any) {
      console.error('Error saving character:', error);
      if (error.message?.includes('CORS')) {
        toast.error('认证失败，请重新登录');
      } else {
        toast.error(error.message || '保存失败');
      }
    }
  }

  async function handleDelete(characterId: string) {
    if (!confirm('确定要删除这个角色吗？')) return;

    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      // 检查用户是否已认证
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('认证已过期，请重新登录');
        return;
      }

      const { data, error } = await supabase
        .from('child_characters')
        .update({ is_active: false })
        .eq('id', characterId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Delete error:', error);
        throw error;
      }
      toast.success('角色已删除');
      loadCharacters();
    } catch (error: any) {
      console.error('Error deleting character:', error);
      if (error.message?.includes('CORS')) {
        toast.error('认证失败，请重新登录');
      } else {
        toast.error(error.message || '删除失败');
      }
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
            <h1 className="text-3xl font-bold text-gray-900">角色管理</h1>
            <p className="text-gray-600 mt-1">管理孩子的角色信息</p>
          </div>
          <button
            onClick={openCreateModal}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>添加角色</span>
          </button>
        </div>

        {characters.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">还没有角色</h3>
            <p className="text-gray-600 mb-6">创建第一个角色来开始创作故事</p>
            <button
              onClick={openCreateModal}
              className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
            >
              添加角色
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters.map((character) => (
              <div key={character.id} className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {character.name.charAt(0)}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditModal(character)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(character.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">{character.name}</h3>
                
                <div className="space-y-2 text-sm">
                  {character.age && (
                    <p className="text-gray-600">年龄: {character.age}岁</p>
                  )}
                  {character.gender && (
                    <p className="text-gray-600">
                      性别: {character.gender === 'boy' ? '男孩' : '女孩'}
                    </p>
                  )}
                  {character.personality && (
                    <p className="text-gray-600">性格: {character.personality}</p>
                  )}
                  {character.interests && (
                    <p className="text-gray-600">兴趣: {character.interests}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingCharacter ? '编辑角色' : '添加角色'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  角色名称 *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  placeholder="例如：小明"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  年龄
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  placeholder="例如：5"
                  min="1"
                  max="18"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  性别
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="boy"
                      checked={formData.gender === 'boy'}
                      onChange={(e) => setFormData({ ...formData, gender: 'boy' })}
                      className="text-purple-600 focus:ring-purple-600"
                    />
                    <span>男孩</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="girl"
                      checked={formData.gender === 'girl'}
                      onChange={(e) => setFormData({ ...formData, gender: 'girl' })}
                      className="text-purple-600 focus:ring-purple-600"
                    />
                    <span>女孩</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  性格特点
                </label>
                <input
                  type="text"
                  value={formData.personality}
                  onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  placeholder="例如：活泼开朗、好奇心强"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  兴趣爱好
                </label>
                <input
                  type="text"
                  value={formData.interests}
                  onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  placeholder="例如：恐龙、太空探险"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  教育目标
                </label>
                <textarea
                  value={formData.education_goals}
                  onChange={(e) => setFormData({ ...formData, education_goals: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  placeholder="例如：培养勇敢精神、学习分享"
                  rows={3}
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  {editingCharacter ? '保存' : '创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
