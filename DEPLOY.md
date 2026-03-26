# TikTok 管理面板 - 部署指南

## 部署包说明

本项目提供两种部署方式：

### 方式 1：Docker 部署（推荐）
- **文件**: `tiktok-panel-latest.tar`（51MB）
- **优点**: 环境隔离、易于管理、跨平台

### 方式 2：直接部署（无需 Docker）
- **文件**: `tiktok-panel-deploy.zip`
- **优点**: 简单快速、无需 Docker

---

## 方式 1：Docker 部署

### 在 NAS 上部署

#### 1. 上传镜像文件
```bash
# 上传 tiktok-panel-latest.tar 到 NAS
scp tiktok-panel-latest.tar user@nas-ip:/path/to/
```

#### 2. 导入镜像
```bash
ssh user@nas-ip
docker load -i tiktok-panel-latest.tar
```

#### 3. 运行容器
```bash
# 创建数据卷
docker volume create tiktok-data

# 运行容器
docker run -d \
  --name tiktok-panel \
  -p 3000:3000 \
  -v tiktok-data:/app/data \
  --restart unless-stopped \
  tiktok-panel:latest
```

#### 4. 访问应用
```
http://nas-ip:3000
```

#### 5. 查看日志
```bash
docker logs -f tiktok-panel
```

#### 6. 停止/重启
```bash
docker stop tiktok-panel
docker start tiktok-panel
docker restart tiktok-panel
```

---

## 方式 2：直接部署（无 Docker）

### 在 NAS 上部署

#### 1. 上传部署包
```bash
scp tiktok-panel-deploy.zip user@nas-ip:/path/to/
```

#### 2. 解压
```bash
ssh user@nas-ip
unzip tiktok-panel-deploy.zip
cd deploy
```

#### 3. 安装依赖并启动
```bash
# Linux/Mac
chmod +x start.sh
./start.sh

# 或手动启动
cd server
npm install --only=production
node index.js
```

#### 4. 访问应用
```
http://nas-ip:3000
```

---

## 环境要求

### Docker 方式
- Docker 已安装
- 无需 Node.js

### 直接部署方式
- Node.js 20+
- npm

---

## NAS 上安装 Node.js

### 群晖 (Synology DSM)
```bash
# 在套件中心搜索 Node.js 安装
# 或使用 SSH：
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 威联通 (QNAP QTS)
```bash
# 在 App Center 搜索 Node.js 安装
```

### 通用 Linux
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs
```

---

## 数据存储

- **Docker 方式**: 数据存储在 `tiktok-data` 卷中
- **直接部署**: 数据存储在 `data/tiktok.db`（SQLite）

### 备份数据
```bash
# Docker 方式
docker run --rm -v tiktok-data:/data -v $(pwd):/backup \
  alpine tar czf /backup/tiktok-backup.tar.gz -C /data .

# 直接部署
tar czf tiktok-backup.tar.gz data/
```

---

## 配置

- **端口**: 3000（可通过 `-e PORT=8080` 修改）
- **数据目录**: `/app/data`（Docker）或 `data/`（直接部署）

---

## 常见问题

### 1. 端口被占用
```bash
# 修改端口
docker run -d -p 8080:3000 ... tiktok-panel:latest
```

### 2. 查看容器日志
```bash
docker logs tiktok-panel
```

### 3. 进入容器调试
```bash
docker exec -it tiktok-panel sh
```

### 4. 删除容器和数据
```bash
docker stop tiktok-panel
docker rm tiktok-panel
docker volume rm tiktok-data
```

---

## 文件清单

```
tiktok-panel/
├── tiktok-panel-latest.tar          # Docker 镜像（51MB）
├── tiktok-panel-deploy.zip          # 直接部署包
├── Dockerfile.offline               # 离线 Dockerfile
├── docker-compose.yml               # Docker Compose 配置
└── README.md                        # 本文件
```

---

## 支持

如有问题，请检查：
1. 端口是否被占用
2. Node.js/Docker 是否正确安装
3. 防火墙是否允许访问端口 3000
4. 查看应用日志获取错误信息
