import React, { useEffect, useState } from 'react';
import { Check, Settings, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { apiConfigManager } from '../lib/apiConfigManager';

interface StepperProps {
  currentStep: number;
  totalSteps: number;
}

const stepNames = [
  '儿童信息',
  '选择主题',
  'API配置',
  '生成故事',
  '分镜设计',
  '绘本预览',
  '语音生成',
  '完成下载',
];

export const Stepper: React.FC<StepperProps> = ({ currentStep, totalSteps }) => {
  const [apiConfigStatus, setApiConfigStatus] = useState<{
    exists: boolean;
    expired: boolean;
    provider: string | null;
  }>({
    exists: false,
    expired: false,
    provider: null,
  });

  useEffect(() => {
    // 检查API配置状态
    const checkConfigStatus = () => {
      const exists = apiConfigManager.exists();
      const expired = apiConfigManager.isExpired();
      const configs = apiConfigManager.load();
      const provider = configs?.text.provider || null;

      setApiConfigStatus({ exists, expired, provider });
    };

    checkConfigStatus();

    // 监听配置变化（每次步骤变化时检查）
    const interval = setInterval(checkConfigStatus, 5000);
    return () => clearInterval(interval);
  }, [currentStep]);

  const getConfigStatusIcon = () => {
    if (!apiConfigStatus.exists) {
      return <XCircle className="w-4 h-4 text-error" />;
    }
    if (apiConfigStatus.expired) {
      return <AlertCircle className="w-4 h-4 text-warning" />;
    }
    return <CheckCircle className="w-4 h-4 text-success" />;
  };

  const getConfigStatusText = () => {
    if (!apiConfigStatus.exists) {
      return '未配置';
    }
    if (apiConfigStatus.expired) {
      return '已过期';
    }
    return apiConfigStatus.provider 
      ? apiConfigStatus.provider.toUpperCase() 
      : '已配置';
  };

  const getConfigStatusColor = () => {
    if (!apiConfigStatus.exists) return 'text-error';
    if (apiConfigStatus.expired) return 'text-warning';
    return 'text-success';
  };

  return (
    <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border-gray">
      {/* Desktop view */}
      <div className="hidden md:block container mx-auto px-4 py-6">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          {/* Stepper */}
          <div className="flex items-center flex-1 mr-8">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step, index) => (
              <React.Fragment key={step}>
                {/* Step node */}
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
                      bounce-transition
                      ${
                        step < currentStep
                          ? 'bg-coral-red text-white shadow-button'
                          : step === currentStep
                          ? 'bg-white border-4 border-coral-red text-coral-red scale-110'
                          : 'bg-border-gray text-light-gray'
                      }
                    `}
                  >
                    {step < currentStep ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      step
                    )}
                  </div>
                  <span
                    className={`
                      mt-2 text-xs whitespace-nowrap
                      ${step === currentStep ? 'text-coral-red font-bold' : 'text-medium-gray'}
                    `}
                  >
                    {stepNames[index]}
                  </span>
                </div>

                {/* Connector line */}
                {index < totalSteps - 1 && (
                  <div className="flex-1 mx-2 mb-6">
                    <div
                      className={`
                        h-1 rounded-full smooth-transition
                        ${step < currentStep ? 'bg-coral-red' : 'bg-border-gray'}
                      `}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* API配置状态指示器 */}
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-sm border border-border-gray shadow-sm">
            <Settings className="w-5 h-5 text-medium-gray" />
            <div className="flex items-center gap-2">
              {getConfigStatusIcon()}
              <span className={`text-sm font-bold ${getConfigStatusColor()}`}>
                {getConfigStatusText()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile view */}
      <div className="md:hidden py-4 px-6">
        <div className="flex items-center justify-between mb-3">
          <div className="text-center flex-1">
            <span className="text-lg font-bold text-coral-red">
              步骤 {currentStep}/{totalSteps}
            </span>
            <p className="text-sm text-medium-gray mt-1">{stepNames[currentStep - 1]}</p>
          </div>
          
          {/* Mobile API状态指示器 */}
          <div className="flex items-center gap-2 ml-4">
            {getConfigStatusIcon()}
            <span className={`text-xs font-bold ${getConfigStatusColor()}`}>
              API
            </span>
          </div>
        </div>
        
        <div className="w-full h-1 bg-border-gray rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-coral-red to-vibrant-orange smooth-transition"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
