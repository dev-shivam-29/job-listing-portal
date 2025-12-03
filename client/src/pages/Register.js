import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import JobSeekerRegistration from '../components/auth/JobSeekerRegistration';
import RecruiterRegistration from '../components/auth/RecruiterRegistration';
import './Auth.css';

const Register = () => {
  const [userType, setUserType] = useState('jobseeker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (formData, errorMessage = '') => {
    if (errorMessage) {
      setError(errorMessage);
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { confirmPassword, ...userData } = formData;
      const result = await register(userData);
      
      if (result.success) {
        navigate('/login');
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during registration. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  const switchToRecruiter = () => setUserType('recruiter');
  const switchToJobSeeker = () => setUserType('jobseeker');

  return (
    <div className="auth-container">
      {userType === 'jobseeker' ? (
        <JobSeekerRegistration 
          onRegister={handleRegister}
          loading={loading}
          error={error}
          switchToRecruiter={switchToRecruiter}
        />
      ) : (
        <RecruiterRegistration 
          onRegister={handleRegister}
          loading={loading}
          error={error}
          switchToJobSeeker={switchToJobSeeker}
        />
      )}
    </div>
  );
};

export default Register;

