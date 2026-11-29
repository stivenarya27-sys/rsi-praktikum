import { getDb } from '../db/index.ts';
import type { NodeMsSqlTransaction } from 'drizzle-orm/node-mssql';
import { MenuItemRepository, type MenuItemInput } from '../repositories/menuItemRepository.ts';
import { StallRepository } from '../repositories/stallRepository.ts';
import type { Role } from '../repositories/userRepository.ts';
import { AuditService } from './auditService.ts';
import { AppError } from '../utils/errors.ts';

export class MenuItemService {
  private repo: MenuItemRepository;
  private stalls: StallRepository;
  private audit: AuditService;

  constructor(
    repo: MenuItemRepository = new MenuItemRepository(),
    stalls: StallRepository = new StallRepository(),
    audit: AuditService = new AuditService(),
  ) {
    this.repo = repo;
    this.stalls = stalls;
    this.audit = audit;
  }

  private validate(input: Partial<MenuItemInput>, requireAll: boolean) {
    if (requireAll && (input.stallId === undefined || !input.name || input.price === undefined)) {
      throw new AppError(400, 'stallId, name, dan price wajib diisi');
    }
    if (input.price !== undefined && (!Number.isInteger(input.price) || input.price < 0)) {
      throw new AppError(400, 'price harus bilangan bulat >= 0');
    }
  }

  private validateCreateInput(input: Partial<MenuItemInput>): MenuItemInput {
    this.validate(input, true);
    if (input.stallId === undefined || input.name === undefined || input.price === undefined) {
      throw new AppError(400, 'stallId, name, dan price wajib diisi');
    }

    return {
      stallId: input.stallId,
      name: input.name,
      price: input.price,
      isAvailable: input.isAvailable,
    };
  }

  getAll(params: { stallId?: number; page: number; limit: number }) {
    return this.repo.findAll(params);
  }

  async getById(id: number) {
    const row = await this.repo.findById(id);
    if (!row) throw new AppError(404, 'Menu tidak ditemukan');
    return row;
  }

  private async assertCanManageStall(
    stallId: number,
    user: { id: number; role: Role },
    transaction: NodeMsSqlTransaction,
  ) {
    const stall = await this.stalls.findById(stallId, transaction);
    if (!stall) throw new AppError(404, 'Data warung tidak ditemukan');
    if (user.role === 'owner' && stall.ownerId !== user.id) {
      throw new AppError(403, 'Anda hanya boleh mengelola menu warung milik Anda');
    }
  }

  async create(
    input: Partial<MenuItemInput>,
    user: { id: number; role: Role },
  ) {
    const menuInput = this.validateCreateInput(input);
    const db = await getDb();
    return db.transaction(async (transaction) => {
      await this.assertCanManageStall(menuInput.stallId, user, transaction);
      const created = await this.repo.create(menuInput, transaction);
      if (!created) throw new AppError(500, 'Gagal membuat menu');
      await this.audit.recordMutation(
        {
          userId: user.id,
          action: 'CREATE_MENU',
          targetTable: 'MENU_ITEMS',
          targetId: created.id,
          metadata: {
            after: {
              stallId: menuInput.stallId,
              name: menuInput.name,
              price: menuInput.price,
              isAvailable: menuInput.isAvailable ?? true,
            },
          },
        },
        transaction,
      );
      const result = await this.repo.findById(created.id, transaction);
      if (!result) throw new AppError(500, 'Gagal mengambil menu yang dibuat');
      return result;
    });
  }

  async update(
    id: number,
    input: Partial<MenuItemInput>,
    user: { id: number; role: Role },
  ) {
    this.validate(input, false);
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const before = await this.repo.findById(id, transaction);
      if (!before) throw new AppError(404, 'Menu tidak ditemukan');
      await this.assertCanManageStall(before.stallId, user, transaction);
      const nextStallId = input.stallId ?? before.stallId;
      if (nextStallId !== before.stallId) {
        await this.assertCanManageStall(nextStallId, user, transaction);
      }

      const updated = await this.repo.update(id, input, transaction);
      if (!updated) throw new AppError(404, 'Menu tidak ditemukan');
      const after = await this.repo.findById(id, transaction);
      if (!after) throw new AppError(500, 'Gagal mengambil menu yang diperbarui');
      await this.audit.recordMutation(
        {
          userId: user.id,
          action: 'UPDATE_MENU',
          targetTable: 'MENU_ITEMS',
          targetId: id,
          metadata: {
            before: this.snapshot(before),
            after: this.snapshot(after),
          },
        },
        transaction,
      );
      return after;
    });
  }

  async remove(id: number, user: { id: number; role: Role }) {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const before = await this.repo.findById(id, transaction);
      if (!before) throw new AppError(404, 'Menu tidak ditemukan');
      await this.assertCanManageStall(before.stallId, user, transaction);
      const removed = await this.repo.remove(id, transaction);
      if (!removed) throw new AppError(404, 'Menu tidak ditemukan');
      await this.audit.recordMutation(
        {
          userId: user.id,
          action: 'DELETE_MENU',
          targetTable: 'MENU_ITEMS',
          targetId: id,
          metadata: { before: this.snapshot(before) },
        },
        transaction,
      );
      return removed;
    });
  }

  private snapshot(menu: {
    stallId: number;
    name: string;
    price: number;
    isAvailable: boolean;
  }) {
    return {
      stallId: menu.stallId,
      name: menu.name,
      price: menu.price,
      isAvailable: menu.isAvailable,
    };
  }
}