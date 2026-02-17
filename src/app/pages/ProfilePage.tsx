import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router";
import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import {
  BookOpen,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { mockUsers, type Post, type Resource, type User } from "../data/mockData";
import FollowButton from "../components/FollowButton";
import PostCard from "../components/PostCard";
import { motion } from "motion/react";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE_URL, apiRequest } from "../lib/api";
import { toast } from "sonner";
import { Textarea } from "../components/ui/textarea";
import { addActivity } from "../data/activityStore";

type ApiSocialPost = {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    college?: string;
    department?: string;
    role?: "student" | "teacher" | "admin";
    followers?: number;
    following?: number;
  };
  media?: Array<{ url: string; type: "image" | "video" }>;
  attachments?: Array<{ url: string; fileName: string; mimeType?: string; fileSize?: number }>;
  createdAtMs: number;
  likes: number;
  comments: number;
  shares: number;
};

const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

function toRelativeTime(value: number) {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - value) / 1000));
  if (diffSeconds < 60) return "Just now";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function toAbsoluteUrl(url: string) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

function mapApiPost(post: ApiSocialPost): Post {
  const author: User = {
    id: String(post.author?.id || ""),
    name: post.author?.name || "Unknown user",
    avatar: post.author?.avatar || "",
    college: post.author?.college || "",
    department: post.author?.department || "",
    role: post.author?.role || "student",
    followers: post.author?.followers || 0,
    following: post.author?.following || 0,
  };

  return {
    id: post.id,
    author,
    content: post.content || "",
    images:
      post.media
        ?.filter((item) => item.type === "image")
        .map((item) => toAbsoluteUrl(item.url))
        .filter(Boolean) || [],
    videos:
      post.media
        ?.filter((item) => item.type === "video")
        .map((item) => toAbsoluteUrl(item.url))
        .filter(Boolean) || [],
    attachments:
      post.attachments?.map((item) => ({
        url: toAbsoluteUrl(item.url),
        fileName: item.fileName || "file",
        fileType: item.mimeType || "",
        fileSize: item.fileSize || 0,
      })) || [],
    createdAt: toRelativeTime(post.createdAtMs || Date.now()),
    likes: Number(post.likes || 0),
    comments: Number(post.comments || 0),
    shares: Number(post.shares || 0),
  };
}

export default function ProfilePage() {
  const { currentUser, setCurrentUser, token } = useAuth();
  const { id } = useParams();
  const profileId = id || currentUser?.id || mockUsers[0].id;
  const isOwnProfile = !!currentUser && profileId === currentUser.id;
  const [resources, setResources] = useState<Resource[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    college: "",
    department: "",
    semester: "",
    year: "",
    bio: "",
    avatar: "",
  });

  const user = useMemo(() => {
    if (isOwnProfile && currentUser) return currentUser;
    return mockUsers.find((u) => u.id === profileId) || currentUser || mockUsers[0];
  }, [isOwnProfile, currentUser, profileId]);

  useEffect(() => {
    if (!isOwnProfile || !currentUser) return;
    setProfileForm({
      name: currentUser.name || "",
      college: currentUser.college || "",
      department: currentUser.department || "",
      semester: currentUser.semester || "",
      year: currentUser.year || "",
      bio: currentUser.bio || "",
      avatar: currentUser.avatar || "",
    });
  }, [isOwnProfile, currentUser]);

  useEffect(() => {
    let mounted = true;
    async function loadProfileData() {
      try {
        setLoading(true);
        const [resourceRes, postRes] = await Promise.all([
          apiRequest<{ resources: Resource[] }>("/resources?sort=latest", {}, token),
          apiRequest<{ posts: ApiSocialPost[] }>("/social/posts", {}, token),
        ]);
        if (!mounted) return;

        const uploaded = (resourceRes.resources || []).filter(
          (resource) => String(resource.uploadedBy.id) === String(profileId)
        );
        const authored = (postRes.posts || [])
          .filter((post) => String(post.author?.id) === String(profileId))
          .map(mapApiPost);

        setResources(uploaded);
        setPosts(authored);
      } catch (error: any) {
        if (!mounted) return;
        setResources([]);
        setPosts([]);
        toast.error(error?.message || "Failed to load profile data");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProfileData();
    return () => {
      mounted = false;
    };
  }, [profileId, token]);

  const handleDownload = async (resource: Resource) => {
    if (!resource.id) return;
    try {
      const response = await fetch(`${API_BASE_URL}/resources/${resource.id}/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const fileName =
        response.headers
          .get("content-disposition")
          ?.split("filename=")[1]
          ?.replace(/"/g, "") || resource.fileName || `${resource.title}.file`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      if (currentUser) {
        addActivity({
          user: currentUser,
          type: "download",
          content: `downloaded resource: ${resource.title}`,
          link: `/resource/${resource.id}`,
        });
      }
    } catch {
      toast.error("Download failed");
    }
  };

  const handleProfileChange = (field: keyof typeof profileForm, value: string) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!isOwnProfile || !token || !currentUser) {
      toast.error("Please login again");
      return;
    }

    try {
      setSavingProfile(true);
      const res = await apiRequest<{ user: any }>(
        "/users/me",
        {
          method: "PUT",
          body: JSON.stringify(profileForm),
        },
        token
      );

      const updatedUser: User = {
        ...currentUser,
        id: String(res.user?.id || currentUser.id),
        name: res.user?.name ?? currentUser.name,
        email: res.user?.email ?? currentUser.email,
        avatar: res.user?.avatar ?? currentUser.avatar,
        college: res.user?.college ?? currentUser.college,
        department: res.user?.department ?? currentUser.department,
        semester: res.user?.semester ?? currentUser.semester,
        year: res.user?.year ?? currentUser.year,
        bio: res.user?.bio ?? currentUser.bio,
        role: res.user?.role ?? currentUser.role,
        followers: Number(res.user?.followers ?? currentUser.followers ?? 0),
        following: Number(res.user?.following ?? currentUser.following ?? 0),
      };

      setCurrentUser(updatedUser);
      setEditingProfile(false);
      toast.success("Profile updated");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Cover Image */}
      <div className="h-48 bg-gradient-to-r from-primary via-primary/80 to-primary/60" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="relative -mt-24 mb-8">
          <Card className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Avatar className="w-32 h-32 border-4 border-card">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
              </motion.div>

              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">{user.name}</h1>
                    <Badge variant="outline" className="mb-2">
                      {user.role}
                    </Badge>
                  </div>

                  <div className="flex space-x-2">
                    {isOwnProfile ? (
                      <>
                        <Button variant="outline" onClick={() => setEditingProfile((prev) => !prev)}>
                          {editingProfile ? "Close Edit" : "Edit Profile"}
                        </Button>
                        <Button variant="outline">Settings</Button>
                      </>
                    ) : (
                      <>
                        <FollowButton userId={user.id} initialFollowing={user.isFollowing} />
                        <Button variant="outline" className="space-x-2">
                          <MessageCircle className="w-4 h-4" />
                          <span>Message</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-muted-foreground mb-4">{user.bio || "No bio added yet."}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center space-x-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{user.college}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-muted-foreground">
                    <BookOpen className="w-4 h-4" />
                    <span>{user.department}</span>
                  </div>
                  <button className="flex items-center space-x-2 hover:text-primary transition-colors text-left">
                    <Users className="w-4 h-4" />
                    <span>
                      <strong>{user.followers}</strong> Followers
                    </span>
                  </button>
                  <button className="flex items-center space-x-2 hover:text-primary transition-colors text-left">
                    <Users className="w-4 h-4" />
                    <span>
                      <strong>{user.following}</strong> Following
                    </span>
                  </button>
                  {!!user.email && (
                    <div className="col-span-2 md:col-span-4 flex items-center space-x-2 text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{user.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {isOwnProfile && editingProfile && (
          <Card className="mb-8">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-lg font-semibold">Edit My Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  placeholder="Full name"
                  value={profileForm.name}
                  onChange={(e) => handleProfileChange("name", e.target.value)}
                />
                <Input
                  placeholder="College"
                  value={profileForm.college}
                  onChange={(e) => handleProfileChange("college", e.target.value)}
                />
                <Input
                  placeholder="Department"
                  value={profileForm.department}
                  onChange={(e) => handleProfileChange("department", e.target.value)}
                />
                <Input
                  placeholder="Semester"
                  value={profileForm.semester}
                  onChange={(e) => handleProfileChange("semester", e.target.value)}
                />
                <Input
                  placeholder="Year"
                  value={profileForm.year}
                  onChange={(e) => handleProfileChange("year", e.target.value)}
                />
                <Input
                  placeholder="Avatar URL"
                  value={profileForm.avatar}
                  onChange={(e) => handleProfileChange("avatar", e.target.value)}
                />
              </div>
              <Textarea
                placeholder="Bio"
                value={profileForm.bio}
                onChange={(e) => handleProfileChange("bio", e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingProfile(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProfile} disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Content Tabs */}
        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList>
            <TabsTrigger value="posts">
              Posts
              <span className="ml-2 text-xs">({posts.length})</span>
            </TabsTrigger>
            <TabsTrigger value="resources">
              Resources
              <span className="ml-2 text-xs">({resources.length})</span>
            </TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-6">
            {loading ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">Loading posts...</p>
              </Card>
            ) : posts.length > 0 ? (
              posts.map((post) => <PostCard key={post.id} post={post} />)
            ) : (
              <Card className="p-12 text-center">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No posts yet</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            {loading ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">Loading uploads...</p>
              </Card>
            ) : resources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resources.map((resource) => (
                  <Card key={resource.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{resource.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {resource.subject} - {resource.type}
                          </p>
                        </div>
                        <Badge variant="secondary">{(resource.privacy || "public").toUpperCase()}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Uploaded by: {resource.uploadedBy.name}</p>
                        <p>Downloads: {resource.downloads}</p>
                        {resource.fileName && <p>File: {resource.fileName}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleDownload(resource)}>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                        <Link to={`/resource/${resource.id}`}>
                          <Button size="sm" variant="outline">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Open
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No resources shared yet</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                    <h3 className="font-semibold mb-2">Bio</h3>
                    <p className="text-muted-foreground">
                      {user.bio || "No bio available"}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2">Education</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <BookOpen className="w-4 h-4" />
                        <span>{user.department}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{user.college}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Stats</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Posts</span>
                        <span className="font-medium">{posts.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Resources</span>
                        <span className="font-medium">{resources.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Followers</span>
                        <span className="font-medium">{user.followers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Following</span>
                        <span className="font-medium">{user.following}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
