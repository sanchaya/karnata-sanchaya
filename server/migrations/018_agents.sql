-- The improvement agents (docs/agents.md). Jobs are queued from the administrator portal and run by scripts/agents/runner.mjs;
-- items are what agents propose (candidate records, quiz drafts, ideas, segment proposals, branches built). Nothing here is public.
CREATE TABLE IF NOT EXISTS agent_jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  agent VARCHAR(40) NOT NULL,
  params JSON NULL,
  status ENUM('queued','running','done','failed','cancelled') NOT NULL DEFAULT 'queued',
  requested_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP NULL,
  finished_at TIMESTAMP NULL,
  summary TEXT NULL,
  log MEDIUMTEXT NULL,
  KEY agent_jobs_status (status, created_at),
  KEY agent_jobs_agent (agent, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS agent_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  job_id BIGINT UNSIGNED NULL,
  agent VARCHAR(40) NOT NULL,
  kind VARCHAR(30) NOT NULL,
  key_hash CHAR(64) NOT NULL,
  payload JSON NOT NULL,
  status ENUM('proposed','accepted','rejected','built') NOT NULL DEFAULT 'proposed',
  reason VARCHAR(400) NULL,
  decided_by VARCHAR(64) NULL,
  decided_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY agent_items_key (kind, key_hash),
  KEY agent_items_status (kind, status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per setting; "enabled" is the kill switch every agent run checks.
CREATE TABLE IF NOT EXISTS agent_state (
  name VARCHAR(40) NOT NULL PRIMARY KEY,
  value VARCHAR(400) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO agent_state (name,value) VALUES ('enabled','true');
