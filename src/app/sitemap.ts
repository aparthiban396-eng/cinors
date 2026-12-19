import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

const BASE_URL = "https://www.cinors.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/services/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/why-us/`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/process/`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/showcase/`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/get-quote/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/reviews/`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/faq/`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/blog/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/privacy-policy/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms/`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}/`,
    lastModified: post.updated || post.date,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...blogRoutes];
}
