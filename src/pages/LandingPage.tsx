import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { BookOpen, Sparkles, Mic, Clock, Heart, Star, ArrowRight, Check } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent leading-tight">
            为孩子创作专属童话故事
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            AI驱动的儿童故事生成器，根据孩子的年龄、性格和兴趣，创作独一无二的睡前故事
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link
              to="/signup"
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:shadow-xl transition-all flex items-center space-x-2"
            >
              <span>免费开始创作</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/pricing"
              className="bg-white text-purple-600 border-2 border-purple-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-purple-50 transition-all"
            >
              查看定价
            </Link>
          </div>
          
          <div className="mt-12 grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">10,000+</div>
              <div className="text-gray-600 mt-1">故事已创作</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-pink-600">5,000+</div>
              <div className="text-gray-600 mt-1">满意家长</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">4.9/5</div>
              <div className="text-gray-600 mt-1">用户评分</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white rounded-3xl shadow-lg my-20">
        <h2 className="text-4xl font-bold text-center mb-16">强大的创作功能</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">AI智能生成</h3>
            <p className="text-gray-600">
              基于先进的AI技术，自动生成符合孩子年龄和兴趣的原创故事，每个故事都独一无二
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mic className="w-8 h-8 text-pink-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">语音朗读</h3>
            <p className="text-gray-600">
              自动生成温柔动听的语音朗读，让故事更加生动，完美适合睡前时光
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">个性化定制</h3>
            <p className="text-gray-600">
              根据孩子的姓名、年龄、性格和兴趣爱好，创作真正专属于TA的故事
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">快速创作</h3>
            <p className="text-gray-600">
              仅需1-2分钟，即可生成一个完整的故事，包括标题、内容和语音朗读
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">故事库管理</h3>
            <p className="text-gray-600">
              所有创作的故事永久保存，随时可以重新阅读和播放，建立孩子的专属故事库
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">教育价值</h3>
            <p className="text-gray-600">
              每个故事都包含正面的价值观和生活道理，寓教于乐，帮助孩子成长
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">简单四步，开始创作</h2>
        
        <div className="grid md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              1
            </div>
            <h3 className="text-lg font-bold mb-2">创建角色</h3>
            <p className="text-gray-600">
              添加孩子的信息：姓名、年龄、性格和兴趣
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-pink-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              2
            </div>
            <h3 className="text-lg font-bold mb-2">选择主题</h3>
            <p className="text-gray-600">
              从多个主题中选择：睡前故事、冒险故事等
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              3
            </div>
            <h3 className="text-lg font-bold mb-2">AI生成</h3>
            <p className="text-gray-600">
              AI自动创作专属故事和语音朗读
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              4
            </div>
            <h3 className="text-lg font-bold mb-2">享受故事</h3>
            <p className="text-gray-600">
              播放语音，陪孩子一起享受专属故事
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl text-white my-20">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-4">免费试用，升级解锁更多</h2>
          <p className="text-xl mb-8 opacity-90">
            免费创作3个故事，升级后享受30个故事额度
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
              <h3 className="text-2xl font-bold mb-4">免费版</h3>
              <div className="text-4xl font-bold mb-6">¥0</div>
              <ul className="space-y-3 text-left mb-8">
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5" />
                  <span>3个故事额度</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5" />
                  <span>最多2000字/故事</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5" />
                  <span>语音朗读功能</span>
                </li>
              </ul>
              <Link
                to="/signup"
                className="block bg-white text-purple-600 px-6 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all"
              >
                免费开始
              </Link>
            </div>

            <div className="bg-white text-gray-900 rounded-2xl p-8 shadow-2xl transform scale-105">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-4 py-1 rounded-full inline-block text-sm font-semibold mb-4">
                推荐
              </div>
              <h3 className="text-2xl font-bold mb-4">付费版</h3>
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                ¥29.9
              </div>
              <div className="text-gray-600 mb-6">/月</div>
              <ul className="space-y-3 text-left mb-8">
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>30个故事额度</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>最多5000字/故事</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>语音朗读功能</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>无限角色管理</span>
                </li>
              </ul>
              <Link
                to="/pricing"
                className="block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
              >
                立即升级
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">用户好评</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center mb-4">
              <div className="flex space-x-1 text-yellow-400">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
            </div>
            <p className="text-gray-600 mb-4">
              "我女儿非常喜欢这些故事！每晚睡前都要听一个，而且故事里有她的名字，她特别开心。"
            </p>
            <div className="font-semibold">张女士</div>
            <div className="text-sm text-gray-500">5岁女孩的妈妈</div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center mb-4">
              <div className="flex space-x-1 text-yellow-400">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
            </div>
            <p className="text-gray-600 mb-4">
              "作为一个忙碌的爸爸，这个工具帮了我大忙。每天都能给孩子讲新故事，而且质量很好。"
            </p>
            <div className="font-semibold">李先生</div>
            <div className="text-sm text-gray-500">3岁男孩的爸爸</div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center mb-4">
              <div className="flex space-x-1 text-yellow-400">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
            </div>
            <p className="text-gray-600 mb-4">
              "故事内容很有教育意义，而且能根据孩子的兴趣定制。我儿子现在对恐龙知识了解更多了。"
            </p>
            <div className="font-semibold">王女士</div>
            <div className="text-sm text-gray-500">6岁男孩的妈妈</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">准备好为孩子创作专属故事了吗？</h2>
          <p className="text-xl mb-8 opacity-90">
            立即免费注册，开始创作第一个故事
          </p>
          <Link
            to="/signup"
            className="inline-block bg-white text-purple-600 px-8 py-4 rounded-full text-lg font-semibold hover:shadow-xl transition-all"
          >
            免费开始创作
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="w-6 h-6" />
                <span className="font-bold">童话故事生成器</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI驱动的儿童故事创作平台
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">产品</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/pricing" className="hover:text-white">定价</Link></li>
                <li><Link to="/signup" className="hover:text-white">免费试用</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">支持</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">帮助中心</a></li>
                <li><a href="#" className="hover:text-white">联系我们</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">法律</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">隐私政策</a></li>
                <li><a href="#" className="hover:text-white">服务条款</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 童话故事生成器. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
