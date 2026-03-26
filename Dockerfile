FROM dockerhub.icu/library/node:20-alpine

# 使用国内镜像源
RUN npm config set registry https://registry.npmmirror.com && \
    sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories

WORKDIR /app

# 复制服务端
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm install --only=production

# 复制服务端源码
COPY server/ ./

# 复制前端构建产物到正确位置
COPY client/dist ../client/dist

# 创建数据目录
RUN mkdir -p /app/data

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "index.js"]
