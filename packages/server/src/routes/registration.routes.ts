import { Router, Request, Response, NextFunction } from 'express';
import { authLimiter } from '../middleware/rate-limiter.js';
import { AppError } from '../middleware/error-handler.js';
import {
  registrationOptionsSchema,
  registrationResponseSchema,
} from '../validation/schemas.js';
import {
  findUserByUsername,
  createUser,
} from '../db/repositories/user.repository.js';
import {
  findCredentialsByUserId,
  saveCredential,
} from '../db/repositories/credential.repository.js';
import {
  generateRegistrationConfig,
  verifyRegistration,
} from '../services/webauthn.service.js';

const router = Router();

router.post(
  '/options',
  authLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = registrationOptionsSchema.parse(req.body);

      let user = findUserByUsername(username);
      if (!user) {
        user = createUser(username);
      }

      const existingCredentials = findCredentialsByUserId(user.id);
      const options = await generateRegistrationConfig(user, existingCredentials);

      req.session.currentChallenge = options.challenge;
      req.session.userId = user.id;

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
      const { currentChallenge, userId } = req.session;

      if (!currentChallenge || !userId) {
        throw new AppError(400, 'No active registration challenge. Please restart registration.');
      }

      const response = registrationResponseSchema.parse(req.body);

      const verification = await verifyRegistration(
        currentChallenge,
        response as Parameters<typeof verifyRegistration>[1]
      );

      // Clear challenge immediately after use (single-use)
      req.session.currentChallenge = undefined;

      if (!verification.verified || !verification.registrationInfo) {
        throw new AppError(400, 'Registration verification failed.');
      }

      const { credential } = verification.registrationInfo;

      saveCredential({
        id: credential.id,
        userId,
        publicKey: credential.publicKey,
        counter: credential.counter,
        deviceType: verification.registrationInfo.credentialDeviceType,
        backedUp: verification.registrationInfo.credentialBackedUp,
        transports: (response.response.transports ?? []),
      });

      res.json({ verified: true });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
