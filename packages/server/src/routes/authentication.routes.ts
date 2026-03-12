import { Router, Request, Response, NextFunction } from 'express';
import { authLimiter } from '../middleware/rate-limiter.js';
import { AppError } from '../middleware/error-handler.js';
import {
  authenticationOptionsSchema,
  authenticationResponseSchema,
} from '../validation/schemas.js';
import { findUserByUsername } from '../db/repositories/user.repository.js';
import {
  findCredentialsByUserId,
  findCredentialById,
  updateCredentialCounter,
} from '../db/repositories/credential.repository.js';
import {
  generateAuthenticationConfig,
  verifyAuthentication,
} from '../services/webauthn.service.js';

const router = Router();

router.post(
  '/options',
  authLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = authenticationOptionsSchema.parse(req.body);

      let credentials: import('../db/repositories/credential.repository.js').Credential[] = [];

      if (username) {
        const user = findUserByUsername(username);
        if (!user) {
          throw new AppError(404, 'User not found.');
        }
        credentials = findCredentialsByUserId(user.id);
        req.session.userId = user.id;
      }

      const options = await generateAuthenticationConfig(credentials);
      req.session.currentChallenge = options.challenge;

      res.json(options);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/verify',
  authLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { currentChallenge } = req.session;

      if (!currentChallenge) {
        throw new AppError(400, 'No active authentication challenge. Please restart login.');
      }

      const response = authenticationResponseSchema.parse(req.body);

      // Find credential by ID from the response
      const credential = findCredentialById(response.id);
      if (!credential) {
        throw new AppError(401, 'Authentication failed.');
      }

      // Verify the credential belongs to the user identified during options phase
      // (prevents IDOR: using a valid credential to log in as a different user)
      if (req.session.userId && credential.userId !== req.session.userId) {
        throw new AppError(401, 'Authentication failed.');
      }

      let verification: Awaited<ReturnType<typeof verifyAuthentication>>;
      try {
        verification = await verifyAuthentication(
          currentChallenge,
          response as Parameters<typeof verifyAuthentication>[1],
          credential
        );
      } catch (verifyErr) {
        // Clear challenge on failure too (single-use)
        req.session.currentChallenge = undefined;
        const message = verifyErr instanceof Error ? verifyErr.message : 'Verification error';
        throw new AppError(400, `Authentication failed: ${message}`);
      }

      // Clear challenge immediately after use (single-use)
      req.session.currentChallenge = undefined;

      if (!verification.verified) {
        throw new AppError(401, 'Authentication verification failed.');
      }

      // Update counter to prevent replay attacks
      updateCredentialCounter(credential.id, verification.authenticationInfo.newCounter);

      req.session.userId = credential.userId;

      res.json({ verified: true });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
