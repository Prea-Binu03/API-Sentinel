const express = require('express')
const router = express.Router()

const Collection = require('../models/Collection')

// Create a new collection
router.post('/', async (req, res) => {
  try {
    const { name, description, requests } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Collection name is required'
      })
    }

    const collection = await Collection.create({
      name,
      description,
      requests
    })

    res.status(201).json({
      success: true,
      message: 'Collection created successfully',
      data: collection
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
})

// Get all collections
router.get('/', async (req, res) => {
  try {
    const collections = await Collection.find().sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: collections.length,
      data: collections
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// Delete a collection
router.delete('/:id', async (req, res) => {
  try {
    const collection = await Collection.findByIdAndDelete(req.params.id)

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Collection deleted successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid collection ID'
    })
  }
})

module.exports = router