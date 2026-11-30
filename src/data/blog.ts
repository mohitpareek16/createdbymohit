import { POSTS, type Post } from '../lib/posts'

export type BlogPost = Post
export { POSTS }

export function getAllPosts(): BlogPost[] {
  return POSTS.filter(p => p.published)
}

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find(p => p.slug === slug && p.published)
}

export function getNextPost(currentSlug: string): BlogPost | undefined {
  const all = getAllPosts()
  const i = all.findIndex(p => p.slug === currentSlug)
  return all[(i + 1) % all.length]
}
