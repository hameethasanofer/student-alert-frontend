import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { CalendarRange, CalendarDays, Plus, Trash2 } from 'lucide-react';

const Holidays = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const data = await api.getHolidays();
      setHolidays(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not fetch holiday list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || !description) return;

    try {
      await api.addHoliday({ date, description });
      setDate('');
      setDescription('');
      fetchHolidays();
    } catch (err) {
      alert(err.message || 'Error adding holiday exclusion');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this holiday date from scheduling exclusions?')) return;
    try {
      await api.deleteHoliday(id);
      fetchHolidays();
    } catch (err) {
      alert(err.message || 'Error deleting holiday');
    }
  };

  if (loading && holidays.length === 0) {
    return <div className="empty-state"><p>Loading holiday configurations...</p></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <header className="page-header">
        <div className="header-title-area">
          <h1>Holiday Exclusions</h1>
          <p>Add holiday and festival dates. The scheduler will automatically bypass alerts and checks on these dates.</p>
        </div>
      </header>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#ef4444', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Add Holiday Form */}
        <section className="panel-card" id="add-holiday-panel">
          <h2 className="panel-title">
            <CalendarRange size={18} color="var(--primary)" />
            Add Excluded Date
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="holiday-date">Select Date</label>
              <input 
                type="date" 
                id="holiday-date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="holiday-desc">Occasion / Description</label>
              <input 
                type="text" 
                id="holiday-desc"
                className="form-control"
                placeholder="e.g. Independence Day, New Year"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
              id="add-holiday-btn"
            >
              <Plus size={16} />
              Save Exclusion Date
            </button>
          </form>
        </section>

        {/* Holidays List */}
        <section className="panel-card" id="holidays-list-panel">
          <h2 className="panel-title">
            <CalendarDays size={18} color="var(--secondary)" />
            Exclusion Calendar ({holidays.length})
          </h2>

          {holidays.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 12px' }}>
              <CalendarDays className="empty-state-icon" size={36} />
              <p style={{ fontSize: '13px' }}>No custom holidays added yet.</p>
              <span style={{ fontSize: '11px', color: '#6b6c7a' }}>
                Note: Saturday and Sunday are automatically skipped by default scheduling rules.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
              {holidays.map((holiday) => (
                <div key={holiday._id} className="holiday-card" id={`holiday-card-${holiday._id}`}>
                  <div className="holiday-info">
                    <span className="holiday-date">{holiday.date}</span>
                    <span className="holiday-desc">{holiday.description}</span>
                  </div>
                  
                  <button 
                    className="btn btn-secondary btn-icon danger"
                    onClick={() => handleDelete(holiday._id)}
                    title="Remove exclusion"
                    id={`delete-holiday-${holiday._id}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Holidays;
