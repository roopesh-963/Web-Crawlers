import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Calendar, Download, FileText, Share2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Separator } from "../components/ui/separator";
import { Textarea } from "../components/ui/textarea";
import { useAuth } from "../contexts/AuthContext";
import type { Resource } from "../data/mockData";
import { API_BASE_URL, apiRequest } from "../lib/api";
import { addActivity } from "../data/activityStore";

type Review = {
  resourceId: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
};

export default function ResourceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, token } = useAuth();
  const [resource, setResource] = useState<Resource | null>(null);
  const [relatedResources, setRelatedResources] = useState<Resource[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [editData, setEditData] = useState({
    title: "",
    subject: "",
    description: "",
    semester: "",
    branch: "",
    yearBatch: "",
    privacy: "public",
    tags: "",
  });

  const isOwner = useMemo(
    () => !!resource && !!currentUser && String(resource.uploadedBy.id) === String(currentUser.id),
    [resource, currentUser]
  );

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [resourceRes, reviewRes, relatedRes] = await Promise.all([
          apiRequest<{ resource: Resource }>(`/resources/${id}`, {}, token),
          apiRequest<{ reviews: Review[]; averageRating: number }>(`/resources/${id}/reviews`, {}, token),
          apiRequest<{ resources: Resource[] }>(`/resources?sort=latest`, {}, token),
        ]);
        if (!mounted) return;
        setResource(resourceRes.resource);
        setReviews(reviewRes.reviews || []);
        setAverageRating(reviewRes.averageRating || 0);
        setRelatedResources((relatedRes.resources || []).filter((r) => r.id !== id).slice(0, 3));
        setEditData({
          title: resourceRes.resource.title || "",
          subject: resourceRes.resource.subject || "",
          description: resourceRes.resource.description || "",
          semester: resourceRes.resource.semester || "",
          branch: resourceRes.resource.branch || "",
          yearBatch: resourceRes.resource.yearBatch || "",
          privacy: resourceRes.resource.privacy || "public",
          tags: (resourceRes.resource.tags || []).join(", "),
        });
      } catch (error: any) {
        toast.error(error?.message || "Failed to load resource");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id, token]);

  const handleDownload = async () => {
    if (!id) return;
    try {
      const response = await fetch(`${API_BASE_URL}/resources/${id}/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const fileName =
        response.headers
          .get("content-disposition")
          ?.split("filename=")[1]
          ?.replace(/"/g, "") || "resource-file";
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
          content: `downloaded resource: ${resource?.title || "resource"}`,
          link: `/resource/${id}`,
        });
      }
    } catch {
      toast.error("Download failed");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleSaveEdit = async () => {
    if (!id || !token) return;
    try {
      const res = await apiRequest<{ resource: Resource }>(
        `/resources/${id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            title: editData.title,
            subject: editData.subject,
            description: editData.description,
            semester: editData.semester,
            branch: editData.branch,
            yearBatch: editData.yearBatch,
            privacy: editData.privacy,
            tags: editData.tags,
          }),
        },
        token
      );
      setResource(res.resource);
      setIsEditing(false);
      toast.success("Resource updated");
    } catch (error: any) {
      toast.error(error?.message || "Update failed");
    }
  };

  const handleDelete = async () => {
    if (!id || !token) return;
    try {
      await apiRequest(`/resources/${id}`, { method: "DELETE" }, token);
      toast.success("Resource deleted");
      navigate("/student?tab=resources");
    } catch (error: any) {
      toast.error(error?.message || "Delete failed");
    }
  };

  const handleReviewSubmit = async () => {
    if (!id || !token) {
      toast.error("Please login to review");
      return;
    }
    try {
      const res = await apiRequest<{ averageRating: number }>(
        `/resources/${id}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({ rating: reviewRating, review: reviewText }),
        },
        token
      );
      setAverageRating(res.averageRating || averageRating);
      const next = await apiRequest<{ reviews: Review[] }>(`/resources/${id}/reviews`, {}, token);
      setReviews(next.reviews || []);
      toast.success("Review saved");
    } catch (error: any) {
      toast.error(error?.message || "Review failed");
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-muted-foreground">Loading resource...</div>;
  }

  if (!resource) {
    return (
      <div className="p-8">
        <Card className="max-w-xl mx-auto">
          <CardContent className="p-6 text-center">
            <p className="font-semibold mb-2">Resource not found</p>
            <Link to="/student">
              <Button>Back</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Badge>{resource.type}</Badge>
                  <Badge variant="secondary">{(resource.privacy ?? "public").toUpperCase()}</Badge>
                </div>
                <h1 className="text-2xl font-bold">{resource.title}</h1>
                <p className="text-muted-foreground">{resource.description}</p>
                <p className="text-sm">Average Rating: {averageRating ? averageRating.toFixed(1) : "N/A"} / 5</p>
                <Separator />
                <div className="flex items-center justify-between">
                  <Link to={`/profile/${resource.uploadedBy.id}`} className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={resource.uploadedBy.avatar} alt={resource.uploadedBy.name} />
                      <AvatarFallback>{resource.uploadedBy.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{resource.uploadedBy.name}</p>
                      <p className="text-sm text-muted-foreground">{resource.uploadedBy.college}</p>
                    </div>
                  </Link>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{resource.uploadedAt}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleDownload} className="space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </Button>
                  <Button variant="outline" onClick={handleShare} className="space-x-2">
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </Button>
                  {isOwner && (
                    <>
                      <Button variant="outline" onClick={() => setIsEditing((v) => !v)}>
                        {isEditing ? "Cancel Edit" : "Edit Resource"}
                      </Button>
                      <Button variant="destructive" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {isOwner && isEditing && (
              <Card>
                <CardHeader>
                  <CardTitle>Edit Resource</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input value={editData.title} onChange={(e) => setEditData((p) => ({ ...p, title: e.target.value }))} placeholder="Title" />
                  <Input value={editData.subject} onChange={(e) => setEditData((p) => ({ ...p, subject: e.target.value }))} placeholder="Subject" />
                  <Textarea value={editData.description} onChange={(e) => setEditData((p) => ({ ...p, description: e.target.value }))} placeholder="Description" />
                  <div className="grid grid-cols-2 gap-3">
                    <Input value={editData.semester} onChange={(e) => setEditData((p) => ({ ...p, semester: e.target.value }))} placeholder="Semester" />
                    <Input value={editData.branch} onChange={(e) => setEditData((p) => ({ ...p, branch: e.target.value }))} placeholder="Branch" />
                    <Input value={editData.yearBatch} onChange={(e) => setEditData((p) => ({ ...p, yearBatch: e.target.value }))} placeholder="Year" />
                    <Input value={editData.privacy} onChange={(e) => setEditData((p) => ({ ...p, privacy: e.target.value }))} placeholder="public/private" />
                  </div>
                  <Input value={editData.tags} onChange={(e) => setEditData((p) => ({ ...p, tags: e.target.value }))} placeholder="Tags comma separated" />
                  <Button onClick={handleSaveEdit}>Save Changes</Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Rate & Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button key={rating} onClick={() => setReviewRating(rating)} type="button">
                      <Star className={`w-5 h-5 ${rating <= reviewRating ? "fill-amber-400 text-amber-500" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
                <Textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Write your review" />
                <Button onClick={handleReviewSubmit}>Submit Review</Button>
                <Separator />
                <div className="space-y-3">
                  {reviews.map((review) => (
                    <div key={`${review.resourceId}-${review.userId}`} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{review.userName}</p>
                        <p className="text-sm">{review.rating}/5</p>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{review.review || "No comment"}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subject</span><span className="font-medium">{resource.subject}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Semester</span><span className="font-medium">{resource.semester ?? "-"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Branch</span><span className="font-medium">{resource.branch ?? "-"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Year</span><span className="font-medium">{resource.yearBatch ?? "-"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Privacy</span><span className="font-medium">{resource.privacy ?? "public"}</span></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Related Resources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {relatedResources.map((related) => (
                  <Link key={related.id} to={`/resource/${related.id}`} className="block p-3 rounded-lg border border-border hover:bg-accent transition-colors">
                    <div className="flex items-start space-x-3">
                      <FileText className="w-8 h-8 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-2 mb-1">{related.title}</p>
                        <p className="text-xs text-muted-foreground">{related.uploadedBy.name}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
