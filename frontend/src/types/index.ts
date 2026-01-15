
export interface Procedure {
  procedure_id: string;
  procedure_name: string;
  complexity: number;
  created_at: string;
}

export interface Shift {
  shift_id: string;
  shift_date: string;
  max_complexity: number;
  created_at: string;
}


export interface ShiftWithDetails extends Shift {
  current_complexity: number;
  available_procedures: string[];
  appointments_count: number;
}


export interface Appointment {
  appointment_id: string;
  patient_name: string;
  shift_id: string;
  procedure_id: string;
  created_at: string;
}


export interface AppointmentWithDetails extends Appointment {
  shift_date: string;
  procedure_name: string;
  complexity: number;
}


export interface ProcedureFormData {
  procedure_name: string;
  complexity: number;
}

export interface ShiftFormData {
  shift_date: string;
  max_complexity: number;
  available_procedures: string[];
}

export interface AppointmentFormData {
  patient_name: string;
  shift_id: string;
  procedure_id: string;
}


export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field?: string; message: string }>;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
}
