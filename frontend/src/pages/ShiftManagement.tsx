import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import ShiftForm from '../components/ShiftForm';
import { shiftApi, procedureApi, appointmentApi } from '../services/api';
import type { ShiftWithDetails, ShiftFormData, Procedure, AppointmentWithDetails, Notification } from '../types';

interface ShiftManagementProps {
  onNotification: (notification: Omit<Notification, 'id'>) => void;
}

const ShiftManagement: React.FC<ShiftManagementProps> = ({ onNotification }) => {
  const [shifts, setShifts] = useState<ShiftWithDetails[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftWithDetails | undefined>();
  const [expandedShiftId, setExpandedShiftId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [shiftsData, proceduresData, appointmentsData] = await Promise.all([
        shiftApi.getAll(),
        procedureApi.getAll(),
        appointmentApi.getAll(),
      ]);
      setShifts(shiftsData);
      setProcedures(proceduresData);
      setAppointments(appointmentsData);
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка загрузки данных',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = () => {
    setEditingShift(undefined);
    setModalOpen(true);
  };

  const handleEdit = (shift: ShiftWithDetails) => {
    setEditingShift(shift);
    setModalOpen(true);
  };

  const handleSubmit = async (data: ShiftFormData) => {
    try {
      if (editingShift) {
        await shiftApi.update(editingShift.shift_id, data);
        onNotification({
          type: 'success',
          message: 'Смена успешно обновлена',
        });
      } else {
        await shiftApi.create(data);
        onNotification({
          type: 'success',
          message: 'Смена успешно создана',
        });
      }
      setModalOpen(false);
      loadData();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка сохранения смены',
      });
      throw error;
    }
  };

  const handleDelete = async (shift: ShiftWithDetails) => {
    if (!confirm(`Вы уверены, что хотите удалить смену от ${formatDate(shift.shift_date)}?`)) {
      return;
    }

    try {
      await shiftApi.delete(shift.shift_id);
      onNotification({
        type: 'success',
        message: 'Смена успешно удалена',
      });
      loadData();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка удаления смены',
      });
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

  const getProgressBarClass = (current: number, max: number): string => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'danger';
    if (percentage >= 70) return 'warning';
    return 'success';
  };

  const getShiftAppointments = (shiftId: string): AppointmentWithDetails[] => {
    return appointments.filter((app) => app.shift_id === shiftId);
  };

  if (loading) {
    return <div className="loading">Загрузка смен...</div>;
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Управление сменами</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Добавить смену
        </button>
      </div>

      {shifts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <div className="empty-state-text">Нет смен</div>
          <button className="btn btn-primary" onClick={handleCreate}>
            Добавить первую смену
          </button>
        </div>
      ) : (
        <div>
          {shifts.map((shift) => {
            const shiftAppointments = getShiftAppointments(shift.shift_id);
            const isExpanded = expandedShiftId === shift.shift_id;
            const percentage = (shift.current_complexity / shift.max_complexity) * 100;

            return (
              <div
                key={shift.shift_id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  marginBottom: '16px',
                  padding: '16px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 8px 0' }}>
                      Смена {formatDate(shift.shift_date)}
                    </h3>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '14px', color: 'var(--text-muted)' }}>
                      <span>ID: {shift.shift_id}</span>
                      <span>Записей: {shift.appointments_count}</span>
                      <span>
                        Доступно процедур: {shift.available_procedures.length}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => setExpandedShiftId(isExpanded ? null : shift.shift_id)}
                    >
                      {isExpanded ? 'Свернуть' : 'Развернуть'}
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleEdit(shift)}
                    >
                      Редактировать
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(shift)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Загрузка смены: {shift.current_complexity} / {shift.max_complexity} ({percentage.toFixed(0)}%)
                  </div>
                  <div className="progress">
                    <div
                      className={`progress-bar ${getProgressBarClass(shift.current_complexity, shift.max_complexity)}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    >
                      {percentage >= 10 && `${percentage.toFixed(0)}%`}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '16px' }}>
                    <h4 style={{ marginBottom: '12px', fontSize: '16px' }}>
                      Доступные процедуры:
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                      {shift.available_procedures.map((procId) => {
                        const proc = procedures.find((p) => p.procedure_id === procId);
                        return proc ? (
                          <div
                            key={procId}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: 'var(--light-bg)',
                              borderRadius: '4px',
                              fontSize: '14px',
                            }}
                          >
                            {proc.procedure_name}{' '}
                            <span className="badge badge-info">{proc.complexity}</span>
                          </div>
                        ) : null;
                      })}
                    </div>

                    {shiftAppointments.length > 0 && (
                      <>
                        <h4 style={{ marginBottom: '12px', fontSize: '16px' }}>
                          Записи на прием:
                        </h4>
                        <table className="table">
                          <thead>
                            <tr>
                              <th>ФИО пациента</th>
                              <th>Процедура</th>
                              <th>Сложность</th>
                            </tr>
                          </thead>
                          <tbody>
                            {shiftAppointments.map((appointment) => (
                              <tr key={appointment.appointment_id}>
                                <td>{appointment.patient_name}</td>
                                <td>{appointment.procedure_name}</td>
                                <td>
                                  <span className="badge badge-info">
                                    {appointment.complexity}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        key={editingShift?.shift_id || 'new'}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingShift ? 'Редактировать смену' : 'Создать смену'}
      >
        <ShiftForm
          shift={editingShift}
          procedures={procedures}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default ShiftManagement;
