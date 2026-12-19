
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')

const requestRoutes = require('./routes/requestRoutes')
const collectionRoutes = require('./routes/collectionRoutes')
const validateHttpMethod = require('./middleware/validateHttpMethod')

const app = express()

// Reject unsupported HTTP methods
app.use(validateHttpMethod)

// Enable CORS
app.use(cors())

// Parse JSON request bodies
app.use(express.json({ limit: '1mb' }))

// Welcome route
app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome to API Sentinel Backend!'
  })
})

// API routes
app.use('/api/requests', requestRoutes)
app.use('/api/collections', collectionRoutes)

// Handle unknown routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  })
})

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.message)

  // Handle invalid JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format'
    })
  }

  // Handle oversized request body
  if (err.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large'
    })
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`API Sentinel server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
