import Link from 'next/link'
import type { Category } from '@/lib/types'

interface FooterProps {
  categories: Category[]
}

export function Footer({ categories }: FooterProps) {
  return (
    <footer className="bg-accent text-accent-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-1">
              <span className="text-xl font-bold tracking-tight text-primary">
                AYAZ VAKTI
              </span>
              <span className="text-xl font-bold tracking-tight text-accent-foreground">
                HABER
              </span>
            </Link>
            <p className="mt-4 text-sm text-accent-foreground/70">
              Turkiye ve dunya gundeminden son dakika haberler, ekonomi, spor, teknoloji haberleri.
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-2">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-accent-foreground">
              Kategoriler
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/kategori/${category.slug}`}
                  className="text-sm text-accent-foreground/70 transition-colors hover:text-primary"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-accent-foreground">
              Hakkimizda
            </h3>
            <div className="flex flex-col gap-2">
              <Link href="#" className="text-sm text-accent-foreground/70 transition-colors hover:text-primary">
                Kunye
              </Link>
              <Link href="#" className="text-sm text-accent-foreground/70 transition-colors hover:text-primary">
                Iletisim
              </Link>
              <Link href="#" className="text-sm text-accent-foreground/70 transition-colors hover:text-primary">
                Gizlilik Politikasi
              </Link>
              <Link href="#" className="text-sm text-accent-foreground/70 transition-colors hover:text-primary">
                Kullanim Kosullari
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-accent-foreground/10 pt-8 text-center text-sm text-accent-foreground/60">
          <p>&copy; {new Date().getFullYear()} Ayaz Vakti Haber. Tum haklari saklidir.</p>
        </div>
      </div>
    </footer>
  )
}
