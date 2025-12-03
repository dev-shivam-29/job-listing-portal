import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isJobSeeker, isEmployer, isRecruiter } = useAuth();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isJobSeeker) {
      fetchApplications();
    } else if (isEmployer || isRecruiter) {
      fetchJobs();
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/api/applications/my-applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await axios.get('/api/jobs/my-jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      reviewed: '#2196F3',
      accepted: '#4CAF50',
      rejected: '#f44336'
    };
    return colors[status] || '#666';
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="container">
        <h1>Dashboard</h1>
        <p className="welcome-message">Welcome back, {user?.name}!</p>

        {isJobSeeker && (
          <div>
            <div className="dashboard-header">
              <h2>My Applications</h2>
              <Link to="/jobs" className="btn btn-primary">
                Browse Jobs
              </Link>
            </div>
            {applications.length === 0 ? (
              <div className="empty-state">
                <h3>No applications yet</h3>
                <p>Start browsing jobs and apply to positions that interest you</p>
                <Link to="/jobs" className="btn btn-primary">
                  Browse Jobs
                </Link>
              </div>
            ) : (
              <div className="applications-list">
                {applications.map((application) => (
                  <div key={application.id} className="card application-card">
                    <div className="application-header">
                      <div>
                        <h3>
                          <Link to={`/jobs/${application.job?.id}`}>
                            {application.job?.title}
                          </Link>
                        </h3>
                        <p className="company-name">{application.job?.companyName}</p>
                        <p className="application-date">
                          Applied on {new Date(application.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(application.status) }}
                      >
                        {application.status}
                      </span>
                    </div>
                    {application.coverLetter && (
                      <p className="cover-letter-preview">
                        {application.coverLetter.substring(0, 200)}...
                      </p>
                    )}
                    <Link
                      to={`/jobs/${application.job?.id}`}
                      className="btn btn-outline"
                    >
                      View Job Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {(isEmployer || isRecruiter) && (
          <div>
            <div className="dashboard-header">
              <h2>My Job Listings</h2>
              <Link to="/jobs/create" className="btn btn-primary">
                Post a New Job
              </Link>
            </div>
            {jobs.length === 0 ? (
              <div className="empty-state">
                <h3>No job listings yet</h3>
                <p>Create your first job listing to start attracting candidates</p>
                <Link to="/jobs/create" className="btn btn-primary">
                  Post a Job
                </Link>
              </div>
            ) : (
              <div className="jobs-list">
                {jobs.map((job) => (
                  <div key={job.id} className="card job-card">
                    <div className="job-card-header">
                      <div>
                        <h3>
                          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                        </h3>
                        <p className="company-name">{job.companyName}</p>
                        <p className="job-meta">
                          📍 {job.location} | {job.jobType} | Posted{' '}
                          {new Date(job.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="job-actions">
                        <Link
                          to={`/jobs/${job.id}/edit`}
                          className="btn btn-secondary"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/jobs/${job.id}`}
                          className="btn btn-primary"
                        >
                          View Applications
                        </Link>
                      </div>
                    </div>
                    <p className="job-description">
                      {job.description.substring(0, 200)}...
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

