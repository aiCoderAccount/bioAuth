import { Router, Request, Response, NextFunction } from 'express';
import { authLimiter } from '../middleware/rate-limiter.js';
import { AppError } from '../middleware/error-handler.js';
import { findUserById } from '../db/repositories/user.repository.js';
import {
  findCredentialsByUserId,
  deleteCredential,
  findCredentialById,
} from '../db/repositories/credential.repository.js';
import { credentialIdParamSchema } from '../validation/schemas.js';

const router = Router();

router.get('/me', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.session;
    if (!userId) {
      throw new AppError(401, 'Not authenticated.');
    }

    const user = findUserById(userId);
    if (!user) {
      throw new AppError(401, 'User not found.');
    }

    const credentials = findCredentialsByUserId(userId);

    res.json({
      user: { id: user.id, username: user.username, createdAt: user.createdAt },
      credentials: credentials.map((c) => ({
        id: c.id,
        deviceType: c.deviceType,
        backedUp: c.backedUp,
        transports: c.transports,
        createdAt: c.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req: Request, res: Response, next: NextFunction) => {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

router.delete('/credentials/:id', authLimiter, (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.session;
    if (!userId) {
      throw new AppError(401, 'Not authenticated.');
    }

    const { id } = credentialIdParamSchema.parse(req.params);

    const credential = findCredentialById(id);
    if (!credential) {
      throw new AppError(404, 'Credential not found.');
    }

    if (credential.userId !== userId) {
      throw new AppError(403, 'You do not have permission to delete this credential.');
    }

    // Ensure at least one credential remains
    const allCredentials = findCredentialsByUserId(userId);
    if (allCredentials.length <= 1) {
      throw new AppError(400, 'Cannot delete the last credential. You would be locked out.');
    }

    deleteCredential(id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
