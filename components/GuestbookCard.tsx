import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { useAuth } from "@/context/AuthContext";

interface GuestbookCardProps {
  id: string;
  nickname: string;
  message: string;
  createdAt: string;
  userId?: string | null;
  onDeleteClick: (id: string) => void;
}

export default function GuestbookCard({
  id,
  nickname,
  message,
  createdAt,
  userId,
  onDeleteClick,
}: GuestbookCardProps) {
  const { user } = useAuth();
  const timeString = format(new Date(createdAt), "a h:mm", { locale: ko });

  const isAnonymous = !userId;
  const isOwner = user && user.id === userId;
  const canDelete = isAnonymous || isOwner;

  return (
    <div className="flex gap-2 mb-4 group px-4">
      {/* 기본 프로필 이미지 자리 */}
      <div className="w-10 h-10 rounded-[16px] bg-[#e0e0e0] flex-shrink-0 mt-1 overflow-hidden relative border border-black/5">
        {!isAnonymous ? (
          <div className="w-full h-full bg-kakao-yellow flex items-center justify-center text-lg select-none">
            🎓
          </div>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-white bg-gray-300">
            <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" fill="currentColor" />
          </svg>
        )}
      </div>

      <div className="flex flex-col max-w-[70%]">
        <div className="text-sm text-[#3C1E1E]/80 font-medium mb-1 pl-1 flex items-center gap-1.5">
          {nickname}
          {!isAnonymous && (
            <span className="text-[9px] font-bold text-kakao-brown bg-kakao-yellow px-1.5 py-0.5 rounded-md border border-kakao-brown/10 shadow-[0_1px_2px_rgba(0,0,0,0.05)] select-none">
              회원
            </span>
          )}
        </div>
        <div className="flex items-end gap-1.5">
          <div className="bg-kakao-bubble text-[#191919] px-3.5 py-2.5 rounded-2xl rounded-tl-sm shadow-sm text-[15px] leading-relaxed break-words relative">
            {message}
          </div>
          <div className="flex flex-col items-start justify-end pb-0.5 gap-1">
            {canDelete && (
              <button
                onClick={() => onDeleteClick(id)}
                className="text-[10px] text-red-500/0 group-hover:text-red-500/70 focus:text-red-500/70 transition-colors whitespace-nowrap cursor-pointer"
              >
                삭제
              </button>
            )}
            <span className="text-[11px] text-[#3C1E1E]/50 whitespace-nowrap">
              {timeString}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
