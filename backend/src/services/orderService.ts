import { randomUUID } from 'node:crypto';
import { getDb } from '../db/index.ts';
import { OrderRepository, type OrderLineInput } from '../repositories/orderRepository.ts';
import { AuditService } from './auditService.ts';
import { AppError } from '../utils/errors.ts';
import type { OrderStatus } from '../types/order.ts';

const MAX_SQL_INT = 2_147_483_647;
const ORDER_CODE_PREFIX = 'ORD-';
const ORDER_CODE_MAX_LENGTH = 30;

export class OrderService {
  constructor(
    private readonly repository: OrderRepository = new OrderRepository(),
    private readonly audit: AuditService = new AuditService(),
  ) {}

  async create(
    input: { phone: string; note?: string; items: OrderLineInput[] },
    userId: number,
  ) {
    const db = await getDb();

    return db.transaction(async (transaction) => {
      const customer = await this.repository.findCustomer(userId, transaction);
      if (!customer) throw new AppError(404, 'User tidak ditemukan');
      const menuIds = input.items.map((item) => item.menuItemId);
      const menuRows = await this.repository.findMenuItems(menuIds, transaction);
      if (menuRows.length !== menuIds.length) {
        throw new AppError(400, 'Satu atau lebih menu tidak ditemukan');
      }
      if (menuRows.some((item) => !item.isAvailable)) {
        throw new AppError(400, 'Satu atau lebih menu sedang tidak tersedia');
      }

      const menuById = new Map(menuRows.map((item) => [item.id, item]));
      const lines = input.items.map((item) => {
        const menu = menuById.get(item.menuItemId);
        if (!menu) throw new AppError(400, 'Menu tidak valid');
        const subtotal = menu.price * item.quantity;
        if (!Number.isSafeInteger(subtotal) || subtotal > MAX_SQL_INT) {
          throw new AppError(400, 'Subtotal pesanan melebihi batas');
        }
        return {
          menuId: menu.id,
          stallId: menu.stallId,
          stallName: menu.stallName,
          menuName: menu.name,
          unitPrice: menu.price,
          quantity: item.quantity,
          subtotal,
        };
      });

      const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
      if (!Number.isSafeInteger(total) || total > MAX_SQL_INT) {
        throw new AppError(400, 'Total pesanan melebihi batas');
      }

      const order = await this.repository.create(
        {
          orderCode: `${ORDER_CODE_PREFIX}${randomUUID()
            .replace(/-/g, '')
            .slice(0, ORDER_CODE_MAX_LENGTH - ORDER_CODE_PREFIX.length)}`,
          customerId: userId,
          customerName: customer.name,
          phone: input.phone,
          paymentMethod: 'cash',
          note: input.note,
          total,
        },
        transaction,
      );
      if (!order) throw new AppError(500, 'Gagal membuat pesanan');

      await this.repository.createItems(
        lines.map((item) => ({ ...item, orderId: order.id })),
        transaction,
      );
      await this.audit.recordMutation(
        {
          userId,
          action: 'CREATE_ORDER',
          targetTable: 'ORDERS',
          targetId: order.id,
          metadata: {
            after: {
              status: order.status,
              total,
              items: lines,
            },
          },
        },
        transaction,
      );

      const result = await this.repository.findById(order.id, transaction);
      if (!result) throw new AppError(500, 'Gagal mengambil pesanan yang dibuat');
      return result;
    });
  }

  async updateStatus(id: number, status: OrderStatus, actorId: number) {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const before = await this.repository.findById(id, transaction);
      if (!before) throw new AppError(404, 'Pesanan tidak ditemukan');

      const updated = await this.repository.updateStatus(id, status, transaction);
      if (!updated) throw new AppError(404, 'Pesanan tidak ditemukan');
      await this.audit.recordMutation(
        {
          userId: actorId,
          action: 'UPDATE_ORDER_STATUS',
          targetTable: 'ORDERS',
          targetId: id,
          metadata: {
            before: { status: before.status },
            after: { status: updated.status },
          },
        },
        transaction,
      );

      const result = await this.repository.findById(id, transaction);
      if (!result) throw new AppError(500, 'Gagal mengambil pesanan yang diperbarui');
      return result;
    });
  }
}
