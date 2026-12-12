/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    unoptimized: true,
  },
  // Backend Go (frontend murni): proxy same-origin "/api/*" →
  // alamat dari env BACKEND_URL — jangan hardcode (backend-go.md §7).
  async rewrites() {
    const target = process.env.BACKEND_URL;
    if (!target) return [];
    return [{ source: "/api/:path*", destination: `${target}/api/:path*` }];
  },
};

export default nextConfig;
