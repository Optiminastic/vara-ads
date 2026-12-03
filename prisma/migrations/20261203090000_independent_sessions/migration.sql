-- Independent DSP / SSP sessions.
--
-- Touches ONLY the "session" table: two new columns, constraint changes and
-- re-classification of existing rows. No row is deleted; tokens, expiry and
-- user ids are untouched; no business table is involved.
--
-- Order matters: classify app sessions (they have a parent AND a dsp/ssp
-- workspace) BEFORE detaching parents. Old central sessions also carry
-- activeWorkspace (their "last used" marker), so workspace alone is not enough.

-- 1. Explicit session type. Existing rows get 'login' only transiently; the
--    next two statements reclassify every one of them.
ALTER TABLE "session" ADD COLUMN "sessionType" TEXT NOT NULL DEFAULT 'login';
ALTER TABLE "session" ADD COLUMN "loginTarget" TEXT;

-- 2. Classify.
UPDATE "session" SET "sessionType" = 'app'
 WHERE "parentSessionId" IS NOT NULL AND "activeWorkspace" IN ('dsp', 'ssp');
UPDATE "session" SET "sessionType" = 'legacy' WHERE "sessionType" = 'login';

-- 3. No cascade ever again: deleting a row can only NULL a reference.
ALTER TABLE "session" DROP CONSTRAINT "session_parentSessionId_fkey";
ALTER TABLE "session" ADD CONSTRAINT "session_parentSessionId_fkey"
  FOREIGN KEY ("parentSessionId") REFERENCES "session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 4. Detach every row (app sessions now stand alone).
UPDATE "session" SET "parentSessionId" = NULL WHERE "parentSessionId" IS NOT NULL;

-- 5. Invariants: a login row has no workspace; an app row has exactly one.
--    (Explicit IS NOT NULL: "NULL IN (...)" is unknown, which CHECK would let through.)
ALTER TABLE "session" ADD CONSTRAINT "session_type_check" CHECK (
     ("sessionType" = 'login'
        AND "activeWorkspace" IS NULL
        AND ("loginTarget" IS NULL OR "loginTarget" IN ('dsp', 'ssp')))
  OR ("sessionType" = 'app'
        AND "activeWorkspace" IS NOT NULL
        AND "activeWorkspace" IN ('dsp', 'ssp')
        AND "loginTarget" IS NULL)
  OR ("sessionType" = 'legacy')
);

-- 6. Lookups by user + type (global logout, device counts, cleanup).
CREATE INDEX "session_userId_sessionType_idx" ON "session"("userId", "sessionType");
