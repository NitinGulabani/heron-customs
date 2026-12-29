-- CreateTable
CREATE TABLE `organisations` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `timezone` VARCHAR(64) NOT NULL,
    `base_currency` CHAR(3) NOT NULL,
    `lodgement_lead_days` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `role` ENUM('DECLARANT', 'BROKER', 'ADMIN') NOT NULL,
    `timezone` VARCHAR(64) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_organisation_id_role_idx`(`organisation_id`, `role`),
    UNIQUE INDEX `users_organisation_id_id_key`(`organisation_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `token_hash` CHAR(64) NOT NULL,
    `user_id` INTEGER UNSIGNED NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `sessions_user_id_idx`(`user_id`),
    PRIMARY KEY (`token_hash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `importers` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `country` CHAR(2) NOT NULL,
    `tax_number` VARCHAR(100) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `importers_organisation_id_name_idx`(`organisation_id`, `name`),
    UNIQUE INDEX `importers_organisation_id_id_key`(`organisation_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ports` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `timezone` VARCHAR(64) NOT NULL,
    `cut_off_time` CHAR(5) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `ports_organisation_id_id_key`(`organisation_id`, `id`),
    UNIQUE INDEX `ports_organisation_id_name_key`(`organisation_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchange_rates` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `currency` CHAR(3) NOT NULL,
    `month` CHAR(7) NOT NULL,
    `rate` DECIMAL(18, 8) NOT NULL,

    UNIQUE INDEX `exchange_rates_organisation_id_currency_month_key`(`organisation_id`, `currency`, `month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `approval_rules` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `position` INTEGER NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `match_type` ENUM('AND', 'OR') NOT NULL,
    `conditions` JSON NOT NULL,
    `outcome` ENUM('REQUIRE_APPROVALS', 'AUTO_REJECT') NOT NULL,
    `required_approvals` TINYINT UNSIGNED NULL,
    `approver_group` ENUM('ALL_BROKERS', 'ALL_ADMINS', 'NAMED_USERS') NULL,
    `approver_user_ids` JSON NULL,
    `priority` ENUM('LOW', 'NORMAL', 'HIGH', 'URGENT') NULL,
    `reject_reason` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `approval_rules_organisation_id_position_idx`(`organisation_id`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `declarations` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `importer_id` INTEGER UNSIGNED NOT NULL,
    `port_id` INTEGER UNSIGNED NOT NULL,
    `status` ENUM('RECEIVED', 'IN_REVIEW', 'RETURNED', 'REJECTED', 'APPROVED', 'LODGED', 'HELD', 'CLEARED') NOT NULL DEFAULT 'RECEIVED',
    `version` INTEGER NOT NULL DEFAULT 1,
    `arrival_date` DATE NOT NULL,
    `external_reference` VARCHAR(100) NULL,
    `file_key` VARCHAR(512) NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `reading_status` ENUM('PENDING', 'PROCESSING', 'DONE', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `reading_error` TEXT NULL,
    `exporter_name` VARCHAR(255) NULL,
    `invoice_number` VARCHAR(100) NULL,
    `invoice_date` DATE NULL,
    `currency` CHAR(3) NULL,
    `total_value` DECIMAL(18, 2) NULL,
    `gross_weight_kg` DECIMAL(14, 3) NULL,
    `gross_weight_unit` VARCHAR(3) NULL,
    `origin_country` CHAR(2) NULL,
    `category` ENUM('ELECTRONICS', 'APPAREL', 'MACHINERY', 'FOODSTUFFS', 'FURNITURE', 'OTHER') NULL,
    `confidence` JSON NULL,
    `submitted_by_id` INTEGER UNSIGNED NULL,
    `submitted_at` DATETIME(3) NULL,
    `base_currency` CHAR(3) NULL,
    `exchange_rate` DECIMAL(18, 8) NULL,
    `base_value` DECIMAL(18, 2) NULL,
    `rule_id` INTEGER UNSIGNED NULL,
    `rule_name` VARCHAR(255) NULL,
    `required_approvals` TINYINT UNSIGNED NULL,
    `priority` ENUM('LOW', 'NORMAL', 'HIGH', 'URGENT') NULL,
    `review_round` INTEGER NOT NULL DEFAULT 0,
    `reject_reason` TEXT NULL,
    `deadline_at` DATETIME(3) NOT NULL,
    `lodgement_number` VARCHAR(100) NULL,
    `lodged_at` DATETIME(3) NULL,
    `held_at` DATETIME(3) NULL,
    `hold_reason` TEXT NULL,
    `clearance_reference` VARCHAR(100) NULL,
    `cleared_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `declarations_organisation_id_created_at_idx`(`organisation_id`, `created_at`),
    INDEX `declarations_organisation_id_status_created_at_idx`(`organisation_id`, `status`, `created_at`),
    INDEX `declarations_organisation_id_status_deadline_at_idx`(`organisation_id`, `status`, `deadline_at`),
    INDEX `declarations_organisation_id_importer_id_created_at_idx`(`organisation_id`, `importer_id`, `created_at`),
    INDEX `declarations_organisation_id_port_id_created_at_idx`(`organisation_id`, `port_id`, `created_at`),
    INDEX `declarations_organisation_id_arrival_date_idx`(`organisation_id`, `arrival_date`),
    INDEX `declarations_organisation_id_updated_at_idx`(`organisation_id`, `updated_at`),
    INDEX `declarations_organisation_id_lodged_at_idx`(`organisation_id`, `lodged_at`),
    INDEX `declarations_organisation_id_held_at_idx`(`organisation_id`, `held_at`),
    UNIQUE INDEX `declarations_organisation_id_id_key`(`organisation_id`, `id`),
    UNIQUE INDEX `declarations_organisation_id_lodgement_number_key`(`organisation_id`, `lodgement_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `goods_lines` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `declaration_id` INTEGER UNSIGNED NOT NULL,
    `position` INTEGER NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `hs_code` VARCHAR(10) NULL,
    `quantity` DECIMAL(14, 3) NULL,
    `net_weight_kg` DECIMAL(14, 3) NULL,
    `confirmed` BOOLEAN NOT NULL DEFAULT false,
    `confidence` JSON NULL,

    INDEX `goods_lines_organisation_id_declaration_id_idx`(`organisation_id`, `declaration_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `review_assignments` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `declaration_id` INTEGER UNSIGNED NOT NULL,
    `user_id` INTEGER UNSIGNED NOT NULL,
    `round` INTEGER NOT NULL,
    `decision` ENUM('PENDING', 'APPROVED', 'RETURNED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `comment` TEXT NULL,
    `decided_at` DATETIME(3) NULL,

    INDEX `review_assignments_organisation_id_user_id_decision_idx`(`organisation_id`, `user_id`, `decision`),
    UNIQUE INDEX `review_assignments_declaration_id_round_user_id_key`(`declaration_id`, `round`, `user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `api_keys` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `prefix` VARCHAR(12) NOT NULL,
    `key_hash` CHAR(64) NOT NULL,
    `access` ENUM('READ_ONLY', 'READ_WRITE') NOT NULL,
    `revoked_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `api_keys_key_hash_key`(`key_hash`),
    INDEX `api_keys_organisation_id_idx`(`organisation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `webhooks` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `url` VARCHAR(2048) NOT NULL,
    `secret` VARCHAR(128) NOT NULL,
    `events` JSON NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `webhooks_organisation_id_idx`(`organisation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `webhook_deliveries` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `webhook_id` INTEGER UNSIGNED NOT NULL,
    `event` VARCHAR(50) NOT NULL,
    `payload` JSON NOT NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'DONE', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `response_code` INTEGER NULL,
    `last_error` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `webhook_deliveries_webhook_id_created_at_idx`(`webhook_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exports` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `user_id` INTEGER UNSIGNED NOT NULL,
    `filters` JSON NOT NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'DONE', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `file_key` VARCHAR(512) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completed_at` DATETIME(3) NULL,

    INDEX `exports_organisation_id_user_id_idx`(`organisation_id`, `user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `organisation_id` INTEGER UNSIGNED NOT NULL,
    `entity_type` ENUM('DECLARATION', 'GOODS_LINE', 'APPROVAL_RULE', 'API_KEY', 'IMPORTER_TAX_NUMBER') NOT NULL,
    `entity_id` INTEGER UNSIGNED NOT NULL,
    `declaration_id` INTEGER UNSIGNED NULL,
    `action` VARCHAR(50) NOT NULL,
    `changes` JSON NULL,
    `user_id` INTEGER UNSIGNED NULL,
    `api_key_id` INTEGER UNSIGNED NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `audit_logs_organisation_id_entity_type_entity_id_created_at_idx`(`organisation_id`, `entity_type`, `entity_id`, `created_at`),
    INDEX `audit_logs_organisation_id_declaration_id_created_at_idx`(`organisation_id`, `declaration_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `importers` ADD CONSTRAINT `importers_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ports` ADD CONSTRAINT `ports_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_rates` ADD CONSTRAINT `exchange_rates_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `approval_rules` ADD CONSTRAINT `approval_rules_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `declarations` ADD CONSTRAINT `declarations_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `declarations` ADD CONSTRAINT `declarations_organisation_id_importer_id_fkey` FOREIGN KEY (`organisation_id`, `importer_id`) REFERENCES `importers`(`organisation_id`, `id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `declarations` ADD CONSTRAINT `declarations_organisation_id_port_id_fkey` FOREIGN KEY (`organisation_id`, `port_id`) REFERENCES `ports`(`organisation_id`, `id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `declarations` ADD CONSTRAINT `declarations_submitted_by_id_fkey` FOREIGN KEY (`submitted_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `declarations` ADD CONSTRAINT `declarations_rule_id_fkey` FOREIGN KEY (`rule_id`) REFERENCES `approval_rules`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `goods_lines` ADD CONSTRAINT `goods_lines_organisation_id_declaration_id_fkey` FOREIGN KEY (`organisation_id`, `declaration_id`) REFERENCES `declarations`(`organisation_id`, `id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_assignments` ADD CONSTRAINT `review_assignments_organisation_id_declaration_id_fkey` FOREIGN KEY (`organisation_id`, `declaration_id`) REFERENCES `declarations`(`organisation_id`, `id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_assignments` ADD CONSTRAINT `review_assignments_organisation_id_user_id_fkey` FOREIGN KEY (`organisation_id`, `user_id`) REFERENCES `users`(`organisation_id`, `id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `api_keys` ADD CONSTRAINT `api_keys_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `webhooks` ADD CONSTRAINT `webhooks_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `webhook_deliveries` ADD CONSTRAINT `webhook_deliveries_webhook_id_fkey` FOREIGN KEY (`webhook_id`) REFERENCES `webhooks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exports` ADD CONSTRAINT `exports_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exports` ADD CONSTRAINT `exports_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_api_key_id_fkey` FOREIGN KEY (`api_key_id`) REFERENCES `api_keys`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
