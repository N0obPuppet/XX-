const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/product/list?page=1&page_size=3',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('API返回数据：');
      console.log(JSON.stringify(json, null, 2));
      
      if (json.data && json.data.list) {
        console.log('\n产品图片：');
        json.data.list.forEach(p => {
          console.log(`ID ${p.id}: ${p.name}`);
          console.log(`  图片: ${JSON.stringify(p.images)}`);
        });
      }
    } catch (e) {
      console.log('原始数据:', data);
    }
  });
});

req.on('error', (e) => {
  console.error(`请求失败: ${e.message}`);
});

req.end();
