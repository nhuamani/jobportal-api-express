import express from 'express'
import {
  deleteResume,
  getPublicProfile,
  updateProfile,
} from '../controllers/userController.js'
import authMiddleware from '../middlewares/authMiddleware.js'

const router = express.Router()

// Protected routes
router.put('/profile', authMiddleware, updateProfile)
router.delete('/resume', authMiddleware, deleteResume)

// Public route
router.get('/:id', getPublicProfile)

export default router
