import Image from 'next/image';
import { cn } from '@/utils/utils';

interface PageHeroProps {
    title: React.ReactNode;
    description?: React.ReactNode;
    /** Photo on the right from the tablet width up. Sources: public/images/CREDITS.md */
    photo?: { src: string; alt: string; position?: string };
    /** Search box, period switch or buttons under the text. */
    children?: React.ReactNode;
    className?: string;
}

/** Top of every public page: what the page is for, on the left, and a photo of real people or places when there is one. */
export default function PageHero({ title, description, photo, children, className }: PageHeroProps) {
    return (
        <div className={cn('border-b border-border bg-surface pt-20', className)}>
            <div className={cn('mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8', photo && 'md:grid-cols-[1.1fr_0.9fr]')}>
                <div className="animate-in fade-in slide-in-from-bottom-3 py-10 md:py-14">
                    <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-[2.75rem]">{title}</h1>
                    {description && <p className="mt-4 max-w-xl text-base leading-relaxed text-text-muted">{description}</p>}
                    {children && <div className="mt-6">{children}</div>}
                </div>
                {photo && (
                    <div className="relative hidden h-72 self-end overflow-hidden rounded-t-2xl md:block lg:h-80">
                        <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 768px) 45vw, 1px" className="object-cover" style={{ objectPosition: photo.position }} />
                    </div>
                )}
            </div>
        </div>
    );
}
