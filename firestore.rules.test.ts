// Security rule verification specification (Phase 0 Red Team Payloads)
// Targets: firestore.rules against firebase-blueprint.json
export const SECURITY_RULE_ASSERTIONS = [
  { id: 1, case: 'Unauthenticated get /members/u1', expected: 'PERMISSION_DENIED' },
  { id: 2, case: 'Non-owner authenticated get /members/u2', expected: 'PERMISSION_DENIED' },
  { id: 3, case: 'Non-admin list /members', expected: 'PERMISSION_DENIED' },
  { id: 4, case: 'Owner update grossCommissionUsd on /members/u1', expected: 'PERMISSION_DENIED' },
  { id: 5, case: 'Owner update rank to Diamond on /members/u1', expected: 'PERMISSION_DENIED' },
  { id: 6, case: 'Owner create /members/u1 with starter_active', expected: 'PERMISSION_DENIED' },
  { id: 7, case: 'Self-referral create /referrals/u1 where sponsorUid == u1', expected: 'PERMISSION_DENIED' },
  { id: 8, case: 'Referral create with unknown sponsorCode', expected: 'PERMISSION_DENIED' },
  { id: 9, case: 'Shadow field isAdmin:true on /members/u1', expected: 'PERMISSION_DENIED' },
  { id: 10, case: 'Unverified email spoofing admin email', expected: 'PERMISSION_DENIED' },
  { id: 11, case: 'Oversized displayName > 80 chars', expected: 'PERMISSION_DENIED' },
  { id: 12, case: 'Forged createdAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
] as const;
