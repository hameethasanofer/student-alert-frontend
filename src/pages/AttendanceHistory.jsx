import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { ClipboardList, Filter, Search, Award } from 'lucide-react';

const AttendanceHistory = () => {
  const [history, setHistory] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    studentId: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const historyData = await api.getHistory(filters);
      const studentData = await api.getStudents();
      const statsData = await api.getStats();
      
      setHistory(historyData);
      setStudents(studentData);
      setStats(statsData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not load historical log files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleClearFilters = () => {
    setFilters({
      studentId: '',
      status: '',
      startDate: '',
      endDate: '',
    });
    // Can't rely on state updating synchronously, so fetch with empty object
    api.getHistory({}).then((data) => {
      setHistory(data);
    });
  };

  if (loading && history.length === 0) {
    return <div className="empty-state"><p>Loading attendance historical reports...</p></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <header className="page-header">
        <div className="header-title-area">
          <h1>Attendance Reports</h1>
          <p>Review meeting history, compliance statistics, and track attendance performance.</p>
        </div>
      </header>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#ef4444', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Stats Summary Widget */}
      <section className="metrics-grid" id="history-stats">
        <div className="metric-card" style={{ borderLeft: '4px solid var(--color-completed)' }}>
          <div className="metric-info">
            <span className="metric-label">Compliance Rate</span>
            <span className="metric-value">{stats?.history?.rate ?? 100}%</span>
          </div>
          <div className="metric-icon-wrapper" style={{ color: 'var(--color-completed)' }}>
            <Award size={24} />
          </div>
        </div>

        <div className="metric-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="metric-info">
            <span className="metric-label">Total Logged Sessions</span>
            <span className="metric-value">{stats?.history?.total || 0}</span>
          </div>
          <div className="metric-icon-wrapper" style={{ color: 'var(--primary)' }}>
            <ClipboardList size={24} />
          </div>
        </div>

        <div className="metric-card" style={{ borderLeft: '4px solid var(--color-completed)' }}>
          <div className="metric-info">
            <span className="metric-label">Completed Sessions</span>
            <span className="metric-value">{stats?.history?.completed || 0}</span>
          </div>
          <div className="metric-icon-wrapper" style={{ color: 'var(--color-completed)' }}>
            <ClipboardList size={24} />
          </div>
        </div>

        <div className="metric-card" style={{ borderLeft: '4px solid var(--color-missed)' }}>
          <div className="metric-info">
            <span className="metric-label">Missed Sessions</span>
            <span className="metric-value">{stats?.history?.missed || 0}</span>
          </div>
          <div className="metric-icon-wrapper" style={{ color: 'var(--color-missed)' }}>
            <ClipboardList size={24} />
          </div>
        </div>
      </section>

      {/* Advanced Filters */}
      <section className="panel-card" id="history-filters-panel">
        <h2 className="panel-title">
          <Filter size={18} color="var(--primary)" />
          Filter Roster Records
        </h2>

        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="filter-student">Select Student</label>
              <select
                id="filter-student"
                name="studentId"
                className="form-control"
                value={filters.studentId}
                onChange={handleFilterChange}
              >
                <option value="">-- All Students --</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="filter-status">Meeting Status</label>
              <select
                id="filter-status"
                name="status"
                className="form-control"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">-- All Statuses --</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="missed">Missed</option>
                <option value="rescheduled">Rescheduled</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="filter-start-date">Start Date</label>
              <input
                type="date"
                id="filter-start-date"
                name="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="filter-end-date">End Date</label>
              <input
                type="date"
                id="filter-end-date"
                name="endDate"
                className="form-control"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="form-row-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              id="search-history-btn"
            >
              <Search size={14} />
              Query Records
            </button>
          </div>
        </form>
      </section>

      {/* History Log Table */}
      <section className="panel-card" id="history-log-panel">
        <h2 className="panel-title">Logged Meetings Directory ({history.length})</h2>

        {history.length === 0 ? (
          <div className="empty-state">
            <ClipboardList className="empty-state-icon" size={40} />
            <p>No historical logs found matching the filter criteria.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table" id="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student Name</th>
                  <th>Session Type</th>
                  <th>Scheduled Time</th>
                  <th>Current Time Slot</th>
                  <th>Status</th>
                  <th>Alerts Fired</th>
                </tr>
              </thead>
              <tbody>
                {history.map((meeting) => {
                  const isRescheduled = meeting.status === 'rescheduled';
                  const activeTime = isRescheduled ? meeting.rescheduledTime : meeting.scheduledTime;
                  
                  return (
                    <tr key={meeting._id} id={`history-row-${meeting._id}`}>
                      <td style={{ fontWeight: '600' }}>{meeting.date}</td>
                      <td>{meeting.student?.name || 'Deactivated Student'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{meeting.type} Meeting</td>
                      <td>{meeting.scheduledTime}</td>
                      <td style={{ fontWeight: '600', color: isRescheduled ? 'var(--color-rescheduled)' : 'var(--text-primary)' }}>
                        {activeTime} {isRescheduled && '(Rescheduled)'}
                      </td>
                      <td>
                        <span className={`status-badge ${meeting.status}`}>
                          {meeting.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {meeting.reminderSent && (
                            <span className="status-badge pending" style={{ fontSize: '9px', padding: '2px 8px' }} title="Upcoming notification sent to admin">
                              Reminder Sent
                            </span>
                          )}
                          {meeting.missedAlertSent && (
                            <span className="status-badge missed" style={{ fontSize: '9px', padding: '2px 8px' }} title="Missed warning sent to admin">
                              Alert Sent
                            </span>
                          )}
                          {!meeting.reminderSent && !meeting.missedAlertSent && (
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AttendanceHistory;
