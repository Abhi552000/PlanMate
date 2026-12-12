import React, { useEffect, useState } from "react";
import { Trash, X } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { CommentsSectionProps, ICommentImage } from "../../../types";
import {
  RichTextContent,
  RichTextEditor,
} from "../../../components/common/RichTextEditor";
import { COMMENTS_TEXTS } from "../../../constants/uiTexts";
import { isHtmlEmpty } from "../../../utils/htmlSanitizer";

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  comments,
  commentText,
  setCommentText,
  addingComment,
  deletingCommentId,
  currentUser,
  onAddComment,
  onDeleteComment,
  members,
}) => {
  const [previewImage, setPreviewImage] = useState<{ url: string; alt: string } | null>(
    null
  );

  useEffect(() => {
    if (!previewImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewImage]);

  const canPost = !isHtmlEmpty(commentText);

  return (
    <div className="space-y-4">
      {/* Comment HTML Editor (images inserted inline inside the box) */}
      <form onSubmit={onAddComment} className="space-y-2.5 mb-4 w-full">
        <RichTextEditor
          name="commentText"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder={COMMENTS_TEXTS.PLACEHOLDER}
          members={members}
          minHeight="110px"
        />

        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={addingComment} disabled={!canPost}>
            {COMMENTS_TEXTS.BTN_POST}
          </Button>
        </div>
      </form>

      {/* Comments list */}
      <div className="space-y-3.5">
        {comments.map((comment) => {
          const canDelete =
            comment.user?._id === currentUser?._id ||
            comment.user === currentUser?._id ||
            currentUser?.role === "org_admin" ||
            currentUser?.role === "system_admin";

          // Only show comment.images entries that are not already embedded inline in comment.text
          const extraImages = (Array.isArray(comment.images) ? comment.images : []).filter(
            (img: ICommentImage) => !comment.text || !comment.text.includes(img.url)
          );

          return (
            <div
              key={comment._id}
              className="flex items-start gap-2.5 bg-gray-50/50 dark:bg-gray-950/20 p-3 rounded-xl border border-gray-200/70 dark:border-gray-800"
            >
              <div className="w-7 h-7 rounded-full bg-sky-500 flex items-center justify-center text-white text-[10px] font-bold shadow-2xs shrink-0">
                {comment.user?.name ? comment.user.name[0].toUpperCase() : "U"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {comment.user?.name || COMMENTS_TEXTS.UNKNOWN_USER}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteComment(comment._id)}
                        disabled={deletingCommentId === comment._id}
                        className="text-red-500 hover:text-red-700 transition-colors p-0.5 rounded cursor-pointer disabled:opacity-50"
                        title={COMMENTS_TEXTS.BTN_DELETE}
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {comment.text && (
                  <RichTextContent
                    html={comment.text}
                    className="mt-1.5"
                    onImageClick={(url, alt) => setPreviewImage({ url, alt })}
                  />
                )}

                {extraImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {extraImages.map((img: ICommentImage, idx: number) => (
                      <button
                        key={img._id || img.publicId || idx}
                        type="button"
                        onClick={() =>
                          setPreviewImage({
                            url: img.url,
                            alt: img.originalName || "comment image",
                          })
                        }
                        className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-colors cursor-pointer bg-white dark:bg-gray-900"
                      >
                        <img
                          src={img.url}
                          alt={img.originalName || "comment image"}
                          className="max-h-48 max-w-[260px] object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {comments.length === 0 && (
          <p className="text-xs text-gray-400 italic">{COMMENTS_TEXTS.EMPTY_MESSAGE}</p>
        )}
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            title={COMMENTS_TEXTS.BTN_CLOSE_PREVIEW}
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
