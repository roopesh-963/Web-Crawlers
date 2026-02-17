import type { Post, Resource } from "./mockData";

const SAVED_RESOURCES_KEY = "campusshare_saved_resources";
const SAVED_POSTS_KEY = "campusshare_saved_posts";
export const SAVED_UPDATED_EVENT = "campusshare:saved-updated";

type Dict<T> = Record<string, T>;

function readDict<T>(key: string): Dict<T> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(key);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Dict<T>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeDict<T>(key: string, value: Dict<T>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function emitSavedUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SAVED_UPDATED_EVENT));
}

export function isResourceSaved(id: string): boolean {
  return Boolean(readDict<Resource>(SAVED_RESOURCES_KEY)[id]);
}

export function saveResource(resource: Resource) {
  const dict = readDict<Resource>(SAVED_RESOURCES_KEY);
  dict[resource.id] = resource;
  writeDict(SAVED_RESOURCES_KEY, dict);
  emitSavedUpdated();
}

export function unsaveResource(id: string) {
  const dict = readDict<Resource>(SAVED_RESOURCES_KEY);
  delete dict[id];
  writeDict(SAVED_RESOURCES_KEY, dict);
  emitSavedUpdated();
}

export function getSavedResources(): Resource[] {
  const dict = readDict<Resource>(SAVED_RESOURCES_KEY);
  return Object.values(dict);
}

export function isPostSaved(id: string): boolean {
  return Boolean(readDict<Post>(SAVED_POSTS_KEY)[id]);
}

export function savePost(post: Post) {
  const dict = readDict<Post>(SAVED_POSTS_KEY);
  dict[post.id] = post;
  writeDict(SAVED_POSTS_KEY, dict);
  emitSavedUpdated();
}

export function unsavePost(id: string) {
  const dict = readDict<Post>(SAVED_POSTS_KEY);
  delete dict[id];
  writeDict(SAVED_POSTS_KEY, dict);
  emitSavedUpdated();
}

export function getSavedPosts(): Post[] {
  const dict = readDict<Post>(SAVED_POSTS_KEY);
  return Object.values(dict);
}
