import { Link } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Bell, Heart, MessageCircle, Download, FileText, Users, X } from "lucide-react";
import { mockNotifications } from "../data/mockData";
import { useNotifications } from "../contexts/NotificationContext";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef } from "react";

interface NotificationPanelProps {
  onClose: () => void;
}

export default function NotificationPanel({ onClose }: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { markAllAsRead } = useNotifications();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "follower":
        return <Users className="w-4 h-4 text-primary" />;
      case "like":
        return <Heart className="w-4 h-4 text-destructive" />;
      case "comment":
        return <MessageCircle className="w-4 h-4 text-primary" />;
      case "download":
        return <Download className="w-4 h-4 text-success" />;
      case "submission":
      case "announcement":
        return <FileText className="w-4 h-4 text-warning" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={panelRef}
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="absolute top-12 right-0 w-96 max-w-[calc(100vw-2rem)] bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-accent/50">
          <h3 className="font-semibold">Notifications</h3>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={markAllAsRead}>
              Mark all as read
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Notifications List */}
        <ScrollArea className="h-[400px]">
          <div className="divide-y divide-border">
            {mockNotifications.map((notification) => (
              <Link
                key={notification.id}
                to={notification.link || "#"}
                onClick={onClose}
                className="block hover:bg-accent/50 transition-colors"
              >
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 ${!notification.read ? "bg-primary/5" : ""}`}
                >
                  <div className="flex space-x-3">
                    {notification.user ? (
                      <Avatar className="w-10 h-10 flex-shrink-0">
                        <AvatarImage
                          src={notification.user.avatar}
                          alt={notification.user.name}
                        />
                        <AvatarFallback>
                          {notification.user.name[0]}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm">
                            {notification.user && (
                              <span className="font-semibold">
                                {notification.user.name}
                              </span>
                            )}{" "}
                            <span className="text-muted-foreground">
                              {notification.content}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {notification.timestamp}
                          </p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 ml-2 mt-1" />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t border-border">
          <Link
            to="/notifications"
            onClick={onClose}
            className="block text-center py-3 text-sm text-primary hover:bg-accent/50 transition-colors"
          >
            View all notifications
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}