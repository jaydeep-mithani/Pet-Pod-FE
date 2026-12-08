import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Crawlers that get a page's title, preview and robots tags in <head>. For
  // everyone else Next streams them into <body> later, where many link
  // previewers don't look. This replaces Next's built-in list (and covers it),
  // adding Googlebot, Bluesky, Mastodon, Pinterest and other "bots".
  htmlLimitedBots:
    /bot|crawl|spider|preview|google|facebook|whatsapp|lighthouse|slurp|yandex|sogou|tumblr|vkshare|ia_archiver|yeti|bluesky|mastodon|pinterest|embed/i,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
