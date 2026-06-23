import type { Shop } from '@/types/shop'
import Link from 'next/link'

interface Props {
  shop: Shop
  isSelected?: boolean
  onClick?: () => void
}

export default function ShopCard({ shop, isSelected, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-lg border cursor-pointer transition-colors hover:bg-red-50 ${
        isSelected ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/shops/${shop.id}`}
            className="font-medium text-sm hover:text-red-600 truncate block"
            onClick={(e) => e.stopPropagation()}
          >
            {shop.name}
          </Link>
          <p className="text-xs text-gray-500 mt-0.5">
            {shop.prefecture}県 {shop.city}
          </p>
          <p className="text-xs text-gray-400 truncate">{shop.address}</p>
        </div>
        {shop.rating && (
          <div className="flex-shrink-0 text-right">
            <span className="text-yellow-500 text-xs">★</span>
            <span className="text-sm font-medium">{shop.rating.toFixed(1)}</span>
            <p className="text-xs text-gray-400">{shop.user_ratings_total}件</p>
          </div>
        )}
      </div>
    </div>
  )
}
