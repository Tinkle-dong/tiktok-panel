import { Router } from 'express';

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  // 获取所有上架记录
  router.get('/', (req, res) => {
    const listings = queryAll('SELECT * FROM listings ORDER BY id DESC');
    res.json(listings);
  });

  // 创建上架记录
  router.post('/', (req, res) => {
    const { phone_id, ms_code, location, account, proxy_node, status, notes } = req.body;
    const result = runSql(
      'INSERT INTO listings (phone_id, ms_code, location, account, proxy_node, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [phone_id, ms_code, location, account, proxy_node, status || 'active', notes]
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  // 批量导入
  router.post('/batch', (req, res) => {
    const { listings } = req.body;
    let inserted = 0;
    for (const item of listings) {
      try {
        runSql(
          'INSERT INTO listings (phone_id, ms_code, location, account, proxy_node, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [item.phone_id, item.ms_code, item.location, item.account, item.proxy_node, item.status || 'active', item.notes || '']
        );
        inserted++;
      } catch (e) {
        console.error('插入失败:', item.phone_id, e.message);
      }
    }
    res.status(201).json({ inserted, total: listings.length });
  });

  // 更新上架记录
  router.put('/:id', (req, res) => {
    const { phone_id, ms_code, location, account, proxy_node, status, notes } = req.body;
    runSql(
      'UPDATE listings SET phone_id=?, ms_code=?, location=?, account=?, proxy_node=?, status=?, notes=? WHERE id=?',
      [phone_id, ms_code, location, account, proxy_node, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  // 删除上架记录
  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM listings WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  return router;
};
