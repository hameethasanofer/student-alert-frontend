import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { 
  Users, CheckCircle2, AlertTriangle, Clock, 
  Check, X, Calendar, Bell, MailOpen, Play
} from 'lucide-react';

const Dashboard = () => {
  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [schedulerTriggered, setSchedulerTriggered] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const todayMeetings = await api.getTodayMeetings();
      const summaryStats = await api.getStats();
      setMeetings(todayMeetings);
      setStats(summaryStats);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not load dashboard data. Ensure the backend server and MongoDB are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // Poll stats every 30 seconds for updates
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (meetingId, status, extraTime = null) => {
    try {
      await api.updateMeetingStatus(meetingId, status, extraTime);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Error updating status');
    }
  };

  const openReschedule = (meeting) => {
    setSelectedMeeting(meeting);
    setRescheduleTime(meeting.rescheduledTime || meeting.scheduledTime);
    setShowRescheduleModal(true);
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTime) return;
    await handleUpdateStatus(selectedMeeting._id, 'rescheduled', rescheduleTime);
    setShowRescheduleModal(false);
    setSelectedMeeting(null);
  };

  // Helper trigger to force the background scheduler to run immediately (helps for verification!)
  const triggerSchedulerForce = async () => {
    try {
      setSchedulerTriggered(true);
      const res = await fetch('http://localhost:5000/api/meetings/today'); // Generates database records
      // Execute local node run of scheduler if we want, but since standard cron checks every minute,
      // we can inform the user it runs automatically or force reload data
      loadDashboardData();
      setTimeout(() => setSchedulerTriggered(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !stats) {
    return <div className="empty-state"><p>Loading Apptron Alert Dashboard...</p></div>;
  }

  // Get active alerts based on notifications sent today
  const alertsSent = meetings.flatMap(m => {
    const list = [];
    const timeUsed = (m.status === 'rescheduled' && m.rescheduledTime) ? m.rescheduledTime : m.scheduledTime;
    if (m.reminderSent) {
      list.push({
        id: `rem-${m._id}`,
        type: 'reminder',
        studentName: m.student?.name || 'Unknown',
        meetingType: m.type,
        time: timeUsed,
        text: `Nodemailer: Upcoming meeting reminder sent to Admin for ${m.student?.name} (${m.type}) scheduled at ${timeUsed}.`
      });
    }
    if (m.missedAlertSent) {
      list.push({
        id: `miss-${m._id}`,
        type: 'missed',
        studentName: m.student?.name || 'Unknown',
        meetingType: m.type,
        time: timeUsed,
        text: `Nodemailer: Missed meeting alert sent to Admin. ${m.student?.name} missed the ${m.type} slot scheduled at ${timeUsed}.`
      });
    }
    return list;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <header className="page-header">
        <div className="header-title-area">
          <h1>Dashboard Overview</h1>
          <p>Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={loadDashboardData}
            title="Refresh statistics and meeting lists"
          >
            Refresh Data
          </button>
          <button 
            className={`btn btn-primary ${schedulerTriggered ? 'glow-active' : ''}`}
            onClick={triggerSchedulerForce}
            title="Force checking status and refreshing notifications"
          >
            <Play size={15} />
            Check Scheduler
          </button>
        </div>
      </header>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#ef4444', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Metrics Section */}
      <section className="metrics-grid" id="dashboard-metrics">
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Active Students</span>
            <span className="metric-value">{stats?.activeStudents || 0}</span>
          </div>
          <div className="metric-icon-wrapper">
            <Users size={24} />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Completed Today</span>
            <span className="metric-value">{stats?.today?.completed || 0}</span>
          </div>
          <div className="metric-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Missed Today</span>
            <span className="metric-value">{stats?.today?.missed || 0}</span>
          </div>
          <div className="metric-icon-wrapper">
            <AlertTriangle size={24} />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Upcoming / Pending</span>
            <span className="metric-value">{stats?.today?.pending || 0}</span>
          </div>
          <div className="metric-icon-wrapper">
            <Clock size={24} />
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Today's Schedule panel */}
        <section className="panel-card" id="today-meetings-panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Calendar size={20} color="#8b5cf6" />
              Today's Daily Schedule (Mon - Fri)
            </h2>
            <span style={{ fontSize: '12px', color: '#9fa0af', fontWeight: '500' }}>
              Total Meetings: {meetings.length}
            </span>
          </div>

          {meetings.length === 0 ? (
            <div className="empty-state">
              <Calendar className="empty-state-icon" size={40} />
              <p>No meetings scheduled for today.</p>
              <span style={{ fontSize: '13px', color: '#6b6c7a' }}>
                Meetings do not trigger on weekends or custom holiday dates. Ensure you have active students registered.
              </span>
            </div>
          ) : (
            <div className="meeting-list">
              {meetings.map((meeting) => {
                const isRescheduled = meeting.status === 'rescheduled';
                const displayTime = isRescheduled ? meeting.rescheduledTime : meeting.scheduledTime;
                
                return (
                  <div key={meeting._id} className="meeting-row" id={`meeting-row-${meeting._id}`}>
                    <div className="student-meta">
                      <div className="student-avatar">
                        {meeting.student?.name?.charAt(0) || '?'}
                      </div>
                      <div className="student-info">
                        <span className="student-name">{meeting.student?.name || 'Deactivated Student'}</span>
                        <span className="meeting-slot-time">
                          <Clock size={12} />
                          {meeting.type === 'morning' ? 'Morning Slot' : 'Evening Slot'} &bull; 
                          <span style={{ fontWeight: '600', color: isRescheduled ? 'var(--color-rescheduled)' : 'var(--primary)' }}>
                            {displayTime}
                          </span>
                          {isRescheduled && ' (Rescheduled)'}
                        </span>
                      </div>
                    </div>

                    <div className="meeting-actions">
                      <span className={`status-badge ${meeting.status}`}>
                        {meeting.status}
                      </span>
                      
                      {meeting.status !== 'completed' && meeting.status !== 'missed' && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            className="btn btn-success btn-icon"
                            onClick={() => handleUpdateStatus(meeting._id, 'completed')}
                            title="Mark completed"
                            id={`btn-complete-${meeting._id}`}
                          >
                            <Check size={16} />
                          </button>
                          
                          <button 
                            className="btn btn-warning btn-icon"
                            onClick={() => openReschedule(meeting)}
                            title="Reschedule slot"
                            id={`btn-reschedule-${meeting._id}`}
                          >
                            <Clock size={16} />
                          </button>

                          <button 
                            className="btn btn-danger btn-icon"
                            onClick={() => handleUpdateStatus(meeting._id, 'missed')}
                            title="Mark missed"
                            id={`btn-miss-${meeting._id}`}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Alerts panel */}
        <section className="panel-card" id="alerts-tracking-panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Bell size={20} color="#06b6d4" />
              Automated Alert Logs
            </h2>
          </div>

          <div className="alert-log">
            {alertsSent.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <MailOpen className="empty-state-icon" size={32} />
                <p style={{ fontSize: '13px' }}>No notification alerts sent today yet.</p>
                <span style={{ fontSize: '11px', color: '#6b6c7a' }}>
                  Reminders will trigger 10-15 minutes prior to meeting. Missed alerts trigger after scheduled slot.
                </span>
              </div>
            ) : (
              alertsSent.map((alert) => (
                <div key={alert.id} className={`alert-item ${alert.type}`} id={alert.id}>
                  <div className="alert-item-content">
                    <p style={{ fontWeight: '600', color: alert.type === 'reminder' ? 'var(--primary)' : 'var(--color-missed)' }}>
                      {alert.type === 'reminder' ? '🔔 Reminder Dispatched' : '⚠️ Missed Alert Dispatched'}
                    </p>
                    <p style={{ color: 'var(--text-primary)', marginTop: '2px' }}>{alert.text}</p>
                    <span className="alert-item-time">Active time slot: {alert.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Reschedule Overlay Modal */}
      {showRescheduleModal && (
        <>
          <div className="modal-overlay" onClick={() => setShowRescheduleModal(false)}></div>
          <div className="reschedule-popover" id="reschedule-modal">
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '18px', fontWeight: '600' }}>
              Reschedule Meeting
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Set a new target time for {selectedMeeting?.student?.name}'s {selectedMeeting?.type} session today.
            </p>
            
            <form onSubmit={submitReschedule} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="form-group">
                <label>New Meeting Time</label>
                <input 
                  type="time" 
                  className="form-control"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  required
                  id="reschedule-time-input"
                />
              </div>

              <div className="form-row-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowRescheduleModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  id="submit-reschedule-btn"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
