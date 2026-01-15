import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import AppointmentForm from '../components/AppointmentForm';
import TransferModal from '../components/TransferModal';
import { appointmentApi, shiftApi, procedureApi } from '../services/api';
import type {
  AppointmentWithDetails,
  AppointmentFormData,
  ShiftWithDetails,
  Procedure,
  Notification,
} from '../types';

interface AppointmentManagementProps {
  onNotification: (notification: Omit<Notification, 'id'>) => void;
}

const AppointmentManagement: React.FC<AppointmentManagementProps> = ({
  onNotification,
}) => {
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [shifts, setShifts] = useState<ShiftWithDetails[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<AppointmentWithDetails | undefined>();
  const [transferringAppointment, setTransferringAppointment] = useState<AppointmentWithDetails | undefined>();

  const loadData = async () => {
    try {
      setLoading(true);
      const [appointmentsData, shiftsData, proceduresData] = await Promise.all([
        appointmentApi.getAll(),
        shiftApi.getAll(),
        procedureApi.getAll(),
      ]);
      setAppointments(appointmentsData);
      setShifts(shiftsData);
      setProcedures(proceduresData);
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
    setEditingAppointment(undefined);
    setModalOpen(true);
  };

  const handleEdit = (appointment: AppointmentWithDetails) => {
    setEditingAppointment(appointment);
    setModalOpen(true);
  };

  const handleSubmit = async (data: AppointmentFormData) => {
    try {
      if (editingAppointment) {
        await appointmentApi.update(editingAppointment.appointment_id, data.patient_name);
        onNotification({
          type: 'success',
          message: 'Запись успешно обновлена',
        });
      } else {
        await appointmentApi.create(data);
        onNotification({
          type: 'success',
          message: 'Запись успешно создана',
        });
      }
      setModalOpen(false);
      loadData();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка сохранения записи',
      });
      throw error;
    }
  };

  const handleTransfer = (appointment: AppointmentWithDetails) => {
    setTransferringAppointment(appointment);
    setTransferModalOpen(true);
  };

  const handleTransferSubmit = async (targetShiftId: string) => {
    if (!transferringAppointment) return;

    try {
      await appointmentApi.transfer(transferringAppointment.appointment_id, targetShiftId);
      onNotification({
        type: 'success',
        message: 'Запись успешно перенесена',
      });
      setTransferModalOpen(false);
      loadData();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка переноса записи',
      });
      throw error;
    }
  };

  const handleDelete = async (appointment: AppointmentWithDetails) => {
    if (!confirm(`Вы уверены, что хотите удалить запись для пациента "${appointment.patient_name}"?`)) {
      return;
    }

    try {
      await appointmentApi.delete(appointment.appointment_id);
      onNotification({
        type: 'success',
        message: 'Запись успешно удалена',
      });
      loadData();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка удаления записи',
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

  if (loading) {
    return <div className="loading">Загрузка записей...</div>;
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Управление записями на прием</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Добавить запись
        </button>
      </div>

      {appointments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">Нет записей</div>
          <button className="btn btn-primary" onClick={handleCreate}>
            Добавить первую запись
          </button>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>ФИО пациента</th>
              <th>Дата смены</th>
              <th>Процедура</th>
              <th>Сложность</th>
              <th style={{ width: '300px' }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.appointment_id}>
                <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{appointment.appointment_id}</td>
                <td>{appointment.patient_name}</td>
                <td>{formatDate(appointment.shift_date)}</td>
                <td>{appointment.procedure_name}</td>
                <td>
                  <span className="badge badge-info">{appointment.complexity}</span>
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleEdit(appointment)}
                    style={{ marginRight: '8px' }}
                  >
                    Редактировать
                  </button>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleTransfer(appointment)}
                    style={{ marginRight: '8px' }}
                  >
                    Перенести
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(appointment)}
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        key={editingAppointment?.appointment_id || 'new'}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAppointment ? 'Редактировать запись' : 'Создать запись'}
      >
        <AppointmentForm
          appointment={editingAppointment}
          shifts={shifts}
          procedures={procedures}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <Modal
        key={transferringAppointment?.appointment_id || 'transfer'}
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Перенос записи"
      >
        {transferringAppointment && (
          <TransferModal
            currentShiftId={transferringAppointment.shift_id}
            shifts={shifts}
            onTransfer={handleTransferSubmit}
            onCancel={() => setTransferModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
};

export default AppointmentManagement;
