import { Router } from 'express';

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  router.get('/', (req, res) => {
    const vps = queryAll('SELECT * FROM vps ORDER BY id DESC');
    res.json(vps);
  });

  router.post('/', (req, res) => {
    const { name, ip, port, account, password, provider, config, traffic_reset_day, vmess_link, expire_date, status, notes } = req.body;
    const result = runSql(
      `INSERT INTO vps (name, ip, port, account, password, provider, config, traffic_reset_day, vmess_link, expire_date, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, ip, port, account, password, provider, config, traffic_reset_day, vmess_link, expire_date, status || 'active', notes]
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  router.put('/:id', (req, res) => {
    const { name, ip, port, account, password, provider, config, traffic_reset_day, vmess_link, expire_date, status, notes } = req.body;
    runSql(
      `UPDATE vps SET name=?, ip=?, port=?, account=?, password=?, provider=?, config=?, traffic_reset_day=?, vmess_link=?, expire_date=?, status=?, notes=? WHERE id=?`,
      [name, ip, port, account, password, provider, config, traffic_reset_day, vmess_link, expire_date, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM vps WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  // 即将到期的VPS
  router.get('/expiring', (req, res) => {
    const days = req.query.days || 7;
    const vps = queryAll(`
      SELECT * FROM vps 
      WHERE expire_date BETWEEN DATE('now') AND DATE('now', '+' || ? || ' days')
      AND status = 'active'
      ORDER BY expire_date ASC
    `, [days]);
    res.json(vps);
  });

  return router;
};
