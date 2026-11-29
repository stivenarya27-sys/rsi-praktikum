import { Router } from 'express';
import { OrderController } from '../controllers/orderController.ts';
import { createOrderSchema, idParamSchema, updateOrderStatusSchema } from '../dtos/validationSchema.ts';
import { authenticateToken, authorizeRole } from '../utils/auth.ts';
import { validateRequest } from '../utils/validate.ts';

const orderRouter = Router();
const controller = new OrderController();

orderRouter.post(
  '/',
  authenticateToken,
  authorizeRole('customer'),
  validateRequest(createOrderSchema, 'body'),
  (req, res) => {
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.autoHeaders = false
    // #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/OrderInput' } }
    // #swagger.responses[201] = { description: 'Pesanan dibuat beserta audit secara atomik' }
    return controller.create(req, res);
  },
);

orderRouter.patch(
  '/:id/status',
  authenticateToken,
  authorizeRole('admin'),
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateOrderStatusSchema, 'body'),
  (req, res) => {
    // #swagger.security = [{ "BearerAuth": [] }]
    // #swagger.autoHeaders = false
    // #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' }
    // #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/OrderStatusInput' } }
    // #swagger.responses[200] = { description: 'Status pesanan diperbarui beserta audit secara atomik' }
    return controller.updateStatus(req, res);
  },
);

export { orderRouter };
