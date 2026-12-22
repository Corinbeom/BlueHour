package com.bluehour.domain.resume.session.port;

import com.bluehour.domain.resume.session.model.ResumeSessionStatus;

import java.time.LocalDateTime;

/** 이력서 전문 같은 긴 글 없이 읽는 최근 면접 요약. */
public record RecentResumeSession(
        String positionType,
        ResumeSessionStatus status,
        LocalDateTime completedAt,
        int questionCount
) {
}
