import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { MdOutlineDoNotDisturbAlt } from "react-icons/md";
import { useHydrated } from "../useHydrated";
import SectionHeader from "./SectionHeader";

const TABS = [
  { id: 'privacy', labelKey: 'footer.privacyPolicy' },
  { id: 'noemail', labelKey: 'footer.noEmail' },
];

// --- Reusable Sub-Components for Content ---

// Enhanced helper component for rendering policy sections
const PolicySection = ({ title, children }) => (
  <section className="mb-10 w-full">
    <h2 className="mb-6 border-l-4 border-bronze-500 pl-4 text-2xl font-semibold text-silver-100">
      {title}
    </h2>
    <div className="space-y-4 pl-2 leading-relaxed text-silver-400">
      {children}
    </div>
  </section>
);

// A named block of label/value rows, e.g. one overseas recipient
const DetailBlock = ({ name, rows }) => (
  <div className="rounded-xl bg-white/[0.04] p-4">
    <h3 className="mb-3 font-semibold text-silver-200">{name}</h3>
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="sm:flex sm:gap-4">
          <dt className="shrink-0 text-silver-400 sm:w-28">{label}</dt>
          <dd className="min-w-0 break-keep text-silver-300">{value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

// Content for the Privacy Policy tab — rendered generically from locale data
const PrivacyContent = () => {
  const { t } = useTranslation();
  const sections = t('privacy.sections', { returnObjects: true });
  const officer = t('privacy.officer', { returnObjects: true });
  const remedies = t('privacy.remedies', { returnObjects: true });
  const change = t('privacy.change', { returnObjects: true });
  const tocItems = [
    ...sections.map((s) => s.title),
    officer.title,
    remedies.title,
    change.title,
  ];

  return (
    <div className="mt-12 text-left">
      <p className="mb-8">{t('privacy.intro_p1')}</p>

      {/* Table of Contents */}
      <div className="mb-12 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="mb-3 text-lg font-semibold text-silver-200">{t('privacy.contents_title')}</h2>
        <ol className="list-inside list-decimal space-y-2 text-silver-400">
          {tocItems.map((item, index) => (
            <li key={index}>{item.substring(item.indexOf(' ') + 1)}</li>
          ))}
        </ol>
      </div>

      {/* Numbered sections */}
      {sections.map((section, index) => (
        <PolicySection key={index} title={section.title}>
          {(section.body || []).map((p, i) => <p key={`b${i}`}>{p}</p>)}
          {section.list && (
            <ul className="list-inside list-disc space-y-1 pl-4">
              {section.list.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          )}
          {(section.body2 || []).map((p, i) => <p key={`b2${i}`}>{p}</p>)}
          {(section.body2_html || []).map((html, i) => (
            <p key={`h${i}`} dangerouslySetInnerHTML={{ __html: html }} />
          ))}
          {(section.recipients || []).map((r) => <DetailBlock key={r.name} {...r} />)}
        </PolicySection>
      ))}

      {/* Privacy officer */}
      <PolicySection title={officer.title}>
        <p>{officer.p1}</p>
        <div className="mt-4 space-y-1 rounded-xl bg-white/[0.04] p-4">
          {officer.rows.map((row, i) => <p key={i}>{row}</p>)}
          <p dangerouslySetInnerHTML={{ __html: officer.email_html }} />
        </div>
      </PolicySection>

      {/* Remedies */}
      <PolicySection title={remedies.title}>
        <p>{remedies.p1}</p>
        <ul className="mt-4 list-inside list-disc space-y-1 pl-4">
          {remedies.orgs_html.map((item, index) => (
            <li key={index} dangerouslySetInnerHTML={{ __html: item }} />
          ))}
        </ul>
      </PolicySection>

      {/* Policy changes */}
      <PolicySection title={change.title}>
        <p>{change.p1}</p>
        <p className="text-sm text-silver-400">{change.effective}</p>
        <h3 className="pt-2 font-semibold text-silver-200">{change.changes_title}</h3>
        {change.changes.map((c) => <DetailBlock key={c.name} {...c} />)}
      </PolicySection>
    </div>
  );
};

// Content for the "Refusal of Unauthorized Email Collection" tab
const NoEmailContent = () => {
  const { t } = useTranslation();

  return (
    <div className="mt-12 text-center">
      <MdOutlineDoNotDisturbAlt className="mx-auto mb-6 text-6xl text-bronze-400" />
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-left">
        <p className="leading-relaxed text-silver-300">{t('noemail.p1')}</p>
        <p className="mt-6 text-sm text-silver-400">{t('noemail.p2')}</p>
      </div>
    </div>
  );
};

const LegalPage = () => {
  const { t } = useTranslation();
  const { hash } = useLocation();

  // The tab lives in the URL (/legal#noemail). The prerendered HTML has the default one.
  const activeTab = useHydrated() && hash === '#noemail' ? 'noemail' : 'privacy';

  return (
    <div className="min-h-dvh break-words break-keep bg-midnight-950 px-4 pb-20 pt-28 text-white sm:px-6 md:pb-28 lg:px-8">
      <div className="section-container">
        <div className="max-w-4xl">
          <SectionHeader as="h1" title={t(TABS.find((tab) => tab.id === activeTab).labelKey)} />

          {/* Tabs */}
          <div className="mt-8 flex border-b border-white/10">
            {TABS.map(({ id, labelKey }) => (
              <Link
                key={id}
                to={`#${id}`}
                replace
                aria-current={id === activeTab ? 'true' : undefined}
                className={clsx("px-6 py-3 text-sm font-semibold transition-colors duration-200 md:text-base", {
                  "border-b-2 border-bronze-500 text-white": id === activeTab,
                  "text-silver-400 hover:text-silver-200": id !== activeTab
                })}
              >
                {t(labelKey)}
              </Link>
            ))}
          </div>

          {/* Conditionally Rendered Content */}
          {activeTab === 'privacy' ? <PrivacyContent /> : <NoEmailContent />}
        </div>
      </div>
    </div>
  );
};

export default LegalPage;
