import React, { useState } from 'react';
import type { Procedure, ProcedureFormData } from '../types';
import { MAX_PROCEDURE_COMPLEXITY } from '../config/constants';

interface ProcedureFormProps {
  procedure?: Procedure;
  onSubmit: (data: ProcedureFormData) => Promise<void>;
  onCancel: () => void;
}

const ProcedureForm: React.FC<ProcedureFormProps> = ({
  procedure,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<ProcedureFormData>(() => ({
    procedure_name: procedure?.procedure_name || '',
    complexity: procedure?.complexity || 1,
  }));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ProcedureFormData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ProcedureFormData, string>> = {};

    if (!formData.procedure_name.trim()) {
      newErrors.procedure_name = 'Название процедуры обязательно';
    } else if (formData.procedure_name.length > 200) {
      newErrors.procedure_name = 'Название не может превышать 200 символов';
    }

    if (formData.complexity < 1 || formData.complexity > MAX_PROCEDURE_COMPLEXITY) {
      newErrors.complexity = `Сложность должна быть от 1 до ${MAX_PROCEDURE_COMPLEXITY}`;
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

  return (
    <>
      <div className="modal-body">
        <div className="form-group">
          <label htmlFor="procedure_name" className="form-label required">
            Название процедуры
          </label>
          <input
            type="text"
            id="procedure_name"
            className="form-input"
            value={formData.procedure_name}
            onChange={(e) =>
              setFormData({ ...formData, procedure_name: e.target.value })
            }
            maxLength={200}
            disabled={loading}
          />
          {errors.procedure_name && (
            <div className="form-error">{errors.procedure_name}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="complexity" className="form-label required">
            Сложность (от 1 до {MAX_PROCEDURE_COMPLEXITY})
          </label>
          <input
            type="number"
            id="complexity"
            className="form-input"
            value={formData.complexity}
            onChange={(e) =>
              setFormData({ ...formData, complexity: parseInt(e.target.value, 10) || 1 })
            }
            min={1}
            max={MAX_PROCEDURE_COMPLEXITY}
            disabled={loading}
          />
          {errors.complexity && (
            <div className="form-error">{errors.complexity}</div>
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
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? 'Сохранение...' : procedure ? 'Обновить' : 'Создать'}
        </button>
      </div>
    </>
  );
};

export default ProcedureForm;
