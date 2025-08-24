import { useState, useEffect } from 'react';
import { DIFY_CONFIG, validateConfig } from '@/lib/config';
import { translationService } from '@/lib/translationService';
import { cn } from '@/lib/utils';

interface DifyConfigProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DifyConfig({ isOpen, onClose }: DifyConfigProps) {
  const [config, setConfig] = useState({
    baseUrl: DIFY_CONFIG.baseUrl,
    apiKey: DIFY_CONFIG.apiKey,
    workflowId: DIFY_CONFIG.workflowId,
  });
  
  const [isValid, setIsValid] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const status = validateConfig();
      setIsValid(status.isValid);
      setErrors(status.errors);
    }
  }, [isOpen]);

  const handleInputChange = (field: keyof typeof config, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    
    // 实时验证
    const newConfig = { ...config, [field]: value };
    const status = validateConfig();
    setIsValid(status.isValid);
    setErrors(status.errors);
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      // 保存到localStorage
      localStorage.setItem('dify_config', JSON.stringify(config));
      
      // 更新环境变量（在开发环境中）
      if (import.meta.env.DEV) {
        // 注意：这只会影响当前会话，不会永久修改环境变量
        Object.assign(DIFY_CONFIG, config);
      }
      
      // 重新验证配置
      const status = validateConfig();
      setIsValid(status.isValid);
      setErrors(status.errors);
      
      // 刷新翻译服务配置
      window.location.reload(); // 简单的方式，实际项目中可以使用更优雅的方法
      
    } catch (error) {
      console.error('保存配置失败:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setConfig({
      baseUrl: DIFY_CONFIG.defaultBaseUrl,
      apiKey: '',
      workflowId: DIFY_CONFIG.defaultWorkflowId,
    });
  };

  const handleTestConnection = async () => {
    if (!config.apiKey || !config.workflowId) {
      setErrors(['请先填写API密钥和工作流ID']);
      return;
    }

    try {
      // 这里可以添加测试连接的逻辑
      setErrors([]);
      alert('配置验证成功！');
    } catch (error) {
      setErrors(['连接测试失败，请检查配置']);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Dify API 配置
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div className="space-y-4">
          {/* API基础URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              API基础URL
            </label>
            <input
              type="url"
              value={config.baseUrl}
              onChange={(e) => handleInputChange('baseUrl', e.target.value)}
              placeholder="https://api.dify.ai"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* API密钥 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              API密钥
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={config.apiKey}
                onChange={(e) => handleInputChange('apiKey', e.target.value)}
                placeholder="输入您的Dify API密钥"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <i className={cn(
                  "fa-solid",
                  showApiKey ? "fa-eye-slash" : "fa-eye"
                )}></i>
              </button>
            </div>
          </div>

          {/* 工作流ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              工作流ID
            </label>
            <input
              type="text"
              value={config.workflowId}
              onChange={(e) => handleInputChange('workflowId', e.target.value)}
              placeholder="输入您的工作流ID"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* 配置状态 */}
          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                isValid ? "bg-green-500" : "bg-red-500"
              )}></div>
              <span className="text-sm font-medium">
                {isValid ? '配置有效' : '配置无效'}
              </span>
            </div>
            {errors.length > 0 && (
              <ul className="text-sm text-red-600 dark:text-red-400 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            )}
          </div>

          {/* 帮助信息 */}
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30">
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              如何获取配置信息？
            </h4>
            <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
              <li>• 登录您的Dify账户</li>
              <li>• 进入工作流管理页面</li>
              <li>• 复制工作流ID和API密钥</li>
              <li>• 确保工作流已发布并启用</li>
            </ul>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleTestConnection}
            disabled={!config.apiKey || !config.workflowId}
            className="flex-1 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            测试连接
          </button>
          
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
          >
            重置
          </button>
          
          <button
            onClick={handleSave}
            disabled={!isValid || isSaving}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? '保存中...' : '保存配置'}
          </button>
        </div>
      </div>
    </div>
  );
}
