import { Router } from 'express';

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  // 获取所有账号
  router.get('/', (req, res) => {
    const accounts = queryAll('SELECT * FROM accounts ORDER BY id DESC');
    res.json(accounts);
  });

  // 获取单个账号
  router.get('/:id', (req, res) => {
    const account = queryOne('SELECT * FROM accounts WHERE id = ?', [req.params.id]);
    if (!account) return res.status(404).json({ error: 'Not found' });
    res.json(account);
  });

  // 创建账号
  router.post('/', (req, res) => {
    const { seq_no, mobile, sms_url, expire, username, new_password, store_country,
            follower_count, following_count, video_count, heart_count,
            user_create_time, mail, mobiles, has_password, status, notes } = req.body;
    const result = runSql(
      `INSERT INTO accounts (seq_no, mobile, sms_url, expire, username, new_password, store_country,
        follower_count, following_count, video_count, heart_count,
        user_create_time, mail, mobiles, has_password, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [seq_no, mobile, sms_url, expire, username, new_password, store_country,
       follower_count, following_count, video_count, heart_count,
       user_create_time, mail, mobiles, has_password, status || 'active', notes]
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  // 批量导入账号
  router.post('/batch', (req, res) => {
    const { accounts } = req.body;
    let inserted = 0;
    for (const item of accounts) {
      try {
        runSql(
          `INSERT INTO accounts (seq_no, mobile, sms_url, expire, username, new_password, store_country,
            follower_count, following_count, video_count, heart_count,
            user_create_time, mail, mobiles, has_password, status, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [item.seq_no, item.mobile, item.sms_url, item.expire, item.username, item.new_password,
           item.store_country, item.follower_count, item.following_count, item.video_count,
           item.heart_count, item.user_create_time, item.mail, item.mobiles,
           item.has_password, item.status || 'active', item.notes || '']
        );
        inserted++;
      } catch (e) {
        console.error('插入失败:', item.username, e.message);
      }
    }
    res.status(201).json({ inserted, total: accounts.length });
  });

  // 更新账号
  router.put('/:id', (req, res) => {
    const { seq_no, mobile, sms_url, expire, username, new_password, store_country,
            follower_count, following_count, video_count, heart_count,
            user_create_time, mail, mobiles, has_password, status, notes } = req.body;
    runSql(
      `UPDATE accounts SET seq_no=?, mobile=?, sms_url=?, expire=?, username=?, new_password=?,
        store_country=?, follower_count=?, following_count=?, video_count=?, heart_count=?,
        user_create_time=?, mail=?, mobiles=?, has_password=?, status=?, notes=? WHERE id=?`,
      [seq_no, mobile, sms_url, expire, username, new_password, store_country,
       follower_count, following_count, video_count, heart_count,
       user_create_time, mail, mobiles, has_password, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  // 删除账号
  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM accounts WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  return router;
};
