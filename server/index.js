import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 数据库文件路径
const dbPath = join(__dirname, '../data/tiktok.db');

// 初始化数据库
let db;
const SQL = await initSqlJs();

// 加载或创建数据库
if (fs.existsSync(dbPath)) {
  const fileBuffer = fs.readFileSync(dbPath);
  db = new SQL.Database(fileBuffer);
} else {
  db = new SQL.Database();
}

// 密码哈希函数
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const verifyPassword = (password, hash) => {
  return hashPassword(password) === hash;
};

// 保存数据库到文件
const saveDb = () => {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
};

// 建表
db.run(`
  CREATE TABLE IF NOT EXISTS admin_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    password_hash TEXT,
    is_initialized INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seq_no TEXT,
    mobile TEXT,
    sms_url TEXT,
    expire TEXT,
    username TEXT NOT NULL,
    new_password TEXT,
    store_country TEXT,
    follower_count INTEGER DEFAULT 0,
    following_count INTEGER DEFAULT 0,
    video_count INTEGER DEFAULT 0,
    heart_count INTEGER DEFAULT 0,
    user_create_time TEXT,
    mail TEXT,
    mobiles TEXT,
    has_password TEXT,
    status TEXT DEFAULT 'active',
    notes TEXT
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS proxies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    host TEXT,
    port INTEGER,
    account TEXT,
    password TEXT,
    provider TEXT,
    expire_date DATE,
    status TEXT DEFAULT 'active',
    notes TEXT
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS vps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ip TEXT,
    port INTEGER,
    account TEXT,
    password TEXT,
    provider TEXT,
    config TEXT,
    traffic_reset_day INTEGER,
    vmess_link TEXT,
    expire_date DATE,
    status TEXT DEFAULT 'active',
    notes TEXT
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS daily_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_date DATE NOT NULL,
    task_type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT
  )
`);

// 兼容旧表结构：如果存在 account_id 列则删除
try {
  db.run(`ALTER TABLE daily_tasks DROP COLUMN account_id`);
} catch (e) {
  // 列不存在，忽略
}

// 手机管理表
db.run(`
  CREATE TABLE IF NOT EXISTS phones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_id TEXT,
    model TEXT,
    mac_address TEXT,
    status TEXT DEFAULT 'active',
    notes TEXT
  )
`);

// 上架管理表（设备上架）
db.run(`
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_id TEXT NOT NULL,
    ms_code TEXT,
    location TEXT,
    account TEXT,
    proxy_node TEXT,
    status TEXT DEFAULT 'active',
    notes TEXT
  )
`);

saveDb();

// 辅助函数
const queryAll = (sql, params = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
};

const queryOne = (sql, params = []) => {
  const results = queryAll(sql, params);
  return results[0] || null;
};

const runSql = (sql, params = []) => {
  db.run(sql, params);
  saveDb();
  return { lastInsertRowid: db.exec("SELECT last_insert_rowid() as id")[0]?.values[0]?.[0] };
};

// 路由
import accountsRouter from './routes/accounts.js';
import proxiesRouter from './routes/proxies.js';
import vpsRouter from './routes/vps.js';
import tasksRouter from './routes/tasks.js';
import phonesRouter from './routes/phones.js';
import listingsRouter from './routes/listings.js';

app.use('/api/accounts', accountsRouter({ queryAll, queryOne, runSql }));
app.use('/api/proxies', proxiesRouter({ queryAll, queryOne, runSql }));
app.use('/api/vps', vpsRouter({ queryAll, queryOne, runSql }));
app.use('/api/tasks', tasksRouter({ queryAll, queryOne, runSql }));
app.use('/api/phones', phonesRouter({ queryAll, queryOne, runSql }));
app.use('/api/listings', listingsRouter({ queryAll, queryOne, runSql }));

// 认证路由
// 检查是否已初始化
app.get('/api/auth/status', (req, res) => {
  const config = queryOne('SELECT * FROM admin_config LIMIT 1');
  res.json({
    initialized: config && config.is_initialized === 1,
    requiresPassword: !config || config.is_initialized === 0
  });
});

// 初始化密码（第一次设置）
app.post('/api/auth/init', (req, res) => {
  const { password } = req.body;
  
  if (!password || password.length < 6) {
    return res.status(400).json({ error: '密码长度至少 6 位' });
  }
  
  const config = queryOne('SELECT * FROM admin_config LIMIT 1');
  
  if (config && config.is_initialized === 1) {
    return res.status(400).json({ error: '系统已初始化，无法重新设置密码' });
  }
  
  const passwordHash = hashPassword(password);
  
  if (config) {
    db.run('UPDATE admin_config SET password_hash = ?, is_initialized = 1 WHERE id = 1', [passwordHash]);
  } else {
    db.run('INSERT INTO admin_config (password_hash, is_initialized) VALUES (?, 1)', [passwordHash]);
  }
  
  saveDb();
  res.json({ success: true, message: '密码已设置' });
});

// 验证密码
app.post('/api/auth/verify', (req, res) => {
  const { password } = req.body;
  
  if (!password) {
    return res.status(400).json({ error: '密码不能为空' });
  }
  
  const config = queryOne('SELECT * FROM admin_config LIMIT 1');
  
  if (!config || !config.is_initialized) {
    return res.status(400).json({ error: '系统未初始化' });
  }
  
  if (verifyPassword(password, config.password_hash)) {
    // 返回一个简单的 token（实际应用中应使用 JWT）
    res.json({ 
      success: true, 
      token: crypto.randomBytes(32).toString('hex'),
      message: '密码验证成功'
    });
  } else {
    res.status(401).json({ error: '密码错误' });
  }
});

// 仪表盘汇总
app.get('/api/dashboard', (req, res) => {
  const accountCount = queryOne('SELECT COUNT(*) as count FROM accounts');
  const proxyCount = queryOne('SELECT COUNT(*) as count FROM proxies WHERE status = ?', ['active']);
  const vpsCount = queryOne('SELECT COUNT(*) as count FROM vps WHERE status = ?', ['active']);
  const phoneCount = queryOne('SELECT COUNT(*) as count FROM phones WHERE status = ?', ['active']);
  const listingCount = queryOne('SELECT COUNT(*) as count FROM listings WHERE status = ?', ['active']);
  const todayTasks = queryAll(`
    SELECT 
      task_type,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as completed
    FROM daily_tasks 
    WHERE task_date = DATE('now')
    GROUP BY task_type
  `);

  res.json({
    accounts: accountCount.count,
    proxies: proxyCount.count,
    vps: vpsCount.count,
    phones: phoneCount.count,
    listings: listingCount.count,
    todayTasks
  });
});

// 静态文件服务
app.use(express.static(join(__dirname, '../client/dist')));

// 所有路由都返回 index.html（SPA 支持）
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
