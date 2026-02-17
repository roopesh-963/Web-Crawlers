import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Bell, BookOpen, Calendar, Plus, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Textarea } from "../components/ui/textarea";
import { mockClasses } from "../data/mockData";

type Classroom = {
  id: string;
  name: string;
  subject: string;
  description: string;
  students: number;
};

type StreamPost = {
  id: string;
  classId: string;
  title: string;
  content: string;
  date: string;
};

type Assignment = {
  id: string;
  classId: string;
  title: string;
  instructions: string;
  dueDate: string;
  totalStudents: number;
  submittedCount: number;
};

export default function TeacherClassroomPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "classwork" ? "classwork" : "stream";
  const [activeTab, setActiveTab] = useState<"stream" | "classwork" | "people">(initialTab);

  const [classes, setClasses] = useState<Classroom[]>(
    mockClasses.map((c) => ({
      id: c.id,
      name: c.name,
      subject: c.subject,
      description: c.description,
      students: c.students,
    }))
  );

  const [activeClassId, setActiveClassId] = useState(classes[0]?.id ?? "");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");

  const [classForm, setClassForm] = useState({
    name: "",
    subject: "",
    description: "",
    students: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    instructions: "",
    dueDate: "",
  });

  const [streamPosts, setStreamPosts] = useState<StreamPost[]>([
    {
      id: "s1",
      classId: classes[0]?.id ?? "",
      title: "Welcome to the class",
      content: "Please read the syllabus and be ready for next week discussion.",
      date: "Today",
    },
    {
      id: "s2",
      classId: classes[0]?.id ?? "",
      title: "Class update",
      content: "Quiz 1 schedule is posted in classwork.",
      date: "Yesterday",
    },
  ]);

  const [assignments, setAssignments] = useState<Assignment[]>([
    {
      id: "a1",
      classId: classes[0]?.id ?? "",
      title: "Week 2 Problem Set",
      instructions: "Solve all problems from chapter 2.",
      dueDate: "2026-02-24",
      totalStudents: classes[0]?.students ?? 0,
      submittedCount: 64,
    },
    {
      id: "a2",
      classId: classes[0]?.id ?? "",
      title: "Mini Project Proposal",
      instructions: "Submit a one-page proposal for your project idea.",
      dueDate: "2026-02-27",
      totalStudents: classes[0]?.students ?? 0,
      submittedCount: 28,
    },
  ]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) ?? classes[0],
    [activeClassId, classes]
  );

  const streamForClass = streamPosts.filter((post) => post.classId === activeClassId);
  const assignmentsForClass = assignments.filter((assignment) => assignment.classId === activeClassId);

  const handlePostAnnouncement = () => {
    if (!announcementTitle.trim() || !announcementContent.trim() || !activeClassId) {
      toast.error("Add title and content before posting.");
      return;
    }

    setStreamPosts((prev) => [
      {
        id: `s-${Date.now()}`,
        classId: activeClassId,
        title: announcementTitle.trim(),
        content: announcementContent.trim(),
        date: "Just now",
      },
      ...prev,
    ]);
    setAnnouncementTitle("");
    setAnnouncementContent("");
    toast.success("Announcement posted.");
  };

  const handleCreateClassroom = () => {
    if (!classForm.name.trim() || !classForm.subject.trim() || !classForm.description.trim()) {
      toast.error("Fill name, subject, and description.");
      return;
    }

    const studentCount = Number.parseInt(classForm.students || "0", 10);
    const newClass: Classroom = {
      id: `class-${Date.now()}`,
      name: classForm.name.trim(),
      subject: classForm.subject.trim(),
      description: classForm.description.trim(),
      students: Number.isNaN(studentCount) ? 0 : Math.max(0, studentCount),
    };

    setClasses((prev) => [newClass, ...prev]);
    setActiveClassId(newClass.id);
    setClassForm({ name: "", subject: "", description: "", students: "" });
    toast.success("Classroom created.");
  };

  const handleCreateAssignment = () => {
    if (!activeClassId || !selectedClass) {
      toast.error("Select a class first.");
      return;
    }
    if (!assignmentForm.title.trim() || !assignmentForm.dueDate) {
      toast.error("Assignment title and due date are required.");
      return;
    }

    const newAssignment: Assignment = {
      id: `a-${Date.now()}`,
      classId: activeClassId,
      title: assignmentForm.title.trim(),
      instructions: assignmentForm.instructions.trim(),
      dueDate: assignmentForm.dueDate,
      totalStudents: selectedClass.students,
      submittedCount: 0,
    };

    setAssignments((prev) => [newAssignment, ...prev]);
    setAssignmentForm({ title: "", instructions: "", dueDate: "" });
    toast.success("Assignment created.");
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Teacher Classroom</h1>
            <p className="text-muted-foreground">
              Manage classes, assignments, and announcements in one place
            </p>
          </div>
          <Link to="/teacher">
            <Button variant="outline">Back to Teacher Dashboard</Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>My Classes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {classes.map((classItem) => (
                <button
                  key={classItem.id}
                  onClick={() => setActiveClassId(classItem.id)}
                  className={`text-left rounded-lg border p-4 transition-colors ${
                    activeClassId === classItem.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-accent"
                  }`}
                >
                  <p className="font-semibold">{classItem.name}</p>
                  <p className="text-sm text-muted-foreground">{classItem.subject}</p>
                  <p className="text-sm mt-2">{classItem.students} students</p>
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-border p-4 space-y-3">
              <p className="font-medium">Create Classroom</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  placeholder="Class name"
                  value={classForm.name}
                  onChange={(e) => setClassForm((prev) => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  placeholder="Subject"
                  value={classForm.subject}
                  onChange={(e) => setClassForm((prev) => ({ ...prev, subject: e.target.value }))}
                />
              </div>
              <Textarea
                placeholder="Class description"
                value={classForm.description}
                onChange={(e) => setClassForm((prev) => ({ ...prev, description: e.target.value }))}
              />
              <div className="flex flex-col md:flex-row gap-3 md:items-center">
                <Input
                  type="number"
                  min="0"
                  placeholder="Student count (optional)"
                  value={classForm.students}
                  onChange={(e) => setClassForm((prev) => ({ ...prev, students: e.target.value }))}
                  className="md:max-w-xs"
                />
                <Button onClick={handleCreateClassroom}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Classroom
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xl font-semibold">{selectedClass?.name}</p>
              <p className="text-sm text-muted-foreground">{selectedClass?.description}</p>
              <div className="flex items-center gap-2">
                <Badge>{selectedClass?.subject}</Badge>
                <span className="text-sm text-muted-foreground">
                  {selectedClass?.students} students
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline">
                <Bell className="w-4 h-4 mr-2" />
                Notify
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "stream" | "classwork" | "people")} className="space-y-4">
          <TabsList>
            <TabsTrigger value="stream">Stream</TabsTrigger>
            <TabsTrigger value="classwork">Classwork</TabsTrigger>
            <TabsTrigger value="people">People</TabsTrigger>
          </TabsList>

          <TabsContent value="stream" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Post Announcement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  placeholder="Announcement title"
                />
                <Textarea
                  value={announcementContent}
                  onChange={(e) => setAnnouncementContent(e.target.value)}
                  placeholder="Write announcement details..."
                />
                <Button onClick={handlePostAnnouncement}>
                  <Send className="w-4 h-4 mr-2" />
                  Post
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Posts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {streamForClass.length === 0 && (
                  <p className="text-sm text-muted-foreground">No posts yet for this class.</p>
                )}
                {streamForClass.map((post) => (
                  <div key={post.id} className="rounded-lg border border-border p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{post.title}</p>
                      <span className="text-xs text-muted-foreground">{post.date}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{post.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="classwork" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Create Assignment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  placeholder="Assignment title"
                  value={assignmentForm.title}
                  onChange={(e) =>
                    setAssignmentForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
                <Textarea
                  placeholder="Instructions (optional)"
                  value={assignmentForm.instructions}
                  onChange={(e) =>
                    setAssignmentForm((prev) => ({ ...prev, instructions: e.target.value }))
                  }
                />
                <div className="flex flex-col md:flex-row gap-3 md:items-center">
                  <Input
                    type="date"
                    value={assignmentForm.dueDate}
                    onChange={(e) =>
                      setAssignmentForm((prev) => ({ ...prev, dueDate: e.target.value }))
                    }
                    className="md:max-w-xs"
                  />
                  <Button onClick={handleCreateAssignment}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Assignment
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assignments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {assignmentsForClass.length === 0 && (
                  <p className="text-sm text-muted-foreground">No assignments yet for this class.</p>
                )}
                {assignmentsForClass.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="rounded-lg border border-border p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">{assignment.title}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <span className="inline-flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {assignment.dueDate}
                        </span>
                        <span className="inline-flex items-center">
                          <BookOpen className="w-4 h-4 mr-1" />
                          {assignment.submittedCount}/{assignment.totalStudents} submitted
                        </span>
                      </div>
                      {assignment.instructions && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {assignment.instructions}
                        </p>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      Review
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="people">
            <Card>
              <CardHeader>
                <CardTitle>Class Roster</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[...Array(Math.min(selectedClass?.students ?? 0, 12))].map((_, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">Student {index + 1}</p>
                      <p className="text-sm text-muted-foreground">
                        student{index + 1}@campus.edu
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Users className="w-4 h-4 mr-2" />
                      View
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
