import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { UserPlus, Pencil, Trash2, ShieldAlert, Check, X } from 'lucide-react';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const defaultSchedule = {
    monday: { morning: '09:00', evening: '17:00' },
    tuesday: { morning: '09:00', evening: '17:00' },
    wednesday: { morning: '09:00', evening: '17:00' },
    thursday: { morning: '09:00', evening: '17:00' },
    friday: { morning: '09:00', evening: '17:00' },
  };

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    teamLeadPhone: '',
    schedule: defaultSchedule,
    isActive: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await api.getStudents();
      setStudents(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not load student directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleScheduleChange = (day, slot, value) => {
    setFormData((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          ...prev.schedule[day],
          [slot]: value
        }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateStudent(editingId, formData);
      } else {
        await api.createStudent(formData);
      }
      // Reset form
      handleCancel();
      fetchStudents();
    } catch (err) {
      alert(err.message || 'Error processing request');
    }
  };

  const handleEdit = (student) => {
    setEditingId(student._id);
    
    // If student has new schedule format, use it. Otherwise, build from old flat format.
    let studentSchedule = student.schedule;
    if (!studentSchedule) {
      const mt = student.morningTime || '09:00';
      const et = student.eveningTime || '17:00';
      studentSchedule = {
        monday: { morning: mt, evening: et },
        tuesday: { morning: mt, evening: et },
        wednesday: { morning: mt, evening: et },
        thursday: { morning: mt, evening: et },
        friday: { morning: mt, evening: et },
      };
    }

    setFormData({
      name: student.name,
      email: student.email,
      teamLeadPhone: student.teamLeadPhone ? student.teamLeadPhone.join(', ') : '',
      schedule: studentSchedule,
      isActive: student.isActive,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student and their configurations?')) return;
    try {
      await api.deleteStudent(id);
      fetchStudents();
    } catch (err) {
      alert(err.message || 'Error deleting student');
    }
  };

  const toggleActiveStatus = async (student) => {
    try {
      await api.updateStudent(student._id, { isActive: !student.isActive });
      fetchStudents();
    } catch (err) {
      alert(err.message || 'Error updating status');
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      name: '',
      email: '',
      teamLeadPhone: '',
      schedule: defaultSchedule,
      isActive: true,
    });
    setShowForm(false);
  };

  const renderScheduleBadge = (student, type) => {
    if (!student.schedule) {
      return type === 'morning' ? student.morningTime : student.eveningTime;
    }
    
    // Check if all days are identical
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const firstVal = student.schedule['monday'][type];
    const isUniform = days.every(d => student.schedule[d][type] === firstVal);
    
    if (isUniform) {
      return `${firstVal} (Mon-Fri)`;
    }
    return 'Custom Weekly';
  };

  if (loading && students.length === 0) {
    return <div className="empty-state"><p>Loading student directory...</p></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <header className="page-header">
        <div className="header-title-area">
          <h1>Student Directory</h1>
          <p>Register team students, configure daily slots, and manage active statuses.</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => {
            if (showForm) handleCancel();
            else setShowForm(true);
          }}
          id="toggle-student-form-btn"
        >
          <UserPlus size={16} />
          {showForm ? 'Close Editor' : 'Register Student'}
        </button>
      </header>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#ef4444', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Editor Form Panel */}
      {showForm && (
        <section className="panel-card" id="student-editor-form">
          <h2 className="panel-title">
            <UserPlus size={18} color="var(--primary)" />
            {editingId ? 'Edit Student Details' : 'Register New Student'}
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="student-name">Full Name</label>
                <input 
                  type="text" 
                  id="student-name"
                  name="name" 
                  className="form-control" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required 
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-email">Email Address</label>
                <input 
                  type="email" 
                  id="student-email"
                  name="email" 
                  className="form-control" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                  placeholder="e.g. john@university.edu"
                />
              </div>

              <div className="form-group">
                <label htmlFor="team-lead-phone">Team Lead Phone(s) for SMS</label>
                <input 
                  type="text" 
                  id="team-lead-phone"
                  name="teamLeadPhone" 
                  className="form-control" 
                  value={formData.teamLeadPhone} 
                  onChange={handleChange} 
                  placeholder="e.g. +94703101014, +94750662237"
                />
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', display: 'block' }}>
                  Enter in E.164 format. Separate multiple numbers with commas.
                </span>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Weekly Schedule</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => (
                    <div key={day} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr', gap: '15px', alignItems: 'center' }}>
                      <span style={{ textTransform: 'capitalize', fontSize: '14px', fontWeight: '500', color: 'var(--text-secondary)' }}>{day}</span>
                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Morning</label>
                        <input 
                          type="time" 
                          className="form-control" 
                          value={formData.schedule[day].morning} 
                          onChange={(e) => handleScheduleChange(day, 'morning', e.target.value)} 
                          required
                          style={{ padding: '6px 12px', height: 'auto', background: 'rgba(26, 21, 44, 0.4)' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Evening</label>
                        <input 
                          type="time" 
                          className="form-control" 
                          value={formData.schedule[day].evening} 
                          onChange={(e) => handleScheduleChange(day, 'evening', e.target.value)} 
                          required
                          style={{ padding: '6px 12px', height: 'auto', background: 'rgba(26, 21, 44, 0.4)' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input 
                type="checkbox" 
                id="isActive"
                name="isActive" 
                checked={formData.isActive}
                onChange={handleChange}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
              />
              <label htmlFor="isActive" style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', cursor: 'pointer' }}>
                Enable Active Scheduling & Alerts
              </label>
            </div>

            <div className="form-row-actions">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                id="submit-student-btn"
              >
                {editingId ? 'Save Changes' : 'Register Student'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Directory Table Grid */}
      <section className="panel-card" id="student-directory-panel">
        <h2 className="panel-title">Active Roster ({students.length})</h2>

        {students.length === 0 ? (
          <div className="empty-state">
            <ShieldAlert className="empty-state-icon" size={40} />
            <p>No students registered.</p>
            <span style={{ fontSize: '13px', color: '#6b6c7a' }}>
              Click "Register Student" above to build your team schedule.
            </span>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table" id="students-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>SMS Numbers</th>
                  <th>Morning Meeting</th>
                  <th>Evening Meeting</th>
                  <th>Alerting State</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id} id={`student-row-${student._id}`}>
                    <td style={{ fontWeight: '600' }}>{student.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      {student.teamLeadPhone && student.teamLeadPhone.length > 0
                        ? student.teamLeadPhone.join(', ')
                        : <span style={{ color: '#6b6c7a', fontStyle: 'italic' }}>Not set</span>}
                    </td>
                    <td>
                      <span className="status-badge pending" style={{ background: 'rgba(139, 92, 246, 0.08)', color: 'var(--primary)' }}>
                        {renderScheduleBadge(student, 'morning')}
                      </span>
                    </td>
                    <td>
                      <span className="status-badge pending" style={{ background: 'rgba(6, 182, 212, 0.08)', color: 'var(--secondary)' }}>
                        {renderScheduleBadge(student, 'evening')}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActiveStatus(student)}
                        className={`status-badge ${student.isActive ? 'completed' : 'missed'}`}
                        style={{ border: 'none', cursor: 'pointer', padding: '4px 12px' }}
                        title="Click to toggle notifications"
                        id={`toggle-active-${student._id}`}
                      >
                        {student.isActive ? 'Active' : 'Muted'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-icon"
                          onClick={() => handleEdit(student)}
                          title="Edit student"
                          id={`edit-student-${student._id}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn btn-secondary btn-icon danger"
                          onClick={() => handleDelete(student._id)}
                          title="Delete student"
                          id={`delete-student-${student._id}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Students;
