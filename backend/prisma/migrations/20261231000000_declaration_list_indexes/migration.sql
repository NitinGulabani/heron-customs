-- CreateIndex
CREATE INDEX `declarations_organisation_id_deadline_at_idx` ON `declarations`(`organisation_id`, `deadline_at`);

-- CreateIndex
CREATE INDEX `declarations_filters_idx` ON `declarations`(`organisation_id`, `status`, `importer_id`, `port_id`, `arrival_date`);
