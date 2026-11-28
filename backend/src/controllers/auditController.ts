import type { Request, Response } from 'express';
import type { GetAuditLogsQuery } from '../dtos/validationSchema.ts';
import { AuditService } from '../services/auditService.ts';
import { sendError } from '../utils/errors.ts';

export class AuditController {
  private service = new AuditService();

  // GET /audit-logs (query sudah divalidasi oleh middleware)
  async getAudits(req: Request, res: Response) {
    try {
      const query = req.query as unknown as GetAuditLogsQuery;
      const data = await this.service.list(query);

      return res.status(200).json({ status: 'success', data });
    } catch (error) {
      return sendError(res, error);
    }
  }

  // GET /audit-logs/:id
  async getAuditById(req: Request, res: Response) {
    try {
      const data = await this.service.getById(Number(req.params.id));

      return res.status(200).json({ status: 'success', data });
    } catch (error) {
      return sendError(res, error);
    }
  }
}