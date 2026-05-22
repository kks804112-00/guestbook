"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, MessageCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;

      toast.success("로그인에 성공했습니다!");
      router.push("/");
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "로그인에 실패했습니다. 비밀번호를 확인해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* 상단 바 */}
      <header className="p-4 flex items-center gap-2 border-b border-gray-100">
        <button 
          onClick={() => router.push("/")}
          className="text-kakao-brown/80 p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="font-bold text-kakao-brown">돌아가기</span>
      </header>

      {/* 로그인 콘텐츠 */}
      <main className="flex-1 flex flex-col justify-center px-8 pb-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-kakao-yellow rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm animate-bounce duration-1000">
            <span className="text-3xl">🎓</span>
          </div>
          <h2 className="text-xl font-bold text-kakao-brown">학과 방명록 로그인</h2>
          <p className="text-xs text-kakao-brown/60 mt-1">간편하게 로그인하여 회원으로 대화를 나누어보세요.</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <div>
            <input
              type="email"
              placeholder="이메일 주소"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              "로그인"
            )}
          </button>
        </form>

        <div className="mt-6 flex justify-center gap-4 text-xs text-kakao-brown/60">
          <span>계정이 없으신가요?</span>
          <Link href="/signup" className="font-bold text-kakao-brown hover:underline">
            회원가입
          </Link>
        </div>
      </main>
    </div>
  );
}
