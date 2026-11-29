import React, { useState, useEffect } from 'react';

import {
  BriefcaseBusiness,
  GraduationCap,
  Search,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Filter
} from 'lucide-react';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const filters = [
    'All',
    'Submitted',
    'Under Review',
    'Interview',
    'Accepted',
    'Rejected'
  ];

  // Fetch applications from MySQL
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/applications',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to fetch applications.'
        );
      }

      setApplications(data.applications || []);

    } catch (err) {
      console.error('Applications fetching error:', err);
      setError(err.message || 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update application status in MySQL
  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/applications/${id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to update status.'
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application.id === id
            ? { ...application, status: newStatus }
            : application
        )
      );

    } catch (err) {
      alert(err.message);
      fetchApplications();
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter applications
  const filteredApplications = applications.filter((application) => {
    const matchesFilter =
      activeFilter === 'All' ||
      application.status === activeFilter;

    const matchesSearch =
      `${application.company} ${application.role}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Accepted':
        return <CheckCircle size={15} />;

      case 'Rejected':
        return <XCircle size={15} />;

      case 'Interview':
        return <CalendarDays size={15} />;

      case 'Under Review':
        return <Clock size={15} />;

      default:
        return <FileText size={15} />;
    }
  };

  // Status CSS class
  const getStatusClass = (status) => {
    return status.toLowerCase().replaceAll(' ', '-');
  };

  // Delete application from MySQL
  const deleteApplication = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this application?'
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/applications/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to delete application.'
        );
      }

      setApplications((previous) =>
        previous.filter((application) => application.id !== id)
      );

    } catch (err) {
      alert(err.message);
    }
  };

  // Application statistics
  const total = applications.length;

  const submitted = applications.filter(
    (item) => item.status === 'Submitted'
  ).length;

  const interviews = applications.filter(
    (item) => item.status === 'Interview'
  ).length;

  const accepted = applications.filter(
    (item) => item.status === 'Accepted'
  ).length;

  return (
    <div className="page-content applications-page">

      <div className="applications-welcome">
        <div>
          <span className="welcome-label">
            YOUR CAREER PROGRESS
          </span>

          <h1>My Applications</h1>

          <p>
            Track your job and scholarship applications
            in one convenient place.
          </p>
        </div>

        <div className="applications-welcome-icon">
          <BriefcaseBusiness size={35} />
        </div>
      </div>

      {/* Statistics */}
      <div className="application-stats">

        <div className="application-stat-card">
          <div className="application-stat-icon purple">
            <FileText size={21} />
          </div>

          <p>Total Applications</p>
          <h2>{total}</h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <Clock size={21} />
          </div>

          <p>Submitted</p>
          <h2>{submitted}</h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon orange">
            <CalendarDays size={21} />
          </div>

          <p>Interviews</p>
          <h2>{interviews}</h2>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon green">
            <CheckCircle size={21} />
          </div>

          <p>Accepted</p>
          <h2>{accepted}</h2>
        </div>

      </div>

      <section className="section-card application-list-section">

        <div className="application-section-heading">
          <div>
            <h2>All Applications</h2>

            <p>
              Monitor the progress of your applications.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="application-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search company or position..."
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
          />
        </div>

        {/* Filters */}
        <div className="application-filters">
          <Filter size={17} />

          {filters.map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter
                  ? 'application-filter active'
                  : 'application-filter'
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="application-list">

          {loading ? (
            <p>Loading applications from database...</p>
          ) : error ? (
            <p>{error}</p>
          ) : filteredApplications.length > 0 ? (

            filteredApplications.map((application) => (

              <div
                className="application-item"
                key={application.id}
              >

                <div className="application-company-logo">
                  {application.company?.charAt(0)}
                </div>

                <div className="application-details">

                  <h3>{application.role}</h3>

                  <p>{application.company}</p>

                  <div className="application-meta">

                    <span>
                      {application.type === 'Job' ? (
                        <BriefcaseBusiness size={13} />
                      ) : (
                        <GraduationCap size={13} />
                      )}

                      {application.type}
                    </span>

                    <span>
                      <CalendarDays size={13} />

                      Applied: {
                        new Date(
                          application.applied_at
                        ).toLocaleDateString('en-IN')
                      }
                    </span>

                  </div>

                  {/* Update status */}
                  <div style={{
                    marginTop: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}>

                    <label>
                      Update status:
                    </label>

                    <select
                      value={application.status}
                      disabled={updatingId === application.id}
                      onChange={(event) =>
                        updateStatus(
                          application.id,
                          event.target.value
                        )
                      }
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid #ccc',
                        cursor: 'pointer'
                      }}
                    >
                      {filters.slice(1).map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingId === application.id && (
                      <span>Saving...</span>
                    )}

                  </div>

                </div>

                <div className="application-status-area">

                  <span
                    className={`application-status ${getStatusClass(application.status)}`}
                  >
                    {getStatusIcon(application.status)}
                    {application.status}
                  </span>

                  <button
                    className="application-delete"
                    onClick={() =>
                      deleteApplication(application.id)
                    }
                    title="Delete application"
                  >
                    <XCircle size={17} />
                  </button>

                </div>

              </div>

            ))

          ) : (

            <div className="no-applications">

              <Search size={30} />

              <h3>No applications found</h3>

              <p>
                Try changing your search or selecting another status.
              </p>

            </div>

          )}

        </div>

      </section>

      <div className="application-tip">

        <div>
          <GraduationCap size={22} />
        </div>

        <p>
          <strong>Career tip:</strong> Keep your application records
          updated and follow up professionally when appropriate.
        </p>

      </div>

    </div>
  );
}