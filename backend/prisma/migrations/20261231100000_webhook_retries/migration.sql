-- AlterTable
ALTER TABLE `webhooks` MODIFY `secret` VARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE `webhook_deliveries` ADD COLUMN `next_attempt_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateIndex
CREATE INDEX `webhook_deliveries_status_next_attempt_at_idx` ON `webhook_deliveries`(`status`, `next_attempt_at`);
