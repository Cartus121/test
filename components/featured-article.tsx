import Image from 'next/image'
import Link from 'next/link'
import type { Article } from '@/lib/types'

interface FeaturedArticleProps {
  article: Article
}

export function FeaturedArticle({ article }: FeaturedArticleProps) {
  return (
    <Link href={`/haber/${article.slug}`} className="group block">
      <article className="relative overflow-hidden rounded-lg bg-card">
        <div className="relative aspect-[16/9] md:aspect-[21/9]">
          {article.image_url ? (
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted">
              <span className="text-muted-foreground">Gorsel yok</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
          
          {/* Content overlay */}
          <div className="absolute inset-x-0 bottom-0 p-4 md:p-8">
            {article.is_breaking && (
              <span className="mb-2 inline-block bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground">
                Son Dakika
              </span>
            )}
            {article.category && !article.is_breaking && (
              <span className="mb-2 inline-block bg-accent px-3 py-1 text-xs font-medium uppercase tracking-wide text-accent-foreground">
                {article.category.name}
              </span>
            )}
            <h2 className="text-xl font-bold leading-tight text-card md:text-3xl lg:text-4xl">
              {article.title}
            </h2>
            {article.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm text-card/80 md:text-base">
                {article.excerpt}
              </p>
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}
