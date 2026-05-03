import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import apiRouter from "./router.js";

import connectDB from './config/db.js';
import webhookRoutes from './routes/webhookRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { kStatusCodes } from './utils/constants.js';

const app = express();

connectDB();

const allowedOrigins = process.env.NODE_ENV === 'development'
  ? ['http://localhost:5173']
  : [process.env.CLIENT_URL];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(apiRouter);

app.use((req, res) => {
  res.status(kStatusCodes.NOT_FOUND).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server running in ${process.env.NODE_ENV} mode on ${url}`);
});