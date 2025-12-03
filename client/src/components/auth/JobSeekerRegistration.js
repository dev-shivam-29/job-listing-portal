import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const JobSeekerRegistration = ({ onRegister, loading, error, switchToRecruiter }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return onRegister({ ...formData, userType: 'jobseeker' }, 'Passwords do not match');
    }
    onRegister({ ...formData, userType: 'jobseeker' });
  };

  return (
    <div className="auth-card">
      <h2>Register as Job Seeker</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="6"
          />
        </div>
        <div className="form-group">
          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating Account...' : 'Register as Job Seeker'}
        </button>
        <div className="auth-switch">
          <span>Are you a Recruiter? </span>
          <button type="button" onClick={switchToRecruiter} className="btn-link">
            Sign up as Recruiter
          </button>
        </div>
        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </form>
    </div>
  );
};

export default JobSeekerRegistration;
