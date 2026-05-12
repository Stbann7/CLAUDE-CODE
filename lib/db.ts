import fs from 'fs';
import path from 'path';

export interface Message {
  id: number;
  name: string;
  message: string;
  created_at: string;
}

function hasPostgres() {
  return !!(process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL);
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'messages.json');

function readFile(): Message[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeFile(messages: Message[]): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2));
}

let tableReady = false;

async function ensureTable() {
  if (tableReady) return;
  const { sql } = await import('@vercel/postgres');
  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  tableReady = true;
}

export async function getMessages(): Promise<Message[]> {
  if (hasPostgres()) {
    try {
      await ensureTable();
      const { sql } = await import('@vercel/postgres');
      const { rows } = await sql<Message>`
        SELECT id, name, message,
          to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
        FROM messages ORDER BY created_at ASC
      `;
      return rows;
    } catch (err) {
      console.error('Postgres error, using file fallback:', err);
    }
  }
  return readFile();
}

export async function addMessage(name: string, message: string): Promise<Message> {
  if (hasPostgres()) {
    try {
      await ensureTable();
      const { sql } = await import('@vercel/postgres');
      const { rows } = await sql<Message>`
        INSERT INTO messages (name, message)
        VALUES (${name}, ${message})
        RETURNING id, name, message,
          to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      `;
      return rows[0];
    } catch (err) {
      console.error('Postgres error, using file fallback:', err);
    }
  }
  const messages = readFile();
  const newMsg: Message = {
    id: messages.length > 0 ? Math.max(...messages.map((m) => m.id)) + 1 : 1,
    name,
    message,
    created_at: new Date().toISOString(),
  };
  messages.push(newMsg);
  writeFile(messages);
  return newMsg;
}
