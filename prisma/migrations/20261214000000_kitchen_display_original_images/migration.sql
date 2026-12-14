-- Adición independiente; no modifica ni elimina datos históricos.
CREATE TABLE "KitchenDisplayImage" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KitchenDisplayImage_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "KitchenDisplayImage_createdAt_idx" ON "KitchenDisplayImage"("createdAt");
