import express from 'express'
import { getEmployerAnalytics } from '../controllers/analyticsController.js'
import authMiddleware from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get('/overview', authMiddleware, getEmployerAnalytics)

export default router