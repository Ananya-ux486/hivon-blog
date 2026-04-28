# Hivon Blog — AI-Powered Blogging Platform

A full-stack blogging platform built with Next.js 15, Supabase, and Google Gemini AI.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend + Backend | Next.js 15 (App Router) |
| Authentication | Supabase Auth |
| Database | Supabase (PostgreSQL) |
| AI Integration | Google Gemini 1.5 Flash |
| Styling | Tailwind CSS |
| Deployment | Vercel / Netlify |

## Features

- Role-based access: **Author**, **Viewer**, **Admin**
- AI-generated ~200-word summaries on every post (Google Gemini)
- Search posts, pagination
- Comments section
- Admin dashboard
- Dark glassmorphism UI

## Project Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd hivon-blog
npm install
```

### 2. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL editor
3. Copy your Project URL and anon key

### 3. Google Gemini API

1. Get a free API key at [aistudio.google.com](https://aistudio.google.com)

### 4. Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_google_gemini_api_key
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment (Vercel)

```bash
npm install -g vercel
vercel --prod
```

Add the three environment variables in Vercel dashboard under Project Settings → Environment Variables.

## AI Tool Used

Built using **Kiro** (AI coding assistant) — used for scaffolding the full-stack architecture, generating component code, writing Supabase RLS policies, and integrating the Gemini API.

## Role Permissions

| Role | Permissions |
|------|------------|
| Author | Create posts, edit own posts, view comments |
| Viewer | View posts, read summaries, comment |
| Admin | View all posts, edit any post, monitor comments |
