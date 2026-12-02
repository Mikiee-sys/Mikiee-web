"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  SEED_POSTS,
  type CommunityPost,
  type IdentityMode,
  type PostNature,
  type ReactionKey,
  type SkinContextTag,
  type TopicFilter,
  type CommunityTopic,
} from "@/content/community";

export interface NewPostInput {
  identityMode: IdentityMode;
  nickname: string;
  topic: CommunityTopic;
  nature: PostNature;
  title: string;
  bodyText: string;
  contextTags: SkinContextTag[];
  checkinSummary?: string;
}

interface CommunitySessionValue {
  posts: CommunityPost[];
  topicFilter: TopicFilter;
  comfortOnly: boolean;
  setTopicFilter: (next: TopicFilter) => void;
  setComfortOnly: (next: boolean) => void;
  toggleReaction: (postId: string, key: ReactionKey) => void;
  addPost: (input: NewPostInput) => string;
  deleteMyPost: (postId: string) => void;
  addReply: (postId: string, author: string, body: string) => void;
  deleteMyReply: (postId: string, replyId: string) => void;
}

const CommunitySessionContext = createContext<CommunitySessionValue | null>(
  null,
);

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CommunitySessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [posts, setPosts] = useState<CommunityPost[]>(() =>
    SEED_POSTS.map((post) => ({
      ...post,
      reactions: { ...post.reactions },
      myReactions: [...post.myReactions],
      replies: post.replies.map((reply) => ({ ...reply })),
    })),
  );
  const [topicFilter, setTopicFilterState] = useState<TopicFilter>("all");
  const [comfortOnly, setComfortOnlyState] = useState(false);

  const setTopicFilter = useCallback((next: TopicFilter) => {
    setTopicFilterState(next);
    if (next === "gentle_progress") {
      setComfortOnlyState(false);
    }
  }, []);

  const setComfortOnly = useCallback((next: boolean) => {
    setComfortOnlyState(next);
    if (next) {
      setTopicFilterState((prev) => (prev === "gentle_progress" ? "all" : prev));
    }
  }, []);

  const toggleReaction = useCallback((postId: string, key: ReactionKey) => {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;
        const already = post.myReactions.includes(key);
        const myReactions = already
          ? post.myReactions.filter((item) => item !== key)
          : [...post.myReactions, key];
        const reactions = {
          ...post.reactions,
          [key]: Math.max(0, post.reactions[key] + (already ? -1 : 1)),
        };
        return { ...post, myReactions, reactions };
      }),
    );
  }, []);

  const addPost = useCallback((input: NewPostInput): string => {
    const id = makeId("my-post");
    const trimmedNick = input.nickname.trim();
    const author =
      input.identityMode === "nickname" && trimmedNick
        ? trimmedNick
        : "匿名同行者（我）";
    const paragraphs = input.bodyText
      .split(/\n{2,}|\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const newPost: CommunityPost = {
      id,
      author,
      identityMode: input.identityMode,
      isMine: true,
      topic: input.topic,
      nature: input.nature,
      title: input.title.trim(),
      body: paragraphs.length > 0 ? paragraphs : [input.bodyText.trim()],
      contextTags: input.contextTags,
      checkinSummary: input.checkinSummary?.trim() || undefined,
      timeLabel: "刚刚 · 仅本次访问可见",
      reactions: { empathy: 0, authentic: 0, pace: 0 },
      myReactions: [],
      replies: [],
    };

    setPosts((current) => [newPost, ...current]);
    return id;
  }, []);

  const deleteMyPost = useCallback((postId: string) => {
    setPosts((current) =>
      current.filter((post) => !(post.id === postId && post.isMine)),
    );
  }, []);

  const addReply = useCallback(
    (postId: string, author: string, body: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      const cleanAuthor = author.trim() || "匿名同行者（我）";
      setPosts((current) =>
        current.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            replies: [
              ...post.replies,
              {
                id: makeId("my-reply"),
                author: cleanAuthor,
                isMine: true,
                body: trimmed,
                timeLabel: "刚刚 · 仅本次访问可见",
              },
            ],
          };
        }),
      );
    },
    [],
  );

  const deleteMyReply = useCallback((postId: string, replyId: string) => {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          replies: post.replies.filter(
            (reply) => !(reply.id === replyId && reply.isMine),
          ),
        };
      }),
    );
  }, []);

  const value = useMemo(
    () => ({
      posts,
      topicFilter,
      comfortOnly,
      setTopicFilter,
      setComfortOnly,
      toggleReaction,
      addPost,
      deleteMyPost,
      addReply,
      deleteMyReply,
    }),
    [
      posts,
      topicFilter,
      comfortOnly,
      setTopicFilter,
      setComfortOnly,
      toggleReaction,
      addPost,
      deleteMyPost,
      addReply,
      deleteMyReply,
    ],
  );

  return (
    <CommunitySessionContext.Provider value={value}>
      {children}
    </CommunitySessionContext.Provider>
  );
}

export function useCommunitySession() {
  const value = useContext(CommunitySessionContext);
  if (!value) {
    throw new Error(
      "useCommunitySession must render inside CommunitySessionProvider",
    );
  }
  return value;
}
