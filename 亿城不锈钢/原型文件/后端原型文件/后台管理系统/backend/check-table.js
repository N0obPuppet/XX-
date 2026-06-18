const mysql = require('mysql2/promise');

async function check() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });
  
  // 查看表结构
  const [rows] = await conn.execute('DESCRIBE product_info');
  console.log('表结构：');
  rows.forEach(row => {
    console.log(`${row.Field}: ${row.Type}`);
  });
  
  await conn.end();
}

check().catch(err => console.error(err));
