import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { FeaturedArticle } from '@/components/featured-article'
import { ArticleCard } from '@/components/article-card'
import { ArticleListItem } from '@/components/article-list-item'
import type { Article, Category } from '@/lib/types'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('name')
  return data || []
}

async function getFeaturedArticle(): Promise<Article | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .eq('is_featured', true)
    .order('published_at', { ascending: false })
    .limit(1)
    .single()
  return data
}

async function getBreakingNews(): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .eq('is_breaking', true)
    .order('published_at', { ascending: false })
    .limit(5)
  return data || []
}

async function getLatestArticles(): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .order('published_at', { ascending: false })
    .limit(12)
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

export const revalidate = 60

export default async function HomePage() {
  const [categories, featuredArticle, breakingNews, latestArticles, mostReadArticles] = await Promise.all([
    getCategories(),
    getFeaturedArticle(),
    getBreakingNews(),
    getLatestArticles(),
    getMostReadArticles(),
  ])

  const hasContent = featuredArticle || latestArticles.length > 0

  return (
    <div className="min-h-screen bg-background">
      <Header categories={categories} />
      
      <main className="mx-auto max-w-7xl px-4 py-6">
        {!hasContent ? (
          <div className="py-20 text-center">
            <h1 className="text-2xl font-bold text-foreground">Hos Geldiniz!</h1>
            <p className="mt-4 text-muted-foreground">
              Henuz haber eklenmemis. Admin panelinden haber ekleyebilirsiniz.
            </p>
            <a 
              href="/admin" 
              className="mt-6 inline-block rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Admin Paneline Git
            </a>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main content */}
            <div className="lg:col-span-2">
              {/* Featured article */}
              {featuredArticle && (
                <section className="mb-8">
                  <FeaturedArticle article={featuredArticle} />
                </section>
              )}

              {/* Breaking news carousel */}
              {breakingNews.length > 0 && (
                <section className="mb-8">
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
                    <span className="h-3 w-3 animate-pulse rounded-full bg-primary" />
                    Son Dakika
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {breakingNews.map((article) => (
                      <ArticleCard key={article.id} article={article} size="sm" />
                    ))}
                  </div>
                </section>
              )}

              {/* Latest articles */}
              {latestArticles.length > 0 && (
                <section>
                  <h2 className="mb-4 text-lg font-bold text-foreground">
                    Son Haberler
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {latestArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-1">
              {/* Most read */}
              {mostReadArticles.length > 0 && (
                <div className="rounded-lg bg-card p-4 shadow-sm">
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
        )}
      </main>

      <Footer categories={categories} />
    </div>
  )
}
