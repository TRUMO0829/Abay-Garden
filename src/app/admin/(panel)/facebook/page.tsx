// Фэйсбүүк хуудаснаас татсан постууд.
import { FacebookPostsManager } from "@/components/admin/FacebookPostsManager";
import { getAllFacebookPosts, isFacebookConfigured } from "@/lib/facebook-posts";
import { getAdminContext } from "@/server/admin-auth";

export default async function AdminFacebookPage() {
  const { isAdmin } = await getAdminContext();
  if (!isAdmin) return null;
  const configured = isFacebookConfigured();
  const posts = await getAllFacebookPosts();

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Фэйсбүүк постер</h1>
      <p className="mt-1 text-muted">Фэйсбүүк хуудаснаас татсан постууд. Сайтад харуулахгүй постоо «Нуух» товчоор нууна.</p>
      {!configured && (
        <div className="mt-6 rounded-tile bg-sun-soft p-6 text-ink">
          <p className="font-bold">Фэйсбүүкийн токен тохируулаагүй байна</p>
          <p className="mt-2 text-sm">Серверийн орчны хувьсагчид дараах нэрсийг утгатай нь нэмээд сайтыг дахин ажиллуулна уу:</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {["META_PAGE_ACCESS_TOKEN", "META_APP_SECRET", "META_PAGE_ID"].map((name) => (
              <li key={name}>
                <code className="break-all">{name}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
      <FacebookPostsManager posts={posts} configured={configured} />
    </>
  );
}
