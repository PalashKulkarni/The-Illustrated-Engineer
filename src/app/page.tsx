import { journeyMetadata, journeyViewport } from "../config/site";
import { Journey } from "../features/journey/journey";
import { analyticsConfig } from "../lib/analytics/config";

export const metadata = journeyMetadata();
export const viewport = journeyViewport;

export default function HomePage() {
  return <Journey analytics={analyticsConfig("/")} />;
}
