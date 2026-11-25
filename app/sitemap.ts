import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

type ChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://menyuQam.az";

  const staticRoutes = [
    "",
    "/search",
    "/auth/signin",
    "/auth/signup",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "daily" as ChangeFrequency,
    priority: route === "" ? 1 : 0.8,
  }));

  let restaurantRoutes: MetadataRoute.Sitemap = [];
  try {
    const restaurants = await prisma.restaurant.findMany({
      where: { isArchived: false },
      select: { slug: true, updatedAt: true },
    });

    restaurantRoutes = restaurants.map((r) => ({
      url: `${baseUrl}/restaurant/${r.slug}`,
      lastModified: r.updatedAt?.toISOString() ?? new Date().toISOString(),
      changeFrequency: "weekly" as ChangeFrequency,
      priority: 0.9,
    }));
  } catch {
    // DB unavailable during build - return static routes only
  }

  return [...staticRoutes, ...restaurantRoutes];
}
