import procedureRepository, { Procedure } from '../repositories/procedureRepository';
import { AppError } from '../middlewares/errorHandler';
import { MAX_PROCEDURE_COMPLEXITY } from '../config/constants';

export class ProcedureService {

  async getAllProcedures(): Promise<Procedure[]> {
    return await procedureRepository.findAll();
  }

  async getProcedureById(procedureId: string): Promise<Procedure> {
    const procedure = await procedureRepository.findById(procedureId);
    
    if (!procedure) {
      throw new AppError('Процедура не найдена', 404);
    }

    return procedure;
  }


  async createProcedure(procedureName: string, complexity: number): Promise<Procedure> {

    if (!procedureName || procedureName.trim().length === 0) {
      throw new AppError('Название процедуры не может быть пустым', 400);
    }

    if (procedureName.length > 200) {
      throw new AppError('Название процедуры не может превышать 200 символов', 400);
    }


    if (!Number.isInteger(complexity)) {
      throw new AppError('Сложность должна быть целым числом', 400);
    }

    if (complexity < 1 || complexity > MAX_PROCEDURE_COMPLEXITY) {
      throw new AppError(
        `Сложность должна быть в диапазоне от 1 до ${MAX_PROCEDURE_COMPLEXITY}`,
        400
      );
    }

    return await procedureRepository.create(procedureName.trim(), complexity);
  }


  async updateProcedure(procedureId: string, procedureName: string, complexity: number): Promise<Procedure> {
    const existingProcedure = await procedureRepository.findById(procedureId);
    if (!existingProcedure) {
      throw new AppError('Процедура не найдена', 404);
    }

    if (!procedureName || procedureName.trim().length === 0) {
      throw new AppError('Название процедуры не может быть пустым', 400);
    }

    if (procedureName.length > 200) {
      throw new AppError('Название процедуры не может превышать 200 символов', 400);
    }

    if (!Number.isInteger(complexity)) {
      throw new AppError('Сложность должна быть целым числом', 400);
    }

    if (complexity < 1 || complexity > MAX_PROCEDURE_COMPLEXITY) {
      throw new AppError(
        `Сложность должна быть в диапазоне от 1 до ${MAX_PROCEDURE_COMPLEXITY}`,
        400
      );
    }

    const procedure = await procedureRepository.update(procedureId, procedureName.trim(), complexity);
    
    if (!procedure) {
      throw new AppError('Процедура не найдена', 404);
    }

    return procedure;
  }


  async deleteProcedure(procedureId: string): Promise<void> {
    const { isUsed: isUsedInAppointments, count: appointmentsCount } = 
      await procedureRepository.isUsedInAppointments(procedureId);
    
    if (isUsedInAppointments) {
      throw new AppError(
        `Процедура используется в ${appointmentsCount} записях. Удаление невозможно.`,
        400
      );
    }

    const { isUsed: isUsedInShifts, count: shiftsCount } = 
      await procedureRepository.isUsedInShifts(procedureId);
    
    if (isUsedInShifts) {
      throw new AppError(
        `Процедура привязана к ${shiftsCount} сменам. Удаление невозможно.`,
        400
      );
    }

    const deleted = await procedureRepository.delete(procedureId);
    
    if (!deleted) {
      throw new AppError('Процедура не найдена', 404);
    }
  }
}

export default new ProcedureService();
