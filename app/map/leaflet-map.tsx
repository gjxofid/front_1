"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { spineColor } from "@/lib/colors";
import type { Shop } from "@/lib/data";

const pin = (color: string) =>
  L.divIcon({
    className: "",
    html: `<span style="display:block;width:24px;height:32px;background:${color};border:2px solid #f7f1e4;border-radius:3px 3px 0 0;box-shadow:0 1px 3px rgba(0,0,0,.4)"></span>`,
    iconSize: [24, 32],
    iconAnchor: [12, 32],
    popupAnchor: [0, -30],
  });

function FlyTo({ shop, markers }: { shop?: Shop; markers: Map<string, L.Marker> }) {
  const map = useMap();
  // 우크라이나 국기 접두어를 빼서 출처 표시를 조용하게
  useEffect(() => {
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  }, [map]);
  useEffect(() => {
    if (!shop) return;
    map.flyTo([shop.lat, shop.lng], 15, { duration: 0.6 });
    markers.get(shop.id)?.openPopup();
  }, [shop, map, markers]);
  return null;
}

type Props = {
  shops: Shop[];
  /** 고르면 그 서점으로 날아가 팝업을 연다 */
  selected?: Shop;
  /** 처음부터 이 서점을 가운데 두고 확대해서 연다 (팝업은 열지 않음) */
  initial?: Shop;
  onSelect: (id: string) => void;
};

export default function LeafletMap({ shops, selected, initial, onSelect }: Props) {
  const [markers] = useState(() => new Map<string, L.Marker>());
  return (
    <MapContainer center={initial ? [initial.lat, initial.lng] : [37.555, 126.98]} zoom={initial ? 15 : 11} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {shops.map((s) => (
        <Marker
          key={s.id}
          position={[s.lat, s.lng]}
          icon={pin(spineColor(s.id))}
          title={s.name}
          alt={s.name}
          ref={(m) => {
            if (m) markers.set(s.id, m);
            else markers.delete(s.id);
          }}
          eventHandlers={{ click: () => onSelect(s.id) }}
        >
          <Popup autoPanPadding={[24, 24]}>
            <strong className="font-heading text-base text-walnut">{s.name}</strong>
            <br />
            {s.district}
            {s.hasCafe && ", 카페 있음"}
            <br />
            {s.hours}
            <br />
            <Link href={`/shops/${s.id}`}>자세히 보기</Link>
          </Popup>
        </Marker>
      ))}
      <FlyTo shop={selected} markers={markers} />
    </MapContainer>
  );
}
