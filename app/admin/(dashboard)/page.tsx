import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Newspaper, FolderOpen, Eye, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import type { Article } from '@/lib/types'

async function getStats() {
  const supabase = await createClient()
  
  const [
    { count: articleCount },
    { count: categoryCount },
    { data: articles }
  ] = await Promise.all([
    supabase.from('articles').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('articles').select('view_count')
  ])

  const totalViews = articles?.reduce((sum, a) => sum + (a.view_count || 0), 0) || 0

  return {
    articleCount: articleCount || 0,
    categoryCount: categoryCount || 0,
    totalViews,
  }
}

async function getRecentArticles(): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .order('created_at', { ascending: false })
    .limit(5)
  return data || []
}

export default async function AdminDashboardPage() {
  const [stats, recentArticles] = await Promise.all([
    getStats(),
    getRecentArticles(),
  ])

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Haber portalinizin genel durumu</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Haber
            </CardTitle>
            <Newspaper className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.articleCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Kategori
            </CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.categoryCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Goruntulenme
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.totalViews.toLocaleString('tr-TR')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ortalama Goruntulenme
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats.articleCount > 0 
                ? Math.round(stats.totalViews / stats.articleCount).toLocaleString('tr-TR') 
                : 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent articles */}
      <Card>
        <CardHeader>
          <CardTitle>Son Eklenen Haberler</CardTitle>
        </CardHeader>
        <CardContent>
          {recentArticles.length === 0 ? (
            <p className="py-4 text-center text-muted-foreground">
              Henuz haber eklenmemis.{' '}
              <Link href="/admin/haberler/yeni" className="text-primary hover:underline">
                Ilk haberinizi ekleyin
              </Link>
            </p>
          ) : (
            <div className="divide-y divide-border">
              {recentArticles.map((article) => (
                <div key={article.id} className="flex items-center justify-between py-3">
                  <div className="flex-1">
                    <Link 
                      href={`/admin/haberler/${article.id}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {article.title}
                    </Link>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      {article.category && (
                        <span className="rounded bg-secondary px-2 py-0.5">
                          {article.category.name}
                        </span>
                      )}
                      <span>{article.view_count} goruntulenme</span>
                      <span>
                        {new Date(article.created_at).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {article.is_featured && (
                      <span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        One Cikan
                      </span>
                    )}
                    {article.is_breaking && (
                      <span className="rounded bg-destructive/10 px-2 py-0.5 text-xs text-destructive">
                        Son Dakika
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
