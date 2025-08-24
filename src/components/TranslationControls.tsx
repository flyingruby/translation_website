import { useState } from 'react';
import { cn } from '@/lib/utils';
import { translationService } from '@/lib/translationService';

interface TranslationControlsProps {
  onTranslate: (sourceLang: string, targetLang: string, useDify: boolean) => void;
  isTranslatable: boolean;
  onOpenConfig?: () => void;
}

export function TranslationControls({ onTranslate, isTranslatable, onOpenConfig }: TranslationControlsProps) {
  // 默认设置为中文→英文翻译
  const [sourceLang, setSourceLang] = useState('zh');
  const [targetLang, setTargetLang] = useState('en');
  const [useDify, setUseDify] = useState(false);
  
  const isDifyConfigured = translationService.isDifyConfigured();
  
  const handleTranslate = () => {
    onTranslate(sourceLang, targetLang, useDify);
  };
  
  const swapLanguages = () => {
    if (sourceLang === 'auto') return;
    
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          disabled={!isTranslatable}
        >
          <option value="auto">自动检测</option>
          <option value="en">英语</option>
          <option value="zh">中文</option>
          <option value="ja">日语</option>
          <option value="ko">韩语</option>
          <option value="fr">法语</option>
          <option value="de">德语</option>
        </select>
        
        <button
          onClick={swapLanguages}
          disabled={!isTranslatable || sourceLang === 'auto'}
          className={cn(
            "p-2 rounded-full transition-colors",
            isTranslatable && sourceLang !== 'auto' 
              ? "bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400" 
              : "bg-gray-100 text-gray-400 dark:bg-gray-800 cursor-not-allowed"
          )}
        >
          <i className="fa-solid fa-exchange-alt"></i>
        </button>
        
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          disabled={!isTranslatable}
        >
          <option value="zh">中文</option>
          <option value="en">英语</option>
          <option value="ja">日语</option>
          <option value="ko">韩语</option>
          <option value="fr">法语</option>
          <option value="de">德语</option>
        </select>
      </div>
      
              <div className="flex items-center gap-3">
          {/* Dify API 开关 */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useDify"
              checked={useDify}
              onChange={(e) => setUseDify(e.target.checked)}
              disabled={!isDifyConfigured}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
            <label htmlFor="useDify" className="text-sm text-gray-700 dark:text-gray-300">
              使用Dify API
            </label>
            {!isDifyConfigured && onOpenConfig && (
              <button
                onClick={onOpenConfig}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
              >
                配置
              </button>
            )}
          </div>
          
          <button
            onClick={handleTranslate}
            disabled={!isTranslatable}
            className={cn(
              "px-6 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
              isTranslatable 
                ? "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-md hover:shadow-lg" 
                : "bg-gray-200 text-gray-500 dark:bg-gray-700 cursor-not-allowed"
            )}
          >
            <i className="fa-solid fa-language"></i>
            <span>翻译文本</span>
          </button>
        </div>
    </div>
  );
}