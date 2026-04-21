import express from 'express'

import {
    applyToJob,
    getApplicantsForJob,
    getApplicationById,
    getMyApplications,
    updateStatus
} from '../controllers/applicationController.js'
import authMiddleware from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/:jobId/apply', authMiddleware, applyToJob)
router.get('/my-applications', authMiddleware, getMyApplications)
router.get('/job/:jobId', authMiddleware, getApplicantsForJob)
router.get('/:id', authMiddleware, getApplicationById)
router.patch('/:id/status', authMiddleware, updateStatus)

export default router