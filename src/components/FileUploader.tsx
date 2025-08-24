import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { parseDocxFile } from '@/lib/utils';
import { cn, readFileAsText } from '@/lib/utils';

interface FileUploaderProps {
  onFileUpload: (content: string, fileName: string) => void;
  className?: string;
}

export function FileUploader({ onFileUpload, className }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    await handleFileProcessing(file);
    // 重置input以允许重复上传相同文件
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (!file) return;
    
    await handleFileProcessing(file);
  };
  
  const handleFileProcessing = async (file: File) => {
    try {
      setUploading(true);
      
      // 检查文件类型，只允许文本文件
     // 检查文件类型
     const fileExtension = file.name.split('.').pop()?.toLowerCase();
     const supportedTypes = ['txt', 'html', 'css', 'js', 'md', 'csv', 'doc', 'docx'];
     
     if (!supportedTypes.includes(fileExtension!)) {
       toast.error('不支持的文件类型，请上传文本文件或Word文档');
        return;
      }
      
     // 根据文件类型选择适当的读取方法
     
     try {
       let content: string;
       
         // 根据文件类型选择适当的读取方法
         if (['doc', 'docx'].includes(fileExtension!)) {
           // 处理Word文档
           content = await parseDocxFile(file);
         } else {
           // 处理文本文件
           content = await readFileAsText(file);
         }
       
       onFileUpload(content, file.name);
       toast.success(`文件 "${file.name}"上传成功`);
     } catch (error) {
       toast.error(`文件处理失败: ${(error as Error).message}`); 
     } finally {
       setUploading(false);
     }
    } catch (error) {
      toast.error('文件处理出错，请重试');
      setUploading(false);
    }
  };
  
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };
  
  return (
    <div 
      className={cn(
        'relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ease-in-out',
        'flex flex-col items-center justify-center text-center cursor-pointer',
        isDragging 
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
          : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500',
        uploading ? 'opacity-70 cursor-not-allowed' : '',
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={!uploading ? triggerFileInput : undefined}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
         accept=".txt,.html,.css,.js,.md,.csv,.doc,.docx"
      />
      
      <div className="mb-4 text-blue-500">
        <i className="fa-solid fa-cloud-upload-alt text-4xl"></i>
      </div>
      
      <h3 className="text-lg font-medium mb-2">
        {uploading ? '正在处理文件...' : '上传文件或拖放至此处'}
      </h3>
      
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-md">
        {uploading 
          ? '请稍候，我们正在读取您的文件内容' 
          : '支持TXT, HTML, CSS, JS, MD, CSV, DOC, DOCX等文件，最大支持10MB'}
      </p>
      
      {!uploading && (
        <button
          type="button"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          onClick={triggerFileInput}
        >
          <i className="fa-solid fa-file-text mr-2"></i>选择文件
        </button>
      )}
      
      {isDragging && (
        <div className="absolute inset-0 bg-blue-500/10 rounded-xl flex items-center justify-center">
          <p className="text-blue-600 font-medium">释放文件以上传</p>
        </div>
      )}
    </div>
  );
}