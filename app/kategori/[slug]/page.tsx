import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ArticleCard } from '@/components/article-card'
import { ArticleListItem } from '@/components/article-list-item'
import { notFound } from 'next/navigation'
import type { Article, Category } from '@/lib/types'
import type { Metadata } from 'next'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single()
  return data
}

async function getArticlesByCategory(categoryId: string): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .eq('category_id', categoryId)
    .order('published_at', { ascending: false })
  return data || []
}

async function getMostReadArticles(): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .order('view_count', { ascending: false })
    .limit(8)
  return data || []
}

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  
  if (!category) {
    return { title: 'Kategori bulunamadi' }
  }

  return {
    title: `${category.name} Haberleri | Haber Portal`,
    description: `${category.name} kategorisindeki son haberler`,
  }
}

export const revalidate = 60

export default async function CategoryPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params
  const [categories, category, mostReadArticles] = await Promise.all([
    getCategories(),
    getCategoryBySlug(slug),
    getMostReadArticles(),
  ])

  if (!category) {
    notFound()
  }

  const articles = await getArticlesByCategory(category.id)

  return (
    <div className="min-h-screen bg-background">
      <Header categories={categories} />
      
      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Page header */}
        <header className="mb-8 border-b border-border pb-4">
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            {category.name}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {articles.length} haber bulundu
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Articles grid */}
          <div className="lg:col-span-2">
            {articles.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">Bu kategoride henuz haber bulunmuyor.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            {mostReadArticles.length > 0 && (
              <div className="sticky top-24 rounded-lg bg-card p-4 shadow-sm">
                <h3 className="mb-4 text-lg font-bold text-card-foreground">
                  Cok Okunanlar
                </h3>
                <div className="divide-y divide-border">
                  {mostReadArticles.map((article, index) => (
                    <ArticleListItem 
                      key={article.id} 
                      article={article} 
                      rank={index + 1} 
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      <Footer categories={categories} />
    </div>
  )
}
