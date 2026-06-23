'use client'

import dynamic from 'next/dynamic'
import { useState, useEffect, useMemo, useCallback } from 'react'
import type { Shop, Prefecture } from '@/types/shop'
import ShopFilter from './components/ShopFilter'
import ShopCard from './components/ShopCard'

// LeafletはSSR非対応のためクライアントサイドのみでロード
const RamenMap = dynamic(() => import('./components/RamenMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
      地図を読み込み中...
    </div>
  ),
})

export default function HomePage() {
  const [allShops, setAllShops] = useState<Shop[]>([])
  const [lastUpdated, setLastUpdated] = useState('')
  const [loading, setLoading] = useState(true)

  // フィルター状態
  const [prefecture, setPrefecture] = useState<Prefecture | ''>('')
  const [city, setCity] = useState('')
  const [query, setQuery] = useState('')
  const [selectedShopId, setSelectedShopId] = useState<string>('')

  // 初回データ取得
  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((data) => {
        setAllShops(data.shops)
        setLastUpdated(data.last_updated)
      })
      .finally(() => setLoading(false))
  }, [])

  // フィルター適用後の店舗リスト（クライアントサイドでフィルタリング）
  const filteredShops = useMemo(() => {
    let shops = allShops
    if (prefecture) shops = shops.filter((s) => s.prefecture === prefecture)
    if (city) shops = shops.filter((s) => s.city === city)
    if (query) {
      const lower = query.toLowerCase()
      shops = shops.filter((s) => s.name.toLowerCase().includes(lower))
    }
    return shops
  }, [allShops, prefecture, city, query])

  // 選択中の県に対応する市区町村一覧
  const cities = useMemo(() => {
    const prefShops = prefecture ? allShops.filter((s) => s.prefecture === prefecture) : []
    return [...new Set(prefShops.map((s) => s.city))].sort()
  }, [allShops, prefecture])

  const handleShopClick = useCallback((shop: Shop) => {
    setSelectedShopId(shop.id)
  }, [])

  const formatDate = (iso: string) => {
    if (!iso) return ''
    return new Date(iso).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  return (
    <div className="flex flex-col h-screen">
      {/* ヘッダー */}
      <header className="bg-red-700 text-white px-4 py-3 flex items-center justify-between flex-shrink-0 shadow-md">
        <div>
          <h1 className="text-lg font-bold tracking-wide">🍜 中国地方ラーメンDB</h1>
          <p className="text-xs text-red-200">鳥取・島根・岡山・広島・山口のラーメン店</p>
        </div>
        {lastUpdated && (
          <p className="text-xs text-red-200 hidden sm:block">
            データ更新: {formatDate(lastUpdated)}
          </p>
        )}
      </header>

      {/* メインコンテンツ */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左サイドバー */}
        <aside className="w-80 flex-shrink-0 flex flex-col border-r border-gray-200 bg-gray-50 overflow-hidden">
          <div className="p-3 border-b border-gray-200">
            <ShopFilter
              prefecture={prefecture}
              city={city}
              query={query}
              cities={cities}
              onPrefectureChange={setPrefecture}
              onCityChange={setCity}
              onQueryChange={setQuery}
            />
          </div>

          {/* 件数表示 */}
          <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-200">
            {loading ? '読み込み中...' : `${filteredShops.length}件のラーメン店`}
          </div>

          {/* 店舗リスト */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="text-center text-gray-400 py-8 text-sm">読み込み中...</div>
            ) : filteredShops.length === 0 ? (
              <div className="text-center text-gray-400 py-8 text-sm">
                条件に一致する店舗がありません
              </div>
            ) : (
              filteredShops.map((shop) => (
                <ShopCard
                  key={shop.id}
                  shop={shop}
                  isSelected={shop.id === selectedShopId}
                  onClick={() => handleShopClick(shop)}
                />
              ))
            )}
          </div>
        </aside>

        {/* 地図エリア */}
        <main className="flex-1 relative">
          <RamenMap
            shops={filteredShops}
            onShopClick={handleShopClick}
            selectedShopId={selectedShopId}
          />
        </main>
      </div>
    </div>
  )
}
