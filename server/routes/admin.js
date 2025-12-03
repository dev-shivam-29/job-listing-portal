const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const {
  getUsers,
  findUserById,
  updateUser,
  deleteUser,
  getJobs,
  deleteJob,
  getApplications,
  updateApplication,
  deleteApplication,
  findJobById,
  findApplicationById
} = require('../data/database');

const router = express.Router();

// Protect all admin routes
router.use(authenticateToken, authorizeRole('admin'));

// Users management
router.get('/users', async (req, res) => {
  try {
    const users = await getUsers();
    res.json(users.map(({ password, ...u }) => u));
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body; // expected: 'admin' | 'recruiter' | 'employer' | 'jobseeker'
    const allowed = ['admin', 'recruiter', 'employer', 'jobseeker'];
    if (!allowed.includes(role)) return res.status(400).json({ error: 'Invalid role' });

    const user = await findUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await updateUser(req.params.id, { userType: role });
    const updated = await findUserById(req.params.id);
    const { password, ...safe } = updated;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await findUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await deleteUser(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Jobs management
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await getJobs();
    res.json(jobs);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/jobs/:id', async (req, res) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    await deleteJob(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Applications management
router.get('/applications', async (req, res) => {
  try {
    const applications = await getApplications();
    res.json(applications);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/applications/:id/status', async (req, res) => {
  try {
    const { status } = req.body; // pending | reviewed | accepted | rejected
    const allowed = ['pending', 'reviewed', 'accepted', 'rejected'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const app = await findApplicationById(req.params.id);
    if (!app) return res.status(404).json({ error: 'Application not found' });

    await updateApplication(req.params.id, { status });
    const updated = await findApplicationById(req.params.id);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/applications/:id', async (req, res) => {
  try {
    const app = await findApplicationById(req.params.id);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    await deleteApplication(req.params.id);
    res.json({ message: 'Application deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
