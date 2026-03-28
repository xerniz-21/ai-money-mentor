import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

import authRoutes from './routes/authRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import fireRoutes from './routes/fireRoutes.js';
import taxRoutes from './routes/taxRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import lifeEventRoutes from './routes/lifeEventRoutes.js';
import couplesRoutes from './routes/couplesRoutes.js';

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors()); // Allow all origins for local development
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('dev'));

// Static folder for uploads
const _dirname = path.resolve();
app.use('/uploads', express.static(path.join(_dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/score', scoreRoutes);
app.use('/api/fire', fireRoutes);
app.use('/api/tax', taxRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/life-event', lifeEventRoutes);
app.use('/api/couples', couplesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Database Connection & Server Start
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected');
    app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
  })
  .catch(err => {
    console.error('Database connection error:', err);
    process.exit(1);
  });
