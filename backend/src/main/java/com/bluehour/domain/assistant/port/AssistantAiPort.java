package com.bluehour.domain.assistant.port;

import java.util.List;

public interface AssistantAiPort {
    void stream(AssistantContext context, String message, List<AssistantChatTurn> history, TokenSink sink);

    interface TokenSink {
        void token(String token);

        /** AI 서버로 요청을 보내기 직전에 호출한다. */
        default void requestStarted() {
        }

        /** AI 서버의 응답 헤더를 받은 직후 호출한다. */
        default void responseStarted(int statusCode) {
        }

        /**
         * AI 서버의 응답이 끝났을 때 호출한다. 끝난 이유를 받지 못했으면 finishReason은 null이다.
         * skipped는 답변 글이 없어 넘긴 메시지의 종류이며, 내용은 담지 않는다. 없으면 빈 글이다.
         */
        default void responseFinished(String finishReason, String skipped) {
        }
    }
}
