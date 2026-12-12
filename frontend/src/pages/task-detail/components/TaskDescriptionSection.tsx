import React, { useEffect, useState } from "react";
import { AlignLeft, X } from "lucide-react";
import { TaskDescriptionSectionProps } from "../../../types";
import {
  RichTextContent,
  RichTextEditor,
} from "../../../components/common/RichTextEditor";
import { Button } from "../../../components/ui";
import { RICH_EDITOR_TEXTS } from "../../../constants/uiTexts";
import { isHtmlEmpty } from "../../../utils/htmlSanitizer";

export const TaskDescriptionSection: React.FC<TaskDescriptionSectionProps> = ({
  description,
  onChange,
  onSave,
  members,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(description || "");
  const [previewImage, setPreviewImage] = useState<{ url: string; alt: string } | null>(
    null
  );

  useEffect(() => {
    if (!isEditing) {
      setDraft(description || "");
    }
  }, [description, isEditing]);

  useEffect(() => {
    if (!previewImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewImage]);

  const handleOpenEditor = () => {
    setDraft(description || "");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(description || "");
    onChange({
      target: { name: "description", value: description || "" },
    } as any);
    setIsEditing(false);
  };

  const handleSave = async () => {
    onChange({
      target: { name: "description", value: draft },
    } as any);
    setIsEditing(false);
    if (onSave) {
      await onSave();
    }
  };

  const hasContent = !isHtmlEmpty(description);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          <AlignLeft className="w-3.5 h-3.5 text-gray-400" />
          <span>{RICH_EDITOR_TEXTS.DESCRIPTION_LABEL}</span>
        </label>
        {!isEditing && hasContent && (
          <button
            type="button"
            onClick={handleOpenEditor}
            className="text-xs font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 px-2 py-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            {RICH_EDITOR_TEXTS.BTN_EDIT}
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-2.5">
          <RichTextEditor
            name="description"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              onChange(e as any);
            }}
            members={members}
            minHeight="160px"
            placeholder={RICH_EDITOR_TEXTS.DESCRIPTION_PLACEHOLDER}
          />
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={handleSave}>
              {RICH_EDITOR_TEXTS.BTN_SAVE}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleCancel}>
              {RICH_EDITOR_TEXTS.BTN_CANCEL}
            </Button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={handleOpenEditor}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpenEditor();
            }
          }}
          className="rounded-lg px-3 py-2.5 -mx-1 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-800"
        >
          {hasContent ? (
            <RichTextContent
              html={description}
              onImageClick={(url, alt) => setPreviewImage({ url, alt })}
            />
          ) : (
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {RICH_EDITOR_TEXTS.DESCRIPTION_EMPTY}
            </p>
          )}
        </div>
      )}

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-gray-900/80 text-white hover:bg-gray-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage.url}
            alt={previewImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-lg"
          />
        </div>
      )}
    </div>
  );
};
