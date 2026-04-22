import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import dns from 'node:dns/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import connectDB from './config/db.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import authRoutes from './routes/authRoutes.js'
import jobRoutes from './routes/jobRoutes.js'
import savedJobsRoutes from './routes/savedJobsRoutes.js'
import userRoutes from './routes/userRoutes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../.env') })

// Mongo DB Atlas solution
dns.setServers(['1.1.1.1', '1.0.0.1'])

const app = express()

const PORT = process.env.PORT || 5000

// Middlewares to handle CORS
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

// Connect Database
connectDB()
  .then(() => {
    console.log('Connected to MongoDB successfully!!!')
  })
  .catch((err) => {
    console.log(err)
  })

// Middleware to parse JSON bodies
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/save-jobs', savedJobsRoutes)
app.use('/api/analytics', analyticsRoutes)

// Serve uploaded files
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'), { maxAge: 3600000 }),
)

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
