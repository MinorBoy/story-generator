import { APIConfigs, APIConfig } from '../types';

const CONFIG_STORAGE_KEY = 'storybook-api-configs';
const CONFIG_VERSION = '1.0.0';
const CACHE_EXPIRY_HOURS = 24;

interface StoredConfig {
  version: string;
  timestamp: number;
  configs: APIConfigs;
}

// 简单的加密/解密（Base64编码，仅用于基本混淆）
const encode = (text: string): string => {
  try {
    return btoa(encodeURIComponent(text));
  } catch {
    return text;
  }
};

const decode = (text: string): string => {
  try {
    return decodeURIComponent(atob(text));
  } catch {
    return text;
  }
};

// 加密API配置
const encryptConfig = (config: APIConfig): APIConfig => {
  return {
    ...config,
    apiKey: config.apiKey ? encode(config.apiKey) : '',
  };
};

// 解密API配置
const decryptConfig = (config: APIConfig): APIConfig => {
  return {
    ...config,
    apiKey: config.apiKey ? decode(config.apiKey) : '',
  };
};

export const apiConfigManager = {
  // 保存配置到localStorage
  save: (configs: APIConfigs): void => {
    const encryptedConfigs: APIConfigs = {
      text: encryptConfig(configs.text),
      image: encryptConfig(configs.image),
      voice: encryptConfig(configs.voice),
    };

    const storedData: StoredConfig = {
      version: CONFIG_VERSION,
      timestamp: Date.now(),
      configs: encryptedConfigs,
    };

    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(storedData));
  },

  // 从localStorage加载配置
  load: (): APIConfigs | null => {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!stored) return null;

      const data: StoredConfig = JSON.parse(stored);

      // 检查版本兼容性
      if (data.version !== CONFIG_VERSION) {
        console.warn('API配置版本不匹配，已清除旧配置');
        apiConfigManager.clear();
        return null;
      }

      // 检查是否过期
      if (apiConfigManager.isExpired()) {
        console.info('API配置已过期');
        // 不自动删除，只返回null，让用户选择是否续期
        return null;
      }

      // 解密配置
      return {
        text: decryptConfig(data.configs.text),
        image: decryptConfig(data.configs.image),
        voice: decryptConfig(data.configs.voice),
      };
    } catch (error) {
      console.error('加载API配置失败:', error);
      return null;
    }
  },

  // 清除配置
  clear: (): void => {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
  },

  // 检查配置是否存在
  exists: (): boolean => {
    return localStorage.getItem(CONFIG_STORAGE_KEY) !== null;
  },

  // 检查配置是否过期
  isExpired: (): boolean => {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!stored) return true;

      const data: StoredConfig = JSON.parse(stored);
      const expiryTime = data.timestamp + CACHE_EXPIRY_HOURS * 60 * 60 * 1000;
      return Date.now() > expiryTime;
    } catch {
      return true;
    }
  },

  // 获取配置保存时间
  getSavedTime: (): Date | null => {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!stored) return null;

      const data: StoredConfig = JSON.parse(stored);
      return new Date(data.timestamp);
    } catch {
      return null;
    }
  },

  // 获取配置过期时间
  getExpiryTime: (): Date | null => {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!stored) return null;

      const data: StoredConfig = JSON.parse(stored);
      return new Date(data.timestamp + CACHE_EXPIRY_HOURS * 60 * 60 * 1000);
    } catch {
      return null;
    }
  },

  // 导出配置为JSON文件
  export: (configs: APIConfigs): void => {
    const dataStr = JSON.stringify(configs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `storybook-api-config-${Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  },

  // 从JSON文件导入配置
  import: (): Promise<APIConfigs | null> => {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) {
          resolve(null);
          return;
        }

        try {
          const text = await file.text();
          const configs: APIConfigs = JSON.parse(text);
          
          // 验证配置格式
          if (!configs.text || !configs.image || !configs.voice) {
            throw new Error('配置格式无效');
          }
          
          resolve(configs);
        } catch (error) {
          console.error('导入配置失败:', error);
          alert('导入配置失败，文件格式不正确');
          resolve(null);
        }
      };
      
      input.click();
    });
  },

  // 获取默认配置
  getDefault: (): APIConfigs => {
    const defaultConfig: APIConfig = {
      provider: 'minimax',
      baseUrl: '',
      modelId: '',
      apiKey: '',
    };

    return {
      text: { ...defaultConfig },
      image: { ...defaultConfig },
      voice: { ...defaultConfig },
    };
  },

  // 续期配置（更新时间戳）
  renew: (): void => {
    const configs = apiConfigManager.load();
    if (configs) {
      apiConfigManager.save(configs);
    }
  },

  // 检查配置是否完整
  isComplete: (configs: APIConfigs): boolean => {
    const checkConfig = (config: APIConfig): boolean => {
      return !!(config.baseUrl && config.modelId && config.apiKey);
    };

    return checkConfig(configs.text) && 
           checkConfig(configs.image) && 
           checkConfig(configs.voice);
  },
};
