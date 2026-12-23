-- @Lob String이 만든 oid(큰 객체) 컬럼을 text로 바꾼다.
-- 큰 객체는 글 하나를 읽을 때마다 DB를 여러 번 오가서 조회가 느리다.
--
-- 한 트랜잭션으로 실행되므로 하나라도 실패하면 전부 되돌아간다.
-- 이미 text인 컬럼과 없는 테이블은 건너뛴다.
-- 원래의 큰 객체는 지우지 않는다. 전환을 확인한 뒤 vacuumlo로 따로 정리한다.
DO $$
DECLARE
    target RECORD;
BEGIN
    FOR target IN
        SELECT c.table_name, c.column_name
        FROM information_schema.columns c
        JOIN (VALUES
            ('members', 'coaching_report_json'),
            ('resume_sessions', 'resume_text'),
            ('resume_sessions', 'portfolio_text'),
            ('resume_sessions', 'report_json'),
            ('resume_answer_attempts', 'answer_text'),
            ('resume_answer_attempts', 'suggested_answer'),
            ('interview_mail_logs', 'questions_json'),
            ('cs_quiz_questions', 'prompt'),
            ('cs_quiz_questions', 'reference_answer'),
            ('cs_quiz_attempts', 'answer_text'),
            ('cs_quiz_attempts', 'suggested_answer'),
            ('recruitment_entry_notes', 'content')
        ) AS t(table_name, column_name)
          ON t.table_name = c.table_name AND t.column_name = c.column_name
        WHERE c.table_schema = current_schema()
          AND c.data_type = 'oid'
    LOOP
        EXECUTE format(
            'ALTER TABLE %I ALTER COLUMN %I TYPE text USING convert_from(lo_get(%I), ''UTF8'')',
            target.table_name, target.column_name, target.column_name
        );
    END LOOP;
END $$;
