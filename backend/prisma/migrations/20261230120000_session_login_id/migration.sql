-- Existing sessions each become their own sign-in
ALTER TABLE `sessions` ADD COLUMN `login_id` CHAR(64) NULL;
UPDATE `sessions` SET `login_id` = `token_hash`;
ALTER TABLE `sessions` MODIFY `login_id` CHAR(64) NOT NULL;

-- CreateIndex
CREATE INDEX `sessions_login_id_idx` ON `sessions`(`login_id`);
