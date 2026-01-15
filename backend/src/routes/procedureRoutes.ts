import { Router } from 'express';
import { body, param } from 'express-validator';
import procedureController from '../controllers/procedureController';
import { validateRequest } from '../middlewares/validateRequest';
import { MAX_PROCEDURE_COMPLEXITY } from '../config/constants';

const router = Router();

const procedureValidation = [
  body('procedure_name')
    .trim()
    .notEmpty()
    .withMessage('Название процедуры обязательно')
    .isLength({ max: 200 })
    .withMessage('Название процедуры не может превышать 200 символов'),
  body('complexity')
    .isInt({ min: 1, max: MAX_PROCEDURE_COMPLEXITY })
    .withMessage(`Сложность должна быть целым числом от 1 до ${MAX_PROCEDURE_COMPLEXITY}`),
];

const uuidValidation = [
  param('id')
    .isUUID()
    .withMessage('Неверный формат ID'),
];

// GET /api/v1/procedures - получить все процедуры
router.get(
  '/',
  procedureController.getAllProcedures.bind(procedureController)
);

// GET /api/v1/procedures/:id - получить процедуру по ID
router.get(
  '/:id',
  validateRequest(uuidValidation),
  procedureController.getProcedureById.bind(procedureController)
);

// POST /api/v1/procedures - создать процедуру
router.post(
  '/',
  validateRequest(procedureValidation),
  procedureController.createProcedure.bind(procedureController)
);

// PUT /api/v1/procedures/:id - обновить процедуру
router.put(
  '/:id',
  validateRequest([...uuidValidation, ...procedureValidation]),
  procedureController.updateProcedure.bind(procedureController)
);

// DELETE /api/v1/procedures/:id - удалить процедуру
router.delete(
  '/:id',
  validateRequest(uuidValidation),
  procedureController.deleteProcedure.bind(procedureController)
);

export default router;
