"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics/react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { apiBaseUrl } from "@/lib/api";
import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function KakaoIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3C6.477 3 2 6.477 2 10.5c0 2.584 1.522 4.857 3.814 6.218L4.7 20.5a.5.5 0 0 0 .746.434l4.686-2.762A11.5 11.5 0 0 0 12 18c5.523 0 10-3.477 10-7.5S17.523 3 12 3z" />
    </svg>
  );
}

export default function LoginPage() {
  const { user, isLoading, serverStatus, retryConnection } = useAuth();
  const router = useRouter();
  const backendUrl = apiBaseUrl();
  const loginReady = serverStatus === "ready" && !isLoading;
  const isChecking = serverStatus === "checking" || (serverStatus === "ready" && isLoading);

  useEffect(() => {
    if (!isLoading && user) router.replace("/dashboard");
  }, [user, isLoading, router]);

  if (user) return null;

  function startLogin(provider: "google" | "kakao") {
    if (!loginReady) return;
    track(provider === "google" ? "Login_Google_Click" : "Login_Kakao_Click");
    window.location.href = `${backendUrl}/oauth2/authorization/${provider}`;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#081426] px-5 py-10 text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(48,102,191,0.24),transparent_50%)]"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-xl border border-white/10 bg-[#0d1b30]/95 p-6 sm:p-8">
          <div className="text-center">
            <Image
              src="/logos/bluehour-wordmark-white.png"
              alt="BlueHour"
              width={144}
              height={36}
              priority
              className="mx-auto"
            />
            <h1 className="mt-8 text-2xl font-bold tracking-[-0.02em]">면접 준비를 이어가세요</h1>
            <p className="mt-2 text-sm leading-6 text-white/60">소셜 계정으로 로그인하면 바로 시작할 수 있어요.</p>
          </div>

          <div className="mt-8 space-y-3">
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full gap-3 border-white/15 bg-white text-sm font-medium text-gray-800 hover:bg-white/90 disabled:bg-white/75"
              disabled={!loginReady}
              onClick={() => startLogin("google")}
            >
              <GoogleIcon />
              Google로 로그인
            </Button>
            <Button
              type="button"
              className="h-12 w-full gap-3 bg-[#FEE500] text-sm font-medium text-[#3C1E1E] hover:bg-[#F5DC00] disabled:bg-[#FEE500]/70 disabled:text-[#3C1E1E]/60"
              disabled={!loginReady}
              onClick={() => startLogin("kakao")}
            >
              <KakaoIcon />
              카카오로 로그인
            </Button>
          </div>

          {!loginReady && (
            <div
              className="mt-5 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3"
              role={serverStatus === "error" ? "alert" : "status"}
              aria-live="polite"
            >
              {isChecking && (
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined animate-spin text-[18px] text-blue-300" aria-hidden="true">progress_activity</span>
                  <div>
                    <p className="text-sm font-medium">
                      {serverStatus === "ready" ? "로그인 상태를 확인하고 있어요" : "서버 연결을 확인하고 있어요"}
                    </p>
                    <p className="mt-0.5 text-xs text-white/60">잠시만 기다려 주세요.</p>
                  </div>
                </div>
              )}
              {serverStatus === "warming" && (
                <div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined animate-spin text-[18px] text-blue-300" aria-hidden="true">progress_activity</span>
                    <div>
                      <p className="text-sm font-medium">서버가 시작되고 있어요</p>
                      <p className="mt-0.5 text-xs text-white/60">첫 접속은 30~60초 정도 걸릴 수 있어요.</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                    <div className="animate-progress-indeterminate h-full rounded-full bg-blue-400" />
                  </div>
                </div>
              )}
              {serverStatus === "error" && (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-red-300">서버에 연결할 수 없어요</p>
                    <p className="mt-0.5 text-xs text-white/60">잠시 후 다시 시도해 주세요.</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 shrink-0 border-white/15 bg-transparent text-white hover:bg-white/8 hover:text-white"
                    onClick={retryConnection}
                  >
                    다시 연결
                  </Button>
                </div>
              )}
            </div>
          )}

          <p className="mt-6 text-center text-xs leading-5 text-white/60">
            로그인하면 서비스 이용약관과 개인정보처리방침에 동의하게 됩니다.
          </p>
        </div>

        <Link
          href="/"
          className="mx-auto mt-5 flex min-h-11 w-fit items-center gap-1.5 px-3 text-sm text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          랜딩으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
