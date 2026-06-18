const mysql = require('mysql2/promise');

async function check() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });
  
  const [rows] = await conn.execute('SELECT id, name, images FROM product_info LIMIT 5');
  console.log('产品图片数据：');
  rows.forEach(row => {
    console.log(`ID: ${row.id}, 名称: ${row.name}`);
    try {
      const images = JSON.parse(row.images);
      console.log(`图片: ${JSON.stringify(images)}`);
    } catch (e) {
      console.log(`图片: ${row.images} (非JSON格式)`);
    }
    console.log('---');
  });
  
  await conn.end();
}

check().catch(err => console.error(err));
