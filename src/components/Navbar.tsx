import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, User, LogOut, LayoutDashboard, Users, BookMarked } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, profile, signOut, isSuperAdmin } = useAuth();
  const navigate = useNavigate();

  // 调试信息
  console.log('Navbar render:', {
    user: user?.email,
    isSuperAdmin,
    profile: profile?.is_super_admin
  });

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('已成功退出登录');
      navigate('/');
    } catch (error) {
      toast.error('退出登录失败');
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2">
              <BookOpen className="w-8 h-8 text-purple-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                童话故事生成器
              </span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>仪表板</span>
                </Link>
                
                <Link
                  to="/characters"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1"
                >
                  <Users className="w-4 h-4" />
                  <span>角色管理</span>
                </Link>
                
                <Link
                  to="/stories"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1"
                >
                  <BookMarked className="w-4 h-4" />
                  <span>我的故事</span>
                </Link>

                {isSuperAdmin && (
                  <Link
                    to="/admin"
                    className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 bg-yellow-50 border border-yellow-200 rounded-md"
                  >
                    <span>🔧</span>
                    <span>系统管理</span>
                  </Link>
                )}

                <div className="flex items-center space-x-2 pl-4 border-l border-gray-200">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{profile?.full_name || user.email}</span>
                  </div>
                  
                  <button
                    onClick={handleSignOut}
                    className="text-gray-500 hover:text-red-600 p-2 rounded-lg"
                    title="退出登录"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/pricing"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium"
                >
                  定价
                </Link>
                
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium"
                >
                  登录
                </Link>
                
                <Link
                  to="/signup"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-lg transition-shadow"
                >
                  免费注册
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
