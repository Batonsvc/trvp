import React, { useState } from 'react';
import type { ShiftWithDetails, ShiftFormData, Procedure } from '../types';
import { DEFAULT_SHIFT_MAX_COMPLEXITY, MAX_PROCEDURE_COMPLEXITY } from '../config/constants';

interface ShiftFormProps {
  shift?: ShiftWithDetails;
  procedures: Procedure[];
  onSubmit: (data: ShiftFormData) => Promise<void>;
  onCancel: () => void;
}

const ShiftForm: React.FC<ShiftFormProps> = ({
  shift,
  procedures,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<ShiftFormData>(() => ({
    shift_date: shift ? shift.shift_date.split('T')[0] : '',
    max_complexity: shift?.max_complexity || DEFAULT_SHIFT_MAX_COMPLEXITY,
    available_procedures: shift?.available_procedures || [],
  }));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ShiftFormData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ShiftFormData, string>> = {};

    if (!formData.shift_date) {
      newErrors.shift_date = 'Дата смены обязательна';
    } else {
      const selectedDate = new Date(formData.shift_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.shift_date = 'Дата смены не может быть в прошлом';
      }
    }

    if (formData.max_complexity <= 0) {
      newErrors.max_complexity = 'Максимальная сложность должна быть положительным числом';
    } else if (formData.max_complexity <= MAX_PROCEDURE_COMPLEXITY) {
      newErrors.max_complexity = `Максимальная сложность смены должна быть больше ${MAX_PROCEDURE_COMPLEXITY}`;
    }

    if (formData.available_procedures.length === 0) {
      newErrors.available_procedures = 'Необходимо выбрать хотя бы одну процедуру';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleProcedureToggle = (procedureId: string) => {
    setFormData((prev) => ({
      ...prev,
      available_procedures: prev.available_procedures.includes(procedureId)
        ? prev.available_procedures.filter((id) => id !== procedureId)
        : [...prev.available_procedures, procedureId],
    }));
  };

  return (
    <>
      <div className="modal-body">
        <div className="form-group">
          <label htmlFor="shift_date" className="form-label required">
            Дата смены
          </label>
          <input
            type="date"
            id="shift_date"
            className="form-input"
            value={formData.shift_date}
            onChange={(e) =>
              setFormData({ ...formData, shift_date: e.target.value })
            }
            disabled={loading}
          />
          {errors.shift_date && (
            <div className="form-error">{errors.shift_date}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="max_complexity" className="form-label required">
            Максимальная сложность смены
          </label>
          <input
            type="number"
            id="max_complexity"
            className="form-input"
            value={formData.max_complexity}
            onChange={(e) =>
              setFormData({ ...formData, max_complexity: parseInt(e.target.value, 10) || 0 })
            }
            min={MAX_PROCEDURE_COMPLEXITY + 1}
            disabled={loading}
          />
          {errors.max_complexity && (
            <div className="form-error">{errors.max_complexity}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label required">
            Доступные процедуры
          </label>
          {procedures.length === 0 ? (
            <div className="text-muted">
              Нет доступных процедур. Сначала создайте процедуры.
            </div>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '10px' }}>
              {procedures.map((procedure) => (
                <div key={procedure.procedure_id} style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.available_procedures.includes(procedure.procedure_id)}
                      onChange={() => handleProcedureToggle(procedure.procedure_id)}
                      disabled={loading}
                      style={{ marginRight: '8px' }}
                    />
                    <span>{procedure.procedure_name}</span>
                    <span className="badge badge-info" style={{ marginLeft: '8px' }}>
                      {procedure.complexity}
                    </span>
                  </label>
                </div>
              ))}
            </div>
          )}
          {errors.available_procedures && (
            <div className="form-error">{errors.available_procedures}</div>
          )}
        </div>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Отмена
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || procedures.length === 0}
          onClick={handleSubmit}
        >
          {loading ? 'Сохранение...' : shift ? 'Обновить' : 'Создать'}
        </button>
      </div>
    </>
  );
};

export default ShiftForm;
