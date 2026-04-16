const errorHandler = (err, req, res, next) => {
  // Safely extract error message — handles all edge cases
  const errMessage = err?.message || (typeof err === 'string' ? err : 'Internal Server Error');
  const errStack = err?.stack || '';

  console.error('Error:', errMessage);
  if (errStack) console.error(errStack);

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Mongoose duplicate key error
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(400).json({ message: `Duplicate value for ${field}.` });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }

  // JWT errors
  if (err?.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token.' });
  }
  if (err?.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token expired.' });
  }

  const statusCode = err?.statusCode || 500;
  res.status(statusCode).json({
    message: errMessage,
    ...(process.env.NODE_ENV === 'development' && { stack: errStack })
  });
};

module.exports = errorHandler;
