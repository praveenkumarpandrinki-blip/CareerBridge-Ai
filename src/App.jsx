import React, { useState, useEffect } from 'react';

import {
  LayoutDashboard,
  BriefcaseBusiness,
  GraduationCap,
  FileSearch,
  ClipboardList,
  UserRound,
  Search,
  Bell,
  Menu,
  X,
  ArrowUpRight,
  MapPin,
  Clock,
  TrendingUp,
  Sparkles,
  ChevronRight,
  LogOut
} from 'lucide-react';

import Jobs from './pages/Jobs';
import Scholarships from './pages/Scholarships';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import Applications from './pages/Applications';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

import './App.css';

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Find Jobs', icon: BriefcaseBusiness },
  { name: 'Scholarships', icon: GraduationCap },
  { name: 'Resume Analyzer', icon: FileSearch },
  { name: 'My Applications', icon: ClipboardList },
  { name: 'My Profile', icon: UserRound }
];

const recommendedJobs = [
  {
    company: 'Google',
    role: 'Software Engineer Intern',
    location: 'Bangalore, India',
    salary: '₹40K–₹80K/month',
    logo: 'G',
    color: 'google'
  },
  {
    company: 'Microsoft',
    role: 'Software Development Engineer',
    location: 'Hyderabad, India',
    salary: '₹12–25 LPA',
    logo: 'M',
    color: 'microsoft'
  },
  {
    company: 'Amazon',
    role: 'Graduate Software Developer',
    location: 'Bangalore, India',
    salary: '₹10–20 LPA',
    logo: 'A',
    color: 'amazon'
  }
];

const scholarships = [
  {
    name: 'DAAD Scholarship',
    country: 'Germany',
    description: 'Funding opportunities for international master’s students.',
    amount: 'Funding varies'
  },
  {
    name: 'Erasmus Mundus',
    country: 'Europe',
    description: 'Scholarships for selected international joint master’s programmes.',
    amount: 'Full scholarship options'
  }
];

function App() {

  // Authentication state
  const [authPage, setAuthPage] = useState(() => {
    return localStorage.getItem('token') ? 'app' : 'login';
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  });

  // Dashboard state
  const [activePage, setActivePage] = useState('Dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dashboard analytics state
  const [dashboardStats, setDashboardStats] = useState({
    totalJobs: 0,
    totalScholarships: 0,
    totalApplications: 0,
    statusStats: []
  });

  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  // Fetch dashboard analytics
  useEffect(() => {

    const fetchDashboardStats = async () => {

      const token = localStorage.getItem('token');

      if (
        !token ||
        authPage !== 'app' ||
        activePage !== 'Dashboard'
      ) {
        return;
      }

      try {

        setStatsLoading(true);
        setStatsError('');

        const response = await fetch(
          'http://localhost:5000/api/dashboard/stats',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load dashboard statistics.'
          );
        }

        setDashboardStats(data.stats);

      } catch (error) {

        console.error('Dashboard analytics error:', error);
        setStatsError(error.message);

      } finally {

        setStatsLoading(false);

      }

    };

    fetchDashboardStats();

  }, [authPage, activePage]);

  // Successful login
  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setAuthPage('app');
    setActivePage('Dashboard');
  };

  // Logout
  const handleLogout = () => {

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setAuthPage('login');
    setActivePage('Dashboard');
    setMobileMenuOpen(false);

  };

  // Navigation
  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  // Dashboard
  const renderDashboard = () => (

    <>

      <div className="dashboard-welcome">

        <div>

          <p className="welcome-label">
            YOUR CAREER JOURNEY STARTS HERE
          </p>

          <h1>
            Welcome to CareerBridge, {user?.name || 'Explorer'}! 👋
          </h1>

          <p>
            Discover opportunities, explore scholarships and build
            your global career.
          </p>

        </div>

        <button
          className="primary-button"
          onClick={() => handleNavigation('Find Jobs')}
        >
          Explore Opportunities <ArrowUpRight size={17} />
        </button>

      </div>

      {/* Dashboard Statistics */}

      <div className="stats-grid">

        <div className="stat-card">

          <div className="stat-icon purple">
            <BriefcaseBusiness size={22} />
          </div>

          <p>Available Jobs</p>

          <h2>
            {statsLoading ? '...' : dashboardStats.totalJobs}
          </h2>

          <span>Opportunities to explore</span>

        </div>

        <div className="stat-card">

          <div className="stat-icon blue">
            <GraduationCap size={22} />
          </div>

          <p>Scholarships</p>

          <h2>
            {statsLoading ? '...' : dashboardStats.totalScholarships}
          </h2>

          <span>Global funding opportunities</span>

        </div>

        <div className="stat-card">

          <div className="stat-icon green">
            <FileSearch size={22} />
          </div>

          <p>Resume Score</p>

          <h2>--</h2>

          <span>Analyze your resume</span>

        </div>

        <div className="stat-card">

          <div className="stat-icon orange">
            <ClipboardList size={22} />
          </div>

          <p>My Applications</p>

          <h2>
            {statsLoading ? '...' : dashboardStats.totalApplications}
          </h2>

          <span>Your tracked applications</span>

        </div>

      </div>

      {/* Analytics Error */}

      {statsError && (

        <p style={{
          color: 'red',
          marginBottom: '15px'
        }}>
          {statsError}
        </p>

      )}

      {/* Application Progress */}

      <section
        className="section-card"
        style={{ marginBottom: '25px' }}
      >

        <div className="section-heading">

          <div>
            <h2>Application Progress</h2>
            <p>Your application status overview.</p>
          </div>

        </div>

        <div className="stats-grid">

          {[
            'Submitted',
            'Under Review',
            'Interview',
            'Accepted',
            'Rejected'
          ].map((status) => {

            const item = dashboardStats.statusStats.find(
              (entry) => entry.status === status
            );

            return (

              <div className="stat-card" key={status}>

                <p>{status}</p>

                <h2>
                  {statsLoading
                    ? '...'
                    : item
                      ? item.total
                      : 0}
                </h2>

                <span>Applications</span>

              </div>

            );

          })}

        </div>

      </section>

      {/* Recommended Jobs and Scholarships */}

      <div className="content-grid">

        <section className="section-card">

          <div className="section-heading">

            <div>
              <h2>Recommended Jobs</h2>
              <p>Explore opportunities from leading companies.</p>
            </div>

            <button
              className="text-button"
              onClick={() => handleNavigation('Find Jobs')}
            >
              View all <ChevronRight size={16} />
            </button>

          </div>

          {recommendedJobs.map((job) => (

            <div className="job-item" key={job.company}>

              <div className={`company-logo ${job.color}`}>
                {job.logo}
              </div>

              <div className="job-details">

                <h3>{job.role}</h3>
                <p>{job.company}</p>

                <div className="job-meta">

                  <span>
                    <MapPin size={14} /> {job.location}
                  </span>

                  <span>
                    <Clock size={14} /> {job.salary}
                  </span>

                </div>

              </div>

              <button
                className="view-button"
                onClick={() => handleNavigation('Find Jobs')}
              >
                View <ArrowUpRight size={14} />
              </button>

            </div>

          ))}

        </section>

        <section className="section-card">

          <div className="section-heading">

            <div>
              <h2>Scholarship Opportunities</h2>
              <p>Explore international education funding.</p>
            </div>

            <button
              className="text-button"
              onClick={() => handleNavigation('Scholarships')}
            >
              View all <ChevronRight size={16} />
            </button>

          </div>

          {scholarships.map((item) => (

            <div className="scholarship-item" key={item.name}>

              <div className="scholarship-icon">
                <GraduationCap size={22} />
              </div>

              <div>

                <h3>{item.name}</h3>
                <p>{item.country}</p>
                <p>{item.description}</p>

                <span className="scholarship-amount">
                  {item.amount}
                </span>

              </div>

            </div>

          ))}

        </section>

      </div>

      {/* Resume Analyzer Banner */}

      <section className="ai-banner">

        <div className="ai-banner-icon">
          <Sparkles size={28} />
        </div>

        <div>

          <h2>Make your resume stand out with AI</h2>

          <p>
            Get insights into your resume and discover ways
            to improve your career profile.
          </p>

        </div>

        <button
          className="banner-button"
          onClick={() => handleNavigation('Resume Analyzer')}
        >
          Analyze Resume <ArrowUpRight size={16} />
        </button>

      </section>

    </>

  );

  // Show registration page
  if (authPage === 'register') {

    return (

      <Register
        onLogin={() => setAuthPage('login')}
        onRegister={() => setAuthPage('login')}
      />

    );

  }

  // Show login page
  if (authPage === 'login') {

    return (

      <Login
        onLogin={handleLogin}
        onRegister={() => setAuthPage('register')}
      />

    );

  }

  // Main CareerBridge application
  return (

    <div className="app-container">

      {mobileMenuOpen && (

        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />

      )}

      <aside
        className={`sidebar ${
          mobileMenuOpen ? 'sidebar-open' : ''
        }`}
      >

        <div className="brand">

          <div className="brand-icon">
            <TrendingUp size={23} />
          </div>

          <span>
            Career<span className="brand-highlight">Bridge</span>
          </span>

          <button
            className="close-menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>

        </div>

        <div className="sidebar-section">

          <p className="sidebar-label">MENU</p>

          <nav className="sidebar-nav">

            {navigation.map((item) => {

              const Icon = item.icon;

              return (

                <button
                  key={item.name}
                  className={`nav-item ${
                    activePage === item.name ? 'active' : ''
                  }`}
                  onClick={() => handleNavigation(item.name)}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </button>

              );

            })}

          </nav>

        </div>

        <div className="upgrade-card">

          <div className="upgrade-icon">
            <Sparkles size={20} />
          </div>

          <h3>CareerBridge AI</h3>

          <p>
            Smart career guidance and opportunity discovery.
          </p>

          <button
            onClick={() => handleNavigation('Resume Analyzer')}
          >
            Explore Features
          </button>

        </div>

        <div className="user-profile">

          <div className="avatar">
            {user?.name
              ? user.name.charAt(0).toUpperCase()
              : 'CB'}
          </div>

          <div>
            <h4>{user?.name || 'My Account'}</h4>
            <p>{user?.email || 'Career Explorer'}</p>
          </div>

          <button
            className="profile-arrow"
            onClick={() => handleNavigation('My Profile')}
          >
            <ChevronRight size={18} />
          </button>

        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>

              <p className="breadcrumb">
                Pages / {activePage}
              </p>

              <h3>{activePage}</h3>

            </div>

          </div>

          <div className="topbar-actions">

            <div className="topbar-search">

              <Search size={17} />

              <input
                type="text"
                placeholder="Search CareerBridge..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
              onClick={() => alert('No new notifications.')}
            >
              <Bell size={20} />
              <span />
            </button>

            <button
              className="logout-button"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>

          </div>

        </header>

        <div className="page-container">

          {activePage === 'Dashboard' && renderDashboard()}

          {activePage === 'Find Jobs' && <Jobs />}

          {activePage === 'Scholarships' && <Scholarships />}

          {activePage === 'Resume Analyzer' && <ResumeAnalyzer />}

          {activePage === 'My Applications' && <Applications />}

          {activePage === 'My Profile' && <Profile />}

        </div>

        <footer className="app-footer">

          <p>
            © 2026 CareerBridge. Built to connect talent with opportunities.
          </p>

          <p>Explore. Learn. Grow.</p>

        </footer>

      </main>

    </div>

  );

}

export default App;