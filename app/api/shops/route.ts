import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'
import type { ShopsData, Prefecture } from '@/types/shop'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const prefecture = searchParams.get('prefecture') as Prefecture | null
  const city = searchParams.get('city')
  const q = searchParams.get('q')

  const filePath = path.join(process.cwd(), 'data', 'shops.json')
  const raw = await readFile(filePath, 'utf-8')
  const data: ShopsData = JSON.parse(raw)

  let shops = data.shops

  // 県フィルター
  if (prefecture) {
    shops = shops.filter((s) => s.prefecture === prefecture)
  }

  // 市区町村フィルター
  if (city) {
    shops = shops.filter((s) => s.city === city)
  }

  // 店名検索
  if (q) {
    const lower = q.toLowerCase()
    shops = shops.filter((s) => s.name.toLowerCase().includes(lower))
  }

  return NextResponse.json({
    last_updated: data.last_updated,
    total: shops.length,
    shops,
  })
}
