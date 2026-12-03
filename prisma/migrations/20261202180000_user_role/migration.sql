-- Additive: admin flag for payout operations. Existing users default to "user".
ALTER TABLE "user" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'user';
