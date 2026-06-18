const mysql = require('mysql2/promise')

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '050328',
  database: 'yicheng_stainless_steel',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
}

// 创建连接池
const pool = mysql.createPool(dbConfig)

// 测试连接
const testConnection = async () => {
  try {
    const connection = await pool.getConnection()
    console.log('✅ 数据库连接成功')
    connection.release()
    return true
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message)
    return false
  }
}

// 执行查询
const query = async (sql, params) => {
  try {
    const [results] = await pool.query(sql, params)
    return results
  } catch (error) {
    console.error('查询错误:', error)
    throw error
  }
}

module.exports = {
  pool,
  testConnection,
  query
}
