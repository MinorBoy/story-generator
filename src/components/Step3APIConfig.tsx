import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Button } from './Button';
import { Input } from './Input';
import { 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  XCircle,
  Save,
  Trash2,
  RotateCcw,
  Download,
  Upload,
  Clock,
  AlertCircle,
  Info
} from 'lucide-react';
import { APIConfig, APIProvider, APIConfigs } from '../types';
import { apiConfigManager } from '../lib/apiConfigManager';
import { createAPIClient } from '../services/api';

const providers: { value: APIProvider; label: string }[] = [
  { value: 'minimax', label: 'MiniMax' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'volcengine', label: '火山引擎' },
  { value: 'modelscope', label: '魔搭' },
  { value: 'aliyun', label: '阿里云' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'custom', label: '自定义' },
];

interface ConfigSectionProps {
  title: string;
  config: APIConfig;
  onChange: (config: APIConfig) => void;
  onTest: () => Promise<boolean>;
}

const ConfigSection: React.FC<ConfigSectionProps> = ({ title, config, onChange, onTest }) => {
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await onTest();
      setTestResult(result ? 'success' : 'error');
    } catch (error) {
      setTestResult('error');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white rounded-sm border border-border-gray shadow-sm p-8">
      <h3 className="text-2xl font-bold text-dark-gray mb-6">{title}</h3>
      
      <div className="space-y-4">
        {/* Provider selection */}
        <div>
          <label className="block text-base font-bold text-dark-gray mb-2">
            API 提供商
          </label>
          <select
            value={config.provider}
            onChange={(e) => onChange({ ...config, provider: e.target.value as APIProvider })}
            className="w-full h-14 px-4 rounded-sm border-2 border-border-gray bg-white text-dark-gray smooth-transition focus:border-sky-blue focus:outline-none"
          >
            {providers.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Base URL */}
        <Input
          label="Base URL"
          placeholder="https://api.example.com/v1"
          value={config.baseUrl}
          onChange={(e) => onChange({ ...config, baseUrl: e.target.value })}
        />

        {/* Model ID */}
        <Input
          label="模型 ID"
          placeholder="模型标识符"
          value={config.modelId}
          onChange={(e) => onChange({ ...config, modelId: e.target.value })}
        />

        {/* API Key */}
        <div>
          <label className="block text-base font-bold text-dark-gray mb-2">
            API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              placeholder="sk-..."
              value={config.apiKey}
              onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
              className="w-full h-14 px-4 pr-12 rounded-sm border-2 border-border-gray bg-white text-dark-gray placeholder-light-gray smooth-transition focus:border-sky-blue focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-medium-gray hover:text-dark-gray"
            >
              {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Test button and result */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleTest}
            disabled={testing || !config.baseUrl || !config.apiKey}
            className="px-6 py-3 rounded-sm bg-sky-blue text-white font-bold hover:bg-sky-blue/90 disabled:opacity-50 disabled:cursor-not-allowed smooth-transition"
          >
            {testing ? '测试中...' : '测试连接'}
          </button>
          {testResult === 'success' && (
            <div className="flex items-center gap-2 text-success">
              <CheckCircle className="w-5 h-5" />
              <span>连接成功</span>
            </div>
          )}
          {testResult === 'error' && (
            <div className="flex items-center gap-2 text-error">
              <XCircle className="w-5 h-5" />
              <span>连接失败</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Step3APIConfig: React.FC = () => {
  const { state, setAPIConfigs, setCurrentStep } = useApp();
  
  // 从已保存的配置或默认配置加载
  const [textConfig, setTextConfig] = useState<APIConfig>(() => {
    if (state.apiConfigs) {
      return state.apiConfigs.text;
    }
    const saved = apiConfigManager.load();
    return saved?.text || apiConfigManager.getDefault().text;
  });

  const [imageConfig, setImageConfig] = useState<APIConfig>(() => {
    if (state.apiConfigs) {
      return state.apiConfigs.image;
    }
    const saved = apiConfigManager.load();
    return saved?.image || apiConfigManager.getDefault().image;
  });

  const [voiceConfig, setVoiceConfig] = useState<APIConfig>(() => {
    if (state.apiConfigs) {
      return state.apiConfigs.voice;
    }
    const saved = apiConfigManager.load();
    return saved?.voice || apiConfigManager.getDefault().voice;
  });

  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('unsaved');
  const [showFirstTimeGuide, setShowFirstTimeGuide] = useState(false);
  const [configInfo, setConfigInfo] = useState({
    exists: false,
    expired: false,
    savedTime: null as Date | null,
    expiryTime: null as Date | null,
  });

  // 检查配置状态
  useEffect(() => {
    const exists = apiConfigManager.exists();
    const expired = apiConfigManager.isExpired();
    const savedTime = apiConfigManager.getSavedTime();
    const expiryTime = apiConfigManager.getExpiryTime();
    
    setConfigInfo({ exists, expired, savedTime, expiryTime });
    
    // 首次使用显示引导
    if (!exists) {
      setShowFirstTimeGuide(true);
    }
  }, []);

  // 监控配置变化
  useEffect(() => {
    const currentConfigs = { text: textConfig, image: imageConfig, voice: voiceConfig };
    const savedConfigs = apiConfigManager.load();
    
    if (savedConfigs) {
      const hasChanges = JSON.stringify(currentConfigs) !== JSON.stringify(savedConfigs);
      setSaveStatus(hasChanges ? 'unsaved' : 'saved');
    } else {
      setSaveStatus('unsaved');
    }
  }, [textConfig, imageConfig, voiceConfig]);

  const testConnection = async (config: APIConfig): Promise<boolean> => {
    // 真实API测试
    try {
      if (!config.baseUrl || !config.apiKey || !config.modelId) {
        return false;
      }

      const client = createAPIClient({
        baseUrl: config.baseUrl,
        apiKey: config.apiKey,
        modelId: config.modelId,
        provider: config.provider,
      });

      const result = await client.testConnection();
      return result;
    } catch (error) {
      console.error('API连接测试失败:', error);
      return false;
    }
  };

  const handleSave = () => {
    const configs: APIConfigs = { text: textConfig, image: imageConfig, voice: voiceConfig };
    setSaveStatus('saving');
    
    setTimeout(() => {
      setAPIConfigs(configs);
      setSaveStatus('saved');
      
      // 更新配置信息
      setConfigInfo({
        exists: true,
        expired: false,
        savedTime: new Date(),
        expiryTime: apiConfigManager.getExpiryTime(),
      });
      
      setCurrentStep(4);
    }, 500);
  };

  const handleClearCache = () => {
    if (confirm('确定要清除所有已保存的API配置吗？此操作不可恢复。')) {
      apiConfigManager.clear();
      const defaultConfigs = apiConfigManager.getDefault();
      setTextConfig(defaultConfigs.text);
      setImageConfig(defaultConfigs.image);
      setVoiceConfig(defaultConfigs.voice);
      setSaveStatus('unsaved');
      setConfigInfo({ exists: false, expired: false, savedTime: null, expiryTime: null });
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置为默认配置吗？当前的配置将被清空。')) {
      const defaultConfigs = apiConfigManager.getDefault();
      setTextConfig(defaultConfigs.text);
      setImageConfig(defaultConfigs.image);
      setVoiceConfig(defaultConfigs.voice);
      setSaveStatus('unsaved');
    }
  };

  const handleExport = () => {
    const configs: APIConfigs = { text: textConfig, image: imageConfig, voice: voiceConfig };
    apiConfigManager.export(configs);
  };

  const handleImport = async () => {
    const imported = await apiConfigManager.import();
    if (imported) {
      setTextConfig(imported.text);
      setImageConfig(imported.image);
      setVoiceConfig(imported.voice);
      setSaveStatus('unsaved');
      alert('配置导入成功！请保存以应用新配置。');
    }
  };

  const handleRenew = () => {
    apiConfigManager.renew();
    setConfigInfo({
      ...configInfo,
      expired: false,
      expiryTime: apiConfigManager.getExpiryTime(),
    });
    alert('配置已续期24小时！');
  };

  const formatTime = (date: Date | null) => {
    if (!date) return '-';
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-b from-warm-cream to-white">
      <div className="container mx-auto max-w-4xl">
        {/* Back button */}
        <button
          onClick={() => setCurrentStep(2)}
          className="mb-8 flex items-center gap-2 text-medium-gray hover:text-coral-red smooth-transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* Title and description */}
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold text-dark-gray mb-4">
            配置 API 服务
          </h2>
          <p className="text-lg text-medium-gray">
            请配置必要的 API 服务以生成故事、图片和语音
          </p>
        </div>

        {/* 首次使用引导 */}
        {showFirstTimeGuide && (
          <div className="mb-8 p-6 bg-sunshine-yellow/10 border-2 border-sunshine-yellow/30 rounded-sm">
            <div className="flex items-start gap-4">
              <Info className="w-6 h-6 text-sunshine-yellow flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-bold text-dark-gray mb-2">首次使用提示</h3>
                <ul className="space-y-2 text-medium-gray">
                  <li>配置信息将安全地保存在您的浏览器本地，不会上传到服务器</li>
                  <li>API Key 会进行加密存储，保护您的隐私</li>
                  <li>配置将保留24小时，之后需要续期或重新配置</li>
                  <li>您可以导出配置备份，方便在其他设备导入使用</li>
                </ul>
                <button
                  onClick={() => setShowFirstTimeGuide(false)}
                  className="mt-4 text-sky-blue hover:text-sky-blue/80 font-bold"
                >
                  我知道了
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 配置状态信息 */}
        <div className="mb-8 p-6 bg-white rounded-sm border border-border-gray shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-dark-gray">配置状态</h3>
            <div className="flex items-center gap-2">
              {saveStatus === 'saved' && (
                <span className="flex items-center gap-2 text-success">
                  <CheckCircle className="w-5 h-5" />
                  已保存
                </span>
              )}
              {saveStatus === 'unsaved' && (
                <span className="flex items-center gap-2 text-warning">
                  <AlertCircle className="w-5 h-5" />
                  未保存
                </span>
              )}
              {saveStatus === 'saving' && (
                <span className="flex items-center gap-2 text-info">
                  <Save className="w-5 h-5 animate-pulse" />
                  保存中...
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-medium-gray">
              <Clock className="w-4 h-4" />
              <span>上次保存：{formatTime(configInfo.savedTime)}</span>
            </div>
            <div className="flex items-center gap-2 text-medium-gray">
              <Clock className="w-4 h-4" />
              <span>过期时间：{formatTime(configInfo.expiryTime)}</span>
            </div>
          </div>

          {configInfo.expired && (
            <div className="mt-4 p-4 bg-error/10 border border-error/30 rounded-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-error">
                  <AlertCircle className="w-5 h-5" />
                  <span>配置已过期，请续期或重新配置</span>
                </div>
                <button
                  onClick={handleRenew}
                  className="px-4 py-2 bg-sky-blue text-white rounded-sm font-bold hover:bg-sky-blue/90"
                >
                  续期24小时
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Configuration sections */}
        <div className="space-y-6 mb-8">
          <ConfigSection
            title="文本生成配置"
            config={textConfig}
            onChange={setTextConfig}
            onTest={() => testConnection(textConfig)}
          />
          <ConfigSection
            title="图片生成配置"
            config={imageConfig}
            onChange={setImageConfig}
            onTest={() => testConnection(imageConfig)}
          />
          <ConfigSection
            title="语音生成配置"
            config={voiceConfig}
            onChange={setVoiceConfig}
            onTest={() => testConnection(voiceConfig)}
          />
        </div>

        {/* 配置管理按钮组 */}
        <div className="mb-8 p-6 bg-white rounded-sm border border-border-gray shadow-sm">
          <h3 className="text-xl font-bold text-dark-gray mb-4">配置管理</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={handleClearCache}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-error/10 text-error rounded-sm font-bold hover:bg-error/20 smooth-transition"
            >
              <Trash2 className="w-4 h-4" />
              清除缓存
            </button>
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-medium-gray/10 text-medium-gray rounded-sm font-bold hover:bg-medium-gray/20 smooth-transition"
            >
              <RotateCcw className="w-4 h-4" />
              重置配置
            </button>
            <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-success/10 text-success rounded-sm font-bold hover:bg-success/20 smooth-transition"
            >
              <Download className="w-4 h-4" />
              导出配置
            </button>
            <button
              onClick={handleImport}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-info/10 text-info rounded-sm font-bold hover:bg-info/20 smooth-transition"
            >
              <Upload className="w-4 h-4" />
              导入配置
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-center gap-4">
          <Button 
            variant="secondary" 
            onClick={() => setCurrentStep(2)}
          >
            上一步
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-5 h-5 mr-2" />
            保存并继续
          </Button>
        </div>
      </div>
    </div>
  );
};
