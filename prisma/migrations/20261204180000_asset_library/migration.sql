-- Asset library: folders, a display name per asset, and uploaded file bytes.
-- Additive only: two new tables and two new nullable columns on "asset".
-- No existing row is changed.

CREATE TABLE "asset_folder" (
    "id"           TEXT         NOT NULL,
    "advertiserId" TEXT         NOT NULL,
    "name"         TEXT         NOT NULL,
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "asset_folder_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "asset_folder_name_check" CHECK (char_length("name") BETWEEN 1 AND 60)
);
CREATE UNIQUE INDEX "asset_folder_advertiserId_name_key" ON "asset_folder"("advertiserId", "name");
ALTER TABLE "asset_folder" ADD CONSTRAINT "asset_folder_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "asset" ADD COLUMN "folderId" TEXT;
ALTER TABLE "asset" ADD COLUMN "name" TEXT;
CREATE INDEX "asset_folderId_idx" ON "asset"("folderId");
ALTER TABLE "asset" ADD CONSTRAINT "asset_folderId_fkey"
    FOREIGN KEY ("folderId") REFERENCES "asset_folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Uploaded bytes live in their own table so listing assets never loads them.
CREATE TABLE "asset_blob" (
    "assetId"   TEXT         NOT NULL,
    "data"      BYTEA        NOT NULL,
    "sha256"    TEXT         NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "asset_blob_pkey" PRIMARY KEY ("assetId")
);
ALTER TABLE "asset_blob" ADD CONSTRAINT "asset_blob_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
