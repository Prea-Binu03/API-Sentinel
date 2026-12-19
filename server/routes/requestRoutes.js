const express = require('express')
const router = express.Router()

const Request = require('../models/Request')

// Save API request history
router.post('/', async (req, res) => {
  try {
    const newRequest = await Request.create(req.body)

    res.status(201).json({
      success: true,
      message: 'Request history saved successfully',
      data: newRequest
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
})

// Get all request history
router.get('/', async (req, res) => {
  try {
    const requests = await Request.find().sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// Delete all request history
router.delete('/', async (req, res) => {
  try {
    await Request.deleteMany({})

    res.status(200).json({
      success: true,
      message: 'Request history cleared successfully'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

module.exports = router