import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card } from "../components/ui/card";
import { Bookmark, BookOpen, MessageCircle } from "lucide-react";
import ResourceCard from "../components/ResourceCard";
import PostCard from "../components/PostCard";
import { type Post, type Resource } from "../data/mockData";
import { motion } from "motion/react";
import { getSavedPosts, getSavedResources, SAVED_UPDATED_EVENT } from "../data/savedStore";

export default function SavedPage() {
  const [savedResources, setSavedResources] = useState<Resource[]>([]);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);

  useEffect(() => {
    const load = () => {
      setSavedResources(getSavedResources());
      setSavedPosts(getSavedPosts());
    };
    load();
    if (typeof window === "undefined") return;
    window.addEventListener(SAVED_UPDATED_EVENT, load as EventListener);
    window.addEventListener("storage", load as EventListener);
    return () => {
      window.removeEventListener(SAVED_UPDATED_EVENT, load as EventListener);
      window.removeEventListener("storage", load as EventListener);
    };
  }, []);

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-3 mb-2">
            <Bookmark className="w-8 h-8 text-primary" />
            <h1 className="text-3xl">Saved Items</h1>
          </div>
          <p className="text-muted-foreground">
            Access your bookmarked resources and posts anytime
          </p>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="resources" className="space-y-6">
          <TabsList>
            <TabsTrigger value="resources">
              Resources
              <span className="ml-2 text-xs">({savedResources.length})</span>
            </TabsTrigger>
            <TabsTrigger value="posts">
              Posts
              <span className="ml-2 text-xs">({savedPosts.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resources" className="space-y-6">
            {savedResources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedResources.map((resource, index) => (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ResourceCard resource={{ ...resource, isBookmarked: true }} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No saved resources</h3>
                <p className="text-muted-foreground">
                  Bookmark resources to access them quickly later
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="posts" className="space-y-6">
            {savedPosts.length > 0 ? (
              <div className="max-w-2xl mx-auto space-y-6">
                {savedPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <PostCard post={{ ...post, isBookmarked: true }} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No saved posts</h3>
                <p className="text-muted-foreground">
                  Bookmark posts to save them for later
                </p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
