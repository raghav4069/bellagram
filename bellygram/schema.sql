create table if not exists users(id serial primary key,username text unique not null,hash text not null);
create table if not exists posts(id serial primary key,user_id int not null references users,body text not null,media text);
create table if not exists messages(id serial primary key,sender int not null references users,recipient int not null references users,body text not null);
alter table messages add column if not exists read_at timestamptz;
create index if not exists messages_unread_idx on messages(recipient,sender,read_at) where read_at is null;
create table if not exists call_events(id bigserial primary key,caller int not null references users on delete cascade,recipient int not null references users on delete cascade,media text not null default 'audio',status text not null default 'ringing',created timestamptz not null default now(),seen_at timestamptz);
create index if not exists call_events_pair_idx on call_events(recipient,caller,id desc);
create table if not exists reels(id serial primary key,platform text not null,ref text not null,creator text not null,title text not null default '',category text not null,tags text[] not null default '{}',opens int not null default 0,added timestamptz not null default now(),fetched timestamptz not null default now(),unique(platform,ref));
create table if not exists follows(user_id int references users,platform text,creator text,primary key(user_id,platform,creator));
create table if not exists interests(user_id int references users,category text,primary key(user_id,category));
create table if not exists likes(user_id int references users,post_id int references posts,primary key(user_id,post_id));
create table if not exists reel_likes(user_id int references users,reel_id int references reels on delete cascade,primary key(user_id,reel_id));
create table if not exists reel_watch_history(user_id int not null references users on delete cascade,reel_id int not null references reels on delete cascade,viewed_at timestamptz not null default now(),primary key(user_id,reel_id));
create index if not exists reel_watch_history_user_idx on reel_watch_history(user_id,viewed_at desc);
create table if not exists reel_views(reel_id int not null references reels on delete cascade,user_id int not null references users on delete cascade,viewed_at timestamptz not null default now(),primary key(reel_id,user_id));
create index if not exists reel_views_owner_idx on reel_views(reel_id,viewed_at desc);
alter table users add column if not exists bio text not null default '';
create table if not exists user_follows(follower int references users,followee int references users,primary key(follower,followee));
create table if not exists notifications(id serial primary key,user_id int references users,actor int references users,kind text not null,created timestamptz not null default now());
alter table users add column if not exists dob date;
alter table users add column if not exists private boolean not null default false;
alter table users add column if not exists settings jsonb not null default '{}';
alter table users add column if not exists created timestamptz not null default now();
alter table posts add column if not exists close_only boolean not null default false;
alter table posts add column if not exists created timestamptz not null default now();
create table if not exists comments(id serial primary key,post_id int not null references posts on delete cascade,user_id int not null references users,body text not null,created timestamptz not null default now());
create table if not exists saved(user_id int references users,kind text,item_id int,created timestamptz not null default now(),primary key(user_id,kind,item_id));
create table if not exists user_lists(user_id int references users,kind text,target int references users,primary key(user_id,kind,target));
create table if not exists reports(id serial primary key,user_id int references users,body text not null,created timestamptz not null default now());
alter table user_follows add column if not exists approved boolean not null default true;
alter table users add column if not exists country text;
alter table users add column if not exists username_changes int not null default 0;
alter table users add column if not exists tags text[] not null default '{}';
alter table users add column if not exists color text;
alter table users add column if not exists is_admin boolean not null default false;
alter table users add column if not exists deactivated boolean not null default false;
alter table users add column if not exists moderation_status text not null default 'active' check(moderation_status in ('active','restricted','disabled'));
alter table posts add column if not exists thumb text;
alter table reels add column if not exists thumb text;
alter table reels add column if not exists description text not null default '';
alter table reels add column if not exists owner int references users on delete set null;
create table if not exists stories(id serial primary key,user_id int not null references users on delete cascade,media text not null,close_only boolean not null default false,song text,created timestamptz not null default now());
create table if not exists notes(user_id int primary key references users on delete cascade,body text not null,bg text not null default '#4a5df9',song text,created timestamptz not null default now());
create table if not exists reel_comments(id serial primary key,reel_id int not null references reels on delete cascade,user_id int not null references users on delete cascade,body text not null,created timestamptz not null default now());

alter table users add column if not exists avatar text;
alter table users add column if not exists verified_manual boolean not null default false;

create table if not exists dm_accepted(user_id int references users on delete cascade,other int references users on delete cascade,primary key(user_id,other));
create table if not exists reel_reposts(user_id int not null references users on delete cascade,reel_id int not null references reels on delete cascade,created timestamptz not null default now(),primary key(user_id,reel_id));

alter table posts add column if not exists song text;

alter table stories add column if not exists thumb text;


-- Admin report queue state
alter table reports add column if not exists status text not null default 'open';
alter table reports add column if not exists reviewed_at timestamptz;
create index if not exists reports_status_created_idx on reports(status,created desc);

alter table reports add column if not exists target_user_id int references users on delete cascade;
alter table reports add column if not exists title text not null default 'Profile report';

create index if not exists reports_target_user_idx on reports(target_user_id,created desc);
create table if not exists verification_requests(id bigserial primary key,user_id int not null references users on delete cascade,applicant_name text not null,description text not null,status text not null default 'pending',review_note text,created timestamptz not null default now(),reviewed_at timestamptz);
create index if not exists verification_requests_status_idx on verification_requests(status,created desc);
create table if not exists profile_appeals(id bigserial primary key,user_id int not null references users on delete cascade,reason text not null,status text not null default 'pending',review_note text,created timestamptz not null default now(),reviewed_at timestamptz);
create index if not exists profile_appeals_status_idx on profile_appeals(status,created desc);


-- Private archives controlled by account settings
create table if not exists story_archive(id bigserial primary key,story_id int unique,user_id int not null references users on delete cascade,media text not null,thumb text,song text,created timestamptz not null,archived_at timestamptz not null default now());
create index if not exists story_archive_user_idx on story_archive(user_id,archived_at desc);
create table if not exists original_media(id bigserial primary key,user_id int not null references users on delete cascade,media text not null,kind text not null check(kind in ('post','reel','story')),created timestamptz not null default now());
create index if not exists original_media_user_idx on original_media(user_id,created desc);

-- User-generated posts and reels can be marked as containing mature (non-explicit) themes.
alter table posts add column if not exists sensitive boolean not null default false;
alter table reels add column if not exists sensitive boolean not null default false;
alter table stories add column if not exists sensitive boolean not null default false;


-- Messaging enhancements: edit history metadata, replies, reactions, pins and polls.
alter table messages add column if not exists created timestamptz not null default now();
alter table messages add column if not exists edited_at timestamptz;
alter table messages add column if not exists reply_to int references messages on delete set null;
alter table messages add column if not exists message_type text not null default 'text';
alter table messages add column if not exists media text;
create table if not exists message_reactions(message_id int not null references messages on delete cascade,user_id int not null references users on delete cascade,emoji text not null,primary key(message_id,user_id,emoji));
create table if not exists pinned_messages(user_low int not null references users on delete cascade,user_high int not null references users on delete cascade,message_id int not null references messages on delete cascade,created timestamptz not null default now(),primary key(user_low,user_high));
create table if not exists chat_polls(id bigserial primary key,user_low int not null references users on delete cascade,user_high int not null references users on delete cascade,creator int not null references users on delete cascade,question text not null,options text[] not null,created timestamptz not null default now());
create table if not exists chat_poll_votes(poll_id bigint not null references chat_polls on delete cascade,user_id int not null references users on delete cascade,choice text not null,created timestamptz not null default now(),primary key(poll_id,user_id));

-- Security activity: keep a short account login history for the signed-in owner.
create table if not exists login_events(id bigserial primary key,user_id int not null references users on delete cascade,ip text not null default '',user_agent text not null default '',created timestamptz not null default now());
create index if not exists login_events_user_created_idx on login_events(user_id,created desc);

-- Administrative audit trail. Only admin actions are recorded here.
create table if not exists admin_audit(id bigserial primary key,admin_id int references users on delete set null,action text not null,target text not null default '',details jsonb not null default '{}',created timestamptz not null default now());
create index if not exists admin_audit_created_idx on admin_audit(created desc);

-- Stories v2: highlights, viewers, stickers, text backgrounds and drafts.
alter table stories alter column media drop not null;
alter table stories add column if not exists body text not null default '';
alter table stories add column if not exists background text not null default '';
alter table stories add column if not exists sticker_kind text;
alter table stories add column if not exists sticker_payload jsonb not null default '{}'::jsonb;
create table if not exists story_views(story_id int not null references stories on delete cascade,user_id int not null references users on delete cascade,created timestamptz not null default now(),primary key(story_id,user_id));
create index if not exists story_views_story_created_idx on story_views(story_id,created desc);
create table if not exists story_responses(id bigserial primary key,story_id int not null references stories on delete cascade,user_id int not null references users on delete cascade,kind text not null check(kind in ('poll','question')),choice text not null default '',created timestamptz not null default now());
create index if not exists story_responses_story_idx on story_responses(story_id,created desc);
create index if not exists story_responses_poll_idx on story_responses(story_id,user_id) where kind='poll';
create table if not exists story_highlights(id bigserial primary key,user_id int not null references users on delete cascade,title text not null,cover text,created timestamptz not null default now());
create table if not exists story_highlight_items(id bigserial primary key,highlight_id bigint not null references story_highlights on delete cascade,story_id int references stories on delete set null,media text,thumb text,body text not null default '',background text not null default '',song text,created timestamptz not null default now());
create index if not exists story_highlight_items_idx on story_highlight_items(highlight_id,created);
create table if not exists story_drafts(id bigserial primary key,user_id int not null references users on delete cascade,media text,thumb text,body text not null default '',background text not null default '',song text,sticker_kind text,sticker_payload jsonb not null default '{}'::jsonb,close_only boolean not null default false,created timestamptz not null default now());
create index if not exists story_drafts_user_idx on story_drafts(user_id,created desc);

-- Revocable per-device login sessions.
create table if not exists login_sessions(
 id text primary key,
 user_id int not null references users on delete cascade,
 ip text not null default '',
 user_agent text not null default '',
 created timestamptz not null default now(),
 last_seen timestamptz not null default now(),
 revoked_at timestamptz
);
create index if not exists login_sessions_user_active_idx on login_sessions(user_id,last_seen desc) where revoked_at is null;


-- Global maintenance mode (single row controlled by administrators).
create table if not exists maintenance_mode(id int primary key check(id=1),enabled boolean not null default false,message text not null default '',ends_at timestamptz,updated_by int references users on delete set null);
insert into maintenance_mode(id,enabled,message,ends_at) values(1,false,'',null) on conflict(id) do nothing;
