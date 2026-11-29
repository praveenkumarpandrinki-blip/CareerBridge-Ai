import React, { useState, useEffect } from 'react';

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  ExternalLink,
  CheckCircle
} from 'lucide-react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyingJob, setApplyingJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [message, setMessage] = useState('');

  // Fetch jobs and previously saved applications
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const jobsResponse = await fetch(
          'http://localhost:5000/api/jobs'
        );

        const jobsData = await jobsResponse.json();

        if (!jobsResponse.ok || !jobsData.success) {
          throw new Error(jobsData.message || 'Unable to load jobs.');
        }

        setJobs(jobsData.jobs || []);

        // Fetch applications belonging to the logged-in user
        const token = localStorage.getItem('token');

        if (token) {
          const applicationsResponse = await fetch(
            'http://localhost:5000/api/applications',
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const applicationsData = await applicationsResponse.json();

          if (!applicationsResponse.ok || !applicationsData.success) {
            throw new Error(
              applicationsData.message || 'Unable to load applications.'
            );
          }

          // Match previously applied jobs using company and job title
          const previousApplications = (applicationsData.applications || [])
            .filter((application) => application.application_type === 'job')
            .map((application) =>
              `${application.company}-${application.role}`.toLowerCase()
            );

          const previouslyAppliedJobs = (jobsData.jobs || [])
            .filter((job) =>
              previousApplications.includes(
                `${job.company}-${job.job_title}`.toLowerCase()
              )
            )
            .map((job) => job.id);

          setAppliedJobs(previouslyAppliedJobs);
        }

      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message || 'Unable to load data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Search and filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      `${job.company} ${job.job_title} ${job.skills_required} ${job.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      type === 'All' || job.job_type === type;

    return matchesSearch && matchesType;
  });

  // Apply for a job
  const handleApply = async (job) => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please log in before applying for a job.');
      return;
    }

    if (appliedJobs.includes(job.id)) {
      setMessage('You have already applied for this job.');
      return;
    }

    try {
      setApplyingJob(job.id);
      setMessage('');

      const response = await fetch(
        'http://localhost:5000/api/applications',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            application_type: 'job',
            job_id: job.id
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to save application.');
      }

      setAppliedJobs((previous) => [...previous, job.id]);

      setMessage(
        `Your application for ${job.job_title} was saved successfully!`
      );

    } catch (err) {
      console.error('Job application error:', err);
      setMessage(err.message);
    } finally {
      setApplyingJob(null);
    }
  };

  // Open company website
  const handleViewJob = (url) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      alert('Application link is not available.');
    }
  };

  return (
    <div className="page-content">

      <div className="dashboard-welcome">
        <div>
          <h1>Find Your Dream Job</h1>
          <p>
            Discover opportunities that match your skills and career goals.
          </p>
        </div>
      </div>

      <div className="section-card">

        <div className="jobs-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search by role, company or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="jobs-filters">
          {['All', 'Full-time', 'Internship'].map((item) => (
            <button
              key={item}
              className={
                type === item ? 'filter-active' : 'filter-button'
              }
              onClick={() => setType(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <h2>Recommended Opportunities</h2>

        {message && (
          <p style={{ margin: '15px 0', color: '#16803c' }}>
            {message}
          </p>
        )}

        {loading && <p>Loading jobs from database...</p>}

        {!loading && error && <p>{error}</p>}

        {!loading && !error && (
          <>
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div className="job-item" key={job.id}>

                  <div className="company-logo">
                    {job.company?.charAt(0)}
                  </div>

                  <div className="job-details">

                    <h3>{job.job_title}</h3>

                    <p>{job.company}</p>

                    <div className="job-meta">

                      <span>
                        <MapPin size={14} />
                        {job.location}
                      </span>

                      <span>
                        <BriefcaseBusiness size={14} />
                        {job.job_type}
                      </span>

                      <span>
                        <Clock size={14} />
                        {job.salary || 'Salary not specified'}
                      </span>

                    </div>

                    <p className="job-skills">
                      Skills: {job.skills_required || 'Not specified'}
                    </p>

                    <p>{job.description}</p>

                  </div>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>

                    <button
                      className="apply-button"
                      onClick={() => handleViewJob(job.application_url)}
                    >
                      View Job
                      <ExternalLink size={14} />
                    </button>

                    <button
                      className="apply-button"
                      disabled={
                        applyingJob === job.id ||
                        appliedJobs.includes(job.id)
                      }
                      onClick={() => handleApply(job)}
                    >
                      {appliedJobs.includes(job.id) ? (
                        <>
                          Applied
                          <CheckCircle size={14} />
                        </>
                      ) : applyingJob === job.id ? (
                        'Saving...'
                      ) : (
                        'Apply Now'
                      )}
                    </button>

                  </div>

                </div>
              ))
            ) : (
              <p>No matching jobs found. Try another search.</p>
            )}
          </>
        )}

      </div>
    </div>
  );
}