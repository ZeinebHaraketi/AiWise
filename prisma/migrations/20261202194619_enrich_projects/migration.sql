-- AlterTable
ALTER TABLE "project" ADD COLUMN     "demoUrl" TEXT,
ADD COLUMN     "dueDate" TIMESTAMP(3),
ADD COLUMN     "githubUrl" TEXT,
ADD COLUMN     "goal" TEXT,
ADD COLUMN     "priority" TEXT NOT NULL DEFAULT 'Medium',
ADD COLUMN     "startDate" TIMESTAMP(3),
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "techStack" TEXT[] DEFAULT ARRAY[]::TEXT[];
