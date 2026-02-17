import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../data/mockData";
import { apiRequest, ApiError } from "../lib/api";

interface AuthContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  userRole: "student" | "teacher" | "admin";
  setUserRole: (role: "student" | "teacher" | "admin") => void;
  token: string | null;
  registerStudent: (payload: {
    name: string;
    email: string;
    password: string;
    college: string;
    department: string;
    semester: string;
    year?: string;
    bio?: string;
    avatar?: string;
    role?: "student" | "teacher" | "admin";
  }) => Promise<{ ok: boolean; message?: string }>;
  loginWithEmail: (
    email: string,
    password: string,
    role: "student" | "teacher" | "admin"
  ) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
}

const AUTH_USER_KEY = "campusshare_current_user";
const AUTH_ROLE_KEY = "campusshare_user_role";
const AUTH_TOKEN_KEY = "campusshare_auth_token";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapApiUser(user: any): User {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    college: user.college,
    department: user.department,
    semester: user.semester,
    year: user.year,
    bio: user.bio,
    role: user.role,
    followers: user.followers || 0,
    following: user.following || 0,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });
  const [userRole, setUserRole] = useState<"student" | "teacher" | "admin">(() => {
    const raw = localStorage.getItem(AUTH_ROLE_KEY);
    return raw === "teacher" || raw === "admin" ? raw : "student";
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_KEY));

  useEffect(() => {
    if (currentUser) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    else localStorage.removeItem(AUTH_USER_KEY);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(AUTH_ROLE_KEY, userRole);
  }, [userRole]);

  useEffect(() => {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    apiRequest<{ user: any }>("/auth/me", {}, token)
      .then((res) => {
        const mapped = mapApiUser(res.user);
        setCurrentUser(mapped);
        setUserRole(mapped.role);
      })
      .catch(() => {
        setToken(null);
      });
  }, [token]);

  const registerStudent: AuthContextType["registerStudent"] = async (payload) => {
    try {
      const res = await apiRequest<{ token: string; user: any }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          ...payload,
          profilePicture: payload.avatar,
          role: payload.role || "student",
        }),
      });
      const mapped = mapApiUser(res.user);
      setCurrentUser(mapped);
      setUserRole(mapped.role);
      setToken(res.token);
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Registration failed";
      return { ok: false, message };
    }
  };

  const loginWithEmail: AuthContextType["loginWithEmail"] = async (email, password, role) => {
    try {
      const res = await apiRequest<{ token: string; user: any }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, role }),
      });
      const mapped = mapApiUser(res.user);
      setCurrentUser(mapped);
      setUserRole(mapped.role);
      setToken(res.token);
      return { ok: true };
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Login failed";
      return { ok: false, message };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setUserRole("student");
    setToken(null);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        userRole,
        setUserRole,
        token,
        registerStudent,
        loginWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
