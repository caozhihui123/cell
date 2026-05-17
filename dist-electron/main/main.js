"use strict";
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
const electron = require("electron");
const path = require("path");
const Database = require("better-sqlite3");
const fs = require("fs");
const crypto = require("crypto");
class DatabaseManager {
  constructor(userDataPath) {
    __publicField(this, "db");
    __publicField(this, "dbPath");
    const dataDir = path.join(userDataPath, "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.dbPath = path.join(dataDir, "strain-manager.db");
    this.db = new Database(this.dbPath);
    this.db.pragma("journal_mode = WAL");
    this.initTables();
  }
  initTables() {
    const schema = `
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  original_file_path TEXT,
  current_stage INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS stage_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL,
  stage INTEGER NOT NULL,
  method TEXT,
  description TEXT,
  preservation_id TEXT,
  date TEXT,
  images TEXT,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  UNIQUE(project_id, stage)
);
CREATE TABLE IF NOT EXISTS storage_boxes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('ecoli', 'aspergillus', 'other')),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS wells (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  box_id TEXT NOT NULL,
  well_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  project_name TEXT NOT NULL,
  stage INTEGER NOT NULL,
  FOREIGN KEY (box_id) REFERENCES storage_boxes(id) ON DELETE CASCADE,
  UNIQUE(box_id, well_id)
);
CREATE TABLE IF NOT EXISTS staging (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL UNIQUE,
  project_name TEXT NOT NULL,
  current_stage INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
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
    `;
    this.db.exec(schema);
    this.initDemoData();
  }
  initDemoData() {
    const pref = this.db.prepare("SELECT value FROM preferences WHERE key = 'demoDataInitialized'").get();
    if ((pref == null ? void 0 : pref.value) === "true") return;
    (/* @__PURE__ */ new Date()).toISOString();
    const yesterday = new Date(Date.now() - 864e5).toISOString();
    const lastWeek = new Date(Date.now() - 7 * 864e5).toISOString();
    const twoWeeksAgo = new Date(Date.now() - 14 * 864e5).toISOString();
    const lastMonth = new Date(Date.now() - 30 * 864e5).toISOString();
    const projects = [
      { id: "P-DEMO-001", name: "A-001 高产红霉素菌株构建", stage: 7, status: "completed", created: lastMonth, updated: lastWeek },
      { id: "P-DEMO-002", name: "B-002 基因敲除优化", stage: 4, status: "active", created: twoWeeksAgo, updated: yesterday },
      { id: "P-DEMO-003", name: "C-003 对照菌株验证", stage: 2, status: "active", created: lastWeek, updated: yesterday },
      { id: "P-DEMO-004", name: "D-004 新产物合成通路构建", stage: 5, status: "active", created: twoWeeksAgo, updated: yesterday },
      { id: "P-DEMO-005", name: "E-005 酶活提升突变株", stage: 1, status: "active", created: yesterday, updated: yesterday }
    ];
    for (const p of projects) {
      this.db.prepare(
        "INSERT OR IGNORE INTO projects (id, name, current_stage, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(p.id, p.name, p.stage, p.status, p.created, p.updated);
    }
    const stageData = [
      { projectId: "P-DEMO-001", stage: 1, method: "订购引物：F: ATGCGTACCGGTTAA / R: TTACCGGTACGCAT\n供应商：生工生物\n订单号：SG-2024-001\n预期到货：2024-03-05", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-001", stage: 2, method: "载体：pUC19，酶切位点 EcoRI/HindIII\n转化方法：热激法，42°C 45秒\nPCR验证：阳性，条带大小 850bp\n测序结果：与目标序列 100% 匹配", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-001", stage: 3, method: "方法：PEG介导的原生质体转化\n筛选标记：潮霉素B (100 μg/mL)\n转化效率：约 45 个转化子/μg DNA\n初步筛选：12个阳性克隆", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-001", stage: 4, method: null, description: "发酵时间：7天\n温度：28°C，转速：200rpm\n菌株生长良好，OD600达到 45.2\n目标产物产量：2.3 g/L，比野生型提高 3.2倍\n显微镜观察：菌丝形态正常，无异常分支", preservationId: null, date: null },
      { projectId: "P-DEMO-001", stage: 5, method: null, description: null, preservationId: "P-001", date: "2024-03-30" },
      { projectId: "P-DEMO-001", stage: 6, method: null, description: "复苏成功，菌落形态正常\nPCR验证：阳性\n测序验证：序列完全一致，无突变", preservationId: null, date: null },
      { projectId: "P-DEMO-001", stage: 7, method: null, description: null, preservationId: "SC-001", date: "2024-04-05" },
      { projectId: "P-DEMO-002", stage: 1, method: "敲除片段订购完成\n供应商：GenScript\n订单号：GS-2024-089", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-002", stage: 2, method: "载体：pMD19-T\n酶切：BamHI/SalI\n转化方法：热激法\n验证：阳性克隆 8/10", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-002", stage: 3, method: "原生质体转化\n筛选：G418 (200 μg/mL)\n获得 6 个疑似阳性克隆", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-002", stage: 4, method: null, description: "正在进行 5L 发酵罐培养\n已培养 3 天，OD600 达到 28.5\n预计第 5 天取样检测产物", preservationId: null, date: null },
      { projectId: "P-DEMO-003", stage: 1, method: "对照引物已订购\n供应商：生工生物\n订单号：SG-2024-112", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-003", stage: 2, method: "载体：pUC19\n转化方法：热激法，42°C 45秒\n目前涂板培养中，待观察单菌落", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-004", stage: 1, method: "合成基因片段已到货\n供应商：GenScript", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-004", stage: 2, method: "大肠杆菌转化成功\n测序验证正确", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-004", stage: 3, method: "曲霉转化完成\n筛选获得 5 个阳性克隆", description: null, preservationId: null, date: null },
      { projectId: "P-DEMO-004", stage: 4, method: null, description: "发酵检测通过，产物产量达标\n菌株生长状态良好", preservationId: null, date: null },
      { projectId: "P-DEMO-004", stage: 5, method: null, description: null, preservationId: "P-004", date: "2024-05-10" },
      { projectId: "P-DEMO-005", stage: 1, method: "正在进行易错PCR引物设计\n计划引入 3-5 个氨基酸替换\n预计下周订购", description: null, preservationId: null, date: null }
    ];
    for (const sd of stageData) {
      this.db.prepare(
        "INSERT OR IGNORE INTO stage_data (project_id, stage, method, description, preservation_id, date, images) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(sd.projectId, sd.stage, sd.method, sd.description, sd.preservationId, sd.date, null);
    }
    const boxes = [
      { id: "BOX-DEMO-001", name: "E.coli-Box-01", type: "ecoli", created: lastMonth },
      { id: "BOX-DEMO-002", name: "Asperg-Box-01", type: "aspergillus", created: lastMonth }
    ];
    for (const b of boxes) {
      this.db.prepare("INSERT OR IGNORE INTO storage_boxes (id, name, type, created_at) VALUES (?, ?, ?, ?)").run(b.id, b.name, b.type, b.created);
    }
    const wells = [
      { boxId: "BOX-DEMO-002", wellId: "A1", projectId: "P-DEMO-001", projectName: "A-001 高产红霉素菌株构建", stage: 7 },
      { boxId: "BOX-DEMO-002", wellId: "A2", projectId: "P-DEMO-002", projectName: "B-002 基因敲除优化", stage: 4 },
      { boxId: "BOX-DEMO-001", wellId: "B3", projectId: "P-DEMO-004", projectName: "D-004 新产物合成通路构建", stage: 5 }
    ];
    for (const w of wells) {
      this.db.prepare(
        "INSERT OR IGNORE INTO wells (box_id, well_id, project_id, project_name, stage) VALUES (?, ?, ?, ?, ?)"
      ).run(w.boxId, w.wellId, w.projectId, w.projectName, w.stage);
    }
    const staging = [
      { projectId: "P-DEMO-003", projectName: "C-003 对照菌株验证", stage: 2 },
      { projectId: "P-DEMO-005", projectName: "E-005 酶活提升突变株", stage: 1 }
    ];
    for (const s of staging) {
      this.db.prepare(
        "INSERT OR IGNORE INTO staging (project_id, project_name, current_stage) VALUES (?, ?, ?)"
      ).run(s.projectId, s.projectName, s.stage);
    }
    this.db.prepare("INSERT OR REPLACE INTO preferences (key, value) VALUES ('demoDataInitialized', 'true')").run();
  }
  getProjects(status) {
    let sql = "SELECT * FROM projects";
    const params = [];
    if (status) {
      sql += " WHERE status = ?";
      params.push(status);
    }
    sql += " ORDER BY updated_at DESC";
    const stmt = this.db.prepare(sql);
    const rows = stmt.all(...params);
    return rows.map((row) => this.hydrateProject(row));
  }
  getProject(id) {
    const stmt = this.db.prepare("SELECT * FROM projects WHERE id = ?");
    const row = stmt.get(id);
    if (!row) return null;
    return this.hydrateProject(row);
  }
  hydrateProject(row) {
    const stageStmt = this.db.prepare("SELECT * FROM stage_data WHERE project_id = ?");
    const stageRows = stageStmt.all(row.id);
    const stages = {};
    for (const sr of stageRows) {
      stages[sr.stage] = {
        method: sr.method || void 0,
        description: sr.description || void 0,
        preservationId: sr.preservation_id || void 0,
        date: sr.date || void 0,
        images: sr.images ? JSON.parse(sr.images) : void 0
      };
    }
    return {
      id: row.id,
      name: row.name,
      originalFilePath: row.original_file_path || void 0,
      currentStage: row.current_stage,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      stages
    };
  }
  createProject(data) {
    const id = `P-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const stmt = this.db.prepare(
      "INSERT INTO projects (id, name, original_file_path, current_stage, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    stmt.run(id, data.name, data.originalFilePath || null, 1, "active", now, now);
    return this.getProject(id);
  }
  updateProjectStage(id, stage) {
    const stmt = this.db.prepare("UPDATE projects SET current_stage = ?, updated_at = ? WHERE id = ?");
    stmt.run(stage, (/* @__PURE__ */ new Date()).toISOString(), id);
  }
  updateProjectStatus(id, status) {
    const stmt = this.db.prepare("UPDATE projects SET status = ?, updated_at = ? WHERE id = ?");
    stmt.run(status, (/* @__PURE__ */ new Date()).toISOString(), id);
  }
  updateStageData(projectId, stage, data) {
    const existing = this.db.prepare("SELECT id FROM stage_data WHERE project_id = ? AND stage = ?").get(projectId, stage);
    if (existing) {
      const stmt = this.db.prepare(
        "UPDATE stage_data SET method = ?, description = ?, preservation_id = ?, date = ?, images = ? WHERE project_id = ? AND stage = ?"
      );
      stmt.run(
        data.method || null,
        data.description || null,
        data.preservationId || null,
        data.date || null,
        data.images ? JSON.stringify(data.images) : null,
        projectId,
        stage
      );
    } else {
      const stmt = this.db.prepare(
        "INSERT INTO stage_data (project_id, stage, method, description, preservation_id, date, images) VALUES (?, ?, ?, ?, ?, ?, ?)"
      );
      stmt.run(
        projectId,
        stage,
        data.method || null,
        data.description || null,
        data.preservationId || null,
        data.date || null,
        data.images ? JSON.stringify(data.images) : null
      );
    }
    this.db.prepare("UPDATE projects SET updated_at = ? WHERE id = ?").run((/* @__PURE__ */ new Date()).toISOString(), projectId);
  }
  deleteProject(id) {
    this.db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  }
  // Storage
  getStorageBoxes() {
    const boxes = this.db.prepare("SELECT * FROM storage_boxes").all();
    const wells = this.db.prepare("SELECT * FROM wells").all();
    const wellMap = {};
    for (const w of wells) {
      if (!wellMap[w.box_id]) wellMap[w.box_id] = {};
      wellMap[w.box_id][w.well_id] = {
        projectId: w.project_id,
        projectName: w.project_name,
        stage: w.stage
      };
    }
    return boxes.map((b) => ({
      id: b.id,
      name: b.name,
      type: b.type,
      createdAt: b.created_at,
      wells: wellMap[b.id] || {}
    }));
  }
  createStorageBox(data) {
    const id = `BOX-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    this.db.prepare("INSERT INTO storage_boxes (id, name, type, created_at) VALUES (?, ?, ?, ?)").run(id, data.name, data.type, (/* @__PURE__ */ new Date()).toISOString());
    return { id, name: data.name, type: data.type, createdAt: (/* @__PURE__ */ new Date()).toISOString(), wells: {} };
  }
  deleteStorageBox(id) {
    this.db.prepare("DELETE FROM storage_boxes WHERE id = ?").run(id);
  }
  assignToWell(boxId, wellId, projectId) {
    const project = this.getProject(projectId);
    if (!project) throw new Error("Project not found");
    this.db.prepare("DELETE FROM staging WHERE project_id = ?").run(projectId);
    this.db.prepare("DELETE FROM wells WHERE project_id = ?").run(projectId);
    this.db.prepare(
      "INSERT OR REPLACE INTO wells (box_id, well_id, project_id, project_name, stage) VALUES (?, ?, ?, ?, ?)"
    ).run(boxId, wellId, projectId, project.name, project.currentStage);
  }
  removeFromWell(boxId, wellId) {
    const stmt = this.db.prepare("SELECT project_id, project_name, stage FROM wells WHERE box_id = ? AND well_id = ?");
    const row = stmt.get(boxId, wellId);
    if (row) {
      this.db.prepare("DELETE FROM wells WHERE box_id = ? AND well_id = ?").run(boxId, wellId);
      this.db.prepare(
        "INSERT OR REPLACE INTO staging (project_id, project_name, current_stage) VALUES (?, ?, ?)"
      ).run(row.project_id, row.project_name, row.stage);
    }
  }
  getStagingItems() {
    const rows = this.db.prepare("SELECT * FROM staging").all();
    return rows.map((r) => ({
      projectId: r.project_id,
      projectName: r.project_name,
      currentStage: r.current_stage
    }));
  }
  addToStaging(projectId) {
    const project = this.getProject(projectId);
    if (!project) return;
    this.db.prepare(
      "INSERT OR REPLACE INTO staging (project_id, project_name, current_stage) VALUES (?, ?, ?)"
    ).run(projectId, project.name, project.currentStage);
  }
  removeFromStaging(projectId) {
    this.db.prepare("DELETE FROM staging WHERE project_id = ?").run(projectId);
  }
  getPreferences() {
    const rows = this.db.prepare("SELECT key, value FROM preferences").all();
    const prefs = {};
    for (const r of rows) prefs[r.key] = r.value;
    return prefs;
  }
  updatePreference(key, value) {
    this.db.prepare("INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)").run(key, value);
  }
  searchProjects(query) {
    const sql = `SELECT * FROM projects WHERE name LIKE ? OR id LIKE ?`;
    const like = `%${query}%`;
    const projects = this.db.prepare(sql).all(like, like).map((r) => this.hydrateProject(r));
    const wellSql = `
      SELECT w.project_id, w.project_name, w.well_id, w.box_id, b.name as box_name
      FROM wells w
      JOIN storage_boxes b ON w.box_id = b.id
      WHERE w.project_name LIKE ? OR w.project_id LIKE ?
    `;
    const storageLocations = this.db.prepare(wellSql).all(like, like);
    return { projects, storageLocations };
  }
}
class ImageManager {
  constructor(userDataPath) {
    __publicField(this, "imagesDir");
    this.imagesDir = path.join(userDataPath, "data", "images");
    if (!fs.existsSync(this.imagesDir)) {
      fs.mkdirSync(this.imagesDir, { recursive: true });
    }
  }
  saveImage(buffer, originalName) {
    const ext = path.extname(originalName) || ".png";
    const hash = crypto.randomBytes(8).toString("hex");
    const fileName = `${Date.now()}_${hash}${ext}`;
    const filePath = path.join(this.imagesDir, fileName);
    fs.writeFileSync(filePath, buffer);
    return fileName;
  }
  deleteImage(relativePath) {
    const fullPath = path.join(this.imagesDir, path.basename(relativePath));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
  getFullPath(relativePath) {
    return path.join(this.imagesDir, path.basename(relativePath));
  }
  readImageAsDataURL(relativePath) {
    const fullPath = path.join(this.imagesDir, path.basename(relativePath));
    if (!fs.existsSync(fullPath)) return null;
    const buffer = fs.readFileSync(fullPath);
    const ext = path.extname(relativePath).toLowerCase();
    let mime = "image/png";
    if (ext === ".jpg" || ext === ".jpeg") mime = "image/jpeg";
    else if (ext === ".gif") mime = "image/gif";
    else if (ext === ".webp") mime = "image/webp";
    else if (ext === ".bmp") mime = "image/bmp";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  }
}
class BackupManager {
  constructor(userDataPath) {
    __publicField(this, "dbPath");
    __publicField(this, "imagesDir");
    this.dbPath = path.join(userDataPath, "data", "strain-manager.db");
    this.imagesDir = path.join(userDataPath, "data", "images");
  }
  createBackup(targetDir) {
    try {
      const timestamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
      const backupDir = path.join(targetDir, `strain-manager-backup-${timestamp}`);
      fs.mkdirSync(backupDir, { recursive: true });
      fs.copyFileSync(this.dbPath, path.join(backupDir, "strain-manager.db"));
      const backupImagesDir = path.join(backupDir, "images");
      fs.mkdirSync(backupImagesDir, { recursive: true });
      if (fs.existsSync(this.imagesDir)) {
        const files = fs.readdirSync(this.imagesDir);
        for (const file of files) {
          fs.copyFileSync(path.join(this.imagesDir, file), path.join(backupImagesDir, file));
        }
      }
      return { success: true, filePath: backupDir };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
  exportData(filePath, format) {
    try {
      if (format === "json") {
        return { success: true };
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}
let mainWindow = null;
let dbManager;
let imageManager;
let backupManager;
const createWindow = () => {
  mainWindow = new electron.BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: "Strain Manager",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
  mainWindow.once("ready-to-show", () => {
    mainWindow == null ? void 0 : mainWindow.show();
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
};
electron.app.whenReady().then(() => {
  const userDataPath = electron.app.getPath("userData");
  dbManager = new DatabaseManager(userDataPath);
  imageManager = new ImageManager(userDataPath);
  backupManager = new BackupManager(userDataPath);
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
electron.ipcMain.handle("get-projects", (_, status) => {
  return dbManager.getProjects(status);
});
electron.ipcMain.handle("get-project", (_, id) => {
  return dbManager.getProject(id);
});
electron.ipcMain.handle("create-project", (_, data) => {
  return dbManager.createProject(data);
});
electron.ipcMain.handle("update-project-stage", (_, id, stage) => {
  return dbManager.updateProjectStage(id, stage);
});
electron.ipcMain.handle("update-project-status", (_, id, status) => {
  return dbManager.updateProjectStatus(id, status);
});
electron.ipcMain.handle("update-stage-data", (_, projectId, stage, data) => {
  return dbManager.updateStageData(projectId, stage, data);
});
electron.ipcMain.handle("delete-project", (_, id) => {
  return dbManager.deleteProject(id);
});
electron.ipcMain.handle("save-image", async (_, buffer, fileName) => {
  return imageManager.saveImage(Buffer.from(buffer), fileName);
});
electron.ipcMain.handle("delete-image", (_, imagePath) => {
  return imageManager.deleteImage(imagePath);
});
electron.ipcMain.handle("get-image-path", (_, relativePath) => {
  return imageManager.getFullPath(relativePath);
});
electron.ipcMain.handle("read-image", (_, relativePath) => {
  return imageManager.readImageAsDataURL(relativePath);
});
electron.ipcMain.handle("get-storage-boxes", () => {
  return dbManager.getStorageBoxes();
});
electron.ipcMain.handle("create-storage-box", (_, data) => {
  return dbManager.createStorageBox(data);
});
electron.ipcMain.handle("delete-storage-box", (_, id) => {
  return dbManager.deleteStorageBox(id);
});
electron.ipcMain.handle("assign-to-well", (_, boxId, wellId, projectId) => {
  return dbManager.assignToWell(boxId, wellId, projectId);
});
electron.ipcMain.handle("remove-from-well", (_, boxId, wellId) => {
  return dbManager.removeFromWell(boxId, wellId);
});
electron.ipcMain.handle("get-staging-items", () => {
  return dbManager.getStagingItems();
});
electron.ipcMain.handle("add-to-staging", (_, projectId) => {
  return dbManager.addToStaging(projectId);
});
electron.ipcMain.handle("remove-from-staging", (_, projectId) => {
  return dbManager.removeFromStaging(projectId);
});
electron.ipcMain.handle("get-preferences", () => {
  return dbManager.getPreferences();
});
electron.ipcMain.handle("update-preference", (_, key, value) => {
  return dbManager.updatePreference(key, value);
});
electron.ipcMain.handle("search-projects", (_, query) => {
  return dbManager.searchProjects(query);
});
electron.ipcMain.handle("export-data", async (_, format) => {
  const result = await electron.dialog.showSaveDialog(mainWindow, {
    defaultPath: `strain-manager-backup-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.${format === "json" ? "json" : "xlsx"}`,
    filters: format === "json" ? [{ name: "JSON", extensions: ["json"] }] : [{ name: "Excel", extensions: ["xlsx"] }]
  });
  if (result.canceled || !result.filePath) return { success: false };
  return backupManager.exportData(result.filePath, format);
});
electron.ipcMain.handle("backup-database", async () => {
  const result = await electron.dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"]
  });
  if (result.canceled || result.filePaths.length === 0) return { success: false };
  return backupManager.createBackup(result.filePaths[0]);
});
electron.ipcMain.handle("open-directory", (_, dirPath) => {
  electron.shell.openPath(dirPath);
});
electron.ipcMain.handle("get-app-data-path", () => {
  return electron.app.getPath("userData");
});
//# sourceMappingURL=main.js.map
