# Security Specification — quidproquo. Firestore Database

## 1. Data Invariants
1. **Unique Referral Identity**: Each `/referralCodes/{code}` document belongs to a single `ownerUid` and cannot be overwritten by another user.
2. **PII Isolation**: Email addresses and Telegram handles live strictly inside `/members/{userId}` and `/interestLeads/{leadId}` and are readable only by the document owner or a verified Admin.
3. **Zero Self-Referral**: A `/referrals/{referredUid}` record cannot have `sponsorUid == referredUid`, and `sponsorCode` must resolve to an existing `/referralCodes/{code}` document whose `ownerUid == sponsorUid`.
4. **Admin-Only Financial & Rank Authority**: Users cannot set or increment their own `directSalesCount`, `grossCommissionUsd`, `rank`, `accountType: 'starter_active'`, or referral `commissionUsd` / `status: 'verified'`.
5. **Server Timestamp Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`, and `createdAt` is immutable.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read on `/members/user123` -> `PERMISSION_DENIED`
2. Non-owner authenticated `get` on `/members/otherUser` -> `PERMISSION_DENIED`
3. Non-admin `list` on `/members` -> `PERMISSION_DENIED`
4. Member updating their own `grossCommissionUsd` from `0` to `500` -> `PERMISSION_DENIED`
5. Member updating their own `rank` from `Associate` to `Diamond` -> `PERMISSION_DENIED`
6. Member creating `/members/uid` with `accountType: 'starter_active'` -> `PERMISSION_DENIED`
7. Self-referral creation on `/referrals/{uid}` where `sponsorUid == uid` -> `PERMISSION_DENIED`
8. Referral creation with nonexistent `sponsorCode` -> `PERMISSION_DENIED`
9. Shadow field injection (`isAdmin: true`) on `/members/{uid}` create or update -> `PERMISSION_DENIED`
10. Unverified email spoofing admin email (`email_verified: false`) -> `PERMISSION_DENIED`
11. Oversized `displayName` (`> 80` chars) or invalid ID path (`1.5KB` string) -> `PERMISSION_DENIED`
12. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
13. Telegram/anonymous session (`email_verified: false`) attempting admin `list`, `/admins` access, or sale verification -> `PERMISSION_DENIED`
14. User submitting `/paymentClaims/{id}` with altered `recipientAddress`, `amountUsd != 50`, or `status: 'verified'` -> `PERMISSION_DENIED`
15. Member writing malformed or oversized `walletAddress` (not `''` or `0x` + 40 hex chars) -> `PERMISSION_DENIED`
16. User creating `/withdrawalRequests/{id}` with `amountUsd < 10`, `amountUsd > grossCommissionUsd`, or `status: 'paid'` -> `PERMISSION_DENIED`
17. Non-admin creating or modifying `/vipAccounts/{uid}` or `/vipBriefings/{id}` -> `PERMISSION_DENIED`
18. Non-VIP member submitting `/vipPayoutRequests/{id}` without an active `/vipAccounts/{uid}` document -> `PERMISSION_DENIED`



