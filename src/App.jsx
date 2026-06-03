import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Holidays from './pages/Holidays';
import AttendanceHistory from './pages/AttendanceHistory';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Dynamic SEO Title Tag updates based on active tab view
  useEffect(() => {
    const titleMap = {
      dashboard: 'Dashboard - Apptron Student Alert System',
      students: 'Manage Student Roster - Apptron Student Alert System',
      holidays: 'Exclude Holiday Calendar - Apptron Student Alert System',
      history: 'Attendance Reports & Audit Logs - Apptron Student Alert System',
    };
    
    document.title = titleMap[activeTab] || 'Smart Student Meeting Alert System';
  }, [activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <Students />;
      case 'holidays':
        return <Holidays />;
      case 'history':
        return <AttendanceHistory />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <Menu size={24} />
        </button>
        <span className="mobile-header-title">Apptron</span>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="modal-overlay" 
          onClick={() => setIsSidebarOpen(false)}
          style={{ zIndex: 95 }}
        />
      )}

      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      {/* Main Content Area */}
      <main className="main-content" id="main-content-panel">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
