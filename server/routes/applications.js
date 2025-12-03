const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const {
  getApplications,
  saveApplication,
  findApplicationById,
  findApplicationsByJob,
  findApplicationsByJobSeeker,
  updateApplication,
  findJobById
} = require('../data/database');

const router = express.Router();

// Apply for job (job seeker only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({ error: 'Only job seekers can apply for jobs' });
    }

    const { jobId, coverLetter, resumeUrl } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID required' });
    }

    // Check if job exists
    const job = await findJobById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check if already applied
    const existingApplications = await findApplicationsByJobSeeker(req.user.id);
    const alreadyApplied = existingApplications.some(app => app.jobId === jobId);
    if (alreadyApplied) {
      return res.status(400).json({ error: 'Already applied for this job' });
    }

    const application = {
      id: uuidv4(),
      jobId,
      jobSeekerId: req.user.id,
      coverLetter: coverLetter || '',
      resumeUrl: resumeUrl || '',
      status: 'pending',
      appliedAt: new Date().toISOString()
    };

    await saveApplication(application);
    res.status(201).json(application);
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get applications for a job (employer only)
router.get('/job/:jobId', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({ error: 'Only employers can view job applications' });
    }

    const job = await findJobById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.employerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to view these applications' });
    }

    const applications = await findApplicationsByJob(req.params.jobId);
    
    // Populate with job seeker info
    const { findUserById } = require('../data/database');
    const applicationsWithUsers = await Promise.all(
      applications.map(async (app) => {
        const user = await findUserById(app.jobSeekerId);
        return {
          ...app,
          jobSeeker: user ? {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone
          } : null
        };
      })
    );

    res.json(applicationsWithUsers);
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get job seeker's applications
router.get('/my-applications', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({ error: 'Only job seekers can view their applications' });
    }

    const applications = await findApplicationsByJobSeeker(req.user.id);
    
    // Populate with job info
    const applicationsWithJobs = await Promise.all(
      applications.map(async (app) => {
        const job = await findJobById(app.jobId);
        return {
          ...app,
          job: job || null
        };
      })
    );

    res.json(applicationsWithJobs);
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update application status (employer only)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({ error: 'Only employers can update application status' });
    }

    const { status } = req.body;
    if (!['pending', 'reviewed', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const application = await findApplicationById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const job = await findJobById(application.jobId);
    if (job.employerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this application' });
    }

    await updateApplication(req.params.id, { status });
    const updatedApplication = await findApplicationById(req.params.id);
    res.json(updatedApplication);
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

