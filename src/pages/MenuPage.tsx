import { SampleMenu } from '../components/SampleMenu'
import { cateringCategories, cateringMenu } from '../data/cateringMenu'
import { PageShell } from '../components/PageShell'
import { PhotoCredits } from '../components/PhotoCredits'

export default function MenuPage() {
  return (
    <PageShell>
      <div className="bg-ink pt-32 pb-16 text-center text-ivory md:pt-40 md:pb-20">
        <p className="eyebrow text-gold">Catering Menu</p>
        <h1 className="display mx-auto mt-4 max-w-2xl text-[2.6rem] text-ivory sm:text-5xl lg:text-[4rem]">
          Priced by the <em className="text-gold-deep">Tray.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl px-5 text-base text-ivory/70 md:text-lg">
          {cateringMenu.length} dishes in {cateringCategories.length} categories. Pick the tray that fits your group, or
          build a custom order.
        </p>
      </div>

      <SampleMenu />
      <PhotoCredits />
    </PageShell>
  )
}
