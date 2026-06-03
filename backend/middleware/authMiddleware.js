/**
 * authMiddleware.js
 * Protects all routes — returns 401 if no active session.
 */
const authMiddleware = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

module.exports = authMiddleware;
