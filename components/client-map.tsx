"use client";

import dynamic from "next/dynamic";

const MapLeaflet = dynamic(
  () => import("@/components/ui/map-leaflet").then((mod) => mod.MapLeaflet),
  { ssr: false }
);

export function ClientMap({
  lat,
  lng,
  height,
  title,
}: {
  lat: number;
  lng: number;
  height?: string;
  title?: string;
}) {
  return (
    <MapLeaflet lat={lat} lng={lng} height={height ?? "250px"} title={title} />
  );
}
