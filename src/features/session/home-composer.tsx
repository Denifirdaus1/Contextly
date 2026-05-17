"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  BookOpen,
  FileImage,
  FileText,
  History,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";

import {
  CONTEXTLY_CONTEXT_FILE_ACCEPT,
  MAX_CONTEXT_FILES,
  resolveContextFile,
} from "@/features/session/context-file-policy";
import { createLearningSessionAction } from "@/features/session/actions";

type SelectedFile = {
  id: string;
  file: File;
  previewUrl: string | null;
  modality: string;
};

export function HomeComposer() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<SelectedFile[]>([]);
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, startTransition] = useTransition();

  useEffect(() => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    const transfer = new DataTransfer();
    files.forEach((item) => transfer.items.add(item.file));
    input.files = transfer.files;
  }, [files]);

  useEffect(() => {
    function handleWindowDrag(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) {
        return;
      }

      event.preventDefault();
      setIsDragging(true);
    }

    function handleWindowDrop(event: DragEvent) {
      if (!event.dataTransfer?.files.length) {
        return;
      }

      event.preventDefault();
      setIsDragging(false);
      addFiles(event.dataTransfer.files);
    }

    function handleWindowDragEnd() {
      setIsDragging(false);
    }

    window.addEventListener("dragenter", handleWindowDrag);
    window.addEventListener("dragover", handleWindowDrag);
    window.addEventListener("dragleave", handleWindowDragEnd);
    window.addEventListener("drop", handleWindowDrop);

    return () => {
      window.removeEventListener("dragenter", handleWindowDrag);
      window.removeEventListener("dragover", handleWindowDrag);
      window.removeEventListener("dragleave", handleWindowDragEnd);
      window.removeEventListener("drop", handleWindowDrop);
    };
  });

  useEffect(
    () => () => {
      filesRef.current.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    },
    [],
  );

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  function addFiles(fileList: FileList | File[]) {
    setFileError(null);

    const incoming = Array.from(fileList);
    const next = [...files];

    for (const file of incoming) {
      if (next.length >= MAX_CONTEXT_FILES) {
        setFileError(`Maksimal ${MAX_CONTEXT_FILES} file per session.`);
        break;
      }

      if (next.some((item) => fileKey(item.file) === fileKey(file))) {
        continue;
      }

      try {
        const resolved = resolveContextFile({ name: file.name, type: file.type, size: file.size });
        next.push({
          id: `${file.name}-${file.size}-${file.lastModified}`,
          file,
          previewUrl: resolved.modality === "image" ? URL.createObjectURL(file) : null,
          modality: resolved.modality,
        });
      } catch (error) {
        setFileError(error instanceof Error ? error.message : "File tidak bisa dipakai.");
      }
    }

    setFiles(next);
  }

  function removeFile(id: string) {
    setFiles((current) => {
      const removed = current.find((item) => item.id === id);

      if (removed?.previewUrl) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      return current.filter((item) => item.id !== id);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    setSubmitError(null);

    startTransition(async () => {
      const result = await createLearningSessionAction(formData);

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      router.replace(`/?session=${result.sessionId}`, { scroll: false });
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      encType="multipart/form-data"
      className="mx-auto max-w-5xl"
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
          return;
        }

        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        addFiles(event.dataTransfer.files);
      }}
    >
      <div
        className={
          isDragging
            ? "rounded-[30px] border border-[#d9d0c4] bg-[#2a2927] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.35)]"
            : "rounded-[30px] border border-white/10 bg-[#242424] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.35)] transition focus-within:border-[#7f766b]"
        }
      >
        {files.length > 0 ? (
          <div className="mb-5">
            <div className="mb-3 flex items-center justify-between text-xs text-[#aaa49b]">
              <span>Attached sources</span>
              <span>
                {files.length}/{MAX_CONTEXT_FILES}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {files.map((item) => (
                <FilePreview key={item.id} item={item} onRemove={() => removeFile(item.id)} />
              ))}
            </div>
          </div>
        ) : null}

        <label htmlFor="prompt" className="sr-only">
          Message Contextly
        </label>
        <textarea
          id="prompt"
          name="prompt"
          minLength={3}
          rows={5}
          placeholder="Paste notes, ask about a grammar point, or describe what you want to practice..."
          className="min-h-32 w-full resize-none bg-transparent px-1 text-xl leading-8 text-[#f4f0ea] outline-none placeholder:text-[#7f7a73]"
        />

        {fileError ? <p className="mt-3 text-sm text-[#f0b6a8]">{fileError}</p> : null}
        {submitError ? <p className="mt-3 text-sm text-[#f0b6a8]">{submitError}</p> : null}

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/8 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#1d1d1d] px-3 text-sm text-[#d8d1c7] transition focus-within:border-[#7f766b]">
              <BookOpen className="size-4 text-[#918b83]" />
              <span className="text-[#8f8981]">Practice</span>
              <select
                name="targetLanguage"
                defaultValue=""
                className="cursor-pointer appearance-none bg-transparent pr-1 font-medium text-[#f1ece3] outline-none"
              >
                <option value="" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Auto-detect
                </option>
                <option value="German" className="bg-[#1d1d1d] text-[#f1ece3]">
                  German
                </option>
                <option value="English" className="bg-[#1d1d1d] text-[#f1ece3]">
                  English
                </option>
                <option value="Japanese" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Japanese
                </option>
                <option value="Korean" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Korean
                </option>
                <option value="French" className="bg-[#1d1d1d] text-[#f1ece3]">
                  French
                </option>
                <option value="Spanish" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Spanish
                </option>
              </select>
            </label>

            <label className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#1d1d1d] px-3 text-sm text-[#d8d1c7] transition focus-within:border-[#7f766b]">
              <FileText className="size-4 text-[#918b83]" />
              <span className="text-[#8f8981]">Explain in</span>
              <select
                name="nativeLanguage"
                defaultValue="Indonesian"
                className="cursor-pointer appearance-none bg-transparent pr-1 font-medium text-[#f1ece3] outline-none"
              >
                <option value="Indonesian" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Indonesian
                </option>
                <option value="English" className="bg-[#1d1d1d] text-[#f1ece3]">
                  English
                </option>
                <option value="German" className="bg-[#1d1d1d] text-[#f1ece3]">
                  German
                </option>
              </select>
            </label>

            <label className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#1d1d1d] px-3 text-sm text-[#d8d1c7] transition focus-within:border-[#7f766b]">
              <History className="size-4" />
              <span className="text-[#8f8981]">Focus</span>
              <select
                name="learningFocus"
                defaultValue="grammar_vocabulary"
                className="cursor-pointer appearance-none bg-transparent pr-1 font-medium text-[#f1ece3] outline-none"
              >
                <option value="grammar_vocabulary" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Grammar + vocab
                </option>
                <option value="conversation" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Conversation
                </option>
                <option value="writing" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Writing
                </option>
                <option value="review_test" className="bg-[#1d1d1d] text-[#f1ece3]">
                  Review test
                </option>
              </select>
            </label>

            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#1d1d1d] px-3 text-sm font-medium text-[#f1ece3] transition hover:bg-white/8 focus-within:border-[#7f766b]">
              <Upload className="size-4 text-[#918b83]" />
              Add sources
              <input
                ref={inputRef}
                name="contextFiles"
                type="file"
                multiple
                accept={CONTEXTLY_CONTEXT_FILE_ACCEPT}
                className="sr-only"
                onChange={(event) => {
                  if (event.target.files) {
                    addFiles(event.target.files);
                  }
                }}
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            {isSubmitting ? (
              <span className="text-sm text-[#aaa49b]">
                {files.length > 0 ? "Uploading sources..." : "Starting session..."}
              </span>
            ) : null}
            <button
              type="submit"
              disabled={isSubmitting}
              aria-label="Start practice session"
              className="grid size-12 cursor-pointer place-items-center rounded-full bg-[#d9d0c4] text-[#1b1b1b] transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#8b8176] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <LoaderCircle className="size-5 animate-spin" /> : <ArrowUp className="size-5" />}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function FilePreview({ item, onRemove }: { item: SelectedFile; onRemove: () => void }) {
  const Icon = item.modality === "image" ? FileImage : FileText;

  return (
    <div className="group relative size-28 shrink-0 overflow-hidden rounded-[24px] border border-white/10 bg-[#1d1d1d] shadow-[0_12px_30px_rgba(0,0,0,0.2)]">
      <div className="grid size-full place-items-center overflow-hidden bg-white/6 text-[#d9d0c4]">
        {item.previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.previewUrl} alt="" className="size-full object-cover" />
        ) : (
          <div className="grid place-items-center gap-2 px-3 text-center">
            <Icon className="size-8" />
            <span className="max-w-20 truncate text-xs text-[#d9d0c4]">{item.modality}</span>
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label={`Remove ${item.file.name}`}
        onClick={onRemove}
        className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur transition hover:bg-black/80"
      >
        <X className="size-4" />
      </button>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-8">
        <p className="truncate text-xs font-medium text-white">{item.file.name}</p>
        <p className="mt-0.5 text-[11px] text-white/75">{formatBytes(item.file.size)}</p>
      </div>
    </div>
  );
}

function fileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function formatBytes(bytes: number) {
  if (bytes < 1_000_000) {
    return `${Math.max(1, Math.round(bytes / 1_000))} KB`;
  }

  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
