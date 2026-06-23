'use client'

import { useEffect, useRef } from 'react'
import type { Shop } from '@/types/shop'

interface Props {
  shops: Shop[]
  onShopClick?: (shop: Shop) => void
  selectedShopId?: string
}

// Leafletはクライアントのみ動作のため動的インポート
export default function RamenMap({ shops, onShopClick, selectedShopId }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletMapRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<Map<string, any>>(new Map())

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return

    // Leafletを動的にインポート（SSR回避）
    import('leaflet').then((L) => {
      // デフォルトアイコンのパス修正（Next.js ビルドで壊れる問題の回避）
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      // 中国地方の中心に初期表示
      const map = L.map(mapRef.current!).setView([34.5, 133.0], 8)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map)

      leafletMapRef.current = map

      // ピンを追加
      shops.forEach((shop) => {
        const marker = L.marker([shop.lat, shop.lng])
          .addTo(map)
          .bindPopup(
            `<div class="text-sm">
              <p class="font-bold">${shop.name}</p>
              <p class="text-gray-600">${shop.address}</p>
              ${shop.rating ? `<p>★ ${shop.rating} (${shop.user_ratings_total ?? 0}件)</p>` : ''}
            </div>`,
          )

        marker.on('click', () => {
          onShopClick?.(shop)
        })

        markersRef.current.set(shop.id, marker)
      })
    })

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
        markersRef.current.clear()
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 店舗データが変わったらピンを更新
  useEffect(() => {
    if (!leafletMapRef.current) return

    import('leaflet').then((L) => {
      // 既存マーカーを全削除
      markersRef.current.forEach((m) => m.remove())
      markersRef.current.clear()

      shops.forEach((shop) => {
        const isSelected = shop.id === selectedShopId
        const icon = isSelected
          ? L.divIcon({
              className: '',
              html: '<div style="background:#ef4444;width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.5)"></div>',
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })
          : new L.Icon.Default()

        const marker = L.marker([shop.lat, shop.lng], { icon })
          .addTo(leafletMapRef.current)
          .bindPopup(
            `<div class="text-sm">
              <p class="font-bold">${shop.name}</p>
              <p class="text-gray-600">${shop.address}</p>
              ${shop.rating ? `<p>★ ${shop.rating} (${shop.user_ratings_total ?? 0}件)</p>` : ''}
            </div>`,
          )

        marker.on('click', () => {
          onShopClick?.(shop)
        })

        // 選択中の店舗はポップアップを開く
        if (isSelected) {
          marker.openPopup()
          leafletMapRef.current.setView([shop.lat, shop.lng], 14)
        }

        markersRef.current.set(shop.id, marker)
      })
    })
  }, [shops, selectedShopId, onShopClick])

  return <div ref={mapRef} className="w-full h-full" />
}
