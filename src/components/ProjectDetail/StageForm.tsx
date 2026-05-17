import { useState, useEffect, useCallback, useRef } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { Stage, StageData } from '@/types';
import { useProjectStore } from '@/stores/projectStore';

function ImageThumbnail({ relativePath, onPreview, onRemove }: {
  relativePath: string;
  onPreview: () => void;
  onRemove: (e: React.MouseEvent) => void;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    window.electronAPI.readImage(relativePath).then(dataUrl => {
      if (!cancelled) setSrc(dataUrl);
    }).catch(() => {
      if (!cancelled) setSrc(null);
    });
    return () => { cancelled = true; };
  }, [relativePath]);

  return (
    <div
      className="relative group w-20 h-20 border rounded-lg overflow-hidden bg-gray-100 cursor-pointer"
      onClick={onPreview}
    >
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gray-200 animate-pulse" />
      )}
      <button
        onClick={onRemove}
        className="absolute top-0.5 right-0.5 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X size={10} />
      </button>
    </div>
  );
}

interface StageFormProps {
  stage: Stage;
  projectId: string;
  data?: StageData;
}

export function StageForm({ stage, projectId, data }: StageFormProps) {
  const { updateStageData } = useProjectStore();
  const [formData, setFormData] = useState<StageData>({
    method: '',
    description: '',
    preservationId: '',
    date: '',
    images: []
  });
  const [saving, setSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const textAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFormData({
      method: data?.method || '',
      description: data?.description || '',
      preservationId: data?.preservationId || '',
      date: data?.date || '',
      images: data?.images || []
    });
  }, [data]);

  const debouncedSave = useCallback(
    debounce(async (next: StageData) => {
      setSaving(true);
      await updateStageData({ projectId, stage, data: next });
      setSaving(false);
    }, 800),
    [projectId, stage, updateStageData]
  );

  const updateField = (field: keyof StageData, value: any) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    debouncedSave(next);
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          await handleImageUpload(file);
        }
      }
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    for (const file of files) await handleImageUpload(file);
  };

  const handleImageUpload = async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const relativePath = await window.electronAPI.saveImage(buffer, file.name);
      const images = [...(formData.images || []), relativePath];
      const next = { ...formData, images };
      setFormData(next);
      debouncedSave(next);
    } catch (err) {
      console.error('Image upload failed', err);
    }
  };

  const removeImage = async (idx: number) => {
    const img = formData.images?.[idx];
    if (img) {
      try { await window.electronAPI.deleteImage(img); } catch {}
    }
    const images = (formData.images || []).filter((_, i) => i !== idx);
    const next = { ...formData, images };
    setFormData(next);
    debouncedSave(next);
  };

  const showImagePreview = async (relativePath: string) => {
    const dataUrl = await window.electronAPI.readImage(relativePath);
    if (dataUrl) setPreviewImage(dataUrl);
  };

  const hasTextField = stage === Stage.PrimerOrdering || stage === Stage.EColiTransformation || stage === Stage.AspergillusTransformation;
  const hasDescriptionField = stage === Stage.FermentationDetection || stage === Stage.SingleColonyDetection;
  const hasPreservationFields = stage === Stage.Preservation || stage === Stage.SingleColonyPreservation;

  return (
    <div className="space-y-3">
      {saving && <div className="text-xs text-gray-400">自动保存中...</div>}

      {hasTextField && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">构建方法/实验记录</label>
          <div
            ref={textAreaRef}
            onPaste={handlePaste}
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            className="border border-gray-300 rounded-lg p-2"
          >
            <textarea
              value={formData.method || ''}
              onChange={e => updateField('method', e.target.value)}
              placeholder="输入实验记录...（支持 Ctrl+V 粘贴图片）"
              className="w-full min-h-[100px] p-2 resize-y focus:outline-none text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {hasDescriptionField && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
          <div
            onPaste={handlePaste}
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            className="border border-gray-300 rounded-lg p-2"
          >
            <textarea
              value={formData.description || ''}
              onChange={e => updateField('description', e.target.value)}
              placeholder="输入描述...（支持 Ctrl+V 粘贴图片）"
              className="w-full min-h-[100px] p-2 resize-y focus:outline-none text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {hasPreservationFields && (
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">保种编号</label>
            <input
              type="text"
              value={formData.preservationId || ''}
              onChange={e => updateField('preservationId', e.target.value)}
              placeholder="例如：P-089"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">保种日期</label>
            <input
              type="date"
              value={formData.date || ''}
              onChange={e => updateField('date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {(hasTextField || hasDescriptionField) && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">图片附件</label>
          <div className="flex flex-wrap gap-2">
            {(formData.images || []).map((img, idx) => (
              <ImageThumbnail
                key={idx}
                relativePath={img}
                onPreview={() => showImagePreview(img)}
                onRemove={(e) => { e.stopPropagation(); removeImage(idx); }}
              />
            ))}
            <label className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
              <ImagePlus size={20} className="text-gray-400" />
              <span className="text-xs text-gray-400 mt-1">添加</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => {
                  const files = Array.from(e.target.files || []);
                  files.forEach(handleImageUpload);
                }}
              />
            </label>
          </div>
          <p className="text-xs text-gray-400 mt-1">提示：可直接粘贴截图或拖拽图片到上方文本框</p>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} alt="Preview" className="max-w-[90vw] max-h-[90vh] rounded-lg" />
        </div>
      )}
    </div>
  );
}

function debounce<T extends (...args: any[]) => any>(fn: T, ms: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
