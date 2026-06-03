import React from 'react';
import { LayoutDashboard, Users, CalendarRange, ClipboardList, BellRing, X } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'holidays', label: 'Holidays & Slots', icon: CalendarRange },
    { id: 'history', label: 'Attendance Logs', icon: ClipboardList },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="sidebar-navigation">
      <div className="logo-container" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BellRing className="logo-icon" size={28} />
          <div>
            <div className="logo-text">Apptron</div>
            <div className="logo-subtext">Smart Alerts</div>
          </div>
        </div>
        <button 
          className="mobile-close-btn" 
          onClick={() => setIsOpen(false)}
          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          <X size={24} />
        </button>
      </div>
      
      <ul className="nav-links">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <li key={item.id}>
              <button
                id={`nav-btn-${item.id}`}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <IconComponent className="icon" />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      
      <div className="sidebar-footer">
        <p>&copy; 2026 Apptron Solution</p>
        <p style={{ fontSize: '9px', marginTop: '4px' }}>v1.0.0 MERN Stack</p>
      </div>
    </aside>
  );
};

export default Sidebar;
