import { Router } from 'express';

export default ({ queryAll, queryOne, runSql }) => {
  const router = Router();

  // 获取任务（支持日期筛选）
  router.get('/', (req, res) => {
    const { date } = req.query;
    let sql = 'SELECT * FROM daily_tasks WHERE 1=1';
    const params = [];
    
    if (date) {
      sql += ' AND task_date = ?';
      params.push(date);
    }
    
    sql += ' ORDER BY task_date DESC, task_type';
    const tasks = queryAll(sql, params);
    res.json(tasks);
  });

  // 创建任务
  router.post('/', (req, res) => {
    const { task_date, task_type, status, notes } = req.body;
    const result = runSql(
      'INSERT INTO daily_tasks (task_date, task_type, status, notes) VALUES (?, ?, ?, ?)',
      [task_date, task_type, status || 'pending', notes || '']
    );
    res.status(201).json({ id: result.lastInsertRowid, ...req.body });
  });

  // 生成今日任务（养号 + 发视频）
  router.post('/generate-today', (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    
    // 检查今日是否已有任务
    const existing = queryAll('SELECT * FROM daily_tasks WHERE task_date = ?', [today]);
    if (existing.length > 0) {
      return res.json({ created: 0, date: today, message: '今日任务已存在' });
    }
    
    // 创建两个任务
    runSql('INSERT INTO daily_tasks (task_date, task_type, status) VALUES (?, ?, ?)', [today, '养号', 'pending']);
    runSql('INSERT INTO daily_tasks (task_date, task_type, status) VALUES (?, ?, ?)', [today, '发视频', 'pending']);
    
    res.json({ created: 2, date: today });
  });

  // 更新任务
  router.put('/:id', (req, res) => {
    const { task_type, status, notes } = req.body;
    runSql(
      'UPDATE daily_tasks SET task_type=?, status=?, notes=? WHERE id=?',
      [task_type, status, notes, req.params.id]
    );
    res.json({ id: req.params.id, ...req.body });
  });

  // 快速标记完成
  router.patch('/:id/complete', (req, res) => {
    runSql('UPDATE daily_tasks SET status = ? WHERE id = ?', ['done', req.params.id]);
    res.json({ id: req.params.id, status: 'done' });
  });

  // 删除任务
  router.delete('/:id', (req, res) => {
    runSql('DELETE FROM daily_tasks WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  });

  return router;
};
