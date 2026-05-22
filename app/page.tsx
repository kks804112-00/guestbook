"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "@/utils/supabase/client";
import Header from "@/components/Header";
import GuestbookCard from "@/components/GuestbookCard";
import GuestbookForm from "@/components/GuestbookForm";
import DeleteModal from "@/components/DeleteModal";
import { Loader2 } from "lucide-react";

interface Post {
  id: string;
  nickname: string;
  message: string;
  created_at: string;
  user_id?: string | null;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("id, nickname, message, created_at, user_id")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();

    // 실시간 구독 설정
    const channel = supabase
      .channel("schema-db-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          console.log("Realtime payload:", payload);
          fetchPosts(); // 변경 사항이 생기면 목록 새로고침
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteClick = (id: string) => {
    setSelectedPostId(id);
    setDeleteModalOpen(true);
  };

  const scrollToTop = () => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <Header />
      
      <main 
        ref={listRef}
        className="flex-1 overflow-y-auto pb-4 pt-6 flex flex-col-reverse scrollbar-hide"
      >
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-kakao-brown/30" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4 text-kakao-brown/50 pb-20">
            <div className="w-16 h-16 bg-white/50 rounded-full flex items-center justify-center mb-4 text-2xl">
              💭
            </div>
            <p>아직 작성된 방명록이 없습니다.</p>
            <p className="text-sm mt-1">첫 번째 방명록을 남겨보세요!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 w-full mt-auto">
            {/* 최신 글이 아래로 오게 하려면 ascending true, 카카오톡은 아래가 최신.
                하지만 PRD에는 최신순(LIFO) 정렬이라고 되어 있으므로, 
                flex-col-reverse를 사용해 위쪽에 최신 글이 렌더링되게 하거나 (카카오톡 역순),
                그냥 위에서 아래로 최신 글이 보이게 할 수 있음.
                카카오톡 감성을 위해 flex-col-reverse로 스크롤을 유지하면서 
                map 순서는 최신글이 먼저 오도록 유지함. (위가 최신글)
            */}
            {posts.map((post) => (
              <GuestbookCard
                key={post.id}
                id={post.id}
                nickname={post.nickname}
                message={post.message}
                createdAt={post.created_at}
                userId={post.user_id}
                onDeleteClick={handleDeleteClick}
              />
            ))}
          </div>
        )}
      </main>

      <GuestbookForm 
        onSuccess={() => {
          fetchPosts();
          scrollToTop();
        }} 
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onSuccess={fetchPosts}
        postId={selectedPostId}
      />
    </>
  );
}
