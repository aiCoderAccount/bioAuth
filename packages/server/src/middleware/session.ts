import session from 'express-session';
import connectSqlite3 from 'connect-sqlite3';
import path from 'node:path';
import { config } from '../config.js';

const SQLiteStore = connectSqlite3(session);

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    currentChallenge?: string;
  }
}

export const sessionMiddleware = session({
  store: new SQLiteStore({
    db: 'sessions.sqlite',
    dir: path.dirname(config.dbPath),
  }) as session.Store,
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: config.nodeEnv !== 'development' ? true : false,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
});
