import express from 'express';
const cors = require('cors');

const connectDB = require('./config/database');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Import routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');

// Initialize Express
const app = express();

// Connect database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Express MongoDB CRUD API'
  });
});

// API routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);



// Start server
const PORT = 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});