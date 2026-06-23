import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import type { Shop, ShopsData, Prefecture } from '@/types/shop'

// 中国5県の全市区町村（約107市町村）を網羅
// 市：半径8km / 町村：半径5km で検索
const MUNICIPALITIES: {
  prefecture: Prefecture
  name: string
  lat: number
  lng: number
  radius: number
}[] = [
  // ── 鳥取県（19市町村）──────────────────────────────
  { prefecture: '鳥取', name: '鳥取市',   lat: 35.5011, lng: 134.2351, radius: 8000 },
  { prefecture: '鳥取', name: '米子市',   lat: 35.4283, lng: 133.3314, radius: 8000 },
  { prefecture: '鳥取', name: '倉吉市',   lat: 35.4306, lng: 133.8268, radius: 8000 },
  { prefecture: '鳥取', name: '境港市',   lat: 35.5440, lng: 133.2326, radius: 5000 },
  { prefecture: '鳥取', name: '岩美町',   lat: 35.5942, lng: 134.3509, radius: 5000 },
  { prefecture: '鳥取', name: '若桜町',   lat: 35.3411, lng: 134.3914, radius: 5000 },
  { prefecture: '鳥取', name: '智頭町',   lat: 35.2664, lng: 134.2288, radius: 5000 },
  { prefecture: '鳥取', name: '八頭町',   lat: 35.4339, lng: 134.2872, radius: 5000 },
  { prefecture: '鳥取', name: '三朝町',   lat: 35.3688, lng: 133.8596, radius: 5000 },
  { prefecture: '鳥取', name: '湯梨浜町', lat: 35.4879, lng: 133.7153, radius: 5000 },
  { prefecture: '鳥取', name: '琴浦町',   lat: 35.4729, lng: 133.6485, radius: 5000 },
  { prefecture: '鳥取', name: '北栄町',   lat: 35.4870, lng: 133.7618, radius: 5000 },
  { prefecture: '鳥取', name: '日吉津村', lat: 35.4356, lng: 133.3602, radius: 3000 },
  { prefecture: '鳥取', name: '大山町',   lat: 35.3745, lng: 133.5277, radius: 5000 },
  { prefecture: '鳥取', name: '南部町',   lat: 35.3489, lng: 133.4072, radius: 5000 },
  { prefecture: '鳥取', name: '伯耆町',   lat: 35.3489, lng: 133.5277, radius: 5000 },
  { prefecture: '鳥取', name: '日野町',   lat: 35.2003, lng: 133.4537, radius: 5000 },
  { prefecture: '鳥取', name: '江府町',   lat: 35.2189, lng: 133.5429, radius: 5000 },
  { prefecture: '鳥取', name: '日南町',   lat: 35.0781, lng: 133.4537, radius: 5000 },

  // ── 島根県（19市町村）──────────────────────────────
  { prefecture: '島根', name: '松江市',     lat: 35.4723, lng: 133.0505, radius: 8000 },
  { prefecture: '島根', name: '浜田市',     lat: 34.8996, lng: 132.0807, radius: 8000 },
  { prefecture: '島根', name: '出雲市',     lat: 35.3672, lng: 132.7550, radius: 8000 },
  { prefecture: '島根', name: '益田市',     lat: 34.6742, lng: 131.8479, radius: 8000 },
  { prefecture: '島根', name: '大田市',     lat: 35.1931, lng: 132.4992, radius: 8000 },
  { prefecture: '島根', name: '安来市',     lat: 35.4300, lng: 133.2571, radius: 5000 },
  { prefecture: '島根', name: '江津市',     lat: 34.9938, lng: 132.2223, radius: 5000 },
  { prefecture: '島根', name: '雲南市',     lat: 35.2327, lng: 132.9031, radius: 5000 },
  { prefecture: '島根', name: '奥出雲町',   lat: 35.0958, lng: 133.0023, radius: 5000 },
  { prefecture: '島根', name: '飯南町',     lat: 35.0780, lng: 132.7042, radius: 5000 },
  { prefecture: '島根', name: '川本町',     lat: 34.9939, lng: 132.4879, radius: 5000 },
  { prefecture: '島根', name: '美郷町',     lat: 34.9378, lng: 132.6232, radius: 5000 },
  { prefecture: '島根', name: '邑南町',     lat: 34.8555, lng: 132.5474, radius: 5000 },
  { prefecture: '島根', name: '津和野町',   lat: 34.4670, lng: 131.7722, radius: 5000 },
  { prefecture: '島根', name: '吉賀町',     lat: 34.3718, lng: 131.8368, radius: 5000 },
  { prefecture: '島根', name: '海士町',     lat: 36.1040, lng: 133.0829, radius: 5000 },
  { prefecture: '島根', name: '西ノ島町',   lat: 36.1182, lng: 132.9952, radius: 5000 },
  { prefecture: '島根', name: '知夫村',     lat: 36.0781, lng: 132.9421, radius: 3000 },
  { prefecture: '島根', name: '隠岐の島町', lat: 36.2000, lng: 133.3167, radius: 5000 },

  // ── 岡山県（27市町村）──────────────────────────────
  { prefecture: '岡山', name: '岡山市',     lat: 34.6551, lng: 133.9195, radius: 8000 },
  { prefecture: '岡山', name: '倉敷市',     lat: 34.5850, lng: 133.7714, radius: 8000 },
  { prefecture: '岡山', name: '津山市',     lat: 35.0674, lng: 134.0004, radius: 8000 },
  { prefecture: '岡山', name: '玉野市',     lat: 34.4852, lng: 133.9518, radius: 5000 },
  { prefecture: '岡山', name: '笠岡市',     lat: 34.5048, lng: 133.5064, radius: 5000 },
  { prefecture: '岡山', name: '井原市',     lat: 34.5952, lng: 133.4685, radius: 5000 },
  { prefecture: '岡山', name: '総社市',     lat: 34.6764, lng: 133.7399, radius: 5000 },
  { prefecture: '岡山', name: '高梁市',     lat: 34.7944, lng: 133.6174, radius: 5000 },
  { prefecture: '岡山', name: '新見市',     lat: 34.9936, lng: 133.4689, radius: 5000 },
  { prefecture: '岡山', name: '備前市',     lat: 34.7188, lng: 134.1820, radius: 5000 },
  { prefecture: '岡山', name: '瀬戸内市',   lat: 34.6619, lng: 134.0978, radius: 5000 },
  { prefecture: '岡山', name: '赤磐市',     lat: 34.7576, lng: 134.0133, radius: 5000 },
  { prefecture: '岡山', name: '真庭市',     lat: 35.1167, lng: 133.7408, radius: 5000 },
  { prefecture: '岡山', name: '美作市',     lat: 35.0082, lng: 134.1543, radius: 5000 },
  { prefecture: '岡山', name: '浅口市',     lat: 34.5275, lng: 133.6041, radius: 5000 },
  { prefecture: '岡山', name: '和気町',     lat: 34.7841, lng: 134.0980, radius: 5000 },
  { prefecture: '岡山', name: '早島町',     lat: 34.5921, lng: 133.8281, radius: 3000 },
  { prefecture: '岡山', name: '里庄町',     lat: 34.5518, lng: 133.5900, radius: 3000 },
  { prefecture: '岡山', name: '矢掛町',     lat: 34.6253, lng: 133.5860, radius: 5000 },
  { prefecture: '岡山', name: '新庄村',     lat: 35.1849, lng: 133.5436, radius: 3000 },
  { prefecture: '岡山', name: '鏡野町',     lat: 35.1037, lng: 133.9526, radius: 5000 },
  { prefecture: '岡山', name: '勝央町',     lat: 35.0440, lng: 134.0703, radius: 5000 },
  { prefecture: '岡山', name: '奈義町',     lat: 35.1259, lng: 134.1714, radius: 5000 },
  { prefecture: '岡山', name: '西粟倉村',   lat: 35.1545, lng: 134.2596, radius: 3000 },
  { prefecture: '岡山', name: '久米南町',   lat: 34.9340, lng: 133.9553, radius: 5000 },
  { prefecture: '岡山', name: '美咲町',     lat: 35.0098, lng: 133.8819, radius: 5000 },
  { prefecture: '岡山', name: '吉備中央町', lat: 34.8780, lng: 133.7462, radius: 5000 },

  // ── 広島県（23市町村）──────────────────────────────
  { prefecture: '広島', name: '広島市',     lat: 34.3853, lng: 132.4553, radius: 8000 },
  { prefecture: '広島', name: '呉市',       lat: 34.2492, lng: 132.5619, radius: 8000 },
  { prefecture: '広島', name: '竹原市',     lat: 34.3407, lng: 132.9051, radius: 5000 },
  { prefecture: '広島', name: '三原市',     lat: 34.3993, lng: 133.0797, radius: 8000 },
  { prefecture: '広島', name: '尾道市',     lat: 34.4085, lng: 133.1945, radius: 8000 },
  { prefecture: '広島', name: '福山市',     lat: 34.4855, lng: 133.3625, radius: 8000 },
  { prefecture: '広島', name: '府中市',     lat: 34.5684, lng: 133.2332, radius: 5000 },
  { prefecture: '広島', name: '三次市',     lat: 34.8007, lng: 132.8594, radius: 5000 },
  { prefecture: '広島', name: '庄原市',     lat: 34.8569, lng: 133.0206, radius: 5000 },
  { prefecture: '広島', name: '大竹市',     lat: 34.1717, lng: 132.2212, radius: 5000 },
  { prefecture: '広島', name: '東広島市',   lat: 34.4265, lng: 132.7369, radius: 8000 },
  { prefecture: '広島', name: '廿日市市',   lat: 34.3497, lng: 132.3289, radius: 8000 },
  { prefecture: '広島', name: '安芸高田市', lat: 34.6745, lng: 132.7192, radius: 5000 },
  { prefecture: '広島', name: '江田島市',   lat: 34.2264, lng: 132.4565, radius: 5000 },
  { prefecture: '広島', name: '府中町',     lat: 34.3804, lng: 132.5413, radius: 3000 },
  { prefecture: '広島', name: '海田町',     lat: 34.3688, lng: 132.5475, radius: 3000 },
  { prefecture: '広島', name: '熊野町',     lat: 34.2986, lng: 132.6027, radius: 3000 },
  { prefecture: '広島', name: '坂町',       lat: 34.3186, lng: 132.5216, radius: 3000 },
  { prefecture: '広島', name: '安芸太田町', lat: 34.5795, lng: 132.1595, radius: 5000 },
  { prefecture: '広島', name: '北広島町',   lat: 34.6619, lng: 132.5474, radius: 5000 },
  { prefecture: '広島', name: '大崎上島町', lat: 34.2503, lng: 132.9276, radius: 5000 },
  { prefecture: '広島', name: '世羅町',     lat: 34.5955, lng: 133.0902, radius: 5000 },
  { prefecture: '広島', name: '神石高原町', lat: 34.6825, lng: 133.3072, radius: 5000 },

  // ── 山口県（19市町村）──────────────────────────────
  { prefecture: '山口', name: '下関市',       lat: 33.9538, lng: 130.9455, radius: 8000 },
  { prefecture: '山口', name: '宇部市',       lat: 33.9488, lng: 131.2461, radius: 8000 },
  { prefecture: '山口', name: '山口市',       lat: 34.1860, lng: 131.4706, radius: 8000 },
  { prefecture: '山口', name: '萩市',         lat: 34.4080, lng: 131.3981, radius: 8000 },
  { prefecture: '山口', name: '防府市',       lat: 34.0545, lng: 131.5618, radius: 8000 },
  { prefecture: '山口', name: '下松市',       lat: 34.0181, lng: 131.8679, radius: 5000 },
  { prefecture: '山口', name: '岩国市',       lat: 34.1661, lng: 132.2165, radius: 8000 },
  { prefecture: '山口', name: '光市',         lat: 33.9647, lng: 131.9426, radius: 5000 },
  { prefecture: '山口', name: '長門市',       lat: 34.3705, lng: 131.1836, radius: 5000 },
  { prefecture: '山口', name: '柳井市',       lat: 33.9606, lng: 132.1027, radius: 5000 },
  { prefecture: '山口', name: '美祢市',       lat: 34.1680, lng: 131.2018, radius: 5000 },
  { prefecture: '山口', name: '周南市',       lat: 34.0554, lng: 131.8655, radius: 8000 },
  { prefecture: '山口', name: '山陽小野田市', lat: 34.0031, lng: 131.1884, radius: 5000 },
  { prefecture: '山口', name: '周防大島町',   lat: 33.9225, lng: 132.3251, radius: 5000 },
  { prefecture: '山口', name: '和木町',       lat: 34.1744, lng: 132.2226, radius: 3000 },
  { prefecture: '山口', name: '上関町',       lat: 33.8456, lng: 132.0838, radius: 3000 },
  { prefecture: '山口', name: '田布施町',     lat: 33.9497, lng: 132.0375, radius: 3000 },
  { prefecture: '山口', name: '平生町',       lat: 33.9379, lng: 132.0717, radius: 3000 },
  { prefecture: '山口', name: '阿武町',       lat: 34.4929, lng: 131.5754, radius: 3000 },
]

// 住所から市区町村を抽出するヘルパー
function extractCity(address: string, prefecture: Prefecture): string {
  const match = address.match(new RegExp(`${prefecture}県?(.+?[市区町村])`))
  return match ? match[1] : '不明'
}

// 半径(m)から緯度経度の矩形バウンディングボックスを計算
function toBoundingBox(lat: number, lng: number, radiusM: number) {
  const latDelta = radiusM / 111000
  const lngDelta = radiusM / (111000 * Math.cos((lat * Math.PI) / 180))
  return {
    low:  { latitude: lat - latDelta, longitude: lng - lngDelta },
    high: { latitude: lat + latDelta, longitude: lng + lngDelta },
  }
}

// Google Places API (New) - Text Search でラーメン店を取得
async function searchOneArea(
  municipalityName: string,
  lat: number,
  lng: number,
  radius: number,
  prefecture: Prefecture,
  apiKey: string,
): Promise<Shop[]> {
  const url = 'https://places.googleapis.com/v1/places:searchText'

  const body = {
    textQuery: `ラーメン ${municipalityName}`,
    // locationRestriction は rectangle のみサポート
    locationRestriction: {
      rectangle: toBoundingBox(lat, lng, radius),
    },
    maxResultCount: 20,
    languageCode: 'ja',
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      // 必要なフィールドのみ取得してコストを抑える
      'X-Goog-FieldMask':
        'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.nationalPhoneNumber,places.currentOpeningHours',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Places API error: ${response.status} ${err}`)
  }

  const data = await response.json()
  const places = data.places ?? []

  return places.map((p: Record<string, unknown>): Shop => {
    const location = p.location as { latitude: number; longitude: number }
    const displayName = p.displayName as { text: string }
    const address = (p.formattedAddress as string) ?? ''
    const currentOpeningHours = p.currentOpeningHours as
      | { weekdayDescriptions?: string[] }
      | undefined

    return {
      id: p.id as string,
      name: displayName?.text ?? '不明',
      prefecture,
      city: extractCity(address, prefecture),
      address,
      phone: (p.nationalPhoneNumber as string) ?? undefined,
      lat: location?.latitude ?? lat,
      lng: location?.longitude ?? lng,
      rating: (p.rating as number) ?? undefined,
      user_ratings_total: (p.userRatingCount as number) ?? undefined,
      opening_hours: currentOpeningHours?.weekdayDescriptions
        ? { weekday_text: currentOpeningHours.weekdayDescriptions }
        : undefined,
      google_place_id: p.id as string,
      updated_at: new Date().toISOString(),
    }
  })
}

// APIレート制限を避けるためのスリープ
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function runBatchUpdate(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GOOGLE_PLACES_API_KEY not set' }, { status: 500 })
  }

  // place_id をキーにした重複排除用 Map
  const shopMap = new Map<string, Shop>()
  const errors: string[] = []
  let requestCount = 0

  for (const m of MUNICIPALITIES) {
    try {
      const shops = await searchOneArea(m.name, m.lat, m.lng, m.radius, m.prefecture, apiKey)
      shops.forEach((s) => shopMap.set(s.google_place_id, s))
      requestCount++

      // 10リクエストごとに100ms待機してレート制限を回避
      if (requestCount % 10 === 0) await sleep(100)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      errors.push(`${m.prefecture}/${m.name}: ${msg}`)
    }
  }

  const shops = Array.from(shopMap.values())

  const shopsData: ShopsData = {
    last_updated: new Date().toISOString(),
    shops,
  }

  const filePath = path.join(process.cwd(), 'data', 'shops.json')
  await writeFile(filePath, JSON.stringify(shopsData, null, 2), 'utf-8')

  // 県別集計
  const byPref: Record<string, number> = {}
  shops.forEach((s) => { byPref[s.prefecture] = (byPref[s.prefecture] ?? 0) + 1 })

  return NextResponse.json({
    success: true,
    total: shops.length,
    by_prefecture: byPref,
    api_requests: requestCount,
    errors: errors.length > 0 ? errors : undefined,
  })
}

// Vercel Cron は GET で呼び出す
export async function GET(request: NextRequest) {
  return runBatchUpdate(request)
}

// 手動実行用 POST
export async function POST(request: NextRequest) {
  return runBatchUpdate(request)
}
