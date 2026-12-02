/**
 * Role-Based Access Control Middleware for TalentFlow
 */

const ROLES = {
  ADMIN: 'ADMIN',
  RECRUITER: 'RECRUITER',
  EVALUATOR: 'EVALUATOR',
  HR_MANAGER: 'HR_MANAGER'
};

const STAGE_PERMISSIONS = {
  'SCREENED': [ROLES.RECRUITER, ROLES.ADMIN],
  'INTERVIEW': [ROLES.RECRUITER, ROLES.ADMIN],
  'EVALUATED': [ROLES.EVALUATOR, ROLES.ADMIN],
  'APPROVED': [ROLES.HR_MANAGER, ROLES.ADMIN],
  'REJECTED': [ROLES.HR_MANAGER, ROLES.ADMIN]
};

const authorizeStage = (req, res, next) => {
  const { role } = req.user; // Mocked from JWT in real scenario
  const { newStage } = req.body;

  const allowedRoles = STAGE_PERMISSIONS[newStage.toUpperCase()];
  
  if (!allowedRoles) {
    return next(); // If stage isn't restricted, allow (e.g. initial 'APPLIED')
  }

  if (allowedRoles.includes(role)) {
    next();
  } else {
    res.status(403).json({ 
      error: 'Permission Denied', 
      message: `Role '${role}' is not authorized to move candidates to '${newStage}'` 
    });
  }
};

const mockAuth = (req, res, next) => {
  // For demo: pull role from headers or default to ADMIN
  req.user = {
    id: 'demo-user-id',
    role: req.headers['x-role'] || ROLES.ADMIN
  };
  next();
};

module.exports = { authorizeStage, mockAuth, ROLES };
