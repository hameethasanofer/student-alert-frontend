import React from 'react';
import { LayoutDashboard, Users, CalendarRange, ClipboardList, BellRing } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'holidays', label: 'Holidays & Slots', icon: CalendarRange },
    { id: 'history', label: 'Attendance Logs', icon: ClipboardList },
  ];

  return (
    <aside className="sidebar" id="sidebar-navigation">
      <div className="logo-container">
        <BellRing className="logo-icon" size={28} />
        <div>
          <div className="logo-text">Apptron</div>
          <div className="logo-subtext">Smart Alerts</div>
        </div>
      </div>
      
      <ul className="nav-links">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <li key={item.id}>
              <button
                id={`nav-btn-${item.id}`}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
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
