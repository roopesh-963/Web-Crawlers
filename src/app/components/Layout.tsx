import { Outlet, useLocation } from "react-router";
import Navbar from "./Navbar";
import { AuthProvider } from "../contexts/AuthContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { Toaster } from "./ui/sonner";

export default function Layout() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/" || location.pathname === "/login" || location.pathname === "/signup";

  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-background">
            {!isAuthPage && <Navbar />}
            <main className={!isAuthPage ? "pt-16" : ""}>
              <Outlet />
            </main>
            <Toaster />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
