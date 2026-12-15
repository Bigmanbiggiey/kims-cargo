import { PageHead } from '../components/layout/PageHead'
import { site } from '../content/site'
import { type MessageKey, useT } from '../i18n/locale'
import { telHref } from '../lib/links'
import { usePageMeta } from '../seo/usePageMeta'

// Draft privacy notice (open issue 5). The wording must be approved by the founder/client before
// launch; until then `site.privacyApproved` is false and the page says it is a draft.

const sections: readonly { title: MessageKey; body: readonly MessageKey[] }[] = [
  { title: 'privacy.whoTitle', body: ['privacy.whoText'] },
  { title: 'privacy.collectTitle', body: ['privacy.collectText', 'privacy.collectTechnical'] },
  { title: 'privacy.whyTitle', body: ['privacy.whyText'] },
  { title: 'privacy.whoElseTitle', body: ['privacy.whoElseText'] },
  { title: 'privacy.keepTitle', body: ['privacy.keepText'] },
  { title: 'privacy.rightsTitle', body: ['privacy.rightsText'] },
]

export function PrivacyPage() {
  const t = useT()
  usePageMeta('privacy')

  return (
    <>
      <PageHead title={t('privacy.title')} intro={t('privacy.intro')} />

      <div className="mx-auto flex max-w-[820px] flex-col gap-10 px-4 py-14 min-[900px]:px-12 min-[900px]:py-16">
        {!site.privacyApproved && (
          <p role="note" className="rounded border-[1.5px] border-dashed border-[#8E959A] px-4 py-3.5 text-base font-semibold text-muted">
            {t('privacy.draft')}
          </p>
        )}

        {sections.map((s) => (
          <section key={s.title} className="flex flex-col gap-3 border-t-[3px] border-tarmac pt-5">
            <h2 className="font-display text-[26px] font-bold">{t(s.title)}</h2>
            {s.body.map((key) => (
              <p key={key} className="text-[17px] leading-relaxed text-ink">
                {t(key)}
              </p>
            ))}
          </section>
        ))}

        <section className="flex flex-col gap-3 border-t-[3px] border-tarmac pt-5">
          <h2 className="font-display text-[26px] font-bold">{t('privacy.contactTitle')}</h2>
          <ul className="flex flex-col gap-1 text-[17px]">
            {site.phones.map((p) => (
              <li key={p.display}>
                <a href={telHref(p.display)} className="focus-light inline-flex min-h-11 items-center font-bold text-carbon">
                  {p.display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="focus-light inline-flex min-h-11 items-center font-bold text-carbon">
                {site.email}
              </a>
            </li>
          </ul>
          <p className="text-base text-muted">
            {t('privacy.updated')}: {site.privacyUpdated ?? t('privacy.updatedDate')}
          </p>
        </section>
      </div>
    </>
  )
}
