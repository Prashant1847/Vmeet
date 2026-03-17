const fs = require('fs').promises;
const path = require('path');

const errorLogPath = path.join(__dirname, '../logs/error.log');

const logsDir = path.join(__dirname, '../logs');
const fsSync = require('fs');

if (!fsSync.existsSync(logsDir)) {
  fsSync.mkdirSync(logsDir, { recursive: true });
}

/*
Not Found Handler
*/
const notFound = async (req, res, next) => {

  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);

  const timestamp = new Date().toISOString();

  const logMessage =
  `[${timestamp}] 404 Not Found - ${req.method} ${req.originalUrl} - IP: ${req.ip}\n`;

  try {
    await fs.appendFile(errorLogPath, logMessage);
  }
  catch (err) {
    console.error('Error writing to error log:', err);
  }

  next(error);
  
};

/*
Global Error Handler
*/
const errorHandler = async (err, req, res, next) => {

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  const timestamp = new Date().toISOString();

  const logMessage =
  `[${timestamp}] ${statusCode} Error - ${req.method} ${req.originalUrl}\nMessage: ${err.message}\n\n`;

  try {
    await fs.appendFile(errorLogPath, logMessage);
  }
  catch (error) {
    console.error('Error writing to error log:', error);
  }

  res.status(statusCode).json({
    success: false,
    message: err.message,
    stack: err.stack
  });

};

module.exports = {
  notFound,
  errorHandler
};