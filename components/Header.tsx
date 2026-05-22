"use client";

import { LogIn, LogOut, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function Header() {
  const { user, nickname, loading, signOut } = useAuth();

  return (
    <header className="bg-kakao-bg/90 backdrop-blur-sm sticky top-0 z-10 p-4 flex items-center justify-between border-b border-black/5">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-kakao-brown tracking-tight">학과 방명록 🎓</h1>
      </div>
      <div className="flex items-center gap-4 text-kakao-brown/80">
        <Search size={20} />
        
        {!loading && (
          user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold bg-white/60 text-kakao-brown px-2.5 py-1 rounded-full border border-black/5 flex items-center gap-1.5 shadow-sm max-w-[120px] truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0"></span>
                {nickname || "정회원"}
              </span>
              <button
                onClick={signOut}
                title="로그아웃"
                className="hover:text-red-600 transition-colors p-1 hover:bg-black/5 rounded-full"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              title="로그인"
              className="flex items-center gap-1 text-xs font-bold bg-kakao-yellow hover:bg-[#FEE500]/95 px-3 py-1.5 rounded-full shadow-sm text-kakao-brown transition-all hover:scale-105 active:scale-95"
            >
              <LogIn size={14} />
              로그인
            </Link>
          )
        )}
      </div>
    </header>
  );
}
