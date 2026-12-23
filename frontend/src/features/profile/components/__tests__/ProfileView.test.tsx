import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileView } from "../ProfileView";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(),
  files: [] as unknown[],
  user: { id: 1, email: "user@example.com", displayName: "사용자", photoUrl: null, targetRoles: ["백엔드 개발자"] },
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => ({ user: mocks.user, refresh: vi.fn() }) }));
vi.mock("@/features/auth/hooks/useDeleteAccount", () => ({ useDeleteAccount: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock("../InterviewMailScheduleCard", () => ({ InterviewMailScheduleCard: () => null }));
vi.mock("../../hooks/useResumeFiles", () => ({
  useResumeFiles: () => ({ data: mocks.files, isLoading: false }),
  useUploadResumeFile: () => ({ mutate: mocks.upload, reset: vi.fn(), isPending: false, error: null }),
  useDeleteResumeFile: () => ({ mutate: vi.fn(), isPending: false }),
}));

afterEach(() => {
  cleanup();
  mocks.upload.mockReset();
  mocks.files = [];
});

describe("ProfileView", () => {
  it("보고 있는 탭의 유형으로 파일을 올린다", () => {
    render(<ProfileView />);
    fireEvent.click(screen.getByRole("button", { name: /^포트폴리오 0/ }));
    const file = new File(["내용"], "portfolio.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText("포트폴리오 파일"), { target: { files: [file] } });
    fireEvent.click(screen.getByRole("button", { name: "포트폴리오로 올리기" }));

    expect(mocks.upload).toHaveBeenCalledWith(
      { file, fileType: "PORTFOLIO", title: undefined },
      expect.anything(),
    );
  });

  it("제목이 파일 이름과 같으면 파일 이름을 한 번만 보여준다", () => {
    const file = { fileType: "RESUME", originalFilename: "resume.pdf", sizeBytes: 1024, extractStatus: "EXTRACTED" };
    mocks.files = [
      { ...file, id: 1, title: "resume.pdf" },
      { ...file, id: 2, title: "하반기 이력서" },
    ];
    render(<ProfileView />);

    expect(screen.getAllByText("resume.pdf")).toHaveLength(1);
    expect(screen.getByText("1.0 KB")).toBeInTheDocument();
    expect(screen.getByText("resume.pdf · 1.0 KB")).toBeInTheDocument();
  });

  it("관심 직무는 바뀌었을 때만 저장할 수 있다", () => {
    render(<ProfileView />);
    const save = screen.getByRole("button", { name: "관심 직무 저장" });
    expect(save).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "iOS 개발자" }));
    expect(save).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "iOS 개발자" }));
    expect(save).toBeDisabled();
  });
});
