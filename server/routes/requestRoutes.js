
const express = require('express')
const router = express.Router()

const Request = require('../models/Request')

const {
  ALLOWED_METHODS,
  isValidMethod
} = require('../middleware/validateHttpMethod')

// Validate HTTP and HTTPS URLs
function isValidUrl(urlStr) {
  if (typeof urlStr !== 'string' || !urlStr.trim()) {
    return false
  }

  try {
    const parsedUrl = new URL(urlStr.trim())

    return (
      ['http:', 'https:'].includes(parsedUrl.protocol) &&
      Boolean(parsedUrl.hostname)
    )
  } catch {
    return false
  }
}

// Save API request history
router.post('/', async (req, res) => {
  try {
    const {
      method,
      url,
      status = 0,
      responseTime = 0,
      responseBody = null
    } = req.body || {}

    // Validate HTTP method
    if (typeof method !== 'string' || !method.trim()) {
      return res.status(400).json({
        success: false,
        message: 'HTTP method is required'
      })
    }

    if (!isValidMethod(method)) {
      return res.status(400).json({
        success: false,
        message: `Invalid HTTP method. Allowed methods: ${ALLOWED_METHODS.join(', ')}`
      })
    }

    // Validate URL
    if (!isValidUrl(url)) {
      return res.status(400).json({
        success: false,
        message: 'A valid HTTP or HTTPS URL is required'
      })
    }

    // Validate response status
    if (
      !Number.isInteger(status) ||
      status < 0 ||
      status > 599
    ) {
      return res.status(400).json({
        success: false,
        message: 'Status must be a valid HTTP status code'
      })
    }

    // Validate response time
    if (
      typeof responseTime !== 'number' ||
      !Number.isFinite(responseTime) ||
      responseTime < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Response time must be a non-negative number'
      })
    }

    // Save only approved fields
    const newRequest = await Request.create({
      method: method.trim().toUpperCase(),
      url: url.trim(),
      status,
      responseTime,
      responseBody
    })

    return res.status(201).json({
      success: true,
      message: 'Request history saved successfully',
      data: newRequest
    })

  } catch (error) {
    console.error('Save request error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to save request history'
    })
  }
})

// Get all request history
router.get('/', async (req, res) => {
  try {
    const requests = await Request.find()
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    })

  } catch (error) {
    console.error('Get requests error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve request history'
    })
  }
})

// Delete all request history
router.delete('/', async (req, res) => {
  try {
    await Request.deleteMany({})

    return res.status(200).json({
      success: true,
      message: 'Request history cleared successfully'
    })

  } catch (error) {
    console.error('Delete requests error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to clear request history'
    })
  }
})

module.exports = router
