/** @type {import('next').NextConfig} */
const nextConfig = {
  // Runs on Netlify's Next.js runtime: API routes, the admin area, the database and Blobs.
  // URLs without a trailing slash; old links ending in "/" redirect once.
  trailingSlash: false,
  // Native/large server packages stay outside the server bundle
  serverExternalPackages: ["sharp", "heic-convert", "@prisma/client", "pg"],
  experimental: {
    // Photo uploads from phones can be several MB
    serverActions: { bodySizeLimit: "10mb" },
  },
};

export default nextConfig;
