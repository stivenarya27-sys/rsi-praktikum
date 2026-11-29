import { eq, inArray, sql } from 'drizzle-orm';
import type { NodeMsSqlTransaction } from 'drizzle-orm/node-mssql';
import { getDb } from '../db/index.ts';
import type { DbExecutor } from '../db/types.ts';
import { menuItems, orderItems, orders, stalls, users } from '../db/schema.ts';
import type { OrderStatus } from '../types/order.ts';

export interface OrderLineInput {
  menuItemId: number;
  quantity: number;
}

export class OrderRepository {
  async findMenuItems(ids: number[], transaction: NodeMsSqlTransaction) {
    return transaction
      .select({
        id: menuItems.id,
        name: menuItems.name,
        price: menuItems.price,
        isAvailable: menuItems.isAvailable,
        stallId: stalls.id,
        stallName: stalls.name,
      })
      .from(menuItems)
      .innerJoin(stalls, eq(menuItems.stallId, stalls.id))
      .where(inArray(menuItems.id, ids));
  }

  async findCustomer(id: number, transaction: NodeMsSqlTransaction) {
    const rows = await transaction
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(eq(users.id, id));
    return rows[0];
  }

  async create(
    input: {
      orderCode: string;
      customerId: number;
      customerName: string;
      phone: string;
      paymentMethod: string;
      note?: string;
      total: number;
    },
    transaction: NodeMsSqlTransaction,
  ) {
    const rows = await transaction
      .insert(orders)
      .output()
      .values({
        orderCode: input.orderCode,
        customerId: input.customerId,
        customerName: input.customerName,
        phone: input.phone,
        paymentMethod: input.paymentMethod,
        note: input.note ?? null,
        total: input.total,
        status: 'pending',
        createdAt: sql`SYSUTCDATETIME()`,
      });
    return rows[0];
  }

  async createItems(
    items: Array<{
      orderId: number;
      menuId: number;
      stallId: number;
      stallName: string;
      menuName: string;
      unitPrice: number;
      quantity: number;
      subtotal: number;
    }>,
    transaction: NodeMsSqlTransaction,
  ) {
    await transaction.insert(orderItems).values(items);
  }

  async findById(id: number, executor?: DbExecutor) {
    const db = executor ?? (await getDb());
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));
    if (!rows[0]) return undefined;

    const items = await db
      .select({
        id: orderItems.id,
        menuId: orderItems.menuId,
        stallId: orderItems.stallId,
        stallName: orderItems.stallName,
        menuName: orderItems.menuName,
        unitPrice: orderItems.unitPrice,
        quantity: orderItems.quantity,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    return { ...rows[0], items };
  }

  async updateStatus(
    id: number,
    status: OrderStatus,
    transaction: NodeMsSqlTransaction,
  ) {
    const rows = await transaction
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .output();
    return rows[0];
  }
}
