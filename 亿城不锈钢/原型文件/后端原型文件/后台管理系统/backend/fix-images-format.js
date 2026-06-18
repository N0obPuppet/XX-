const mysql = require('mysql2/promise');

async function fix() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });
  
  // 获取所有产品
  const [rows] = await conn.execute('SELECT id, name, images FROM product_info');
  
  console.log(`找到 ${rows.length} 个产品，开始修复图片格式...`);
  
  for (const row of rows) {
    if (!row.images) continue;
    
    const imagesStr = String(row.images);
    let imagesArray = [];
    
    // 检查是否已经是JSON格式
    if (imagesStr.startsWith('[')) {
      try {
        imagesArray = JSON.parse(imagesStr);
        console.log(`ID ${row.id}: 已经是JSON格式，跳过`);
        continue;
      } catch (e) {
        // 不是有效的JSON，继续处理
      }
    }
    
    // 处理逗号分隔的格式
    if (imagesStr.includes(',')) {
      imagesArray = imagesStr.split(',').map(img => img.trim());
    } else {
      imagesArray = [imagesStr.trim()];
    }
    
    // 更新为JSON格式
    const newImages = JSON.stringify(imagesArray);
    await conn.execute('UPDATE product_info SET images = ? WHERE id = ?', [newImages, row.id]);
    console.log(`ID ${row.id}: ${row.name} - 已修复`);
  }
  
  console.log('修复完成！');
  await conn.end();
}

fix().catch(err => console.error(err));
