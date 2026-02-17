import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BookOpen } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginWithEmail } = useAuth();
  const [selectedRole, setSelectedRole] = useState<"student" | "teacher" | "admin">("student");
  const [credentials, setCredentials] = useState({
    student: { email: "", password: "" },
    teacher: { email: "", password: "" },
    admin: { email: "", password: "" },
  });

  const handleLogin = async (role: "student" | "teacher" | "admin") => {
    const cred = credentials[role];
    const result = await loginWithEmail(cred.email, cred.password, role);
    if (!result.ok) {
      toast.error(result.message || "Login failed");
      return;
    }

    if (role === "student") navigate("/student");
    else if (role === "teacher") navigate("/teacher");
    else navigate("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-primary rounded-2xl">
              <BookOpen className="w-10 h-10 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-3xl">Welcome to CampusShare</CardTitle>
          <CardDescription>
            Connect, share, and learn with your campus community
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="student" onValueChange={(v) => setSelectedRole(v as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="teacher">Teacher</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="student" className="space-y-4 mt-6">
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Email"
                  value={credentials.student.email}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      student: { ...prev.student, email: e.target.value },
                    }))
                  }
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={credentials.student.password}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      student: { ...prev.student, password: e.target.value },
                    }))
                  }
                />
              </div>
              <Button
                className="w-full"
                onClick={() => handleLogin("student")}
              >
                Sign in as Student
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Access your courses, resources, and connect with peers
              </p>
            </TabsContent>

            <TabsContent value="teacher" className="space-y-4 mt-6">
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Email"
                  value={credentials.teacher.email}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      teacher: { ...prev.teacher, email: e.target.value },
                    }))
                  }
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={credentials.teacher.password}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      teacher: { ...prev.teacher, password: e.target.value },
                    }))
                  }
                />
              </div>
              <Button
                className="w-full"
                onClick={() => handleLogin("teacher")}
              >
                Sign in as Teacher
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Manage your classes, share resources, and engage with students
              </p>
            </TabsContent>

            <TabsContent value="admin" className="space-y-4 mt-6">
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Admin Email"
                  value={credentials.admin.email}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      admin: { ...prev.admin, email: e.target.value },
                    }))
                  }
                />
                <Input
                  type="password"
                  placeholder="Admin Password"
                  value={credentials.admin.password}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      admin: { ...prev.admin, password: e.target.value },
                    }))
                  }
                />
              </div>
              <Button
                className="w-full"
                onClick={() => handleLogin("admin")}
              >
                Sign in as Admin
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Moderate content and manage the platform
              </p>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
