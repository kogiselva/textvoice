import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import ttsRoutes from './routes/ttsRoutes.js';

const app = express();

// Configure CORS to allow requests from the React frontend
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g., curl, health checks, same-origin)
      if (!origin || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        new AppError(`Origin ${origin} is not allowed by CORS.`, 403, 'CORS_FORBIDDEN')
      );
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies with a safe payload limit
app.use(express.json({ limit: '1mb' }));

// Root endpoint info
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Text-to-Speech Converter API is running.',
    endpoints: {
      health: '/api/health',
      voices: '/api/voices',
      tts: '/api/tts',
    },
  });
});

// Mount API routes
app.use('/api/health', healthRoutes);
app.use('/api', ttsRoutes);

// 404 & centralized error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  app.listen(env.port, () => {
    console.info(`[Server] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
    // Connect optional MongoDB in the background so startup never blocks
    connectDatabase();
  });
}

export default app;
