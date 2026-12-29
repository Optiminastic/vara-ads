-- Assistant chats: each chat belongs to one advertising account and the user
-- who started it. Additive only: two new tables.
CREATE TABLE "assistant_chat" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistant_chat_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "assistant_message" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistant_message_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "assistant_chat_advertiserId_userId_updatedAt_idx" ON "assistant_chat"("advertiserId", "userId", "updatedAt");

CREATE INDEX "assistant_message_chatId_createdAt_idx" ON "assistant_message"("chatId", "createdAt");

ALTER TABLE "assistant_chat" ADD CONSTRAINT "assistant_chat_advertiserId_fkey" FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "assistant_chat" ADD CONSTRAINT "assistant_chat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "assistant_message" ADD CONSTRAINT "assistant_message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "assistant_chat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
