import { Router } from 'express';

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  // 获取所有手机
  router.get('/', (req, res) => {
    const phones = queryAll('SELECT * FROM phones ORDER BY id DESC');
    res.json(phones);
  });

  // 创建手机
  router.post('/', (req, res) => {
    const { phone_id, model, mac_address, status, notes } = req.body;
    const result = runSql(
      'INSERT INTO phones (phone_id, model, mac_address, status, notes) VALUES (?, ?, ?, ?, ?)',
      [phone_id, model, mac_address, status || 'active', notes]
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  // 批量导入
  router.post('/batch', (req, res) => {
    const { phones } = req.body;
    let inserted = 0;
    for (const item of phones) {
      try {
        runSql(
          'INSERT INTO phones (phone_id, model, mac_address, status, notes) VALUES (?, ?, ?, ?, ?)',
          [item.phone_id, item.model, item.mac_address, item.status || 'active', item.notes || '']
        );
        inserted++;
      } catch (e) {
        console.error('插入失败:', item.phone_id, e.message);
      }
    }
    res.status(201).json({ inserted, total: phones.length });
  });

  // 更新手机
  router.put('/:id', (req, res) => {
    const { phone_id, model, mac_address, status, notes } = req.body;
    runSql(
      'UPDATE phones SET phone_id=?, model=?, mac_address=?, status=?, notes=? WHERE id=?',
      [phone_id, model, mac_address, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  // 删除手机
  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM phones WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  return router;
};
