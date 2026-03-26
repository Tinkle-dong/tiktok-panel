# TikTok 运营管理面板

一个基于 Node.js + Vue 3 的 TikTok 账号运营管理系统，支持本地部署和 Docker 部署。

## 功能模块

- **仪表盘** - 数据概览，账号统计、任务完成率、代理到期提醒
- **账号管理** - TikTok 账号增删改查，支持 Excel 批量导入导出
- **手机管理** - 手机设备管理（编号、型号、MAC地址）
- **上架管理** - 手机上架位置记录（手机编号、MS编号、位置、登录账号、连接节点）
- **代理节点** - 代理管理，支持到期时间追踪
- **VPS 管理** - VPS 服务器资产管理
- **每日任务** - 养号、发视频等日常任务跟踪
- **管理员认证** - 密码登录保护

## 技术栈

- **后端**: Node.js 20 + Express + SQLite (sql.js)
- **前端**: Vue 3 + Element Plus + Vite
- **数据库**: SQLite（内存运行 + 文件持久化）
- **部署**: Docker / 直接运行

## 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 拉取并运行
docker run -d \
  --name tiktok-panel \
  -p 3000:3000 \
  -v tiktok-data:/app/data \
  --restart unless-stopped \
  ghcr.io/your-username/tiktok-panel:latest
```

访问 http://localhost:3000

### 方式二：本地运行

**环境要求**: Node.js 20+

```bash
# 克隆项目
git clone https://github.com/your-username/tiktok-panel.git
cd tiktok-panel

# 构建前端
cd client
npm install
npm run build
cd ..

# 启动后端
cd server
npm install
node index.js
```

访问 http://localhost:3000

### 方式三：Windows 一键启动

下载 Release 中的 `tiktok-panel-windows.zip`，解压后双击 `start.bat`

## 首次使用

1. 访问 http://localhost:3000
2. 系统提示设置管理员密码（至少 6 位）
3. 设置完成后自动进入系统

## Excel 导入说明

### 账号管理
| 字段 | 说明 |
|------|------|
| 账号序号 | 唯一标识，必填 |
| username | 用户名，必填 |
| 其他字段 | 可选 |

### 手机管理
| 字段 | 说明 |
|------|------|
| 手机编号 | 唯一标识，必填 |
| 手机型号 | 可选 |
| MAC地址 | 可选 |

### 上架管理
| 字段 | 说明 |
|------|------|
| 手机编号 | 必须已在手机管理中存在 |
| 登录账号 | 填账号序号，多个用英文逗号分隔，如 `1,2,3` |
| 连接节点 | 必须已在代理节点中存在 |

### 代理节点
| 字段 | 说明 |
|------|------|
| 名称 | 唯一标识，必填 |
| Host | 服务器地址 |
| 端口 | 端口号 |
| 到期日期 | 格式 YYYY-MM-DD |

## 数据持久化

- **Docker 部署**: 数据存储在 `tiktok-data` volume 中
- **本地部署**: 数据存储在 `data/tiktok.db`

### 更新不丢数据

```bash
# 停止旧容器
docker stop tiktok-panel && docker rm tiktok-panel

# 加载新镜像
docker load -i tiktok-panel-latest.tar

# 启动新容器（数据自动保留）
docker run -d --name tiktok-panel -p 3000:3000 \
  -v tiktok-data:/app/data --restart unless-stopped tiktok-panel:latest
```

## 项目结构

```
tiktok-panel/
├── server/          # 后端 Node.js
│   ├── index.js     # 入口文件
│   ├── routes/      # API 路由
│   └── package.json
├── client/          # 前端 Vue 3
│   ├── src/
│   │   ├── views/   # 页面组件
│   │   ├── api/     # API 调用
│   │   └── App.vue
│   └── package.json
├── data/            # 数据库文件（运行时生成）
├── Dockerfile.offline
├── docker-compose.yml
└── README.md
```

## License

MIT
