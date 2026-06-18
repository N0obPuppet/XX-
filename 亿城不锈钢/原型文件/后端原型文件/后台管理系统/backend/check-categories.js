const mysql = require('mysql2/promise');

async function check() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });

  const [rows] = await conn.execute('SELECT id, name, icon, parent_id FROM product_category WHERE status = 1 ORDER BY parent_id, sort_order');
  console.log('分类数据：');
  rows.forEach(row => {
    console.log(`ID: ${row.id}, 名称: ${row.name}, parent_id: ${row.parent_id}, icon: ${row.icon || '(空)'}`);
  });

  await conn.end();
}

check().catch(err => console.error(err));
