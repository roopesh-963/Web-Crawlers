import type { Resource, User } from "./mockData";
import { mockResources } from "./mockData";

const CUSTOM_RESOURCES_KEY = "campusshare_custom_resources";
const REVIEWS_KEY = "campusshare_resource_reviews";

export type ResourceSort = "latest" | "highest-rated" | "most-popular";

export interface ResourceFilters {
  query?: string;
  subject?: string;
  semester?: string;
  type?: string;
  branch?: string;
  yearBatch?: string;
  privacy?: "public" | "private" | "all";
}

export interface ResourceReview {
  resourceId: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
  updatedAt: number;
}

function normalize(value?: string) {
  return (value ?? "").trim().toLowerCase();
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadCustomResources(): Resource[] {
  if (typeof window === "undefined") return [];
  return safeParse<Resource[]>(window.localStorage.getItem(CUSTOM_RESOURCES_KEY), []);
}

function saveCustomResources(resources: Resource[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOM_RESOURCES_KEY, JSON.stringify(resources));
}

function loadAllReviews(): ResourceReview[] {
  if (typeof window === "undefined") return [];
  return safeParse<ResourceReview[]>(window.localStorage.getItem(REVIEWS_KEY), []);
}

function saveAllReviews(reviews: ResourceReview[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

function dedupeResources(resources: Resource[]): Resource[] {
  const seen = new Set<string>();
  const out: Resource[] = [];
  for (const resource of resources) {
    if (seen.has(resource.id)) continue;
    seen.add(resource.id);
    out.push(resource);
  }
  return out;
}

export function canAccessResource(resource: Resource, user: User | null): boolean {
  if ((resource.privacy ?? "public") === "public") return true;
  if (!user) return false;
  return normalize(resource.uploadedBy.college) === normalize(user.college);
}

export function getAllResources(): Resource[] {
  const custom = loadCustomResources();
  return dedupeResources([...custom, ...mockResources]).sort(
    (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
  );
}

export function getResourceById(id: string): Resource | undefined {
  return getAllResources().find((resource) => resource.id === id);
}

export function createResource(resource: Resource) {
  const existing = loadCustomResources();
  const next = [resource, ...existing.filter((item) => item.id !== resource.id)];
  saveCustomResources(next);
}

export function updateResource(resourceId: string, userId: string, updates: Partial<Resource>): boolean {
  const resources = loadCustomResources();
  const index = resources.findIndex((item) => item.id === resourceId && item.uploadedBy.id === userId);
  if (index === -1) return false;
  resources[index] = { ...resources[index], ...updates };
  saveCustomResources(resources);
  return true;
}

export function deleteResource(resourceId: string, userId: string): boolean {
  const resources = loadCustomResources();
  const next = resources.filter((item) => !(item.id === resourceId && item.uploadedBy.id === userId));
  if (next.length === resources.length) return false;
  saveCustomResources(next);
  return true;
}

export function getReviewsForResource(resourceId: string): ResourceReview[] {
  return loadAllReviews()
    .filter((review) => review.resourceId === resourceId)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function upsertReview(resourceId: string, user: User, rating: number, review: string) {
  const reviews = loadAllReviews();
  const existingIndex = reviews.findIndex(
    (item) => item.resourceId === resourceId && item.userId === user.id
  );
  const payload: ResourceReview = {
    resourceId,
    userId: user.id,
    userName: user.name,
    rating: Math.max(1, Math.min(5, Math.round(rating))),
    review: review.trim(),
    updatedAt: Date.now(),
  };
  if (existingIndex === -1) {
    reviews.push(payload);
  } else {
    reviews[existingIndex] = payload;
  }
  saveAllReviews(reviews);
}

export function getAverageRating(resourceId: string): number {
  const reviews = getReviewsForResource(resourceId);
  if (reviews.length === 0) return 0;
  return reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length;
}

export function getUserReview(resourceId: string, userId?: string) {
  if (!userId) return undefined;
  return getReviewsForResource(resourceId).find((item) => item.userId === userId);
}

export function queryResources(params: {
  user: User | null;
  filters?: ResourceFilters;
  sort?: ResourceSort;
}): Resource[] {
  const { user, filters = {}, sort = "latest" } = params;

  let resources = getAllResources().filter((resource) => canAccessResource(resource, user));

  const query = normalize(filters.query);
  if (query) {
    resources = resources.filter((resource) => {
      const haystack = [
        resource.title,
        resource.subject,
        resource.description,
        resource.tags?.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  if (filters.subject && filters.subject !== "all") {
    resources = resources.filter((item) => normalize(item.subject) === normalize(filters.subject));
  }
  if (filters.semester && filters.semester !== "all") {
    resources = resources.filter((item) => normalize(item.semester) === normalize(filters.semester));
  }
  if (filters.type && filters.type !== "all") {
    resources = resources.filter((item) => normalize(item.type) === normalize(filters.type));
  }
  if (filters.branch && filters.branch !== "all") {
    resources = resources.filter((item) => normalize(item.branch) === normalize(filters.branch));
  }
  if (filters.yearBatch && filters.yearBatch !== "all") {
    resources = resources.filter((item) => normalize(item.yearBatch) === normalize(filters.yearBatch));
  }
  if (filters.privacy && filters.privacy !== "all") {
    resources = resources.filter((item) => (item.privacy ?? "public") === filters.privacy);
  }

  if (sort === "highest-rated") {
    resources.sort((a, b) => getAverageRating(b.id) - getAverageRating(a.id));
  } else if (sort === "most-popular") {
    resources.sort((a, b) => (b.likes + b.downloads) - (a.likes + a.downloads));
  } else {
    resources.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  }

  return resources;
}
