import { Router } from 'express';
import { body, param, query } from 'express-validator';
import appointmentController from '../controllers/appointmentController';
import { validateRequest } from '../middlewares/validateRequest';

const router = Router();

const createAppointmentValidation = [
  body('patient_name')
    .trim()
    .notEmpty()
    .withMessage('ФИО пациента обязательно')
    .isLength({ max: 200 })
    .withMessage('ФИО пациента не может превышать 200 символов'),
  body('shift_id')
    .isUUID()
    .withMessage('Неверный формат ID смены'),
  body('procedure_id')
    .isUUID()
    .withMessage('Неверный формат ID процедуры'),
];

const updateAppointmentValidation = [
  body('patient_name')
    .trim()
    .notEmpty()
    .withMessage('ФИО пациента обязательно')
    .isLength({ max: 200 })
    .withMessage('ФИО пациента не может превышать 200 символов'),
];

const transferAppointmentValidation = [
  body('target_shift_id')
    .isUUID()
    .withMessage('Неверный формат ID целевой смены'),
];

const uuidValidation = [
  param('id')
    .isUUID()
    .withMessage('Неверный формат ID'),
];

const filterValidation = [
  query('shift_id')
    .optional()
    .isUUID()
    .withMessage('Неверный формат shift_id'),
];

// GET /api/v1/appointments - получить все записи
router.get(
  '/',
  validateRequest(filterValidation),
  appointmentController.getAllAppointments.bind(appointmentController)
);

// GET /api/v1/appointments/:id - получить запись по ID
router.get(
  '/:id',
  validateRequest(uuidValidation),
  appointmentController.getAppointmentById.bind(appointmentController)
);

// POST /api/v1/appointments - создать запись
router.post(
  '/',
  validateRequest(createAppointmentValidation),
  appointmentController.createAppointment.bind(appointmentController)
);

// PUT /api/v1/appointments/:id - обновить запись
router.put(
  '/:id',
  validateRequest([...uuidValidation, ...updateAppointmentValidation]),
  appointmentController.updateAppointment.bind(appointmentController)
);

// POST /api/v1/appointments/:id/transfer - перенести запись
router.post(
  '/:id/transfer',
  validateRequest([...uuidValidation, ...transferAppointmentValidation]),
  appointmentController.transferAppointment.bind(appointmentController)
);

// DELETE /api/v1/appointments/:id - удалить запись
router.delete(
  '/:id',
  validateRequest(uuidValidation),
  appointmentController.deleteAppointment.bind(appointmentController)
);

export default router;
