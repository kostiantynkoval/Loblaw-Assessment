import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // This environment resolves fakestoreapi.com to a non-public address.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fakestoreapi.com",
        pathname: "/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
