-- Supabase SQL Editor에서 아래 쿼리를 실행하여 테이블을 수정하고 RLS 정책을 설정하세요.

-- 1. posts 테이블에 user_id 컬럼 추가 (auth.users 참조)
ALTER TABLE posts ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. 기존 password 컬럼을 NULL 허용으로 변경 (회원 글은 비밀번호가 필요 없으므로)
ALTER TABLE posts ALTER COLUMN password DROP NOT NULL;

-- 3. 기존 RLS 정책 삭제 (중복 생성 방지)
DROP POLICY IF EXISTS "Allow anonymous select" ON posts;
DROP POLICY IF EXISTS "Allow anonymous insert" ON posts;
DROP POLICY IF EXISTS "Allow anonymous delete" ON posts;
DROP POLICY IF EXISTS "Allow select for all" ON posts;
DROP POLICY IF EXISTS "Allow insert for all" ON posts;
DROP POLICY IF EXISTS "Allow delete for anonymous and owner" ON posts;

-- RLS (Row Level Security) 설정 활성화
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 4. 새로운 RLS 정책 추가
-- 조회는 로그인 여부와 무관하게 누구나 가능
CREATE POLICY "Allow select for all" ON posts
  FOR SELECT USING (true);

-- 등록:
-- - 비로그인(익명)인 경우: password가 필수이고 user_id는 null이어야 함.
-- - 로그인(회원)인 경우: user_id가 본인의 auth.uid()여야 함.
CREATE POLICY "Allow insert for all" ON posts
  FOR INSERT WITH CHECK (
    (auth.uid() IS NULL AND password IS NOT NULL AND user_id IS NULL) OR
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
  );

-- 삭제:
-- - 비로그인(익명) 글: 누구나 삭제 요청할 수 있게 허용 (클라이언트에서 비밀번호 매칭 성공 시 삭제 쿼리 실행)
-- - 로그인(회원) 글: 오직 작성자 본인(user_id = auth.uid())만 삭제 가능 (보안 유지)
CREATE POLICY "Allow delete for anonymous and owner" ON posts
  FOR DELETE USING (
    (user_id IS NULL) OR
    (user_id = auth.uid())
  );
