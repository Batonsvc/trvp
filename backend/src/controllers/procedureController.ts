import { Request, Response, NextFunction } from 'express';
import procedureService from '../services/procedureService';

export class ProcedureController {
  /**
   * GET /api/v1/procedures
   * Получить все процедуры
   */
  async getAllProcedures(_req: Request, res: Response, next: NextFunction) {
    try {
      const procedures = await procedureService.getAllProcedures();

      res.status(200).json({
        success: true,
        data: procedures,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/procedures/:id
   * Получить процедуру по ID
   */
  async getProcedureById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const procedure = await procedureService.getProcedureById(id);

      res.status(200).json({
        success: true,
        data: procedure,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/procedures
   * Создать процедуру
   */
  async createProcedure(req: Request, res: Response, next: NextFunction) {
    try {
      const { procedure_name, complexity } = req.body;
      const procedure = await procedureService.createProcedure(procedure_name, complexity);

      res.status(201).json({
        success: true,
        data: procedure,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/procedures/:id
   * Обновить процедуру
   */
  async updateProcedure(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { procedure_name, complexity } = req.body;
      const procedure = await procedureService.updateProcedure(id, procedure_name, complexity);

      res.status(200).json({
        success: true,
        data: procedure,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/procedures/:id
   * Удалить процедуру
   */
  async deleteProcedure(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await procedureService.deleteProcedure(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export default new ProcedureController();
