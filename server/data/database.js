const fs = require('fs').promises;
const path = require('path');
const User = require('../models/User');

const dataDir = path.join(__dirname, '..', 'data');
const usersFile = path.join(dataDir, 'users.json');
const jobsFile = path.join(dataDir, 'jobs.json');
const applicationsFile = path.join(dataDir, 'applications.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Initialize files if they don't exist
async function initializeFiles() {
  await ensureDataDir();
  
  try {
    await fs.access(usersFile);
  } catch {
    await fs.writeFile(usersFile, JSON.stringify([], null, 2));
  }
  
  try {
    await fs.access(jobsFile);
  } catch {
    await fs.writeFile(jobsFile, JSON.stringify([], null, 2));
  }
  
  try {
    await fs.access(applicationsFile);
  } catch {
    await fs.writeFile(applicationsFile, JSON.stringify([], null, 2));
  }
}

// Read data from file
async function readData(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Write data to file
async function writeData(filePath, data) {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to file:', error);
    return false;
  }
}

// User operations (MongoDB)
async function getUsers() {
  return User.find().lean();
}

async function saveUser(user) {
  const doc = new User(user);
  await doc.save();
  return doc.toObject();
}

async function findUserByEmail(email) {
  return User.findOne({ email }).lean();
}

async function findUserById(id) {
  return User.findOne({ id }).lean();
}

async function updateUser(id, updates) {
  const updated = await User.findOneAndUpdate({ id }, updates, { new: true }).lean();
  return !!updated;
}

async function deleteUser(id) {
  const res = await User.deleteOne({ id });
  return res.deletedCount > 0;
}

// Job operations
async function getJobs() {
  return readData(jobsFile);
}

async function saveJob(job) {
  const jobs = await getJobs();
  jobs.push(job);
  return writeData(jobsFile, jobs);
}

async function findJobById(id) {
  const jobs = await getJobs();
  return jobs.find(j => j.id === id);
}

async function findJobsByEmployer(employerId) {
  const jobs = await getJobs();
  return jobs.filter(j => j.employerId === employerId);
}

async function updateJob(id, updates) {
  const jobs = await getJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index !== -1) {
    jobs[index] = { ...jobs[index], ...updates };
    return writeData(jobsFile, jobs);
  }
  return false;
}

async function deleteJob(id) {
  const jobs = await getJobs();
  const filteredJobs = jobs.filter(j => j.id !== id);
  return writeData(jobsFile, filteredJobs);
}

// Application operations
async function getApplications() {
  return readData(applicationsFile);
}

async function saveApplication(application) {
  const applications = await getApplications();
  applications.push(application);
  return writeData(applicationsFile, applications);
}

async function findApplicationById(id) {
  const applications = await getApplications();
  return applications.find(a => a.id === id);
}

async function findApplicationsByJob(jobId) {
  const applications = await getApplications();
  return applications.filter(a => a.jobId === jobId);
}

async function findApplicationsByJobSeeker(jobSeekerId) {
  const applications = await getApplications();
  return applications.filter(a => a.jobSeekerId === jobSeekerId);
}

async function updateApplication(id, updates) {
  const applications = await getApplications();
  const index = applications.findIndex(a => a.id === id);
  if (index !== -1) {
    applications[index] = { ...applications[index], ...updates };
    return writeData(applicationsFile, applications);
  }
  return false;
}

async function deleteApplication(id) {
  const applications = await getApplications();
  const filtered = applications.filter(a => a.id !== id);
  return writeData(applicationsFile, filtered);
}

// Initialize on module load
initializeFiles();

module.exports = {
  getUsers,
  saveUser,
  findUserByEmail,
  findUserById,
  updateUser,
  deleteUser,
  getJobs,
  saveJob,
  findJobById,
  findJobsByEmployer,
  updateJob,
  deleteJob,
  getApplications,
  saveApplication,
  findApplicationById,
  findApplicationsByJob,
  findApplicationsByJobSeeker,
  updateApplication
  , deleteApplication
};

