/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Use the new experimental app-dir path mapping
  // This helps Vercel understand the project structure
  async redirects() {
    return [
      {
        source: "/login",
        destination: "/auth/login",
        permanent: false,
      },
      {
        source: "/register",
        destination: "/auth/register",
        permanent: false,
      },
      {
        source: "/forgot-password",
        destination: "/auth/forgot-password",
        permanent: false,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: "/api/newsletter",
        destination: "/api/newsletter/route",
      },
      {
        source: "/api/webhooks/stripe",
        destination: "/api/webhooks/stripe/route",
      },
    ]
  },
}