import fs from 'fs/promises';
import path from 'path';
import { Post, CreatePostInput, UpdatePostInput } from '../types.js';

const DB_FILE = path.join(process.cwd(), 'posts.json');

const INITIAL_POSTS: Post[] = [
  {
    id: 'art-of-slow-living',
    title: 'The Art of Slow Living in a Fast-Paced World',
    summary: 'Discover how deceleration can lead to deeper focus, better mental health, and more meaningful daily rituals.',
    content: `In our hyper-connected, high-velocity society, speed is often treated as the ultimate metric of success. We rush through our mornings, eat lunch in front of glowing monitors, and fill every interstitial micro-moment with notifications. But what are we actually racing toward?

Slow living isn't about doing everything at a snail's pace. It is about doing things at the right speed—what musicians call *tempo giusto*. It’s about choosing to be Present rather than being constantly online and distracted.

### How to Practice Slow Living

1. **Monotasking**: Relearn the craft of doing one thing at a time. When you drink tea, drink tea. When you read a book, leave your phone in another room.
2. **Morning Rituals**: Dedicate the first 30 minutes of your day to screen-free tranquility. Write in a journal, stretch, or look out the window.
3. **Saying No**: Realize that every commitment you accept is a silent rejection of quiet time. Curate your time with extreme intention.

Let us reclaim our focus. Decelerating is not a sign of weakness; it is the ultimate expression of control in a world that seeks to capture your attention at every turn.`,
    publishDate: '2026-06-08T09:15:00.000Z',
    author: 'Elena Thorne',
    category: 'Lifestyle',
    readTime: '3 min read'
  },
  {
    id: 'designing-natural-interfaces',
    title: 'Designing Interfaces That Feel Natural',
    summary: 'An exploration of modern design philosophy where technology steps back and human intuition takes the center stage.',
    content: `Great design is often invisible. When an application interface feels natural, users don't notice the input boxes, the grid lines, or the transition effects. They simply achieve their goals.

To design natural interfaces, we must look beyond default component libraries of typical design software. We need to focus on typography, negative space, and responsive motion that mimics the physical world.

### The Power of Spatial Rhythm

Spacing shouldn't be a repetitive grid copy-paste. Good design establishes a hierarchy using varying levels of density:
- **Tight controls** where interactions are fast and logical (like a text toolbar).
- **Breathable canvas space** around primary reading text so the eyes don't feel suffocated.

### Micro-Animations
When a button is tapped, it shouldn't instantly pop into another state. A subtle 150ms spring transition gives physical weight to the digital action. It anchors the user in the timeline of the application, eliminating the cognitive friction of sudden interface shifts.`,
    publishDate: '2026-06-09T14:30:00.000Z',
    author: 'Julian Vane',
    category: 'Design',
    readTime: '4 min read'
  },
  {
    id: 'scalable-async-nodejs',
    title: 'Deep Dive into Node.js Async Flow',
    summary: 'Understanding the event loop, execution queues, and microtask patterns to build highly performant server architectures.',
    content: `Node.js revolutionized backend engineering by introducing a single-threaded active event pool. But with great asynchronous power comes the responsibility of managing task starvation and blockages.

To write ultra-clean Express backends, we must master how microtasks and macrotasks are processed behind the scenes.

### The Six Phases of the Event Loop

Every tick of the event loop flows through distinct phases:
1. **Timers**: Executes setTimeout and setInterval callbacks.
2. **Pending Callbacks**: System errors and OS-level I/O.
3. **Idle, Prepare**: Used only internally.
4. **Poll**: Retrieves new I/O events.
5. **Check**: Executes immediate callbacks (\`setImmediate\`).
6. **Close Callbacks**: Socket closure cleanups.

Keep your synchronous execution blocks brief. If you block the server thread for more than 50ms, thousands of other requests will sit waiting in the kernel queue. For heavy operations, delegate directly to child processes or worker threads!`,
    publishDate: '2026-06-10T10:00:00.000Z',
    author: 'Marcus Chen',
    category: 'Technology',
    readTime: '5 min read'
  }
];

function calculateReadTime(content: string): string {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  return `${minutes} min read`;
}

export class DB {
  private static async ensureInitialized(): Promise<Post[]> {
    try {
      const data = await fs.readFile(DB_FILE, 'utf-8');
      return JSON.parse(data) as Post[];
    } catch {
      // File does not exist, initialize with dummy posts
      await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_POSTS, null, 2), 'utf-8');
      return INITIAL_POSTS;
    }
  }

  static async getAllPosts(): Promise<Post[]> {
    const posts = await this.ensureInitialized();
    // Sort by publication date descending
    return [...posts].sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
  }

  static async getPostById(id: string): Promise<Post | null> {
    const posts = await this.ensureInitialized();
    return posts.find(p => p.id === id) || null;
  }

  static async createPost(input: CreatePostInput): Promise<Post> {
    const posts = await this.ensureInitialized();
    
    // Generate a unique ID based on the title or a random slug
    const cleanTitle = input.title
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .replace(/\s+/g, '-');
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const id = `${cleanTitle}-${randomSuffix}` || `post-${randomSuffix}`;

    const newPost: Post = {
      id,
      title: input.title,
      summary: input.summary,
      content: input.content,
      author: input.author || 'Anonymous',
      category: input.category || 'General',
      publishDate: new Date().toISOString(),
      readTime: calculateReadTime(input.content)
    };

    posts.push(newPost);
    await fs.writeFile(DB_FILE, JSON.stringify(posts, null, 2), 'utf-8');
    return newPost;
  }

  static async updatePost(id: string, input: UpdatePostInput): Promise<Post | null> {
    const posts = await this.ensureInitialized();
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) return null;

    const existing = posts[index];
    const updatedPost: Post = {
      ...existing,
      ...input,
      // Recalculate read time if content is updated
      readTime: input.content ? calculateReadTime(input.content) : existing.readTime
    };

    posts[index] = updatedPost;
    await fs.writeFile(DB_FILE, JSON.stringify(posts, null, 2), 'utf-8');
    return updatedPost;
  }

  static async deletePost(id: string): Promise<boolean> {
    const posts = await this.ensureInitialized();
    const filtered = posts.filter(p => p.id !== id);
    if (filtered.length === posts.length) return false;

    await fs.writeFile(DB_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
    return true;
  }
}
