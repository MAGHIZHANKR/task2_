import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { DB } from './src/server/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON request body parser
  app.use(express.json());

  // Helper to register posts endpoints with or without /api prefix
  const registerEndpoints = (prefix: string) => {
    // GET /posts or /api/posts: Fetch all
    app.get(`${prefix}`, async (req, res, next) => {
      try {
        const posts = await DB.getAllPosts();
        res.json(posts);
      } catch (e) {
        next(e);
      }
    });

    // GET /posts/:id or /api/posts/:id: Fetch specific
    app.get(`${prefix}/:id`, async (req, res, next) => {
      try {
        const post = await DB.getPostById(req.params.id);
        if (!post) {
          return res.status(404).json({ error: 'Post not found' });
        }
        res.json(post);
      } catch (e) {
        next(e);
      }
    });

    // POST /posts or /api/posts: Create new post
    app.post(`${prefix}`, async (req, res, next) => {
      try {
        const { title, content, summary, author, category } = req.body;
        
        // Basic Validation
        if (!title || typeof title !== 'string' || !title.trim()) {
          return res.status(400).json({ error: 'Title is required and cannot be empty' });
        }
        if (!content || typeof content !== 'string' || !content.trim()) {
          return res.status(400).json({ error: 'Content is required and cannot be empty' });
        }

        const newPost = await DB.createPost({
          title: title.trim(),
          content: content.trim(),
          summary: summary && typeof summary === 'string' ? summary.trim() : '',
          author: author && typeof author === 'string' ? author.trim() : 'Anonymous',
          category: category && typeof category === 'string' ? category.trim() : 'General'
        });

        res.status(201).json(newPost);
      } catch (e) {
        next(e);
      }
    });

    // PUT /posts/:id or /api/posts/:id: Update existing post
    app.put(`${prefix}/:id`, async (req, res, next) => {
      try {
        const { title, content, summary, author, category } = req.body;
        
        // Basic Validation
        if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
          return res.status(400).json({ error: 'Title cannot be empty if specified' });
        }
        if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
          return res.status(400).json({ error: 'Content cannot be empty if specified' });
        }

        const updated = await DB.updatePost(req.params.id, {
          title: title?.trim(),
          content: content?.trim(),
          summary: summary?.trim(),
          author: author?.trim(),
          category: category?.trim()
        });

        if (!updated) {
          return res.status(404).json({ error: 'Post not found to update' });
        }

        res.json(updated);
      } catch (e) {
        next(e);
      }
    });

    // DELETE /posts/:id or /api/posts/:id: Delete post
    app.delete(`${prefix}/:id`, async (req, res, next) => {
      try {
        const success = await DB.deletePost(req.params.id);
        if (!success) {
          return res.status(404).json({ error: 'Post not found to delete' });
        }
        res.json({ success: true, message: 'Post successfully deleted' });
      } catch (e) {
        next(e);
      }
    });
  };

  // Register endpoints on both routes for complete compatibility
  registerEndpoints('/api/posts');
  registerEndpoints('/posts');

  // Basic API Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Vite integration for dev server or static file server for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server Internal Error:', err);
    res.status(500).json({
      error: 'An unexpected internal server error occurred',
      details: err.message || String(err)
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} (http://localhost:${PORT})`);
  });
}

startServer();
