import { query } from '../config/database';

export interface Procedure {
  procedure_id: string;
  procedure_name: string;
  complexity: number;
  created_at: Date;
}

export class ProcedureRepository {

  async findAll(): Promise<Procedure[]> {
    const sql = 'SELECT * FROM procedures ORDER BY procedure_name';
    const result = await query(sql);
    return result.rows;
  }

  async findById(procedureId: string): Promise<Procedure | null> {
    const sql = 'SELECT * FROM procedures WHERE procedure_id = $1';
    const result = await query(sql, [procedureId]);
    return result.rows[0] || null;
  }

  async create(procedureName: string, complexity: number): Promise<Procedure> {
    const sql = `
      INSERT INTO procedures (procedure_name, complexity)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await query(sql, [procedureName, complexity]);
    return result.rows[0];
  }

  async update(procedureId: string, procedureName: string, complexity: number): Promise<Procedure | null> {
    const sql = `
      UPDATE procedures
      SET procedure_name = $2, complexity = $3
      WHERE procedure_id = $1
      RETURNING *
    `;
    const result = await query(sql, [procedureId, procedureName, complexity]);
    return result.rows[0] || null;
  }

  async delete(procedureId: string): Promise<boolean> {
    const sql = 'DELETE FROM procedures WHERE procedure_id = $1';
    const result = await query(sql, [procedureId]);
    return (result.rowCount || 0) > 0;
  }

  async isUsedInAppointments(procedureId: string): Promise<{ isUsed: boolean; count: number }> {
    const sql = `
      SELECT COUNT(*) as count
      FROM appointments
      WHERE procedure_id = $1
    `;
    const result = await query(sql, [procedureId]);
    const count = parseInt(result.rows[0].count, 10);
    return {
      isUsed: count > 0,
      count,
    };
  }

  async isUsedInShifts(procedureId: string): Promise<{ isUsed: boolean; count: number }> {
    const sql = `
      SELECT COUNT(*) as count
      FROM shift_procedures
      WHERE procedure_id = $1
    `;
    const result = await query(sql, [procedureId]);
    const count = parseInt(result.rows[0].count, 10);
    return {
      isUsed: count > 0,
      count,
    };
  }

  async findByIds(procedureIds: string[]): Promise<Procedure[]> {
    if (procedureIds.length === 0) {
      return [];
    }
    
    const sql = 'SELECT * FROM procedures WHERE procedure_id = ANY($1)';
    const result = await query(sql, [procedureIds]);
    return result.rows;
  }
}

export default new ProcedureRepository();
