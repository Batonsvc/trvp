import React, { useState } from 'react';
import type { ShiftWithDetails } from '../types';

interface TransferModalProps {
  currentShiftId: string;
  shifts: ShiftWithDetails[];
  onTransfer: (targetShiftId: string) => Promise<void>;
  onCancel: () => void;
}

const TransferModal: React.FC<TransferModalProps> = ({
  currentShiftId,
  shifts,
  onTransfer,
  onCancel,
}) => {
  const [targetShiftId, setTargetShiftId] = useState('');
  const [loading, setLoading] = useState(false);

  const availableShifts = shifts.filter((shift) => shift.shift_id !== currentShiftId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetShiftId) {
      return;
    }

    setLoading(true);
    try {
      await onTransfer(targetShiftId);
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
          <label htmlFor="target_shift" className="form-label required">
            Целевая смена
          </label>
          <select
            id="target_shift"
            className="form-select"
            value={targetShiftId}
            onChange={(e) => setTargetShiftId(e.target.value)}
            disabled={loading}
          >
            <option value="">Выберите смену</option>
            {availableShifts.map((shift) => (
              <option key={shift.shift_id} value={shift.shift_id}>
                {getShiftInfo(shift)}
              </option>
            ))}
          </select>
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
          disabled={loading || !targetShiftId}
          onClick={handleSubmit}
        >
          {loading ? 'Перенос...' : 'Перенести'}
        </button>
      </div>
    </>
  );
};

export default TransferModal;
