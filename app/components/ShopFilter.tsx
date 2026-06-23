'use client'

import { type Prefecture } from '@/types/shop'

const PREFECTURES: Prefecture[] = ['鳥取', '島根', '岡山', '広島', '山口']

interface Props {
  prefecture: Prefecture | ''
  city: string
  query: string
  cities: string[]
  onPrefectureChange: (v: Prefecture | '') => void
  onCityChange: (v: string) => void
  onQueryChange: (v: string) => void
}

export default function ShopFilter({
  prefecture,
  city,
  query,
  cities,
  onPrefectureChange,
  onCityChange,
  onQueryChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 p-4 bg-white rounded-lg shadow">
      {/* 店名検索 */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">店名で検索</label>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="例：一番星"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
        />
      </div>

      {/* 県フィルター */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">県</label>
        <select
          value={prefecture}
          onChange={(e) => {
            onPrefectureChange(e.target.value as Prefecture | '')
            onCityChange('') // 県が変わったら市区町村リセット
          }}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <option value="">全県</option>
          {PREFECTURES.map((p) => (
            <option key={p} value={p}>
              {p}県
            </option>
          ))}
        </select>
      </div>

      {/* 市区町村フィルター */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">市区町村</label>
        <select
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          disabled={!prefecture}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option value="">全市区町村</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
