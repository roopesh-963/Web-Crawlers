import { useParams } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { Users, FileText, Calendar, Bell, Settings } from "lucide-react";
import { mockClasses, mockResources } from "../data/mockData";
import ResourceCard from "../components/ResourceCard";
import { motion } from "motion/react";

export default function ClassPage() {
  const { id } = useParams();
  const classItem = mockClasses.find((c) => c.id === id) || mockClasses[0];
  const classResources = mockResources.slice(0, 3);

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Class Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-8 overflow-hidden">
            {classItem.thumbnail && (
              <div className="h-48 overflow-hidden">
                <img
                  src={classItem.thumbnail}
                  alt={classItem.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-4 md:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h1 className="text-3xl font-bold">{classItem.name}</h1>
                    <Badge>{classItem.subject}</Badge>
                  </div>

                  <p className="text-muted-foreground mb-4">
                    {classItem.description}
                  </p>

                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center space-x-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage
                          src={classItem.teacher.avatar}
                          alt={classItem.teacher.name}
                        />
                        <AvatarFallback>
                          {classItem.teacher.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{classItem.teacher.name}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{classItem.students} students</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-2">
                  <Button className="space-x-2">
                    <Bell className="w-4 h-4" />
                    <span>Enable Notifications</span>
                  </Button>
                  <Button variant="outline" className="space-x-2">
                    <Settings className="w-4 h-4" />
                    <span>Class Settings</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Class Content */}
        <Tabs defaultValue="stream" className="space-y-6">
          <TabsList>
            <TabsTrigger value="stream">Stream</TabsTrigger>
            <TabsTrigger value="classwork">Classwork</TabsTrigger>
            <TabsTrigger value="people">People</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="stream" className="space-y-6">
            {/* Announcements */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Announcements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    title: "Assignment 3 Due Date Extended",
                    content: "The deadline for Assignment 3 has been extended to next Monday. Make sure to submit your work on time.",
                    date: "2 days ago",
                  },
                  {
                    title: "Mid-term Exam Schedule",
                    content: "The mid-term examination will be held next week. Please review all materials covered so far.",
                    date: "5 days ago",
                  },
                  {
                    title: "New Study Materials Available",
                    content: "I've uploaded additional study materials in the Resources section. Check them out!",
                    date: "1 week ago",
                  },
                ].map((announcement, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage
                          src={classItem.teacher.avatar}
                          alt={classItem.teacher.name}
                        />
                        <AvatarFallback>
                          {classItem.teacher.name[0]}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold">{classItem.teacher.name}</p>
                          <span className="text-xs text-muted-foreground">
                            {announcement.date}
                          </span>
                        </div>
                        <h4 className="font-medium mb-1">{announcement.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {announcement.content}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="classwork" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Assignments</CardTitle>
                  <Button>Create Assignment</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    {
                      title: "Assignment 3: Neural Networks",
                      due: "Feb 24, 2026",
                      submissions: 45,
                      total: 156,
                    },
                    {
                      title: "Assignment 2: Decision Trees",
                      due: "Feb 17, 2026",
                      submissions: 142,
                      total: 156,
                    },
                    {
                      title: "Assignment 1: Linear Regression",
                      due: "Feb 10, 2026",
                      submissions: 156,
                      total: 156,
                    },
                  ].map((assignment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <FileText className="w-8 h-8 text-primary" />
                        <div>
                          <h4 className="font-medium">{assignment.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Due: {assignment.due}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {assignment.submissions}/{assignment.total}
                        </p>
                        <p className="text-xs text-muted-foreground">Submissions</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="people" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Teacher</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage
                      src={classItem.teacher.avatar}
                      alt={classItem.teacher.name}
                    />
                    <AvatarFallback>{classItem.teacher.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{classItem.teacher.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {classItem.teacher.department}
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    Message
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Students ({classItem.students})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[...Array(5)].map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={`https://images.unsplash.com/photo-${1500000000000 + index * 1000000}?w=100&h=100&fit=crop`}
                            alt="Student"
                          />
                          <AvatarFallback>S{index + 1}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">Student {index + 1}</p>
                          <p className="text-sm text-muted-foreground">
                            student{index + 1}@university.edu
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost">
                        Message
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Class Resources</h2>
              <Button>Upload Resource</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classResources.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
