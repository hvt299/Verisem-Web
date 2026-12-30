import { Fragment } from 'react';
import type { LucideIcon } from 'lucide-react';
import viLegal from '@/locales/vi/legal.json';
import enLegal from '@/locales/en/legal.json';
import type { LanguageCode } from '@/lib/language';

type LegalBlock =
    | { type: 'text'; text: string }
    | { type: 'note'; title: string; text: string }
    | { type: 'list'; items: { label?: string; text: string }[] };

export interface LegalSection {
    id: string;
    title: string;
    blocks: LegalBlock[];
}

/** Text of the Terms / Privacy Policy. After an edit, change the version date (hero.desc) and TERMS_VERSION in the backend. */
export const legalSections = (doc: 'privacy' | 'terms', language: LanguageCode): LegalSection[] =>
    (language === 'EN' ? enLegal : viLegal)[doc] as LegalSection[];

function Block({ block }: { block: LegalBlock }) {
    if (block.type === 'text') return <p>{block.text}</p>;
    if (block.type === 'note') {
        return (
            <div className="p-5 border-l-4 border-primary-600 bg-background text-text rounded-r-card text-sm">
                <strong className="block mb-1">{block.title}</strong>
                {block.text}
            </div>
        );
    }
    return (
        <ul className="list-disc pl-5 space-y-2">
            {block.items.map((item) => (
                <li key={item.text}>{item.label && <strong>{item.label} </strong>}{item.text}</li>
            ))}
        </ul>
    );
}

export default function LegalSections({ sections, icons }: { sections: LegalSection[]; icons: Record<string, LucideIcon> }) {
    return sections.map((section, index) => {
        const Icon = icons[section.id];
        return (
            <Fragment key={section.id}>
                {index > 0 && <hr className="border-border" />}
                <section id={section.id} className="scroll-mt-32">
                    <div className="flex items-center gap-3 mb-5">
                        {Icon && <div className="p-2.5 bg-background text-primary-600 dark:text-primary-400 rounded-button border border-border"><Icon className="w-5 h-5" /></div>}
                        <h2 className="text-2xl font-semibold text-text">{section.title}</h2>
                    </div>
                    <div className="space-y-4 text-text-muted text-sm sm:text-base wrap-anywhere">
                        {section.blocks.map((block, i) => <Block key={i} block={block} />)}
                    </div>
                </section>
            </Fragment>
        );
    });
}
