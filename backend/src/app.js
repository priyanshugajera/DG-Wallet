import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import userRoutes from './routes/userRoutes.js';
import assistantRoutes from './routes/assistantRoutes.js';
import { protectWriteRequests } from './middleware/csrf.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const frontendDist = path.resolve(
  __dirname,
  '../../frontend/dist'
);

// Render runs this service behind one reverse proxy. Trust that hop so
// Express and express-rate-limit can determine the originating client IP.
app.set('trust proxy', 1);

const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'Idempotency-Key']
}));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use(protectWriteRequests);
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' }
});
const transferLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

app.get('/api/health', (_req, res) => res.json({
  success: true,
  service: 'DG Wallet API',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  timestamp: new Date().toISOString()
}));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/wallet/transfer', transferLimiter);
app.use('/api/wallet/top-up', transferLimiter);
app.use('/api/wallet', walletRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assistant', assistantRoutes);

// Serve React frontend from the same Render service
app.use(express.static(frontendDist));

// React Router fallback
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) {
    return next();
  }

  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.use(notFound);
app.use(errorHandler);

export default app;
