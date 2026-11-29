import { and, count, desc, eq, gte, lt, sql, type SQL } from 'drizzle-orm';
import { getDb } from '../db/index.ts';
import type { DbExecutor } from '../db/types.ts';
import { auditLogs, users } from '../db/schema.ts';

export interface AuditInput {
  userId: number;
  action: string;
  targetTable: string;
  targetId: number;
  metadata?: Record<string, unknown> | null;
}

export interface AuditFilters {
  page: number;
  pageSize: number;
  action?: string;
  targetTable?: string;
  targetId?: number;
  userId?: number;
  from?: string; // YYYY-MM-DD, awal hari (UTC), inklusif
  to?: string; // YYYY-MM-DD, akhir hari (UTC), inklusif
}

// userName dan userEmail diambil dari USERS lewat JOIN saat data dibaca,
// tidak disimpan di AUDIT_LOGS.
const joinedColumns = {
  id: auditLogs.id,
  userId: auditLogs.userId,
  userName: users.name,
  userEmail: users.email,
  action: auditLogs.action,
  targetTable: auditLogs.targetTable,
  targetId: auditLogs.targetId,
  metadata: auditLogs.metadata,
  createdAt: auditLogs.createdAt,
};

type JoinedRow = {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  action: string;
  targetTable: string;
  targetId: number;
  metadata: string | null;
  createdAt: Date | null;
};

function parseMetadata(value: string | null): unknown {
  if (value === null) return null;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function toDto(row: JoinedRow) {
  return { ...row, metadata: parseMetadata(row.metadata) };
}

function buildWhere(filters: AuditFilters): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.action) conditions.push(eq(auditLogs.action, filters.action));
  if (filters.targetTable) {
    conditions.push(eq(auditLogs.targetTable, filters.targetTable));
  }
  if (filters.targetId !== undefined) {
    conditions.push(eq(auditLogs.targetId, filters.targetId));
  }
  if (filters.userId !== undefined) {
    conditions.push(eq(auditLogs.userId, filters.userId));
  }
  if (filters.from) {
    conditions.push(
      gte(auditLogs.createdAt, new Date(`${filters.from}T00:00:00.000Z`)),
    );
  }
  if (filters.to) {
    // Batas akhir inklusif: sampai sebelum awal hari berikutnya
    const nextDay = new Date(`${filters.to}T00:00:00.000Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    conditions.push(lt(auditLogs.createdAt, nextDay));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export class AuditRepository {
  // Audit hanya boleh ditambah (append-only). Tidak ada update/delete.
  async insert(input: AuditInput, executor?: DbExecutor) {
    const db = executor ?? (await getDb());

    const rows = await db
      .insert(auditLogs)
      .output()
      .values({
        userId: input.userId,
        action: input.action,
        targetTable: input.targetTable,
        targetId: input.targetId,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
        createdAt: sql`SYSUTCDATETIME()`,
      });

    return rows[0];
  }

  // Filter dan pagination dikerjakan di database (OFFSET ... FETCH)
  async findPage(filters: AuditFilters) {
    const db = await getDb();
    const where = buildWhere(filters);

    const rows = await db
      .select(joinedColumns)
      .from(auditLogs)
      .innerJoin(users, eq(auditLogs.userId, users.id))
      .where(where)
      .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
      .offset((filters.page - 1) * filters.pageSize)
      .fetch(filters.pageSize);

    const totals = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(where);

    return {
      items: rows.map(toDto),
      total: Number(totals[0]?.total ?? 0),
    };
  }

  async findById(id: number) {
    const db = await getDb();

    const rows = await db
      .select(joinedColumns)
      .from(auditLogs)
      .innerJoin(users, eq(auditLogs.userId, users.id))
      .where(eq(auditLogs.id, id));

    return rows[0] ? toDto(rows[0]) : undefined;
  }
}