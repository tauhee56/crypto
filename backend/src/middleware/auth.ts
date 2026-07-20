import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Access token required' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; email: string; role: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, isActive: true, isFrozen: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'Invalid or expired token' });
      return;
    }

    if (user.isFrozen) {
      res.status(403).json({ success: false, message: 'Account has been frozen. Please contact support.' });
      return;
    }

    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

export const requireSupport = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || !['SUPPORT', 'MANAGER', 'ADMIN'].includes(req.user.role)) {
    res.status(403).json({ success: false, message: 'Support staff access required' });
    return;
  }
  next();
};

export const requireManager = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || !['MANAGER', 'ADMIN'].includes(req.user.role)) {
    res.status(403).json({ success: false, message: 'Manager access required' });
    return;
  }
  next();
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Access denied. Insufficient permissions.' });
      return;
    }
    next();
  };
};
