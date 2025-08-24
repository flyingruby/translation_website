import { useState } from 'react';
import saveAs from 'file-saver';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface TranslationResultProps {
  originalContent: string;
  translatedContent: string | null;
  fileName: string;
  isTranslating: boolean;
  progress?: {
    current: number;
    total: number;
    percentage: number;
  } | null;
  onReset: () => void;
}

export function TranslationResult({ 
  originalContent, 
  translatedContent, 
  fileName, 
  isTranslating,
  progress,
  onReset 
}: TranslationResultProps) {
  const [showOriginal, setShowOriginal] = useState(true);
  const [showTranslated, setShowTranslated] = useState(!!translatedContent);
  
  const getTranslatedFileName = () => {
    const dotIndex = fileName.lastIndexOf('.');
    if (dotIndex === -1) {
      return `${fileName}_translated`;
    }
    return `${fileName.substring(0, dotIndex)}_translated${fileName.substring(dotIndex)}`;
  };
  
  const handleDownload = () => {
    if (!translatedContent) return;
    
    try {
      // 验证翻译内容
      if (typeof translatedContent !== 'string' || translatedContent.trim() === '') {
        toast.error('翻译内容为空或无效');
        return;
      }
      
      // 创建带BOM的UTF-8编码文件以支持中文
      const blob = new Blob(['\ufeff' + translatedContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      // 获取并清理文件名
      const originalName = getTranslatedFileName();
      const sanitizedName = originalName.replace(/[<>:"/\\|?*]+/g, '_').replace(/\s+/g, '_');
      
      // 创建下载链接元素
      const link = document.createElement('a');
      link.href = url;
      link.download = sanitizedName;
      
      // 添加到文档并模拟点击
      document.body.appendChild(link);
      link.click();
      
      // 清理
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        // 验证文件是否被创建
        toast.success('文件下载成功');
      }, 100);
      
    } catch (error) {
      console.error('Download error:', error);
      const errorMsg = error instanceof Error ? error.message : '未知错误';
      toast.error(`文件下载失败: ${errorMsg}`);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
          {fileName}
        </h3>
        
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <i className="fa-solid fa-refresh mr-1"></i> 重新上传
          </button>
        </div>
      </div>
      
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => {
              setShowOriginal(true);
              setShowTranslated(false);
            }}
            className={cn(
              "flex-1 py-3 text-center font-medium transition-colors",
              showOriginal 
                ? "text-blue-600 border-b-2 border-blue-500 dark:text-blue-400" 
                : "text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"
            )}
          >
            原始内容
          </button>
          
          <button
            onClick={() => {
              setShowOriginal(false);
              setShowTranslated(true);
            }}
            className={cn(
              "flex-1 py-3 text-center font-medium transition-colors",
              showTranslated && !isTranslating
                ? "text-blue-600 border-b-2 border-blue-500 dark:text-blue-400" 
                : "text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800",
              isTranslating ? "opacity-70 cursor-not-allowed" : ""
            )}
            disabled={isTranslating}
          >
            {isTranslating ? (
              <span className="flex items-center justify-center gap-1">
                <i className="fa-solid fa-spinner fa-spin"></i> 翻译中...
              </span>
            ) : (
              "翻译结果"
            )}
          </button>
        </div>
        
        <div className="relative">
          {showOriginal && (
            <div className="p-4 min-h-[200px] max-h-[400px] overflow-auto bg-gray-50 dark:bg-gray-900">
              <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                {originalContent}
              </pre>
            </div>
          )}
          
          {showTranslated && (
            <div className="p-4 min-h-[200px] max-h-[400px] overflow-auto bg-gray-50 dark:bg-gray-900">
              {isTranslating ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                  <p>正在翻译，请稍候...</p>
                  {progress && (
                    <div className="w-full max-w-xs mt-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>进度: {progress.percentage}%</span>
                        <span>{progress.current}/{progress.total}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  <p className="text-sm mt-2">翻译时间取决于文件大小和网络状况</p>
                </div>
              ) : translatedContent ? (
                <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                  {translatedContent}
                </pre>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>点击"翻译文本"按钮开始翻译</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {translatedContent && !isTranslating && (
        <button
          onClick={handleDownload}
          className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-medium shadow-md hover:shadow-lg flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-download"></i>
          <span>下载翻译文件</span>
        </button>
      )}
    </div>
  );
}