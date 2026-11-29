import type { Response } from 'express';
import type { AuthRequest } from '../utils/auth.ts';
import { sendError } from '../utils/errors.ts';
import { OrderService } from '../services/orderService.ts';
import type { OrderStatus } from '../types/order.ts';

export class OrderController {
  constructor(private readonly service: OrderService = new OrderService()) {}

  create = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      if (!req.user) {
        return res.status(401).json({ status: 'fail', message: 'Anda belum login' });
      }
      const data = await this.service.create(req.body, req.user.id);
      return res.status(201).json({ status: 'success', data });
    } catch (error) {
      return sendError(res, error);
    }
  };

  updateStatus = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      if (!req.user) {
        return res.status(401).json({ status: 'fail', message: 'Anda belum login' });
      }
      const data = await this.service.updateStatus(
        Number(req.params.id),
        req.body.status as OrderStatus,
        req.user.id,
      );
      return res.status(200).json({ status: 'success', data });
    } catch (error) {
      return sendError(res, error);
    }
  };
}
