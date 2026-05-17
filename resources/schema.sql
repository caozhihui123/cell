-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  original_file_path TEXT,
  current_stage INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Stage data table (stores JSON for each stage)
CREATE TABLE IF NOT EXISTS stage_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL,
  stage INTEGER NOT NULL,
  method TEXT,
  description TEXT,
  preservation_id TEXT,
  date TEXT,
  images TEXT, -- JSON array of image paths
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  UNIQUE(project_id, stage)
);

-- Storage boxes table
CREATE TABLE IF NOT EXISTS storage_boxes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('ecoli', 'aspergillus', 'other')),
  created_at TEXT NOT NULL
);

-- Wells table (occupancy)
CREATE TABLE IF NOT EXISTS wells (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  box_id TEXT NOT NULL,
  well_id TEXT NOT NULL, -- e.g. "A1", "B3"
  project_id TEXT NOT NULL,
  project_name TEXT NOT NULL,
  stage INTEGER NOT NULL,
  FOREIGN KEY (box_id) REFERENCES storage_boxes(id) ON DELETE CASCADE,
  UNIQUE(box_id, well_id)
);

-- Staging area (projects not yet assigned to a box)
CREATE TABLE IF NOT EXISTS staging (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL UNIQUE,
  project_name TEXT NOT NULL,
  current_stage INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Preferences table
CREATE TABLE IF NOT EXISTS preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Insert default preferences
INSERT OR IGNORE INTO preferences (key, value) VALUES
('startupPage', 'dashboard'),
('autoSave', 'true'),
('theme', 'light'),
('fontSize', '14'),
('kanbanColumnWidth', '280'),
('gridSize', '9x9'),
('backupEnabled', 'true'),
('backupInterval', 'daily'),
('backupDirectory', '');
