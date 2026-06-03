const API_BASE = 'http://localhost:5000/api';

export const api = {
  // Students
  getStudents: async () => {
    const res = await fetch(`${API_BASE}/students`);
    if (!res.ok) throw new Error('Failed to fetch students');
    return res.json();
  },
  createStudent: async (data) => {
    const res = await fetch(`${API_BASE}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to create student');
    }
    return res.json();
  },
  updateStudent: async (id, data) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to update student');
    }
    return res.json();
  },
  deleteStudent: async (id) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete student');
    return res.json();
  },

  // Meetings
  getTodayMeetings: async () => {
    const res = await fetch(`${API_BASE}/meetings/today`);
    if (!res.ok) throw new Error('Failed to fetch today\'s meetings');
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/meetings/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
  updateMeetingStatus: async (id, status, rescheduledTime) => {
    const res = await fetch(`${API_BASE}/meetings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, rescheduledTime }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to update meeting status');
    }
    return res.json();
  },
  getHistory: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.studentId) params.append('studentId', filters.studentId);
    if (filters.status) params.append('status', filters.status);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const res = await fetch(`${API_BASE}/meetings/history?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  // Holidays
  getHolidays: async () => {
    const res = await fetch(`${API_BASE}/holidays`);
    if (!res.ok) throw new Error('Failed to fetch holidays');
    return res.json();
  },
  addHoliday: async (data) => {
    const res = await fetch(`${API_BASE}/holidays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to add holiday');
    }
    return res.json();
  },
  deleteHoliday: async (id) => {
    const res = await fetch(`${API_BASE}/holidays/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete holiday');
    return res.json();
  },
};
