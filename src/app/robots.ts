import type { MetadataRoute } from "next";
import { canIndex, publicSite } from "../config/site";

export default function robots():MetadataRoute.Robots {
  if (!canIndex()) return {rules:{userAgent:"*",disallow:"/"}};
  return {
    rules:{userAgent:"*",allow:"/",disallow:"/api/"},
    sitemap:new URL("sitemap.xml",publicSite.url).href,
  };
}
