import type { MetadataRoute } from "next";
import { canIndex, publicSite } from "../config/site";

export default function sitemap():MetadataRoute.Sitemap {
  return canIndex() ? [{url:publicSite.url}] : [];
}
