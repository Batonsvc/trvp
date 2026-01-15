import appointmentRepository, { Appointment, AppointmentWithDetails } from '../repositories/appointmentRepository';
import shiftRepository from '../repositories/shiftRepository';
import procedureRepository from '../repositories/procedureRepository';
import { AppError } from '../middlewares/errorHandler';

export class AppointmentService {
  async getAllAppointments(shiftId?: string): Promise<AppointmentWithDetails[]> {
    return await appointmentRepository.findAllWithDetails(shiftId);
  }


  async getAppointmentById(appointmentId: string): Promise<AppointmentWithDetails> {
    const appointment = await appointmentRepository.findByIdWithDetails(appointmentId);
    
    if (!appointment) {
      throw new AppError('Запись не найдена', 404);
    }

    return appointment;
  }


  async createAppointment(patientName: string, shiftId: string, procedureId: string): Promise<Appointment> {
    if (!patientName || patientName.trim().length === 0) {
      throw new AppError('ФИО пациента не может быть пустым', 400);
    }

    if (patientName.length > 200) {
      throw new AppError('ФИО пациента не может превышать 200 символов', 400);
    }

    const shift = await shiftRepository.findByIdWithDetails(shiftId);
    if (!shift) {
      throw new AppError('Смена не найдена', 404);
    }

    const procedure = await procedureRepository.findById(procedureId);
    if (!procedure) {
      throw new AppError('Процедура не найдена', 404);
    }

    if (!shift.available_procedures.includes(procedureId)) {
      throw new AppError(
        `Процедура "${procedure.procedure_name}" недоступна для выбранной смены`,
        400
      );
    }

    const newComplexity = shift.current_complexity + procedure.complexity;
    if (newComplexity > shift.max_complexity) {
      const available = shift.max_complexity - shift.current_complexity;
      throw new AppError(
        `Невозможно добавить запись. Превышена максимальная сложность смены. ` +
        `Доступно: ${available}, требуется: ${procedure.complexity}`,
        400
      );
    }

    return await appointmentRepository.create(patientName.trim(), shiftId, procedureId);
  }


  async updateAppointment(appointmentId: string, patientName: string): Promise<Appointment> {
    // Проверяем существование записи
    const existingAppointment = await appointmentRepository.findById(appointmentId);
    if (!existingAppointment) {
      throw new AppError('Запись не найдена', 404);
    }


    if (!patientName || patientName.trim().length === 0) {
      throw new AppError('ФИО пациента не может быть пустым', 400);
    }

    if (patientName.length > 200) {
      throw new AppError('ФИО пациента не может превышать 200 символов', 400);
    }

    const appointment = await appointmentRepository.update(appointmentId, patientName.trim());
    
    if (!appointment) {
      throw new AppError('Запись не найдена', 404);
    }

    return appointment;
  }


  async transferAppointment(appointmentId: string, targetShiftId: string): Promise<Appointment> {
    const appointment = await appointmentRepository.findByIdWithDetails(appointmentId);
    if (!appointment) {
      throw new AppError('Запись не найдена', 404);
    }


    if (appointment.shift_id === targetShiftId) {
      throw new AppError('Запись уже находится в этой смене', 400);
    }

    const targetShift = await shiftRepository.findByIdWithDetails(targetShiftId);
    if (!targetShift) {
      throw new AppError('Целевая смена не найдена', 404);
    }


    if (!targetShift.available_procedures.includes(appointment.procedure_id)) {
      throw new AppError(
        `Процедура "${appointment.procedure_name}" недоступна для целевой смены`,
        400
      );
    }

    const newComplexity = targetShift.current_complexity + appointment.complexity;
    if (newComplexity > targetShift.max_complexity) {
      const available = targetShift.max_complexity - targetShift.current_complexity;
      throw new AppError(
        `Невозможно перенести запись. Превышена максимальная сложность целевой смены. ` +
        `Доступно: ${available}, требуется: ${appointment.complexity}`,
        400
      );
    }

    const transferredAppointment = await appointmentRepository.transfer(appointmentId, targetShiftId);
    
    if (!transferredAppointment) {
      throw new AppError('Запись не найдена', 404);
    }

    return transferredAppointment;
  }


  async deleteAppointment(appointmentId: string): Promise<void> {
    const deleted = await appointmentRepository.delete(appointmentId);
    
    if (!deleted) {
      throw new AppError('Запись не найдена', 404);
    }
  }
}

export default new AppointmentService();
