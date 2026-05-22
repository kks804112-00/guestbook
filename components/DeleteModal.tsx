"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { supabase } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  postId: string | null;
}

export default function DeleteModal({ isOpen, onClose, onSuccess, postId }: DeleteModalProps) {
  const [password, setPassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadingPost, setLoadingPost] = useState(true);
  const [postOwnerId, setPostOwnerId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && postId) {
      setLoadingPost(true);
      setPassword("");
      setPostOwnerId(null);

      const fetchPostDetails = async () => {
        try {
          const { data, error } = await supabase
            .from("posts")
            .select("user_id")
            .eq("id", postId)
            .single();

          if (error) throw error;
          if (data) {
            setPostOwnerId(data.user_id);
          }
        } catch (error) {
          console.error("Error fetching post details:", error);
        } finally {
          setLoadingPost(false);
        }
      };

      fetchPostDetails();
    }
  }, [isOpen, postId]);

  if (!isOpen || !postId) return null;

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();

    const isMemberPost = !!postOwnerId;

    if (!isMemberPost && !password.trim()) {
      toast.error("비밀번호를 입력해주세요.");
      return;
    }

    setIsDeleting(true);
    try {
      if (!isMemberPost) {
        // 비회원 글은 기존처럼 비밀번호를 대조
        const { data, error: fetchError } = await supabase
          .from("posts")
          .select("password")
          .eq("id", postId)
          .single();

        if (fetchError || !data) {
          throw new Error("게시물을 찾을 수 없습니다.");
        }

        if (data.password !== password) {
          toast.error("비밀번호가 일치하지 않습니다.");
          setIsDeleting(false);
          return;
        }
      }

      // 회원이거나 비밀번호가 일치하는 경우 삭제 진행
      const { error: deleteError } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId);

      if (deleteError) throw deleteError;

      toast.success("삭제되었습니다.");
      setPassword("");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "삭제에 실패했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isMemberPost = !!postOwnerId;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-2">방명록 삭제</h3>
        
        {loadingPost ? (
          <div className="py-8 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-kakao-brown/30" />
          </div>
        ) : (
          <form onSubmit={handleDelete} className="flex flex-col gap-4">
            {isMemberPost ? (
              <p className="text-sm text-gray-600 mb-2">정말 이 방명록을 삭제하시겠습니까?</p>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-1">작성 시 입력한 비밀번호를 입력해주세요.</p>
                <input
                  type="password"
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-kakao-yellow focus:border-transparent transition-all"
                  autoFocus
                />
              </>
            )}
            
            <div className="flex gap-2 justify-end mt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-kakao-brown bg-kakao-yellow rounded-xl hover:bg-[#FEE500]/90 transition-colors flex items-center gap-2 cursor-pointer"
              >
                {isDeleting ? "삭제 중..." : "삭제하기"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
