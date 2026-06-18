const http = require('http');

const API_BASE = '172.17.113.214';
const API_PORT = 3000;

const testEndpoints = [
  { name: '产品列表', path: '/api/product/list?page=1&page_size=3' },
  { name: '产品详情', path: '/api/product/detail?id=1' },
  { name: '产品分类', path: '/api/product/category' },
  { name: '现货列表', path: '/api/stock/list?page=1&page_size=3' },
  { name: '轮播图', path: '/api/banner/list' }
];

function testEndpoint(endpoint) {
  return new Promise((resolve) => {
    const options = {
      hostname: API_BASE,
      port: API_PORT,
      path: endpoint.path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.code === 200) {
            console.log(`✅ ${endpoint.name}: 正常`);
            resolve(true);
          } else {
            console.log(`❌ ${endpoint.name}: ${json.message}`);
            resolve(false);
          }
        } catch (e) {
          console.log(`❌ ${endpoint.name}: 返回数据格式错误`);
          resolve(false);
        }
      });
    });

    req.on('error', (e) => {
      console.log(`❌ ${endpoint.name}: ${e.message}`);
      resolve(false);
    });

    req.end();
  });
}

async function testAll() {
  console.log('正在测试所有API接口...\n');
  let successCount = 0;
  
  for (const endpoint of testEndpoints) {
    const success = await testEndpoint(endpoint);
    if (success) successCount++;
  }
  
  console.log(`\n测试结果: ${successCount}/${testEndpoints.length} 个接口正常`);
}

testAll();
