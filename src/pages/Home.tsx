import { useState } from 'react';
import { FileUploader } from '@/components/FileUploader';
import { TranslationControls } from '@/components/TranslationControls';
import { TranslationResult } from '@/components/TranslationResult';
import { Empty } from '@/components/Empty';
import { DifyConfig } from '@/components/DifyConfig';
import { readFileAsText } from '@/lib/utils';
import { translationService } from '@/lib/translationService';

export default function Home() {
  const [originalContent, setOriginalContent] = useState('');
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [translationProgress, setTranslationProgress] = useState<{
    current: number;
    total: number;
    percentage: number;
  } | null>(null);
  
  const handleFileUpload = async (content: string, name: string) => {
    setOriginalContent(content);
    setFileName(name);
    setTranslatedContent(null); // 重置之前的翻译结果
  };
  
  const handleTranslate = async (sourceLang: string, targetLang: string, useDify: boolean) => {
    if (!originalContent) return;
    
    setIsTranslating(true);
    setTranslationProgress(null);
    
    try {
      // 使用翻译服务
      const result = await translationService.translateText(
        originalContent,
        {
          sourceLang,
          targetLang,
          useDify,
        },
        (progress) => {
          setTranslationProgress({
            current: progress.current,
            total: progress.total,
            percentage: progress.percentage,
          });
        }
      );
      
      setTranslatedContent(result.translatedText);
    } catch (error) {
      console.error('Translation error:', error);
      // 显示错误信息
      alert(`翻译失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsTranslating(false);
      setTranslationProgress(null);
    }
  };
  
  const handleReset = () => {
    setOriginalContent('');
    setTranslatedContent(null);
    setFileName('');
  };
  
  const hasFile = !!fileName;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            文件翻译助手
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            上传文本文件，选择目标语言，获取翻译结果并下载
          </p>
        </header>
        
        <main className="space-y-8">
          {!hasFile ? (
            <div className="space-y-8">
              <FileUploader onFileUpload={handleFileUpload} />
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">支持的文件类型</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <i className="fa-solid fa-file-text text-blue-500"></i>
                    <span>.txt</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <i className="fa-solid fa-file-code text-green-500"></i>
                    <span>.html</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <i className="fa-solid fa-file-code text-purple-500"></i>
                    <span>.css</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <i className="fa-solid fa-file-code text-yellow-500"></i>
                    <span>.js</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <i className="fa-solid fa-file-alt text-red-500"></i>
                    <span>.md</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                   <i className="fa-solid fa-file-word text-blue-700"></i>      
                   <span>.csv</span>      
                 </div>      
                 <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">      
                   <i className="fa-solid fa-file-word text-blue-700"></i>      
                   <span>.doc</span>      
                 </div>      
                 <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">      
                   <i className="fa-solid fa-file-word text-blue-700"></i>      
                   <span>.docx</span>      
                 </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">文件翻译</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  已上传: {fileName}
                </p>
              </div>
              
              <div className="p-6">
                <TranslationControls 
                  onTranslate={handleTranslate} 
                  isTranslatable={!!originalContent && !isTranslating}
                  onOpenConfig={() => setShowConfig(true)}
                />
                
                <TranslationResult 
                  originalContent={originalContent}
                  translatedContent={translatedContent}
                  fileName={fileName}
                  isTranslating={isTranslating}
                  progress={translationProgress}
                  onReset={handleReset}
                />
              </div>
            </div>
          )}
          
          {!hasFile && (
            <div className="mt-12 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                支持多种语言互译，保护您的隐私，所有翻译在本地完成
              </p>
              <div className="flex justify-center gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2">
                    <i className="fa-solid fa-lock text-blue-600 dark:text-blue-400 text-xl"></i>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">隐私保护</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2">
                    <i className="fa-solid fa-bolt text-green-600 dark:text-green-400 text-xl"></i>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">快速翻译</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-2">
                    <i className="fa-solid fa-globe text-purple-600 dark:text-purple-400 text-xl"></i>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">多语言支持</span>
                </div>
              </div>
            </div>
          )}
        </main>
        
        <footer className="mt-16 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>文件翻译助手 &copy; {new Date().getFullYear()} - 基于Dify工作流的智能翻译工具</p>
        </footer>
        
        {/* Dify配置弹窗 */}
        <DifyConfig 
          isOpen={showConfig} 
          onClose={() => setShowConfig(false)} 
        />
      </div>
    </div>
  );
}