import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { supabase } from '../lib/supabase';
import { Check, Crown, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PricingPage() {
  const { user } = useAuth();
  const [subscriptionConfig, setSubscriptionConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPricingConfig();
  }, []);

  async function loadPricingConfig() {
    try {
      setLoading(true);
      
      // Load subscription price and limits
      const { data: priceData } = await supabase
        .from('system_configs')
        .select('config_value')
        .eq('config_key', 'subscription_price')
        .maybeSingle();

      const { data: freeLimits } = await supabase
        .from('system_configs')
        .select('config_value')
        .eq('config_key', 'free_user_limits')
        .maybeSingle();

      const { data: paidLimits } = await supabase
        .from('system_configs')
        .select('config_value')
        .eq('config_key', 'paid_user_limits')
        .maybeSingle();

      setSubscriptionConfig({
        price: priceData?.config_value || { amount: 2990, display: '¥29.9/月' },
        freeLimits: freeLimits?.config_value || { max_stories: 3, max_words: 2000 },
        paidLimits: paidLimits?.config_value || { max_stories: 30, max_words: 5000 }
      });
    } catch (error) {
      console.error('Error loading pricing config:', error);
      toast.error('加载定价信息失败');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubscribe() {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    toast.error('Stripe集成开发中，敬请期待');
    // TODO: Implement Stripe checkout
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

  const freeLimits = subscriptionConfig?.freeLimits || { max_stories: 3, max_words: 2000 };
  const paidLimits = subscriptionConfig?.paidLimits || { max_stories: 30, max_words: 5000 };
  const price = subscriptionConfig?.price || { display: '¥29.9/月' };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            选择适合您的套餐
          </h1>
          <p className="text-xl text-gray-600">
            免费试用，升级解锁更多功能
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-3xl p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">免费版</h3>
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>

            <div className="mb-8">
              <div className="text-4xl font-bold mb-2">¥0</div>
              <div className="text-gray-600">永久免费</div>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{freeLimits.max_stories}个故事额度</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>每个故事最多{freeLimits.max_words}字</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>AI智能生成故事</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>语音朗读功能</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>故事永久保存</span>
              </li>
            </ul>

            <Link
              to="/signup"
              className="block w-full bg-gray-100 text-gray-900 py-4 rounded-full font-semibold text-center hover:bg-gray-200 transition-all"
            >
              {user ? '当前套餐' : '免费开始'}
            </Link>
          </div>

          {/* Paid Plan */}
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl p-8 shadow-2xl transform scale-105 text-white relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-yellow-400 text-purple-900 px-4 py-1 rounded-full text-sm font-semibold">
              推荐
            </div>

            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">付费版</h3>
              <Crown className="w-8 h-8" />
            </div>

            <div className="mb-8">
              <div className="text-4xl font-bold mb-2">{price.display.split('/')[0]}</div>
              <div className="opacity-90">每月</div>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span className="font-semibold">{paidLimits.max_stories}个故事额度</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span className="font-semibold">每个故事最多{paidLimits.max_words}字</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>AI智能生成故事</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>语音朗读功能</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>故事永久保存</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>无限角色管理</span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>优先客户支持</span>
              </li>
            </ul>

            <button
              onClick={handleSubscribe}
              className="block w-full bg-white text-purple-600 py-4 rounded-full font-semibold text-center hover:shadow-xl transition-all"
            >
              {user ? '立即升级' : '注册并升级'}
            </button>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">常见问题</h2>
          
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-semibold text-lg mb-2">如何升级到付费版？</h3>
              <p className="text-gray-600">
                点击"立即升级"按钮，通过安全的支付页面完成订阅。支付成功后立即生效。
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-semibold text-lg mb-2">可以随时取消订阅吗？</h3>
              <p className="text-gray-600">
                是的，您可以随时在账户设置中取消订阅。取消后将在当前周期结束时停止计费。
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-semibold text-lg mb-2">故事额度如何计算？</h3>
              <p className="text-gray-600">
                每创作一个新故事将消耗1个额度。额度每月重置。已创作的故事永久保存，不受额度影响。
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-semibold text-lg mb-2">支持哪些支付方式？</h3>
              <p className="text-gray-600">
                我们支持支付宝、微信支付、信用卡等多种支付方式，所有支付均通过Stripe安全处理。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
