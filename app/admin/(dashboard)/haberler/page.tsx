import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Pencil, Eye, Trash2 } from 'lucide-react'
import type { Article } from '@/lib/types'
import { DeleteArticleButton } from '@/components/admin/delete-article-button'

async function getArticles(): Promise<Article[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*)')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminArticlesPage() {
  const articles = await getArticles()

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Haberler</h1>
          <p className="text-muted-foreground">{articles.length} haber bulundu</p>
        </div>
        <Button asChild>
          <Link href="/admin/haberler/yeni">
            <Plus className="mr-2 h-4 w-4" />
            Yeni Haber
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tum Haberler</CardTitle>
        </CardHeader>
        <CardContent>
          {articles.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Henuz haber eklenmemis.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-muted-foreground">
                    <th className="pb-3 font-medium">Baslik</th>
                    <th className="pb-3 font-medium">Kategori</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Goruntulenme</th>
                    <th className="pb-3 font-medium">Tarih</th>
                    <th className="pb-3 font-medium text-right">Islemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {articles.map((article) => (
                    <tr key={article.id} className="text-sm">
                      <td className="py-3">
                        <Link 
                          href={`/admin/haberler/${article.id}`}
                          className="font-medium text-foreground hover:text-primary line-clamp-1"
                        >
                          {article.title}
                        </Link>
                      </td>
                      <td className="py-3">
                        {article.category && (
                          <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                            {article.category.name}
                          </span>
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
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
                          {!article.is_featured && !article.is_breaking && (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {article.view_count}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(article.created_at).toLocaleDateString('tr-TR')}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/haber/${article.slug}`} target="_blank">
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">Goruntule</span>
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/admin/haberler/${article.id}`}>
                              <Pencil className="h-4 w-4" />
                              <span className="sr-only">Duzenle</span>
                            </Link>
                          </Button>
                          <DeleteArticleButton articleId={article.id} articleTitle={article.title} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
