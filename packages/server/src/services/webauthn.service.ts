import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type GenerateRegistrationOptionsOpts,
  type VerifyRegistrationResponseOpts,
  type GenerateAuthenticationOptionsOpts,
  type VerifyAuthenticationResponseOpts,
} from '@simplewebauthn/server';
import { config } from '../config.js';
import type { Credential } from '../db/repositories/credential.repository.js';
import type { User } from '../db/repositories/user.repository.js';

export async function generateRegistrationConfig(
  user: User,
  existingCredentials: Credential[]
) {
  const opts: GenerateRegistrationOptionsOpts = {
    rpName: config.rpName,
    rpID: config.rpId,
    userName: user.username,
    userID: new TextEncoder().encode(user.id),
    attestationType: 'none',
    excludeCredentials: existingCredentials.map((cred) => ({
      id: cred.id,
      transports: cred.transports as AuthenticatorTransport[],
    })),
    authenticatorSelection: {
      residentKey: 'preferred',
      userVerification: 'required',
    },
  };

  return generateRegistrationOptions(opts);
}

export async function verifyRegistration(
  expectedChallenge: string,
  response: VerifyRegistrationResponseOpts['response']
) {
  const opts: VerifyRegistrationResponseOpts = {
    response,
    expectedChallenge,
    expectedOrigin: config.rpOrigin,
    expectedRPID: config.rpId,
  };

  return verifyRegistrationResponse(opts);
}

export async function generateAuthenticationConfig(credentials: Credential[]) {
  const opts: GenerateAuthenticationOptionsOpts = {
    rpID: config.rpId,
    userVerification: 'preferred',
    allowCredentials:
      credentials.length > 0
        ? credentials.map((cred) => ({
            id: cred.id,
            transports: cred.transports as AuthenticatorTransport[],
          }))
        : undefined,
  };

  return generateAuthenticationOptions(opts);
}

export async function verifyAuthentication(
  expectedChallenge: string,
  response: VerifyAuthenticationResponseOpts['response'],
  credential: Credential
) {
  const opts: VerifyAuthenticationResponseOpts = {
    response,
    expectedChallenge,
    expectedOrigin: config.rpOrigin,
    expectedRPID: config.rpId,
    credential: {
      id: credential.id,
      publicKey: credential.publicKey as Uint8Array<ArrayBuffer>,
      counter: credential.counter,
      transports: credential.transports as AuthenticatorTransport[],
    },
  };

  return verifyAuthenticationResponse(opts);
}
