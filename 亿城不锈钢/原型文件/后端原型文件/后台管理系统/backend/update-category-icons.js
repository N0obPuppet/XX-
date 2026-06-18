const mysql = require('mysql2/promise');

async function update() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '050328',
    database: 'yicheng_stainless_steel'
  });

  // 为一级分类设置图标
  const categoryIcons = [
    { id: 1, icon: '/images/特种不锈钢材料供应.png' },      // 板材
    { id: 2, icon: '/images/特种不锈钢材料供应 (1).png' },  // 卷材
    { id: 3, icon: '/images/特种不锈钢材料供应 (2).png' },  // 管材
    { id: 28, icon: '/images/特种不锈钢材料供应 (3).png' }, // 棒材
    { id: 29, icon: '/images/特种不锈钢材料供应 (4).png' }, // 型材
    { id: 6, icon: '/images/特种不锈钢材料供应 (5).png' },  // 高温合金
    { id: 7, icon: '/images/特种不锈钢材料供应 (6).png' },  // 不锈钢丸
    { id: 8, icon: '/images/特种不锈钢材料供应 (7).png' }   // 镍网
  ];

  for (const item of categoryIcons) {
    await conn.execute(
      'UPDATE product_category SET icon = ? WHERE id = ?',
      [item.icon, item.id]
    );
    console.log(`已更新分类 ID ${item.id}: ${item.icon}`);
  }

  console.log('所有分类图标更新完成！');
  await conn.end();
}

update().catch(err => console.error(err));
