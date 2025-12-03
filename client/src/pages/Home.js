import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (location) params.append('location', location);
    if (jobType) params.append('jobType', jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <h1>Find your dream job</h1>
          <p className="hero-subtitle">
            Looking for jobs? Browse our latest job openings to view & apply to the best jobs today!
          </p>
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Job title or keyword"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">All Job Types</option>
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="remote">Remote</option>
            </select>
            <button type="submit" className="btn btn-primary">
              Search Jobs
            </button>
          </form>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose Our Portal?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>For Job Seekers</h3>
              <ul>
                <li>Browse thousands of job listings</li>
                <li>Create and manage your profile</li>
                <li>Upload your resume</li>
                <li>Track your applications</li>
                <li>Get real-time notifications</li>
              </ul>
            </div>
            <div className="feature-card">
              <h3>For Employers</h3>
              <ul>
                <li>Post detailed job listings</li>
                <li>Reach qualified candidates</li>
                <li>Manage applications easily</li>
                <li>Track candidate status</li>
                <li>Streamlined hiring process</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

