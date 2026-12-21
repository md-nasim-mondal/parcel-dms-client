import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useGetMyNotificationsQuery,
  useMarkAllNotificationsReadMutation,
} from "@/redux/features/operations/operations.api";

export function NotificationBell() {
  const { data } = useGetMyNotificationsQuery(undefined, {
    pollingInterval: 20000,
  });
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const notifications = data?.data || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllRead()}
              className="text-xs text-blue-600 hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto divide-y">
          {notifications.length === 0 ? (
            <p className="text-sm text-muted-foreground p-4 text-center">
              No notifications yet.
            </p>
          ) : (
            notifications.slice(0, 12).map((item) => (
              <div
                key={item._id}
                className={`p-3 text-sm ${
                  item.isRead ? "opacity-75" : "bg-blue-50/50 dark:bg-blue-950/20"
                }`}
              >
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.message}
                </p>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
