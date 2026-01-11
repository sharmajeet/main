# Site Builder Optimization Plan - Production-Ready Improvements

## Executive Summary

This document outlines comprehensive optimizations to bring your AI site builder to production-level quality, similar to platforms like Lovable.dev.

---

## 🎯 Current Architecture Analysis

### Server Stack
- **Framework**: Express.js + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: Better-auth
- **AI Provider**: OpenRouter (kwaipilot/kat-coder-pro:free)
- **Payments**: Stripe

### Client Stack
- **Framework**: React + Vite + TypeScript
- **Routing**: React Router
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS

---

## 🚀 Critical Optimizations

### 1. AI Model Selection & Strategy

#### Current Model: `kwaipilot/kat-coder-pro:free`
**Issues:**
- Free tier = slower responses, rate limits, lower quality
- Not production-ready for user-facing applications

#### Recommended Models (Priority Order):

**Option 1: Claude Sonnet 4.5 (Recommended)**
```typescript
model: 'anthropic/claude-3.5-sonnet'
```
- **Pros**: Excellent code quality, fast, reliable
- **Cost**: ~$3-15 per 1M tokens
- **Best for**: Production quality code generation

**Option 2: GPT-4 Turbo**
```typescript
model: 'openai/gpt-4-turbo'
```
- **Pros**: Very good code quality, widely used
- **Cost**: ~$10-30 per 1M tokens
- **Best for**: Balanced quality/cost

**Option 3: GPT-4o**
```typescript
model: 'openai/gpt-4o'
```
- **Pros**: Fastest GPT-4 variant, good quality
- **Cost**: ~$5-15 per 1M tokens
- **Best for**: Speed + quality balance

**Option 4: DeepSeek Coder (Budget)**
```typescript
model: 'deepseek/deepseek-coder-6.7b'
```
- **Pros**: Very cheap, decent code quality
- **Cost**: ~$0.10-0.50 per 1M tokens
- **Best for**: Cost-sensitive applications

#### Implementation Strategy:
1. **A/B Testing**: Support multiple models, track quality metrics
2. **Fallback Chain**: Primary → Secondary → Budget model
3. **Model Selection Logic**: Based on user tier, request complexity

---

### 2. Async Processing Architecture

#### Current Problem:
- AI generation blocks HTTP request (30-60+ seconds)
- User waits with no progress updates
- Timeout risks, poor UX

#### Solution: Background Job Queue

**Recommended Stack:**
- **BullMQ** (Redis-based) or **Bull** for job queues
- **Redis** for queue storage
- **WebSockets** or **Server-Sent Events (SSE)** for real-time updates

**Implementation:**
```typescript
// 1. Create job queue
import { Queue } from 'bullmq';

const codeGenerationQueue = new Queue('code-generation', {
  connection: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

// 2. Add job instead of blocking
export const createUserProject = async (req: Request, res: Response) => {
  // ... validation and project creation ...
  
  // Add job to queue
  const job = await codeGenerationQueue.add('generate-code', {
    projectId: project.id,
    enhancedPrompt,
    userId,
  }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
  
  res.json({ projectId: project.id, jobId: job.id });
};

// 3. Worker processes jobs
import { Worker } from 'bullmq';

const worker = new Worker('code-generation', async (job) => {
  const { projectId, enhancedPrompt, userId } = job.data;
  
  // Generate code (this can take time)
  const code = await generateCode(enhancedPrompt);
  
  // Update project
  await prisma.websiteProject.update({
    where: { id: projectId },
    data: { current_code: code },
  });
  
  // Emit WebSocket event
  io.to(`project:${projectId}`).emit('code-generated', { code });
});
```

---

### 3. Real-Time Updates (Replace Polling)

#### Current Problem:
- Client polls every 10 seconds (wasteful, slow updates)
- High server load, delayed UX

#### Solution: WebSockets or SSE

**Option 1: Socket.io (Recommended)**
```typescript
// Server
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: { origin: process.env.TRUSTED_ORIGINS?.split(',') },
});

io.on('connection', (socket) => {
  socket.on('join-project', (projectId) => {
    socket.join(`project:${projectId}`);
  });
});

// In worker/job handler
io.to(`project:${projectId}`).emit('generation-progress', {
  stage: 'enhancing-prompt',
  progress: 25,
});

// Client
import { io } from 'socket.io-client';

const socket = io(API_URL);
socket.emit('join-project', projectId);
socket.on('generation-progress', (data) => {
  setProgress(data.progress);
  setStage(data.stage);
});
```

**Option 2: Server-Sent Events (Simpler)**
```typescript
// Server
app.get('/api/project/:projectId/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  // Send progress updates
  res.write(`data: ${JSON.stringify({ progress: 25 })}\n\n`);
});

// Client
const eventSource = new EventSource(`/api/project/${projectId}/stream`);
eventSource.onmessage = (e) => {
  const data = JSON.parse(e.data);
  setProgress(data.progress);
};
```

---

### 4. Database Optimization

#### Current Issues:
- Multiple sequential queries
- No indexes on frequently queried fields
- N+1 query problems

#### Optimizations:

**Add Database Indexes:**
```prisma
model WebsiteProject {
  // ... existing fields ...
  
  @@index([userId, updatedAt]) // For getUserProjects
  @@index([isPublished, updatedAt]) // For getPublishedProjects
  @@index([userId, id]) // For getUserProject
}

model Conversation {
  // ... existing fields ...
  
  @@index([projectId, timestamp]) // For conversation queries
}

model Version {
  // ... existing fields ...
  
  @@index([projectId, timestamp]) // For version queries
}
```

**Optimize Queries:**
```typescript
// Instead of multiple queries, use transactions
await prisma.$transaction([
  prisma.websiteProject.create({...}),
  prisma.conversation.create({...}),
  prisma.user.update({...}),
]);

// Use select to fetch only needed fields
const project = await prisma.websiteProject.findUnique({
  where: { id: projectId },
  select: {
    id: true,
    name: true,
    current_code: true,
    // Only select what you need
  },
});
```

---

### 5. Caching Strategy

**Redis Caching:**
```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

// Cache published projects
export const getPublishedProjects = async (req: Request, res: Response) => {
  const cacheKey = 'published-projects';
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  const projects = await prisma.websiteProject.findMany({
    where: { isPublished: true },
  });
  
  await redis.setex(cacheKey, 300, JSON.stringify(projects)); // 5 min cache
  res.json({ projects });
};
```

---

### 6. Error Handling & Validation

**Add Request Validation:**
```typescript
import { z } from 'zod';

const createProjectSchema = z.object({
  initial_prompt: z.string().min(10).max(5000),
});

export const createUserProject = async (req: Request, res: Response) => {
  try {
    const validated = createProjectSchema.parse(req.body);
    // ... rest of code
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    // ... handle other errors
  }
};
```

**Centralized Error Handler:**
```typescript
// middleware/errorHandler.ts
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);
  
  if (err instanceof z.ZodError) {
    return res.status(400).json({ message: 'Validation error', errors: err.errors });
  }
  
  if (err.name === 'PrismaClientKnownRequestError') {
    return res.status(400).json({ message: 'Database error' });
  }
  
  res.status(500).json({ message: 'Internal server error' });
};
```

---

### 7. Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
});

const projectCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 projects per hour
});

app.use('/api/', apiLimiter);
app.use('/api/user/project', projectCreationLimiter);
```

---

### 8. Code Quality Improvements

**Extract AI Service:**
```typescript
// services/aiService.ts
export class AIService {
  async enhancePrompt(prompt: string): Promise<string> {
    const response = await openai.chat.completions.create({
      model: process.env.AI_MODEL || 'anthropic/claude-3.5-sonnet',
      messages: [
        {
          role: 'system',
          content: PROMPT_ENHANCEMENT_SYSTEM_PROMPT,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });
    
    return response.choices[0].message.content || prompt;
  }
  
  async generateCode(enhancedPrompt: string, currentCode?: string): Promise<string> {
    // ... code generation logic
  }
}
```

**Extract Database Service:**
```typescript
// services/projectService.ts
export class ProjectService {
  async createProject(userId: string, prompt: string) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.websiteProject.create({...});
      await tx.conversation.create({...});
      await tx.user.update({...});
      return project;
    });
  }
}
```

---

### 9. Monitoring & Logging

**Add Structured Logging:**
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

// Usage
logger.info('Project created', { projectId, userId });
logger.error('Code generation failed', { error, projectId });
```

**Add Performance Monitoring:**
```typescript
import { performance } from 'perf_hooks';

const start = performance.now();
// ... operation
const duration = performance.now() - start;
logger.info('Operation duration', { duration, operation: 'code-generation' });
```

---

### 10. Security Enhancements

**Input Sanitization:**
```typescript
import DOMPurify from 'isomorphic-dompurify';

const sanitizedPrompt = DOMPurify.sanitize(prompt);
```

**Request Size Limits:**
```typescript
app.use(express.json({ limit: '10mb' })); // Already have 50mb, reduce to 10mb
```

**CORS Configuration:**
```typescript
const corsOptions = {
  origin: process.env.TRUSTED_ORIGINS?.split(',') || [],
  credentials: true,
  optionsSuccessStatus: 200,
};
```

---

## 📊 Performance Metrics to Track

1. **AI Generation Time**: Average time per generation
2. **Queue Wait Time**: Time jobs spend in queue
3. **Database Query Time**: Slow query identification
4. **Error Rates**: By endpoint and error type
5. **User Credits Consumption**: Track usage patterns
6. **Model Performance**: Quality metrics per model

---

## 🎯 Implementation Priority

### Phase 1: Critical (Week 1)
1. ✅ Switch to production AI model (Claude Sonnet or GPT-4)
2. ✅ Implement background job queue (BullMQ)
3. ✅ Add WebSockets/SSE for real-time updates
4. ✅ Add database indexes

### Phase 2: Important (Week 2)
5. ✅ Add request validation (Zod)
6. ✅ Implement rate limiting
7. ✅ Add error handling middleware
8. ✅ Optimize database queries

### Phase 3: Enhancement (Week 3)
9. ✅ Add Redis caching
10. ✅ Implement structured logging
11. ✅ Add monitoring/metrics
12. ✅ Code refactoring (services layer)

---

## 💰 Cost Optimization

### AI Model Costs (Estimated per 1000 generations):
- **Current (Free)**: $0 (but poor quality)
- **DeepSeek Coder**: ~$0.10-0.50
- **GPT-4o**: ~$5-15
- **Claude Sonnet**: ~$3-15
- **GPT-4 Turbo**: ~$10-30

### Infrastructure Costs:
- **Redis** (Queue + Cache): $0-20/month (free tier available)
- **Monitoring**: $0-50/month (free tiers available)

---

## 🔧 Recommended Tech Stack Updates

### Add to package.json:
```json
{
  "dependencies": {
    "bullmq": "^5.0.0",
    "ioredis": "^5.3.2",
    "socket.io": "^4.7.0",
    "zod": "^3.22.0",
    "express-rate-limit": "^7.1.0",
    "winston": "^3.11.0"
  }
}
```

---

## 📝 Next Steps

1. **Choose AI Model**: Decide on primary model (recommend Claude Sonnet)
2. **Set up Redis**: For queues and caching
3. **Implement Queue System**: Move AI generation to background
4. **Add WebSockets**: Replace polling with real-time updates
5. **Add Monitoring**: Track key metrics
6. **Gradual Rollout**: Test each optimization independently

---

## 🎓 Learning Resources

- [BullMQ Documentation](https://docs.bullmq.io/)
- [Socket.io Guide](https://socket.io/docs/v4/)
- [Prisma Performance](https://www.prisma.io/docs/guides/performance-and-optimization)
- [OpenRouter Models](https://openrouter.ai/models)

---

**Questions?** Review each section and implement based on your priorities and budget constraints.
