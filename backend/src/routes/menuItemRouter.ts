import { Router } from 'express';
import { MenuItemController } from '../controllers/menuItemController.ts';
import { authenticateToken, authorizeRole } from '../utils/auth.ts';
import { validateRequest } from '../utils/validate.ts';
import {
  createMenuItemSchema,
  idParamSchema,
  updateMenuItemSchema,
} from '../dtos/validationSchema.ts';

const menuItemRouter = Router();
const controller = new MenuItemController();

menuItemRouter.get('/', (req, res) => {
  // #swagger.parameters['stallId'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['page']    = { in: 'query', type: 'integer' }
  // #swagger.parameters['limit']   = { in: 'query', type: 'integer' }
  // #swagger.responses[200] = { description: 'Daftar menu + nama warung (JOIN)' }
  return controller.getAll(req, res);
});

menuItemRouter.get('/:id', validateRequest(idParamSchema, 'params'), (req, res) => {
  // #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' }
  // #swagger.responses[404] = { description: 'Tidak ditemukan' }
  return controller.getById(req, res);
});

menuItemRouter.post(
  '/',
  authenticateToken,
  authorizeRole('admin', 'owner'),
  validateRequest(createMenuItemSchema, 'body'),
  (req, res) => {
    // #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/MenuItemInput' } }
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.responses[201] = { description: 'Menu dibuat beserta audit secara atomik' }
    return controller.create(req, res);
  },
);

menuItemRouter.put(
  '/:id',
  authenticateToken,
  authorizeRole('admin', 'owner'),
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateMenuItemSchema, 'body'),
  (req, res) => {
    // #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' }
    // #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/MenuItemInput' } }
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.responses[200] = { description: 'Menu diperbarui beserta audit secara atomik' }
    return controller.update(req, res);
  },
);

menuItemRouter.delete(
  '/:id',
  authenticateToken,
  authorizeRole('admin', 'owner'),
  validateRequest(idParamSchema, 'params'),
  (req, res) => {
    // #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' }
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.responses[200] = { description: 'Menu dihapus beserta audit secara atomik' }
    return controller.remove(req, res);
  },
);

export { menuItemRouter };