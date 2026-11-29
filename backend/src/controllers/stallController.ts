import type { Request, Response } from 'express';
import { StallService } from '../services/stallService.ts';
import type { AuthRequest } from '../utils/auth.ts';
import { sendError } from '../utils/errors.ts';

export class StallController {
  private stallService: StallService;

  constructor(stallService: StallService = new StallService()) {
    this.stallService = stallService;
  }

  private handleError(res: Response, error: unknown): Response {
    if (error instanceof Error && error.message === 'STALL_NOT_FOUND') {
      return res
        .status(404)
        .json({ status: 'fail', message: 'Data warung tidak ditemukan' });
    }
    if (error instanceof Error && error.message === 'FORBIDDEN_NOT_OWNER') {
      return res.status(403).json({
        status: 'fail',
        message: 'Anda hanya boleh mengubah warung milik Anda sendiri',
      });
    }
    return sendError(res, error);
  }

  getStalls = async (req: Request, res: Response): Promise<Response> => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const search =
        typeof req.query.search === 'string' ? req.query.search : undefined;
      const category =
        typeof req.query.category === 'string' ? req.query.category : undefined;

      const { data, total } = await this.stallService.getAllStalls({
        search,
        category,
        page,
        limit,
      });

      return res
        .status(200)
        .json({ status: 'success', meta: { page, limit, total }, data });
    } catch (error) {
      return this.handleError(res, error);
    }
  };

  getStallById = async (req: Request, res: Response): Promise<Response> => {
    try {
      const stall = await this.stallService.getStallById(Number(req.params.id));
      return res.status(200).json({ status: 'success', data: stall });
    } catch (error) {
      return this.handleError(res, error);
    }
  };

  getStallMenus = async (req: Request, res: Response): Promise<Response> => {
    try {
      const menus = await this.stallService.getStallMenus(
        Number(req.params.id),
      );
      return res.status(200).json({ status: 'success', data: menus });
    } catch (error) {
      return this.handleError(res, error);
    }
  };

  createStall = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      if (!req.user) {
        return res
          .status(401)
          .json({ status: 'fail', message: 'Anda belum login' });
      }
      // ownerId dari token, bukan dari body
      const stall = await this.stallService.createStall({
        ...req.body,
        ownerId: req.user.id,
      }, req.user.id);
      return res.status(201).json({ status: 'success', data: stall });
    } catch (error) {
      return this.handleError(res, error);
    }
  };

  updateStall = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      if (!req.user) {
        return res
          .status(401)
          .json({ status: 'fail', message: 'Anda belum login' });
      }
      const stall = await this.stallService.updateStall(
        Number(req.params.id),
        req.body,
        req.user,
      );
      return res.status(200).json({ status: 'success', data: stall });
    } catch (error) {
      return this.handleError(res, error);
    }
  };

  deleteStall = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      if (!req.user) {
        return res
          .status(401)
          .json({ status: 'fail', message: 'Anda belum login' });
      }
      const stall = await this.stallService.deleteStall(
        Number(req.params.id),
        req.user.id,
      );
      return res.status(200).json({ status: 'success', data: stall });
    } catch (error) {
      return this.handleError(res, error);
    }
  };
}