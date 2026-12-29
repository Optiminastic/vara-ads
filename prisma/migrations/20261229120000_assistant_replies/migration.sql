-- Assistant replies: the data each reply looked at, and model usage for the daily cap.
-- Additive only: three nullable columns.
ALTER TABLE "assistant_message" ADD COLUMN "toolCalls" JSONB;
ALTER TABLE "assistant_message" ADD COLUMN "inputTokens" INTEGER;
ALTER TABLE "assistant_message" ADD COLUMN "outputTokens" INTEGER;
