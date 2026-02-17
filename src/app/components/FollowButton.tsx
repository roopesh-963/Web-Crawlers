import { Button } from "./ui/button";
import { UserPlus, UserCheck } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { addActivity } from "../data/activityStore";
import { mockUsers } from "../data/mockData";

interface FollowButtonProps {
  userId: string;
  initialFollowing?: boolean;
  showIcon?: boolean;
}

export default function FollowButton({
  userId,
  initialFollowing = false,
  showIcon = true,
}: FollowButtonProps) {
  const { currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleFollow = async () => {
    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 300));

    const next = !isFollowing;
    setIsFollowing(next);
    toast.success(isFollowing ? "Unfollowed successfully" : "Following!");
    if (next && currentUser) {
      const targetName = mockUsers.find((user) => user.id === userId)?.name || "a user";
      addActivity({
        user: currentUser,
        type: "follow",
        content: `started following ${targetName}`,
        link: `/profile/${userId}`,
      });
    }
    setIsLoading(false);
  };

  return (
    <motion.div whileTap={{ scale: 0.95 }}>
      <Button
        variant={isFollowing ? "outline" : "default"}
        size="sm"
        onClick={handleToggleFollow}
        disabled={isLoading}
        className="space-x-2"
      >
        {showIcon &&
          (isFollowing ? (
            <UserCheck className="w-4 h-4" />
          ) : (
            <UserPlus className="w-4 h-4" />
          ))}
        <span>{isFollowing ? "Following" : "Follow"}</span>
      </Button>
    </motion.div>
  );
}
