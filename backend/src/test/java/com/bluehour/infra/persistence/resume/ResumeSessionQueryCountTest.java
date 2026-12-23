package com.bluehour.infra.persistence.resume;

import com.bluehour.api.resume.session.dto.ResumeSessionResponse;
import com.bluehour.domain.member.model.Member;
import com.bluehour.domain.resume.model.InterviewQuestion;
import com.bluehour.domain.resume.session.model.Feedback;
import com.bluehour.domain.resume.session.model.ResumeQuestion;
import com.bluehour.domain.resume.session.model.ResumeSession;
import com.bluehour.domain.resume.session.model.ResumeSessionStatus;
import com.bluehour.domain.resume.session.model.StoredFileRef;
import com.bluehour.domain.resume.session.port.RecentResumeSession;
import com.bluehour.domain.resume.session.port.ResumeSessionRepository;
import com.bluehour.infra.persistence.resume.session.SpringDataResumeSessionJpaRepository;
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

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.cache.type=none",
        "spring.jpa.defer-datasource-initialization=false",
        "spring.sql.init.mode=never",
        "spring.jpa.properties.hibernate.generate_statistics=true"
})
@Transactional
class ResumeSessionQueryCountTest {

    @Autowired EntityManagerFactory emf;
    @Autowired EntityManager em;
    @Autowired SpringDataResumeSessionJpaRepository sessionJpaRepo;
    @Autowired ResumeSessionRepository sessionRepository;

    private Member member;
    private Statistics statistics;

    @BeforeEach
    void setUp() {
        statistics = emf.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);

        member = new Member("resume-qc@example.com");
        em.persist(member);

        // 5 sessions × 3 questions each
        for (int s = 0; s < 5; s++) {
            ResumeSession session = new ResumeSession(member, "BE", "세션" + s, null);
            session.attachFiles(
                    new StoredFileRef("key" + s, "resume.pdf", "application/pdf", 1024L),
                    null
            );
            session.markExtracted("이력서 텍스트", null);

            List<ResumeQuestion> questions = new ArrayList<>();
            for (int q = 0; q < 3; q++) {
                questions.add(new ResumeQuestion(
                        q, "badge" + q, 80,
                        new InterviewQuestion("질문" + q, "의도", "키워드", "모범답안")
                ));
            }
            session.markQuestionsReady(questions);
            em.persist(session);
        }

        em.flush();
        em.clear();
    }

    @Test
    @DisplayName("findAllByMemberId — @EntityGraph로 N+1 방지 (5세션×3질문, 쿼리 ≤2)")
    void findAllByMemberId_EntityGraph_N1_방지() {
        // given
        statistics.clear();

        // when
        List<ResumeSession> sessions = sessionJpaRepo.findAllByMemberIdOrderByCreatedAtDesc(member.getId());

        // then: 결과 검증
        assertThat(sessions).hasSize(5);
        long totalQuestions = sessions.stream()
                .mapToLong(s -> s.getQuestions().size())
                .sum();
        assertThat(totalQuestions).isEqualTo(15);

        // N+1 방지: EntityGraph 없으면 1 + 5 = 6쿼리
        // EntityGraph로 ≤2 쿼리
        long queryCount = statistics.getPrepareStatementCount();
        assertThat(queryCount).isLessThanOrEqualTo(2);
    }

    @Test
    @DisplayName("findRecentByMemberId — 최근 3개의 필요한 값만 엔티티 없이 쿼리 1번으로 읽는다")
    void findRecentByMemberId_엔티티를_읽지_않음() {
        ResumeSession latest = new ResumeSession(member, "FE", "최신", null);
        latest.attachFiles(new StoredFileRef("latest", "resume.pdf", "application/pdf", 1024L), null);
        latest.markExtracted("이력서 텍스트", null);
        latest.markQuestionsReady(List.of(new ResumeQuestion(
                0, "badge", 80, new InterviewQuestion("질문", "의도", "키워드", "모범답안"))));
        latest.markCompleted();
        em.persist(latest);
        em.flush();
        em.clear();
        statistics.clear();

        List<RecentResumeSession> sessions = sessionRepository.findRecentByMemberId(member.getId(), 3);

        assertThat(sessions).hasSize(3);
        assertThat(sessions.get(0).positionType()).isEqualTo("FE");
        assertThat(sessions.get(0).status()).isEqualTo(ResumeSessionStatus.COMPLETED);
        assertThat(sessions.get(0).completedAt()).isNotNull();
        assertThat(sessions.get(0).questionCount()).isEqualTo(1);
        assertThat(sessions.get(1).positionType()).isEqualTo("BE");
        assertThat(sessions.get(1).questionCount()).isEqualTo(3);
        assertThat(statistics.getPrepareStatementCount()).isEqualTo(1);
        // PostgreSQL에서는 엔티티의 @Lob 글을 읽을 때 쿼리 수에 잡히지 않는 왕복이 생긴다.
        assertThat(statistics.getEntityLoadCount()).isZero();
    }

    @Test
    @DisplayName("세션 상세 조회 — 답변이 늘어도 쿼리 수가 늘지 않는다")
    void 세션_상세_조회는_답변_수와_무관한_쿼리_수() {
        Long oneAnswer = persistAnsweredSession(1);
        Long tenAnswers = persistAnsweredSession(10);

        long queriesForOne = countDetailQueries(oneAnswer, 1);
        long queriesForTen = countDetailQueries(tenAnswers, 10);

        // 세션 1 + 질문 1 + 답변 1 + 피드백 목록 5
        assertThat(queriesForOne).isEqualTo(8);
        assertThat(queriesForTen).isEqualTo(queriesForOne);
    }

    private Long persistAnsweredSession(int questionCount) {
        ResumeSession session = new ResumeSession(member, "BE", "답변 세션", null);
        session.attachFiles(new StoredFileRef("key", "resume.pdf", "application/pdf", 1024L), null);
        session.markExtracted("이력서 텍스트", null);
        List<ResumeQuestion> questions = new ArrayList<>();
        for (int q = 0; q < questionCount; q++) {
            ResumeQuestion question = new ResumeQuestion(
                    q, "badge", 80, new InterviewQuestion("질문" + q, "의도", "키워드", "모범답안"));
            question.addAttempt("답변" + q, new Feedback(
                    List.of("강점A" + q, "강점B" + q), List.of("개선" + q), "제안" + q, List.of("꼬리" + q),
                    List.of("전달 강점" + q), List.of("전달 개선" + q)));
            questions.add(question);
        }
        session.markQuestionsReady(questions);
        em.persist(session);
        em.flush();
        return session.getId();
    }

    private long countDetailQueries(Long sessionId, int expectedAnswers) {
        em.clear();
        statistics.clear();

        ResumeSessionResponse response = ResumeSessionResponse.from(
                sessionRepository.findById(sessionId).orElseThrow());

        assertThat(response.questions()).hasSize(expectedAnswers);
        for (int q = 0; q < expectedAnswers; q++) {
            // 묶어 읽어도 각 답변의 피드백이 섞이지 않고 순서를 지킨다.
            var attempt = response.questions().get(q).attempts().get(0);
            assertThat(attempt.strengths()).containsExactly("강점A" + q, "강점B" + q);
            assertThat(attempt.improvements()).containsExactly("개선" + q);
            assertThat(attempt.followups()).containsExactly("꼬리" + q);
            assertThat(attempt.deliveryStrengths()).containsExactly("전달 강점" + q);
            assertThat(attempt.deliveryImprovements()).containsExactly("전달 개선" + q);
        }
        return statistics.getPrepareStatementCount();
    }
}
