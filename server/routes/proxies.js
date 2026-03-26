import { Router } from 'express';
import crypto from 'crypto';

const OWL_CONFIG = {
  baseUrl: 'https://api.owlproxy.com',
  accessKey: '0yiIq6fqXdWVGLwpyQRPooNzaYY97kJU',
  secretKey: 's72AudmyRzdq6h0j5baIizi8'
};

// 生成 HMAC-SHA256 签名
function generateSignature(method, path, body, timestamp) {
  const host = 'api.owlproxy.com';
  const contentType = 'application/json';
  const contentSha256 = crypto.createHash('sha256').update(body || '').digest('hex');
  const signedHeaders = 'content-type;host;x-content-sha256;x-date';
  const stringToSign = `${method}\n${path}\n${contentSha256}\n${contentType}\n${host}\n${timestamp}`;
  const signature = crypto.createHmac('sha256', OWL_CONFIG.secretKey).update(stringToSign).digest('hex');
  return {
    'Content-Type': contentType,
    'X-Date': timestamp,
    'X-Host': host,
    'X-Content-Sha256': contentSha256,
    'Authorization': `HMAC-SHA256 Credential=${OWL_CONFIG.accessKey}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  };
}

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  // OwlProxy API 同步
  router.get('/sync', async (req, res) => {
    try {
      const method = 'POST';
      const path = '/openApi/vcProxy/queryList';
      const timestamp = formatTimestamp(new Date());
      const body = JSON.stringify({ current: 1, size: 100 });
      
      const headers = generateSignature(method, path, body, timestamp);
      
      const response = await fetch(`${OWL_CONFIG.baseUrl}${path}`, {
        method,
        headers,
        body
      });
      
      const data = await response.json();
      
      if (data.code === 200 && data.data?.records) {
        let synced = 0;
        for (const proxy of data.data.records) {
          try {
            runSql(
              `INSERT OR REPLACE INTO proxies (name, host, port, account, password, provider, expire_date, status, notes) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                proxy.proxyName || proxy.proxyHost,
                proxy.proxyHost,
                proxy.proxyPort,
                proxy.account || '',
                proxy.password || '',
                proxy.shopName || '',
                proxy.expireTime ? new Date(proxy.expireTime * 1000).toISOString().split('T')[0] : null,
                proxy.proxyBuyStatusId === 3 ? 'active' : 'expired',
                ''
              ]
            );
            synced++;
          } catch (e) {
            console.error('同步失败:', proxy.proxyHost, e.message);
          }
        }
        res.json({ synced, total: data.data.records.length });
      } else {
        res.status(400).json({ error: data.msg || 'API请求失败', details: data });
      }
    } catch (e) {
      console.error('同步错误:', e.message);
      res.status(500).json({ error: e.message });
    }
  });

  // 获取所有代理
  router.get('/', (req, res) => {
    const proxies = queryAll('SELECT * FROM proxies ORDER BY expire_date ASC');
    res.json(proxies);
  });

  // 创建代理
  router.post('/', (req, res) => {
    const { name, host, port, account, password, provider, expire_date, status, notes } = req.body;
    const result = runSql(
      'INSERT INTO proxies (name, host, port, account, password, provider, expire_date, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, host, port, account, password, provider, expire_date, status || 'active', notes]
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  // 批量导入代理
  router.post('/batch', (req, res) => {
    const { proxies } = req.body;
    let inserted = 0;
    for (const item of proxies) {
      try {
        runSql(
          'INSERT INTO proxies (name, host, port, account, password, provider, expire_date, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [item.name, item.host, item.port, item.account, item.password, item.provider, item.expire_date, item.status || 'active', item.notes]
        );
        inserted++;
      } catch (e) {
        console.error('插入失败:', item.name, e.message);
      }
    }
    res.status(201).json({ inserted, total: proxies.length });
  });

  // 更新代理
  router.put('/:id', (req, res) => {
    const { name, host, port, account, password, provider, expire_date, status, notes } = req.body;
    runSql(
      'UPDATE proxies SET name=?, host=?, port=?, account=?, password=?, provider=?, expire_date=?, status=?, notes=? WHERE id=?',
      [name, host, port, account, password, provider, expire_date, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  // 删除代理
  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM proxies WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  // 即将到期
  router.get('/expiring', (req, res) => {
    const days = req.query.days || 7;
    const proxies = queryAll(`
      SELECT * FROM proxies 
      WHERE expire_date BETWEEN DATE('now') AND DATE('now', '+' || ? || ' days')
      AND status = 'active'
      ORDER BY expire_date ASC
    `, [days]);
    res.json(proxies);
  });

  return router;
};

function formatTimestamp(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}
