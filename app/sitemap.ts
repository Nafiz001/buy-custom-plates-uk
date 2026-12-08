import type { MetadataRoute } from "next";
import { allPages } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...allPages().values()].map((p) => ({ url: p.meta.canonical }));
}
