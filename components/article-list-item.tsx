import Image from 'next/image'
import Link from 'next/link'
import type { Article } from '@/lib/types'

interface ArticleListItemProps {
  article: Article
  rank?: number
}

export function ArticleListItem({ article, rank }: ArticleListItemProps) {
  return (
    <Link href={`/haber/${article.slug}`} className="group block">
      <article className="flex gap-3 py-3 border-b border-border last:border-0">
        {rank && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">
            {rank}
          </span>
        )}
        {article.image_url && (
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded">
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}
        <div className="flex-1">
          <h4 className="text-sm font-medium leading-snug text-card-foreground transition-colors group-hover:text-primary line-clamp-2">
            {article.title}
          </h4>
          <time className="mt-1 block text-xs text-muted-foreground">
            {new Date(article.published_at).toLocaleDateString('tr-TR', {
              day: 'numeric',
              month: 'short',
            })}
          </time>
        </div>
      </article>
    </Link>
  )
}
