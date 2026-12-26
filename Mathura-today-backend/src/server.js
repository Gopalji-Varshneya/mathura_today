require('dotenv').config();

const app = require('./app');
const { pool, query } = require('./config/database');

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await query('SELECT 1');
    console.log('PostgreSQL database connected successfully.');

    const server = app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });

    server.on('error', (error) => {
      console.error(`Server failed to start: ${error.message}`);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error(`PostgreSQL connection failed: ${error.message}`);
    await pool.end();
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
