import {
  AuditRepository,
  type AuditInput,
  type AuditFilters,
} from '../repositories/auditRepository.ts';
import type { NodeMsSqlTransaction } from 'drizzle-orm/node-mssql';
import type { Role } from '../repositories/userRepository.ts';
import type { ClientInfo } from '../utils/clientInfo.ts';
import { AppError } from '../utils/errors.ts';

export type AuditResult = 'success' | 'failed';

export class AuditService {
  private repository: AuditRepository;

  constructor(repository: AuditRepository = new AuditRepository()) {
    this.repository = repository;
  }

  /**
   * Mencatat LOGIN/LOGOUT. Best-effort: jika penulisan audit gagal, error
   * hanya dicatat di log server dan TIDAK dilempar, sehingga autentikasi
   * tetap berhasil. target_id berisi id user.
   * Metadata tidak memuat password, token, atau cookie.
   */
  async recordAuth(
    action: 'LOGIN' | 'LOGOUT',
    user: { id: number; role: Role },
    client: ClientInfo,
    result: AuditResult,
  ): Promise<void> {
    try {
      await this.repository.insert({
        userId: user.id,
        action,
        targetTable: 'USERS',
        targetId: user.id,
        metadata: {
          role: user.role,
          ip_address: client.ip,
          user_agent: client.userAgent,
          result,
        },
      });
    } catch (error) {
      console.error(`Audit ${action} gagal dicatat:`, error);
    }
  }

  async recordMutation(
    input: AuditInput,
    transaction: NodeMsSqlTransaction,
  ): Promise<void> {
    await this.repository.insert(input, transaction);
  }

  async list(filters: AuditFilters) {
    const { items, total } = await this.repository.findPage(filters);

    return {
      items,
      pagination: {
        page: filters.page,
        pageSize: filters.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / filters.pageSize),
      },
    };
  }

  async getById(id: number) {
    const audit = await this.repository.findById(id);
    if (!audit) throw new AppError(404, 'Catatan audit tidak ditemukan');
    return audit;
  }
}