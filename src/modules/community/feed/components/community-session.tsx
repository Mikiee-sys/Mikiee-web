"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  COMMUNITY_AUTHORS,
  INITIAL_FOLLOWED_AUTHOR_IDS,
  SEED_POSTS,
  type CommunityPost,
  type CommunityPostMedia,
  type IdentityMode,
  type PostNature,
  type ReactionKey,
  type SkinContextTag,
  type TopicFilter,
  type CommunityTopic,
} from "../lib/community";

export interface NewPostInput {
  identityMode: IdentityMode;
  nickname: string;
  topic: CommunityTopic;
  nature: PostNature;
  title: string;
  bodyText: string;
  contextTags: SkinContextTag[];
  checkinSummary?: string;
  media?: CommunityPostMedia[];
}

interface CommunitySessionValue {
  posts: CommunityPost[];
  feedSource: "seed" | "cloudbase";
  cloudConfigured: boolean;
  topicFilter: TopicFilter;
  comfortOnly: boolean;
  followedAuthorIds: string[];
  followerCounts: Record<string, number>;
  authorFilter: string | null;
  setTopicFilter: (next: TopicFilter) => void;
  setComfortOnly: (next: boolean) => void;
  toggleFollow: (authorId: string) => void;
  selectAuthorFilter: (authorId: string | null) => void;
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
  const [followedAuthorIds, setFollowedAuthorIds] = useState<string[]>(() => [
    ...INITIAL_FOLLOWED_AUTHOR_IDS,
  ]);
  const [followerCounts, setFollowerCounts] = useState<Record<string, number>>(
    () =>
      Object.fromEntries(
        COMMUNITY_AUTHORS.map((author) => [author.id, author.initialFollowers]),
      ),
  );
  const [authorFilter, setAuthorFilter] = useState<string | null>(null);
  const [feedSource, setFeedSource] = useState<"seed" | "cloudbase">("seed");
  const [cloudConfigured, setCloudConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/community/posts", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          source?: "seed" | "cloudbase";
          cloudConfigured?: boolean;
          posts?: CommunityPost[];
        } | null;
        if (!active || !data?.ok) return;
        if (typeof data.cloudConfigured === "boolean") {
          setCloudConfigured(data.cloudConfigured);
        }
        if (
          data.source === "cloudbase" &&
          Array.isArray(data.posts) &&
          data.posts.length > 0
        ) {
          setFeedSource("cloudbase");
          setPosts(data.posts);
        }
      } catch {
        // CloudBase 不可达时静默回退预置故事，保障页面可用。
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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

  const toggleFollow = useCallback(
    (authorId: string) => {
      const valid = COMMUNITY_AUTHORS.some((author) => author.id === authorId);
      if (!valid) return;
      const already = followedAuthorIds.includes(authorId);
      setFollowedAuthorIds((current) =>
        already
          ? current.filter((id) => id !== authorId)
          : current.includes(authorId)
            ? current
            : [...current, authorId],
      );
      setFollowerCounts((counts) => ({
        ...counts,
        [authorId]: Math.max(0, (counts[authorId] ?? 0) + (already ? -1 : 1)),
      }));
      if (already && authorFilter === authorId) {
        setAuthorFilter(null);
      }
    },
    [followedAuthorIds, authorFilter],
  );

  const selectAuthorFilter = useCallback(
    (authorId: string | null) => {
      if (!authorId || authorFilter === authorId) {
        setAuthorFilter(null);
        return;
      }
      setAuthorFilter(authorId);
      setTopicFilterState("all");
      const hasProgressPost = posts.some(
        (post) => post.authorId === authorId && post.topic === "gentle_progress",
      );
      if (hasProgressPost) {
        setComfortOnlyState(false);
      }
    },
    [authorFilter, posts],
  );

  const toggleReaction = useCallback(
    (postId: string, key: ReactionKey) => {
      let delta: 1 | -1 = 1;
      setPosts((current) =>
        current.map((post) => {
          if (post.id !== postId) return post;
          const already = post.myReactions.includes(key);
          delta = already ? -1 : 1;
          const myReactions = already
            ? post.myReactions.filter((item) => item !== key)
            : [...post.myReactions, key];
          const reactions = {
            ...post.reactions,
            [key]: Math.max(0, post.reactions[key] + delta),
          };
          return { ...post, myReactions, reactions };
        }),
      );
      if (feedSource === "cloudbase") {
        void fetch("/api/community/reactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postId, reactionKey: key, delta }),
        }).catch(() => {});
      }
    },
    [feedSource],
  );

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
      media: input.media,
      timeLabel: "刚刚 · 仅本次访问可见",
      reactions: { empathy: 0, authentic: 0, pace: 0 },
      myReactions: [],
      replies: [],
    };

    setPosts((current) => [newPost, ...current]);
    setAuthorFilter(null);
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
      const timeLabel =
        feedSource === "cloudbase" ? "刚刚 · 待审可见" : "刚刚 · 仅本次访问可见";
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
                timeLabel,
              },
            ],
          };
        }),
      );
      if (feedSource === "cloudbase") {
        void fetch("/api/community/replies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            postId,
            author: cleanAuthor,
            body: trimmed,
          }),
        }).catch(() => {});
      }
    },
    [feedSource],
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
      feedSource,
      cloudConfigured,
      topicFilter,
      comfortOnly,
      followedAuthorIds,
      followerCounts,
      authorFilter,
      setTopicFilter,
      setComfortOnly,
      toggleFollow,
      selectAuthorFilter,
      toggleReaction,
      addPost,
      deleteMyPost,
      addReply,
      deleteMyReply,
    }),
    [
      posts,
      feedSource,
      cloudConfigured,
      topicFilter,
      comfortOnly,
      followedAuthorIds,
      followerCounts,
      authorFilter,
      setTopicFilter,
      setComfortOnly,
      toggleFollow,
      selectAuthorFilter,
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
