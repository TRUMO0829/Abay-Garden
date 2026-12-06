import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Галерейн зураг Supabase Storage (bucket `abay-media`)-ээс
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
