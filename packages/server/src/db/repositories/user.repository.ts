import { randomUUID } from 'node:crypto';
import { db } from '../schema.js';

export interface User {
  readonly id: string;
  readonly username: string;
  readonly createdAt: string;
}

interface UserRow {
  id: string;
  username: string;
  created_at: string;
}

function rowToUser(row: UserRow): User {
  return Object.freeze({
    id: row.id,
    username: row.username,
    createdAt: row.created_at,
  });
}

export function createUser(username: string): User {
  const id = randomUUID();
  const stmt = db.prepare(
    'INSERT INTO users (id, username) VALUES (?, ?)'
  );
  stmt.run(id, username);
  return Object.freeze({ id, username, createdAt: new Date().toISOString() });
}

export function findUserById(id: string): User | null {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  const row = stmt.get(id) as UserRow | undefined;
  return row ? rowToUser(row) : null;
}

export function findUserByUsername(username: string): User | null {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  const row = stmt.get(username) as UserRow | undefined;
  return row ? rowToUser(row) : null;
}
