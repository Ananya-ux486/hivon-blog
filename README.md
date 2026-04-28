# Hivon Blog — AI-Powered Blogging Platform

**Live Demo:** https://hivon-blog-three.vercel.app  
**GitHub:** https://github.com/Ananya-ux486/hivon-blog

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend + Backend | Next.js 15 (App Router) |
| Authentication | Supabase Auth |
| Database | Supabase (PostgreSQL) |
| AI Integration | Google Gemini 1.5 Flash |
| Styling | Tailwind CSS |
| Deployment | Vercel |
| Version Control | Git + GitHub |

---

## Project Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Ananya-ux486/hivon-blog.git
cd hivon-blog
npm install
```

### 2. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy your Project URL and anon key

### 3. Get Google Gemini API Key
Get a free key at [aistudio.google.com](https://aistudio.google.com/app/apikey)

### 4. Create `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_google_gemini_api_key
```

### 5. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Deployment Steps (Vercel)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the GitHub repo
3. Add the 3 environment variables in Vercel dashboard
4. Click Deploy — live URL is generated automatically

---

## Submission Explanation

### 1. AI Tools Used
**Kiro** (AI coding assistant by AWS) was used throughout development.

Why Kiro was selected:
- It understands full project context across all files simultaneously
- Generates complete working code, not just snippets
- Handles complex integrations like Supabase SSR auth and Gemini API
- Speeds up development by 10x — the entire project was scaffolded, connected, and deployed in one session

How it helped:
- Generated all Next.js App Router pages and server actions
- Wrote the complete Supabase schema with RLS policies and triggers
- Integrated Google Gemini API for automatic AI summary generation
- Set up middleware for session management
- Guided through Supabase setup, GitHub push, and Vercel deployment step by step

---

### 2. Feature Logic

#### Authentication Flow
1. User visits `/signup` and fills name, email, password, and selects role (viewer/author)
2. `signUp` server action calls `supabase.auth.signUp()` with role in metadata
3. Supabase trigger `handle_new_user()` automatically creates a row in `public.users` table with the role
4. User is redirected to home page and session is stored in cookies via `@supabase/ssr`
5. On every request, middleware refreshes the session token

#### Role-Based Access
- **Viewer**: Can browse all posts, read AI summaries, and post comments
- **Author**: Can do everything a Viewer can + create new posts + edit/delete their own posts
- **Admin**: Can do everything + edit/delete ANY post + access the admin dashboard
- Role checks happen server-side in each page before rendering
- Supabase RLS policies enforce the same rules at the database level as a second layer of security

#### Post Creation Logic
1. Author fills title, body, and optional image URL in `/posts/new`
2. `createPost` server action is called
3. Before saving, it calls `generateSummary()` which sends the title + body to Google Gemini 1.5 Flash API
4. Gemini returns a ~200-word summary
5. Post is saved to Supabase `posts` table with the summary stored in the `summary` column
6. User is redirected to the new post page

#### AI Summary Generation Flow
1. `lib/gemini.ts` initializes the Google Generative AI client with the API key
2. Uses `gemini-1.5-flash` model (fast and free tier available)
3. Sends a prompt: "Write a concise ~200-word summary for this blog post: [title + body]"
4. Summary is generated once at post creation and stored in the database
5. This avoids repeated API calls (cost optimization) — summary is read from DB on every view
6. Summary is displayed on both the post listing cards and the full post page with an AI badge

---

### 3. Cost Optimization
- Summary is generated **only once** when a post is created
- Stored permanently in the `summary` column of the `posts` table
- All subsequent views read from the database — zero additional Gemini API calls
- Uses `gemini-1.5-flash` which is the most cost-efficient Gemini model

---

### 4. Database Design

#### Tables
| Table | Fields |
|-------|--------|
| users | id (uuid, FK to auth.users), name, email, role |
| posts | id, title, body, image_url, author_id (FK), summary, created_at, updated_at |
| comments | id, post_id (FK), user_id (FK), comment_text, created_at |

#### Key Design Decisions
- `users.id` references `auth.users(id)` — links app profile to Supabase Auth
- Row Level Security (RLS) enabled on all tables
- Auto-trigger creates user profile on signup
- Auto-trigger updates `updated_at` on post edit
- Cascade deletes — deleting a user removes their posts and comments

---

### 5. Key Architectural Decisions

1. **Next.js App Router with Server Actions** — No separate API routes needed. Server actions handle all mutations (create post, add comment, sign in/out) directly, reducing boilerplate.

2. **Supabase SSR** — Used `@supabase/ssr` package instead of the client-only SDK so authentication works correctly in server components and middleware.

3. **Server Components by default** — Pages like home, post detail, and admin dashboard are all server components that fetch data directly from Supabase, giving better performance and SEO.

4. **Gemini 1.5 Flash** — Chosen over GPT or other models because it's free tier is generous, fast, and the API is simple to integrate with the `@google/generative-ai` package.

---

### 6. Bug Encountered & Resolved

**Bug:** "Email not confirmed" error when trying to sign in after signup.

**Cause:** Supabase has email confirmation enabled by default, which requires users to click a verification link before logging in.

**Resolution:** Disabled email confirmation in Supabase dashboard under Authentication → Providers → Email → toggle off "Confirm email". This allows immediate login after signup, which is appropriate for a development/demo environment.
