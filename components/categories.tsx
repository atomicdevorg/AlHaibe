import { getContentBlock } from "@/lib/content"
import {
  CategoriesHeading,
  CategoriesItem,
  CategoriesQuote,
} from "@/components/categories-client"

export async function Categories() {
  const block = await getContentBlock("home.heritage")
  if (!block || !block.isPublished) return null

  return (
    <section className="py-24 bg-secondary/30" id="heritage">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CategoriesHeading
          eyebrow={block.eyebrow ?? "Our Heritage"}
          headline={block.headline ?? ""}
        />

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {block.items.map((m, index) => (
            <CategoriesItem
              key={m.id}
              index={index}
              year={m.eyebrow ?? ""}
              title={m.title ?? ""}
              body={m.body ?? ""}
            />
          ))}
        </div>

        {block.body && (
          <CategoriesQuote
            quote={block.body}
            attribution={block.ctaLabel ?? "— The El Haibe Family"}
          />
        )}
      </div>
    </section>
  )
}
