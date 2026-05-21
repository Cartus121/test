export interface Category {
  id: string
  name: string
  slug: string
  created_at: string
}

export interface Article {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  image_url: string | null
  category_id: string | null
  author_name: string
  is_featured: boolean
  is_breaking: boolean
  view_count: number
  published_at: string
  updated_at: string
  created_at: string
  category?: Category
}
