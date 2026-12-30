import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    // 75 is the default; 90 keeps the tree and ornaments sharp.
    qualities: [75, 90],
  },
};

export default nextConfig;
