import { Router } from 'express';
import { body, param, query } from 'express-validator';
import shiftController from '../controllers/shiftController';
import { validateRequest } from '../middlewares/validateRequest';

const router = Router();

const shiftValidation = [
  body('shift_date')
    .isISO8601()
    .withMessage('Дата смены должна быть в формате ISO 8601'),
  body('max_complexity')
    .isInt({ min: 1 })
    .withMessage('Максимальная сложность должна быть положительным целым числом'),
  body('available_procedures')
    .isArray({ min: 1 })
    .withMessage('Необходимо выбрать хотя бы одну процедуру'),
  body('available_procedures.*')
    .isUUID()
    .withMessage('Неверный формат ID процедуры'),
];

const uuidValidation = [
  param('id')
    .isUUID()
    .withMessage('Неверный формат ID'),
];

const dateFilterValidation = [
  query('from_date')
    .optional()
    .isISO8601()
    .withMessage('from_date должна быть в формате ISO 8601'),
  query('to_date')
    .optional()
    .isISO8601()
    .withMessage('to_date должна быть в формате ISO 8601'),
];

// GET /api/v1/shifts - получить все смены
router.get(
  '/',
  validateRequest(dateFilterValidation),
  shiftController.getAllShifts.bind(shiftController)
);

// GET /api/v1/shifts/:id - получить смену по ID
router.get(
  '/:id',
  validateRequest(uuidValidation),
  shiftController.getShiftById.bind(shiftController)
);

// POST /api/v1/shifts - создать смену
router.post(
  '/',
  validateRequest(shiftValidation),
  shiftController.createShift.bind(shiftController)
);

// PUT /api/v1/shifts/:id - обновить смену
router.put(
  '/:id',
  validateRequest([...uuidValidation, ...shiftValidation]),
  shiftController.updateShift.bind(shiftController)
);

// DELETE /api/v1/shifts/:id - удалить смену
router.delete(
  '/:id',
  validateRequest(uuidValidation),
  shiftController.deleteShift.bind(shiftController)
);

export default router;
