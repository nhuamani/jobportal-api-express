import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import dns from 'node:dns/promises'
import path from 'path'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'

dotenv.config({ path: './.env' })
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

// Serve uploaded files
app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'uploads'), { maxAge: 3600000 }),
)

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
