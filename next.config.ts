import type { NextConfig } from "next";

const githubPages = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";

const config: NextConfig = {
  pageExtensions: githubPages ? ["tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js", "server.ts"],
  ...(githubPages && {
    output: "export",
    trailingSlash: true,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
    images: { unoptimized: true },
  }),
};

export default config;
