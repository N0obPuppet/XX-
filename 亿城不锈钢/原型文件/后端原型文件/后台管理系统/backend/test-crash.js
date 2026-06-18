const axios = require('axios');

async function test() {
  try {
    console.log('Logging in...');
    const loginRes = await axios.post('http://localhost:3000/api/admin/login', {
      username: 'admin',
      password: '123456'
    });
    const token = loginRes.data.data.token;
    console.log('Token:', token);

    const headers = { Authorization: `Bearer ${token}` };

    console.log('Sending requests concurrently...');
    await Promise.all([
      axios.get('http://localhost:3000/api/admin/product/list?page=1&page_size=1', { headers }),
      axios.get('http://localhost:3000/api/admin/stock/list?page=1&page_size=1', { headers }),
      axios.get('http://localhost:3000/api/admin/inquiry/list?page=1&page_size=1', { headers }),
      axios.get('http://localhost:3000/api/admin/process/list?page=1&page_size=1', { headers })
    ]);

    console.log('All tests passed');
  } catch (err) {
    console.error('Error:', err);
  }
}

test();
