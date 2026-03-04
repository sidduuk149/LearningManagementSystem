const knex = require('knex');
const env = require('./env');

const db = knex({
  client: 'mysql2',
  connection: {
    host: env.DB.HOST,
    port: env.DB.PORT,
    user: env.DB.USER,
    password: env.DB.PASSWORD,
    database: env.DB.NAME,
    ssl: env.DB.SSL ? { rejectUnauthorized: false } : false
  },
  migrations: {
    directory: './src/migrations'
  }
});

module.exports = db;
