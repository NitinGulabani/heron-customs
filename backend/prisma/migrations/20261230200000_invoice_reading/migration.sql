-- AlterTable
ALTER TABLE `declarations` ADD COLUMN `edited_fields` JSON NULL;

-- CreateIndex
CREATE INDEX `declarations_reading_status_idx` ON `declarations`(`reading_status`);
