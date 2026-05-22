"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !nickname.trim() || !password.trim() || !confirmPassword.trim()) {
      toast.error("모든 항목을 입력해주세요.");
      return;
    }

    if (nickname.trim().length > 10) {
      toast.error("닉네임은 최대 10자까지 입력 가능합니다.");
      return;
    }

    if (password.length < 6) {
      toast.error("비밀번호는 최소 6자 이상이어야 합니다.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
        options: {
          data: {
            nickname: nickname.trim(),
          },
        },
      });

      if (error) throw error;

      // Supabase에서 이메일 인증(Confirm email)이 비활성화되어 있는 경우 바로 세션이 발급됩니다.
      if (data.session) {
        toast.success("회원가입 및 로그인이 완료되었습니다!");
        router.push("/");
        router.refresh();
      } else {
        // 이메일 인증이 켜져 있는 경우
        toast.success("회원가입 신청 완료! 이메일 인증 메일을 확인해 주세요.");
        router.push("/login");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "회원가입에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* 상단 바 */}
      <header className="p-4 flex items-center gap-2 border-b border-gray-100">
        <button 
          onClick={() => router.push("/login")}
          className="text-kakao-brown/80 p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="font-bold text-kakao-brown">로그인으로</span>
      </header>

      {/* 회원가입 콘텐츠 */}
      <main className="flex-1 flex flex-col justify-center px-8 py-8">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-kakao-brown">회원가입</h2>
          <p className="text-xs text-kakao-brown/60 mt-1">방명록에 정회원으로 등록하고 글을 남겨보세요.</p>
        </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-semibold text-kakao-brown/80 block mb-1 pl-1">이메일 주소</label>
            <input
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-kakao-brown/80 block mb-1 pl-1">닉네임 (최대 10자)</label>
            <input
              type="text"
              placeholder="길동이"
              maxLength={10}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-kakao-brown/80 block mb-1 pl-1">비밀번호 (최소 6자)</label>
            <input
              type="password"
              placeholder="비밀번호 입력"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-kakao-brown/80 block mb-1 pl-1">비밀번호 확인</label>
            <input
              type="password"
              placeholder="비밀번호 다시 입력"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-kakao-yellow text-kakao-brown font-bold py-3.5 rounded-xl hover:bg-[#FEE500]/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm text-sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "가입하기"
            )}
          </button>
        </form>

        <div className="mt-6 flex justify-center gap-4 text-xs text-kakao-brown/60">
          <span>이미 계정이 있으신가요?</span>
          <Link href="/login" className="font-bold text-kakao-brown hover:underline">
            로그인
          </Link>
        </div>
      </main>
    </div>
  );
}
