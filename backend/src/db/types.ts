import type { NodeMsSqlTransaction } from 'drizzle-orm/node-mssql';
import type { getDb } from './index.ts';

export type DbExecutor =
  | Awaited<ReturnType<typeof getDb>>
  | NodeMsSqlTransaction;
