import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Comment } from "../data/mockData";

interface CommentSectionProps {
  comments: Comment[];
  onAddComment?: (content: string) => Promise<void> | void;
  onAddReply?: (commentId: string, content: string) => Promise<void> | void;
}

export default function CommentSection({
  comments,
  onAddComment,
  onAddReply,
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({});
  const [replyPending, setReplyPending] = useState<Record<string, boolean>>({});

  const handleSubmitComment = async () => {
    const content = newComment.trim();
    if (!content || !onAddComment) return;
    try {
      setPostingComment(true);
      await onAddComment(content);
      setNewComment("");
    } finally {
      setPostingComment(false);
    }
  };

  const handleSubmitReply = async (commentId: string) => {
    const content = String(replyInputs[commentId] || "").trim();
    if (!content || !onAddReply) return;
    try {
      setReplyPending((prev) => ({ ...prev, [commentId]: true }));
      await onAddReply(commentId, content);
      setReplyInputs((prev) => ({ ...prev, [commentId]: "" }));
      setReplyOpen((prev) => ({ ...prev, [commentId]: false }));
    } finally {
      setReplyPending((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="resize-none"
          rows={3}
        />
        <div className="flex justify-end">
          <Button
            onClick={handleSubmitComment}
            disabled={postingComment || !newComment.trim() || !onAddComment}
          >
            {postingComment ? "Posting..." : "Post Comment"}
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="space-y-3">
            <CommentItem comment={comment} />

            {onAddReply && (
              <div className="ml-12">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setReplyOpen((prev) => ({
                      ...prev,
                      [comment.id]: !prev[comment.id],
                    }))
                  }
                >
                  {replyOpen[comment.id] ? "Cancel" : "Reply"}
                </Button>

                {replyOpen[comment.id] && (
                  <div className="mt-2 space-y-2">
                    <Textarea
                      rows={2}
                      placeholder="Write a reply..."
                      value={replyInputs[comment.id] || ""}
                      onChange={(e) =>
                        setReplyInputs((prev) => ({
                          ...prev,
                          [comment.id]: e.target.value,
                        }))
                      }
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => handleSubmitReply(comment.id)}
                        disabled={
                          replyPending[comment.id] || !String(replyInputs[comment.id] || "").trim()
                        }
                      >
                        {replyPending[comment.id] ? "Replying..." : "Post Reply"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {comment.replies && comment.replies.length > 0 && (
              <div className="ml-12 space-y-3">
                {comment.replies.map((reply) => (
                  <CommentItem key={reply.id} comment={reply} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="flex space-x-3">
      <Avatar className="w-9 h-9 flex-shrink-0">
        <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
        <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="bg-accent rounded-xl px-3 py-2">
          <p className="font-semibold text-sm">{comment.author.name}</p>
          <p className="text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1 px-1">{comment.createdAt}</p>
      </div>
    </div>
  );
}
