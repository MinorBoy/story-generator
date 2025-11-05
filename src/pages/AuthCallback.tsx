import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const hashFragment = window.location.hash;

        if (hashFragment && hashFragment.length > 0) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(hashFragment);

          if (error) {
            console.error('Error exchanging code:', error);
            toast.error('认证失败: ' + error.message);
            navigate('/login');
            return;
          }

          if (data.session) {
            toast.success('登录成功！');
            navigate('/dashboard');
            return;
          }
        }

        navigate('/login');
      } catch (error) {
        console.error('Auth callback error:', error);
        toast.error('认证过程出错');
        navigate('/login');
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-lg">正在验证您的账号...</p>
      </div>
    </div>
  );
}
