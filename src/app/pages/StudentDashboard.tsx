import { BookOpen, FileText, Search, TrendingUp, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import ResourceCard from "../components/ResourceCard";
import { mockClasses, type Resource } from "../data/mockData";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../lib/api";

type ResourceSort = "latest" | "highest-rated" | "most-popular";
type ResourceFilters = {
  query?: string;
  subject?: string;
  semester?: string;
  type?: string;
  branch?: string;
  yearBatch?: string;
  privacy?: "public" | "private" | "all";
};

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const defaultTab = requestedTab === "resources" || requestedTab === "assignments" ? requestedTab : "classes";

  const [filters, setFilters] = useState<ResourceFilters>({
    query: "",
    subject: "all",
    semester: "all",
    type: "all",
    branch: "all",
    yearBatch: "all",
    privacy: "all",
  });
  const [sort, setSort] = useState<ResourceSort>("latest");
  const [resources, setResources] = useState<Resource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadResources() {
      setLoadingResources(true);
      try {
        const params = new URLSearchParams();
        if (filters.query) params.set("query", filters.query);
        if (filters.subject && filters.subject !== "all") params.set("subject", filters.subject);
        if (filters.semester && filters.semester !== "all") params.set("semester", filters.semester);
        if (filters.type && filters.type !== "all") params.set("type", filters.type);
        if (filters.branch && filters.branch !== "all") params.set("branch", filters.branch);
        if (filters.yearBatch && filters.yearBatch !== "all") params.set("yearBatch", filters.yearBatch);
        if (filters.privacy && filters.privacy !== "all") params.set("privacy", filters.privacy);
        params.set("sort", sort);

        const token = localStorage.getItem("campusshare_auth_token");
        const data = await apiRequest<{ resources: Resource[] }>(
          `/resources?${params.toString()}`,
          {},
          token
        );
        if (mounted) setResources(data.resources || []);
      } catch {
        if (mounted) setResources([]);
      } finally {
        if (mounted) setLoadingResources(false);
      }
    }
    loadResources();
    return () => {
      mounted = false;
    };
  }, [filters, sort]);
  const myUploads = useMemo(
    () =>
      resources.filter(
        (resource) => currentUser && resource.uploadedBy.id === currentUser.id
      ),
    [resources, currentUser]
  );

  const handleFilterChange = (field: keyof ResourceFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl mb-2">Welcome back, {currentUser?.name ?? "Student"}!</h1>
            <p className="text-muted-foreground">Here&apos;s what&apos;s happening in your courses today</p>
          </div>
          <Link to="/upload">
            <Button>Upload Notes</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">My Classes</CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockClasses.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Active courses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Assignments</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground mt-1">Due this week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Resources Visible</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{resources.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Based on access rules</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Study Groups</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-muted-foreground mt-1">Active groups</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="classes">My Classes</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
          </TabsList>

          <TabsContent value="classes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockClasses.map((classItem) => (
                <Link key={classItem.id} to={`/class/${classItem.id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1">
                    {classItem.thumbnail && (
                      <div className="h-32 overflow-hidden">
                        <img src={classItem.thumbnail} alt={classItem.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-1">{classItem.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{classItem.teacher.name}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{classItem.students} students</span>
                        <span className="text-primary font-medium">{classItem.subject}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resources" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Uploaded Notes</CardTitle>
              </CardHeader>
              <CardContent>
                {myUploads.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No uploads yet. Upload your first note.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myUploads.map((resource) => (
                      <ResourceCard key={`my-${resource.id}`} resource={resource} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Search & Filter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    placeholder="Search by title, subject, tags, keywords"
                    value={filters.query}
                    onChange={(e) => handleFilterChange("query", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  <Select value={filters.subject} onValueChange={(v) => handleFilterChange("subject", v)}>
                    <SelectTrigger><SelectValue placeholder="Subject" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      <SelectItem value="computer science">Computer Science</SelectItem>
                      <SelectItem value="mathematics">Mathematics</SelectItem>
                      <SelectItem value="physics">Physics</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.semester} onValueChange={(v) => handleFilterChange("semester", v)}>
                    <SelectTrigger><SelectValue placeholder="Semester" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Semesters</SelectItem>
                      <SelectItem value="1st semester">1st Semester</SelectItem>
                      <SelectItem value="2nd semester">2nd Semester</SelectItem>
                      <SelectItem value="3rd semester">3rd Semester</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.type} onValueChange={(v) => handleFilterChange("type", v)}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="notes">Notes</SelectItem>
                      <SelectItem value="question-papers">Question Papers</SelectItem>
                      <SelectItem value="solutions">Solutions</SelectItem>
                      <SelectItem value="project-reports">Project Reports</SelectItem>
                      <SelectItem value="study-material">Study Material</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.branch} onValueChange={(v) => handleFilterChange("branch", v)}>
                    <SelectTrigger><SelectValue placeholder="Branch" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Branches</SelectItem>
                      <SelectItem value="computer science">Computer Science</SelectItem>
                      <SelectItem value="electrical engineering">Electrical Engineering</SelectItem>
                      <SelectItem value="mechanical engineering">Mechanical Engineering</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.yearBatch} onValueChange={(v) => handleFilterChange("yearBatch", v)}>
                    <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      <SelectItem value="2026">2026</SelectItem>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.privacy} onValueChange={(v) => handleFilterChange("privacy", v)}>
                    <SelectTrigger><SelectValue placeholder="Privacy" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Privacy</SelectItem>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end">
                  <Select value={sort} onValueChange={(v) => setSort(v as ResourceSort)}>
                    <SelectTrigger className="w-[220px]"><SelectValue placeholder="Sort by" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="latest">Latest uploads</SelectItem>
                      <SelectItem value="highest-rated">Highest rated</SelectItem>
                      <SelectItem value="most-popular">Most popular</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource: Resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
            {loadingResources && <p className="text-sm text-muted-foreground">Loading resources...</p>}
          </TabsContent>

          <TabsContent value="assignments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { title: "Machine Learning Project Submission", class: "Machine Learning", due: "Feb 20, 2026", status: "In Progress" },
                    { title: "Calculus Problem Set 5", class: "Advanced Calculus", due: "Feb 22, 2026", status: "Not Started" },
                    { title: "Physics Lab Report", class: "Quantum Physics", due: "Feb 25, 2026", status: "Not Started" },
                  ].map((assignment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                    >
                      <div>
                        <h4 className="font-medium mb-1">{assignment.title}</h4>
                        <p className="text-sm text-muted-foreground">{assignment.class}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium mb-1">Due: {assignment.due}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            assignment.status === "In Progress"
                              ? "bg-warning/20 text-warning"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {assignment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
