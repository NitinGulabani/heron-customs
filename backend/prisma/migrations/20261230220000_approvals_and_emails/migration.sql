-- AlterTable
ALTER TABLE `declarations` ADD COLUMN `approver_group` ENUM('ALL_BROKERS', 'ALL_ADMINS', 'NAMED_USERS') NULL;

-- CreateTable
CREATE TABLE `emails` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `declaration_id` INTEGER UNSIGNED NOT NULL,
    `recipient` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(255) NOT NULL,
    `body` TEXT NOT NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'DONE', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `last_error` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `sent_at` DATETIME(3) NULL,

    INDEX `emails_status_idx`(`status`),
    INDEX `emails_organisation_id_declaration_id_idx`(`organisation_id`, `declaration_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `emails` ADD CONSTRAINT `emails_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

