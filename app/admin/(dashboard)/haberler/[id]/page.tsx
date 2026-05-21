import { createClient } from '@/lib/supabase/server'
import { ArticleForm } from '@/components/admin/article-form'
import { notFound } from 'next/navigation'
import type { Article, Category } from '@/lib/types'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getArticle(id: string): Promise<Article | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .eq('id', id)
    .single()
  return data
}

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [categories, article] = await Promise.all([
    getCategories(),
    getArticle(id),
  ])

  if (!article) {
    notFound()
  }

  return (
    <div className="p-6">
      <ArticleForm article={article} categories={categories} />
    </div>
  )
}
