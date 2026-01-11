-- AlterTable
ALTER TABLE "Version" ADD COLUMN     "generation_time" INTEGER,
ADD COLUMN     "model_used" TEXT;

-- AlterTable
ALTER TABLE "WebsiteProject" ADD COLUMN     "generation_metadata" TEXT,
ADD COLUMN     "tech_stack" TEXT NOT NULL DEFAULT 'react';

-- CreateTable
CREATE TABLE "Section" (
    "id" TEXT NOT NULL,
    "section_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "layout" TEXT NOT NULL,
    "metadata" TEXT,
    "projectId" TEXT NOT NULL,
    "versionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Section" ADD CONSTRAINT "Section_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "WebsiteProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
