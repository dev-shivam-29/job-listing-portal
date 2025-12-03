const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');
const User = require('../models/User');
const { MONGODB_URI } = require('../config/db');

const addRecruiter = async (userData) => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      console.log('User already exists with this email');
      process.exit(1);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create new recruiter
    const recruiter = new User({
      id: uuidv4(),
      email: userData.email,
      password: hashedPassword,
      name: userData.name,
      fullName: userData.fullName || userData.name,
      userType: 'recruiter',
      phone: userData.phone || '',
      companyName: userData.companyName || '',
      designation: userData.designation || 'Recruiter',
      companyWebsite: userData.companyWebsite || '',
      profilePicture: userData.profilePicture || '',
      companyLogo: userData.companyLogo || '',
      location: userData.location || '',
      address: userData.address || {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    });

    await recruiter.save();
    console.log('Recruiter added successfully!');
    console.log('Email:', userData.email);
    console.log('Password:', userData.password);
    
    process.exit(0);
  } catch (error) {
    console.error('Error adding recruiter:', error);
    process.exit(1);
  }
};

// Example usage:
const recruiterData = {
  email: 'recruiter@example.com',
  password: 'recruiter123',
  name: 'John Doe',
  fullName: 'John Doe',
  phone: '1234567890',
  companyName: 'Tech Recruiters Inc',
  designation: 'Senior Recruiter',
  companyWebsite: 'https://techrecruiters.example.com',
  location: 'New York, USA'
};

// Run the function to add recruiter
addRecruiter(recruiterData);

module.exports = { addRecruiter };
