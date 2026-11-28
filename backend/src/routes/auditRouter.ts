import { Router } from 'express';
import { AuditController } from '../controllers/auditController.ts';
import { authenticateToken, authorizeRole } from '../utils/auth.ts';
import { validateRequest } from '../utils/validate.ts';
import {
  getAuditLogsQuerySchema,
  idParamSchema,
} from '../dtos/validationSchema.ts';

const auditRouter = Router();
const auditController = new AuditController();

// Audit log bersifat append-only dan hanya ditulis oleh backend.
// Karena itu tidak ada endpoint POST/PUT/DELETE di sini.

auditRouter.get(
  '/',
  authenticateToken,
  authorizeRole('admin'),
  validateRequest(getAuditLogsQuerySchema, 'query'),
  (req, res) => {
    // #swagger.tags = ['Audit Logs']
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.autoHeaders = false
    // #swagger.parameters['page'] = { in: 'query', type: 'integer' }
    // #swagger.parameters['pageSize'] = { in: 'query', type: 'integer' }
    // #swagger.parameters['action'] = { in: 'query', type: 'string' }
    // #swagger.parameters['targetTable'] = { in: 'query', type: 'string' }
    // #swagger.parameters['targetId'] = { in: 'query', type: 'integer' }
    // #swagger.parameters['userId'] = { in: 'query', type: 'integer' }
    // #swagger.parameters['from'] = { in: 'query', type: 'string', description: 'YYYY-MM-DD' }
    // #swagger.parameters['to'] = { in: 'query', type: 'string', description: 'YYYY-MM-DD' }
    // #swagger.responses[200] = { description: 'Daftar audit log (items + pagination)' }
    // #swagger.responses[400] = { description: 'Validasi gagal' }
    // #swagger.responses[401] = { description: 'Token tidak ditemukan atau tidak valid' }
    // #swagger.responses[403] = { description: 'Hanya admin' }
    return auditController.getAudits(req, res);
  },
);

auditRouter.get(
  '/:id',
  authenticateToken,
  authorizeRole('admin'),
  validateRequest(idParamSchema, 'params'),
  (req, res) => {
    // #swagger.tags = ['Audit Logs']
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.autoHeaders = false
    // #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' }
    // #swagger.responses[200] = { description: 'Detail satu catatan audit' }
    // #swagger.responses[400] = { description: 'Validasi gagal' }
    // #swagger.responses[401] = { description: 'Token tidak ditemukan atau tidak valid' }
    // #swagger.responses[403] = { description: 'Hanya admin' }
    // #swagger.responses[404] = { description: 'Catatan audit tidak ditemukan' }
    return auditController.getAuditById(req, res);
  },
);

export { auditRouter };