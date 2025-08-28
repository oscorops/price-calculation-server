# 价格计算服务器部署指南

## 🚀 快速部署

### 1. Vercel 部署（推荐 - 免费）

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 登录 Vercel
vercel login

# 3. 部署
vercel --prod
```

### 2. Railway 部署

```bash
# 1. 安装 Railway CLI
npm install -g @railway/cli

# 2. 登录 Railway
railway login

# 3. 初始化项目
railway init

# 4. 部署
railway up
```

### 3. Docker 部署

```bash
# 构建镜像
docker build -t price-calculator .

# 运行容器
docker run -p 3000:3000 price-calculator

# 或使用 docker-compose
docker-compose up -d
```

### 4. VPS/云服务器部署

#### 系统要求
- Ubuntu 20.04+ / CentOS 7+
- Node.js 16+
- 至少 512MB RAM

#### 部署步骤

```bash
# 1. 更新系统
sudo apt update && sudo apt upgrade -y

# 2. 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. 安装 PM2 (进程管理器)
sudo npm install -g pm2

# 4. 克隆项目 (如果使用 Git)
git clone <your-repo-url>
cd price-calculation-server

# 5. 安装依赖
npm install

# 6. 使用 PM2 启动
pm2 start serve.js --name "price-calculator"
pm2 save
pm2 startup

# 7. 配置防火墙
sudo ufw allow 3000
```

### 5. Nginx 反向代理配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔧 环境变量配置

创建 `.env` 文件：

```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
```

## 📊 监控和日志

### PM2 监控
```bash
pm2 monit              # 实时监控
pm2 logs                # 查看日志
pm2 restart all         # 重启所有应用
pm2 stop all           # 停止所有应用
```

### Docker 日志
```bash
docker logs -f <container-id>
```

## 🔒 安全配置

### 1. 防火墙设置
```bash
# Ubuntu/Debian
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

### 2. SSL 证书 (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 🚨 故障排除

### 常见问题

1. **端口被占用**
   ```bash
   sudo lsof -i :3000
   sudo kill -9 <PID>
   ```

2. **权限问题**
   ```bash
   sudo chown -R $USER:$USER /path/to/project
   ```

3. **内存不足**
   ```bash
   # 创建交换文件
   sudo fallocate -l 1G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

4. **WebSocket 连接问题**
   - 检查防火墙设置
   - 确保 Nginx 配置正确
   - 验证域名解析

## 📈 性能优化

### 1. Node.js 优化
```bash
# 设置 Node.js 内存限制
node --max-old-space-size=1024 serve.js
```

### 2. PM2 集群模式
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'price-calculator',
    script: 'serve.js',
    instances: 'max',  // 使用所有 CPU 核心
    exec_mode: 'cluster'
  }]
}
```

## 🔄 自动部署

### GitHub Actions 示例

```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.4
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.KEY }}
        script: |
          cd /path/to/your/app
          git pull origin main
          npm install
          pm2 restart price-calculator
```

## 📞 技术支持

如果在部署过程中遇到问题，请检查：

1. Node.js 版本是否正确
2. 端口是否被占用
3. 防火墙设置是否正确
4. 域名解析是否正确
5. SSL 证书是否有效

---

选择最适合您需求的部署方案开始使用吧！🚀
