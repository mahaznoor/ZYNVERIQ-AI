import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.CONTAINER_BUILD === '1' ? 'standalone' : undefined,
  poweredByHeader:false,
  async headers(){

    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
    ]}];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
