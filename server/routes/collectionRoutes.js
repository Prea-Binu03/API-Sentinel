
const express = require('express')
const router = express.Router()

const mongoose = require('mongoose')
const Collection = require('../models/Collection')

// Create a new collection
router.post('/', async (req, res) => {
  try {
    const { name, description, requests } = req.body || {}

    // Validate collection name
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Collection name is required'
      })
    }

    // Validate description
    if (
      description !== undefined &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string'
      })
    }

    // Validate requests
    if (
      requests !== undefined &&
      !Array.isArray(requests)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Requests must be an array'
      })
    }

    const collection = await Collection.create({
      name: name.trim(),
      description: description || '',
      requests: requests || []
    })

    return res.status(201).json({
      success: true,
      message: 'Collection created successfully',
      data: collection
    })

  } catch (error) {
    console.error('Create collection error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to create collection'
    })
  }
})

// Get all collections
router.get('/', async (req, res) => {
  try {
    const collections = await Collection.find()
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: collections.length,
      data: collections
    })

  } catch (error) {
    console.error('Get collections error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve collections'
    })
  }
})

// Delete a collection
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid collection ID'
      })
    }

    const collection = await Collection.findByIdAndDelete(id)

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Collection deleted successfully'
    })

  } catch (error) {
    console.error('Delete collection error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Failed to delete collection'
    })
  }
})

module.exports = router
