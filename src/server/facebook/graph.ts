import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";

/**
 * Фэйсбүүк хуудасны постыг Graph API-гаар татна.
 * ⚠️ Токен, appsecret_proof, хүсэлтийн URL-ийг ХЭЗЭЭ Ч логдохгүй, алдаанд оруулахгүй.
 */
export class FacebookGraphError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FacebookGraphError";
  }
}

export interface PagePhotoPost {
  fbPostId: string;
  message: string;
  permalinkUrl: string;
  imageUrl: string;
  createdTime: string;
}

const httpsUrl = z.url({ protocol: /^https$/ });

const postSchema = z.object({
  id: z.string().min(1),
  message: z.string().optional(),
  created_time: z.string().min(1),
  permalink_url: httpsUrl.optional(),
  full_picture: httpsUrl.optional(),
});

const responseSchema = z.object({ data: z.array(z.unknown()) });

const errorSchema = z.object({
  error: z.object({ code: z.number().optional(), type: z.string().optional() }),
});

function fail(detail: string): never {
  console.error(`[facebook] Graph алдаа: ${detail}`);
  throw new FacebookGraphError(`Graph API: ${detail}`);
}

export async function fetchPagePhotoPosts(limit = 25): Promise<PagePhotoPost[]> {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) fail("токен тохируулаагүй");
  const secret = process.env.META_APP_SECRET;
  const pageId = process.env.META_PAGE_ID || "me";
  const version = process.env.META_GRAPH_VERSION || "v23.0";

  const url = new URL(`https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}/posts`);
  url.searchParams.set("fields", "id,message,created_time,permalink_url,full_picture");
  url.searchParams.set("limit", String(limit));
  if (secret) {
    url.searchParams.set("appsecret_proof", createHmac("sha256", secret).update(token).digest("hex"));
  }

  let res: Response;
  let body: unknown;
  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    body = await res.json().catch(() => null);
  } catch (e) {
    // e.message-д URL орж болзошгүй тул зөвхөн нэрийг нь
    fail(`сүлжээ (${e instanceof Error ? e.name : "unknown"})`);
  }

  if (!res.ok) {
    const err = errorSchema.safeParse(body).data?.error;
    fail(`HTTP ${res.status}, code=${err?.code ?? "-"}, type=${err?.type ?? "-"}`);
  }
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) fail(`HTTP ${res.status}, хариуны бүтэц буруу`);

  // Зураггүй эсвэл буруу бүтэцтэй ганц пост бусдыг унагахгүй
  return parsed.data.data.flatMap((item) => {
    const post = postSchema.safeParse(item).data;
    if (!post?.full_picture) return [];
    return [
      {
        fbPostId: post.id,
        message: post.message ?? "",
        permalinkUrl: post.permalink_url ?? `https://www.facebook.com/${encodeURIComponent(post.id)}`,
        imageUrl: post.full_picture,
        createdTime: post.created_time,
      },
    ];
  });
}
