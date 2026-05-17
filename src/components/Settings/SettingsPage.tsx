import { useEffect, useState } from 'react';
import { Settings, Database, FolderOpen, Download, Upload, FileJson, FileSpreadsheet } from 'lucide-react';

export function SettingsPage() {
  const [prefs, setPrefs] = useState<Record<string, string>>({});
  const [dataPath, setDataPath] = useState('');
  const isElectron = !!window.electronAPI;

  useEffect(() => {
    if (isElectron) {
      window.electronAPI.getPreferences().then(setPrefs);
      window.electronAPI.getAppDataPath().then(setDataPath);
    }
  }, [isElectron]);

  const updatePref = async (key: string, value: string) => {
    if (!isElectron) return;
    await window.electronAPI.updatePreference(key, value);
    setPrefs(prev => ({ ...prev, [key]: value }));
  };

  const handleBackup = async () => {
    if (!isElectron) return;
    const result = await window.electronAPI.backupDatabase();
    if (result.success) {
      alert(`备份成功！位置：${result.filePath}`);
    } else {
      alert('备份失败');
    }
  };

  const handleExport = async (format: 'json' | 'excel') => {
    if (!isElectron) return;
    const result = await window.electronAPI.exportData(format);
    if (result.success) {
      alert(`导出成功！位置：${result.filePath}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Settings size={20} className="text-gray-500" />
        <h2 className="text-lg font-bold text-gray-900">偏好设置</h2>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
          <Database size={16} /> 数据管理
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">数据目录</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={dataPath}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
              />
              <button
                onClick={() => isElectron && window.electronAPI.openDirectory(dataPath)}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <FolderOpen size={16} />
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleBackup}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              <Download size={16} /> 立即备份
            </button>
            <button
              onClick={() => handleExport('json')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              <FileJson size={16} /> 导出 JSON
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              <FileSpreadsheet size={16} /> 导出 Excel
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold text-sm mb-4">通用</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">自动保存</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.autoSave === 'true'}
                onChange={e => updatePref('autoSave', String(e.target.checked))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">菌种盒网格</label>
            <select
              value={prefs.gridSize || '9x9'}
              onChange={e => updatePref('gridSize', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="8x12">8 x 12</option>
              <option value="9x9">9 x 9</option>
              <option value="10x10">10 x 10</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
