import { Link } from "react-router";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Bookmark, Download, Heart, MessageCircle, MoreHorizontal, Share2 } from "lucide-react";
import { Post } from "../data/mockData";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import CommentSection from "./CommentSection";
import { isPostSaved, savePost, unsavePost } from "../data/savedStore";
import { useAuth } from "../contexts/AuthContext";
import { addActivity } from "../data/activityStore";

interface PostCardProps {
  post: Post;
  onAddComment?: (postId: string, content: string) => Promise<void> | void;
  onAddReply?: (postId: string, commentId: string, content: string) => Promise<void> | void;
}

export default function PostCard({ post, onAddComment, onAddReply }: PostCardProps) {
  const { currentUser } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || isPostSaved(post.id));
  const [likes, setLikes] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);

  const handleLike = () => {
    const next = !isLiked;
    setIsLiked(next);
    setLikes(next ? likes + 1 : likes - 1);
    if (next && currentUser) {
      addActivity({
        user: currentUser,
        type: "like",
        content: `liked a post by ${post.author.name}`,
        link: "/social",
      });
    }
  };

  const handleBookmark = () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (next) {
      savePost(post);
      toast.success("Added to bookmarks");
      if (currentUser) {
        addActivity({
          user: currentUser,
          type: "save",
          content: `saved a post by ${post.author.name}`,
          link: "/saved",
        });
      }
    } else {
      unsavePost(post.id);
      toast.success("Removed from bookmarks");
    }
  };

  const handleShare = () => {
    toast.success("Link copied to clipboard!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-border">
        <CardHeader className="p-4">
          <div className="flex items-start justify-between">
            <Link
              to={`/profile/${post.author.id}`}
              className="flex items-center space-x-3 flex-1"
            >
              <Avatar className="w-12 h-12">
                <AvatarImage src={post.author.avatar} alt={post.author.name} />
                <AvatarFallback>{post.author.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold hover:text-primary transition-colors">
                  {post.author.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {post.author.college} - {post.createdAt}
                </p>
              </div>
            </Link>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="px-4 pb-4">
          {!!post.content && <p className="whitespace-pre-wrap mb-3">{post.content}</p>}

          {post.images && post.images.length > 0 && (
            <div
              className={`grid gap-2 rounded-lg overflow-hidden ${
                post.images.length === 1
                  ? "grid-cols-1"
                  : post.images.length === 2
                  ? "grid-cols-2"
                  : post.images.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2"
              }`}
            >
              {post.images.map((image, index) => (
                <div
                  key={index}
                  className={`relative ${
                    post.images!.length === 3 && index === 0 ? "col-span-2 row-span-2" : ""
                  } ${post.images!.length === 1 ? "aspect-video" : "aspect-square"} bg-muted overflow-hidden`}
                >
                  <img
                    src={image}
                    alt={`Post image ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                  />
                </div>
              ))}
            </div>
          )}

          {post.videos && post.videos.length > 0 && (
            <div className="mt-3 grid gap-2 rounded-lg overflow-hidden grid-cols-1">
              {post.videos.map((video, index) => (
                <div key={index} className="bg-muted rounded-lg overflow-hidden">
                  <video
                    src={video}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-[420px] bg-black"
                  />
                </div>
              ))}
            </div>
          )}

          {post.attachments && post.attachments.length > 0 && (
            <div className="mt-3 space-y-2">
              {post.attachments.map((file, index) => (
                <div
                  key={`${file.fileName}-${index}`}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{file.fileName}</p>
                    <p className="text-xs text-muted-foreground truncate">{file.fileType || "file"}</p>
                  </div>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    download={file.fileName}
                    onClick={() => {
                      if (!currentUser) return;
                      addActivity({
                        user: currentUser,
                        type: "download",
                        content: `downloaded file: ${file.fileName}`,
                        link: "/social",
                      });
                    }}
                  >
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </CardContent>

        <CardFooter className="px-4 py-3 border-t border-border flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`space-x-2 ${isLiked ? "text-destructive" : ""}`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-destructive" : ""}`} />
              <span>{likes}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="space-x-2"
              onClick={() => setShowComments((prev) => !prev)}
            >
              <MessageCircle className="w-5 h-5" />
              <span>{post.comments}</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={handleShare} className="space-x-2">
              <Share2 className="w-5 h-5" />
              <span>{post.shares}</span>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleBookmark}
            className="rounded-full"
          >
            <Bookmark className={`w-5 h-5 ${isBookmarked ? "fill-primary text-primary" : ""}`} />
          </Button>
        </CardFooter>

        {showComments && (
          <div className="px-4 pb-4 border-t border-border">
            <div className="pt-4">
              <CommentSection
                comments={post.commentItems || []}
                onAddComment={
                  onAddComment
                    ? (content) => onAddComment(post.id, content)
                    : undefined
                }
                onAddReply={
                  onAddReply
                    ? (commentId, content) => onAddReply(post.id, commentId, content)
                    : undefined
                }
              />
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
