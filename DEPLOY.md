# 云服务器部署指南 · 南师闲转

让别人通过公网访问：`http://你的公网IP:3000`

---

## 一、准备云服务器

推荐：**阿里云 / 腾讯云 / 华为云** 轻量应用服务器（学生价约几十元/年）。

| 配置项 | 建议 |
|--------|------|
| 系统 | **Ubuntu 22.04** 64 位 |
| 内存 | 1GB 及以上 |
| 带宽 | 1Mbps 即可起步 |
| 地域 | 选离用户近的 |

记下：

- **公网 IP**（例如 `123.45.67.89`）
- **SSH 登录方式**（密码或密钥）

---

## 二、安全组 / 防火墙放行端口

在云控制台找到 **安全组 → 入站规则**，新增：

| 端口 | 协议 | 来源 | 说明 |
|------|------|------|------|
| 22 | TCP | 你的 IP（可选） | SSH 远程登录 |
| 3000 | TCP | 0.0.0.0/0 | 网站 + API |

Ubuntu 系统内再执行（若启用了 ufw）：

```bash
sudo ufw allow 22
sudo ufw allow 3000
sudo ufw enable
```

---

## 三、SSH 登录服务器

Windows 可用 PowerShell：

```powershell
ssh root@你的公网IP
```

首次登录按提示输入密码。

---

## 四、安装 Node.js 18+

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v    # 应显示 v18 或 v20
npm -v
```

---

## 五、上传项目代码

**方式 A：Git（推荐）**

```bash
sudo apt install -y git
cd /var/www
sudo git clone 你的仓库地址 ershouwangzhan
sudo chown -R $USER:$USER ershouwangzhan
cd ershouwangzhan
```

**方式 B：本机打包上传**

在本地项目根目录打包（不要包含 `node_modules`）：

```powershell
# 本地 Windows，在项目目录
Compress-Archive -Path * -DestinationPath nnnu-shop.zip
```

用 WinSCP / FileZilla 上传到服务器 `/var/www/ershouwangzhan` 后解压：

```bash
cd /var/www/ershouwangzhan
unzip nnnu-shop.zip
```

---

## 六、安装依赖并启动

```bash
cd /var/www/ershouwangzhan   # 进入项目目录
npm install
npm run build
npm start
```

看到类似输出即成功：

```text
服务地址: http://0.0.0.0:3000
已加载前端 dist，对外访问此端口即可（生产模式）
```

浏览器访问：**http://你的公网IP:3000**

---

## 七、用 PM2 保持后台运行（必做）

关掉 SSH 后进程会停，需用 PM2：

```bash
sudo npm install -g pm2
cd /var/www/ershouwangzhan
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
# 按提示复制并执行它给出的那条 sudo 命令
```

常用命令：

```bash
pm2 status              # 查看状态
pm2 logs nnnu-shop      # 查看日志
pm2 restart nnnu-shop   # 重启（改代码后）
pm2 stop nnnu-shop      # 停止
```

**更新代码后：**

```bash
cd /var/www/ershouwangzhan
git pull                # 若用 Git
npm install
npm run build
pm2 restart nnnu-shop
```

---

## 八、备份数据

所有用户、商品、私信在：

```text
/var/www/ershouwangzhan/server/data.json
```

定期下载备份：

```bash
cp server/data.json server/data.json.bak.$(date +%Y%m%d)
```

---

## 九、可选：域名 + HTTPS

1. 域名 A 记录解析到服务器公网 IP  
2. 安装 Nginx：

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/nnnu-shop
```

写入：

```nginx
server {
    listen 80;
    server_name 你的域名.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/nnnu-shop /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

3. 免费 HTTPS（Let's Encrypt）：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d 你的域名.com
```

安全组需额外放行 **80**、**443**。

---

## 十、常见问题

| 现象 | 处理 |
|------|------|
| 浏览器打不开 | 检查安全组是否放行 3000；`pm2 status` 是否在运行 |
| 能开首页但不能登录 | 确认 `npm run build` 成功且 `pm2 restart` 过 |
| 商品图片很慢 | 正常，图片在 data.json 里；人多后建议改 OSS |
| 端口被占用 | `pm2 stop nnnu-shop` 或 `export PORT=3001` 后改安全组 |

---

## 十一、环境变量（可选）

| 变量 | 说明 | 默认 |
|------|------|------|
| `PORT` | 监听端口 | 3000 |

PM2 已在 `ecosystem.config.cjs` 中配置 `PORT=3000`。

---

## 本地先自测生产模式

部署前可在本机验证：

```bash
npm run build
npm start
```

访问 http://localhost:3000 ，顶部应显示「已连接共享数据」。
