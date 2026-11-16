const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ') 
    ? authHeader.split(' ')[1] 
    : authHeader;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    if (decoded && decoded.id && !decoded._id) {
      req.user._id = decoded.id;
    } else if (decoded && decoded._id && !decoded.id) {
      req.user.id = decoded._id;
    }
    next();
  } catch (err) {
    console.log("JWT Error:", err.name);

    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired, please login again.',
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token provided.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Authentication failed. Please login again.',
    });
  }
};
