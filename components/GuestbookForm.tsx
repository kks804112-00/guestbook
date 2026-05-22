"use client";

import { useState } from "react";
import { SendHorizontal, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/utils/supabase/client";
import { useAuth } from "@/context/AuthContext";

interface GuestbookFormProps {
  onSuccess: () => void;
}

export default function GuestbookForm({ onSuccess }: GuestbookFormProps) {
  const { user, nickname: authNickname, loading } = useAuth();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isMember = !!user;
    const finalNickname = isMember ? authNickname : nickname.trim();
    const finalPassword = isMember ? null : password.trim();

    if (isMember) {
      if (!message.trim()) {
        toast.error("메시지를 입력해주세요.");
        return;
      }
    } else {
      if (!nickname.trim() || !password.trim() || !message.trim()) {
        toast.error("모든 항목을 입력해주세요.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("posts").insert([
        {
          nickname: finalNickname,
          password: finalPassword,
          message: message.trim(),
          user_id: isMember ? user.id : null,
        },
      ]);

      if (error) throw error;

      toast.success("방명록이 등록되었습니다!");
      setNickname("");
      setPassword("");
      setMessage("");
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error("등록에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = user 
    ? message.trim().length > 0 
    : nickname.trim().length > 0 && password.trim().length > 0 && message.trim().length > 0;

  if (loading) {
    return (
      <div className="bg-white border-t border-gray-200 px-4 py-6 flex items-center justify-center sticky bottom-0 z-10">
        <span className="text-xs text-gray-400">폼 로딩 중...</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border-t border-gray-200 px-4 py-3 flex flex-col gap-2 sticky bottom-0 z-10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
    >
      {user ? (
        <div className="flex items-center gap-1.5 px-1 py-0.5 text-xs text-kakao-brown/70 font-semibold bg-kakao-yellow/20 border border-kakao-yellow/30 rounded-lg w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
          <span>정회원 <strong className="text-kakao-brown">{authNickname}</strong> 님으로 작성 중</span>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="닉네임 (최대 10자)"
            maxLength={10}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-kakao-yellow transition-all"
          />
          <input
            type="password"
            placeholder="비밀번호"
            maxLength={20}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-kakao-yellow transition-all"
          />
        </div>
      )}
      <div className="flex gap-2 items-end relative">
        <textarea
          placeholder="따뜻한 방명록을 남겨주세요 (최대 200자)"
          maxLength={200}
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 bg-gray-100 rounded-2xl px-4 py-3 text-sm outline-none resize-none focus:ring-1 focus:ring-kakao-yellow transition-all scrollbar-hide pr-12"
        />
        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          className={`absolute right-2 bottom-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
            isFormValid ? "bg-kakao-yellow text-kakao-brown" : "bg-gray-300 text-gray-400"
          }`}
        >
          <SendHorizontal size={16} className={isFormValid ? "ml-0.5" : ""} />
        </button>
      </div>
    </form>
  );
}
