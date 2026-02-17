import { useEffect, useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import {
  Upload,
  MessageCircle,
  Heart,
  UserPlus,
  BookOpen,
  FileText,
  Clock,
  Download,
  Bookmark,
} from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import {
  ACTIVITY_UPDATED_EVENT,
  getActivities,
} from "../data/activityStore";
import type { Activity } from "../data/mockData";

export default function ActivityPage() {
  const { currentUser } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const load = () => {
      if (!currentUser?.id) {
        setActivities([]);
        return;
      }
      setActivities(getActivities(currentUser.id));
    };

    load();
    if (typeof window === "undefined") return;
    window.addEventListener(ACTIVITY_UPDATED_EVENT, load as EventListener);
    window.addEventListener("storage", load as EventListener);
    const timer = window.setInterval(load, 60_000);

    return () => {
      window.removeEventListener(ACTIVITY_UPDATED_EVENT, load as EventListener);
      window.removeEventListener("storage", load as EventListener);
      window.clearInterval(timer);
    };
  }, [currentUser?.id]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "upload":
        return <Upload className="w-5 h-5 text-primary" />;
      case "post":
        return <MessageCircle className="w-5 h-5 text-success" />;
      case "comment":
        return <MessageCircle className="w-5 h-5 text-warning" />;
      case "like":
        return <Heart className="w-5 h-5 text-destructive" />;
      case "follow":
        return <UserPlus className="w-5 h-5 text-primary" />;
      case "join":
        return <BookOpen className="w-5 h-5 text-success" />;
      case "download":
        return <Download className="w-5 h-5 text-primary" />;
      case "save":
        return <Bookmark className="w-5 h-5 text-warning" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-3 mb-2">
            <Clock className="w-8 h-8 text-primary" />
            <h1 className="text-3xl">Activity Timeline</h1>
          </div>
          <p className="text-muted-foreground">
            Track your recent activity and engagement on CampusShare
          </p>
        </motion.div>

        {activities.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="font-medium mb-2">No activity yet</p>
              <p className="text-sm text-muted-foreground">
                Your uploads, likes, comments, follows, saves, and downloads will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-6">
              {activities.map((activity, index) => {
                const content = (
                  <Card className="ml-14 hover:shadow-lg transition-all hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-4">
                        <div className="absolute -left-14 top-4 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center shadow-md">
                          {getActivityIcon(activity.type)}
                        </div>

                        <Avatar className="w-10 h-10 flex-shrink-0">
                          <AvatarImage src={activity.user.avatar} alt={activity.user.name} />
                          <AvatarFallback>{activity.user.name[0]}</AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm mb-1">
                            <span className="font-semibold">{activity.user.name}</span>{" "}
                            <span className="text-muted-foreground">{activity.content}</span>
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{activity.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );

                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="relative"
                  >
                    {activity.link ? <Link to={activity.link}>{content}</Link> : content}
                  </motion.div>
                );
              })}
            </div>

            <div className="relative mt-6">
              <div className="absolute left-6 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-card shadow-md" />
              <div className="ml-14 text-sm text-muted-foreground">
                That's all for now! Keep sharing and learning.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
