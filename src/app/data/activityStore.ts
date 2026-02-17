import type { Activity, User } from "./mockData";

const ACTIVITIES_KEY = "campusshare_live_activities";
export const ACTIVITY_UPDATED_EVENT = "campusshare:activity-updated";

type ActivityType = Activity["type"];

type ActivityMap = Record<string, StoredActivity[]>;

export type StoredActivity = {
  id: string;
  userId: string;
  user: User;
  type: ActivityType;
  content: string;
  link?: string;
  createdAtMs: number;
};

type AddActivityInput = {
  user: User;
  type: ActivityType;
  content: string;
  link?: string;
};

function normalizeUser(user: User): User {
  return {
    id: String(user.id || ""),
    name: user.name || "Unknown user",
    avatar: user.avatar || "",
    college: user.college || "",
    department: user.department || "",
    role: user.role || "student",
    email: user.email,
    semester: user.semester,
    year: user.year,
    bio: user.bio,
    followers: Number(user.followers || 0),
    following: Number(user.following || 0),
    isFollowing: user.isFollowing,
  };
}

function readStore(): ActivityMap {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(ACTIVITIES_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as ActivityMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(value: ActivityMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(value));
}

function emitActivityUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ACTIVITY_UPDATED_EVENT));
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatRelativeTime(createdAtMs: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - createdAtMs) / 1000));
  if (diffSeconds < 60) return "Just now";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(createdAtMs).toLocaleDateString();
}

export function getActivities(userId?: string | null): Activity[] {
  if (typeof window === "undefined") return [];
  const store = readStore();
  const records: StoredActivity[] = userId
    ? store[String(userId)] || []
    : Object.values(store).flat();

  return records
    .slice()
    .sort((a, b) => b.createdAtMs - a.createdAtMs)
    .map((item) => ({
      id: item.id,
      user: item.user,
      type: item.type,
      content: item.content,
      link: item.link,
      timestamp: formatRelativeTime(item.createdAtMs),
    }));
}

export function addActivity(input: AddActivityInput) {
  if (typeof window === "undefined") return;
  if (!input?.user?.id || !input.content?.trim()) return;

  const normalizedUser = normalizeUser(input.user);
  const userKey = String(normalizedUser.id);
  const store = readStore();
  const userRecords = store[userKey] || [];

  const nextRecord: StoredActivity = {
    id: makeId(),
    userId: userKey,
    user: normalizedUser,
    type: input.type,
    content: input.content.trim(),
    link: input.link,
    createdAtMs: Date.now(),
  };

  store[userKey] = [nextRecord, ...userRecords].slice(0, 200);
  writeStore(store);
  emitActivityUpdated();
}

export function clearActivities(userId?: string | null) {
  if (typeof window === "undefined") return;
  if (!userId) {
    window.localStorage.removeItem(ACTIVITIES_KEY);
    emitActivityUpdated();
    return;
  }

  const store = readStore();
  delete store[String(userId)];
  writeStore(store);
  emitActivityUpdated();
}
