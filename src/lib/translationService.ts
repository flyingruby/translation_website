import { difyApi, DifyApiService } from './difyApi';
import { validateConfig, TRANSLATION_CONFIG, FILE_CONFIG } from './config';
import { mockTranslate } from './utils';

export interface TranslationOptions {
  sourceLang: string;
  targetLang: string;
  useDify: boolean;
  batchSize?: number;
  enableCache?: boolean;
}

export interface TranslationProgress {
  current: number;
  total: number;
  percentage: number;
  currentText: string;
  translatedText: string;
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
  useDify: boolean;
  error?: string;
}

export class TranslationService {
  private difyApi: DifyApiService;
  private cache: Map<string, TranslationResult> = new Map();
  private isConfigured: boolean;

  constructor() {
    this.difyApi = difyApi;
    this.isConfigured = validateConfig().isValid;
  }

  /**
   * 检查Dify API是否已配置
   */
  isDifyConfigured(): boolean {
    return this.isConfigured;
  }

  /**
   * 获取配置验证结果
   */
  getConfigurationStatus(): { isValid: boolean; errors: string[] } {
    return validateConfig();
  }

  /**
   * 翻译文本
   */
  async translateText(
    text: string,
    options: TranslationOptions,
    onProgress?: (progress: TranslationProgress) => void
  ): Promise<TranslationResult> {
    const { sourceLang, targetLang, useDify, enableCache = true } = options;

    // 检查缓存
    if (enableCache) {
      const cacheKey = this.generateCacheKey(text, sourceLang, targetLang, useDify);
      const cached = this.cache.get(cacheKey);
      if (cached && this.isCacheValid(cached.timestamp)) {
        return cached;
      }
    }

    try {
      let translatedText: string;

      if (useDify && this.isConfigured) {
        // 使用Dify API翻译
        translatedText = await this.translateWithDify(text, sourceLang, targetLang, onProgress);
      } else {
        // 使用本地翻译
        translatedText = await this.translateLocally(text, sourceLang, targetLang, onProgress);
      }

      const result: TranslationResult = {
        originalText: text,
        translatedText,
        sourceLang,
        targetLang,
        timestamp: Date.now(),
        useDify,
      };

      // 缓存结果
      if (enableCache) {
        const cacheKey = this.generateCacheKey(text, sourceLang, targetLang, useDify);
        this.cache.set(cacheKey, result);
      }

      return result;
    } catch (error) {
      const result: TranslationResult = {
        originalText: text,
        translatedText: text, // 出错时保留原文
        sourceLang,
        targetLang,
        timestamp: Date.now(),
        useDify,
        error: error instanceof Error ? error.message : '未知错误',
      };

      throw error;
    }
  }

  /**
   * 批量翻译文本
   */
  async translateBatch(
    texts: string[],
    options: TranslationOptions,
    onProgress?: (progress: TranslationProgress) => void
  ): Promise<TranslationResult[]> {
    const { sourceLang, targetLang, useDify, batchSize = TRANSLATION_CONFIG.batchSize } = options;
    const results: TranslationResult[] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchPromises = batch.map((text, index) =>
        this.translateText(text, options, (progress) => {
          if (onProgress) {
            onProgress({
              current: i + index + 1,
              total: texts.length,
              percentage: Math.round(((i + index + 1) / texts.length) * 100),
              currentText: text,
              translatedText: progress.translatedText,
            });
          }
        })
      );

      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);

        // 添加延迟避免API限流
        if (i + batchSize < texts.length) {
          await new Promise(resolve => setTimeout(resolve, TRANSLATION_CONFIG.batchDelay));
        }
      } catch (error) {
        console.error(`批处理翻译失败 (${i}-${i + batchSize}):`, error);
        // 如果批处理失败，尝试逐个翻译
        for (const text of batch) {
          try {
            const result = await this.translateText(text, options);
            results.push(result);
          } catch (err) {
            console.error('单个文本翻译失败:', err);
            results.push({
              originalText: text,
              translatedText: text,
              sourceLang,
              targetLang,
              timestamp: Date.now(),
              useDify,
              error: err instanceof Error ? err.message : '未知错误',
            });
          }
        }
      }
    }

    return results;
  }

  /**
   * 使用Dify API翻译
   */
  private async translateWithDify(
    text: string,
    sourceLang: string,
    targetLang: string,
    onProgress?: (progress: TranslationProgress) => void
  ): Promise<string> {
    try {
      // 如果文本过长，分段处理
      if (text.length > FILE_CONFIG.textSegmentation.maxChunkSize) {
        return await this.translateLongTextWithDify(text, sourceLang, targetLang, onProgress);
      }

      const result = await this.difyApi.translateText(text, sourceLang, targetLang);
      
      if (onProgress) {
        onProgress({
          current: 1,
          total: 1,
          percentage: 100,
          currentText: text,
          translatedText: result,
        });
      }

      return result;
    } catch (error) {
      console.error('Dify API翻译失败:', error);
      throw new Error(`Dify API翻译失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 使用Dify API翻译长文本
   */
  private async translateLongTextWithDify(
    text: string,
    sourceLang: string,
    targetLang: string,
    onProgress?: (progress: TranslationProgress) => void
  ): Promise<string> {
    const segments = this.segmentText(text);
    const results: string[] = [];

    for (let i = 0; i < segments.length; i++) {
      try {
        const result = await this.difyApi.translateText(segments[i], sourceLang, targetLang);
        results.push(result);

        if (onProgress) {
          onProgress({
            current: i + 1,
            total: segments.length,
            percentage: Math.round(((i + 1) / segments.length) * 100),
            currentText: segments[i],
            translatedText: result,
          });
        }

        // 添加延迟避免API限流
        if (i < segments.length - 1) {
          await new Promise(resolve => setTimeout(resolve, TRANSLATION_CONFIG.batchDelay));
        }
      } catch (error) {
        console.error(`段落翻译失败 (${i}):`, error);
        results.push(segments[i]); // 保留原文
      }
    }

    return results.join(FILE_CONFIG.textSegmentation.separator);
  }

  /**
   * 使用本地翻译
   */
  private async translateLocally(
    text: string,
    sourceLang: string,
    targetLang: string,
    onProgress?: (progress: TranslationProgress) => void
  ): Promise<string> {
    // 模拟异步操作
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const result = mockTranslate(text, targetLang);
    
    if (onProgress) {
      onProgress({
        current: 1,
        total: 1,
        percentage: 100,
        currentText: text,
        translatedText: result,
      });
    }

    return result;
  }

  /**
   * 文本分段
   */
  private segmentText(text: string): string[] {
    const { maxChunkSize, overlapSize, separator } = FILE_CONFIG.textSegmentation;
    const segments: string[] = [];
    
    if (text.length <= maxChunkSize) {
      return [text];
    }

    let start = 0;
    while (start < text.length) {
      let end = start + maxChunkSize;
      
      // 尝试在段落边界分割
      if (end < text.length) {
        const lastSeparator = text.lastIndexOf(separator, end);
        if (lastSeparator > start) {
          end = lastSeparator + separator.length;
        }
      }
      
      segments.push(text.slice(start, end));
      start = end - overlapSize;
    }

    return segments;
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(text: string, sourceLang: string, targetLang: string, useDify: boolean): string {
    const hash = this.simpleHash(text);
    return `${hash}_${sourceLang}_${targetLang}_${useDify}`;
  }

  /**
   * 简单哈希函数
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    return hash.toString();
  }

  /**
   * 检查缓存是否有效
   */
  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < TRANSLATION_CONFIG.cacheExpiry;
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * 获取缓存统计
   */
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: 0, // 可以添加命中率统计
    };
  }
}

// 创建默认的翻译服务实例
export const translationService = new TranslationService();
