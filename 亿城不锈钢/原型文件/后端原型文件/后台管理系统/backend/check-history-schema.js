const { query } = require('./db');

async function checkSchema() {
  try {
    const columns = await query('DESC user_browse_history');
    console.log('Table structure of user_browse_history:');
    console.table(columns);
    
    const hasViewTime = columns.some(col => col.Field === 'view_time');
    if (!hasViewTime) {
      console.log('Column "view_time" is MISSING!');
    } else {
      console.log('Column "view_time" exists.');
    }
  } catch (error) {
    console.error('Error checking schema:', error.message);
  } finally {
    process.exit();
  }
}

checkSchema();
