import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import ProcedureForm from '../components/ProcedureForm';
import { procedureApi } from '../services/api';
import type { Procedure, ProcedureFormData, Notification } from '../types';

interface ProcedureManagementProps {
  onNotification: (notification: Omit<Notification, 'id'>) => void;
}

const ProcedureManagement: React.FC<ProcedureManagementProps> = ({ onNotification }) => {
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProcedure, setEditingProcedure] = useState<Procedure | undefined>();

  const loadProcedures = async () => {
    try {
      setLoading(true);
      const data = await procedureApi.getAll();
      setProcedures(data);
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка загрузки процедур',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProcedures();
  }, []);

  const handleCreate = () => {
    setEditingProcedure(undefined);
    setModalOpen(true);
  };

  const handleEdit = (procedure: Procedure) => {
    setEditingProcedure(procedure);
    setModalOpen(true);
  };

  const handleSubmit = async (data: ProcedureFormData) => {
    try {
      if (editingProcedure) {
        await procedureApi.update(editingProcedure.procedure_id, data);
        onNotification({
          type: 'success',
          message: 'Процедура успешно обновлена',
        });
      } else {
        await procedureApi.create(data);
        onNotification({
          type: 'success',
          message: 'Процедура успешно создана',
        });
      }
      setModalOpen(false);
      loadProcedures();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка сохранения процедуры',
      });
      throw error;
    }
  };

  const handleDelete = async (procedure: Procedure) => {
    if (!confirm(`Вы уверены, что хотите удалить процедуру "${procedure.procedure_name}"?`)) {
      return;
    }

    try {
      await procedureApi.delete(procedure.procedure_id);
      onNotification({
        type: 'success',
        message: 'Процедура успешно удалена',
      });
      loadProcedures();
    } catch (error) {
      onNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Ошибка удаления процедуры',
      });
    }
  };

  if (loading) {
    return <div className="loading">Загрузка процедур...</div>;
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Управление процедурами</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Добавить процедуру
        </button>
      </div>

      {procedures.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">Нет процедур</div>
          <button className="btn btn-primary" onClick={handleCreate}>
            Добавить первую процедуру
          </button>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Сложность</th>
              <th style={{ width: '200px' }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {procedures.map((procedure) => (
              <tr key={procedure.procedure_id}>
                <td>{procedure.procedure_name}</td>
                <td>
                  <span className="badge badge-info">{procedure.complexity}</span>
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleEdit(procedure)}
                    style={{ marginRight: '8px' }}
                  >
                    Редактировать
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(procedure)}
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
        key={editingProcedure?.procedure_id || 'new'}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProcedure ? 'Редактировать процедуру' : 'Создать процедуру'}
      >
        <ProcedureForm
          procedure={editingProcedure}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default ProcedureManagement;
