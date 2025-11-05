import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function SuperAdminSetup() {
  const { user, checkSuperAdminStatus } = useAuth();
  const [email, setEmail] = useState('eelxdboz@minimax.com');
  const [loading, setLoading] = useState(false);

  const setupSuperAdmin = async () => {
    setLoading(true);
    try {
      // 直接调用检查超级管理员状态的函数
      // 如果邮箱在预定义列表中，将自动设置为超级管理员
      const isAdmin = await checkSuperAdminStatus();
      
      if (isAdmin) {
        toast.success('超级管理员状态已激活！请刷新页面查看"🔧 系统管理"入口。');
        console.log('Super admin status activated for:', email);
      } else {
        toast.error('该邮箱不在超级管理员列表中');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('设置失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">超级管理员设置</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            用户邮箱
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <p className="text-sm text-blue-800">
            当前登录用户: {user?.email || '未登录'}
          </p>
          <p className="text-sm text-blue-600 mt-1">
            将为上述邮箱设置为超级管理员
          </p>
        </div>
        
        <button
          onClick={setupSuperAdmin}
          disabled={loading}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? '设置中...' : '设置超级管理员'}
        </button>
      </div>
    </div>
  );
}