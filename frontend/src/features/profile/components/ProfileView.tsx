"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  useResumeFiles,
  useUploadResumeFile,
  useDeleteResumeFile,
} from "../hooks/useResumeFiles";
import { useDeleteAccount } from "@/features/auth/hooks/useDeleteAccount";
import { updateMyTargetRoles } from "@/features/member/api/memberApi";
import { TargetRoleSelector } from "@/features/member/components/TargetRoleSelector";
import { fetchResumeFileBlob } from "../api/resumeFileApi";
import type { ResumeFile, ResumeFileType } from "../api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { InterviewMailScheduleCard } from "./InterviewMailScheduleCard";

function formatBytes(bytes: number | null): string {
  if (bytes == null) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const FILE_TYPE_LABEL: Record<ResumeFileType, string> = { RESUME: "이력서", PORTFOLIO: "포트폴리오" };

function extractStatusDot(status: string) {
  switch (status) {
    case "EXTRACTED":
      return { color: "bg-teal", label: "사용할 수 있어요" };
    case "FAILED":
      return { color: "bg-destructive", label: "내용을 읽지 못했어요" };
    default:
      return { color: "bg-amber-500", label: "내용을 읽는 중이에요" };
  }
}

function FilePreviewModal({
  file,
  onClose,
}: {
  file: ResumeFile;
  onClose: () => void;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isPdf = file.contentType === "application/pdf";

  useEffect(() => {
    let url = "";
    fetchResumeFileBlob(file.id)
      .then((blob) => {
        url = URL.createObjectURL(blob);
        setBlobUrl(url);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "파일을 불러올 수 없습니다.");
        setLoading(false);
      });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="relative z-10 flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-3">
          <span className="material-symbols-outlined text-[18px] text-muted-foreground">
            {file.fileType === "RESUME" ? "description" : "folder_open"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{file.title}</p>
            {file.originalFilename !== file.title && (
              <p className="truncate text-xs text-muted-foreground">{file.originalFilename}</p>
            )}
          </div>
          {blobUrl && (
            <a
              href={blobUrl}
              download={file.originalFilename ?? "file"}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              다운로드
            </a>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="size-7 shrink-0"
            aria-label="닫기"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </Button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
              <span className="material-symbols-outlined animate-spin">progress_activity</span>
              파일 불러오는 중...
            </div>
          ) : error ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          ) : isPdf ? (
            <iframe
              src={blobUrl!}
              className="h-full w-full"
              title={file.title}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
              <span className="material-symbols-outlined text-5xl text-muted-foreground/40">
                description
              </span>
              <p className="text-sm text-muted-foreground">
                이 파일 형식은 미리보기를 지원하지 않습니다.
              </p>
              {blobUrl && (
                <a
                  href={blobUrl}
                  download={file.originalFilename ?? "file"}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  파일 다운로드
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FileRow({
  file,
  onDelete,
  isDeleting,
  onPreview,
}: {
  file: ResumeFile;
  onDelete: () => void;
  isDeleting: boolean;
  onPreview: () => void;
}) {
  const dot = extractStatusDot(file.extractStatus);

  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{file.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {file.originalFilename !== file.title && `${file.originalFilename} · `}
          {formatBytes(file.sizeBytes)}
        </p>
        <div className="mt-0.5 flex items-center gap-1.5">
          <div className={cn("size-1.5 rounded-full", dot.color)} />
          <span className="text-xs text-muted-foreground">{dot.label}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={onPreview}
          className="size-9 max-md:size-11 text-muted-foreground hover:text-foreground"
          aria-label={`${file.title} 미리보기`}
        >
          <span className="material-symbols-outlined text-[18px]">visibility</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          disabled={isDeleting}
          className="size-9 max-md:size-11 text-muted-foreground hover:text-destructive"
          aria-label={`${file.title} 삭제`}
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </Button>
      </div>
    </li>
  );
}

export function ProfileView() {
  const { user, refresh } = useAuth();
  const displayName = user?.displayName ?? user?.email ?? "사용자";
  const initial = displayName.charAt(0).toUpperCase();

  const { data: files, isLoading } = useResumeFiles();
  const uploadMutation = useUploadResumeFile();
  const deleteMutation = useDeleteResumeFile();
  const deleteAccountMutation = useDeleteAccount();

  const [fileTab, setFileTab] = useState<ResumeFileType>("RESUME");
  const [uploadTitle, setUploadTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewFile, setPreviewFile] = useState<ResumeFile | null>(null);
  const [targetRoles, setTargetRoles] = useState<string[]>(user?.targetRoles ?? []);
  const [isSavingRoles, setIsSavingRoles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setTargetRoles(user?.targetRoles ?? []);
  }, [user?.targetRoles]);

  const resumeFiles = files?.filter((f) => f.fileType === "RESUME") ?? [];
  const portfolioFiles = files?.filter((f) => f.fileType === "PORTFOLIO") ?? [];
  const typeLabel = FILE_TYPE_LABEL[fileTab];
  const rolesChanged = targetRoles.join("\n") !== (user?.targetRoles ?? []).join("\n");
  const displayFiles = fileTab === "RESUME" ? resumeFiles : portfolioFiles;

  function onDeleteFile(file: ResumeFile) {
    if (!confirm(`정말 "${file.originalFilename}"을(를) 삭제하시겠습니까?`)) return;
    deleteMutation.mutate(file.id, {
      onSuccess: () => toast.success(`"${file.originalFilename}" 삭제가 완료되었습니다.`),
    });
  }

  function onDeleteAccount() {
    if (!user) return;
    if (!confirm("정말 탈퇴를 하시겠습니까? \n탈퇴 시 모든 정보가 삭제되며 복구할 수 없습니다.")) return;
    deleteAccountMutation.mutate(user.id, {
      onError: (err) => toast.error(err instanceof Error ? err.message : String(err)),
    });
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    setUploadTitle("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // 파일 유형은 지금 보고 있는 탭을 따른다.
  function onUpload() {
    if (!selectedFile) return;
    uploadMutation.mutate(
      { file: selectedFile, fileType: fileTab, title: uploadTitle.trim() || undefined },
      {
        onSuccess: () => {
          clearSelectedFile();
          toast.success(`${typeLabel} 파일을 올렸어요.`);
        },
      }
    );
  }

  async function onSaveTargetRoles() {
    setIsSavingRoles(true);
    try {
      await updateMyTargetRoles(targetRoles);
      await refresh();
      toast.success("관심 직무가 저장되었습니다.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "관심 직무 저장에 실패했습니다.");
    } finally {
      setIsSavingRoles(false);
    }
  }

  return (
    <>
    {previewFile && (
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    )}
    <div className="flex flex-col gap-6">
      {/* ── 계정 ── */}
      <div className="flex items-center gap-4">
        <Avatar className="size-14 shrink-0">
          <AvatarImage src={user?.photoUrl ?? undefined} alt="" />
          <AvatarFallback className="bg-primary text-xl font-bold text-primary-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold text-foreground">{displayName}</h1>
          <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* ── 내 파일 ── */}
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-foreground">내 파일</h2>
            <p className="mt-1 text-sm text-muted-foreground">올린 파일을 바탕으로 면접 질문을 만들어요</p>

            <div className="mt-4 grid grid-cols-2 rounded-lg bg-muted p-1" role="group" aria-label="파일 유형">
              {([["RESUME", resumeFiles.length], ["PORTFOLIO", portfolioFiles.length]] as const).map(([type, count]) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={fileTab === type}
                  onClick={() => setFileTab(type)}
                  className={cn(
                    "min-h-9 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:min-h-11",
                    fileTab === type ? "bg-card text-foreground shadow-sm dark:bg-input" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {FILE_TYPE_LABEL[type]} <span className="tabular-nums">{count}</span>
                </button>
              ))}
            </div>

            {isLoading ? (
              <p className="py-5 text-sm text-muted-foreground">불러오는 중...</p>
            ) : displayFiles.length === 0 ? (
              <p className="py-5 text-sm text-muted-foreground">아직 올린 {typeLabel} 파일이 없어요</p>
            ) : (
              <ul className="divide-y divide-border py-1">
                {displayFiles.map((f) => (
                  <FileRow
                    key={f.id}
                    file={f}
                    onDelete={() => onDeleteFile(f)}
                    isDeleting={deleteMutation.isPending}
                    onPreview={() => setPreviewFile(f)}
                  />
                ))}
              </ul>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              className="hidden"
              aria-label={`${typeLabel} 파일`}
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            />
            {selectedFile ? (
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="break-all text-sm font-medium text-foreground">{selectedFile.name}</p>
                <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">{formatBytes(selectedFile.size)}</p>
                <label className="mt-4 flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">제목 (선택)</span>
                  <Input
                    placeholder={`예: 2026 하반기 ${typeLabel}`}
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="h-11 bg-card text-sm"
                  />
                </label>
                <div className="mt-4 flex gap-2">
                  <Button className="h-9 px-4 max-md:h-11" disabled={uploadMutation.isPending} onClick={onUpload}>
                    {uploadMutation.isPending ? "올리는 중..." : `${typeLabel}로 올리기`}
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-9 px-4 max-md:h-11"
                    disabled={uploadMutation.isPending}
                    onClick={clearSelectedFile}
                  >
                    취소
                  </Button>
                </div>
                {uploadMutation.error && (
                  <p className="mt-3 text-sm text-destructive" role="alert">
                    파일을 올리지 못했어요.{" "}
                    {uploadMutation.error instanceof Error ? uploadMutation.error.message : ""}
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                className={cn(
                  "flex min-h-16 w-full items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isDragOver ? "border-primary bg-primary/5" : "border-input hover:border-primary/50 hover:bg-primary/5"
                )}
                onClick={() => {
                  uploadMutation.reset();
                  fileInputRef.current?.click();
                }}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  uploadMutation.reset();
                  const f = e.dataTransfer.files?.[0] ?? null;
                  if (f) setSelectedFile(f);
                }}
              >
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">upload</span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{typeLabel} 추가</span>
                  <span className="block text-xs text-muted-foreground">
                    PDF 또는 TXT, 최대 10MB<span className="max-md:hidden"> · 파일을 끌어다 놓아도 돼요</span>
                  </span>
                </span>
              </button>
            )}
          </section>

          {/* ── 관심 직무 ── */}
          <section className="rounded-xl border border-border bg-card p-5">
            <TargetRoleSelector
              value={targetRoles}
              onChange={setTargetRoles}
              disabled={isSavingRoles}
              description="AI 코치가 이 직무를 기준으로 기록을 분석해요"
            />
            <div className="mt-4 flex justify-end">
              <Button
                className="h-9 px-4 max-md:h-11 max-md:w-full"
                onClick={() => void onSaveTargetRoles()}
                disabled={isSavingRoles || !rolesChanged}
              >
                {isSavingRoles ? "저장 중..." : "관심 직무 저장"}
              </Button>
            </div>
          </section>
        </div>

        <InterviewMailScheduleCard />
      </div>

      {/* ── 계정 삭제 ── */}
      <section className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <div>
          <h2 className="text-sm font-medium text-foreground">계정 삭제</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">모든 기록과 파일이 지워지고 복구할 수 없어요</p>
        </div>
        <Button
          variant="ghost"
          onClick={onDeleteAccount}
          disabled={deleteAccountMutation.isPending}
          className="h-9 px-4 text-destructive hover:bg-destructive/10 hover:text-destructive max-md:h-11"
        >
          {deleteAccountMutation.isPending ? "처리 중..." : "탈퇴하기"}
        </Button>
      </section>
    </div>
    </>
  );
}
