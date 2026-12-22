# Blue Hour

**이력서는 냈는데, 면접에서 뭘 물어볼까?** 내 이력서로 면접 질문을 만들고 답변에 피드백을 주는 취업 준비 서비스.

👉 **https://bluehour.my**

<p>
  <img src="docs/images/resume-analyzer.png" alt="AI 면접 답변 피드백 화면" width="260">
  <img src="docs/images/jd-match.png" alt="공고 매칭 분석 화면" width="260">
</p>

<sub>예시 이력서와 예시 공고로 실제 서비스에서 찍은 화면입니다.</sub>

## 할 수 있는 것

- **AI 면접 준비**: 이력서·포트폴리오(PDF/텍스트)를 올리고 직군을 고르면 면접 질문을 만들어요. 답변하면 강점, 보완점, 모범 답안, 꼬리 질문을 받고, 세션이 끝나면 종합 리포트가 나와요.
- **스피치 면접**: 질문을 음성으로 듣고 말로 답하는 연습이에요(TTS/STT).
- **공고 매칭 분석**: 이력서와 채용 공고를 비교해 맞는 점과 부족한 점을 보여줘요.
- **컬처핏 면접**: 회사 문화에 맞춘 질문과 피드백을 받아요.
- **CS 퀴즈**: OS·DB·네트워크·Java·Spring 등 9개 주제를 객관식과 주관식으로 풀어요. 주관식은 AI가 채점하고, 주제별 정답률을 볼 수 있어요.
- **지원 현황**: 지원한 회사를 지원 완료 → 전형 진행 → 면접 → 결과 단계로 관리하고 메모를 남겨요.
- **취업 준비 AI 비서**: 지원 현황과 퀴즈 결과를 보고 지금 막힌 단계를 짚어 줘요.

Google 또는 카카오 계정으로 로그인해요.

## 구조

```mermaid
flowchart LR
  web["웹<br/>Next.js · Vercel"] -->|HTTPS| api["API 서버<br/>Spring Boot · Render"]
  api --> pg[("PostgreSQL<br/>Supabase")]
  api --> redis[("Redis")]
  api --> llm["Gemini · Groq"]
  api --> oauth["Google · 카카오<br/>로그인"]
```

| 경로 | 역할 | 기술 |
| --- | --- | --- |
| [`frontend/`](frontend) | 웹 화면. 기능별 모듈(`src/features/`) | Next.js 16, React 19, TypeScript, Tailwind CSS 4, TanStack Query 5 |
| [`backend/`](backend) | API: 인증, 면접·퀴즈·지원 현황, AI 연동 | Spring Boot 3.2, Java 17, Spring Data JPA, Spring Security, Flyway |

백엔드는 `api → domain → infra` 방향으로만 의존해요. 도메인은 포트 인터페이스로 외부 시스템(DB, AI, 파일 저장)과 통신하고, 구현은 `infra/`에 있어요. AI 공급자는 기능별로 골라요(질문·리포트는 Gemini, 음성 인식은 Groq Whisper).

답변 피드백은 답변을 저장한 트랜잭션이 커밋된 뒤 비동기로 만들어요. 화면은 결과가 나올 때까지 상태를 조회하고, 오래 걸리는 건은 서버가 실패로 정리해요.

## 로컬 실행

필요한 것: Java 17+, Node.js 24+.

`backend/.env.properties`에 키를 넣어요.

```properties
GEMINI_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
KAKAO_CLIENT_ID=
KAKAO_CLIENT_SECRET=
JWT_SECRET=          # UTF-8 기준 32바이트 이상
```

`prod` 프로필에서는 `JWT_SECRET`이 없거나 짧으면 서버가 시작되지 않아요. 로컬은 H2로 떠요.

```bash
cd backend && ./gradlew bootRun     # http://localhost:8080, Swagger: /swagger-ui.html
```

```bash
cd frontend && npm install && npm run dev     # http://localhost:3000
```

루트에서 `npm run dev`를 실행해도 프론트엔드가 떠요.

## 테스트

| 대상 | 명령 |
| --- | --- |
| 백엔드 | `cd backend && ./gradlew build` |
| 프론트엔드 | `cd frontend && npm run lint && npm run test:run && npm run build` |

`main`·`develop`으로 가는 PR마다 GitHub Actions가 위 검사를 돌려요. 브랜치 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있어요.

## 문서

| 문서 | 내용 |
| --- | --- |
| [PRD.md](PRD.md) | 제품 요구사항 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 브랜치·PR·릴리스 규칙 |
| [AI_RULES.md](AI_RULES.md) | AI 코딩 도구 작업 규칙 |
