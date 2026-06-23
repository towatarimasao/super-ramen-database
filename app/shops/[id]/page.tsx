import { readFile } from 'fs/promises'
import path from 'path'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { ShopsData } from '@/types/shop'

interface Props {
  params: Promise<{ id: string }>
}

// 静的生成用のパラメータ一覧
export async function generateStaticParams() {
  const filePath = path.join(process.cwd(), 'data', 'shops.json')
  const raw = await readFile(filePath, 'utf-8')
  const data: ShopsData = JSON.parse(raw)
  return data.shops.map((s) => ({ id: s.id }))
}

export default async function ShopDetailPage({ params }: Props) {
  const { id } = await params

  const filePath = path.join(process.cwd(), 'data', 'shops.json')
  const raw = await readFile(filePath, 'utf-8')
  const data: ShopsData = JSON.parse(raw)

  const shop = data.shops.find((s) => s.id === id)
  if (!shop) notFound()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-red-700 text-white px-4 py-3 shadow-md">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link href="/" className="text-red-200 hover:text-white text-sm">
            ← 一覧に戻る
          </Link>
          <h1 className="text-base font-bold">🍜 中国地方ラーメンDB</h1>
        </div>
      </header>

      {/* 詳細コンテンツ */}
      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {/* 店名・評価 */}
        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="text-2xl font-bold text-gray-800">{shop.name}</h2>
          <p className="text-gray-500 text-sm mt-1">
            {shop.prefecture}県 &gt; {shop.city}
          </p>
          {shop.rating && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-yellow-400 text-lg">★</span>
              <span className="text-xl font-semibold">{shop.rating.toFixed(1)}</span>
              <span className="text-gray-400 text-sm">({shop.user_ratings_total}件の評価)</span>
            </div>
          )}
        </div>

        {/* 基本情報 */}
        <div className="bg-white rounded-lg shadow p-5 space-y-3">
          <h3 className="font-semibold text-gray-700 border-b pb-2">基本情報</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex gap-3">
              <dt className="text-gray-500 w-16 flex-shrink-0">住所</dt>
              <dd className="text-gray-800">{shop.address}</dd>
            </div>
            {shop.phone && (
              <div className="flex gap-3">
                <dt className="text-gray-500 w-16 flex-shrink-0">電話</dt>
                <dd>
                  <a href={`tel:${shop.phone}`} className="text-red-600 hover:underline">
                    {shop.phone}
                  </a>
                </dd>
              </div>
            )}
            <div className="flex gap-3">
              <dt className="text-gray-500 w-16 flex-shrink-0">座標</dt>
              <dd className="text-gray-600 text-xs">
                {shop.lat.toFixed(6)}, {shop.lng.toFixed(6)}
              </dd>
            </div>
          </dl>
        </div>

        {/* 営業時間 */}
        {shop.opening_hours?.weekday_text && (
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="font-semibold text-gray-700 border-b pb-2 mb-3">営業時間</h3>
            <ul className="space-y-1 text-sm">
              {shop.opening_hours.weekday_text.map((line, i) => (
                <li key={i} className="text-gray-700">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Google Maps リンク */}
        <div className="bg-white rounded-lg shadow p-5">
          <a
            href={`https://www.google.com/maps/place/?q=place_id:${shop.google_place_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            Google Maps で開く →
          </a>
        </div>

        <p className="text-xs text-gray-400 text-center pb-4">
          最終更新: {new Date(shop.updated_at).toLocaleDateString('ja-JP')}
        </p>
      </main>
    </div>
  )
}
