import { useState } from 'react';
import ProcedureManagement from './pages/ProcedureManagement';
import ShiftManagement from './pages/ShiftManagement';
import AppointmentManagement from './pages/AppointmentManagement';
import { NotificationContainer } from './components/Notification';
import type { Notification } from './types';
import './styles/index.css';

type Page = 'procedures' | 'shifts' | 'appointments';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('shifts');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Date.now().toString();
    setNotifications((prev) => [...prev, { ...notification, id }]);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <>
      <header
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
          backdropFilter: 'blur(10px)',
          borderBottom: '2px solid rgba(16, 185, 129, 0.1)',
          padding: '0',
          marginBottom: '24px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: '80px',
            }}
          >
            <h1 style={{ 
              fontSize: '28px', 
              fontWeight: '700', 
              margin: 0,
              background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              🏥 Личный кабинет врача
            </h1>
            <nav
              style={{
                display: 'flex',
                gap: '8px',
              }}
            >
              <button
                className={`btn ${currentPage === 'procedures' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCurrentPage('procedures')}
              >
                Процедуры
              </button>
              <button
                className={`btn ${currentPage === 'shifts' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCurrentPage('shifts')}
              >
                Смены
              </button>
              <button
                className={`btn ${currentPage === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCurrentPage('appointments')}
              >
                Записи на прием
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="container">
        {currentPage === 'procedures' && (
          <ProcedureManagement onNotification={addNotification} />
        )}
        {currentPage === 'shifts' && (
          <ShiftManagement onNotification={addNotification} />
        )}
        {currentPage === 'appointments' && (
          <AppointmentManagement onNotification={addNotification} />
        )}
      </main>

      <NotificationContainer
        notifications={notifications}
        onClose={removeNotification}
      />
    </>
  );
}

export default App;
