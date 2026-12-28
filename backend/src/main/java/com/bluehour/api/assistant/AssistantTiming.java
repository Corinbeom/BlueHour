package com.bluehour.api.assistant;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;
import java.util.stream.Collectors;

/**
 * AI 비서 요청 한 건의 구간별 시간. 질문·답변·개인 기록은 담지 않는다.
 * A 기록 읽기(괄호 안은 조회별 시간), B 작업 시작 대기, C Gemini 응답 헤더까지, D 헤더부터 첫 글자까지.
 * finish는 Gemini가 알려 준 답이 끝난 이유다.
 */
final class AssistantTiming {

    private final long startedAt = System.nanoTime();
    private final AtomicReference<String> result = new AtomicReference<>();
    private final Map<String, Long> queryNanos = new LinkedHashMap<>();
    private Long contextReadyAt;
    private Long taskSubmittedAt;
    private Long taskStartedAt;
    private Long requestStartedAt;
    private Long responseStartedAt;
    private Long firstTokenAt;
    private Integer status;
    private String finishReason;

    <T> T query(String name, Supplier<T> query) {
        long from = System.nanoTime();
        try {
            return query.get();
        } finally {
            queryNanos.put(name, System.nanoTime() - from);
        }
    }

    void contextReady() {
        contextReadyAt = System.nanoTime();
    }

    void taskSubmitted() {
        taskSubmittedAt = System.nanoTime();
    }

    void taskStarted() {
        taskStartedAt = System.nanoTime();
    }

    void requestStarted() {
        requestStartedAt = System.nanoTime();
    }

    void responseStarted(int statusCode) {
        responseStartedAt = System.nanoTime();
        status = statusCode;
    }

    void responseFinished(String reason) {
        finishReason = reason;
    }

    void tokenReceived() {
        if (firstTokenAt == null) firstTokenAt = System.nanoTime();
    }

    /** 먼저 정해진 결과를 유지한다. 완료 뒤 호출되는 연결 종료 콜백이 결과를 덮어쓰지 않게 한다. */
    void finish(String value) {
        result.compareAndSet(null, value);
    }

    String summary() {
        return "A=%s(%s) B=%s C=%s D=%s status=%s finish=%s result=%s".formatted(
                millis(startedAt, contextReadyAt),
                querySummary(),
                millis(taskSubmittedAt, taskStartedAt),
                millis(requestStartedAt, responseStartedAt),
                millis(responseStartedAt, firstTokenAt),
                status == null ? "-" : status,
                finishReason == null ? "-" : finishReason,
                result.get() == null ? "unknown" : result.get()
        );
    }

    private String querySummary() {
        return queryNanos.entrySet().stream()
                .map(entry -> entry.getKey() + "=" + entry.getValue() / 1_000_000 + "ms")
                .collect(Collectors.joining(" "));
    }

    private static String millis(Long from, Long to) {
        if (from == null || to == null) return "-";
        return (to - from) / 1_000_000 + "ms";
    }
}
