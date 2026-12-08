import { PUBLISHER_TERMS } from './publisherTerms'

/** Scrollable terms text, like the agreement box on the AdSense sign-up page. */
export function PublisherTermsBox(): React.JSX.Element {
  return (
    <div
      tabIndex={0}
      aria-label="Varaads Publisher Terms"
      className="h-[220px] overflow-y-auto rounded-lg border border-[rgba(55,50,47,0.12)] bg-[#FBFAF8] px-4 py-3 text-[12px] leading-relaxed text-[#37322F]/80 focus-visible:ring-2 focus-visible:ring-[#37322F]/20 focus-visible:outline-none"
    >
      <h3 className="mb-2 text-[13px] font-semibold text-[#37322F]">Varaads Publisher Terms</h3>
      {PUBLISHER_TERMS.map(section => (
        <section key={section.title} className="mb-3 last:mb-0">
          <h4 className="mb-1 text-[12px] font-semibold text-[#37322F]">{section.title}</h4>
          {section.body.map(p => (
            <p key={p} className="mb-1.5 last:mb-0">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}
