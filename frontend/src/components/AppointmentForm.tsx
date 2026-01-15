import React, { useState, useEffect } from 'react';
import type { AppointmentWithDetails, AppointmentFormData, ShiftWithDetails, Procedure } from '../types';

interface AppointmentFormProps {
  appointment?: AppointmentWithDetails;
  shifts: ShiftWithDetails[];
  procedures: Procedure[];
  onSubmit: (data: AppointmentFormData) => Promise<void>;
  onCancel: () => void;
}

const AppointmentForm: React.FC<AppointmentFormProps> = ({
  appointment,
  shifts,
  procedures,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<AppointmentFormData>(() => ({
    patient_name: appointment?.patient_name || '',
    shift_id: appointment?.shift_id || '',
    procedure_id: appointment?.procedure_id || '',
  }));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormData, string>>>({});
  const [availableProcedures, setAvailableProcedures] = useState<Procedure[]>([]);

  useEffect(() => {
    if (formData.shift_id) {
      const shift = shifts.find((s) => s.shift_id === formData.shift_id);
      if (shift) {
        const available = procedures.filter((p) =>
          shift.available_procedures.includes(p.procedure_id)
        );
        setAvailableProcedures(available);
        
        // Если выбранная процедура не доступна для смены, сбрасываем выбор
        if (formData.procedure_id && !shift.available_procedures.includes(formData.procedure_id)) {
          setFormData((prev) => ({ ...prev, procedure_id: '' }));
        }
      }
    } else {
      setAvailableProcedures([]);
    }
  }, [formData.shift_id, shifts, procedures, formData.procedure_id]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof AppointmentFormData, string>> = {};

    if (!formData.patient_name.trim()) {
      newErrors.patient_name = 'ФИО пациента обязательно';
    } else if (formData.patient_name.length > 200) {
      newErrors.patient_name = 'ФИО не может превышать 200 символов';
    }

    if (!formData.shift_id) {
      newErrors.shift_id = 'Выберите смену';
    }

    if (!formData.procedure_id) {
      newErrors.procedure_id = 'Выберите процедуру';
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

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getShiftInfo = (shift: ShiftWithDetails): string => {
    const available = shift.max_complexity - shift.current_complexity;
    return `${formatDate(shift.shift_date)} (доступно: ${available} сложности)`;
  };

  return (
    <>
      <div className="modal-body">
        <div className="form-group">
          <label htmlFor="patient_name" className="form-label required">
            ФИО пациента
          </label>
          <input
            type="text"
            id="patient_name"
            className="form-input"
            value={formData.patient_name}
            onChange={(e) =>
              setFormData({ ...formData, patient_name: e.target.value })
            }
            maxLength={200}
            disabled={loading}
          />
          {errors.patient_name && (
            <div className="form-error">{errors.patient_name}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="shift_id" className="form-label required">
            Смена
          </label>
          <select
            id="shift_id"
            className="form-select"
            value={formData.shift_id}
            onChange={(e) =>
              setFormData({ ...formData, shift_id: e.target.value })
            }
            disabled={loading || appointment !== undefined}
          >
            <option value="">Выберите смену</option>
            {shifts.map((shift) => (
              <option key={shift.shift_id} value={shift.shift_id}>
                {getShiftInfo(shift)}
              </option>
            ))}
          </select>
          {errors.shift_id && <div className="form-error">{errors.shift_id}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="procedure_id" className="form-label required">
            Процедура
          </label>
          <select
            id="procedure_id"
            className="form-select"
            value={formData.procedure_id}
            onChange={(e) =>
              setFormData({ ...formData, procedure_id: e.target.value })
            }
            disabled={loading || !formData.shift_id || appointment !== undefined}
          >
            <option value="">Выберите процедуру</option>
            {availableProcedures.map((procedure) => (
              <option key={procedure.procedure_id} value={procedure.procedure_id}>
                {procedure.procedure_name} (сложность: {procedure.complexity})
              </option>
            ))}
          </select>
          {errors.procedure_id && (
            <div className="form-error">{errors.procedure_id}</div>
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
        <button type="button" className="btn btn-primary" disabled={loading} onClick={handleSubmit}>
          {loading ? 'Сохранение...' : appointment ? 'Обновить' : 'Создать'}
        </button>
      </div>
    </>
  );
};

export default AppointmentForm;
