# AI论文写作助手

面向学生群体的AI论文写作助手，专注于结构与逻辑优化。

## 功能特性

- 📋 大纲生成：根据选题自动生成论文大纲
- 🔍 论证分析：识别论点，标注逻辑漏洞
- ⚡ 结构优化：优化章节顺序，强化论证逻辑
- 🌉 过渡引导：生成流畅的段落过渡

## 技术栈

- **后端**: FastAPI + SQLAlchemy + PostgreSQL
- **前端**: Next.js 14 + TailwindCSS + TypeScript
- **AI服务**: OpenAI GPT-4 / Claude

## 快速开始

### 方式一：Docker部署（推荐）

1. 复制环境变量配置文件：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件，填入你的 API Key：
```
SECRET_KEY=your-super-secret-key
OPENAI_API_KEY=your-openai-api-key
```

3. 启动所有服务：
```bash
docker-compose up -d
```

4. 访问应用：
- 前端：http://localhost:3000
- 后端API：http://localhost:8000
- API文档：http://localhost:8000/docs

### 方式二：本地开发

#### 后端
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### 前端
```bash
cd frontend
npm install
npm run dev
```

## 项目结构

```
ai-paper-writer/
├── backend/                 # FastAPI后端
│   ├── app/
│   │   ├── models/        # 数据模型
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── routers/        # API路由
│   │   ├── services/       # 业务逻辑
│   │   └── core/           # 核心工具
│   └── requirements.txt
├── frontend/               # Next.js前端
│   ├── src/
│   │   ├── app/           # 页面
│   │   ├── components/     # 组件
│   │   └── lib/            # 工具函数
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 许可证

MIT License
