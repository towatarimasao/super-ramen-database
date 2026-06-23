// ラーメン店の型定義
export type Prefecture = '鳥取' | '島根' | '岡山' | '広島' | '山口'

export interface OpeningHours {
  weekday_text: string[]
  open_now?: boolean
}

export interface Shop {
  id: string
  name: string
  prefecture: Prefecture
  city: string          // 市区町村
  address: string
  phone?: string
  lat: number
  lng: number
  rating?: number
  user_ratings_total?: number
  opening_hours?: OpeningHours
  google_place_id: string
  updated_at: string    // ISO 8601
}

export interface ShopsData {
  last_updated: string
  shops: Shop[]
}
