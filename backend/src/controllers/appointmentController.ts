import { Request, Response, NextFunction } from 'express';
import appointmentService from '../services/appointmentService';

export class AppointmentController {
  /**
   * GET /api/v1/appointments
   * Получить все записи
   */
  async getAllAppointments(req: Request, res: Response, next: NextFunction) {
    try {
      const { shift_id } = req.query;
      const appointments = await appointmentService.getAllAppointments(shift_id as string | undefined);

      res.status(200).json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/appointments/:id
   * Получить запись по ID
   */
  async getAppointmentById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.getAppointmentById(id);

      res.status(200).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/appointments
   * Создать запись
   */
  async createAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const { patient_name, shift_id, procedure_id } = req.body;
      const appointment = await appointmentService.createAppointment(
        patient_name,
        shift_id,
        procedure_id
      );

      res.status(201).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/appointments/:id
   * Обновить запись
   */
  async updateAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { patient_name } = req.body;
      const appointment = await appointmentService.updateAppointment(id, patient_name);

      res.status(200).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/appointments/:id/transfer
   * Перенести запись в другую смену
   */
  async transferAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { target_shift_id } = req.body;
      const appointment = await appointmentService.transferAppointment(id, target_shift_id);

      res.status(200).json({
        success: true,
        data: appointment,
        message: 'Запись успешно перенесена',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/appointments/:id
   * Удалить запись
   */
  async deleteAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await appointmentService.deleteAppointment(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export default new AppointmentController();
