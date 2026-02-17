import { Link } from "react-router";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Download, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Resource } from "../data/mockData";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { isResourceSaved, saveResource, unsaveResource } from "../data/savedStore";
import { useAuth } from "../contexts/AuthContext";
import { addActivity } from "../data/activityStore";

interface ResourceCardProps {
  resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  const { currentUser } = useAuth();
  const [isLiked, setIsLiked] = useState(resource.isLiked || false);
  const [isBookmarked, setIsBookmarked] = useState(
    resource.isBookmarked || isResourceSaved(resource.id)
  );
  const [likes, setLikes] = useState(resource.likes);
  const averageRating = resource.averageRating ?? 0;
  const reviewsCount = resource.reviewsCount ?? 0;

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    const next = !isLiked;
    setIsLiked(next);
    setLikes(next ? likes + 1 : likes - 1);
    if (next && currentUser) {
      addActivity({
        user: currentUser,
        type: "like",
        content: `liked resource: ${resource.title}`,
        link: `/resource/${resource.id}`,
      });
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (next) {
      saveResource(resource);
      toast.success("Added to bookmarks");
      if (currentUser) {
        addActivity({
          user: currentUser,
          type: "save",
          content: `saved resource: ${resource.title}`,
          link: "/saved",
        });
      }
    } else {
      unsaveResource(resource.id);
      toast.success("Removed from bookmarks");
    }
  };

  const typeColors: Record<Resource["type"], string> = {
    notes: "bg-blue-500/10 text-blue-500",
    assignment: "bg-green-500/10 text-green-500",
    book: "bg-purple-500/10 text-purple-500",
    video: "bg-red-500/10 text-red-500",
    "question-papers": "bg-amber-500/10 text-amber-500",
    solutions: "bg-emerald-500/10 text-emerald-500",
    "project-reports": "bg-indigo-500/10 text-indigo-500",
    "study-material": "bg-cyan-500/10 text-cyan-500",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/resource/${resource.id}`}>
        <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200 border-border">
          {resource.thumbnail && (
            <div className="relative h-48 overflow-hidden bg-muted">
              <img
                src={resource.thumbnail}
                alt={resource.title}
                className="w-full h-full object-cover"
              />
              <Badge className={`absolute top-3 left-3 ${typeColors[resource.type]}`}>
                {resource.type}
              </Badge>
              <Badge variant="secondary" className="absolute top-3 left-24">
                {(resource.privacy ?? "public").toUpperCase()}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBookmark}
                className="absolute top-3 right-3 bg-card/90 hover:bg-card rounded-full shadow-md"
              >
                <Bookmark
                  className={`w-4 h-4 ${isBookmarked ? "fill-primary text-primary" : ""}`}
                />
              </Button>
            </div>
          )}

          <CardContent className="p-4">
            <h3 className="font-semibold mb-2 line-clamp-2 hover:text-primary transition-colors">
              {resource.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {resource.description}
            </p>

            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8">
                <AvatarImage
                  src={resource.uploadedBy.avatar}
                  alt={resource.uploadedBy.name}
                />
                <AvatarFallback>{resource.uploadedBy.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {resource.uploadedBy.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {resource.uploadedAt}
                </p>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Rating: {averageRating ? averageRating.toFixed(1) : "N/A"} ({reviewsCount} reviews)
            </div>
          </CardContent>

          <CardFooter className="px-4 py-3 bg-accent/50 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLike}
                className="flex items-center space-x-1 hover:text-destructive transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isLiked ? "fill-destructive text-destructive" : ""}`}
                />
                <span>{likes}</span>
              </button>
              <div className="flex items-center space-x-1">
                <MessageCircle className="w-4 h-4" />
                <span>{resource.comments}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Download className="w-4 h-4" />
                <span>{resource.downloads}</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
