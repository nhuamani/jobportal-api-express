import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

dotenv.config({ path: './.env' })

const authMiddleware = async (req, res, next) => {
  try {
    let token = req.headers.authorization

    if (token && token.startsWith('Bearer')) {
      token = token.split(' ')[1] // Extraer token
      const decoded = jwt.verify(token, process.env.JWT_SECRET)

      const user = await User.findById(decoded.userId).select('-password')
      if (!user) {
        return res.status(401).json({ message: 'User not found' })
      }

      req.user = user // Ahora req.user es el documento
      next()
    } else {
      res.status(401).json({ message: 'Not authorized, no token' })
    }
  } catch (err) {
    res.status(401).json({ message: 'Token failed', error: err.message })
  }
}

export default authMiddleware
