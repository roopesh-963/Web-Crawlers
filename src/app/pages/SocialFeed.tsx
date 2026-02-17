import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import PostCard from "../components/PostCard";
import FollowButton from "../components/FollowButton";
import { FileUp, Image, Smile, Video, X } from "lucide-react";
import { mockUsers, type Comment, type Post, type User } from "../data/mockData";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE_URL, apiRequest } from "../lib/api";
import { addActivity } from "../data/activityStore";

type ApiSocialAuthor = {
  id: string;
  name: string;
  avatar?: string;
  college?: string;
  department?: string;
  role?: "student" | "teacher" | "admin";
  followers?: number;
  following?: number;
};

type ApiSocialReply = {
  id: string;
  author: ApiSocialAuthor;
  content: string;
  createdAtMs: number;
  likes: number;
};

type ApiSocialComment = {
  id: string;
  author: ApiSocialAuthor;
  content: string;
  createdAtMs: number;
  likes: number;
  replies?: ApiSocialReply[];
};

type ApiSocialPost = {
  id: string;
  content: string;
  author: ApiSocialAuthor;
  media?: Array<{ url: string; type: "image" | "video" }>;
  attachments?: Array<{
    url: string;
    fileName: string;
    mimeType?: string;
    fileSize?: number;
  }>;
  commentsData?: ApiSocialComment[];
  createdAtMs: number;
  likes: number;
  comments: number;
  shares: number;
};

const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

function toRelativeTime(value: number) {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - value) / 1000));
  if (diffSeconds < 60) return "Just now";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function toAbsoluteUrl(url: string) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

function trimSnippet(value: string, max = 70) {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (!normalized) return "";
  return normalized.length > max ? `${normalized.slice(0, max)}...` : normalized;
}

function mapApiAuthor(author?: ApiSocialAuthor): User {
  return {
    id: String(author?.id || ""),
    name: author?.name || "Unknown user",
    avatar: author?.avatar || "",
    college: author?.college || "",
    department: author?.department || "",
    role: author?.role || "student",
    followers: author?.followers || 0,
    following: author?.following || 0,
  };
}

function mapApiComment(comment: ApiSocialComment): Comment {
  return {
    id: comment.id,
    author: mapApiAuthor(comment.author),
    content: comment.content || "",
    createdAt: toRelativeTime(comment.createdAtMs || Date.now()),
    likes: Number(comment.likes || 0),
    replies: (comment.replies || []).map((reply) => ({
      id: reply.id,
      author: mapApiAuthor(reply.author),
      content: reply.content || "",
      createdAt: toRelativeTime(reply.createdAtMs || Date.now()),
      likes: Number(reply.likes || 0),
    })),
  };
}

function mapApiPost(post: ApiSocialPost): Post {
  const images =
    post.media
      ?.filter((item) => item.type === "image")
      .map((item) => toAbsoluteUrl(item.url))
      .filter(Boolean) || [];
  const videos =
    post.media
      ?.filter((item) => item.type === "video")
      .map((item) => toAbsoluteUrl(item.url))
      .filter(Boolean) || [];

  const commentItems = (post.commentsData || []).map(mapApiComment);
  const calculatedComments = commentItems.reduce(
    (sum, item) => sum + 1 + (item.replies?.length || 0),
    0
  );

  return {
    id: post.id,
    author: mapApiAuthor(post.author),
    content: post.content || "",
    images,
    videos,
    attachments:
      post.attachments?.map((item) => ({
        url: toAbsoluteUrl(item.url),
        fileName: item.fileName || "file",
        fileType: item.mimeType || "",
        fileSize: item.fileSize || 0,
      })) || [],
    commentItems,
    createdAt: toRelativeTime(post.createdAtMs || Date.now()),
    likes: Number(post.likes || 0),
    comments: Number(post.comments || calculatedComments),
    shares: Number(post.shares || 0),
  };
}

export default function SocialFeed() {
  const { currentUser, token } = useAuth();
  const [postContent, setPostContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [pickerAccept, setPickerAccept] = useState("image/*,video/*");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [posting, setPosting] = useState(false);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const current = currentUser ?? mockUsers[0];

  const previewItems = useMemo(
    () =>
      mediaFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [mediaFiles]
  );

  useEffect(() => {
    return () => {
      previewItems.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previewItems]);

  useEffect(() => {
    async function loadPosts() {
      try {
        setLoadingPosts(true);
        const res = await apiRequest<{ posts: ApiSocialPost[] }>("/social/posts");
        setPosts((res.posts || []).map(mapApiPost));
      } catch {
        toast.error("Failed to load social posts");
      } finally {
        setLoadingPosts(false);
      }
    }
    loadPosts();
  }, []);

  const upsertPost = (apiPost: ApiSocialPost, prependIfNew = false) => {
    const mapped = mapApiPost(apiPost);
    setPosts((prev) => {
      const index = prev.findIndex((item) => item.id === mapped.id);
      if (index === -1) {
        return prependIfNew ? [mapped, ...prev] : prev;
      }
      const next = [...prev];
      next[index] = mapped;
      return next;
    });
  };

  const openPicker = (accept: string) => {
    setPickerAccept(accept);
    mediaInputRef.current?.click();
  };

  const handleMediaSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files || []);
    if (!incoming.length) return;
    setMediaFiles((prev) => {
      const next = [...prev, ...incoming];
      if (next.length > 4) {
        toast.error("You can upload up to 4 photo/video files");
      }
      return next.slice(0, 4);
    });
    event.target.value = "";
  };

  const handleAttachmentSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files || []);
    if (!incoming.length) return;
    setAttachmentFiles((prev) => {
      const next = [...prev, ...incoming];
      if (next.length > 4) {
        toast.error("You can upload up to 4 attachment files");
      }
      return next.slice(0, 4);
    });
    event.target.value = "";
  };

  const removeMediaAt = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeAttachmentAt = (index: number) => {
    setAttachmentFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreatePost = async () => {
    if (!token || !currentUser) {
      toast.error("Please login to post");
      return;
    }
    if (!postContent.trim() && mediaFiles.length === 0 && attachmentFiles.length === 0) {
      toast.error("Write something or add photo/video/file");
      return;
    }

    try {
      setPosting(true);
      const payload = new FormData();
      payload.append("content", postContent.trim());
      mediaFiles.forEach((file) => payload.append("media", file));
      attachmentFiles.forEach((file) => payload.append("files", file));

      const res = await apiRequest<{ post: ApiSocialPost }>(
        "/social/posts",
        { method: "POST", body: payload },
        token
      );

      if (res.post) upsertPost(res.post, true);
      const postSnippet = trimSnippet(postContent);
      const hasMedia = mediaFiles.length > 0 || attachmentFiles.length > 0;
      addActivity({
        user: currentUser,
        type: "post",
        content: postSnippet
          ? `created a new post: "${postSnippet}"`
          : hasMedia
          ? "shared a new media/file post"
          : "created a new post",
        link: "/social",
      });
      setPostContent("");
      setMediaFiles([]);
      setAttachmentFiles([]);
      toast.success("Post created successfully");
    } catch (error: any) {
      toast.error(error?.message || "Failed to create post");
    } finally {
      setPosting(false);
    }
  };

  const handleAddComment = async (postId: string, content: string) => {
    if (!token || !currentUser) {
      toast.error("Please login to comment");
      return;
    }
    try {
      const res = await apiRequest<{ post: ApiSocialPost }>(
        `/social/posts/${postId}/comments`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
        token
      );
      if (res.post) upsertPost(res.post);
      const commentSnippet = trimSnippet(content);
      addActivity({
        user: currentUser,
        type: "comment",
        content: commentSnippet
          ? `commented on a post: "${commentSnippet}"`
          : "commented on a post",
        link: `/social`,
      });
    } catch (error: any) {
      toast.error(error?.message || "Failed to post comment");
    }
  };

  const handleAddReply = async (postId: string, commentId: string, content: string) => {
    if (!token || !currentUser) {
      toast.error("Please login to reply");
      return;
    }
    try {
      const res = await apiRequest<{ post: ApiSocialPost }>(
        `/social/posts/${postId}/comments/${commentId}/replies`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
        token
      );
      if (res.post) upsertPost(res.post);
      const replySnippet = trimSnippet(content);
      addActivity({
        user: currentUser,
        type: "comment",
        content: replySnippet
          ? `replied to a comment: "${replySnippet}"`
          : "replied to a comment",
        link: `/social`,
      });
    } catch (error: any) {
      toast.error(error?.message || "Failed to post reply");
    }
  };

  const suggestedUsers = mockUsers.slice(2, 5);

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-4">
              <div className="flex space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={current.avatar} alt={current.name} />
                  <AvatarFallback>{current.name[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-3">
                  <Textarea
                    placeholder="What's on your mind?"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    className="resize-none border-0 focus-visible:ring-0 p-0"
                    rows={3}
                  />

                  {mediaFiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 rounded-lg border border-border p-2">
                      {previewItems.map(({ file, url }, index) => {
                        const isVideo = file.type.startsWith("video/");
                        return (
                          <div key={`${file.name}-${index}`} className="relative rounded-md overflow-hidden">
                            {isVideo ? (
                              <video
                                src={url}
                                controls
                                className="w-full h-32 object-cover bg-black"
                              />
                            ) : (
                              <img
                                src={url}
                                alt={file.name}
                                className="w-full h-32 object-cover"
                              />
                            )}
                            <Button
                              variant="destructive"
                              size="icon"
                              className="absolute top-1 right-1 h-6 w-6"
                              onClick={() => removeMediaAt(index)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {attachmentFiles.length > 0 && (
                    <div className="space-y-2 rounded-lg border border-border p-2">
                      {attachmentFiles.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => removeAttachmentAt(index)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="space-x-2"
                        onClick={() => openPicker("image/*")}
                      >
                        <Image className="w-4 h-4 text-success" />
                        <span className="hidden sm:inline">Photo</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="space-x-2"
                        onClick={() => openPicker("video/*")}
                      >
                        <Video className="w-4 h-4 text-destructive" />
                        <span className="hidden sm:inline">Video</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="space-x-2"
                        onClick={() => attachmentInputRef.current?.click()}
                      >
                        <FileUp className="w-4 h-4 text-primary" />
                        <span className="hidden sm:inline">File</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="space-x-2"
                        onClick={() => setPostContent((prev) => `${prev} :)`)}
                      >
                        <Smile className="w-4 h-4 text-warning" />
                        <span className="hidden sm:inline">Emoji</span>
                      </Button>
                      <input
                        ref={mediaInputRef}
                        type="file"
                        accept={pickerAccept}
                        multiple
                        className="hidden"
                        onChange={handleMediaSelected}
                      />
                      <input
                        ref={attachmentInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleAttachmentSelected}
                      />
                    </div>

                    <Button
                      onClick={handleCreatePost}
                      disabled={
                        posting ||
                        (!postContent.trim() && mediaFiles.length === 0 && attachmentFiles.length === 0)
                      }
                    >
                      {posting ? "Posting..." : "Post"}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-6">
              {loadingPosts && (
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground">Loading posts...</p>
                </Card>
              )}
              {!loadingPosts && posts.length === 0 && (
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground">
                    No posts yet. Create the first post with media or files.
                  </p>
                </Card>
              )}
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onAddComment={handleAddComment}
                  onAddReply={handleAddReply}
                />
              ))}
            </div>
          </div>

          <div className="hidden lg:block space-y-6">
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Suggested for you</h3>
              <div className="space-y-4">
                {suggestedUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.college}</p>
                      </div>
                    </div>
                    <FollowButton userId={user.id} showIcon={false} />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold mb-4">Trending Topics</h3>
              <div className="space-y-3">
                {[
                  { tag: "#MachineLearning", posts: 234 },
                  { tag: "#StudyTips", posts: 189 },
                  { tag: "#CampusLife", posts: 156 },
                  { tag: "#ExamPrep", posts: 134 },
                  { tag: "#Research", posts: 98 },
                ].map((topic, index) => (
                  <button
                    key={index}
                    className="block w-full text-left p-2 rounded-lg hover:bg-accent transition-colors"
                  >
                    <p className="font-medium text-sm">{topic.tag}</p>
                    <p className="text-xs text-muted-foreground">{topic.posts} posts</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
