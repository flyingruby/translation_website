# Dify API 集成指南

## 概述

本项目已成功集成Dify工作流API，可以实现智能文件翻译功能。用户可以选择使用本地翻译或Dify API翻译，获得更高质量的翻译结果。

## 功能特性

- ✅ 支持多种文件格式（TXT, MD, HTML, CSS, JS, DOC, DOCX等）
- ✅ 集成Dify工作流API进行智能翻译
- ✅ 本地翻译作为备选方案
- ✅ 实时翻译进度显示
- ✅ 智能文本分段处理
- ✅ 翻译结果缓存
- ✅ 批量翻译支持
- ✅ 多语言支持（中文、英文、日语、韩语、法语、德语等）

## 配置步骤

### 1. 获取Dify API配置

1. 登录您的Dify账户
2. 进入工作流管理页面
3. 创建或选择一个翻译工作流
4. 发布并启用工作流
5. 复制以下信息：
   - **API基础URL**: 通常是 `https://api.dify.ai`
   - **API密钥**: 在工作流设置中获取
   - **工作流ID**: 工作流的唯一标识符

### 2. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
# Dify API 配置
VITE_DIFY_BASE_URL=https://api.dify.ai
VITE_DIFY_API_KEY=your_dify_api_key_here
VITE_DIFY_WORKFLOW_ID=your_workflow_id_here
```

### 3. 工作流配置要求

您的Dify工作流需要包含以下输入参数：

```json
{
  "inputs": {
    "text": "要翻译的文本",
    "source_language": "源语言代码",
    "target_language": "目标语言代码"
  }
}
```

工作流应该返回翻译后的文本，格式如下：

```json
{
  "answer": "翻译后的文本内容"
}
```

## 使用方法

### 1. 启动应用

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

### 2. 配置Dify API

1. 在应用界面中点击"使用Dify API"旁边的"配置"按钮
2. 填写API配置信息
3. 点击"测试连接"验证配置
4. 保存配置

### 3. 使用翻译功能

1. 上传要翻译的文件
2. 选择源语言和目标语言
3. 勾选"使用Dify API"选项
4. 点击"翻译文本"按钮
5. 等待翻译完成并下载结果

## 工作流示例

### 基础翻译工作流

```python
# 这是一个简单的Python工作流示例
def translate_text(text, source_lang, target_lang):
    # 这里可以集成各种翻译服务
    # 例如：Google Translate, DeepL, OpenAI等
    
    # 示例：使用OpenAI进行翻译
    prompt = f"""
    请将以下{source_lang}文本翻译成{target_lang}：
    
    原文：{text}
    
    要求：
    1. 保持原文的格式和结构
    2. 确保翻译的准确性和流畅性
    3. 保留专业术语的准确性
    4. 只返回翻译结果，不要添加解释
    """
    
    # 调用AI模型进行翻译
    response = call_ai_model(prompt)
    
    return response.strip()
```

### 高级工作流（支持多种翻译引擎）

```python
def smart_translate(text, source_lang, target_lang, quality="high"):
    """
    智能翻译工作流，支持多种翻译引擎
    """
    
    if quality == "high":
        # 使用高质量翻译引擎
        result = call_deepl_api(text, source_lang, target_lang)
    elif quality == "fast":
        # 使用快速翻译引擎
        result = call_google_translate(text, source_lang, target_lang)
    else:
        # 使用默认引擎
        result = call_openai_api(text, source_lang, target_lang)
    
    # 后处理：格式保持、术语统一等
    result = post_process_translation(result, text)
    
    return result
```

## API接口说明

### 翻译接口

**端点**: `POST /v1/workflows/{workflow_id}/runs`

**请求体**:
```json
{
  "inputs": {
    "text": "要翻译的文本",
    "source_language": "zh",
    "target_language": "en"
  },
  "response_mode": "blocking"
}
```

**响应**:
```json
{
  "answer": "翻译后的文本",
  "conversation_id": "会话ID",
  "message_id": "消息ID"
}
```

### 语言检测接口

**端点**: `POST /v1/workflows/{workflow_id}/runs`

**请求体**:
```json
{
  "inputs": {
    "text": "要检测的文本",
    "task": "detect_language"
  },
  "response_mode": "blocking"
}
```

## 错误处理

### 常见错误及解决方案

1. **API密钥无效**
   - 检查API密钥是否正确
   - 确认密钥是否已激活

2. **工作流ID错误**
   - 验证工作流ID是否正确
   - 确认工作流是否已发布

3. **网络连接问题**
   - 检查网络连接
   - 确认API基础URL是否正确

4. **工作流执行失败**
   - 检查工作流配置
   - 查看工作流日志

## 性能优化

### 1. 文本分段

- 自动将长文本分段处理
- 避免API超时和内存问题
- 支持自定义分段大小

### 2. 批量处理

- 支持批量翻译多个文本块
- 智能限流避免API限制
- 错误重试机制

### 3. 缓存机制

- 翻译结果本地缓存
- 减少重复API调用
- 可配置缓存过期时间

## 安全注意事项

1. **API密钥保护**
   - 不要在代码中硬编码API密钥
   - 使用环境变量或配置文件
   - 定期轮换API密钥

2. **数据隐私**
   - 确保翻译内容不包含敏感信息
   - 考虑使用私有部署的Dify实例

3. **访问控制**
   - 限制API访问频率
   - 监控API使用情况

## 故障排除

### 1. 检查配置

```bash
# 验证环境变量
echo $VITE_DIFY_BASE_URL
echo $VITE_DIFY_API_KEY
echo $VITE_DIFY_WORKFLOW_ID
```

### 2. 测试API连接

```bash
# 使用curl测试API
curl -X POST "https://api.dify.ai/v1/workflows/YOUR_WORKFLOW_ID/runs" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"inputs":{"text":"Hello","source_language":"en","target_language":"zh"},"response_mode":"blocking"}'
```

### 3. 查看浏览器控制台

- 打开开发者工具
- 查看Network标签页
- 检查API请求和响应

## 更新日志

### v1.0.0
- 初始Dify API集成
- 支持基础翻译功能
- 文本分段和批量处理

### 计划功能
- 更多翻译引擎支持
- 翻译质量评估
- 术语库管理
- 多文件批量翻译

## 技术支持

如果您在使用过程中遇到问题，请：

1. 查看本文档的故障排除部分
2. 检查Dify工作流配置
3. 查看浏览器控制台错误信息
4. 联系技术支持团队

## 许可证

本项目采用MIT许可证，详见LICENSE文件。
