import express from 'express'

import {
  createJob,
  deleteJob,
  getJobById,
  getJobs,
  getJobsEmployer,
  toggleCloseJob,
  updateJob,
} from '../controllers/jobController.js'

import authMiddleware from '../middlewares/authMiddleware.js'

const router = express.Router()

router.route('/').post(authMiddleware, createJob).get(getJobs)
router.route('/get-jobs-employer').get(authMiddleware, getJobsEmployer)
router
  .route('/:id')
  .get(getJobById)
  .put(authMiddleware, updateJob)
  .delete(authMiddleware, deleteJob)
router.patch('/:id/toggle-close', authMiddleware, toggleCloseJob)

export default router
