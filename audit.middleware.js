const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

// In-memory audit logs (replace with database in production)
const auditLogs = [];

// Log file path
const logFilePath = path.join(__dirname, 'audit-logs.json');

// Save audit log to file
const saveAuditLog = (log) => {
  auditLogs.push(log);
  
  // Also save to file for persistence
  try {
    const logs = auditLogs.slice(-1000); // Keep last 1000 logs
    fs.writeFileSync(logFilePath, JSON.stringify(logs, null, 2));
  } catch (err) {
    console.error('Failed to save audit log:', err);
  }
};

// Audit Logger Middleware
const auditLogger = (req, res, next) => {
  // Skip logging for GET requests to reduce noise (optional)
  const skipAuditForGet = false;
  
  if (skipAuditForGet && req.method === 'GET') {
    return next();
  }

  const originalSend = res.send;
  
  res.send = function(data) {
    // Log the request
    const auditLog = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      sessionId: req.headers['x-session-id'] || null, // Track session ID if provided
      userId: req.user?.id || 'anonymous',
      userEmail: req.user?.email || 'unknown',
      userRole: req.user?.role || 'guest',
      institution: req.user?.institution || 'unknown',
      statusCode: res.statusCode,
      requestBody: req.body ? JSON.stringify(req.body).substring(0, 500) : null,
      queryParams: JSON.stringify(req.query),
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    };

    saveAuditLog(auditLog);
    
    // Log sensitive operations
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      console.log(`🔐 [AUDIT] ${req.method} ${req.path} - User: ${req.user?.email || 'anonymous'} - Status: ${res.statusCode}`);
    }

    res.send = originalSend;
    return res.send(data);
  };

  next();
};

// Get audit logs
const getAuditLogs = (req, res) => {
  const { userId, action, minDate, maxDate } = req.query;
  
  let filtered = auditLogs;
  
  if (userId) {
    filtered = filtered.filter(log => log.userId === userId);
  }
  
  if (action) {
    filtered = filtered.filter(log => log.method === action.toUpperCase());
  }
  
  if (minDate) {
    filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(minDate));
  }
  
  if (maxDate) {
    filtered = filtered.filter(log => new Date(log.timestamp) <= new Date(maxDate));
  }
  
  res.json({
    total: filtered.length,
    logs: filtered.slice(-100) // Return last 100 logs
  });
};

// Get audit logs for specific patient
const getPatientAuditLog = (req, res) => {
  const { patientId } = req.params;
  
  const patientLogs = auditLogs.filter(log => 
    log.path.includes(patientId)
  );
  
  res.json({
    patientId,
    total: patientLogs.length,
    logs: patientLogs.slice(-50)
  });
};

module.exports = {
  auditLogger,
  getAuditLogs,
  getPatientAuditLog,
  auditLogs
};
