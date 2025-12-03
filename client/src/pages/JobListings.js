import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './JobListings.css';

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || '',
    datePosted: searchParams.get('datePosted') || 'anytime',
    salaryRange: searchParams.get('salaryRange') || '',
    workType: searchParams.get('workType') || '',
    minSalary: '',
    maxSalary: ''
  });

  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && key !== 'salaryRange' && key !== 'minSalary' && key !== 'maxSalary') {
          params.append(key, value);
        }
      });
      if (filters.minSalary) params.append('minSalary', filters.minSalary);
      if (filters.maxSalary) params.append('maxSalary', filters.maxSalary);
      const response = await axios.get(`/api/jobs?${params.toString()}`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      if (name === 'jobType') {
        setFilters({ ...filters, jobType: checked ? value : '' });
      } else if (name === 'workType') {
        setFilters({ ...filters, workType: checked ? value : '' });
      }
    } else {
      setFilters({ ...filters, [name]: value });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && key !== 'salaryRange') params.append(key, value);
    });
    setSearchParams(params);
    fetchJobs();
  };

  const handleSalaryRangeChange = (range) => {
    setFilters({ ...filters, salaryRange: range });
    if (range === 'custom') {
      // Keep min/max salary fields
    } else {
      const ranges = {
        'under-1000': { min: 0, max: 1000 },
        '1000-2500': { min: 1000, max: 2500 },
        '2500-5000': { min: 2500, max: 5000 },
        '5000+': { min: 5000, max: null }
      };
      if (ranges[range]) {
        setFilters({
          ...filters,
          salaryRange: range,
          minSalary: ranges[range].min,
          maxSalary: ranges[range].max || ''
        });
      }
    }
  };

  const formatSalary = (salaryRange) => {
    if (!salaryRange || (!salaryRange.min && !salaryRange.max)) {
      return null;
    }
    if (salaryRange.min && salaryRange.max) {
      return `$${salaryRange.min.toLocaleString()}-$${salaryRange.max.toLocaleString()} USD`;
    }
    if (salaryRange.min) {
      return `From $${salaryRange.min.toLocaleString()} USD`;
    }
    return `Up to $${salaryRange.max.toLocaleString()} USD`;
  };

  const getDaysAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  return (
    <div className="job-listings-page">
      <div className="container">
        <div className="page-header">
          <h1>Find your dream job</h1>
          <p className="page-subtitle">
            Looking for jobs? Browse our latest job openings to view & apply to the best jobs today!
          </p>
        </div>

        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form-top">
            <input
              type="text"
              name="search"
              placeholder="Search job title or keyword"
              value={filters.search}
              onChange={handleFilterChange}
              className="search-input"
            />
            <input
              type="text"
              name="location"
              placeholder="Country or timezone"
              value={filters.location}
              onChange={handleFilterChange}
              className="search-input"
            />
            <button type="submit" className="btn-search">
              Search
            </button>
          </form>
        </div>

        <div className="jobs-layout">
          <aside className="filters-sidebar">
            <h3>Filter</h3>
            
            <div className="filter-group">
              <label className="filter-label">Date Post</label>
              <select
                name="datePosted"
                value={filters.datePosted}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="anytime">Anytime</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Job type</label>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="jobType"
                    value="full-time"
                    checked={filters.jobType === 'full-time'}
                    onChange={handleFilterChange}
                  />
                  <span>Full-time</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="jobType"
                    value="part-time"
                    checked={filters.jobType === 'part-time'}
                    onChange={handleFilterChange}
                  />
                  <span>Part-time</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="jobType"
                    value="internship"
                    checked={filters.jobType === 'internship'}
                    onChange={handleFilterChange}
                  />
                  <span>Internship</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="jobType"
                    value="freelance"
                    checked={filters.jobType === 'freelance'}
                    onChange={handleFilterChange}
                  />
                  <span>Freelance</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="jobType"
                    value="volunteer"
                    checked={filters.jobType === 'volunteer'}
                    onChange={handleFilterChange}
                  />
                  <span>Volunteer</span>
                </label>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Range Salary</label>
              <div className="salary-options">
                <button
                  type="button"
                  className={`salary-option ${filters.salaryRange === 'under-1000' ? 'active' : ''}`}
                  onClick={() => handleSalaryRangeChange('under-1000')}
                >
                  Under $1000
                </button>
                <button
                  type="button"
                  className={`salary-option ${filters.salaryRange === '1000-2500' ? 'active' : ''}`}
                  onClick={() => handleSalaryRangeChange('1000-2500')}
                >
                  $1000-$2500
                </button>
                <button
                  type="button"
                  className={`salary-option ${filters.salaryRange === '2500-5000' ? 'active' : ''}`}
                  onClick={() => handleSalaryRangeChange('2500-5000')}
                >
                  $2500-$5000
                </button>
                <button
                  type="button"
                  className={`salary-option ${filters.salaryRange === '5000+' ? 'active' : ''}`}
                  onClick={() => handleSalaryRangeChange('5000+')}
                >
                  $5000+
                </button>
                <button
                  type="button"
                  className={`salary-option ${filters.salaryRange === 'custom' ? 'active' : ''}`}
                  onClick={() => handleSalaryRangeChange('custom')}
                >
                  Custom
                </button>
              </div>
              {filters.salaryRange === 'custom' && (
                <div className="custom-salary">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minSalary}
                    onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxSalary}
                    onChange={(e) => setFilters({ ...filters, maxSalary: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="filter-group">
              <label className="filter-label">On-site/Remote</label>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="workType"
                    value="remote"
                    checked={filters.workType === 'remote'}
                    onChange={handleFilterChange}
                  />
                  <span>Remote</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="workType"
                    value="on-site"
                    checked={filters.workType === 'on-site'}
                    onChange={handleFilterChange}
                  />
                  <span>On-site</span>
                </label>
              </div>
            </div>
          </aside>

          <main className="jobs-main">
            <div className="jobs-header">
              <h2>{jobs.length} Jobs results</h2>
            </div>

            <div className="jobs-list">
              {jobs.length === 0 ? (
                <div className="empty-state">
                  <h3>No jobs found</h3>
                  <p>Try adjusting your search filters</p>
                </div>
              ) : (
                jobs.map((job) => (
                  <div key={job.id} className="job-card-modern">
                    <div className="job-card-content">
                      <div className="job-card-header-modern">
                        <div>
                          <h3 className="job-title-modern">{job.title}</h3>
                          <p className="company-name-modern">{job.companyName}</p>
                        </div>
                        <div className="job-badges">
                          <span className="job-type-badge">{job.jobType}</span>
                          {Math.random() > 0.7 && (
                            <span className="urgent-badge">Urgently hiring</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="job-description-modern">
                        <p>{job.description.substring(0, 200)}...</p>
                      </div>

                      <div className="job-meta-modern">
                        <span className="job-location-modern">📍 {job.location}</span>
                        {formatSalary(job.salaryRange) && (
                          <span className="job-salary-modern">
                            💰 {formatSalary(job.salaryRange)}
                          </span>
                        )}
                        <span className="job-date">📅 {getDaysAgo(job.createdAt)}</span>
                      </div>
                    </div>
                    <div className="job-card-actions">
                      <Link to={`/jobs/${job.id}`} className="btn-view-job">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default JobListings;
