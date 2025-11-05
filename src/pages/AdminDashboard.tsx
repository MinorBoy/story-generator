import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';
import { Settings, Users, Database, Shield, Activity, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

interface SystemConfig {
  id: string;
  config_key: string;
  config_value: any;
  config_type: 'string' | 'number' | 'boolean' | 'json';
  category: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  is_super_admin: boolean;
  created_at: string;
}

interface SystemStats {
  total_users: number;
  total_characters: number;
  total_stories: number;
  active_configs: number;
}

export default function AdminDashboard() {
  const { user, isSuperAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'configs' | 'users' | 'monitor'>('overview');
  const [configs, setConfigs] = useState<SystemConfig[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    total_users: 0,
    total_characters: 0,
    total_stories: 0,
    active_configs: 0
  });
  const [loading, setLoading] = useState(true);

  // 权限检查
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!user || !isSuperAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);
      
      // 并行加载所有数据
      await Promise.all([
        loadSystemConfigs(),
        loadUsers(),
        loadSystemStats()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('加载仪表板数据失败');
    } finally {
      setLoading(false);
    }
  }

  async function loadSystemConfigs() {
    const { data, error } = await supabase
      .from('system_configs')
      .select('*')
      .order('category, config_key');

    if (error) throw error;
    setConfigs(data || []);
  }

  async function loadUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, is_super_admin, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    setUsers(data || []);
  }

  async function loadSystemStats() {
    try {
      // 获取用户统计
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // 获取角色统计
      const { count: characterCount } = await supabase
        .from('child_characters')
        .select('*', { count: 'exact', head: true });

      // 获取故事统计
      const { count: storyCount } = await supabase
        .from('stories')
        .select('*', { count: 'exact', head: true });

      // 获取活跃配置统计
      const { count: configCount } = await supabase
        .from('system_configs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      setStats({
        total_users: userCount || 0,
        total_characters: characterCount || 0,
        total_stories: storyCount || 0,
        active_configs: configCount || 0
      });
    } catch (error) {
      console.error('Error loading system stats:', error);
    }
  }

  const renderOverview = () => (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总用户数</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total_users}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Database className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总角色数</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total_characters}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Settings className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总故事数</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total_stories}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Activity className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">活跃配置</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.active_configs}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 快速操作 */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">快速操作</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setActiveTab('configs')}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-8 h-8 text-purple-600 mr-3" />
            <div className="text-left">
              <p className="font-medium text-gray-900">系统配置</p>
              <p className="text-sm text-gray-600">管理网站配置</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="w-8 h-8 text-blue-600 mr-3" />
            <div className="text-left">
              <p className="font-medium text-gray-900">用户管理</p>
              <p className="text-sm text-gray-600">管理用户账户</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('monitor')}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Activity className="w-8 h-8 text-green-600 mr-3" />
            <div className="text-left">
              <p className="font-medium text-gray-900">系统监控</p>
              <p className="text-sm text-gray-600">查看系统状态</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  const renderConfigs = () => {
    const [editingConfig, setEditingConfig] = useState<string | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editValues, setEditValues] = useState<{[key: string]: any}>({});
    const [newConfig, setNewConfig] = useState({
      config_key: '',
      config_value: '',
      config_type: 'string' as 'string' | 'number' | 'boolean' | 'json',
      category: '',
      description: ''
    });

    const categories = Array.from(new Set(configs.map(c => c.category).filter(Boolean)));
    const groupedConfigs = categories.map(category => ({
      category,
      configs: configs.filter(c => c.category === category)
    }));

    const handleEdit = (config: SystemConfig) => {
      setEditingConfig(config.id);
      setEditValues({
        [config.id]: config.config_value
      });
    };

    const handleSave = async (config: SystemConfig) => {
      try {
        const value = editValues[config.id];
        
        // 根据类型验证值
        let validatedValue = value;
        if (config.config_type === 'number') {
          validatedValue = parseFloat(value);
          if (isNaN(validatedValue)) {
            toast.error('请输入有效的数字');
            return;
          }
        } else if (config.config_type === 'boolean') {
          validatedValue = value === 'true' || value === true;
        } else if (config.config_type === 'json') {
          try {
            validatedValue = JSON.parse(value);
          } catch {
            toast.error('请输入有效的JSON格式');
            return;
          }
        }

        const { error } = await supabase
          .from('system_configs')
          .update({
            config_value: validatedValue,
            updated_at: new Date().toISOString()
          })
          .eq('id', config.id);

        if (error) throw error;

        toast.success('配置更新成功');
        setEditingConfig(null);
        setEditValues({});
        loadSystemConfigs();
      } catch (error: any) {
        console.error('Error updating config:', error);
        toast.error('更新配置失败: ' + error.message);
      }
    };

    const handleCancel = () => {
      setEditingConfig(null);
      setEditValues({});
    };

    const handleAddConfig = async () => {
      try {
        if (!newConfig.config_key || !newConfig.category) {
          toast.error('请填写配置键和分类');
          return;
        }

        let validatedValue = newConfig.config_value;
        if (newConfig.config_type === 'number') {
          validatedValue = parseFloat(newConfig.config_value);
          if (isNaN(validatedValue)) {
            toast.error('请输入有效的数字');
            return;
          }
        } else if (newConfig.config_type === 'boolean') {
          validatedValue = newConfig.config_value === 'true';
        } else if (newConfig.config_type === 'json') {
          try {
            validatedValue = JSON.parse(newConfig.config_value);
          } catch {
            toast.error('请输入有效的JSON格式');
            return;
          }
        }

        const { error } = await supabase
          .from('system_configs')
          .insert({
            config_key: newConfig.config_key,
            config_value: validatedValue,
            config_type: newConfig.config_type,
            category: newConfig.category,
            description: newConfig.description,
            is_active: true,
            created_by: user?.id,
            updated_by: user?.id
          });

        if (error) throw error;

        toast.success('配置添加成功');
        setShowAddForm(false);
        setNewConfig({
          config_key: '',
          config_value: '',
          config_type: 'string',
          category: '',
          description: ''
        });
        loadSystemConfigs();
      } catch (error: any) {
        console.error('Error adding config:', error);
        toast.error('添加配置失败: ' + error.message);
      }
    };

    const handleDelete = async (configId: string, configKey: string) => {
      if (!confirm(`确定要删除配置项 "${configKey}" 吗？`)) return;

      try {
        const { error } = await supabase
          .from('system_configs')
          .delete()
          .eq('id', configId);

        if (error) throw error;

        toast.success('配置删除成功');
        loadSystemConfigs();
      } catch (error: any) {
        console.error('Error deleting config:', error);
        toast.error('删除配置失败: ' + error.message);
      }
    };

    const renderValueInput = (config: SystemConfig) => {
      const value = editingConfig === config.id ? editValues[config.id] ?? config.config_value : config.config_value;
      
      if (editingConfig !== config.id) {
        return <span className="text-gray-900">{String(value)}</span>;
      }

      switch (config.config_type) {
        case 'boolean':
          return (
            <select
              value={String(value)}
              onChange={(e) => setEditValues(prev => ({...prev, [config.id]: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          );
        case 'json':
          return (
            <textarea
              value={String(value)}
              onChange={(e) => setEditValues(prev => ({...prev, [config.id]: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={3}
              placeholder="JSON格式"
            />
          );
        default:
          return (
            <input
              type={config.config_type === 'number' ? 'number' : 'text'}
              value={String(value)}
              onChange={(e) => setEditValues(prev => ({...prev, [config.id]: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          );
      }
    };

    return (
      <div className="space-y-6">
        {/* 添加配置按钮 */}
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">系统配置管理</h3>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            添加配置
          </button>
        </div>

        {/* 添加配置表单 */}
        {showAddForm && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-md font-medium text-gray-900 mb-4">添加新配置</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">配置键</label>
                <input
                  type="text"
                  value={newConfig.config_key}
                  onChange={(e) => setNewConfig(prev => ({...prev, config_key: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="例如: site_name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <input
                  type="text"
                  value={newConfig.category}
                  onChange={(e) => setNewConfig(prev => ({...prev, category: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="例如: basic"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                <select
                  value={newConfig.config_type}
                  onChange={(e) => setNewConfig(prev => ({...prev, config_type: e.target.value as any}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="string">字符串</option>
                  <option value="number">数字</option>
                  <option value="boolean">布尔值</option>
                  <option value="json">JSON</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <input
                  type="text"
                  value={newConfig.description}
                  onChange={(e) => setNewConfig(prev => ({...prev, description: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="配置项描述"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">配置值</label>
                {newConfig.config_type === 'json' ? (
                  <textarea
                    value={newConfig.config_value}
                    onChange={(e) => setNewConfig(prev => ({...prev, config_value: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    rows={3}
                    placeholder="JSON格式"
                  />
                ) : newConfig.config_type === 'boolean' ? (
                  <select
                    value={newConfig.config_value}
                    onChange={(e) => setNewConfig(prev => ({...prev, config_value: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                ) : (
                  <input
                    type={newConfig.config_type === 'number' ? 'number' : 'text'}
                    value={newConfig.config_value}
                    onChange={(e) => setNewConfig(prev => ({...prev, config_value: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                )}
              </div>
            </div>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={handleAddConfig}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                保存
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 配置列表 */}
        {groupedConfigs.map(({ category, configs: categoryConfigs }) => (
          <div key={category} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-md font-medium text-gray-900 mb-4 capitalize">{category} 配置</h4>
            <div className="space-y-4">
              {categoryConfigs.map((config) => (
                <div key={config.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{config.config_key}</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          config.config_type === 'string' ? 'bg-blue-100 text-blue-800' :
                          config.config_type === 'number' ? 'bg-green-100 text-green-800' :
                          config.config_type === 'boolean' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {config.config_type}
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          config.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {config.is_active ? '活跃' : '非活跃'}
                        </span>
                      </div>
                      {config.description && (
                        <p className="text-sm text-gray-600 mt-1">{config.description}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {editingConfig === config.id ? (
                        <>
                          <button
                            onClick={() => handleSave(config)}
                            className="text-green-600 hover:text-green-900 text-sm font-medium"
                          >
                            保存
                          </button>
                          <button
                            onClick={handleCancel}
                            className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                          >
                            取消
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEdit(config)}
                            className="text-purple-600 hover:text-purple-900 text-sm font-medium"
                          >
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(config.id, config.config_key)}
                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                          >
                            删除
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mt-2">
                    {renderValueInput(config)}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    最后更新: {new Date(config.updated_at).toLocaleString('zh-CN')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">用户管理</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  用户信息
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  权限
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  注册时间
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{user.full_name || '未设置姓名'}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.is_super_admin 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.is_super_admin ? '超级管理员' : '普通用户'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-purple-600 hover:text-purple-900 mr-3">
                      编辑
                    </button>
                    <button className="text-red-600 hover:text-red-900">
                      禁用
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderMonitor = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">系统监控</h3>
        <div className="text-center py-8 text-gray-500">
          <Activity className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>系统监控功能开发中...</p>
          <p className="text-sm mt-2">即将推出详细的系统监控面板</p>
        </div>
      </div>
    </div>
  );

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
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="px-4 py-6 sm:px-0">
          <div className="flex items-center space-x-2 mb-6">
            <Shield className="w-8 h-8 text-yellow-600" />
            <h1 className="text-3xl font-bold text-gray-900">系统管理</h1>
          </div>

          {/* 标签页导航 */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                概览
              </button>
              <button
                onClick={() => setActiveTab('configs')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'configs'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                系统配置
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                用户管理
              </button>
              <button
                onClick={() => setActiveTab('monitor')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'monitor'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                系统监控
              </button>
            </nav>
          </div>

          {/* 内容区域 */}
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'configs' && renderConfigs()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'monitor' && renderMonitor()}
        </div>
      </div>
    </div>
  );
}