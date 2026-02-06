import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import User from '../models/User.js'

// Update user profile (name, avatar, company details)
export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      avatar,
      resume,
      companyName,
      companyDescription,
      companyLogo,
    } = req.body
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.name = name || user.name
    user.avatar = avatar || user.avatar
    user.resume = resume || user.resume

    // If employer, allow updating company info
    if (user.role === 'employer') {
      user.companyName = companyName || user.companyName
      user.companyName = companyDescription || user.companyDescription
      user.companyLogo = companyLogo || user.companyLogo
    }

    await user.save()

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      resume: user.resume || '',
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Delete resume File (Jobseeker only)
export const deleteResume = async (req, res) => {
  try {
    const { resumeUrl } = req.body

    // Extract file name from the URL
    const fileName = resumeUrl?.split('/')?.pop()

    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    if (user.role !== 'jobseeker') {
      return res
        .status(403)
        .json({ message: 'Only jobseekers can delete their resume' })
    }

    // Construct the full path to the resume file
    const __filename = fileURLToPath(import.meta.url)
    const __dirname = path.dirname(__filename)
    const filePath = path.join(__dirname, '../../uploads', fileName)

    // Check if the file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Resume file not found' })
    }

    // Delete the file
    fs.unlinkSync(filePath)

    user.resume = ''
    await user.save()

    res.status(200).json({ message: 'Resume deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get user public profile
export const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password')

    if (!user) return res.status(404).json({ message: 'User not found' })

    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
