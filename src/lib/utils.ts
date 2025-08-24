import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import mammoth from 'mammoth';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 修复后的翻译函数 - 确保能正确翻译文本
export function mockTranslate(text: string, targetLang: string = 'zh'): string {
  // 基础翻译词典
  const cnToEnDict: Record<string, string> = {
    "你好": "Hello", "世界": "World", "文件": "File", "翻译": "Translate", 
    "上传": "Upload", "下载": "Download", "内容": "Content", "原始": "Original",
    "结果": "Result", "选择": "Select", "文本": "Text", "帮助": "Help",
    "设置": "Settings", "语言": "Language", "单词": "Word", "句子": "Sentence",
    "段落": "Paragraph", "页面": "Page", "工具": "Tool", "功能": "Function",
    "系统": "System", "成功": "Success", "失败": "Failure", "错误": "Error",
    "信息": "Information", "提示": "Prompt", "警告": "Warning", "确认": "Confirm",
    "取消": "Cancel", "打开": "Open", "关闭": "Close", "保存": "Save", 
    "复制": "Copy", "粘贴": "Paste", "剪切": "Cut", "查找": "Find",
    "替换": "Replace", "添加": "Add", "删除": "Delete", "编辑": "Edit",
    "查看": "View", "搜索": "Search", "发送": "Send", "接收": "Receive",
    "创建": "Create", "修改": "Modify", "更新": "Update", "安装": "Install",
    "卸载": "Uninstall", "运行": "Run", "停止": "Stop", "继续": "Continue",
    "暂停": "Pause", "恢复": "Resume", "完成": "Complete", "开始": "Start",
    "结束": "End", "退出": "Exit", "中文": "Chinese", "英文": "English",
    "日本": "Japan", "韩国": "Korea", "法国": "France", "德国": "Germany",
    "英国": "UK", "美国": "USA", "中国": "China", "城市": "City", "国家": "Country",
    "时间": "Time", "日期": "Date", "星期": "Week", "月份": "Month", "年": "Year",
    "小时": "Hour", "分钟": "Minute", "秒": "Second", "今天": "Today", "明天": "Tomorrow",
    "昨天": "Yesterday", "早上": "Morning", "中午": "Noon", "下午": "Afternoon",
    "晚上": "Evening", "晚上好": "Good evening", "早上好": "Good morning",
    "下午好": "Good afternoon", "谢谢": "Thank you", "不用谢": "You're welcome",
    "对不起": "Sorry", "没关系": "It's okay", "好的": "Okay", "是的": "Yes", "不是": "No",
    "可以": "Can", "能够": "Able", "必须": "Must", "应该": "Should", "可能": "May",
    "需要": "Need", "想要": "Want", "喜欢": "Like", "爱": "Love", "恨": "Hate",
    "高兴": "Happy", "难过": "Sad", "生气": "Angry", "害怕": "Afraid", "惊讶": "Surprised",
    "人": "Person", "男人": "Man", "女人": "Woman", "孩子": "Child", "学生": "Student",
    "老师": "Teacher", "医生": "Doctor", "护士": "Nurse", "警察": "Police", "工作": "Work",
    "学习": "Study", "学校": "School", "医院": "Hospital", "办公室": "Office", "家": "Home",
    "食物": "Food", "水": "Water", "空气": "Air", "火": "Fire", "土": "Earth", "金": "Gold",
    "木": "Wood", "石": "Stone", "书": "Book", "笔": "Pen", "纸": "Paper", "电脑": "Computer",
    "手机": "Phone", "电视": "TV", "网络": "Internet", "网站": "Website", "软件": "Software",
    "硬件": "Hardware", "程序": "Program", "代码": "Code", "数据": "Data",
    "人工智能": "Artificial Intelligence", "机器学习": "Machine Learning", 
    "深度学习": "Deep Learning", "神经网络": "Neural Network", 
    "自然语言处理": "Natural Language Processing", "算法": "Algorithm", 
    "数据结构": "Data Structure", "数据库": "Database", "服务器": "Server", 
    "客户端": "Client", "浏览器": "Browser", "应用程序": "Application", 
    "开发": "Development", "测试": "Testing", "部署": "Deployment", 
    "框架": "Framework", "库": "Library", "API": "API", "接口": "Interface",
    "函数": "Function", "变量": "Variable", "常量": "Constant", "循环": "Loop",
    "条件": "Condition", "对象": "Object", "类": "Class", "继承": "Inheritance",
    "多态": "Polymorphism", "封装": "Encapsulation", "抽象": "Abstraction"
  };

  const enToCnDict: Record<string, string> = Object.fromEntries(
    Object.entries(cnToEnDict).map(([cn, en]) => [en, cn])
  );

  // 简化的翻译逻辑，确保能正确工作
  if (targetLang === 'en') {
    // 中文转英文
    let result = text;
    console.log('开始中文转英文翻译，原文:', text);
    
    // 先翻译长短语（最长匹配优先）
    const sortedPhrases = Object.entries(cnToEnDict)
      .filter(([cn]) => cn.length > 1)
      .sort(([a], [b]) => b.length - a.length);
      
    sortedPhrases.forEach(([cn, en]) => {
      if (result.includes(cn)) {
        console.log(`翻译短语: "${cn}" -> "${en}"`);
        result = result.replace(new RegExp(cn, 'g'), en);
      }
    });
    
    // 再翻译单个字符
    Object.entries(cnToEnDict).forEach(([cn, en]) => {
      if (cn.length === 1 && result.includes(cn)) {
        console.log(`翻译字符: "${cn}" -> "${en}"`);
        result = result.replace(new RegExp(cn, 'g'), en);
      }
    });
    
    console.log('翻译结果:', result);
    return result;
  } else if (targetLang === 'zh') {
    // 英文转中文
    let result = text;
    console.log('开始英文转中文翻译，原文:', text);
    
    // 先翻译长短语
    const sortedPhrases = Object.entries(enToCnDict)
      .filter(([en]) => en.length > 1)
      .sort(([a], [b]) => b.length - a.length);
      
    sortedPhrases.forEach(([en, cn]) => {
      if (result.includes(en)) {
        console.log(`翻译短语: "${en}" -> "${cn}"`);
        result = result.replace(new RegExp(en, 'gi'), cn);
      }
    });
    
    // 再翻译单个单词
    Object.entries(enToCnDict).forEach(([en, cn]) => {
      if (en.length === 1 && result.includes(en)) {
        console.log(`翻译单词: "${en}" -> "${cn}"`);
        result = result.replace(new RegExp(en, 'gi'), cn);
      }
    });
    
    console.log('翻译结果:', result);
    return result;
  }
  
  // 如果目标语言不支持，返回原文
  return text;
}

// 文件处理工具函数
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// 解析Word文档内容
export async function parseDocxFile(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || '';
  } catch (error) {
    console.error('Error parsing Word document:', error);
    throw new Error('无法解析Word文档，请确保文件格式正确');
  }
}
