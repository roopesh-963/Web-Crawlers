import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Bell, Heart, MessageCircle, Download, FileText, Users, Check } from "lucide-react";
import { mockNotifications } from "../data/mockData";
import { motion } from "motion/react";
import { Link } from "react-router";

export default function NotificationsPage() {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "follower":
        return <Users className="w-5 h-5 text-primary" />;
      case "like":
        return <Heart className="w-5 h-5 text-destructive" />;
      case "comment":
        return <MessageCircle className="w-5 h-5 text-primary" />;
      case "download":
        return <Download className="w-5 h-5 text-success" />;
      case "submission":
      case "announcement":
        return <FileText className="w-5 h-5 text-warning" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const unreadNotifications = mockNotifications.filter((n) => !n.read);
  const readNotifications = mockNotifications.filter((n) => n.read);

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl mb-2">Notifications</h1>
            <p className="text-muted-foreground">
              Stay updated with your campus activity
            </p>
          </div>
          <Button variant="outline" className="space-x-2">
            <Check className="w-4 h-4" />
            <span>Mark all as read</span>
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">
              All
              <span className="ml-2 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {mockNotifications.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {unreadNotifications.length > 0 && (
                <span className="ml-2 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  {unreadNotifications.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="read">Read</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-3">
            {mockNotifications.map((notification, index) => (
              <NotificationItem key={notification.id} notification={notification} index={index} getIcon={getNotificationIcon} />
            ))}
          </TabsContent>

          <TabsContent value="unread" className="space-y-3">
            {unreadNotifications.length > 0 ? (
              unreadNotifications.map((notification, index) => (
                <NotificationItem key={notification.id} notification={notification} index={index} getIcon={getNotificationIcon} />
              ))
            ) : (
              <div className="text-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No unread notifications</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="read" className="space-y-3">
            {readNotifications.map((notification, index) => (
              <NotificationItem key={notification.id} notification={notification} index={index} getIcon={getNotificationIcon} />
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function NotificationItem({ notification, index, getIcon }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={notification.link || "#"}>
        <Card className={`hover:shadow-md transition-shadow ${!notification.read ? "border-primary/50" : ""}`}>
          <CardContent className="p-4">
            <div className="flex space-x-4">
              {notification.user ? (
                <Avatar className="w-12 h-12 flex-shrink-0">
                  <AvatarImage
                    src={notification.user.avatar}
                    alt={notification.user.name}
                  />
                  <AvatarFallback>{notification.user.name[0]}</AvatarFallback>
                </Avatar>
              ) : (
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  {getIcon(notification.type)}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm">
                    {notification.user && (
                      <span className="font-semibold">
                        {notification.user.name}
                      </span>
                    )}{" "}
                    <span className={notification.user ? "text-muted-foreground" : ""}>
                      {notification.content}
                    </span>
                  </p>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 ml-2 mt-1" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {notification.timestamp}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
