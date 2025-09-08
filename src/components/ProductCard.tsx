'use client'

import { ShoppingCart, Eye, Star } from 'lucide-react'
import Image from 'next/image'

interface Product {
  id: string
  title: string
  description?: string
  price?: number
  compareAtPrice?: number
  images?: string[]
  vendor?: string
  available?: boolean
  inventoryQuantity?: number
  tags?: string[]
}

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
    }).format(price)
  }

  const getImageUrl = () => {
    if (product.images && product.images.length > 0) {
      return product.images[0]
    }
    return 'https://via.placeholder.com/300x300?text=No+Image'
  }

  const hasDiscount = product.compareAtPrice && product.price && product.compareAtPrice > product.price
  const discountPercentage = hasDiscount 
    ? Math.round(((product.compareAtPrice! - product.price!) / product.compareAtPrice!) * 100)
    : 0

  return (
    <div className="product-card group cursor-pointer">
      <div className="relative">
        {/* Product Image */}
        <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-200">
          <Image
            src={getImageUrl()}
            alt={product.title}
            width={300}
            height={300}
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
          />
        </div>

        {/* Discount Badge */}
        {hasDiscount && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            -{discountPercentage}%
          </div>
        )}

        {/* Stock Status */}
        {!product.available && (
          <div className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
            Agotado
          </div>
        )}

        {/* Quick Actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            <button className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
              <Eye className="w-4 h-4" />
            </button>
            {product.available && (
              <button className="bg-primary-600 text-white p-2 rounded-full hover:bg-primary-700 transition-colors duration-200">
                <ShoppingCart className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-3 space-y-2">
        {/* Vendor */}
        {product.vendor && (
          <p className="text-xs text-gray-500 uppercase tracking-wide">{product.vendor}</p>
        )}

        {/* Title */}
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors duration-200">
          {product.title}
        </h3>

        {/* Description */}
        {product.description && (
          <p className="text-xs text-gray-600 line-clamp-2">{product.description}</p>
        )}

        {/* Price */}
        <div className="flex items-center space-x-2">
          {product.price && (
            <span className="text-sm font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>
          )}
          {hasDiscount && (
            <span className="text-xs text-gray-500 line-through">
              {formatPrice(product.compareAtPrice!)}
            </span>
          )}
        </div>

        {/* Stock Info */}
        {product.inventoryQuantity !== undefined && (
          <div className="flex items-center justify-between text-xs">
            <span className={`${
              product.inventoryQuantity > 10 
                ? 'text-green-600' 
                : product.inventoryQuantity > 0 
                ? 'text-yellow-600' 
                : 'text-red-600'
            }`}>
              {product.inventoryQuantity > 0 
                ? `${product.inventoryQuantity} en stock`
                : 'Sin stock'
              }
            </span>
          </div>
        )}

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product.tags.slice(0, 3).map((tag, index) => (
              <span 
                key={index}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
            {product.tags.length > 3 && (
              <span className="text-xs text-gray-500">
                +{product.tags.length - 3} más
              </span>
            )}
          </div>
        )}

        {/* Rating (placeholder) */}
        <div className="flex items-center space-x-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star 
              key={star} 
              className="w-3 h-3 text-yellow-400 fill-current" 
            />
          ))}
          <span className="text-xs text-gray-500 ml-1">(4.5)</span>
        </div>
      </div>
    </div>
  )
}
