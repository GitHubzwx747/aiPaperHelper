# AI论文写作助手 (AI Paper Writer)

面向学生群体的AI论文写作助手，专注于论文结构与逻辑优化，帮助用户梳理大纲、优化章节逻辑、确保论证连贯。

## ✨ 功能特性

| 功能 | 描述 | 状态 |
|------|------|------|
| 📋 **大纲生成** | 根据选题自动生成论文大纲，支持多种论文类型 | ✅ 已完成 |
| 🔍 **论证分析** | 识别论点，标注逻辑漏洞和论证薄弱环节 | ✅ 已完成 |
| ⚡ **结构优化** | 优化章节顺序，强化论证逻辑 | ✅ 已完成 |
| 🌉 **过渡引导** | 生成流畅的段落过渡句 | ✅ 已完成 |
| 👤 **用户认证** | JWT-based 用户注册/登录系统 | ✅ 已完成 |
| 📁 **项目管理** | 论文项目创建、管理和文档存储 | ✅ 已完成 |

## 🛠️ 技术栈

### 后端
- **框架**: [FastAPI](https://fastapi.tiangolo.com/) - 高性能异步Python Web框架
- **ORM**: [SQLAlchemy 2.0](https://docs.sqlalchemy.org/) + [asyncpg](https://magicstack.github.io/asyncpg/)
- **数据库**: PostgreSQL
- **认证**: JWT (python-jose) + bcrypt
- **AI集成**: OpenAI GPT-4 / Claude / MiMo

### 前端
- **框架**: [Next.js 14](https://nextjs.org/) (App Router)
- **语言**: TypeScript
- **样式**: [TailwindCSS](https://tailwindcss.com/)
- **状态管理**: [Zustand](https://github.com/pmndrs/zustand)
- **数据获取**: [TanStack Query](https://tanstack.com/query)

### 部署
- **容器化**: Docker + Docker Compose
- **推荐平台**: Vercel (前端) / Railway (后端) / Supabase (数据库)

## 🚀 快速开始

### 前置要求
- Docker & Docker Compose (推荐)
- 或 Node.js 18+ 和 Python 3.10+

### 方式一：Docker部署（推荐）

1. **克隆项目**
```bash
git clone https://github.com/GitHubzwx747/aiPaperHelper.git
cd aiPaperHelper
```

2. **配置环境变量**
```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入你的 API Keys
code .env  # 或使用其他编辑器
```

`.env` 文件示例：
```env
# 安全密钥（生产环境请使用强密码）
SECRET_KEY=your-super-secret-key-change-in-production

# AI 服务 API Keys（至少配置一个）
OPENAI_API_KEY=sk-your-openai-api-key
ANTHROPIC_API_KEY=sk-your-anthropic-api-key
MIMO_API_KEY=your-mimo-api-key

# 数据库配置
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ai_paper_writer
```

3. **启动服务**
```bash
docker-compose up -d
```

4. **访问应用**
- 🌐 前端界面: http://localhost:3000
- 🔌 后端API: http://localhost:8000
- 📚 API文档: http://localhost:8000/docs

### 方式二：本地开发

#### 后端
```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 前端
```bash
cd frontend

# 安装依赖
npm install

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local 文件

# 启动开发服务器
npm run dev
```

## 📁 项目结构

```
aiPaperHelper/
├── backend/                 # FastAPI 后端
│   ├── app/
│   │   ├── core/           # 核心工具 (AI客户端、安全)
│   │   ├── models/         # SQLAlchemy 数据模型
│   │   ├── routers/        # API 路由
│   │   ├── schemas/        # Pydantic 数据验证
│   │   ├── services/       # 业务逻辑
│   │   ├── config.py       # 应用配置
│   │   ├── database.py     # 数据库连接
│   │   └── main.py         # 应用入口
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # Next.js 前端
│   ├── src/
│   │   ├── app/           # 页面路由
│   │   │   ├── auth/      # 认证页面
│   │   │   ├── dashboard/ # 工作台
│   │   │   └── tools/     # 工具页面
│   │   ├── components/    # React 组件
│   │   └── lib/           # 工具函数
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml      # Docker 编排配置
├── .env.example           # 环境变量模板
└── README.md
```

## 🔌 API 接口

### 认证模块
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/v1/auth/register` | 用户注册 |
| POST | `/api/v1/auth/login` | 用户登录 |

### 项目管理
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/v1/projects` | 获取项目列表 |
| POST | `/api/v1/projects` | 创建项目 |
| GET | `/api/v1/projects/{id}` | 获取项目详情 |

### AI 服务
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/v1/ai/outline` | 生成论文大纲 |
| POST | `/api/v1/ai/analyze` | 分析论证逻辑 |
| POST | `/api/v1/ai/optimize` | 优化结构 |
| POST | `/api/v1/ai/transition` | 生成过渡句 |

完整 API 文档请访问: http://localhost:8000/docs

## 🔒 安全说明

⚠️ **重要**: 在部署到生产环境前，请务必：

1. **修改默认密钥**: 将 `SECRET_KEY` 替换为强密码
2. **配置 API Keys**: 在 `.env` 文件中填入有效的 AI 服务 API Keys
3. **保护环境变量**: 永远不要将 `.env` 文件提交到 Git
4. **启用 HTTPS**: 生产环境必须使用 HTTPS

## 📝 环境变量说明

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `SECRET_KEY` | ✅ | JWT 签名密钥，生产环境请使用强密码 |
| `OPENAI_API_KEY` | 可选 | OpenAI API Key |
| `ANTHROPIC_API_KEY` | 可选 | Claude API Key |
| `MIMO_API_KEY` | 可选 | MiMo API Key |
| `DATABASE_URL` | ✅ | PostgreSQL 连接字符串 |

**注意**: 至少需要配置一个 AI 服务的 API Key 才能使用 AI 功能。

## 🐳 Docker 服务说明

| 服务 | 容器名 | 端口 | 说明 |
|------|--------|------|------|
| PostgreSQL | ai_paper_writer_db | 5432 | 数据库服务 |
| Backend | ai_paper_writer_backend | 8000 | FastAPI 后端 |
| Frontend | ai_paper_writer_frontend | 3000 | Next.js 前端 |

常用命令：
```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 重建并启动
docker-compose up -d --build
```

## 🛣️ 开发路线图

- [x] 基础架构搭建
- [x] 用户认证系统
- [x] 四大核心 AI 功能
- [x] Docker 部署支持
- [ ] 更多论文模板
- [ ] 协作编辑功能
- [ ] 导出 Word/PDF
- [ ] 移动端适配

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建你的功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 [MIT](LICENSE) 许可证开源。

## 🙏 致谢

- [FastAPI](https://fastapi.tiangolo.com/)
- [Next.js](https://nextjs.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [OpenAI](https://openai.com/)
- [Anthropic](https://www.anthropic.com/)

---

<p align="center">Made with ❤️ for students</p>
