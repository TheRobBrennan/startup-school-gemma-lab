import type { NextConfig } from "next";

import pkg from "./package.json";

const nextConfig: NextConfig = {
  // Baked in at build time, so an open tab knows which release it is running.
  env: { NEXT_PUBLIC_APP_VERSION: pkg.version },
};

export default nextConfig;
