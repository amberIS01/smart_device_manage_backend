require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const { startCronJobs } = require('./src/utils/cronJobs');

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Start background jobs
startCronJobs();

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  server.close(() => process.exit(1));
});