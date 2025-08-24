// 应用配置
export const APP_CONFIG = {
  name: '文件翻译助手',
  version: '1.0.0',
  description: '基于Dify工作流的智能文件翻译工具',
};

// Dify API 配置
export const DIFY_CONFIG = {
  // 从环境变量或本地存储获取配置
  baseUrl: import.meta.env.VITE_DIFY_BASE_URL || 'https://api.dify.ai',
  apiKey: import.meta.env.VITE_DIFY_API_KEY || '',
  workflowId: import.meta.env.VITE_DIFY_WORKFLOW_ID || '',
  
  // 默认配置（如果环境变量未设置）
  defaultBaseUrl: 'https://api.dify.ai',
  defaultWorkflowId: 'translation_workflow',
  
  // API 端点
  endpoints: {
    workflow: '/v1/workflows',
    chat: '/v1/chat-messages',
    completion: '/v1/completion-messages',
  },
  
  // 请求配置
  requestConfig: {
    timeout: 30000, // 30秒超时
    retryAttempts: 3,
    retryDelay: 1000, // 1秒重试延迟
  },
};

// 语言配置
export const LANGUAGE_CONFIG = {
  supported: [
    { code: 'zh', name: '中文', nativeName: '中文' },
    { code: 'en', name: '英语', nativeName: 'English' },
    { code: 'ja', name: '日语', nativeName: '日本語' },
    { code: 'ko', name: '韩语', nativeName: '한국어' },
    { code: 'fr', name: '法语', nativeName: 'Français' },
    { code: 'de', name: '德语', nativeName: 'Deutsch' },
    { code: 'es', name: '西班牙语', nativeName: 'Español' },
    { code: 'it', name: '意大利语', nativeName: 'Italiano' },
    { code: 'pt', name: '葡萄牙语', nativeName: 'Português' },
    { code: 'ru', name: '俄语', nativeName: 'Русский' },
  ],
  
  // 语言检测支持
  autoDetect: true,
  
  // 默认语言
  defaultSource: 'auto',
  defaultTarget: 'en',
};

// 文件配置
export const FILE_CONFIG = {
  maxSize: 10 * 1024 * 1024, // 10MB
  supportedTypes: [
    '.txt', '.md', '.html', '.css', '.js', '.json', '.xml',
    '.doc', '.docx', '.csv', '.tsv'
  ],
  
  // 文本分段配置
  textSegmentation: {
    maxChunkSize: 2000, // 最大文本块大小
    overlapSize: 200,   // 重叠大小
    separator: '\n\n',   // 分隔符
  },
};

// 翻译配置
export const TRANSLATION_CONFIG = {
  // 批处理配置
  batchSize: 5,
  batchDelay: 1000, // 批处理间隔
  
  // 进度更新间隔
  progressUpdateInterval: 100,
  
  // 错误处理
  maxRetries: 3,
  retryDelay: 2000,
  
  // 缓存配置
  enableCache: true,
  cacheExpiry: 24 * 60 * 60 * 1000, // 24小时
};

// 获取配置值
export function getConfig(key: string, defaultValue?: any): any {
  const configs = {
    ...DIFY_CONFIG,
    ...LANGUAGE_CONFIG,
    ...FILE_CONFIG,
    ...TRANSLATION_CONFIG,
  };
  
  return configs[key] ?? defaultValue;
}

// 验证配置
export function validateConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!DIFY_CONFIG.apiKey) {
    errors.push('Dify API密钥未配置');
  }
  
  if (!DIFY_CONFIG.workflowId) {
    errors.push('Dify工作流ID未配置');
  }
  
  if (!DIFY_CONFIG.baseUrl) {
    errors.push('Dify API基础URL未配置');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
