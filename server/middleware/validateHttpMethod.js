
const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

// Check whether a given value is a valid HTTP method
function isValidMethod(method) {
  return typeof method === 'string' &&
    ALLOWED_METHODS.includes(method.toUpperCase())
}

// Middleware to reject unsupported HTTP methods
function validateHttpMethod(req, res, next) {
  // Allow CORS preflight requests
  if (req.method === 'OPTIONS') {
    return next()
  }

  if (!ALLOWED_METHODS.includes(req.method)) {
    return res.status(405)
      .set('Allow', ALLOWED_METHODS.join(', '))
      .json({
        success: false,
        message: `Method ${req.method} is not allowed. Allowed methods: ${ALLOWED_METHODS.join(', ')}`
      })
  }

  next()
}

module.exports = validateHttpMethod
module.exports.ALLOWED_METHODS = ALLOWED_METHODS
module.exports.isValidMethod = isValidMethod
