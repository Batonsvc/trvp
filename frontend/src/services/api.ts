import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '../config/constants';
import type {
  Procedure,
  ProcedureFormData,
  Shift,
  ShiftWithDetails,
  ShiftFormData,
  Appointment,
  AppointmentWithDetails,
  AppointmentFormData,
  ApiResponse,
} from '../types';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});


function handleError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    if (axiosError.response?.data) {
      const errorData = axiosError.response.data;
      if (errorData.errors && errorData.errors.length > 0) {
        throw new Error(errorData.errors.map(e => e.message).join(', '));
      }
      throw new Error(errorData.message || 'Произошла ошибка');
    }
    throw new Error(axiosError.message || 'Ошибка сети');
  }
  throw new Error('Неизвестная ошибка');
}



export const procedureApi = {
  getAll: async () => {
    try {
      const response = await api.get<ApiResponse<Procedure[]>>('/procedures');
      return response.data.data || [];
    } catch (error) {
      return handleError(error);
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get<ApiResponse<Procedure>>(`/procedures/${id}`);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },


  create: async (data: ProcedureFormData) => {
    try {
      const response = await api.post<ApiResponse<Procedure>>('/procedures', data);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },


  update: async (id: string, data: ProcedureFormData) => {
    try {
      const response = await api.put<ApiResponse<Procedure>>(`/procedures/${id}`, data);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },


  delete: async (id: string) => {
    try {
      await api.delete(`/procedures/${id}`);
    } catch (error) {
      return handleError(error);
    }
  },
};



export const shiftApi = {
  getAll: async (fromDate?: Date, toDate?: Date) => {
    try {
      const params: Record<string, string> = {};
      if (fromDate) params.from_date = fromDate.toISOString().split('T')[0];
      if (toDate) params.to_date = toDate.toISOString().split('T')[0];

      const response = await api.get<ApiResponse<ShiftWithDetails[]>>('/shifts', { params });
      return response.data.data || [];
    } catch (error) {
      return handleError(error);
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get<ApiResponse<ShiftWithDetails>>(`/shifts/${id}`);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  create: async (data: ShiftFormData) => {
    try {
      const response = await api.post<ApiResponse<Shift>>('/shifts', data);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },


  update: async (id: string, data: ShiftFormData) => {
    try {
      const response = await api.put<ApiResponse<Shift>>(`/shifts/${id}`, data);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  delete: async (id: string) => {
    try {
      await api.delete(`/shifts/${id}`);
    } catch (error) {
      return handleError(error);
    }
  },
};

export const appointmentApi = {
  getAll: async (shiftId?: string) => {
    try {
      const params: Record<string, string> = {};
      if (shiftId) params.shift_id = shiftId;

      const response = await api.get<ApiResponse<AppointmentWithDetails[]>>('/appointments', { params });
      return response.data.data || [];
    } catch (error) {
      return handleError(error);
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get<ApiResponse<AppointmentWithDetails>>(`/appointments/${id}`);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  create: async (data: AppointmentFormData) => {
    try {
      const response = await api.post<ApiResponse<Appointment>>('/appointments', data);
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  update: async (id: string, patientName: string) => {
    try {
      const response = await api.put<ApiResponse<Appointment>>(`/appointments/${id}`, {
        patient_name: patientName,
      });
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  transfer: async (id: string, targetShiftId: string) => {
    try {
      const response = await api.post<ApiResponse<Appointment>>(`/appointments/${id}/transfer`, {
        target_shift_id: targetShiftId,
      });
      return response.data.data!;
    } catch (error) {
      return handleError(error);
    }
  },

  delete: async (id: string) => {
    try {
      await api.delete(`/appointments/${id}`);
    } catch (error) {
      return handleError(error);
    }
  },
};

export default api;
