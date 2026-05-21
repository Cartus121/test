import Image from 'next/image'
import Link from 'next/link'
import type { Article } from '@/lib/types'

interface ArticleCardProps {
  article: Article
  size?: 'sm' | 'md' | 'lg'
}

export function ArticleCard({ article, size = 'md' }: ArticleCardProps) {
  return (
    <Link href={`/haber/${article.slug}`} className="group block">
      <article className="flex flex-col overflow-hidden rounded-md bg-card transition-shadow hover:shadow-md">
        <div className={`relative ${size === 'sm' ? 'aspect-[4/3]' : size === 'lg' ? 'aspect-[16/10]' : 'aspect-video'}`}>
          {article.image_url ? (
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted">
              <span className="text-xs text-muted-foreground">Gorsel yok</span>
            </div>
          )}
          {article.is_breaking && (
            <span className="absolute left-2 top-2 bg-primary px-2 py-0.5 text-xs font-bold uppercase text-primary-foreground">
              Son Dakika
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3">
          {article.category && (
            <span className="mb-1 text-xs font-medium uppercase tracking-wide text-primary">
              {article.category.name}
            </span>
          )}
          <h3 className={`font-semibold leading-snug text-card-foreground transition-colors group-hover:text-primary ${
            size === 'sm' ? 'text-sm line-clamp-2' : size === 'lg' ? 'text-lg line-clamp-3' : 'text-base line-clamp-2'
          }`}>
            {article.title}
          </h3>
          {size !== 'sm' && article.excerpt && (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
              {article.excerpt}
            </p>
          )}
          <div className="mt-auto pt-2">
            <time className="text-xs text-muted-foreground">
              {new Date(article.published_at).toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>
        </div>
      </article>
    </Link>
  )
}
