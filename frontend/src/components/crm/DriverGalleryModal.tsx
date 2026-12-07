import { useRef, useState, type ChangeEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Loader2, Share2, Trash2, Upload, X } from 'lucide-react';
import { crmService } from '../../services/crm.service';
import { extractApiError } from '../../lib/axios';
import type { Driver, DriverDocument } from '../../types/api';
import { compressDocumentImage, dataUrlToFile } from '../../utils/imageCompression';
import { formatBakuDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface DriverGalleryModalProps {
  driver: Driver;
  onClose: () => void;
}

export function DriverGalleryModal({ driver, onClose }: DriverGalleryModalProps) {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isCompressing, setIsCompressing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DriverDocument | null>(null);
  const [docToDelete, setDocToDelete] = useState<DriverDocument | null>(null);

  const docsQuery = useQuery({
    queryKey: ['driver-documents', driver.id],
    queryFn: () => crmService.getDriverDocuments(driver.id),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => crmService.uploadDriverDocuments(driver.id, files),
    onSuccess: (uploaded) => {
      queryClient.invalidateQueries({ queryKey: ['driver-documents', driver.id] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      notify(`${uploaded.length} sənəd sıxılaraq qalereyaya əlavə olundu.`);
    },
    onError: (err) => {
      notify(extractApiError(err).message, 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => crmService.deleteDriverDocument(driver.id, docId),
    onSuccess: () => {
      setDocToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['driver-documents', driver.id] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      notify('Sənəd silindi.');
    },
    onError: (err) => {
      notify(extractApiError(err).message, 'error');
    },
  });

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length === 0) return;

    setIsCompressing(true);
    try {
      const compressed = await Promise.all(rawFiles.map((file) => compressDocumentImage(file)));
      uploadMutation.mutate(compressed);
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function triggerDownload(doc: DriverDocument) {
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.file_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleShareSingle(doc: DriverDocument) {
    try {
      if (navigator.share) {
        const file = await dataUrlToFile(doc.url, doc.file_name);
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${driver.full_name} — ${doc.file_name}`,
            files: [file],
          });
          return;
        }
      }
    } catch {
      // User cancelled or browser unsupported; fallback to download
    }
    triggerDownload(doc);
    notify('Sənəd cihazınıza endirildi.', 'info');
  }

  async function handleShareAll() {
    const docs = docsQuery.data || [];
    if (docs.length === 0) return;

    try {
      if (navigator.share) {
        const files = await Promise.all(
          docs.map((d) => dataUrlToFile(d.url, d.file_name))
        );
        if (navigator.canShare && navigator.canShare({ files })) {
          await navigator.share({
            title: `${driver.full_name} (${driver.truck_plate}) sənədləri`,
            files,
          });
          return;
        }
      }
    } catch {
      return;
    }

    docs.forEach((doc) => triggerDownload(doc));
    notify(`${docs.length} sənəd endirildi (kompüterdən WhatsApp Web-ə ata bilərsiniz).`, 'info');
  }

  const docs = docsQuery.data || [];
  const isBusy = isCompressing || uploadMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="panel flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-ink">{driver.full_name}</h2>
              <span className="plate-tag">{driver.truck_plate}</span>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              Sürücü sənəd qalereyası (kateqoriyasız toplu yükləmə, avtomatik sıxılma: maks. 1200px)
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-slate-50/70 px-5 py-3">
          <div className="text-xs text-ink-secondary">
            Cəmi sənəd: <strong className="text-ink tabular">{docs.length}</strong>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {docs.length > 0 && (
              <button type="button" onClick={handleShareAll} className="btn-secondary !text-xs">
                <Share2 className="h-3.5 w-3.5" />
                <span>Hamısını paylaş / endir</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary !text-xs"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{isBusy ? 'Sıxılır və yüklənir...' : 'Şəkilləri seç və yüklə'}</span>
            </button>
          </div>
        </div>

        {/* Gallery Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {docsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
              <span>Sənədlər yüklənir...</span>
            </div>
          ) : docs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between overflow-hidden rounded-md border border-border bg-surface"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="group relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-slate-100 text-left"
                  >
                    <img
                      src={doc.url}
                      alt={doc.file_name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Eye className="h-3 w-3" /> Böyüt
                    </span>
                  </button>

                  <div className="p-3">
                    <p className="truncate text-xs font-medium text-ink" title={doc.file_name}>
                      {doc.file_name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted tabular">
                      {doc.file_size_kb ? `${doc.file_size_kb} KB • ` : ''}
                      {formatBakuDateTime(doc.uploaded_at)}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-border pt-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleShareSingle(doc)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-ink-secondary hover:bg-slate-50 hover:text-ink"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Paylaş</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerDownload(doc)}
                          aria-label="Endir"
                          className="inline-flex h-9 w-9 items-center justify-center rounded border border-border text-ink-secondary hover:bg-slate-50 hover:text-ink"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDocToDelete(doc)}
                        aria-label="Sənədi sil"
                        className="inline-flex h-9 w-9 items-center justify-center rounded border border-transparent text-ink-muted hover:border-status-danger-border hover:bg-status-danger-bg hover:text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-14 text-center">
              <p className="text-sm font-medium text-ink">Qalereya boşdur</p>
              <p className="mt-1 text-xs text-ink-muted">
                Pasport, sürücülük vəsiqəsi və texpasport şəkillərini birdəfəlik bura yükləyin.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary mt-4 !text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>İlk sənədləri seç</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Image Preview */}
      {previewDoc && (
        <div
          onClick={() => setPreviewDoc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-4xl overflow-hidden rounded-lg bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <span className="truncate text-xs font-semibold text-ink">{previewDoc.file_name}</span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="rounded p-1 text-ink-muted hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto bg-slate-900 p-2">
              <img
                src={previewDoc.url}
                alt={previewDoc.file_name}
                className="mx-auto max-h-[76vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {docToDelete && (
        <ConfirmDialog
          title="Sənədi silmək istəyirsiniz?"
          description={`"${docToDelete.file_name}" faylı həm qalereyadan, həm də bulud yaddaşından silinəcək.`}
          isLoading={deleteMutation.isPending}
          onCancel={() => setDocToDelete(null)}
          onConfirm={() => deleteMutation.mutate(docToDelete.id)}
        />
      )}
    </div>
  );
}
