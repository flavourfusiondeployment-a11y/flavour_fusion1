import { SampleMenu } from '../components/SampleMenu'
import { PageShell } from '../components/PageShell'

export default function MenuPage() {
  return (
    <PageShell>
      <div className="bg-ink pt-32 pb-16 text-center text-ivory md:pt-40 md:pb-20">
        <p className="eyebrow text-gold">Our Menu</p>
        <h1 className="display mx-auto mt-4 max-w-2xl text-[2.6rem] text-ivory sm:text-5xl lg:text-[4rem]">
          Everything We <em className="text-gold-deep">Cook.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl px-5 text-base text-ivory/70 md:text-lg">
          138 dishes across 20 categories — Indian &amp; Indo-Chinese. Browse by category or scroll through the full menu.
        </p>
      </div>

      <SampleMenu />
    </PageShell>
  )
}
