import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CreateJob.css';

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    qualifications: '',
    responsibilities: '',
    location: '',
    jobType: 'full-time',
    workType: '',
    minSalary: '',
    maxSalary: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await axios.get(`/api/jobs/${id}`);
      const job = response.data;
      setFormData({
        title: job.title || '',
        description: job.description || '',
        qualifications: (job.qualifications || []).join('\n'),
        responsibilities: (job.responsibilities || []).join('\n'),
        location: job.location || '',
        jobType: job.jobType || 'full-time',
        workType: job.workType || '',
        minSalary: job.salaryRange?.min || '',
        maxSalary: job.salaryRange?.max || ''
      });
    } catch (error) {
      setError('Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const jobData = {
        ...formData,
        qualifications: formData.qualifications
          .split('\n')
          .filter((q) => q.trim()),
        responsibilities: formData.responsibilities
          .split('\n')
          .filter((r) => r.trim()),
        salaryRange: {
          min: formData.minSalary ? parseInt(formData.minSalary) : null,
          max: formData.maxSalary ? parseInt(formData.maxSalary) : null
        }
      };
      delete jobData.minSalary;
      delete jobData.maxSalary;

      await axios.put(`/api/jobs/${id}`, jobData);
      navigate(`/jobs/${id}`);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update job');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this job listing?')) {
      return;
    }

    try {
      await axios.delete(`/api/jobs/${id}`);
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to delete job');
    }
  };

  if (loading) {
    return <div className="loading">Loading job...</div>;
  }

  return (
    <div className="create-job">
      <div className="container">
        <h1>Edit Job Listing</h1>
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Job Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="6"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Job Type *</label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                  required
                >
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                  <option value="volunteer">Volunteer</option>
                </select>
              </div>
              <div className="form-group">
                <label>Work Type *</label>
                <select
                  name="workType"
                  value={formData.workType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Work Type</option>
                  <option value="remote">Remote</option>
                  <option value="on-site">On-site</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Minimum Salary</label>
                <input
                  type="number"
                  name="minSalary"
                  value={formData.minSalary}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Maximum Salary</label>
                <input
                  type="number"
                  name="maxSalary"
                  value={formData.maxSalary}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Responsibilities (one per line)</label>
              <textarea
                name="responsibilities"
                value={formData.responsibilities}
                onChange={handleChange}
                rows="5"
              />
            </div>
            <div className="form-group">
              <label>Qualifications (one per line)</label>
              <textarea
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                rows="5"
              />
            </div>
            <div className="form-actions">
              <button
                type="button"
                onClick={handleDelete}
                className="btn btn-danger"
              >
                Delete Job
              </button>
              <button
                type="button"
                onClick={() => navigate(`/jobs/${id}`)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditJob;

