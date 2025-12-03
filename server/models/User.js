const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    country: { type: String, default: '' }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    fullName: { type: String, default: null },
    userType: { type: String, required: true },
    phone: { type: String, default: null },
    address: { type: addressSchema, default: () => ({}) },
    companyName: { type: String, default: null },
    designation: { type: String, default: null },
    companyWebsite: { type: String, default: null },
    profilePicture: { 
      type: String, 
      default: null,
      get: (v) => v ? `/uploads/${v}` : null
    },
    companyLogo: { 
      type: String, 
      default: null,
      get: (v) => v ? `/uploads/${v}` : null
    },
    location: { type: String, default: null },
    resumeUrl: { type: String, default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);
