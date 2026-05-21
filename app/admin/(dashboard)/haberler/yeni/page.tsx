import { createClient } from '@/lib/supabase/server'
import { ArticleForm } from '@/components/admin/article-form'
import type { Category } from '@/lib/types'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

export default async function NewArticlePage() {
  const categories = await getCategories()

  return (
    <div className="p-6">
      <ArticleForm categories={categories} />
    </div>
  )
}
