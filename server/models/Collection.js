const mongoose = require('mongoose')

const collectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  requests: [
    {
      method: {
        type: String,
        required: true,
        uppercase: true
      },
      url: {
        type: String,
        required: true
      },
      body: {
        type: mongoose.Schema.Types.Mixed,
        default: null
      },
      headers: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
      }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Collection', collectionSchema)