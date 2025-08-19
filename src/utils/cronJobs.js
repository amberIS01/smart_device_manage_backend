const cron = require('node-cron');
const deviceService = require('../services/device.service');

const startCronJobs = () => {
  // Run every hour to deactivate inactive devices
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Running device deactivation job...');
      const result = await deviceService.deactivateInactiveDevices();
      console.log(`Deactivated ${result.modifiedCount} inactive devices`);
    } catch (error) {
      console.error('Error in device deactivation job:', error);
    }
  });

  console.log('Cron jobs started');
};

module.exports = { startCronJobs };