import bcrypt from "bcryptjs";

interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  JWT_SECRET: string;
  APP_ENV?: string;
}

type UserRow = { id: number; username: string; hash: string; deactivated?: number; };

const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
};

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers });

const fail = (message: string, status: number) => json({ error: message }, status);

function b64url(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function signToken(id: number, secret: string): Promise<string> {
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ id, exp: Math.floor(Date.now() / 1000) + 30 * 86400 }));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64url(new Uint8Array(sig));
}

async function verifyToken(token: string, secret: string): Promise<number | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const sig = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - parts[2].length % 4) % 4)), c => c.charCodeAt(0));
    const valid = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(parts[0] + "." + parts[1]));
    if (!valid) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - parts[1].length % 4) % 4)));
    return Number.isInteger(payload.id) && payload.exp > Date.now() / 1000 ? payload.id : null;
  } catch { return null; }
}

async function userId(request: Request, env: Env): Promise<number | null> {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  return verifyToken(auth.slice(7), env.JWT_SECRET);
}

function validDob(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(value + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value ? value : null;
}

function ageAt(dob: string): number {
  const born = new Date(dob + "T00:00:00Z"), now = new Date();
  let age = now.getUTCFullYear() - born.getUTCFullYear();
  if (now.getUTCMonth() < born.getUTCMonth() || (now.getUTCMonth() === born.getUTCMonth() && now.getUTCDate() < born.getUTCDate())) age--;
  return age;
}

async function visiblePosts(db: D1Database, uid: number) {
  return db.prepare(`
    SELECT p.id,u.username,p.body,p.media,p.created,p.close_only AS close,p.thumb,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS likes,
      EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
      EXISTS(SELECT 1 FROM saved sv WHERE sv.kind='post' AND sv.item_id=p.id AND sv.user_id=?) AS saved,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comments
    FROM posts p JOIN users u ON u.id=p.user_id
    WHERE (u.deactivated=0 OR p.user_id=?)
      AND (u.private=0 OR p.user_id=? OR EXISTS(SELECT 1 FROM user_follows f WHERE f.follower=? AND f.followee=p.user_id AND f.approved=1))
      AND NOT EXISTS(SELECT 1 FROM user_lists b WHERE b.kind='blocked' AND ((b.user_id=? AND b.target=p.user_id) OR (b.user_id=p.user_id AND b.target=?)))
      AND (p.close_only=0 OR p.user_id=? OR EXISTS(SELECT 1 FROM user_lists c WHERE c.kind='close' AND c.user_id=p.user_id AND c.target=?))
      AND NOT EXISTS(SELECT 1 FROM user_lists m WHERE m.kind='muted' AND m.user_id=? AND m.target=p.user_id)
    ORDER BY p.id DESC LIMIT 50
  `).bind(uid, uid, uid, uid, uid, uid, uid, uid, uid, uid).all();
}

async function uploadFile(file: File, env: Env, prefix: string): Promise<string | null> {
  const ext: Record<string, string> = {
    "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp",
    "video/mp4": ".mp4", "video/webm": ".webm",
  };
  const suffix = ext[file.type];
  if (!suffix || file.size > 50_000_000) return null;
  const key = prefix + "/" + crypto.randomUUID() + suffix;
  await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return key;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) return fail("Worker secret JWT_SECRET is not configured", 503);

    if (path === "/health" && method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, service: "bellygram-cloudflare", environment: env.APP_ENV || "unknown" });
      } catch { return fail("Database unavailable", 503); }
    }

    if (path.startsWith("/uploads/") && method === "GET") {
      const key = decodeURIComponent(path.slice("/uploads/".length));
      if (!key || key.includes("..")) return fail("Not found", 404);
      const object = await env.MEDIA.get(key);
      if (!object) return fail("Not found", 404);
      const h = new Headers();
      object.writeHttpMetadata(h);
      h.set("etag", object.httpEtag);
      h.set("x-content-type-options", "nosniff");
      h.set("cache-control", "public, max-age=3600");
      return new Response(object.body, { headers: h });
    }

    if (path === "/api/register" && method === "POST") {
      const body = await request.json().catch(() => null) as any;
      const username = String(body?.username || "");
      const password = body?.password;
      const dob = validDob(body?.dob);
      const country = String(body?.country || "");
      if (!/^[a-z0-9_]{3,20}$/.test(username) || typeof password !== "string" || password.length < 8)
        return fail("Username: 3-20 of a-z 0-9 _. Password: 8+", 400);
      if (!dob || ageAt(dob) < 0 || ageAt(dob) > 120) return fail("Enter a valid date of birth", 400);
      if (ageAt(dob) < 13) return fail("You must be at least 13 years old to create an account", 400);
      if (!/^[A-Z]{2}$/.test(country)) return fail("Choose your country", 400);
      const hash = await bcrypt.hash(password, 12);
      try {
        const result = await env.DB.prepare("INSERT INTO users(username,hash,dob,country) VALUES(?,?,?,?)")
          .bind(username, hash, dob, country).run();
        const id = Number(result.meta.last_row_id);
        return json({ token: await signToken(id, env.JWT_SECRET) }, 201);
      } catch (e) {
        if (String(e).toLowerCase().includes("unique")) return fail("Username taken", 409);
        return fail("Account could not be created", 500);
      }
    }

    if (path === "/api/login" && method === "POST") {
      const body = await request.json().catch(() => null) as any;
      const username = String(body?.username || "");
      const password = String(body?.password || "");
      const user = await env.DB.prepare("SELECT id,hash,deactivated FROM users WHERE username=?").bind(username).first<UserRow>();
      if (!user || !(await bcrypt.compare(password, user.hash))) return fail("Wrong username or password", 401);
      if (user.deactivated) await env.DB.prepare("UPDATE users SET deactivated=0 WHERE id=?").bind(user.id).run();
      return json({ token: await signToken(user.id, env.JWT_SECRET) });
    }

    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
    const uid = await userId(request, env);
    if (!uid) return fail("Log in again", 401);

    if (path === "/api/me" && method === "GET") {
      const me = await env.DB.prepare("SELECT username,bio,private,settings,created,avatar FROM users WHERE id=?").bind(uid).first<any>();
      if (!me) return fail("User not found", 404);
      try { me.settings = JSON.parse(me.settings || "{}"); } catch { me.settings = {}; }
      return json(me);
    }

    if (path === "/api/posts" && method === "GET") {
      const result = await visiblePosts(env.DB, uid);
      return json(result.results);
    }

    if (path === "/api/posts" && method === "POST") {
      const type = request.headers.get("content-type") || "";
      let body = "", close = false, mediaKey: string | null = null;
      if (type.includes("multipart/form-data")) {
        const form = await request.formData();
        body = String(form.get("body") || "").slice(0, 2000);
        close = form.get("close") === "1";
        const media = form.get("media");
        if (media instanceof File && media.size) {
          mediaKey = await uploadFile(media, env, "posts");
          if (!mediaKey) return fail("Unsupported file or file exceeds 50 MB", 400);
        }
      } else {
        const data = await request.json().catch(() => ({})) as any;
        body = String(data.body || "").slice(0, 2000);
        close = data.close === true || data.close === "1";
      }
      if (!body && !mediaKey) return fail("Add text, a photo or a video", 400);
      const mediaUrl = mediaKey ? "/uploads/" + mediaKey : null;
      await env.DB.prepare("INSERT INTO posts(user_id,body,media,close_only) VALUES(?,?,?,?)")
        .bind(uid, body, mediaUrl, close ? 1 : 0).run();
      return json({ media: mediaUrl }, 201);
    }

    const msgMatch = path.match(/^\/api\/messages\/([a-z0-9_]{3,20})$/);
    if (msgMatch && method === "GET") {
      const rows = await env.DB.prepare(`
        SELECT (m.sender=? ) AS mine,m.body,m.created FROM messages m
        JOIN users u ON u.username=?
        WHERE (m.sender=? AND m.recipient=u.id) OR (m.recipient=? AND m.sender=u.id)
        ORDER BY m.id DESC LIMIT 100
      `).bind(uid, msgMatch[1], uid, uid).all();
      return json(rows.results.reverse());
    }

    if (msgMatch && method === "POST") {
      const body = await request.json().catch(() => null) as any;
      const message = String(body?.body || "").slice(0, 2000);
      const target = await env.DB.prepare("SELECT id,settings FROM users WHERE username=?").bind(msgMatch[1]).first<any>();
      if (!target || !message) return fail("Check the username and message", 400);
      const blocked = await env.DB.prepare("SELECT 1 FROM user_lists WHERE kind='blocked' AND ((user_id=? AND target=?) OR (user_id=? AND target=?))")
        .bind(uid, target.id, target.id, uid).first();
      if (blocked) return fail("You cannot message this person", 403);
      let settings: any = {};
      try { settings = JSON.parse(target.settings || "{}"); } catch {}
      if (settings.msgFrom === "following") {
        const follows = await env.DB.prepare("SELECT 1 FROM user_follows WHERE follower=? AND followee=? AND approved=1").bind(target.id, uid).first();
        if (!follows) return fail("This person is not accepting messages from you", 403);
      }
      await env.DB.prepare("INSERT INTO messages(sender,recipient,body) VALUES(?,?,?)").bind(uid, target.id, message).run();
      return json({ ok: true }, 201);
    }

    if (path === "/api/search" && method === "GET") {
      const q = (url.searchParams.get("q") || "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
      const rows = await env.DB.prepare(`
        SELECT username FROM users u WHERE username LIKE ? AND id<>? AND deactivated=0
        AND NOT EXISTS(SELECT 1 FROM user_lists b WHERE b.kind='blocked' AND ((b.user_id=? AND b.target=u.id) OR (b.user_id=u.id AND b.target=?)))
        ORDER BY username LIMIT 20
      `).bind(q + "%", uid, uid, uid).all();
      return json(rows.results);
    }


    if (path === "/api/settings" && method === "POST") {
      const validators: Record<string,(v:any)=>boolean> = {
        notifLikes:v=>typeof v==="boolean", notifFollows:v=>typeof v==="boolean",
        msgFrom:v=>["everyone","following"].includes(v),
        commentsFrom:v=>["everyone","followers","mutual","off"].includes(v),
        hideCustom:v=>typeof v==="boolean", hideCounts:v=>typeof v==="boolean",
        reduceMotion:v=>typeof v==="boolean",
        hiddenWords:v=>Array.isArray(v)&&v.length<=100&&v.every((w:any)=>typeof w==="string"&&w.trim().length>0&&w.length<=40)
      };
      const patch:any={};
      for(const [k,v] of Object.entries(await request.json().catch(()=>({})) as any)) {
        if(!validators[k]||!validators[k](v)) return fail("Invalid setting: "+k,400);
        patch[k]=k==="hiddenWords"?[...new Set((v as string[]).map(w=>w.trim().toLowerCase()))]:v;
      }
      const row=await env.DB.prepare("SELECT settings FROM users WHERE id=?").bind(uid).first<any>();
      if(!row) return fail("User not found",404);
      let settings:any={}; try{settings=JSON.parse(row.settings||"{}")}catch{}
      Object.assign(settings,patch);
      await env.DB.prepare("UPDATE users SET settings=? WHERE id=?").bind(JSON.stringify(settings),uid).run();
      return json(settings);
    }
    if(path==="/api/me/private"&&method==="POST"){
      const b=await request.json().catch(()=>null) as any;
      if(typeof b?.private!=="boolean") return fail("Invalid value",400);
      await env.DB.prepare("UPDATE users SET private=? WHERE id=?").bind(b.private?1:0,uid).run();
      if(!b.private) await env.DB.prepare("UPDATE user_follows SET approved=1 WHERE followee=?").bind(uid).run();
      return json({private:b.private});
    }
    const list=path.match(/^\/api\/lists\/(blocked|close|restricted|muted)(?:\/([a-z0-9_]{3,20}))?$/);
    if(list&&method==="GET"&&!list[2]){
      const r=await env.DB.prepare("SELECT u.username FROM user_lists l JOIN users u ON u.id=l.target WHERE l.user_id=? AND l.kind=? ORDER BY u.username").bind(uid,list[1]).all();
      return json(r.results);
    }
    if(list&&method==="POST"&&list[2]){
      const t=await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(list[2]).first<any>();
      if(!t||t.id===uid) return fail("Cannot add this user",400);
      const del=await env.DB.prepare("DELETE FROM user_lists WHERE user_id=? AND kind=? AND target=?").bind(uid,list[1],t.id).run();
      const on=del.meta.changes===0;
      if(on){
        await env.DB.prepare("INSERT INTO user_lists(user_id,kind,target) VALUES(?,?,?)").bind(uid,list[1],t.id).run();
        if(list[1]==="blocked") await env.DB.prepare("DELETE FROM user_follows WHERE (follower=? AND followee=?) OR (follower=? AND followee=?)").bind(uid,t.id,t.id,uid).run();
      }
      return json({on});
    }
    const save=path.match(/^\/api\/saved\/(post|reel)\/(\d+)$/);
    if(save&&method==="POST"){
      const kind=save[1],id=Number(save[2]),del=await env.DB.prepare("DELETE FROM saved WHERE user_id=? AND kind=? AND item_id=?").bind(uid,kind,id).run();
      const saved=del.meta.changes===0;
      if(saved){
        const table=kind==="post"?"posts":"reels";
        if(!await env.DB.prepare("SELECT id FROM "+table+" WHERE id=?").bind(id).first()) return fail("Not found",404);
        await env.DB.prepare("INSERT INTO saved(user_id,kind,item_id) VALUES(?,?,?)").bind(uid,kind,id).run();
      }
      return json({saved});
    }
    if(path==="/api/activity/posts"&&method==="GET"){
      const r=await env.DB.prepare("SELECT id,media,body,created FROM posts WHERE user_id=? ORDER BY id DESC LIMIT 200").bind(uid).all();
      return json(r.results);
    }
    if(path==="/api/activity/comments"&&method==="GET"){
      const r=await env.DB.prepare("SELECT c.id,c.body,c.created,u.username owner FROM comments c JOIN posts p ON p.id=c.post_id JOIN users u ON u.id=p.user_id WHERE c.user_id=? ORDER BY c.id DESC LIMIT 100").bind(uid).all();
      return json(r.results);
    }
    if(path==="/api/report"&&method==="POST"){
      const body=String((await request.json().catch(()=>({})) as any).body||"").trim().slice(0,2000);
      if(body.length<5) return fail("Describe the problem in a few words",400);
      await env.DB.prepare("INSERT INTO reports(user_id,body) VALUES(?,?)").bind(uid,body).run();
      return json({ok:true},201);
    }


    const likeMatch=path.match(/^\/api\/posts\/(\d+)\/like$/);
    if(likeMatch&&method==="POST"){
      const id=Number(likeMatch[1]);
      const del=await env.DB.prepare("DELETE FROM likes WHERE user_id=? AND post_id=?").bind(uid,id).run();
      if(del.meta.changes===0){
        const post=await env.DB.prepare("SELECT user_id FROM posts WHERE id=?").bind(id).first<any>();
        if(!post) return fail("Post not found",404);
        await env.DB.prepare("INSERT INTO likes(user_id,post_id) VALUES(?,?) ON CONFLICT DO NOTHING").bind(uid,id).run();
        if(post.user_id!==uid) await env.DB.prepare("INSERT INTO notifications(user_id,actor,kind) VALUES(?,?,'like')").bind(post.user_id,uid).run();
      }
      return json({});
    }
    if(path==="/api/activity/likes"&&method==="GET"){
      const posts=await env.DB.prepare("SELECT 'post' kind,p.id,u.username,p.body,p.media FROM likes l JOIN posts p ON p.id=l.post_id JOIN users u ON u.id=p.user_id WHERE l.user_id=? AND (u.deactivated=0 OR p.user_id=?) AND (u.private=0 OR p.user_id=? OR EXISTS(SELECT 1 FROM user_follows f WHERE f.follower=? AND f.followee=p.user_id AND f.approved=1)) AND NOT EXISTS(SELECT 1 FROM user_lists b WHERE b.kind='blocked' AND ((b.user_id=? AND b.target=p.user_id) OR (b.user_id=p.user_id AND b.target=?))) AND (p.close_only=0 OR p.user_id=? OR EXISTS(SELECT 1 FROM user_lists c WHERE c.kind='close' AND c.user_id=p.user_id AND c.target=?)) ORDER BY p.id DESC LIMIT 100").bind(uid,uid,uid,uid,uid,uid,uid,uid).all();
      const reels=await env.DB.prepare("SELECT CASE WHEN r.platform='youtube' THEN 'yt' ELSE 'reel' END kind,r.id,r.platform,r.ref,r.creator,r.title FROM reel_likes l JOIN reels r ON r.id=l.reel_id WHERE l.user_id=? ORDER BY r.id DESC LIMIT 100").bind(uid).all();
      return json([...posts.results,...reels.results]);
    }

    return fail("This API route has not been migrated yet", 501);
  },
};
