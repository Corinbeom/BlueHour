package com.bluehour.infra.persistence.resume.session;

import com.bluehour.domain.resume.session.model.ResumeSession;
import com.bluehour.domain.resume.session.port.RecentResumeSession;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SpringDataResumeSessionJpaRepository extends JpaRepository<ResumeSession, Long> {

    @EntityGraph(attributePaths = {"questions"})
    List<ResumeSession> findAllByMemberIdOrderByCreatedAtDesc(Long memberId);

    // 엔티티를 읽으면 @Lob 글마다 DB를 여러 번 더 오가므로 필요한 값만 조회한다.
    @Query("""
            SELECT new com.bluehour.domain.resume.session.port.RecentResumeSession(
                s.positionType, s.status, s.completedAt, SIZE(s.questions))
            FROM ResumeSession s
            WHERE s.member.id = :memberId
            ORDER BY s.createdAt DESC, s.id DESC
            """)
    List<RecentResumeSession> findRecentByMemberId(@Param("memberId") Long memberId, Limit limit);

    @Query("""
            SELECT q.badge,
                   COUNT(DISTINCT q.id),
                   COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN q.id END),
                   COUNT(a.id)
            FROM ResumeQuestion q
            JOIN q.session s
            LEFT JOIN q.attempts a
            WHERE s.member.id = :memberId
              AND s.status IN (
                  com.bluehour.domain.resume.session.model.ResumeSessionStatus.QUESTIONS_READY,
                  com.bluehour.domain.resume.session.model.ResumeSessionStatus.COMPLETED
              )
            GROUP BY q.badge
            """)
    List<Object[]> findInterviewStatsGroupedByBadge(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT q.badge, COUNT(s.strength)
            FROM resume_feedback_strengths s
            JOIN resume_answer_attempts a ON s.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY q.badge
            """, nativeQuery = true)
    List<Object[]> countStrengthsByBadge(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT q.badge, COUNT(i.improvement)
            FROM resume_feedback_improvements i
            JOIN resume_answer_attempts a ON i.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY q.badge
            """, nativeQuery = true)
    List<Object[]> countImprovementsByBadge(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT q.badge, s.strength, COUNT(*) as freq
            FROM resume_feedback_strengths s
            JOIN resume_answer_attempts a ON s.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY q.badge, s.strength
            ORDER BY q.badge, freq DESC
            """, nativeQuery = true)
    List<Object[]> findTopStrengthsByBadge(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT q.badge, i.improvement, COUNT(*) as freq
            FROM resume_feedback_improvements i
            JOIN resume_answer_attempts a ON i.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY q.badge, i.improvement
            ORDER BY q.badge, freq DESC
            """, nativeQuery = true)
    List<Object[]> findTopImprovementsByBadge(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT CAST(a.created_at AS DATE) as attempt_date, COUNT(*) as cnt
            FROM resume_answer_attempts a
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY CAST(a.created_at AS DATE)
            ORDER BY attempt_date
            """, nativeQuery = true)
    List<Object[]> findDailyAttemptCounts(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT CAST(a.created_at AS DATE) as attempt_date, COUNT(s.strength) as cnt
            FROM resume_feedback_strengths s
            JOIN resume_answer_attempts a ON s.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY CAST(a.created_at AS DATE)
            ORDER BY attempt_date
            """, nativeQuery = true)
    List<Object[]> findDailyStrengthCounts(@Param("memberId") Long memberId);

    @Query(value = """
            SELECT CAST(a.created_at AS DATE) as attempt_date, COUNT(i.improvement) as cnt
            FROM resume_feedback_improvements i
            JOIN resume_answer_attempts a ON i.attempt_id = a.id
            JOIN resume_questions q ON a.question_id = q.id
            JOIN resume_sessions rs ON q.session_id = rs.id
            WHERE rs.member_id = :memberId AND rs.status IN ('QUESTIONS_READY', 'COMPLETED')
            GROUP BY CAST(a.created_at AS DATE)
            ORDER BY attempt_date
            """, nativeQuery = true)
    List<Object[]> findDailyImprovementCounts(@Param("memberId") Long memberId);
}

