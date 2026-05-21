import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { readDb, updateDb, getDbMeta, DATA_FILE, clearStaleLock } from './db.js'
import {
  countAllMessageUnread,
  countProductCommentUnread,
  countWantedCommentUnread,
  countConversationUnread,
  productUnreadCount,
  markConversationRead,
  markProductCommentsRead,
  markWantedCommentsRead,
  ensureMemberLastRead,
} from './unread.js'

clearStaleLock()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.join(__dirname, '..', 'dist')

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json({ limit: '15mb' }))

function hashPassword(password) {
  return crypto.createHash('sha256').update(`nnnu_secondhand_v1${password}`).digest('hex')
}

function getUserId(req) {
  return req.headers['x-user-id'] || ''
}

function requireUser(req, res) {
  const userId = getUserId(req)
  const db = readDb()
  const user = db.users.find((u) => u.id === userId)
  if (!user) {
    res.status(401).json({ message: '请先登录' })
    return null
  }
  const { passwordHash, ...safe } = user
  return safe
}

function normalizeProduct(p) {
  const publishedAt = p.publishedAt ?? p.createdAt ?? Date.now()
  return { ...p, publishedAt, createdAt: p.createdAt ?? publishedAt }
}

function matchKeyword(product, keyword) {
  const q = keyword.trim().toLowerCase()
  if (!q) return true
  const hay = `${product.title} ${product.description || ''}`.toLowerCase()
  if (hay.includes(q)) return true
  if (q.length >= 2) {
    let i = 0
    for (const ch of hay) {
      if (ch === q[i]) i++
      if (i >= q.length) return true
    }
  }
  return false
}

app.get('/api/health', (_, res) => {
  res.json({ ok: true, time: Date.now() })
})

app.get('/api/meta', (_, res) => {
  res.json(getDbMeta())
})

app.post('/api/auth/register', (req, res) => {
  const { email, password, confirmPassword, nickname, campus } = req.body || {}
  const mail = String(email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    return res.status(400).json({ message: '请输入有效的邮箱地址' })
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ message: '密码至少 6 位' })
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: '两次输入的密码不一致' })
  }
  if (!nickname?.trim()) {
    return res.status(400).json({ message: '请填写昵称' })
  }

  const db = readDb()
  if (db.users.some((u) => u.email === mail)) {
    return res.status(400).json({ message: '该邮箱已注册，请直接登录' })
  }

  const user = {
    id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    email: mail,
    passwordHash: hashPassword(password),
    nickname: nickname.trim(),
    campus: campus || '五合校区',
    avatar: '',
    createdAt: Date.now(),
  }
  db.users.push(user)
  updateDb((d) => {
    d.users = db.users
  })
  const { passwordHash, ...safe } = user
  res.json({ ...safe, verified: true })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}
  const mail = String(email || '').trim().toLowerCase()
  const db = readDb()
  const user = db.users.find((u) => u.email === mail)
  if (!user) {
    return res.status(400).json({ message: '邮箱未注册，请先注册' })
  }
  const hash = hashPassword(password)
  const ok =
    user.passwordHash === hash ||
    user.passwordHash === crypto.createHash('sha256').update(password).digest('hex')
  if (!ok) {
    return res.status(400).json({ message: '密码错误' })
  }
  const { passwordHash, ...safe } = user
  res.json({ ...safe, verified: true })
})

app.get('/api/auth/me', (req, res) => {
  const user = requireUser(req, res)
  if (user) res.json({ ...user, verified: true })
})

app.get('/api/unread', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const db = readDb()
  const messages = countAllMessageUnread(db, user.id)
  const productComments = countProductCommentUnread(db, user.id)
  const wantedComments = countWantedCommentUnread(db, user.id)
  const comments = productComments + wantedComments
  res.json({ messages, comments, productComments, wantedComments, total: messages + comments })
})

app.get('/api/products', (req, res) => {
  const { categoryId, keyword, sort } = req.query
  let list = readDb().products.map(normalizeProduct).filter((p) => p.status !== 'sold')

  if (categoryId && categoryId !== 'all') {
    list = list.filter((p) => p.categoryId === categoryId)
  }
  if (keyword) {
    list = list.filter((p) => matchKeyword(p, String(keyword)))
  }
  if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
  else list.sort((a, b) => b.publishedAt - a.publishedAt)

  res.json(list)
})

app.get('/api/products/mine', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const db = readDb()
  const list = db.products
    .map(normalizeProduct)
    .filter((p) => p.userId === user.id)
    .sort((a, b) => b.publishedAt - a.publishedAt)
    .map((p) => ({
      ...p,
      unreadCommentCount: productUnreadCount(db, p.id, user.id),
    }))
  res.json(list)
})

app.get('/api/products/:id/comments', (req, res) => {
  const list = readDb()
    .comments.filter((c) => c.productId === req.params.id)
    .sort((a, b) => a.createdAt - b.createdAt)
  res.json(list)
})

app.get('/api/products/:id', (req, res) => {
  const id = decodeURIComponent(String(req.params.id || '').trim())
  if (!id) return res.status(400).json({ message: '无效的商品 ID' })
  const p = readDb().products.map(normalizeProduct).find((x) => x.id === id)
  if (!p) return res.status(404).json({ message: '商品不存在' })
  res.json(p)
})

app.post('/api/products', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const { categoryId, title, description, price, condition, campus, images } = req.body || {}
  if (!categoryId) return res.status(400).json({ message: '请选择商品分类' })
  if (!title?.trim()) return res.status(400).json({ message: '请填写商品标题' })
  const imageList = Array.isArray(images) ? images.filter(Boolean).slice(0, 3) : []
  if (!imageList.length) return res.status(400).json({ message: '请至少上传 1 张商品图片' })

  const product = {
    id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: user.id,
    nickname: user.nickname,
    campus: campus || user.campus,
    categoryId,
    title: title.trim(),
    description: (description || '').trim(),
    price: Number(price),
    condition: condition || '成色未知',
    images: imageList,
    cover: imageList[0],
    status: 'on_sale',
    publishedAt: Date.now(),
    createdAt: Date.now(),
  }

  updateDb((db) => {
    db.products.unshift(product)
  })
  res.json(product)
})

app.patch('/api/products/:id', (req, res) => {
  try {
    const user = requireUser(req, res)
    if (!user) return
    const id = decodeURIComponent(String(req.params.id || '').trim())
    if (!id) return res.status(400).json({ message: '无效的商品 ID' })

    const { categoryId, title, description, price, condition, campus, images } = req.body || {}
    if (!categoryId) return res.status(400).json({ message: '请选择商品分类' })
    if (!title?.trim()) return res.status(400).json({ message: '请填写商品标题' })
    const imageList = Array.isArray(images) ? images.filter(Boolean).slice(0, 3) : []
    if (!imageList.length) return res.status(400).json({ message: '请至少上传 1 张商品图片' })

    let updated = null
    updateDb((db) => {
      const idx = db.products.findIndex((p) => p.id === id)
      if (idx === -1) throw new Error('商品不存在')
      const p = db.products[idx]
      if (p.userId !== user.id) throw new Error('只能修改自己的商品')
      updated = {
        ...p,
        nickname: user.nickname,
        campus: campus || user.campus,
        categoryId,
        title: title.trim(),
        description: (description || '').trim(),
        price: Number(price),
        condition: condition || p.condition || '成色未知',
        images: imageList,
        cover: imageList[0],
      }
      db.products[idx] = updated
    })
    res.json(normalizeProduct(updated))
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.patch('/api/products/:id/sold', (req, res) => {
  try {
    const user = requireUser(req, res)
    if (!user) return
    const db = readDb()
    const t = db.products.find((p) => p.id === req.params.id)
    if (!t) return res.status(404).json({ message: '商品不存在' })
    if (t.userId !== user.id) return res.status(400).json({ message: '只能操作自己的商品' })
    t.status = 'sold'
    updateDb((d) => {
      d.products = db.products
    })
    res.json({ ok: true })
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.delete('/api/products/:id', (req, res) => {
  try {
    const user = requireUser(req, res)
    if (!user) return
    const db = readDb()
    const t = db.products.find((p) => p.id === req.params.id)
    if (!t) return res.status(404).json({ message: '商品不存在' })
    if (t.userId !== user.id) return res.status(400).json({ message: '只能删除自己的商品' })
    updateDb((d) => {
      d.products = db.products.filter((p) => p.id !== req.params.id)
    })
    res.json({ ok: true })
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.get('/api/wanted', (_, res) => {
  const list = readDb()
    .wantedPosts.map((p) => ({
      ...p,
      publishedAt: p.publishedAt ?? p.createdAt,
      createdAt: p.createdAt ?? p.publishedAt,
    }))
    .sort((a, b) => b.publishedAt - a.publishedAt)
  res.json(list)
})

app.post('/api/wanted', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const text = String(req.body?.content || '').trim()
  if (!text) return res.status(400).json({ message: '请填写求购内容' })
  if (text.length > 500) return res.status(400).json({ message: '求购内容不能超过 500 字' })

  const post = {
    id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: user.id,
    nickname: user.nickname,
    campus: user.campus,
    content: text,
    publishedAt: Date.now(),
    createdAt: Date.now(),
  }
  updateDb((db) => db.wantedPosts.unshift(post))
  res.json(post)
})

app.get('/api/wanted/:id/comments', (req, res) => {
  const list = readDb()
    .wantedComments.filter((c) => c.wantedId === req.params.id)
    .sort((a, b) => a.createdAt - b.createdAt)
  res.json(list)
})

app.post('/api/wanted/:id/comments', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const text = String(req.body?.content || '').trim()
  if (!text) return res.status(400).json({ message: '请输入评论内容' })
  if (text.length > 200) return res.status(400).json({ message: '评论不能超过 200 字' })

  const db = readDb()
  if (!db.wantedPosts.some((p) => p.id === req.params.id)) {
    return res.status(404).json({ message: '求购帖不存在' })
  }

  const post = db.wantedPosts.find((p) => p.id === req.params.id)
  const comment = {
    id: `wc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    wantedId: req.params.id,
    userId: user.id,
    nickname: user.nickname,
    campus: user.campus,
    content: text,
    ownerRead: post.userId === user.id,
    createdAt: Date.now(),
  }
  updateDb((d) => d.wantedComments.push(comment))
  res.json(comment)
})

app.delete('/api/wanted/comments/:id', (req, res) => {
  try {
    const user = requireUser(req, res)
    if (!user) return
    const db = readDb()
    const t = db.wantedComments.find((c) => c.id === req.params.id)
    if (!t) return res.status(404).json({ message: '评论不存在' })
    if (t.userId !== user.id) return res.status(400).json({ message: '只能删除自己的评论' })
    updateDb((d) => {
      d.wantedComments = db.wantedComments.filter((c) => c.id !== req.params.id)
    })
    res.json({ ok: true })
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.delete('/api/wanted/:id', (req, res) => {
  try {
    const user = requireUser(req, res)
    if (!user) return
    const db = readDb()
    const t = db.wantedPosts.find((p) => p.id === req.params.id)
    if (!t) return res.status(404).json({ message: '帖子不存在' })
    if (t.userId !== user.id) return res.status(400).json({ message: '只能删除自己的求购' })
    const wid = req.params.id
    updateDb((d) => {
      d.wantedPosts = db.wantedPosts.filter((p) => p.id !== wid)
      d.wantedComments = db.wantedComments.filter((c) => c.wantedId !== wid)
    })
    res.json({ ok: true })
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.post('/api/products/:id/comments', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const text = String(req.body?.content || '').trim()
  if (!text) return res.status(400).json({ message: '请输入评论内容' })
  if (text.length > 200) return res.status(400).json({ message: '评论不能超过 200 字' })

  const db = readDb()
  const product = db.products.find((p) => p.id === req.params.id)
  const comment = {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    productId: req.params.id,
    userId: user.id,
    nickname: user.nickname,
    campus: user.campus,
    content: text,
    ownerRead: product?.userId === user.id,
    createdAt: Date.now(),
  }
  updateDb((d) => d.comments.push(comment))
  res.json(comment)
})

app.delete('/api/comments/:id', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => {
    const t = db.comments.find((c) => c.id === req.params.id)
    if (!t) throw new Error('评论不存在')
    if (t.userId !== user.id) throw new Error('只能删除自己的评论')
    db.comments = db.comments.filter((c) => c.id !== req.params.id)
  })
  res.json({ ok: true })
})

app.get('/api/conversations', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => {
    db.conversations.forEach((c) => {
      if (c.members?.[user.id]) ensureMemberLastRead(c, user.id)
    })
  })
  const db = readDb()
  const list = db.conversations
    .filter((c) => c.members?.[user.id])
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .map((c) => {
      const peerId = Object.keys(c.members).find((id) => id !== user.id)
      return {
        ...c,
        peer: peerId ? { id: peerId, ...c.members[peerId] } : null,
        unreadCount: countConversationUnread(db, c, user.id),
      }
    })
  res.json(list)
})

app.post('/api/conversations', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const { type, refId, peerUserId, refTitle, refCover, peerNickname, peerCampus } = req.body || {}
  if (peerUserId === user.id) return res.status(400).json({ message: '不能联系自己' })

  const ids = [user.id, peerUserId].sort()
  const convId = `conv_${type}_${refId}_${ids[0]}_${ids[1]}`
  const db = readDb()
  let conv = db.conversations.find((c) => c.id === convId)
  if (!conv) {
    conv = {
      id: convId,
      type,
      refId,
      refTitle: refTitle || '会话',
      refCover: refCover || '',
      members: {
        [user.id]: { nickname: user.nickname, campus: user.campus, lastReadAt: Date.now() },
        [peerUserId]: { nickname: peerNickname, campus: peerCampus, lastReadAt: Date.now() },
      },
      lastMessage: '',
      lastMessageAt: 0,
      updatedAt: Date.now(),
    }
    updateDb((d) => d.conversations.unshift(conv))
  }
  const peerId = Object.keys(conv.members).find((id) => id !== user.id)
  res.json({ ...conv, peer: peerId ? { id: peerId, ...conv.members[peerId] } : null })
})

app.get('/api/conversations/:id', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const conv = readDb().conversations.find((c) => c.id === req.params.id)
  if (!conv?.members?.[user.id]) return res.status(404).json({ message: '会话不存在' })
  const peerId = Object.keys(conv.members).find((id) => id !== user.id)
  res.json({ ...conv, peer: peerId ? { id: peerId, ...conv.members[peerId] } : null })
})

app.patch('/api/conversations/:id/read', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => markConversationRead(db, req.params.id, user.id))
  res.json({ ok: true })
})

app.get('/api/conversations/:id/messages', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => markConversationRead(db, req.params.id, user.id))
  const list = readDb()
    .messages.filter((m) => m.conversationId === req.params.id)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((m) => ({ ...m, isMine: m.senderId === user.id }))
  res.json(list)
})

app.patch('/api/products/:id/comments/read', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => markProductCommentsRead(db, req.params.id, user.id))
  res.json({ ok: true })
})

app.patch('/api/wanted/:id/comments/read', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  updateDb((db) => markWantedCommentsRead(db, req.params.id, user.id))
  res.json({ ok: true })
})

app.post('/api/conversations/:id/messages', (req, res) => {
  const user = requireUser(req, res)
  if (!user) return
  const text = String(req.body?.content || '').trim()
  if (!text) return res.status(400).json({ message: '请输入消息内容' })
  if (text.length > 500) return res.status(400).json({ message: '消息不能超过 500 字' })

  const msg = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    conversationId: req.params.id,
    senderId: user.id,
    content: text,
    createdAt: Date.now(),
  }

  updateDb((db) => {
    const idx = db.conversations.findIndex((c) => c.id === req.params.id)
    if (idx === -1) throw new Error('会话不存在')
    db.messages.push(msg)
    db.conversations[idx].lastMessage = text
    db.conversations[idx].lastMessageAt = msg.createdAt
    db.conversations[idx].updatedAt = msg.createdAt
  })
  res.json(msg)
})

// 生产环境：先 build，再由本服务同时提供网页 + API（单端口）
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.use((err, _req, res, _next) => {
  res.status(400).json({ message: err.message || '服务器错误' })
})

const server = app.listen(PORT, '0.0.0.0', () => {
  const meta = getDbMeta()
  const hasWeb = fs.existsSync(path.join(DIST_DIR, 'index.html'))
  console.log(`服务地址: http://0.0.0.0:${PORT}`)
  console.log(`数据文件: ${DATA_FILE}`)
  console.log(`在售商品: ${meta.onSaleCount} 件，用户: ${meta.userCount} 人，revision: ${meta.revision}`)
  if (hasWeb) {
    console.log('已加载前端 dist，对外访问此端口即可（生产模式）')
  } else {
    console.log('未找到 dist，开发请另开终端: npm run dev')
  }
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n端口 ${PORT} 已被占用。可选方案：`)
    console.error(`  1) 无需重复启动，直接访问 http://localhost:${PORT}/api/health 若正常则服务已在运行`)
    console.error(`  2) 结束占用进程: netstat -ano | findstr :${PORT}  然后 taskkill /PID <pid> /F`)
    console.error(`  3) 换端口启动: $env:PORT=3001; npm run server\n`)
    process.exit(1)
  }
  throw err
})
