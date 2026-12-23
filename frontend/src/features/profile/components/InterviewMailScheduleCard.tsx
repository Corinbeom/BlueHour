"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { positionLabel } from "@/features/resume-analyzer/constants";
import { toast } from "sonner";
import { useResumeFiles } from "../hooks/useResumeFiles";
import {
  useInterviewMailSchedule,
  useUpsertInterviewMailSchedule,
  useDeleteInterviewMailSchedule,
  useSendTestInterviewMail,
} from "../hooks/useInterviewMailSchedule";
import type { InterviewMailSchedule, ResumeFile } from "../api/types";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/20";
const POSITION_TYPES = ["BE", "FE", "MOBILE"] as const;
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function InterviewMailScheduleCard() {
  const { data: schedule, isLoading } = useInterviewMailSchedule();
  const { data: files } = useResumeFiles();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
          불러오는 중...
        </div>
      </div>
    );
  }

  return (
    <ScheduleForm
      key={schedule?.resumeId ?? "new"}
      schedule={schedule ?? undefined}
      extractedFiles={files?.filter((f) => f.extractStatus === "EXTRACTED") ?? []}
    />
  );
}

function hourLabel(hour: number) {
  return `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}시`;
}

function ScheduleForm({
  schedule,
  extractedFiles,
}: {
  schedule: InterviewMailSchedule | undefined;
  extractedFiles: ResumeFile[];
}) {
  const upsertMutation = useUpsertInterviewMailSchedule();
  const deleteMutation = useDeleteInterviewMailSchedule();
  const testMutation = useSendTestInterviewMail();

  const [resumeId, setResumeId] = useState<number | "">(schedule?.resumeId ?? "");
  const [positionType, setPositionType] = useState(schedule?.positionType ?? "BE");
  const [sendHour, setSendHour] = useState(schedule?.sendHour ?? 9);
  const [enabled, setEnabled] = useState(schedule?.enabled ?? true);
  const [techInput, setTechInput] = useState(schedule?.targetTechnologies.join(", ") ?? "");

  function onSave() {
    if (!resumeId) {
      toast.error("이력서를 선택해주세요.");
      return;
    }
    const targetTechnologies = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    upsertMutation.mutate(
      { resumeId: Number(resumeId), positionType, sendHour, enabled, targetTechnologies },
      {
        onSuccess: () => toast.success("스케줄이 저장되었습니다."),
        onError: (err) => toast.error(err instanceof Error ? err.message : "저장에 실패했습니다."),
      }
    );
  }

  function onDelete() {
    if (!confirm("메일 스케줄을 삭제하시겠습니까?")) return;
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("스케줄이 삭제되었습니다.");
        setResumeId("");
        setPositionType("BE");
        setSendHour(9);
        setEnabled(true);
        setTechInput("");
      },
      onError: (err) => toast.error(err instanceof Error ? err.message : "삭제에 실패했습니다."),
    });
  }

  function onTestSend() {
    testMutation.mutate(undefined, {
      onSuccess: () => toast.success("테스트 메일이 발송되었습니다."),
      onError: (err) =>
        toast.error(err instanceof Error ? err.message : "테스트 발송에 실패했습니다."),
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-bold text-foreground">매일 면접 질문 메일</h2>
      <p className="mb-5 mt-1 text-sm leading-6 text-muted-foreground">
        {schedule?.enabled
          ? `매일 ${hourLabel(schedule.sendHour)}에 이력서 맞춤 질문을 보내고 있어요`
          : "고른 이력서에서 나올 만한 질문을 매일 정한 시간에 보내드려요"}
      </p>

      <div className="flex flex-col gap-4">
        {extractedFiles.length === 0 && (
          <p className="rounded-lg bg-muted px-3 py-2.5 text-sm text-muted-foreground">
            먼저 이력서를 올려 주세요. 이력서를 읽은 뒤 메일을 설정할 수 있어요.
          </p>
        )}
        <div className="grid grid-cols-2 gap-4">
          <label className="col-span-2 flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              이력서
            </span>
            <select
              className={SELECT_CLASS}
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value ? Number(e.target.value) : "")}
            >
              <option value="">선택해주세요</option>
              {extractedFiles.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.originalFilename === f.title ? f.title : `${f.title} (${f.originalFilename})`}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              직무
            </span>
            <select
              className={SELECT_CLASS}
              value={positionType}
              onChange={(e) => setPositionType(e.target.value)}
            >
              {POSITION_TYPES.map((pt) => (
                <option key={pt} value={pt}>{positionLabel(pt)}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              받을 시간
            </span>
            <select
              className={SELECT_CLASS}
              value={sendHour}
              onChange={(e) => setSendHour(Number(e.target.value))}
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </label>
        </div>

        {/* Tech stack */}
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            기술 스택 (선택, 쉼표로 구분)
          </span>
          <Input
            placeholder="예: Spring, JPA, React"
            className="h-11 text-sm"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
          />
        </label>

        {/* Enable toggle */}
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="size-4 rounded border-input accent-primary"
          />
          <span className="text-sm font-medium text-foreground">매일 메일 받기</span>
        </label>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          <Button className="h-9 px-4 max-md:h-11" disabled={upsertMutation.isPending || extractedFiles.length === 0} onClick={onSave}>
            {upsertMutation.isPending ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                저장 중...
              </>
            ) : (
              <>
                저장
              </>
            )}
          </Button>

          <Button
            variant="outline"
            className="h-9 px-4 max-md:h-11"
            disabled={!schedule || testMutation.isPending}
            onClick={onTestSend}
          >
            {testMutation.isPending ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                발송 중...
              </>
            ) : (
              <>
                테스트 메일 보내기
              </>
            )}
          </Button>

          {schedule && (
            <Button
              variant="ghost"
              className="h-9 px-3 text-destructive hover:text-destructive max-md:h-11"
              disabled={deleteMutation.isPending}
              onClick={onDelete}
            >
              삭제
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}
