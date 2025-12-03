const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const {
  getJobs,
  saveJob,
  findJobById,
  findJobsByEmployer,
  updateJob,
  deleteJob
} = require('../data/database');

const router = express.Router();

// Get all jobs (public, with optional filters)
router.get('/', async (req, res) => {
  try {
    let jobs = await getJobs();
    const { search, location, jobType, minSalary, maxSalary } = req.query;

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase();
      jobs = jobs.filter(job =>
        job.title.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower) ||
        job.companyName.toLowerCase().includes(searchLower)
      );
    }

    if (location) {
      const locationLower = location.toLowerCase();
      jobs = jobs.filter(job =>
        job.location.toLowerCase().includes(locationLower)
      );
    }

    if (jobType) {
      jobs = jobs.filter(job => job.jobType === jobType);
    }

    if (req.query.workType) {
      jobs = jobs.filter(job => job.workType === req.query.workType);
    }

    if (minSalary) {
      jobs = jobs.filter(job => job.salaryRange?.min >= parseInt(minSalary));
    }

    if (maxSalary) {
      jobs = jobs.filter(job => job.salaryRange?.max <= parseInt(maxSalary));
    }

    // Sort by newest first
    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create job (employer or recruiter)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (!['employer', 'recruiter'].includes(req.user.userType)) {
      return res.status(403).json({ error: 'Only employers or recruiters can create jobs' });
    }

    const {
      title,
      description,
      qualifications,
      responsibilities,
      location,
      jobType,
      workType,
      salaryRange
    } = req.body;

    if (!title || !description || !location || !jobType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const user = await require('../data/database').findUserById(req.user.id);

    const job = {
      id: uuidv4(),
      employerId: req.user.id,
      companyName: user.companyName || 'Company',
      title,
      description,
      qualifications: qualifications || [],
      responsibilities: responsibilities || [],
      location,
      jobType,
      workType: workType || null,
      salaryRange: salaryRange || { min: null, max: null },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await saveJob(job);
    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update job (employer or recruiter, own jobs)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (!['employer', 'recruiter'].includes(req.user.userType)) {
      return res.status(403).json({ error: 'Only employers or recruiters can update jobs' });
    }

    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.employerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    await updateJob(req.params.id, updates);
    const updatedJob = await findJobById(req.params.id);
    res.json(updatedJob);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete job (employer or recruiter, own jobs)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (!['employer', 'recruiter'].includes(req.user.userType)) {
      return res.status(403).json({ error: 'Only employers or recruiters can delete jobs' });
    }

    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.employerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }

    await deleteJob(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user's jobs (employer or recruiter)
router.get('/my-jobs', authenticateToken, async (req, res) => {
  try {
    if (!['employer', 'recruiter'].includes(req.user.userType)) {
      return res.status(403).json({ error: 'Only employers or recruiters can view their jobs' });
    }

    const jobs = await findJobsByEmployer(req.user.id);
    res.json(jobs);
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Backwards compatible: employer endpoint
router.get('/employer/my-jobs', authenticateToken, async (req, res) => {
  try {
    if (!['employer', 'recruiter'].includes(req.user.userType)) {
      return res.status(403).json({ error: 'Only employers or recruiters can view their jobs' });
    }

    const jobs = await findJobsByEmployer(req.user.id);
    res.json(jobs);
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

