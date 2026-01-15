import { query } from '../config/database';

export interface Appointment {
  appointment_id: string;
  patient_name: string;
  shift_id: string;
  procedure_id: string;
  created_at: Date;
}

export interface AppointmentWithDetails extends Appointment {
  shift_date: Date;
  procedure_name: string;
  complexity: number;
}

export class AppointmentRepository {
  async findAllWithDetails(shiftId?: string): Promise<AppointmentWithDetails[]> {
    let sql = `
      SELECT 
        a.appointment_id,
        a.patient_name,
        a.shift_id,
        a.procedure_id,
        a.created_at,
        s.shift_date,
        p.procedure_name,
        p.complexity
      FROM appointments a
      JOIN shifts s ON a.shift_id = s.shift_id
      JOIN procedures p ON a.procedure_id = p.procedure_id
    `;

    const params: unknown[] = [];

    if (shiftId) {
      params.push(shiftId);
      sql += ` WHERE a.shift_id = $${params.length}`;
    }

    sql += ' ORDER BY s.shift_date, a.created_at';

    const result = await query(sql, params);
    return result.rows;
  }

  async findById(appointmentId: string): Promise<Appointment | null> {
    const sql = 'SELECT * FROM appointments WHERE appointment_id = $1';
    const result = await query(sql, [appointmentId]);
    return result.rows[0] || null;
  }

  async findByIdWithDetails(appointmentId: string): Promise<AppointmentWithDetails | null> {
    const sql = `
      SELECT 
        a.appointment_id,
        a.patient_name,
        a.shift_id,
        a.procedure_id,
        a.created_at,
        s.shift_date,
        p.procedure_name,
        p.complexity
      FROM appointments a
      JOIN shifts s ON a.shift_id = s.shift_id
      JOIN procedures p ON a.procedure_id = p.procedure_id
      WHERE a.appointment_id = $1
    `;
    const result = await query(sql, [appointmentId]);
    return result.rows[0] || null;
  }

  async create(patientName: string, shiftId: string, procedureId: string): Promise<Appointment> {
    const sql = `
      INSERT INTO appointments (patient_name, shift_id, procedure_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await query(sql, [patientName, shiftId, procedureId]);
    return result.rows[0];
  }

  async update(appointmentId: string, patientName: string): Promise<Appointment | null> {
    const sql = `
      UPDATE appointments
      SET patient_name = $2
      WHERE appointment_id = $1
      RETURNING *
    `;
    const result = await query(sql, [appointmentId, patientName]);
    return result.rows[0] || null;
  }

  async transfer(appointmentId: string, targetShiftId: string): Promise<Appointment | null> {
    const sql = `
      UPDATE appointments
      SET shift_id = $2
      WHERE appointment_id = $1
      RETURNING *
    `;
    const result = await query(sql, [appointmentId, targetShiftId]);
    return result.rows[0] || null;
  }


  async delete(appointmentId: string): Promise<boolean> {
    const sql = 'DELETE FROM appointments WHERE appointment_id = $1';
    const result = await query(sql, [appointmentId]);
    return (result.rowCount || 0) > 0;
  }
}

export default new AppointmentRepository();
