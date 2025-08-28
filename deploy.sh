#!/bin/bash

# 价格计算服务器部署脚本
echo "🚀 开始部署价格计算服务器..."

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

# 安装依赖
echo "📦 安装依赖..."
npm install

# 检查端口是否被占用
PORT=${PORT:-3000}
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  端口 $PORT 已被占用，请更改端口或停止占用进程"
    exit 1
fi

# 创建 PM2 配置文件
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'price-calculator',
    script: 'serve.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: $PORT
    }
  }]
}
EOF

# 启动应用
echo "🎯 启动应用..."
if command -v pm2 &> /dev/null; then
    echo "使用 PM2 启动..."
    pm2 start ecosystem.config.js
    pm2 save
    pm2 startup
else
    echo "直接启动 Node.js 应用..."
    node serve.js &
    echo $! > app.pid
fi

echo "✅ 部署完成！"
echo "🌐 访问地址: http://localhost:$PORT"
echo "📊 应用状态: 运行中"
