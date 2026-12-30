-- One statement for each table, so that MySQL reads a large table only once.
-- The indexes that are dropped are the beginning of new ones.

-- AlterTable
ALTER TABLE `declarations`
    ADD INDEX `declarations_lodgements_idx`(`organisation_id`, `lodged_at`, `port_id`, `deadline_at`, `origin_country`, `base_currency`, `base_value`, `gross_weight_kg`),
    ADD INDEX `declarations_organisation_id_cleared_at_created_at_idx`(`organisation_id`, `cleared_at`, `created_at`),
    DROP INDEX `declarations_organisation_id_lodged_at_idx`;

-- AlterTable
ALTER TABLE `goods_lines`
    ADD INDEX `goods_lines_organisation_id_declaration_id_hs_code_idx`(`organisation_id`, `declaration_id`, `hs_code`),
    DROP INDEX `goods_lines_organisation_id_declaration_id_idx`;

-- AlterTable
ALTER TABLE `audit_logs`
    ADD INDEX `audit_logs_organisation_id_created_at_idx`(`organisation_id`, `created_at`),
    ADD INDEX `audit_logs_organisation_id_entity_type_created_at_idx`(`organisation_id`, `entity_type`, `created_at`),
    ADD INDEX `audit_logs_user_id_created_at_idx`(`user_id`, `created_at`),
    ADD INDEX `audit_logs_api_key_id_created_at_idx`(`api_key_id`, `created_at`);

-- AlterTable
ALTER TABLE `exports`
    ADD COLUMN `role` ENUM('DECLARANT', 'BROKER', 'ADMIN') NOT NULL,
    ADD COLUMN `row_count` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    ADD INDEX `exports_status_idx`(`status`);
