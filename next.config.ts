import { createRequire } from "node:module";
import type { NextConfig } from "next";

const require = createRequire(import.meta.url);
const tailwindLoader = require.resolve("@tailwindcss/turbopack");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.trycloudflare.com"],
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  webpack(config) {
    const rules = config.module?.rules ?? [];
    for (const rule of rules) {
      if (
        !rule ||
        typeof rule !== "object" ||
        !("oneOf" in rule) ||
        !Array.isArray(rule.oneOf)
      ) {
        continue;
      }
      for (const item of rule.oneOf) {
        if (!item || typeof item !== "object" || !Array.isArray(item.use)) {
          continue;
        }
        const usesPostCss = item.use.some(
          (entry: unknown) =>
            typeof entry === "object" &&
            entry !== null &&
            "loader" in entry &&
            typeof (entry as { loader?: unknown }).loader === "string" &&
            (entry as { loader: string }).loader.includes("postcss-loader"),
        );
        if (!usesPostCss) continue;
        for (const entry of item.use) {
          if (
            typeof entry === "object" &&
            entry !== null &&
            "loader" in entry &&
            typeof (entry as { loader?: unknown }).loader === "string" &&
            (entry as { loader: string }).loader.includes("css-loader") &&
            "options" in entry &&
            typeof (entry as { options?: unknown }).options === "object" &&
            (entry as { options: Record<string, unknown> | null }).options !== null
          ) {
            const opts = (entry as { options: Record<string, unknown> }).options;
            if (typeof opts.importLoaders === "number") {
              opts.importLoaders += 1;
            }
          }
        }
        item.use.push({ loader: tailwindLoader });
      }
    }
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      cuelume: false,
    };
    return config;
  },
};

export default nextConfig;
