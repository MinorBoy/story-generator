import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, APIConfigs, ChildInfo, ThemeSelection, Story, Scene, AspectRatio, VoiceSettings } from './types';
import { apiConfigManager } from './lib/apiConfigManager';

interface AppContextType {
  state: AppState;
  setCurrentStep: (step: number) => void;
  setChildInfo: (info: ChildInfo) => void;
  setThemeSelection: (selection: ThemeSelection) => void;
  setAPIConfigs: (configs: APIConfigs) => void;
  setStory: (story: Story) => void;
  setScenes: (scenes: Scene[]) => void;
  updateScene: (id: string, updates: Partial<Scene>) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setVoiceSettings: (settings: VoiceSettings) => void;
  resetApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialState: AppState = {
  currentStep: 1,
  scenes: [],
  aspectRatio: '16:9',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    // Load from sessionStorage if available
    const saved = sessionStorage.getItem('storybook-state');
    const sessionState = saved ? JSON.parse(saved) : initialState;
    
    // 自动加载API配置
    const savedConfigs = apiConfigManager.load();
    if (savedConfigs && !sessionState.apiConfigs) {
      sessionState.apiConfigs = savedConfigs;
    }
    
    return sessionState;
  });

  // Save to sessionStorage whenever state changes
  useEffect(() => {
    sessionStorage.setItem('storybook-state', JSON.stringify(state));
  }, [state]);

  const setCurrentStep = (step: number) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  };

  const setChildInfo = (info: ChildInfo) => {
    setState((prev) => ({ ...prev, childInfo: info }));
  };

  const setThemeSelection = (selection: ThemeSelection) => {
    setState((prev) => ({ ...prev, themeSelection: selection }));
  };

  const setAPIConfigs = (configs: APIConfigs) => {
    setState((prev) => ({ ...prev, apiConfigs: configs }));
    // 使用配置管理器保存（自动加密）
    apiConfigManager.save(configs);
  };

  const setStory = (story: Story) => {
    setState((prev) => ({ ...prev, story }));
  };

  const setScenes = (scenes: Scene[]) => {
    setState((prev) => ({ ...prev, scenes }));
  };

  const updateScene = (id: string, updates: Partial<Scene>) => {
    setState((prev) => ({
      ...prev,
      scenes: prev.scenes.map((scene) =>
        scene.id === id ? { ...scene, ...updates } : scene
      ),
    }));
  };

  const setAspectRatio = (ratio: AspectRatio) => {
    setState((prev) => ({ ...prev, aspectRatio: ratio }));
  };

  const setVoiceSettings = (settings: VoiceSettings) => {
    setState((prev) => ({ ...prev, voiceSettings: settings }));
  };

  const resetApp = () => {
    setState(initialState);
    sessionStorage.removeItem('storybook-state');
    // 注意：不清除API配置，保持用户配置
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setCurrentStep,
        setChildInfo,
        setThemeSelection,
        setAPIConfigs,
        setStory,
        setScenes,
        updateScene,
        setAspectRatio,
        setVoiceSettings,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
