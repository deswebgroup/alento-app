CREATE TABLE "PublicVisualImage" (
  "id" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "contentType" TEXT NOT NULL,
  "data" BYTEA NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "width" INTEGER NOT NULL,
  "height" INTEGER NOT NULL,
  "small" BYTEA NOT NULL,
  "standard" BYTEA NOT NULL,
  "high" BYTEA NOT NULL,
  "storedBytes" INTEGER NOT NULL,
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicVisualImage_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PublicVisualImage_createdAt_idx" ON "PublicVisualImage"("createdAt");
