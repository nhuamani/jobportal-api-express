import { Router } from 'express'
import {
    getMySavedJobs,
    saveJob,
    toggleSaveJob,
    unsaveJob,
} from '../controllers/savedJobsController.js'
import authMiddleware from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/:jobId', authMiddleware, saveJob)
router.delete('/:jobId', authMiddleware, unsaveJob)
router.get('/my', authMiddleware, getMySavedJobs)
router.post('/togglesave/:jobId', authMiddleware, toggleSaveJob)

export default router
