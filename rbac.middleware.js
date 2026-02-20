// Role-Based Access Control Middleware

const ROLE_PERMISSIONS = {
  admin: ['read', 'create', 'update', 'delete', 'audit', 'manage-users'],
  doctor: ['read', 'create', 'update', 'audit'],
  nurse: ['read', 'create', 'update'],
  patient: ['read:own'],
  guest: ['read']
};

// Check if user has required role
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required: allowedRoles,
        current: req.user.role
      });
    }

    next();
  };
};

// Check if user has required permission
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];
    
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({
        error: 'Permission denied',
        required: permission,
        role: req.user.role
      });
    }

    next();
  };
};

// Owner-based access control (for patient viewing own records)
const requireOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const patientId = req.params.id;
  
  if (req.user.role === 'admin' || req.user.id === patientId) {
    next();
  } else {
    return res.status(403).json({
      error: 'Access denied - not authorized to view this patient record'
    });
  }
};

module.exports = {
  requireRole,
  requirePermission,
  requireOwnerOrAdmin,
  ROLE_PERMISSIONS
};
