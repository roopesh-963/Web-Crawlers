import { Users, BookOpen, FileText, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Button } from "../components/ui/button";
import ResourceCard from "../components/ResourceCard";
import { mockResources, mockClasses } from "../data/mockData";
import { Link } from "react-router";

export default function TeacherDashboard() {
  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl mb-2">Welcome, Dr. Chen! 👨‍🏫</h1>
            <p className="text-muted-foreground">
              Manage your classes and engage with your students
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Link to="/teacher/classroom?tab=classwork">
              <Button variant="outline">Create Assignment</Button>
            </Link>
            <Link to="/teacher/classroom">
              <Button>Open Classroom</Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Students
              </CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">312</div>
              <p className="text-xs text-muted-foreground mt-1">Across all classes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Classes
              </CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground mt-1">This semester</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Assignments
              </CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground mt-1">Pending review</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Resources Shared
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45</div>
              <p className="text-xs text-muted-foreground mt-1">This semester</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="classes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="classes">My Classes</TabsTrigger>
            <TabsTrigger value="classroom">Classroom</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="resources">My Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="classroom" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Classroom Workspace</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Use the classroom workspace to post announcements, create assignments,
                  and manage students like Google Classroom.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link to="/teacher/classroom">
                    <Button>Go to Classroom</Button>
                  </Link>
                  <Link to="/teacher/classroom?tab=classwork">
                    <Button variant="outline">Create Assignment</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="classes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockClasses.map((classItem) => (
                <Link key={classItem.id} to={`/class/${classItem.id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1">
                    {classItem.thumbnail && (
                      <div className="h-32 overflow-hidden">
                        <img
                          src={classItem.thumbnail}
                          alt={classItem.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">{classItem.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {classItem.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {classItem.students} students
                        </span>
                        <Button size="sm" variant="outline">
                          Manage
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      student: "Sarah Johnson",
                      assignment: "ML Project Final Report",
                      class: "Machine Learning",
                      submitted: "2h ago",
                      status: "Pending",
                    },
                    {
                      student: "James Wilson",
                      assignment: "Quantum Physics Lab 5",
                      class: "Quantum Physics",
                      submitted: "5h ago",
                      status: "Pending",
                    },
                    {
                      student: "Emily Rodriguez",
                      assignment: "Calculus Problem Set 4",
                      class: "Advanced Calculus",
                      submitted: "1d ago",
                      status: "Reviewed",
                    },
                  ].map((submission, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                    >
                      <div>
                        <h4 className="font-medium mb-1">{submission.student}</h4>
                        <p className="text-sm text-muted-foreground mb-1">
                          {submission.assignment}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {submission.class} · {submission.submitted}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            submission.status === "Pending"
                              ? "bg-warning/20 text-warning"
                              : "bg-success/20 text-success"
                          }`}
                        >
                          {submission.status}
                        </span>
                        {submission.status === "Pending" && (
                          <Button size="sm">Review</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resources" className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">My Shared Resources</h2>
              <Button>Upload Resource</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockResources.slice(0, 3).map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
