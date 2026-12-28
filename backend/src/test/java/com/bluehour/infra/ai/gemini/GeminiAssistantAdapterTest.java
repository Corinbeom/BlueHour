package com.bluehour.infra.ai.gemini;

import com.bluehour.domain.assistant.AssistantStreamException;
import com.bluehour.domain.assistant.port.AssistantAiPort;
import com.bluehour.domain.assistant.port.AssistantChatTurn;
import com.bluehour.domain.assistant.port.AssistantContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GeminiAssistantAdapterTest {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private HttpServer server;

    @AfterEach
    void tearDown() {
        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    @DisplayName("Gemini SSE 응답을 토큰으로 스트리밍한다")
    void stream_parsesSseTokens() throws Exception {
        AtomicReference<String> requestBody = new AtomicReference<>();
        startServer(exchange -> {
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] response = """
                    data: {"candidates":[{"content":{"parts":[{"text":"안"}]}}]}

                    data: {"candidates":[{"content":{"parts":[{"text":"녕"}]},"finishReason":"STOP"}]}

                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "text/event-stream");
            exchange.sendResponseHeaders(200, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        GeminiAssistantAdapter adapter = adapter();
        List<String> tokens = new ArrayList<>();

        adapter.stream(
                context(),
                "이번 주 계획 알려줘",
                List.of(new AssistantChatTurn(AssistantChatTurn.Role.ASSISTANT, "첫 진단")),
                tokens::add
        );

        assertThat(tokens).containsExactly("안", "녕");
        JsonNode body = objectMapper.readTree(requestBody.get());
        assertThat(body.at("/contents/0/role").asText()).isEqualTo("user");
        assertThat(body.at("/contents/1/role").asText()).isEqualTo("model");
        assertThat(body.at("/contents/2/role").asText()).isEqualTo("user");
        assertThat(body.at("/systemInstruction/parts/0/text").asText()).contains("[데이터]");
        assertThat(body.at("/generationConfig/temperature").isMissingNode()).isTrue();
    }

    @Test
    @DisplayName("Gemini 429 응답은 rate_limit 스트림 오류로 매핑한다")
    void stream_rateLimit() throws Exception {
        startServer(exchange -> {
            byte[] response = "{\"error\":{\"message\":\"quota\"}}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(429, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        GeminiAssistantAdapter adapter = adapter();

        assertThatThrownBy(() -> adapter.stream(context(), "질문", List.of(), token -> {}))
                .isInstanceOf(AssistantStreamException.class)
                .extracting(ex -> ((AssistantStreamException) ex).getCode())
                .isEqualTo("rate_limit");
    }

    @Test
    @DisplayName("요청 시작, 응답 헤더, 첫 토큰을 순서대로 알린다")
    void stream_notifiesTimingPoints() throws Exception {
        startServer(exchange -> {
            byte[] response = "data: {\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"안\"}]},\"finishReason\":\"STOP\"}]}\n\n"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        List<String> events = new ArrayList<>();

        adapter().stream(context(), "질문", List.of(), new AssistantAiPort.TokenSink() {
            @Override
            public void token(String token) {
                events.add("token");
            }

            @Override
            public void requestStarted() {
                events.add("request");
            }

            @Override
            public void responseStarted(int statusCode) {
                events.add("response " + statusCode);
            }

            @Override
            public void responseFinished(String finishReason, String skipped) {
                events.add("finish " + finishReason + skipped);
            }
        });

        assertThat(events).containsExactly("request", "response 200", "token", "finish STOP");
    }

    @Test
    @DisplayName("길이 제한으로 끝나면 받은 토큰은 전달하고 incomplete로 알린다")
    void stream_maxTokens() throws Exception {
        assertIncomplete("data: {\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"데이터를\"}]},\"finishReason\":\"MAX_TOKENS\"}]}\n\n", "MAX_TOKENS", "");
    }

    @Test
    @DisplayName("끝난 이유 없이 응답이 끝나도 incomplete로 알린다")
    void stream_withoutFinishReason() throws Exception {
        assertIncomplete("data: {\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"데이터를\"}]}}]}\n\n", null, "");
    }

    @Test
    @DisplayName("답변 글이 없는 메시지는 내용 없이 종류와 코드만 알린다")
    void stream_reportsSkippedKinds() throws Exception {
        assertIncomplete("""
                data: {"candidates":[{"content":{"parts":[{"text":"데이터를"}]}}]}

                data: {"usageMetadata":{"promptTokenCount":1}}

                data: {"error":{"code":503,"message":"비밀오류","status":"UNAVAILABLE"}}

                data: {"promptFeedback":{"blockReason":"OTHER"}}

                : keep-alive

                """, null, "no-text+error:503:UNAVAILABLE+block:OTHER+non-data");
    }

    private void assertIncomplete(String sse, String expectedReason, String expectedSkipped) throws Exception {
        startServer(exchange -> {
            byte[] response = sse.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        List<String> tokens = new ArrayList<>();
        List<String> finishReasons = new ArrayList<>();
        List<String> skippedKinds = new ArrayList<>();

        assertThatThrownBy(() -> adapter().stream(context(), "질문", List.of(), new AssistantAiPort.TokenSink() {
            @Override
            public void token(String token) {
                tokens.add(token);
            }

            @Override
            public void responseFinished(String finishReason, String skipped) {
                finishReasons.add(finishReason);
                skippedKinds.add(skipped);
            }
        }))
                .isInstanceOf(AssistantStreamException.class)
                .extracting(ex -> ((AssistantStreamException) ex).getCode())
                .isEqualTo("incomplete");

        assertThat(tokens).containsExactly("데이터를");
        assertThat(finishReasons).containsExactly(expectedReason);
        assertThat(skippedKinds).containsExactly(expectedSkipped);
    }

    private void startServer(ExchangeHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", handler::handle);
        server.start();
    }

    private GeminiAssistantAdapter adapter() {
        return new GeminiAssistantAdapter(
                objectMapper,
                "test-key",
                "gemini-test",
                "http://127.0.0.1:" + server.getAddress().getPort(),
                5,
                8192
        );
    }

    private static AssistantContext context() {
        return new AssistantContext(
                "홍길동",
                List.of("백엔드 개발자"),
                new AssistantContext.RecruitmentSnapshot(0, Map.of(), List.of()),
                new AssistantContext.ResumeSnapshot(0, -1),
                new AssistantContext.InterviewSnapshot(0, 0, 0.0),
                List.of(),
                new AssistantContext.QuizSnapshot(0, List.of())
        );
    }

    @FunctionalInterface
    private interface ExchangeHandler {
        void handle(HttpExchange exchange) throws IOException;
    }
}
