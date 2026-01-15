import { query, pool } from '../config/database';

export interface Shift {
  shift_id: string;
  shift_date: Date;
  max_complexity: number;
  created_at: Date;
}

export interface ShiftWithDetails extends Shift {
  current_complexity: number;
  available_procedures: string[];
  appointments_count: number;
}

export class ShiftRepository {

  async findAllWithDetails(fromDate?: Date, toDate?: Date): Promise<ShiftWithDetails[]> {
    let sql = `
      SELECT 
        s.shift_id,
        s.shift_date,
        s.max_complexity,
        s.created_at,
        COALESCE(
          (SELECT SUM(p.complexity) 
           FROM appointments a 
           JOIN procedures p ON a.procedure_id = p.procedure_id 
           WHERE a.shift_id = s.shift_id), 
          0
        ) as current_complexity,
        (SELECT COUNT(*) 
         FROM appointments a 
         WHERE a.shift_id = s.shift_id) as appointments_count,
        ARRAY(
          SELECT sp.procedure_id 
          FROM shift_procedures sp 
          WHERE sp.shift_id = s.shift_id
        ) as available_procedures
      FROM shifts s
    `;

    const params: unknown[] = [];
    const conditions: string[] = [];

    if (fromDate) {
      params.push(fromDate);
      conditions.push(`s.shift_date >= $${params.length}`);
    }

    if (toDate) {
      params.push(toDate);
      conditions.push(`s.shift_date <= $${params.length}`);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    sql += ` ORDER BY s.shift_date`;

    const result = await query(sql, params);
    return result.rows.map((row) => ({
      ...row,
      current_complexity: parseInt(row.current_complexity, 10),
      appointments_count: parseInt(row.appointments_count, 10),
      available_procedures: row.available_procedures || [],
    }));
  }

  async findByIdWithDetails(shiftId: string): Promise<ShiftWithDetails | null> {
    const sql = `
      SELECT 
        s.shift_id,
        s.shift_date,
        s.max_complexity,
        s.created_at,
        COALESCE(
          (SELECT SUM(p.complexity) 
           FROM appointments a 
           JOIN procedures p ON a.procedure_id = p.procedure_id 
           WHERE a.shift_id = s.shift_id), 
          0
        ) as current_complexity,
        (SELECT COUNT(*) 
         FROM appointments a 
         WHERE a.shift_id = s.shift_id) as appointments_count,
        ARRAY(
          SELECT sp.procedure_id 
          FROM shift_procedures sp 
          WHERE sp.shift_id = s.shift_id
        ) as available_procedures
      FROM shifts s
      WHERE s.shift_id = $1
    `;

    const result = await query(sql, [shiftId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      ...row,
      current_complexity: parseInt(row.current_complexity, 10),
      appointments_count: parseInt(row.appointments_count, 10),
      available_procedures: row.available_procedures || [],
    };
  }

  async findById(shiftId: string): Promise<Shift | null> {
    const sql = 'SELECT * FROM shifts WHERE shift_id = $1';
    const result = await query(sql, [shiftId]);
    return result.rows[0] || null;
  }


  async create(shiftDate: Date, maxComplexity: number, availableProcedures: string[]): Promise<Shift> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const insertShiftSql = `
        INSERT INTO shifts (shift_date, max_complexity)
        VALUES ($1, $2)
        RETURNING *
      `;
      const shiftResult = await client.query(insertShiftSql, [shiftDate, maxComplexity]);
      const shift = shiftResult.rows[0];

      if (availableProcedures.length > 0) {
        const insertProceduresSql = `
          INSERT INTO shift_procedures (shift_id, procedure_id)
          SELECT $1, unnest($2::uuid[])
        `;
        await client.query(insertProceduresSql, [shift.shift_id, availableProcedures]);
      }

      await client.query('COMMIT');
      return shift;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async update(shiftId: string, shiftDate: Date, maxComplexity: number, availableProcedures: string[]): Promise<Shift | null> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const updateShiftSql = `
        UPDATE shifts
        SET shift_date = $2, max_complexity = $3
        WHERE shift_id = $1
        RETURNING *
      `;
      const shiftResult = await client.query(updateShiftSql, [shiftId, shiftDate, maxComplexity]);

      if (shiftResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      const deleteProceduresSql = 'DELETE FROM shift_procedures WHERE shift_id = $1';
      await client.query(deleteProceduresSql, [shiftId]);

      if (availableProcedures.length > 0) {
        const insertProceduresSql = `
          INSERT INTO shift_procedures (shift_id, procedure_id)
          SELECT $1, unnest($2::uuid[])
        `;
        await client.query(insertProceduresSql, [shiftId, availableProcedures]);
      }

      await client.query('COMMIT');
      return shiftResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async delete(shiftId: string): Promise<boolean> {
    const sql = 'DELETE FROM shifts WHERE shift_id = $1';
    const result = await query(sql, [shiftId]);
    return (result.rowCount || 0) > 0;
  }

  async getAvailableProcedures(shiftId: string): Promise<string[]> {
    const sql = `
      SELECT procedure_id
      FROM shift_procedures
      WHERE shift_id = $1
    `;
    const result = await query(sql, [shiftId]);
    return result.rows.map((row) => row.procedure_id);
  }


  async getCurrentComplexity(shiftId: string): Promise<number> {
    const sql = `
      SELECT COALESCE(SUM(p.complexity), 0) as current_complexity
      FROM appointments a
      JOIN procedures p ON a.procedure_id = p.procedure_id
      WHERE a.shift_id = $1
    `;
    const result = await query(sql, [shiftId]);
    return parseInt(result.rows[0].current_complexity, 10);
  }


  async hasAppointments(shiftId: string): Promise<boolean> {
    const sql = `
      SELECT EXISTS(SELECT 1 FROM appointments WHERE shift_id = $1) as has_appointments
    `;
    const result = await query(sql, [shiftId]);
    return result.rows[0].has_appointments;
  }
}

export default new ShiftRepository();
