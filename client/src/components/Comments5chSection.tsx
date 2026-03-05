import { useState } from "react";
import { MessageSquare, AlertCircle } from "lucide-react";

interface Comment5ch {
  id: number;
  title?: string;
  content: string;
  rating?: number;
  sentiment?: "positive" | "neutral" | "negative";
  threadTitle?: string;
  threadUrl?: string;
  posterName?: string;
  extractedAt?: Date | number | null;
}

interface Comments5chSectionProps {
  providerId: number;
  comments: Comment5ch[];
  category?: string;
  isLoading?: boolean;
}

export function Comments5chSection({
  providerId,
  comments,
  category,
  isLoading,
}: Comments5chSectionProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const isSakibarai = category === "sakibarai";

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted rounded w-32" />
          <div className="h-20 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!comments || comments.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-gold" />
          {isSakibarai ? "5ch口コミ" : "口コミ"}
        </h2>
        <div className="text-center py-8 text-muted-foreground">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>口コミはまだ登録されていません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-gold" />
        {isSakibarai ? `5ch口コミ（${comments.length}件）` : `口コミ（${comments.length}件）`}
      </h2>

      <div className="space-y-3">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="border border-border rounded-lg p-4 hover:bg-secondary/30 transition-colors cursor-pointer"
            onClick={() => setExpandedId(expandedId === comment.id ? null : comment.id)}
          >
            <div className="flex-1">
              {comment.title && (
                <h3 className="font-semibold text-foreground text-sm mb-1">
                  {comment.title}
                </h3>
              )}
              <p className="text-sm text-foreground line-clamp-2">
                {comment.content}
              </p>
            </div>

            {expandedId === comment.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-2 text-xs text-muted-foreground">
                {comment.posterName && (
                  <div><span className="font-semibold">投稿者:</span> {comment.posterName}</div>
                )}
                {isSakibarai && comment.threadUrl && (
                  <div>
                    <span className="font-semibold">引用元:</span>{" "}
                    <a href={comment.threadUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      スレッドを見る
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {isSakibarai && (
        <p className="text-xs text-muted-foreground mt-4">
          ※ 5ch（2ちゃんねる）からの引用です。内容の正確性は保証されません。
        </p>
      )}
    </div>
  );
}