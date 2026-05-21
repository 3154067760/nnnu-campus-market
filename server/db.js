import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_FILE = path.join(__dirname, 'data.json')
const LOCK_FILE = `${DATA_FILE}.lock`

const now = Date.now()

const defaultData = {
  users: [],
  products: [
    {
      id: 'p_seed_1',
      userId: 'u_seed_2',
      nickname: '小明',
      campus: '明秀校区',
      categoryId: 'books',
      title: '高等数学 同济第七版',
      description: '有少量笔记，无缺页，适合大一复习。',
      price: 18,
      condition: '八成新',
      images: [],
      cover: '',
      status: 'on_sale',
      publishedAt: now - 3600000 * 3,
      createdAt: now - 3600000 * 3,
    },
  ],
  wantedPosts: [
    {
      id: 'w_seed_1',
      userId: 'u_seed_2',
      nickname: '小明',
      campus: '明秀校区',
      content: '求一本高等数学同济第七版，成色无所谓，有笔记更好～',
      publishedAt: now - 3600000 * 2,
      createdAt: now - 3600000 * 2,
    },
  ],
  comments: [],
  wantedComments: [],
  conversations: [],
  messages: [],
}

let memCache = null
let memMtime = 0

function normalizeDb(data) {
  return {
    users: data.users || [],
    products: data.products || [],
    wantedPosts: data.wantedPosts || [],
    comments: data.comments || [],
    wantedComments: data.wantedComments || [],
    conversations: data.conversations || [],
    messages: data.messages || [],
    revision: data.revision ?? 0,
  }
}

function sleepMs(ms) {
  const end = Date.now() + ms
  while (Date.now() < end) {}
}

export function clearStaleLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) fs.unlinkSync(LOCK_FILE)
  } catch {
    /* ignore */
  }
}

function acquireLock() {
  for (let i = 0; i < 80; i++) {
    try {
      const fd = fs.openSync(LOCK_FILE, 'wx')
      return fd
    } catch (err) {
      if (err.code !== 'EEXIST') throw err
      sleepMs(15)
    }
  }
  throw new Error('数据库繁忙，请稍后重试')
}

function releaseLock(fd) {
  try {
    fs.closeSync(fd)
  } catch {
    /* ignore */
  }
  try {
    if (fs.existsSync(LOCK_FILE)) fs.unlinkSync(LOCK_FILE)
  } catch {
    /* ignore */
  }
}

function loadFromDisk() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = structuredClone(defaultData)
    writeDb(seed)
    return seed
  }
  const mtime = fs.statSync(DATA_FILE).mtimeMs
  if (memCache && memMtime === mtime) {
    return memCache
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8')
    memCache = normalizeDb(JSON.parse(raw))
    memMtime = mtime
    return memCache
  } catch (err) {
    console.error('[db] 读取 data.json 失败:', err.message)
    if (memCache) return memCache
    return structuredClone(defaultData)
  }
}

export function readDb() {
  return structuredClone(loadFromDisk())
}

export function writeDb(data) {
  const payload = { ...data, revision: (data.revision ?? 0) + 1 }
  const tmp = `${DATA_FILE}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf8')
  fs.renameSync(tmp, DATA_FILE)
  memCache = payload
  try {
    memMtime = fs.statSync(DATA_FILE).mtimeMs
  } catch {
    memMtime = Date.now()
  }
}

export function updateDb(mutator) {
  const fd = acquireLock()
  try {
    const data = readDb()
    mutator(data)
    writeDb(data)
    return data
  } finally {
    releaseLock(fd)
  }
}

export function getDbMeta() {
  const db = readDb()
  let mtime = 0
  try {
    mtime = fs.statSync(DATA_FILE).mtimeMs
  } catch {
    /* ignore */
  }
  return {
    revision: db.revision ?? 0,
    productCount: db.products.length,
    onSaleCount: db.products.filter((p) => p.status !== 'sold').length,
    userCount: db.users.length,
    dataFile: DATA_FILE,
    mtime,
  }
}
