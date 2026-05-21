import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Category } from '@/lib/types'
import { CategoryForm } from '@/components/admin/category-form'
import { DeleteCategoryButton } from '@/components/admin/delete-category-button'

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getCategoryArticleCounts(): Promise<Record<string, number>> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('articles')
    .select('category_id')
  
  const counts: Record<string, number> = {}
  data?.forEach(article => {
    if (article.category_id) {
      counts[article.category_id] = (counts[article.category_id] || 0) + 1
    }
  })
  return counts
}

export default async function AdminCategoriesPage() {
  const [categories, articleCounts] = await Promise.all([
    getCategories(),
    getCategoryArticleCounts(),
  ])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Kategoriler</h1>
        <p className="text-muted-foreground">{categories.length} kategori bulundu</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add category form */}
        <Card>
          <CardHeader>
            <CardTitle>Yeni Kategori Ekle</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryForm />
          </CardContent>
        </Card>

        {/* Categories list */}
        <Card>
          <CardHeader>
            <CardTitle>Mevcut Kategoriler</CardTitle>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <p className="py-4 text-center text-muted-foreground">
                Henuz kategori eklenmemis.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-foreground">{category.name}</p>
                      <p className="text-xs text-muted-foreground">
                        /{category.slug} &middot; {articleCounts[category.id] || 0} haber
                      </p>
                    </div>
                    <DeleteCategoryButton 
                      categoryId={category.id} 
                      categoryName={category.name}
                      articleCount={articleCounts[category.id] || 0}
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
