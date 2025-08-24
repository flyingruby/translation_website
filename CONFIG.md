# 配置文件说明

## 环境变量配置

要使用Dify API功能，您需要在项目根目录创建 `.env.local` 文件，并配置以下环境变量：

```bash
# Dify API 配置
VITE_DIFY_BASE_URL=https://api.dify.ai
VITE_DIFY_API_KEY=your_dify_api_key_here
VITE_DIFY_WORKFLOW_ID=your_workflow_id_here

# 应用配置
VITE_APP_NAME=文件翻译助手
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=基于Dify工作流的智能文件翻译工具

# 开发环境配置
VITE_DEV_MODE=true
VITE_API_TIMEOUT=30000
VITE_MAX_FILE_SIZE=10485760
```

## 配置步骤

1. 在项目根目录创建 `.env.local` 文件
2. 复制上面的配置内容
3. 将 `your_dify_api_key_here` 替换为您的实际API密钥
4. 将 `your_workflow_id_here` 替换为您的实际工作流ID
5. 保存文件并重启开发服务器

## 配置验证

启动应用后，系统会自动验证配置：

- 如果配置有效，您可以使用Dify API翻译功能
- 如果配置无效，系统会显示错误信息，并提供配置按钮
- 您可以在界面上实时修改和测试配置

## 注意事项

- `.env.local` 文件不会被提交到版本控制系统
- 生产环境请使用适当的环境变量管理方式
- API密钥请妥善保管，不要泄露给他人
- 建议定期轮换API密钥以提高安全性
