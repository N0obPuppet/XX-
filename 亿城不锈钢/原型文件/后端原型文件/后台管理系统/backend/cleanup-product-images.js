const mysql = require('mysql2/promise');

async function cleanup() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });
  
  console.log('开始清理产品图片数据...');
  
  // 获取所有产品
  const [products] = await conn.execute('SELECT id, name, images FROM product_info');
  
  let totalFixed = 0;
  
  for (const product of products) {
    if (!product.images) continue;
    
    try {
      let images = [];
      if (typeof product.images === 'string') {
        images = JSON.parse(product.images);
      } else {
        images = product.images;
      }
      
      if (!Array.isArray(images)) continue;
      
      // 过滤空字符串、null、undefined 以及 blob: 预览路径
      const cleanedImages = images.filter(img => img && typeof img === 'string' && img.trim() !== '' && !img.startsWith('blob:'));
      
      // 如果长度发生变化，说明需要更新
      if (cleanedImages.length !== images.length) {
        await conn.execute(
          'UPDATE product_info SET images = ? WHERE id = ?',
          [JSON.stringify(cleanedImages), product.id]
        );
        console.log(`产品 [${product.name}] (ID: ${product.id}): 图片数量从 ${images.length} 修正为 ${cleanedImages.length}`);
        totalFixed++;
      }
    } catch (e) {
      console.error(`处理产品 ID ${product.id} 时出错:`, e.message);
    }
  }
  
  console.log(`清理完成！共修复 ${totalFixed} 个产品。`);
  await conn.end();
}

cleanup().catch(err => {
  console.error('执行失败:', err);
  process.exit(1);
});
