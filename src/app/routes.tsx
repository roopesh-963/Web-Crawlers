import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import SocialFeed from "./pages/SocialFeed";
import AdminDashboard from "./pages/AdminDashboard";
import MessagesPage from "./pages/MessagesPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import SavedPage from "./pages/SavedPage";
import ActivityPage from "./pages/ActivityPage";
import ResourceDetailPage from "./pages/ResourceDetailPage";
import ClassPage from "./pages/ClassPage";
import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import SignupPage from "./pages/signuppage";
import UploadPage from "./pages/upload";
import TeacherClassroomPage from "./pages/TeacherClassroomPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignupPage },
      { path: "student", Component: StudentDashboard },
      { path: "teacher", Component: TeacherDashboard },
      { path: "social", Component: SocialFeed },
      { path: "admin", Component: AdminDashboard },
      { path: "messages", Component: MessagesPage },
      { path: "notifications", Component: NotificationsPage },
      { path: "profile/:id", Component: ProfilePage },
      { path: "saved", Component: SavedPage },
      { path: "activity", Component: ActivityPage },
      { path: "resource/:id", Component: ResourceDetailPage },
      { path: "class/:id", Component: ClassPage },
      { path: "upload", Component: UploadPage },
      { path: "teacher/classroom", Component: TeacherClassroomPage },
    ],
  },
]);
