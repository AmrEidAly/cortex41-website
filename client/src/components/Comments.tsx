import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { MessageCircle, Send, User } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface CommentsProps {
  postId: number;
}

export default function Comments({ postId }: CommentsProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    authorName: user?.name || "",
    authorEmail: user?.email || "",
    content: "",
  });
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  const { data: comments, refetch } = trpc.comments.getComments.useQuery({ postId });

  const createCommentMutation = trpc.comments.createComment.useMutation({
    onSuccess: () => {
      toast.success("Comment submitted! It will appear after admin approval.");
      setFormData({ ...formData, content: "" });
      setReplyingTo(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit comment");
    },
  });

  const handleSubmit = (e: React.FormEvent, parentCommentId?: number) => {
    e.preventDefault();

    if (!formData.authorName || !formData.authorEmail || !formData.content) {
      toast.error("Please fill in all fields");
      return;
    }

    createCommentMutation.mutate({
      postId,
      authorName: formData.authorName,
      authorEmail: formData.authorEmail,
      content: formData.content,
      parentCommentId,
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Comments {comments && comments.length > 0 && `(${comments.length})`}
          </CardTitle>
          <CardDescription>
            Share your thoughts and join the discussion
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Comment Form */}
          <form onSubmit={(e) => handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.authorName}
                  onChange={(e) =>
                    setFormData({ ...formData, authorName: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.authorEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, authorEmail: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="comment">Comment *</Label>
              <Textarea
                id="comment"
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                rows={4}
                placeholder="Share your thoughts..."
                required
              />
            </div>
            <Button
              type="submit"
              disabled={createCommentMutation.isLoading}
              className="w-full sm:w-auto"
            >
              <Send className="w-4 h-4 mr-2" />
              {createCommentMutation.isLoading ? "Submitting..." : "Post Comment"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Your comment will be reviewed before it appears on the site.
            </p>
          </form>

          <Separator />

          {/* Comments List */}
          <div className="space-y-6">
            {comments && comments.length > 0 ? (
              <AnimatePresence>
                {comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{comment.authorName}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/90">{comment.content}</p>
                        
                        {/* Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="mt-4 ml-6 space-y-4 border-l-2 border-border/40 pl-4">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex gap-3">
                                <div className="flex-shrink-0">
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <User className="w-4 h-4 text-primary" />
                                  </div>
                                </div>
                                <div className="flex-1 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-sm">
                                      {reply.authorName}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDate(reply.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-sm text-foreground/90">
                                    {reply.content}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Separator />
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">
                  No comments yet. Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

