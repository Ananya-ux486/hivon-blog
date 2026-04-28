-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  email text not null unique,
  role text not null default 'viewer' check (role in ('author', 'viewer', 'admin'))
);

-- Posts table
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  body text not null,
  image_url text,
  author_id uuid references public.users(id) on delete cascade not null,
  summary text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Comments table
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  comment_text text not null,
  created_at timestamptz default now()
);

-- RLS Policies
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;

-- Users: anyone can read, only self can update
create policy "Users are viewable by everyone" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);

-- Posts: anyone can read, authors/admins can insert, authors own + admins can update/delete
create policy "Posts are viewable by everyone" on public.posts for select using (true);
create policy "Authors can create posts" on public.posts for insert
  with check (auth.uid() = author_id and exists (
    select 1 from public.users where id = auth.uid() and role in ('author', 'admin')
  ));
create policy "Authors can update own posts" on public.posts for update
  using (auth.uid() = author_id or exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  ));
create policy "Authors can delete own posts" on public.posts for delete
  using (auth.uid() = author_id or exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  ));

-- Comments: anyone can read, authenticated users can insert, own comments can delete
create policy "Comments are viewable by everyone" on public.comments for select using (true);
create policy "Authenticated users can comment" on public.comments for insert
  with check (auth.uid() = user_id and auth.uid() is not null);
create policy "Users can delete own comments" on public.comments for delete
  using (auth.uid() = user_id or exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  ));

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger posts_updated_at before update on public.posts
  for each row execute function update_updated_at();

-- Auto-create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'viewer')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
