-- CreateTable
CREATE TABLE "diagram" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "content" JSONB,
    "userId" TEXT NOT NULL,
    "projectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagram_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "diagram_userId_idx" ON "diagram"("userId");

-- CreateIndex
CREATE INDEX "diagram_projectId_idx" ON "diagram"("projectId");

-- CreateIndex
CREATE INDEX "diagram_userId_updatedAt_idx" ON "diagram"("userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "diagram" ADD CONSTRAINT "diagram_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram" ADD CONSTRAINT "diagram_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
