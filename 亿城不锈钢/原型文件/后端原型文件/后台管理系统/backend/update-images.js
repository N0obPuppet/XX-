const mysql = require('mysql2/promise');

async function update() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });
  
  const updates = [
    { id: 1, images: ["/images/特种不锈钢材料供应 (1).png", "/images/特种不锈钢材料供应 (2).png", "/images/特种不锈钢材料供应 (3).png"] },
    { id: 2, images: ["/images/特种不锈钢材料供应 (4).png", "/images/特种不锈钢材料供应 (5).png", "/images/特种不锈钢材料供应 (6).png"] },
    { id: 3, images: ["/images/特种不锈钢材料供应 (7).png", "/images/特种不锈钢材料供应 (8).png", "/images/特种不锈钢材料供应 (9).png"] },
    { id: 4, images: ["/images/特种不锈钢材料供应.png", "/images/banner1.png", "/images/banner2.png"] },
    { id: 5, images: ["/images/特种不锈钢材料供应 (1).png", "/images/特种不锈钢材料供应 (3).png"] },
    { id: 6, images: ["/images/特种不锈钢材料供应 (4).png", "/images/特种不锈钢材料供应 (6).png"] },
    { id: 7, images: ["/images/特种不锈钢材料供应 (7).png", "/images/特种不锈钢材料供应 (9).png"] },
    { id: 8, images: ["/images/特种不锈钢材料供应.png", "/images/banner3.png"] }
  ];
  
  for (const item of updates) {
    const imagesJson = JSON.stringify(item.images);
    await conn.execute('UPDATE product_info SET images = ? WHERE id = ?', [imagesJson, item.id]);
    console.log(`ID ${item.id}: 已更新图片`);
  }
  
  console.log('所有产品图片更新完成！');
  await conn.end();
}

update().catch(err => console.error(err));
