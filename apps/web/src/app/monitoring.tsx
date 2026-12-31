"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { publicMonitoringUrl } from "./monitoring.policy";

export function SiteMonitoring({
  origin,
  allowedPaths,
}: {
  origin: string;
  allowedPaths: readonly string[];
}) {
  return (
    <>
      <Analytics
        mode="production"
        debug={false}
        beforeSend={(event) => {
          if (event.type !== "pageview") return null;
          const url = publicMonitoringUrl(event.url, origin, allowedPaths);
          return url ? { ...event, url: url.href } : null;
        }}
      />
      <SpeedInsights
        debug={false}
        sampleRate={0.5}
        beforeSend={(event) => {
          const url = publicMonitoringUrl(event.url, origin, allowedPaths);
          return url ? { ...event, url: url.href, route: url.pathname } : null;
        }}
      />
    </>
  );
}
