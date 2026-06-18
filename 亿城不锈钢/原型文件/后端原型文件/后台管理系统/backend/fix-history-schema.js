const { query } = require('./db');

async function fixSchema() {
  try {
    console.log('Fixing user_browse_history schema...');
    
    // 1. 检查是否存在 browse_time，如果存在则重命名为 view_time
    const columns = await query('DESC user_browse_history');
    const hasBrowseTime = columns.some(col => col.Field === 'browse_time');
    const hasViewTime = columns.some(col => col.Field === 'view_time');
    const hasProductName = columns.some(col => col.Field === 'product_name');
    const hasProductImage = columns.some(col => col.Field === 'product_image');

    if (hasBrowseTime && !hasViewTime) {
      console.log('Renaming browse_time to view_time...');
      await query('ALTER TABLE user_browse_history CHANGE browse_time view_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
    } else if (!hasViewTime) {
      console.log('Adding view_time column...');
      await query('ALTER TABLE user_browse_history ADD COLUMN view_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
    }

    if (!hasProductName) {
      console.log('Adding product_name column...');
      await query('ALTER TABLE user_browse_history ADD COLUMN product_name VARCHAR(200) DEFAULT NULL');
    }

    if (!hasProductImage) {
      console.log('Adding product_image column...');
      await query('ALTER TABLE user_browse_history ADD COLUMN product_image VARCHAR(500) DEFAULT NULL');
    }

    console.log('Schema fix completed successfully.');
  } catch (error) {
    console.error('Error fixing schema:', error.message);
  } finally {
    process.exit();
  }
}

fixSchema();
