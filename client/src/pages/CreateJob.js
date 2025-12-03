import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CreateJob.css';

const CreateJob = () => {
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    setLoading(true);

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

      const response = await axios.post('/api/jobs', jobData);
      navigate(`/jobs/${response.data.id}`);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-job">
      <div className="container">
        <h1>Post a New Job</h1>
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
                placeholder="e.g., Senior Software Engineer"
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
                placeholder="Describe the role, company culture, and what makes this opportunity special..."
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
                  placeholder="e.g., New York, NY or Remote"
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
            </div>
            <div className="form-group">
              <label>Work Type *</label>
              <select
                name="workType"
                value={formData.workType || ''}
                onChange={handleChange}
                required
              >
                <option value="">Select Work Type</option>
                <option value="remote">Remote</option>
                <option value="on-site">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Minimum Salary</label>
                <input
                  type="number"
                  name="minSalary"
                  value={formData.minSalary}
                  onChange={handleChange}
                  placeholder="e.g., 50000"
                />
              </div>
              <div className="form-group">
                <label>Maximum Salary</label>
                <input
                  type="number"
                  name="maxSalary"
                  value={formData.maxSalary}
                  onChange={handleChange}
                  placeholder="e.g., 100000"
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
                placeholder="Enter each responsibility on a new line..."
              />
            </div>
            <div className="form-group">
              <label>Qualifications (one per line)</label>
              <textarea
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                rows="5"
                placeholder="Enter each qualification on a new line..."
              />
            </div>
            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Job Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateJob;

