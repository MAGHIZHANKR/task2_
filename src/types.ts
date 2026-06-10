export interface Post {
  id: string;
  title: string;
  summary: string;
  content: string;
  publishDate: string; // ISO String
  author: string;
  category: string;
  readTime: string; // e.g. "3 min read"
}

export type CreatePostInput = Omit<Post, 'id' | 'publishDate' | 'readTime'>;
export type UpdatePostInput = Partial<CreatePostInput>;
