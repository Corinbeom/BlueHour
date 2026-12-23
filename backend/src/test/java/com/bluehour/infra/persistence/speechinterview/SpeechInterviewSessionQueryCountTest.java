package com.bluehour.infra.persistence.speechinterview;

import com.bluehour.api.speechinterview.dto.SpeechInterviewResponse;
import com.bluehour.domain.member.model.Member;
import com.bluehour.domain.speechinterview.model.SpeechAnswerFeedback;
import com.bluehour.domain.speechinterview.model.SpeechInterviewAnswer;
import com.bluehour.domain.speechinterview.model.SpeechInterviewQuestion;
import com.bluehour.domain.speechinterview.model.SpeechInterviewSession;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.cache.type=none",
        "spring.jpa.defer-datasource-initialization=false",
        "spring.sql.init.mode=never",
        "spring.jpa.properties.hibernate.generate_statistics=true"
})
@Transactional
class SpeechInterviewSessionQueryCountTest {

    @Autowired EntityManagerFactory emf;
    @Autowired EntityManager em;
    @Autowired SpringDataSpeechInterviewSessionRepository repository;

    private Member member;
    private Statistics statistics;

    @BeforeEach
    void setUp() {
        statistics = emf.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);
        member = new Member("speech-qc@example.com");
        em.persist(member);
    }

    @Test
    @DisplayName("세션 상세 조회 — 답변이 늘어도 쿼리 수가 늘지 않는다")
    void 세션_상세_조회는_답변_수와_무관한_쿼리_수() {
        Long oneAnswer = persistAnsweredSession(1);
        Long tenAnswers = persistAnsweredSession(10);

        long queriesForOne = countDetailQueries(oneAnswer, 1);
        long queriesForTen = countDetailQueries(tenAnswers, 10);

        // 세션·질문·답변 1 + 피드백 목록 5
        assertThat(queriesForOne).isEqualTo(6);
        assertThat(queriesForTen).isEqualTo(queriesForOne);
    }

    private Long persistAnsweredSession(int questionCount) {
        SpeechInterviewSession session = new SpeechInterviewSession(member, "음성 면접", "BE", null);
        for (int q = 0; q < questionCount; q++) {
            SpeechInterviewQuestion question = new SpeechInterviewQuestion(
                    q, "badge", "질문" + q, "의도", "키워드", "모범답안");
            SpeechInterviewAnswer answer = new SpeechInterviewAnswer("답변" + q);
            answer.completeFeedback(new SpeechAnswerFeedback(
                    List.of("강점A" + q, "강점B" + q), List.of("개선" + q), "제안" + q, List.of("꼬리" + q),
                    List.of("전달 강점" + q), List.of("전달 개선" + q)));
            question.attachAnswer(answer);
            session.addQuestion(question);
        }
        em.persist(session);
        em.flush();
        return session.getId();
    }

    private long countDetailQueries(Long sessionId, int expectedAnswers) {
        em.clear();
        statistics.clear();

        SpeechInterviewResponse response = SpeechInterviewResponse.from(
                repository.findWithQuestionsById(sessionId).orElseThrow());

        assertThat(response.questions()).hasSize(expectedAnswers);
        // 묶어 읽어도 각 답변의 피드백이 섞이지 않고 순서를 지킨다.
        assertThat(response.questions()).allSatisfy(question -> {
            int q = question.orderIndex();
            var feedback = question.answer().feedback();
            assertThat(feedback.strengths()).containsExactly("강점A" + q, "강점B" + q);
            assertThat(feedback.improvements()).containsExactly("개선" + q);
            assertThat(feedback.followups()).containsExactly("꼬리" + q);
            assertThat(feedback.deliveryStrengths()).containsExactly("전달 강점" + q);
            assertThat(feedback.deliveryImprovements()).containsExactly("전달 개선" + q);
        });
        return statistics.getPrepareStatementCount();
    }
}
