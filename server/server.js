const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')

const requestRoutes = require('./routes/requestRoutes')
const collectionRoutes = require('./routes/collectionRoutes')

const app = express()

app.use(cors())
app.use(express.json())

// Welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to API Sentinel Backend!'
  })
})

// API routes
app.use('/api/requests', requestRoutes)
app.use('/api/collections', collectionRoutes)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`API Sentinel server running on port ${PORT}`)
  })
}

startServer()