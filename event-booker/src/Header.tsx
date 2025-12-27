import React, { useState } from 'react';
import MyBookings from './MyBookings';
import './Header.css';

interface User {
  email: string;
  fullName?: string;
}

interface HeaderProps {
  darkMode: boolean;
  onDarkModeToggle: (mode: boolean) => void;
  user?: User;
  onLogout?: () => void;
  onCategorySelect?: (category: string | null) => void;
}

const Header: React.FC<HeaderProps> = ({ darkMode, onDarkModeToggle, user, onLogout, onCategorySelect }) => {
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSidebarEventsMenu, setShowSidebarEventsMenu] = useState(false);

  const categories = ['Music', 'Technology', 'Art', 'Food', 'Entertainment', 'Film'];

  const handleEventsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsPinned(!isPinned);
    setShowCategoryMenu(!showCategoryMenu);
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onCategorySelect) {
      onCategorySelect(null);
    }
    setShowCategoryMenu(false);
    setIsPinned(false);
    setShowSidebar(false);
  };

  const handleSidebarNavigation = (callback: () => void) => {
    callback();
    setShowSidebar(false);
  };

  return (
    <>
      <header className="header">
        <div className="header-container">
          <button 
            className="sidebar-toggle"
            onClick={() => setShowSidebar(!showSidebar)}
            title="Toggle menu"
          >
            ☰
          </button>
          <div className="logo">
            <h1>🎭 EventBooker</h1>
          </div>
          <nav className="nav">
            <button
              className="dark-mode-toggle"
              onClick={() => onDarkModeToggle(!darkMode)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            
            {user && (
              <div className="user-menu">
                <button 
                  className="user-button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  title={`Logged in as ${user.email}`}
                >
                  👤 {user.email.split('@')[0]}
                </button>
                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-info">
                      <p className="user-email">{user.email}</p>
                    </div>
                    <button 
                      className="logout-button"
                      onClick={() => {
                        onLogout?.();
                        setShowUserMenu(false);
                      }}
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Sidebar Navigation */}
      {showSidebar && (
        <div className="sidebar-overlay" onClick={() => setShowSidebar(false)}>
          <div className="sidebar" onClick={(e) => e.stopPropagation()}>
            <button 
              className="sidebar-close"
              onClick={() => setShowSidebar(false)}
            >
              ✕
            </button>
            <nav className="sidebar-nav">
              <a href="#home" className="sidebar-link" onClick={(e) => {
                e.preventDefault();
                handleSidebarNavigation(() => {
                  if (onCategorySelect) onCategorySelect(null);
                  setShowCategoryMenu(false);
                  setIsPinned(false);
                  setShowSidebarEventsMenu(false);
                });
              }}>
                🏠 Home
              </a>
              <div className="sidebar-item-with-dropdown">
                <a href="#events" className="sidebar-link" onClick={(e) => {
                  e.preventDefault();
                  setShowSidebarEventsMenu(!showSidebarEventsMenu);
                }}>
                  🎪 Events
                  <span className={`dropdown-arrow ${showSidebarEventsMenu ? 'open' : ''}`}>▼</span>
                </a>
                {showSidebarEventsMenu && (
                  <div className="sidebar-dropdown">
                    <button 
                      className="sidebar-dropdown-option"
                      onClick={() => handleSidebarNavigation(() => {
                        if (onCategorySelect) onCategorySelect(null);
                      })}
                    >
                      All Events
                    </button>
                    {categories.map(category => (
                      <button
                        key={category}
                        className="sidebar-dropdown-option"
                        onClick={() => handleSidebarNavigation(() => {
                          if (onCategorySelect) onCategorySelect(category);
                        })}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <a href="#bookings" className="sidebar-link" onClick={() => handleSidebarNavigation(() => setShowMyBookings(true))}>
                📋 My Bookings
              </a>
            </nav>
          </div>
        </div>
      )}      {showMyBookings && (
        <MyBookings onClose={() => setShowMyBookings(false)} />
      )}
    </>
  );
};

export default Header;
