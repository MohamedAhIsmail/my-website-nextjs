import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* Images uploaded in the dashboard are stored on Cloudinary. */
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
};

export default nextConfig;
