"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export function MapLeaflet({
  lat,
  lng,
  zoom = 15,
  height = "400px",
  title = "Mekan",
}: {
  lat: number;
  lng: number;
  zoom?: number;
  height?: string;
  title?: string;
}) {
  const center = [lat, lng] as [number, number];

  return (
    <div className="w-full h-full rounded-lg border border-zinc-800 bg-zinc-800">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height }}
        whenReady={(map: any) => {
          // Center on load
          map.panTo([lat, lng]);
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng] as [number, number]}>
          <Popup>{title}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
