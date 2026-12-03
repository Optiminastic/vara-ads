-- Additive only: session handoff link + per-session workspace, rate-limit storage, lookup index.
-- AlterTable
ALTER TABLE "session" ADD COLUMN     "activeWorkspace" TEXT,
ADD COLUMN     "parentSessionId" TEXT;

-- CreateTable
CREATE TABLE "rateLimit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "rateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rateLimit_key_key" ON "rateLimit"("key");

-- CreateIndex
CREATE INDEX "session_parentSessionId_idx" ON "session"("parentSessionId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_parentSessionId_fkey" FOREIGN KEY ("parentSessionId") REFERENCES "session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

