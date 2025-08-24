// Dify API 服务
export interface DifyWorkflowResponse {
  answer: string;
  conversation_id?: string;
  message_id?: string;
  metadata?: any;
}

export interface DifyWorkflowRequest {
  inputs: Record<string, any>;
  query?: string;
  user?: string;
  response_mode?: 'blocking' | 'streaming';
  conversation_id?: string;
  user_inputs?: Record<string, any>;
}

export class DifyApiService {
  private baseUrl: string;
  private apiKey: string;
  private workflowId: string;

  constructor(baseUrl: string, apiKey: string, workflowId: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.workflowId = workflowId;
  }

  /**
   * 调用Dify工作流进行翻译
   * @param text 要翻译的文本
   * @param sourceLang 源语言
   * @param targetLang 目标语言
   * @returns 翻译结果
   */
  async translateText(
    text: string, 
    sourceLang: string, 
    targetLang: string
  ): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/workflows/${this.workflowId}/runs`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: {
            text: text,
            source_language: sourceLang,
            target_language: targetLang,
          },
          response_mode: 'blocking',
        } as DifyWorkflowRequest),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // 根据Dify API的实际响应格式调整
      if (data.answer) {
        return data.answer;
      } else if (data.data && data.data.answer) {
        return data.data.answer;
      } else if (data.result && data.result.answer) {
        return data.result.answer;
      } else {
        throw new Error('无法从API响应中获取翻译结果');
      }
    } catch (error) {
      console.error('Dify API调用失败:', error);
      throw new Error(`翻译失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 批量翻译文本（适用于长文本分段）
   * @param texts 文本数组
   * @param sourceLang 源语言
   * @param targetLang 目标语言
   * @param batchSize 批处理大小
   * @returns 翻译结果数组
   */
  async translateBatch(
    texts: string[],
    sourceLang: string,
    targetLang: string,
    batchSize: number = 5
  ): Promise<string[]> {
    const results: string[] = [];
    
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchPromises = batch.map(text => 
        this.translateText(text, sourceLang, targetLang)
      );
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
        
        // 添加延迟避免API限流
        if (i + batchSize < texts.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error(`批处理翻译失败 (${i}-${i + batchSize}):`, error);
        // 如果批处理失败，尝试逐个翻译
        for (const text of batch) {
          try {
            const result = await this.translateText(text, sourceLang, targetLang);
            results.push(result);
          } catch (err) {
            console.error('单个文本翻译失败:', err);
            results.push(text); // 保留原文
          }
        }
      }
    }
    
    return results;
  }

  /**
   * 检测文本语言
   * @param text 要检测的文本
   * @returns 检测到的语言代码
   */
  async detectLanguage(text: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/workflows/${this.workflowId}/runs`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: {
            text: text,
            task: 'detect_language',
          },
          response_mode: 'blocking',
        } as DifyWorkflowRequest),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // 根据实际API响应格式调整
      if (data.answer) {
        return data.answer.toLowerCase();
      } else if (data.data && data.data.answer) {
        return data.data.answer.toLowerCase();
      } else {
        throw new Error('无法从API响应中获取语言检测结果');
      }
    } catch (error) {
      console.error('语言检测失败:', error);
      throw new Error(`语言检测失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
}

// 创建默认的Dify API服务实例
export const difyApi = new DifyApiService(
  process.env.VITE_DIFY_BASE_URL || 'https://api.dify.ai',
  process.env.VITE_DIFY_API_KEY || '',
  process.env.VITE_DIFY_WORKFLOW_ID || ''
);

// 环境变量配置示例
export const DIFY_CONFIG = {
  baseUrl: process.env.VITE_DIFY_BASE_URL || 'https://api.dify.ai',
  apiKey: process.env.VITE_DIFY_API_KEY || '',
  workflowId: process.env.VITE_DIFY_WORKFLOW_ID || '',
};
