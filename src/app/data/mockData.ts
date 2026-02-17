// Mock Data Types
export interface User {
  id: string;
  name: string;
  avatar: string;
  college: string;
  department: string;
  role: "student" | "teacher" | "admin";
  email?: string;
  semester?: string;
  year?: string;
  bio?: string;
  followers: number;
  following: number;
  isFollowing?: boolean;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  subject: string;
  type:
    | "notes"
    | "assignment"
    | "book"
    | "video"
    | "question-papers"
    | "solutions"
    | "project-reports"
    | "study-material";
  uploadedBy: User;
  uploadedAt: string;
  downloads: number;
  likes: number;
  comments: number;
  averageRating?: number;
  reviewsCount?: number;
  semester?: string;
  branch?: string;
  yearBatch?: string;
  privacy?: "public" | "private";
  section?: "academic" | "social";
  tags?: string[];
  fileName?: string;
  fileType?: string;
  fileDataUrl?: string;
  createdAt?: number;
  thumbnail?: string;
  isBookmarked?: boolean;
  isLiked?: boolean;
}

const UPLOADED_RESOURCES_KEY = "campusshare_uploaded_resources";

export interface Post {
  id: string;
  author: User;
  content: string;
  images?: string[];
  videos?: string[];
  attachments?: {
    url: string;
    fileName: string;
    fileType?: string;
    fileSize?: number;
  }[];
  commentItems?: Comment[];
  createdAt: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  replies?: Comment[];
}

export interface Message {
  id: string;
  sender: User;
  receiver: User;
  content: string;
  timestamp: string;
  read: boolean;
  attachments?: string[];
}

export interface Conversation {
  id: string;
  user: User;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

export interface Notification {
  id: string;
  type: "follower" | "comment" | "like" | "download" | "submission" | "announcement";
  user?: User;
  content: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface Class {
  id: string;
  name: string;
  teacher: User;
  description: string;
  subject: string;
  students: number;
  thumbnail?: string;
}

export interface Activity {
  id: string;
  user: User;
  type: "upload" | "post" | "comment" | "like" | "follow" | "join" | "download" | "save";
  content: string;
  timestamp: string;
  link?: string;
}

// Mock Users
export const mockUsers: User[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    college: "MIT",
    department: "Computer Science",
    role: "student",
    bio: "CS student passionate about AI and Machine Learning",
    followers: 1234,
    following: 567,
  },
  {
    id: "2",
    name: "Dr. Michael Chen",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
    college: "MIT",
    department: "Computer Science",
    role: "teacher",
    bio: "Professor of Computer Science, specializing in Algorithms",
    followers: 5432,
    following: 234,
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
    college: "Stanford",
    department: "Mathematics",
    role: "student",
    followers: 876,
    following: 432,
  },
  {
    id: "4",
    name: "James Wilson",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
    college: "Harvard",
    department: "Physics",
    role: "student",
    followers: 654,
    following: 321,
  },
  {
    id: "5",
    name: "Dr. Lisa Anderson",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
    college: "Stanford",
    department: "Biology",
    role: "teacher",
    followers: 3456,
    following: 145,
  },
];

// Mock Resources
export const mockResources: Resource[] = [
  {
    id: "1",
    title: "Introduction to Machine Learning - Complete Notes",
    description: "Comprehensive notes covering supervised and unsupervised learning algorithms",
    subject: "Computer Science",
    type: "notes",
    uploadedBy: mockUsers[0],
    uploadedAt: "2h ago",
    downloads: 234,
    likes: 145,
    comments: 23,
    thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    title: "Calculus II - Problem Set Solutions",
    description: "Detailed solutions to all problems in Chapter 5",
    subject: "Mathematics",
    type: "assignment",
    uploadedBy: mockUsers[2],
    uploadedAt: "1d ago",
    downloads: 456,
    likes: 289,
    comments: 45,
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=300&fit=crop",
  },
  {
    id: "3",
    title: "Quantum Mechanics Lecture Videos",
    description: "Full semester lecture recordings with timestamps",
    subject: "Physics",
    type: "video",
    uploadedBy: mockUsers[3],
    uploadedAt: "3d ago",
    downloads: 678,
    likes: 456,
    comments: 67,
    thumbnail: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=300&fit=crop",
  },
  {
    id: "4",
    title: "Organic Chemistry Study Guide",
    description: "Essential reactions and mechanisms for exam prep",
    subject: "Chemistry",
    type: "notes",
    uploadedBy: mockUsers[0],
    uploadedAt: "5d ago",
    downloads: 345,
    likes: 234,
    comments: 34,
    thumbnail: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&h=300&fit=crop",
  },
];

function loadUploadedResources(): Resource[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(UPLOADED_RESOURCES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Resource[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const persistedUploadedResources = loadUploadedResources();
if (persistedUploadedResources.length > 0) {
  mockResources.unshift(...persistedUploadedResources);
}

export function addUploadedResource(resource: Resource) {
  const exists = mockResources.some((item) => item.id === resource.id);
  if (!exists) {
    mockResources.unshift(resource);
  }

  if (typeof window === "undefined") return;
  const existing = loadUploadedResources();
  const next = [resource, ...existing.filter((item) => item.id !== resource.id)];
  window.localStorage.setItem(UPLOADED_RESOURCES_KEY, JSON.stringify(next));
}

// Mock Posts
export const mockPosts: Post[] = [
  {
    id: "1",
    author: mockUsers[0],
    content: "Just finished my Machine Learning project! Built a classifier that achieved 95% accuracy. The journey from data collection to model deployment was incredible. Would love to share my experience with anyone interested! 🚀",
    images: ["https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=600&fit=crop"],
    createdAt: "2h ago",
    likes: 145,
    comments: 23,
    shares: 12,
  },
  {
    id: "2",
    author: mockUsers[2],
    content: "Study tip: Use the Pomodoro technique! 25 min focused work + 5 min break. It's been a game-changer for my productivity during finals week.",
    createdAt: "5h ago",
    likes: 234,
    comments: 45,
    shares: 67,
  },
  {
    id: "3",
    author: mockUsers[3],
    content: "Check out this amazing physics simulation I created! It demonstrates quantum tunneling in real-time. Science is beautiful! ⚛️",
    images: [
      "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=600&fit=crop",
    ],
    createdAt: "1d ago",
    likes: 456,
    comments: 78,
    shares: 34,
  },
];

// Mock Comments
export const mockComments: Comment[] = [
  {
    id: "1",
    author: mockUsers[2],
    content: "This is amazing! Could you share more details about your approach?",
    createdAt: "1h ago",
    likes: 12,
    replies: [
      {
        id: "1-1",
        author: mockUsers[0],
        content: "Of course! I used a Random Forest classifier with feature engineering. Happy to explain more!",
        createdAt: "45m ago",
        likes: 5,
      },
    ],
  },
  {
    id: "2",
    author: mockUsers[3],
    content: "Great work! What dataset did you use?",
    createdAt: "30m ago",
    likes: 8,
  },
];

// Mock Conversations
export const mockConversations: Conversation[] = [
  {
    id: "1",
    user: mockUsers[0],
    lastMessage: "Thanks for sharing those notes!",
    timestamp: "5m ago",
    unreadCount: 2,
  },
  {
    id: "2",
    user: mockUsers[1],
    lastMessage: "See you in class tomorrow",
    timestamp: "2h ago",
    unreadCount: 0,
  },
  {
    id: "3",
    user: mockUsers[2],
    lastMessage: "Can we study together?",
    timestamp: "1d ago",
    unreadCount: 1,
  },
];

// Mock Messages
export const mockMessages: Message[] = [
  {
    id: "1",
    sender: mockUsers[0],
    receiver: mockUsers[1],
    content: "Hi! Do you have the lecture slides from yesterday?",
    timestamp: "10:30 AM",
    read: true,
  },
  {
    id: "2",
    sender: mockUsers[1],
    receiver: mockUsers[0],
    content: "Yes! I'll send them to you right now.",
    timestamp: "10:32 AM",
    read: true,
  },
  {
    id: "3",
    sender: mockUsers[0],
    receiver: mockUsers[1],
    content: "Thanks for sharing those notes!",
    timestamp: "10:35 AM",
    read: false,
  },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "follower",
    user: mockUsers[2],
    content: "started following you",
    timestamp: "5m ago",
    read: false,
    link: "/profile/3",
  },
  {
    id: "2",
    type: "like",
    user: mockUsers[3],
    content: "liked your post",
    timestamp: "1h ago",
    read: false,
    link: "/social",
  },
  {
    id: "3",
    type: "comment",
    user: mockUsers[0],
    content: "commented on your resource",
    timestamp: "2h ago",
    read: true,
    link: "/resource/1",
  },
  {
    id: "4",
    type: "announcement",
    content: "New assignment posted in Machine Learning class",
    timestamp: "3h ago",
    read: true,
    link: "/class/1",
  },
  {
    id: "5",
    type: "download",
    user: mockUsers[4],
    content: "downloaded your resource",
    timestamp: "5h ago",
    read: true,
    link: "/resource/2",
  },
];

// Mock Classes
export const mockClasses: Class[] = [
  {
    id: "1",
    name: "Machine Learning",
    teacher: mockUsers[1],
    description: "Introduction to ML algorithms and applications",
    subject: "Computer Science",
    students: 156,
    thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    name: "Advanced Calculus",
    teacher: mockUsers[4],
    description: "Multivariable calculus and differential equations",
    subject: "Mathematics",
    students: 89,
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=300&fit=crop",
  },
  {
    id: "3",
    name: "Quantum Physics",
    teacher: mockUsers[1],
    description: "Fundamentals of quantum mechanics",
    subject: "Physics",
    students: 67,
    thumbnail: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=300&fit=crop",
  },
];

// Mock Activities
export const mockActivities: Activity[] = [
  {
    id: "1",
    user: mockUsers[0],
    type: "upload",
    content: "uploaded a new resource: Introduction to Machine Learning",
    timestamp: "2h ago",
    link: "/resource/1",
  },
  {
    id: "2",
    user: mockUsers[0],
    type: "post",
    content: "created a new post about their ML project",
    timestamp: "2h ago",
    link: "/social",
  },
  {
    id: "3",
    user: mockUsers[2],
    type: "comment",
    content: "commented on a resource",
    timestamp: "5h ago",
    link: "/resource/1",
  },
  {
    id: "4",
    user: mockUsers[3],
    type: "follow",
    content: "started following Sarah Johnson",
    timestamp: "1d ago",
    link: "/profile/1",
  },
  {
    id: "5",
    user: mockUsers[0],
    type: "join",
    content: "joined Machine Learning class",
    timestamp: "2d ago",
    link: "/class/1",
  },
];
