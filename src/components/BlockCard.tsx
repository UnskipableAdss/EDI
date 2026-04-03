// BlockCard.tsx - ENHANCED VERSION WITH HASHES
import { Card } from "@/components/ui/card";
import { Copy, Check, Hash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface BlockCardProps {
  index: number;
  studentId: string;
  course: string;
  credits: number;
  creator: string;
  timestamp: number;
  hash: string;
  prevHash: string;
}

export default function BlockCard({
  index,
  studentId,
  course,
  credits,
  creator,
  timestamp,
  hash,
  prevHash,
}: BlockCardProps) {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedPrevHash, setCopiedPrevHash] = useState(false);

  const copyToClipboard = (text: string, type: 'hash' | 'prevHash') => {
    navigator.clipboard.writeText(text);
    if (type === 'hash') {
      setCopiedHash(true);
      toast.success("Current hash copied!");
      setTimeout(() => setCopiedHash(false), 2000);
    } else {
      setCopiedPrevHash(true);
      toast.success("Previous hash copied!");
      setTimeout(() => setCopiedPrevHash(false), 2000);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      full: date.toLocaleString()
    };
  };

  const timeInfo = formatTimestamp(timestamp);

  return (
    <Card className="p-6 bg-card border-border hover:border-primary/50 transition-all duration-300 hover:glow-cyan animate-fade-in group">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">#{index}</span>
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">Block {index}</div>
              {index === 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-500">
                  Genesis Block
                </span>
              )}
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            {credits} Credit{credits !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Content */}
        <div className="space-y-4 pt-3 border-t border-border">
          {/* Student & Course Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-muted-foreground">Student ID</span>
              <p className="text-sm font-mono font-medium text-foreground break-all">{studentId}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Creator Node</span>
              <p className="text-sm font-semibold text-foreground">{creator}</p>
            </div>
          </div>
          
          <div>
            <span className="text-xs text-muted-foreground">Course</span>
            <p className="text-base font-semibold text-foreground">{course}</p>
          </div>

          {/* Timestamp Section */}
          <div className="bg-muted/30 p-3 rounded-lg">
            <span className="text-xs text-muted-foreground mb-1 block">Timestamp</span>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{timeInfo.full}</p>
                <p className="text-xs text-muted-foreground">Unix: {timestamp}</p>
              </div>
              <div className="text-xs text-muted-foreground">
                Added {timeInfo.date}
              </div>
            </div>
          </div>

          {/* Hashes Section */}
          <div className="space-y-3">
            {/* Current Hash */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Hash className="h-3 w-3" />
                  Current Hash
                </span>
                <button
                  onClick={() => copyToClipboard(hash, 'hash')}
                  className="text-xs px-2 py-1 hover:bg-muted rounded"
                >
                  {copiedHash ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
              <div className="p-2 bg-muted rounded text-xs font-mono break-all">
                {hash}
              </div>
            </div>

            {/* Previous Hash */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Hash className="h-3 w-3" />
                  Previous Hash
                </span>
                <button
                  onClick={() => copyToClipboard(prevHash, 'prevHash')}
                  className="text-xs px-2 py-1 hover:bg-muted rounded"
                >
                  {copiedPrevHash ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
              <div className="p-2 bg-muted rounded text-xs font-mono break-all">
                {prevHash}
              </div>
            </div>
          </div>

          {/* Block Metadata */}
          <div className="pt-2 border-t border-border text-xs text-muted-foreground flex justify-between">
            <span>Index: {index}</span>
            <span>Creator: {creator}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}