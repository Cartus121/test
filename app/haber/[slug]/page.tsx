import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ArticleListItem } from '@/components/article-list-item'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Article, Category } from '@/lib/types'
import type { Metadata } from 'next'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getArticle(slug: string): Promise<Article | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .eq('slug', slug)
    .single()
  return data
}

async function getRelatedArticles(categoryId: string | null, currentId: string): Promise<Article[]> {
  const supabase = await createClient()
  let query = supabase
    .from('articles')
    .select('*, category:categories(*)')
    .neq('id', currentId)
    .order('published_at', { ascending: false })
    .limit(5)
  
  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }
  
  const { data } = await query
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

async function incrementViewCount(id: string) {
  const supabase = await createClient()
  await supabase.rpc('increment_view_count', { article_id: id }).catch(() => {
    // Ignore if function doesn't exist
  })
}

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)
  
  if (!article) {
    return { title: 'Haber bulunamadi' }
  }

  return {
    title: `${article.title} | Haber Portal`,
    description: article.excerpt || article.title,
  }
}

export const revalidate = 60

export default async function ArticlePage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params
  const [categories, article, mostReadArticles] = await Promise.all([
    getCategories(),
    getArticle(slug),
    getMostReadArticles(),
  ])

  if (!article) {
    notFound()
  }

  const relatedArticles = await getRelatedArticles(article.category_id, article.id)

  // Increment view count (non-blocking)
  incrementViewCount(article.id)

  return (
    <div className="min-h-screen bg-background">
      <Header categories={categories} />
      
      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <ol className="flex items-center gap-2 text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-primary">
                Haberler
              </Link>
            </li>
            {article.category && (
              <>
                <li>&gt;</li>
                <li>
                  <Link 
                    href={`/kategori/${article.category.slug}`} 
                    className="hover:text-primary"
                  >
                    {article.category.name}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Article content */}
          <article className="lg:col-span-2">
            <header className="mb-6">
              <h1 className="text-2xl font-bold leading-tight text-foreground md:text-3xl lg:text-4xl">
                {article.title}
              </h1>
              
              {article.excerpt && (
                <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                  {article.excerpt}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                    {article.author_name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-foreground">{article.author_name}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  <span>Yayinlanma: </span>
                  <time>
                    {new Date(article.published_at).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
                {article.updated_at !== article.published_at && (
                  <div className="text-sm text-muted-foreground">
                    <span>Guncelleme: </span>
                    <time>
                      {new Date(article.updated_at).toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>
                )}
              </div>

              {/* Tags */}
              {article.category && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/kategori/${article.category.slug}`}
                    className="inline-block rounded border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
                  >
                    {article.category.name}
                  </Link>
                </div>
              )}
            </header>

            {/* Featured image */}
            {article.image_url && (
              <div className="relative mb-6 aspect-video overflow-hidden rounded-lg">
                <Image
                  src={article.image_url}
                  alt={article.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Article body */}
            <div className="prose prose-lg max-w-none text-foreground prose-headings:text-foreground prose-p:text-foreground prose-a:text-primary prose-strong:text-foreground">
              {article.content.split('\n').map((paragraph, index) => (
                paragraph.trim() && <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Share buttons */}
            <div className="mt-8 flex items-center gap-4 border-t border-border pt-6">
              <span className="text-sm font-medium text-muted-foreground">Paylas:</span>
              <div className="flex gap-2">
                <button 
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1DA1F2] text-card transition-opacity hover:opacity-80"
                  aria-label="Twitter paylas"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </button>
                <button 
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-card transition-opacity hover:opacity-80"
                  aria-label="Facebook paylas"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </button>
                <button 
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-card transition-opacity hover:opacity-80"
                  aria-label="WhatsApp paylas"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Related articles */}
            {relatedArticles.length > 0 && (
              <section className="mt-8 border-t border-border pt-8">
                <h2 className="mb-4 text-xl font-bold text-foreground">
                  Ilgili Haberler
                </h2>
                <div className="space-y-0 divide-y divide-border">
                  {relatedArticles.map((relatedArticle) => (
                    <ArticleListItem key={relatedArticle.id} article={relatedArticle} />
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            {/* Most read */}
            {mostReadArticles.length > 0 && (
              <div className="sticky top-24 rounded-lg bg-card p-4 shadow-sm">
                <h3 className="mb-4 text-lg font-bold text-card-foreground">
                  Cok Okunanlar
                </h3>
                <div className="divide-y divide-border">
                  {mostReadArticles.map((readArticle, index) => (
                    <ArticleListItem 
                      key={readArticle.id} 
                      article={readArticle} 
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
