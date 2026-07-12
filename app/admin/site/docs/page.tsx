import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Site Settings Documentation — Admin",
}

export default function SiteSettingsDocsPage() {
  return (
    <div className="space-y-10 max-w-4xl">
      <div>
        <Link
          href="/admin/site"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to settings
        </Link>
      </div>

      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Documentation
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">
          Site settings guide
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Understanding how site settings control text, content, and links across the gallery site.
        </p>
      </header>

      <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none space-y-8">
        <section>
          <h2 className="font-serif text-2xl font-medium border-b pb-2 mb-4">Overview</h2>
          <p>
            Site settings are atomic key/value strings that act as variables throughout the website. 
            Instead of hard-coding the gallery's phone number or operating hours directly into the page layouts, 
            the application queries these settings dynamically.
          </p>
          <p>
            If a setting is missing, the site often relies on sensible defaults, but it is best to keep them configured here.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium border-b pb-2 mb-4">Groups and Keys</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">General</h3>
              <p className="text-muted-foreground mb-2">Basic strings related to the gallery identity.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong><code>site.name</code></strong>: Full name of the site (e.g., "Galerie Antoine El Haibe").</li>
                <li><strong><code>site.shortName</code></strong>: Short, punchy variation (e.g., "El Haibe").</li>
                <li><strong><code>site.tagline</code></strong>: Small subtitle or tagline (e.g., "Furniture · Since 1956").</li>
                <li><strong><code>site.founder</code></strong>: The original founder’s name.</li>
                <li><strong><code>site.founded</code></strong>: The year founded.</li>
                <li><strong><code>site.owner1</code> / <code>site.owner2</code></strong>: Current owner names (used in emails and signatures).</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium">Address</h3>
              <p className="text-muted-foreground mb-2">Information for visitors or automated shipping receipts.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong><code>address.line1</code></strong>: Primary building/street address.</li>
                <li><strong><code>address.line2</code></strong>: Secondary details (e.g., "Tariq el 3am").</li>
                <li><strong><code>address.full</code></strong>: Single-line concatenated address text.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium">Hours</h3>
              <p className="text-muted-foreground mb-2">Information regarding operating times for the gallery.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong><code>hours.label</code></strong>: Time format (e.g., "9:00 — 19:00").</li>
                <li><strong><code>hours.days</code></strong>: Working days (e.g., "Open daily").</li>
                <li><strong><code>hours.full</code></strong>: Single-line text used in the footer.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium">Contact</h3>
              <p className="text-muted-foreground mb-2">Customer-facing contact information.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong><code>contact.phone</code></strong>: The public-facing phone number.</li>
                <li><strong><code>contact.phoneNote</code></strong>: Any qualifier (e.g., "During gallery hours").</li>
                <li><strong><code>contact.email</code></strong>: Primary contact email shown on site. Falls back to <code>EMAIL_ADMIN</code> for transactional emails if set.</li>
                <li><strong><code>contact.emailNote</code></strong>: Usually a response-time expectation.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium">Social</h3>
              <p className="text-muted-foreground mb-2">Links to external profiles.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong><code>social.instagram</code></strong>: Full URL to the Instagram page.</li>
                <li><strong><code>social.facebook</code></strong>: Full URL to the Facebook page.</li>
                <li><strong><code>social.pinterest</code></strong>: Full URL to the Pinterest page.</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium border-b pb-2 mb-4">Adding New Settings</h2>
          <p>
            You can add new keys using the "Add a new setting" form on the main Site Settings page page. 
            Once added, a developer can access it in the codebase using the site configuration helper methods.
          </p>
        </section>
      </div>
    </div>
  )
}