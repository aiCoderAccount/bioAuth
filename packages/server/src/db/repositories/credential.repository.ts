import { db } from '../schema.js';

export interface Credential {
  readonly id: string;
  readonly userId: string;
  readonly publicKey: Uint8Array;
  readonly counter: number;
  readonly deviceType: string;
  readonly backedUp: boolean;
  readonly transports: string[];
  readonly createdAt: string;
}

interface CredentialRow {
  id: string;
  user_id: string;
  public_key: Buffer;
  counter: number;
  device_type: string;
  backed_up: number;
  transports: string;
  created_at: string;
}

function rowToCredential(row: CredentialRow): Credential {
  return Object.freeze({
    id: row.id,
    userId: row.user_id,
    publicKey: new Uint8Array(row.public_key),
    counter: row.counter,
    deviceType: row.device_type,
    backedUp: row.backed_up === 1,
    transports: JSON.parse(row.transports) as string[],
    createdAt: row.created_at,
  });
}

export interface SaveCredentialInput {
  id: string;
  userId: string;
  publicKey: Uint8Array;
  counter: number;
  deviceType: string;
  backedUp: boolean;
  transports: string[];
}

export function saveCredential(input: SaveCredentialInput): void {
  const stmt = db.prepare(`
    INSERT INTO credentials (id, user_id, public_key, counter, device_type, backed_up, transports)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    input.id,
    input.userId,
    Buffer.from(input.publicKey),
    input.counter,
    input.deviceType,
    input.backedUp ? 1 : 0,
    JSON.stringify(input.transports)
  );
}

export function findCredentialById(id: string): Credential | null {
  const stmt = db.prepare('SELECT * FROM credentials WHERE id = ?');
  const row = stmt.get(id) as CredentialRow | undefined;
  return row ? rowToCredential(row) : null;
}

export function findCredentialsByUserId(userId: string): Credential[] {
  const stmt = db.prepare('SELECT * FROM credentials WHERE user_id = ? ORDER BY created_at ASC');
  const rows = stmt.all(userId) as CredentialRow[];
  return rows.map(rowToCredential);
}

export function updateCredentialCounter(id: string, newCounter: number): void {
  const stmt = db.prepare('UPDATE credentials SET counter = ? WHERE id = ?');
  stmt.run(newCounter, id);
}

export function deleteCredential(id: string): void {
  const stmt = db.prepare('DELETE FROM credentials WHERE id = ?');
  stmt.run(id);
}
