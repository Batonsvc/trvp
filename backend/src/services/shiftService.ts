import shiftRepository, { Shift, ShiftWithDetails } from '../repositories/shiftRepository';
import procedureRepository from '../repositories/procedureRepository';
import { AppError } from '../middlewares/errorHandler';
import { MAX_PROCEDURE_COMPLEXITY } from '../config/constants';

export class ShiftService {

  async getAllShifts(fromDate?: Date, toDate?: Date): Promise<ShiftWithDetails[]> {
    return await shiftRepository.findAllWithDetails(fromDate, toDate);
  }

  async getShiftById(shiftId: string): Promise<ShiftWithDetails> {
    const shift = await shiftRepository.findByIdWithDetails(shiftId);
    
    if (!shift) {
      throw new AppError('Смена не найдена', 404);
    }

    return shift;
  }


  async createShift(shiftDate: Date, maxComplexity: number, availableProcedures: string[]): Promise<Shift> {
    // Валидация даты
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(shiftDate);
    inputDate.setHours(0, 0, 0, 0);

    if (inputDate < today) {
      throw new AppError('Дата смены не может быть в прошлом', 400);
    }

    if (!Number.isInteger(maxComplexity) || maxComplexity <= 0) {
      throw new AppError('Максимальная сложность должна быть положительным целым числом', 400);
    }

    if (maxComplexity <= MAX_PROCEDURE_COMPLEXITY) {
      throw new AppError(
        `Максимальная сложность смены должна быть больше максимальной сложности одной процедуры (${MAX_PROCEDURE_COMPLEXITY})`,
        400
      );
    }


    if (!availableProcedures || availableProcedures.length === 0) {
      throw new AppError('Необходимо выбрать хотя бы одну процедуру для смены', 400);
    }


    const procedures = await procedureRepository.findByIds(availableProcedures);
    if (procedures.length !== availableProcedures.length) {
      throw new AppError('Некоторые из указанных процедур не существуют', 400);
    }

    return await shiftRepository.create(shiftDate, maxComplexity, availableProcedures);
  }


  async updateShift(shiftId: string, shiftDate: Date, maxComplexity: number, availableProcedures: string[]): Promise<Shift> {

    const existingShift = await shiftRepository.findByIdWithDetails(shiftId);
    if (!existingShift) {
      throw new AppError('Смена не найдена', 404);
    }

    // Валидация даты
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(shiftDate);
    inputDate.setHours(0, 0, 0, 0);

    if (inputDate < today) {
      throw new AppError('Дата смены не может быть в прошлом', 400);
    }

    if (!Number.isInteger(maxComplexity) || maxComplexity <= 0) {
      throw new AppError('Максимальная сложность должна быть положительным целым числом', 400);
    }

    if (maxComplexity <= MAX_PROCEDURE_COMPLEXITY) {
      throw new AppError(
        `Максимальная сложность смены должна быть больше максимальной сложности одной процедуры (${MAX_PROCEDURE_COMPLEXITY})`,
        400
      );
    }


    if (existingShift.current_complexity > maxComplexity) {
      throw new AppError(
        `Невозможно уменьшить максимальную сложность. Текущая загрузка смены: ${existingShift.current_complexity}, новое значение: ${maxComplexity}`,
        400
      );
    }


    if (!availableProcedures || availableProcedures.length === 0) {
      throw new AppError('Необходимо выбрать хотя бы одну процедуру для смены', 400);
    }


    const procedures = await procedureRepository.findByIds(availableProcedures);
    if (procedures.length !== availableProcedures.length) {
      throw new AppError('Некоторые из указанных процедур не существуют', 400);
    }


    const shift = await shiftRepository.update(shiftId, shiftDate, maxComplexity, availableProcedures);
    
    if (!shift) {
      throw new AppError('Смена не найдена', 404);
    }

    return shift;
  }


  async deleteShift(shiftId: string): Promise<void> {
    const hasAppointments = await shiftRepository.hasAppointments(shiftId);
    
    if (hasAppointments) {
      throw new AppError(
        'В смене есть записи на прием. Удаление невозможно. Сначала удалите или перенесите все записи.',
        400
      );
    }

    const deleted = await shiftRepository.delete(shiftId);
    
    if (!deleted) {
      throw new AppError('Смена не найдена', 404);
    }
  }
}

export default new ShiftService();
