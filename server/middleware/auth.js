import jwt from 'jsonwebtoken';
import { getDB } from '../data/dbStore.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'darulhuda_hifztracker_saas_secret_2026';
export const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'darulhuda_hifztracker_refresh_secret_2026';

export function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      madrassaId: user.madrassaId || null,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export function signRefreshToken(user) {
  return jwt.sign({ userId: user._id }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDB();
    const user = db.users.find((u) => u._id === decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User account not found or deactivated.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired JWT token.' });
  }
}

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
      });
    }
    next();
  };
}

export function tenantIsolation(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role === 'SUPER_ADMIN') {
    req.madrassaId = req.query.madrassaId || req.body?.madrassaId || null;
    return next();
  }
  if (!req.user.madrassaId) {
    return res.status(403).json({ error: 'No Madrassa tenant bound to this account.' });
  }
  const db = getDB();
  const tenant = db.madrassas.find((m) => m._id === req.user.madrassaId);
  if (!tenant) {
    return res.status(404).json({ error: 'Tenant Madrassa not found.' });
  }
  if (tenant.status !== 'ACTIVE') {
    return res.status(403).json({
      error: `Madrassa account status is ${tenant.status}. Please contact Platform Super Admin.`,
    });
  }
  req.madrassaId = tenant._id;
  req.tenant = tenant;
  next();
}
