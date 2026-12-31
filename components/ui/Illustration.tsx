/**
 * Small line illustrations for empty states. They share one drawing language with the logo and the evidence
 * preview: paper, ruled lines, and one highlighter mark. Colours come from tokens, so both themes work.
 */
export type IllustrationName = 'search' | 'jobs' | 'cv' | 'letter' | 'companies' | 'people' | 'calendar' | 'chart' | 'inbox' | 'article';

const paper = 'fill-surface stroke-border-hover';
const line = 'stroke-border-hover';
const ink = 'stroke-primary-600 dark:stroke-primary-400';
const mark = 'fill-mark dark:opacity-80';

function Sheet({ x, y, w = 58, h = 74, rotate = 0, children }: { x: number; y: number; w?: number; h?: number; rotate?: number; children?: React.ReactNode }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`}>
            <rect width={w} height={h} rx="5" className={paper} strokeWidth="1.5" />
            {children}
        </g>
    );
}

const Rule = ({ y, to, from = 10 }: { y: number; to: number; from?: number }) => (
    <path d={`M${from} ${y}H${to}`} className={line} strokeWidth="2.5" strokeLinecap="round" />
);

const SCENES: Record<IllustrationName, React.ReactNode> = {
    search: (
        <>
            <Sheet x={38} y={14} rotate={-5} />
            <Sheet x={52} y={12}>
                <Rule y={16} to={36} /><Rule y={28} to={48} />
                <rect x="8" y="36" width="32" height="8" rx="1.5" className={mark} />
                <Rule y={40} to={38} /><Rule y={52} to={44} />
            </Sheet>
            <circle cx="106" cy="66" r="17" className={`fill-surface/80 ${ink}`} strokeWidth="3" />
            <path d="m118.500 78.500 12 12" className={ink} strokeWidth="5" strokeLinecap="round" />
        </>
    ),
    jobs: (
        <>
            <rect x="34" y="34" width="92" height="56" rx="7" className={paper} strokeWidth="1.5" />
            <path d="M64 34v-7a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v7" className={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M34 54c14 7 30 10 46 10s32-3 46-10" className={line} strokeWidth="2" fill="none" />
            <rect x="72" y="58" width="16" height="12" rx="2.500" className={`${mark} ${ink}`} strokeWidth="2" />
        </>
    ),
    cv: (
        <>
            <Sheet x={62} y={16} rotate={6} />
            <Sheet x={46} y={14}>
                <circle cx="17" cy="17" r="7" className={ink} strokeWidth="2.500" fill="none" />
                <Rule y={14} from={30} to={48} /><Rule y={21} from={30} to={42} />
                <Rule y={36} to={48} />
                <rect x="8" y="43" width="34" height="8" rx="1.5" className={mark} />
                <Rule y={47} to={40} /><Rule y={58} to={46} />
            </Sheet>
        </>
    ),
    letter: (
        <>
            <Sheet x={48} y={10} w={64} h={60}>
                <Rule y={14} to={34} /><Rule y={26} to={54} />
                <rect x="8" y="33" width="30" height="8" rx="1.5" className={mark} />
                <Rule y={37} to={36} />
            </Sheet>
            <path d="M34 48v38a6 6 0 0 0 6 6h80a6 6 0 0 0 6-6V48L80 74 34 48Z" className={paper} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="m34 48 46 26 46-26" className={ink} strokeWidth="2.500" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </>
    ),
    companies: (
        <>
            <rect x="42" y="20" width="44" height="72" rx="4" className={paper} strokeWidth="1.5" />
            <rect x="86" y="44" width="34" height="48" rx="4" className={paper} strokeWidth="1.5" />
            <path d="M53 34h6M69 34h6M53 48h6M69 48h6M53 62h6M97 58h5M107 58h5M97 70h5M107 70h5" className={line} strokeWidth="5" />
            <rect x="67" y="59" width="10" height="6" className={mark} />
            <path d="M58 92V78h12v14" className={ink} strokeWidth="2.500" fill="none" />
            <path d="M30 92h100" className={ink} strokeWidth="2.500" strokeLinecap="round" />
        </>
    ),
    people: (
        <>
            <Sheet x={30} y={28} w={48} h={58} rotate={-6}>
                <circle cx="24" cy="21" r="8" className={line} strokeWidth="2" fill="none" /><Rule y={42} from={12} to={36} />
            </Sheet>
            <Sheet x={82} y={28} w={48} h={58} rotate={6}>
                <circle cx="24" cy="21" r="8" className={line} strokeWidth="2" fill="none" /><Rule y={42} from={12} to={36} />
            </Sheet>
            <Sheet x={54} y={16} w={52} h={70}>
                <circle cx="26" cy="22" r="8" className={ink} strokeWidth="2.500" fill="none" />
                <path d="M13 43c1.500-7 7-10 13-10s11.500 3 13 10" className={ink} strokeWidth="2.500" fill="none" strokeLinecap="round" />
                <rect x="10" y="52" width="32" height="8" rx="1.5" className={mark} /><Rule y={56} from={13} to={38} />
            </Sheet>
        </>
    ),
    calendar: (
        <>
            <rect x="42" y="22" width="76" height="68" rx="6" className={paper} strokeWidth="1.5" />
            <path d="M42 42h76" className={line} strokeWidth="2" />
            <path d="M60 15v13M100 15v13" className={ink} strokeWidth="3" strokeLinecap="round" />
            <path d="M54 54h8M72 54h8M90 54h8M54 66h8M90 66h8M54 78h8M72 78h8" className={line} strokeWidth="5" />
            <rect x="69" y="60" width="14" height="12" rx="2" className={`${mark} ${ink}`} strokeWidth="2" />
        </>
    ),
    chart: (
        <>
            <rect x="34" y="16" width="92" height="74" rx="6" className={paper} strokeWidth="1.5" />
            <path d="M46 76h68" className={line} strokeWidth="2" strokeLinecap="round" />
            <path d="M56 76V60M72 76V50M104 76V56" className={line} strokeWidth="8" />
            <path d="M88 76V38" className="stroke-mark dark:opacity-80" strokeWidth="8" />
            <path d="m52 48 18-12 18-8 20 10" className={ink} strokeWidth="2.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
    ),
    inbox: (
        <>
            <Sheet x={54} y={12} w={52} h={50}>
                <Rule y={14} to={30} /><rect x="8" y="21" width="28" height="8" rx="1.5" className={mark} /><Rule y={25} to={34} />
            </Sheet>
            <path d="M34 58h24c2 8 9 12 22 12s20-4 22-12h24v26a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V58Z" className={paper} strokeWidth="1.5" />
            <path d="M34 58h24c2 8 9 12 22 12s20-4 22-12h24" className={ink} strokeWidth="2.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
    ),
    article: (
        <>
            <path d="M80 26c-10-7-26-8-44-6v62c18-2 34-1 44 6 10-7 26-8 44-6V20c-18-2-34-1-44 6Z" className={paper} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M80 26v62" className={ink} strokeWidth="2.500" strokeLinecap="round" />
            <path d="M46 34c8-.5 16 0 23 2.500M46 46c8-.5 16 0 23 2.500M46 58c6-.4 11 0 15 1M92 60c7-2.500 14-3 21-2.500" className={line} strokeWidth="2.500" fill="none" strokeLinecap="round" />
            <path d="M91 38c8-2.500 15-3 23-2.500v10c-8-.5-15 0-23 2.500z" className={mark} />
        </>
    ),
};

export default function Illustration({ name, className = 'h-28 w-40' }: { name: IllustrationName; className?: string }) {
    return (
        <svg viewBox="0 0 160 104" fill="none" className={className} aria-hidden="true">
            <path d="M22 92h116" className="stroke-border" strokeWidth="1.5" strokeLinecap="round" />
            {SCENES[name]}
        </svg>
    );
}
