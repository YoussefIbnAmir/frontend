import React, { useState, useEffect } from 'react';
import Header from './Header';
import EventList from './EventList';
import Login from './Login';
import Signup from './Signup';
import './App.css';

interface User {
  email: string;
  fullName?: string;
}

const App: React.FC = () => {
  console.log('App component rendering');
  
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    console.log('Dark mode effect running, darkMode:', darkMode);
    const htmlElement = document.documentElement;
    if (darkMode) {
      htmlElement.setAttribute('data-theme', 'dark');
      htmlElement.classList.add('dark-mode');
    } else {
      htmlElement.setAttribute('data-theme', 'light');
      htmlElement.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleLoginSuccess = (email: string) => {
    setUser({ email });
    console.log('User logged in:', email);
  };

  const handleSignupSuccess = (email: string) => {
    setUser({ email });
    console.log('User signed up:', email);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setAuthView('login');
    console.log('User logged out');
  };

  // Show login/signup if user is not authenticated
  if (!user) {
    return authView === 'login' ? (
      <Login 
        onLoginSuccess={handleLoginSuccess}
        onSwitchToSignup={() => setAuthView('signup')}
      />
    ) : (
      <Signup 
        onSignupSuccess={handleSignupSuccess}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  // Show main app if user is authenticated
  return (
    <div className="app">
      <Header 
        darkMode={darkMode} 
        onDarkModeToggle={setDarkMode}
        user={user}
        onLogout={handleLogout}
        onCategorySelect={setSelectedCategory}
      />
      <main className="main-content">
        <EventList selectedCategory={selectedCategory} />
      </main>
    </div>
  );
};

export default App;
