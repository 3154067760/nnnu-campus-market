# 南师闲转 · 校园二手

南宁师范大学校园二手交易站点，含 **二手市场（必选分类）** 与 **求购圈（纯文字）**。

## 登录注册（邮箱）

- **注册** `/register`：邮箱、昵称、校区、密码（≥6 位）
- **登录** `/login`：邮箱 + 密码
- 未登录可浏览商品；**发布、求购、评论、联系卖家**需登录
- **站内私信**：商品详情「联系卖家」、求购圈「联系 TA」→ 聊天页；「我的」→「我的私信」
- 演示环境密码 SHA-256 存于 `localStorage`（上线请改后端 + bcrypt）

## 本地运行（多用户同步）

须**同时**启动 API 与前端，数据保存在电脑上的 `server/data.json`，手机与电脑共用。

```bash
npm install

# 终端 1
npm run server

# 终端 2
npm run dev
```

手机访问 **`http://你的电脑IP:5173/`**（与电脑用同一端口，不要一个用 localhost 一个用 IP）。

顶部绿色条应显示「已连接共享数据 · 在售 N 件 · #revision」。**两个账号看到的 N 和 revision 必须一致**，否则说明连的不是同一个数据服务。

### 若商品不同步

1. 只保留一个 API：终端执行 `npm run server`；若提示端口占用，先结束旧进程再启动（旧进程可能指向别的 `data.json`）。
2. 必须用 **`npm run dev`** 打开网站（开发模式 API 走 Vite 代理，手机/电脑同源）。
3. 不要电脑开 `localhost:5173`、手机开 `IP:5174` 混用不同 Vite 实例；统一用 **电脑 IP:5173**。
4. 重启 `npm run dev` 使代理配置生效。

## 二手商品 · 分类体系

发布商品时 **必须选择分类**，列表支持按分类筛选。

| ID | 分类 |
|----|------|
| books | 教材书籍 |
| digital | 数码电子 |
| daily | 生活用品 |
| clothes | 衣鞋箱包 |
| sports | 运动代步 |
| beauty | 美妆护肤 |
| ticket | 票券卡类 |
| other | 其他闲置 |

配置见 `src/constants/categories.js`，前后端需保持一致。

### 页面

- **首页**：分类宫格 + 最新商品
- **二手 Tab**（`/market`）：分类 Tab 筛选、搜索、排序、发布
- **发布**（`/product/publish`）：**商品图片 1–3 张**（必填，自动压缩）、分类网格单选（必填）
- **详情**（`/product/:id`）：展示分类标签、**留言评论**（所有登录用户可发表，最多 200 字）

## 求购圈

纯文字朋友圈式求购，见 `src/api/wanted.js`。

## 后端接口约定（上线时）

### 认证

```
POST /api/auth/register   # { email, password, nickname, campus }
POST /api/auth/login      # { email, password }
POST /api/auth/logout
GET  /api/auth/me
```

**表 `users`：** `id`, `email` UNIQUE, `password_hash`, `nickname`, `campus`, `created_at`


### 分类

```
GET /api/categories   # 返回与 constants 一致的分类列表（可入库 categories 表）
```

### 商品

```
GET    /api/products?categoryId=&keyword=&sort=&page=
POST   /api/products   # body 含 categoryId（必填）、title、price、condition、campus、description
GET    /api/products/:id
PATCH  /api/products/:id/sold
DELETE /api/products/:id
```

### 商品评论

```
GET    /api/products/:id/comments
POST   /api/products/:id/comments   # body: { content }，任意已登录用户可评
DELETE /api/comments/:id            # 仅本人可删
```

**表 `product_comments`：** `id`, `product_id`, `user_id`, `content`, `created_at`

**表 `products` 关键字段：**

- `category_id` VARCHAR NOT NULL — 外键或枚举，**禁止为空**
- `title`, `price`, `condition`, `campus`, `description`, `status`, `user_id`, `created_at`

## 技术栈

Vue 3 + Vite + Vue Router · 移动端优先

### 私信

```
GET  /api/conversations
POST /api/conversations        # { type, refId, peerUserId }
GET  /api/conversations/:id/messages
POST /api/conversations/:id/messages   # { content }
```

## 部署上线（让别人通过互联网访问）

本项目 = **前端页面** + **Node 后端 API** + **`server/data.json` 数据库**。不能只上传到静态网页托管，必须把后端一起部署。

### 方式一：云服务器（推荐）

**详细步骤见 [DEPLOY.md](./DEPLOY.md)**（安全组、SSH、Node、PM2、域名 HTTPS）。

快速命令（在服务器项目目录）：

```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup
```

访问：`http://你的公网IP:3000`

---

### 方式二：内网穿透（临时演示，几分钟搞定）

电脑本机先：

```bash
npm run build
npm start
```

再用 [ngrok](https://ngrok.com/) 或国内「花生壳 / cpolar」把本机 3000 端口映射到公网，把生成的 `https://xxx` 链接发给同学即可。

适合答辩演示；电脑关机后别人就访问不了。

---

### 方式三：仅校园网 / 局域网（你现在的方式）

```bash
npm run server    # 终端 1
npm run dev       # 终端 2
```

别人访问 `http://你电脑IP:5173`，且必须与你在同一局域网。公网用户**看不到**。

---

### 部署注意

| 项目 | 说明 |
|------|------|
| 数据 | 当前是单文件 `data.json`，人多或图片多时会变大，正式运营建议换 MySQL |
| 图片 | 存在 JSON 里（base64），上线后建议改对象存储 OSS |
| 密码 | 演示用 SHA-256，公开部署请加强（bcrypt + HTTPS） |
| 仅前端 | 只部署 `dist` 到 GitHub Pages **不行**，没有 API 无法登录、发帖 |

环境变量（可选）：

- `PORT=3000`：监听端口
- 构建前 `VITE_API_BASE=https://你的域名/api`：前后端分离在不同域名时使用

## 待做

学号认证、图片 OSS 上传、WebSocket 实时消息、MySQL 数据库
