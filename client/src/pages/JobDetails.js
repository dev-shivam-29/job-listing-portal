import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './JobDetails.css';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isJobSeeker, isEmployer } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resumeUrl: ''
  });
  const [message, setMessage] = useState('');
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  useEffect(() => {
    if (job && isEmployer && user?.id === job.employerId) {
      fetchApplications();
    }
  }, [job, isEmployer, user]);

  const fetchJob = async () => {
    try {
      const response = await axios.get(`/api/jobs/${id}`);
      setJob(response.data);
    } catch (error) {
      console.error('Error fetching job:', error);
      setMessage('Job not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoadingApplications(true);
      const response = await axios.get(`/api/applications/job/${id}`);
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoadingApplications(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await axios.put(`/api/applications/${applicationId}/status`, {
        status: newStatus
      });
      fetchApplications();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to update status');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!isJobSeeker) {
      setMessage('Only job seekers can apply for jobs');
      return;
    }

    setApplying(true);
    try {
      await axios.post('/api/applications', {
        jobId: id,
        ...applicationData
      });
      setMessage('Application submitted successfully!');
      setShowApplicationForm(false);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!job) {
    return (
      <div className="container">
        <div className="alert alert-error">{message || 'Job not found'}</div>
        <Link to="/jobs" className="btn btn-primary">Back to Jobs</Link>
      </div>
    );
  }

  const formatSalary = (salaryRange) => {
    if (!salaryRange || (!salaryRange.min && !salaryRange.max)) {
      return 'Not specified';
    }
    if (salaryRange.min && salaryRange.max) {
      return `$${salaryRange.min.toLocaleString()} - $${salaryRange.max.toLocaleString()}`;
    }
    if (salaryRange.min) {
      return `From $${salaryRange.min.toLocaleString()}`;
    }
    return `Up to $${salaryRange.max.toLocaleString()}`;
  };

  return (
    <div className="job-details">
      <div className="container">
        <Link to="/jobs" className="back-link">← Back to Jobs</Link>
        
        <div className="job-details-header">
          <div>
            <h1>{job.title}</h1>
            <p className="company-name">{job.companyName}</p>
            <div className="job-meta">
              <span>📍 {job.location}</span>
              <span className="job-type">{job.jobType}</span>
              <span>💰 {formatSalary(job.salaryRange)}</span>
            </div>
          </div>
          {user?.userType === 'employer' && user.id === job.employerId && (
            <div className="job-actions">
              <Link to={`/jobs/${id}/edit`} className="btn btn-secondary">
                Edit Job
              </Link>
            </div>
          )}
        </div>

        <div className="job-details-content">
          <div className="job-main">
            <div className="card">
              <h2>Job Description</h2>
              <p>{job.description}</p>
            </div>

            {job.responsibilities && job.responsibilities.length > 0 && (
              <div className="card">
                <h2>Responsibilities</h2>
                <ul>
                  {job.responsibilities.map((resp, index) => (
                    <li key={index}>{resp}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.qualifications && job.qualifications.length > 0 && (
              <div className="card">
                <h2>Qualifications</h2>
                <ul>
                  {job.qualifications.map((qual, index) => (
                    <li key={index}>{qual}</li>
                  ))}
                </ul>
              </div>
            )}

            {isEmployer && user?.id === job.employerId && (
              <div className="card">
                <h2>Applications ({applications.length})</h2>
                {loadingApplications ? (
                  <div className="loading">Loading applications...</div>
                ) : applications.length === 0 ? (
                  <div className="empty-state">
                    <p>No applications yet</p>
                  </div>
                ) : (
                  <div className="applications-list">
                    {applications.map((application) => (
                      <div key={application.id} className="application-item">
                        <div className="application-header">
                          <div>
                            <h4>{application.jobSeeker?.name || 'Unknown'}</h4>
                            <p className="application-email">
                              {application.jobSeeker?.email}
                            </p>
                            {application.jobSeeker?.phone && (
                              <p className="application-phone">
                                📞 {application.jobSeeker.phone}
                              </p>
                            )}
                            <p className="application-date">
                              Applied: {new Date(application.appliedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <span
                            className="status-badge"
                            style={{
                              backgroundColor:
                                application.status === 'pending'
                                  ? '#ff9800'
                                  : application.status === 'accepted'
                                  ? '#4CAF50'
                                  : application.status === 'rejected'
                                  ? '#f44336'
                                  : '#2196F3'
                            }}
                          >
                            {application.status}
                          </span>
                        </div>
                        {application.coverLetter && (
                          <div className="cover-letter">
                            <strong>Cover Letter:</strong>
                            <p>{application.coverLetter}</p>
                          </div>
                        )}
                        {application.resumeUrl && (
                          <div className="resume-link">
                            <a
                              href={application.resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline"
                            >
                              View Resume
                            </a>
                          </div>
                        )}
                        <div className="application-actions">
                          <button
                            onClick={() => handleStatusUpdate(application.id, 'reviewed')}
                            className="btn btn-secondary"
                            disabled={application.status === 'reviewed'}
                          >
                            Mark as Reviewed
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(application.id, 'accepted')}
                            className="btn btn-primary"
                            disabled={application.status === 'accepted'}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(application.id, 'rejected')}
                            className="btn btn-danger"
                            disabled={application.status === 'rejected'}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="job-sidebar">
            <div className="card">
              <h3>Job Details</h3>
              <div className="detail-item">
                <strong>Location:</strong> {job.location}
              </div>
              <div className="detail-item">
                <strong>Job Type:</strong> {job.jobType}
              </div>
              <div className="detail-item">
                <strong>Salary Range:</strong> {formatSalary(job.salaryRange)}
              </div>
              <div className="detail-item">
                <strong>Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}
              </div>
            </div>

            {isJobSeeker && (
              <div className="card">
                {!showApplicationForm ? (
                  <button
                    onClick={() => setShowApplicationForm(true)}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    Apply for this Job
                  </button>
                ) : (
                  <form onSubmit={handleApply}>
                    <h3>Apply for this Job</h3>
                    {message && (
                      <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
                        {message}
                      </div>
                    )}
                    <div className="form-group">
                      <label>Cover Letter</label>
                      <textarea
                        value={applicationData.coverLetter}
                        onChange={(e) =>
                          setApplicationData({
                            ...applicationData,
                            coverLetter: e.target.value
                          })
                        }
                        rows="5"
                      />
                    </div>
                    <div className="form-group">
                      <label>Resume URL (Optional)</label>
                      <input
                        type="url"
                        value={applicationData.resumeUrl}
                        onChange={(e) =>
                          setApplicationData({
                            ...applicationData,
                            resumeUrl: e.target.value
                          })
                        }
                        placeholder="https://..."
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={applying}
                      style={{ width: '100%' }}
                    >
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowApplicationForm(false);
                        setMessage('');
                      }}
                      className="btn btn-outline"
                      style={{ width: '100%', marginTop: '10px' }}
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;

