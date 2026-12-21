import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { getSessionCookieName } from './config/env.js';
import pool from './db/pool.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const PgSession = connectPgSimple(session);

export function createApp({ sessionStore } = {}) {
  const app = express();

  const isProduction = process.env.NODE_ENV === 'production';
  const sessionSecret = process.env.SESSION_SECRET || 'dev-only-session-secret';
  const cookieName = getSessionCookieName();

  if (isProduction && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be set in production.');
  }

  app.use(express.json());

  app.use(
    session({
      name: cookieName,
      store:
        sessionStore ??
        new PgSession({
          pool,
          tableName: 'user_sessions',
        }),
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      },
    })
  );

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/projects', projectRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
