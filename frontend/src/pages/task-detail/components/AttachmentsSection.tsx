import React, { useEffect, useRef, useState } from "react";
import {
  Paperclip,
  Trash2,
  ExternalLink,
  FileText,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";
import { AttachmentsSectionProps, IAttachment } from "../../../types";
import { taskService } from "../../../services/taskService";
import { ATTACHMENTS_TEXTS } from "../../../constants/uiTexts";
import { Button } from "../../../components/ui";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isImageAttachment = (att: IAttachment) =>
  (att.mimeType || "").startsWith("image/") ||
  att.resourceType === "image" && !isPdfAttachment(att) ||
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(att.originalName || "");

const isVideoAttachment = (att: IAttachment) =>
  (att.mimeType || "").startsWith("video/") ||
  att.resourceType === "video" ||
  /\.(mp4|webm|ogg|mov|m4v|avi|mkv)$/i.test(att.originalName || "");

const isPdfAttachment = (att: IAttachment) =>
  att.mimeType === "application/pdf" ||
  /\.pdf$/i.test(att.originalName || "");

const getAttachmentDownloadUrl = (url: string) => {
  if (!url.includes("/upload/")) return url;
  return url.replace("/upload/", "/upload/fl_attachment/");
};

export const AttachmentsSection: React.FC<AttachmentsSectionProps> = ({
  taskId,
  attachments,
  currentUser,
  onUpdated,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  const isAdmin =
    currentUser?.role === "org_admin" || currentUser?.role === "system_admin";

  const canDeleteAttachment = (att: IAttachment) => {
    const ownerId =
      typeof att.uploadedBy === "object" && att.uploadedBy !== null
        ? att.uploadedBy._id
        : att.uploadedBy;
    return (
      isAdmin ||
      Boolean(currentUser?._id && ownerId === currentUser._id) ||
      Boolean(currentUser?.id && ownerId === currentUser.id)
    );
  };

  useEffect(() => {
    if (previewIndex === null) return;
    if (attachments.length === 0) {
      setPreviewIndex(null);
      return;
    }
    if (previewIndex >= attachments.length) {
      setPreviewIndex(attachments.length - 1);
    }
  }, [attachments.length, previewIndex]);

  useEffect(() => {
    if (previewIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewIndex(null);
      } else if (e.key === "ArrowLeft" && attachments.length > 1) {
        setPreviewIndex((prev) =>
          prev === null ? null : (prev - 1 + attachments.length) % attachments.length
        );
      } else if (e.key === "ArrowRight" && attachments.length > 1) {
        setPreviewIndex((prev) =>
          prev === null ? null : (prev + 1) % attachments.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewIndex, attachments.length]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error(ATTACHMENTS_TEXTS.ERR_FILE_SIZE);
      e.target.value = "";
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = String(reader.result || "");
        const res = await taskService.uploadAttachment(taskId, {
          fileData,
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
        });
        if (res.success && Array.isArray(res.attachments)) {
          onUpdated(res.attachments);
          toast.success(ATTACHMENTS_TEXTS.SUCCESS_UPLOAD);
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.message || ATTACHMENTS_TEXTS.ERR_UPLOAD);
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.onerror = () => {
      setUploading(false);
      toast.error(ATTACHMENTS_TEXTS.ERR_UPLOAD);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (attachmentId: string) => {
    setDeletingId(attachmentId);
    try {
      const res = await taskService.deleteAttachment(taskId, attachmentId);
      if (res.success && Array.isArray(res.attachments)) {
        onUpdated(res.attachments);
        toast.success(ATTACHMENTS_TEXTS.SUCCESS_DELETE);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || ATTACHMENTS_TEXTS.ERR_DELETE);
    } finally {
      setDeletingId(null);
    }
  };

  const activeAttachment =
    previewIndex !== null ? attachments[previewIndex] || null : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
          <Paperclip className="w-3.5 h-3.5 text-gray-400" />
          <span>{ATTACHMENTS_TEXTS.TITLE}</span>
          <span className="text-[10px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded">
            {attachments.length}
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? ATTACHMENTS_TEXTS.BTN_UPLOADING : ATTACHMENTS_TEXTS.BTN_UPLOAD}
        </Button>
      </div>

      {attachments.length === 0 ? (
        <p className="text-xs text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg px-4 py-4 text-center">
          {ATTACHMENTS_TEXTS.EMPTY_MESSAGE}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {attachments.map((att, index) => {
            const canDelete = canDeleteAttachment(att);
            const isVid = isVideoAttachment(att);
            const isImg = !isVid && isImageAttachment(att);

            return (
              <div
                key={att._id || att.publicId}
                className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setPreviewIndex(index)}
                  title={ATTACHMENTS_TEXTS.TOOLTIP_PREVIEW}
                  className="relative w-full h-28 bg-gray-100 dark:bg-gray-800/80 flex items-center justify-center overflow-hidden cursor-pointer"
                >
                  {isVid ? (
                    <>
                      <video
                        src={`${att.url}#t=0.1`}
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-0 bg-black/25 group-hover:bg-black/35 flex items-center justify-center transition-colors">
                        <span className="w-9 h-9 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow-sm">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </span>
                    </>
                  ) : isImg ? (
                    <img
                      src={att.url}
                      alt={att.originalName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                  )}
                </button>

                <div className="flex items-center gap-2 px-2.5 py-2">
                  <button
                    type="button"
                    onClick={() => setPreviewIndex(index)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                      {att.originalName}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                      {formatFileSize(att.size)}
                    </p>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <a
                      href={getAttachmentDownloadUrl(att.url)}
                      target="_blank"
                      rel="noreferrer"
                      title={ATTACHMENTS_TEXTS.TOOLTIP_OPEN}
                      className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    {canDelete && att._id && (
                      <button
                        type="button"
                        disabled={deletingId === att._id}
                        onClick={() => handleDelete(att._id!)}
                        title={ATTACHMENTS_TEXTS.TOOLTIP_DELETE}
                        className="p-1 text-gray-400 hover:text-rose-500 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeAttachment && previewIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex flex-col"
          onClick={() => setPreviewIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4 px-4 py-3 bg-gray-900/95 border-b border-gray-800 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {activeAttachment.originalName}
              </p>
              <p className="text-xs text-gray-400">
                {formatFileSize(activeAttachment.size)}
                {attachments.length > 1 && ` · ${previewIndex + 1} / ${attachments.length}`}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={getAttachmentDownloadUrl(activeAttachment.url)}
                target="_blank"
                rel="noreferrer"
                title={ATTACHMENTS_TEXTS.BTN_DOWNLOAD}
                className="p-2 text-gray-300 hover:text-white rounded hover:bg-gray-800 transition-colors"
              >
                <Download className="w-4 h-4" />
              </a>
              <a
                href={activeAttachment.url}
                target="_blank"
                rel="noreferrer"
                title={ATTACHMENTS_TEXTS.TOOLTIP_OPEN}
                className="p-2 text-gray-300 hover:text-white rounded hover:bg-gray-800 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              {canDeleteAttachment(activeAttachment) && activeAttachment._id && (
                <button
                  type="button"
                  disabled={deletingId === activeAttachment._id}
                  onClick={() => handleDelete(activeAttachment._id!)}
                  title={ATTACHMENTS_TEXTS.TOOLTIP_DELETE}
                  className="p-2 text-gray-300 hover:text-rose-400 rounded hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewIndex(null)}
                title={ATTACHMENTS_TEXTS.BTN_CLOSE}
                className="p-2 text-gray-300 hover:text-white rounded hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center p-4 sm:p-8 min-h-0"
            onClick={() => setPreviewIndex(null)}
          >
            {attachments.length > 1 && (
              <button
                type="button"
                title={ATTACHMENTS_TEXTS.MODAL_PREV}
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewIndex(
                    (previewIndex - 1 + attachments.length) % attachments.length
                  );
                }}
                className="absolute left-3 sm:left-5 p-2 rounded-full bg-gray-900/80 text-white hover:bg-gray-800 border border-gray-700 cursor-pointer transition-colors z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div
              className="max-w-5xl max-h-full w-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {isVideoAttachment(activeAttachment) ? (
                <video
                  key={activeAttachment.url}
                  src={activeAttachment.url}
                  controls
                  autoPlay
                  className="max-w-full max-h-[80vh] rounded-lg bg-black shadow-lg"
                />
              ) : isImageAttachment(activeAttachment) ? (
                <img
                  src={activeAttachment.url}
                  alt={activeAttachment.originalName}
                  className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-lg"
                />
              ) : isPdfAttachment(activeAttachment) ? (
                <iframe
                  src={activeAttachment.url}
                  title={activeAttachment.originalName}
                  className="w-full h-[80vh] bg-white rounded-lg shadow-lg"
                />
              ) : (
                <div className="bg-gray-900 border border-gray-800 rounded-lg px-8 py-10 text-center space-y-4">
                  <FileText className="w-10 h-10 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-300">
                    {ATTACHMENTS_TEXTS.NO_PREVIEW}
                  </p>
                  <a
                    href={getAttachmentDownloadUrl(activeAttachment.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {ATTACHMENTS_TEXTS.BTN_DOWNLOAD}
                  </a>
                </div>
              )}
            </div>

            {attachments.length > 1 && (
              <button
                type="button"
                title={ATTACHMENTS_TEXTS.MODAL_NEXT}
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewIndex((previewIndex + 1) % attachments.length);
                }}
                className="absolute right-3 sm:right-5 p-2 rounded-full bg-gray-900/80 text-white hover:bg-gray-800 border border-gray-700 cursor-pointer transition-colors z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
