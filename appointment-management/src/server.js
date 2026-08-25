'use strict';

require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('Database connection established.');

    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Appointment Management API listening on port ${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Unable to start the server:', err);
    process.exit(1);
  }
}

start();
