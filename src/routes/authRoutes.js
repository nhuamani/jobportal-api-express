import express from 'express'
import {
  getUserProfile,
  loginUser,
  registerUser,
} from '../controllers/authController.js'
import authMiddleware from '../middlewares/authMiddleware.js'
import uploadMiddleware from '../middlewares/uploadMiddleware.js'

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/profile', authMiddleware, getUserProfile)

router.post('/upload-image', uploadMiddleware.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' })
  }

  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${
    req.file.filename
  }`

  console.log(imageUrl)

  res.status(200).json({ imageUrl })
})

export default router
