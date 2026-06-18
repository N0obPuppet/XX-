const http = require('http');

const options = {
  hostname: '172.17.113.214',
  port: 3000,
  path: '/api/product/detail?id=1',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('状态码:', res.statusCode);
    try {
      const json = JSON.parse(data);
      console.log('API返回数据:');
      console.log(JSON.stringify(json, null, 2));
    } catch (e) {
      console.log('原始数据:', data);
    }
  });
});

req.on('error', (e) => {
  console.error(`请求失败: ${e.message}`);
});

req.end();
