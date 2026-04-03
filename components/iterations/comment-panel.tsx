"use client";

import { useState, useTransition } from "react";
import { addComment, resolveComment } from "@/lib/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Circle, MessageSquare, Plus, X } from "lucide-react";
import { COMMENT_TYPE_LABEL, formatDateShort } from "@/lib/utils/format";

interface Comment {
  id: string;
  type: string;
  content: string;
  sectionKey: string | null;
  resolved: boolean;
  createdAt: Date;
  authorName: string;
  authorRole: string;
}

const TYPE_COLOR: Record<string, string> = {
  assumption: "bg-blue-100 text-blue-700",
  operations: "bg-orange-100 text-orange-700",
  marketing: "bg-purple-100 text-purple-700",
  data: "bg-teal-100 text-teal-700",
  approval: "bg-green-100 text-green-700",
};

export function CommentPanel({
  iterationId,
  comments,
}: {
  iterationId: string;
  comments: Comment[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [type, setType] = useState("assumption");
  const [isSubmitting, startSubmit] = useTransition();
  const [isResolving, startResolve] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    startSubmit(async () => {
      await addComment(iterationId, { type, content });
      setContent("");
      setShowForm(false);
    });
  }

  const openComments = comments.filter((c) => !c.resolved);
  const resolvedComments = comments.filter((c) => c.resolved);

  return (
    <Card className="sticky top-6">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            검토 의견
            {openComments.length > 0 && (
              <Badge className="bg-amber-100 text-amber-700 text-xs" variant="outline">
                {openComments.length}개 미해결
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Add comment form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-2 p-3 bg-slate-50 rounded-lg">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-xs rounded-md border border-input bg-white px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {Object.entries(COMMENT_TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="의견을 입력하세요..."
              rows={3}
              className="text-sm"
            />
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setShowForm(false)}
              >
                취소
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-7 text-xs"
                disabled={isSubmitting || !content.trim()}
              >
                {isSubmitting ? "저장 중..." : "의견 추가"}
              </Button>
            </div>
          </form>
        )}

        {/* Open comments */}
        {openComments.length > 0 && (
          <div className="space-y-2">
            {openComments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                onResolve={() => {
                  startResolve(async () => {
                    await resolveComment(comment.id);
                  });
                }}
              />
            ))}
          </div>
        )}

        {/* Resolved */}
        {resolvedComments.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">해결됨 ({resolvedComments.length})</p>
            {resolvedComments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                onResolve={() => {
                  startResolve(async () => {
                    await resolveComment(comment.id);
                  });
                }}
                dimmed
              />
            ))}
          </div>
        )}

        {comments.length === 0 && !showForm && (
          <p className="text-xs text-muted-foreground text-center py-4">
            아직 의견이 없습니다.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function CommentCard({
  comment,
  onResolve,
  dimmed = false,
}: {
  comment: Comment;
  onResolve: () => void;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`p-2.5 rounded-lg border transition-opacity ${
        dimmed ? "opacity-50 bg-slate-50" : "bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <Badge
              className={`text-xs px-1.5 py-0 ${TYPE_COLOR[comment.type] ?? "bg-slate-100 text-slate-700"}`}
              variant="outline"
            >
              {COMMENT_TYPE_LABEL[comment.type] ?? comment.type}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed">{comment.content}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {comment.authorName} ({comment.authorRole}) · {formatDateShort(comment.createdAt)}
          </p>
        </div>
        <button
          onClick={onResolve}
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          title={comment.resolved ? "미해결로 변경" : "해결됨으로 표시"}
        >
          {comment.resolved ? (
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          ) : (
            <Circle className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
