import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1h' })
}

// Register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password, avatar, role } = req.body
    console.log(req.body)

    const userExists = await User.findOne({ email })
    if (userExists)
      return res.status(400).json({ message: 'User already exists' })

    const user = await User.create({
      name,
      email,
      password, // ⚠️ debe hashearse en el User model (pre save)
      avatar,
      role: role || 'user',
    })

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user._id),
      companyName: user.companyName || '',
      companyDescription: user.companyDescription || '',
      companyLogo: user.companyLogo ?? '',
      resume: user.resume || '',
    })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ message: err.message })
  }
}

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email })
    const isMatch = await user.matchPassword(password)

    if (!user || !isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    // console.log('HASH:', user.password)

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      avatar: user.avatar || '',
      companyName: user.companyName || '',
      companyDescription: user.companyDescription || '',
      companyLogo: user.companyLogo || '',
      resume: user.resume || '',
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: err.message })
  }
}

// Get user profile
const getUserProfile = async (req, res) => {
  // console.log(console.log('USER middleware:', req.user)) // req.user._id  req.user.id

  try {
    res.status(200).json(req.user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export { getUserProfile, loginUser, registerUser }

