import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useGetParcelMessagesQuery,
  useSendParcelMessageMutation,
} from "@/redux/features/operations/operations.api";
import { toast } from "sonner";

interface ParcelChatDrawerProps {
  parcelId: string | null;
  trackingId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ParcelChatDrawer({
  parcelId,
  trackingId,
  open,
  onOpenChange,
}: ParcelChatDrawerProps) {
  const [text, setText] = useState("");
  const { data, isLoading } = useGetParcelMessagesQuery(parcelId || "", {
    skip: !open || !parcelId,
    pollingInterval: open ? 8000 : 0,
  });
  const [sendMessage, { isLoading: isSending }] = useSendParcelMessageMutation();

  const messages = data?.data || [];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parcelId || !text.trim()) return;
    try {
      await sendMessage({ parcelId, message: text.trim() }).unwrap();
      setText("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Parcel Conversation {trackingId ? `(${trackingId})` : ""}
          </DialogTitle>
          <DialogDescription>
            Secure in-app messaging without exposing personal phone numbers.
          </DialogDescription>
        </DialogHeader>

        <div className="h-64 overflow-y-auto space-y-3 border rounded-md p-3 bg-slate-50 dark:bg-slate-900">
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Loading messages...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No messages yet. Start coordinating delivery here.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border text-sm"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span className="font-medium text-foreground">
                    {msg.senderName} ({msg.senderRole.replace("_", " ")})
                  </span>
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p>{msg.message}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a delivery update or instruction..."
            disabled={isSending}
          />
          <Button type="submit" size="icon" disabled={isSending || !text.trim()} aria-label="Send message">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
