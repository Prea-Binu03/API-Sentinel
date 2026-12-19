const mongoose = require('mongoose')

const requestSchema = new mongoose.Schema({
  method: {
    type: String,
    required: true,
    uppercase: true
  },
  url: {
    type: String,
    required: true
  },
  status: {
    type: Number,
    default: 0
  },
  responseTime: {
    type: Number,
    default: 0
  },
  responseBody: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Request', requestSchema)