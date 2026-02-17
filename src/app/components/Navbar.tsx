import { Link, useLocation } from "react-router";
import { Bell, MessageCircle, User, Moon, Sun, Home, BookOpen, Users, Settings, Menu, X, Bookmark, Clock, LogOut, Upload } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import NotificationPanel from "./NotificationPanel";
import SearchBar from "./SearchBar";
import { useState } from "react";
import { mockUsers } from "../data/mockData";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { userRole, currentUser, logout } = useAuth();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeUser = currentUser ?? mockUsers[0];

  const getNavLinks = () => {
    const baseLinks = [
      { to: "/social", label: "Social", icon: Users },
      { to: "/upload", label: "Upload", icon: Upload },
      { to: "/messages", label: "Messages", icon: MessageCircle },
      { to: "/saved", label: "Saved", icon: Bookmark },
      { to: "/activity", label: "Activity", icon: Clock },
    ];

    if (userRole === "student") {
      return [{ to: "/student", label: "Dashboard", icon: Home }, ...baseLinks];
    } else if (userRole === "teacher") {
      return [
        { to: "/teacher", label: "Dashboard", icon: Home },
        { to: "/teacher/classroom", label: "Classroom", icon: BookOpen },
        ...baseLinks,
      ];
    } else if (userRole === "admin") {
      return [
        { to: "/admin", label: "Admin", icon: Settings },
        ...baseLinks,
      ];
    }
    return baseLinks;
  };

  const navLinks = getNavLinks();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setShowNotifications(false);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/social" className="flex items-center space-x-2 flex-shrink-0">
              <BookOpen className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold text-foreground hidden sm:inline">CampusShare</span>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden lg:block flex-1 max-w-md mx-8">
              <SearchBar placeholder="Search people, resources..." />
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </Button>

              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="rounded-full relative"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full animate-pulse" />
                </Button>
                {showNotifications && (
                  <NotificationPanel onClose={() => setShowNotifications(false)} />
                )}
              </div>

              {/* User Menu */}
              <Link to={`/profile/${activeUser.id}`}>
                <Avatar className="w-9 h-9 border-2 border-primary cursor-pointer hover:border-primary/80 transition-colors">
                  <AvatarImage src={activeUser.avatar} alt={activeUser.name} />
                  <AvatarFallback>
                    <User className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
              </Link>

              <Link to="/login">
                <Button variant="outline" size="sm" onClick={handleLogout} className="hidden sm:inline-flex">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </Link>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden rounded-full"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card">
            {/* Mobile Search */}
            <div className="px-4 py-3 border-b border-border">
              <SearchBar placeholder="Search..." />
            </div>
            
            <div className="px-4 py-2 space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              <Link
                to="/login"
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg text-foreground hover:bg-accent transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-lg">
        <div className="flex items-center justify-around py-2">
          {navLinks.slice(0, 4).map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs mt-1">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
