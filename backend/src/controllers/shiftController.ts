import { Request, Response, NextFunction } from 'express';
import shiftService from '../services/shiftService';

export class ShiftController {
  /**
   * GET /api/v1/shifts
   * Получить все смены
   */
  async getAllShifts(req: Request, res: Response, next: NextFunction) {
    try {
      const { from_date, to_date } = req.query;
      
      const fromDate = from_date ? new Date(from_date as string) : undefined;
      const toDate = to_date ? new Date(to_date as string) : undefined;

      const shifts = await shiftService.getAllShifts(fromDate, toDate);

      res.status(200).json({
        success: true,
        data: shifts,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/shifts/:id
   * Получить смену по ID
   */
  async getShiftById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const shift = await shiftService.getShiftById(id);

      res.status(200).json({
        success: true,
        data: shift,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/shifts
   * Создать смену
   */
  async createShift(req: Request, res: Response, next: NextFunction) {
    try {
      const { shift_date, max_complexity, available_procedures } = req.body;
      const shift = await shiftService.createShift(
        new Date(shift_date),
        max_complexity,
        available_procedures
      );

      res.status(201).json({
        success: true,
        data: shift,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/shifts/:id
   * Обновить смену
   */
  async updateShift(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { shift_date, max_complexity, available_procedures } = req.body;
      const shift = await shiftService.updateShift(
        id,
        new Date(shift_date),
        max_complexity,
        available_procedures
      );

      res.status(200).json({
        success: true,
        data: shift,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/shifts/:id
   * Удалить смену
   */
  async deleteShift(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await shiftService.deleteShift(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export default new ShiftController();
