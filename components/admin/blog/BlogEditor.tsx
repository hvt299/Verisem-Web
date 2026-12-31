'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Check, ChevronLeft, Eye, ImagePlus, Loader2, MoreHorizontal, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import OptionPicker from '@/components/pickers/OptionPicker';
import Menu from '@/components/ui/Menu';
import { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import { BLOG_CATEGORIES, blogService, gapsOf, slugify, type AdminArticle, type BlogAudience, type BlogAuthor, type BlogCategory, type BlogCover, type BlogGap, type BlogSave } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import StateBadge from './StateBadge';
import { useBlogActions, useGapText } from './useBlogActions';

const RichTextEditor = dynamic(() => import('@/components/shared/RichTextEditor'), {
    ssr: false,
    loading: () => <div className="h-96 animate-pulse rounded-xl border border-border bg-surface-sunken" />,
});

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const IMAGE_MAX = 5 * 1024 * 1024;
const NO_COVER: BlogCover = { url: '', alt: '', credit: '' };
const NEEDED: BlogGap[] = ['title', 'category', 'summary', 'content', 'cover', 'cover_alt'];

interface Form {
    title: string;
    slug: string;
    category: BlogCategory | null;
    target_audience: BlogAudience;
    summary: string;
    content_html: string;
    cover: BlogCover;
    tags: string[];
    /** One per line while editing. */
    points: string;
    author: BlogAuthor;
    is_featured: boolean;
}

const toForm = (post?: AdminArticle): Form => ({
    title: post?.title || '', slug: post?.slug || '', category: post?.category || null, target_audience: post?.target_audience || 'all', summary: post?.summary || '',
    content_html: post?.content_html || '', cover: post?.cover || NO_COVER, tags: post?.tags || [], points: (post?.key_takeaways || []).join('\n'),
    author: post?.author || { name: '', role: '', bio: '' }, is_featured: post?.is_featured || false,
});
/** The address follows the title until the editor types another one. A trailing number only keeps it unique. */
const followsTitle = (slug: string, title: string) => { const own = slugify(title).slice(0, 120); return !slug || slug === own || slug.replace(/-\d+$/, '') === own; };

const toBody = (form: Form, autoSlug: boolean) => ({
    title: form.title, slug: autoSlug ? '' : slugify(form.slug), category: form.category, target_audience: form.target_audience, summary: form.summary, content_html: form.content_html,
    cover: form.cover.url ? form.cover : null, tags: form.tags, key_takeaways: form.points.split('\n').map(p => p.trim()).filter(Boolean).slice(0, 8), author: form.author, is_featured: form.is_featured,
});
type Body = ReturnType<typeof toBody>;

/** Only what changed, so two people editing different parts do not undo each other. */
const difference = (next: Body, last: Body, slugLocked: boolean): BlogSave => {
    const changed = Object.fromEntries(Object.entries(next).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(last[key as keyof Body]))) as BlogSave;
    if (slugLocked) delete changed.slug;
    else if (changed.title !== undefined) changed.slug = next.slug;
    return changed;
};

function Card({ title, children }: { title?: string; children: ReactNode }) {
    return <section className="space-y-4 rounded-xl border border-border bg-surface p-5">{title && <h2 className="text-base font-semibold text-text">{title}</h2>}{children}</section>;
}

function Hint({ id, children }: { id?: string; children: ReactNode }) {
    return <p id={id} className="mt-1.5 text-[13px] leading-5 text-text-muted">{children}</p>;
}

function TagInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
    const { t } = useTranslation();
    const [text, setText] = useState('');
    const add = () => {
        const words = text.split(',').map(w => w.trim().slice(0, 40)).filter(w => w && !tags.some(tag => tag.toLowerCase() === w.toLowerCase()));
        if (words.length) onChange([...tags, ...words].slice(0, 10));
        setText('');
    };
    return (
        <div>
            <label htmlFor="post-tags" className={labelClass}>{t('blog.admin.f_tags')}</label>
            {tags.length > 0 && (
                <ul className="mb-2 flex flex-wrap gap-1.5">
                    {tags.map(tag => (
                        <li key={tag} className="flex items-center gap-1 rounded-md bg-surface-sunken py-1 pl-2.5 pr-1 text-[13px] text-text">
                            {tag}<button type="button" onClick={() => onChange(tags.filter(x => x !== tag))} aria-label={t('blog.admin.f_tag_remove', { tag })} className="rounded p-0.5 text-text-muted hover:text-text"><X className="h-3.5 w-3.5" /></button>
                        </li>
                    ))}
                </ul>
            )}
            <input id="post-tags" value={text} disabled={tags.length >= 10} maxLength={200} aria-describedby="post-tags-hint" placeholder={t('blog.admin.f_tags_ph')} onChange={e => setText(e.target.value)} onBlur={add}
                onKeyDown={e => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
                    else if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1));
                }} className={inputClass} />
            <Hint id="post-tags-hint">{t('blog.admin.f_tags_hint')}</Hint>
        </div>
    );
}

export default function BlogEditor({ initial }: { initial?: AdminArticle }) {
    const { t } = useTranslation();
    const gapText = useGapText();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [post, setPost] = useState(initial);
    const [form, setForm] = useState(() => toForm(initial));
    const [last, setLast] = useState(() => toBody(toForm(initial), followsTitle(initial?.slug || '', initial?.title || '')));
    const [autoSlug, setAutoSlug] = useState(() => followsTitle(initial?.slug || '', initial?.title || ''));
    const [isSaving, setIsSaving] = useState(false);
    const [failed, setFailed] = useState<{ form: Form; text: string } | null>(null);
    const [savedAt, setSavedAt] = useState<Date | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    const state = post?.state || 'draft';
    const isDraft = state === 'draft';
    const isDeleted = state === 'deleted';
    const body = toBody(form, autoSlug);
    const changes = difference(body, last, !!post?.slug_locked);
    const isDirty = Object.keys(changes).length > 0;
    const canSave = isDirty && !!form.title.trim() && !isDeleted;
    const gaps = gapsOf({ ...form, cover: body.cover });
    const slug = !autoSlug ? form.slug : post && followsTitle(post.slug, form.title) ? post.slug : slugify(form.title).slice(0, 120);

    const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm(f => ({ ...f, [key]: value }));

    /** Returns the saved post, or null when it could not be saved. */
    const save = async (): Promise<AdminArticle | null> => {
        setIsSaving(true);
        try {
            const result = post ? await blogService.update(post.id, changes) : await blogService.create(body);
            if (!post) window.history.replaceState(null, '', `${ROUTES.ADMIN_BLOGS}/${result.id}`);
            setPost(result);
            setLast(autoSlug ? body : { ...body, slug: result.slug });
            if (!autoSlug) setForm(f => f.slug === form.slug ? { ...f, slug: result.slug } : f);
            queryClient.invalidateQueries({ queryKey: ['admin-blogs'] });
            setFailed(null);
            setSavedAt(new Date());
            return result;
        } catch (error: any) {
            const detail = error.response?.data?.detail;
            setFailed({ form, text: detail?.code === 'BLOG_INCOMPLETE' ? t('blog.admin.missing', { parts: gapText(detail.missing) }) : typeof detail === 'string' ? detail : t('blog.admin.save_failed') });
            return null;
        } finally {
            setIsSaving(false);
        }
    };

    const { run, dialogs, menuOf, busy } = useBlogActions(async action => {
        if (action === 'delete') return router.push(ROUTES.ADMIN_BLOGS);
        if (!post) return;
        const fresh = await blogService.adminGet(post.id);
        setPost(fresh);
        setForm(f => ({ ...f, is_featured: fresh.is_featured }));
        setLast(l => ({ ...l, is_featured: fresh.is_featured }));
    });
    const isBusy = isSaving || busy;

    // The timers and listeners below always call the current save.
    const latest = useRef({ save, canSave, isDraft, isSaving });
    useEffect(() => { latest.current = { save, canSave, isDraft, isSaving }; });

    useEffect(() => {
        if (!isDraft || !canSave || isSaving || failed?.form === form) return;
        const timer = setTimeout(() => { latest.current.save(); }, 1500);
        return () => clearTimeout(timer);
    }, [form, isDraft, canSave, isSaving, failed]);

    // Leaving a draft inside the site saves the last words; anything else asks first.
    useEffect(() => () => {
        const now = latest.current;
        if (now.isDraft && now.canSave && !now.isSaving) now.save();
    }, []);
    useEffect(() => {
        if (!isDirty) return;
        const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        const onClick = (event: MouseEvent) => {
            const link = (event.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
            if (!link || link.target === '_blank' || event.ctrlKey || event.metaKey || (latest.current.isDraft && latest.current.canSave)) return;
            if (!window.confirm(t('blog.admin.leave'))) { event.preventDefault(); event.stopPropagation(); }
        };
        window.addEventListener('beforeunload', onUnload);
        document.addEventListener('click', onClick, true);
        return () => { window.removeEventListener('beforeunload', onUnload); document.removeEventListener('click', onClick, true); };
    }, [isDirty, t]);

    /** Save first, then act on what was saved. */
    const saveThen = async (next: (saved: AdminArticle) => void) => {
        const saved = canSave ? await save() : post;
        if (saved) next(saved);
    };
    const preview = async () => {
        const address = (id: string) => `${ROUTES.ADMIN_BLOGS}/${id}/preview`;
        // Opened now, filled after saving: browsers block windows opened later.
        const tab = window.open(post && !canSave ? address(post.id) : '', '_blank');
        if (!canSave) return;
        const saved = await save();
        if (saved && tab) tab.location.href = address(saved.id);
        else tab?.close();
    };

    const upload = async (file: File): Promise<string> => {
        const problem = !IMAGE_TYPES.includes(file.type) ? 'image_type' : file.size > IMAGE_MAX ? 'image_size' : null;
        try {
            if (problem) throw new Error();
            return await blogService.uploadImage(file);
        } catch (error) {
            toast.error(t(`blog.admin.${problem || 'image_error'}`));
            throw error;
        }
    };
    const uploadCover = async (file?: File) => {
        if (!file) return;
        setIsUploading(true);
        // A new photo needs its own description and credit.
        try { set('cover', { ...NO_COVER, url: await upload(file) }); } catch { /* the reason is on screen */ } finally { setIsUploading(false); }
    };

    const status = isSaving ? t('blog.admin.saving')
        : failed?.form === form ? failed.text
            : isDirty ? t(form.title.trim() ? 'blog.admin.unsaved' : 'blog.admin.needs_title')
                : savedAt ? t('blog.admin.saved', { time: savedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }) : t(isDraft ? 'blog.admin.autosave' : 'blog.admin.live_note');

    return (
        <div className="pb-10">
            <div className="-mx-4 -mt-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 md:sticky md:-top-8 md:z-20 md:-mx-8 md:-mt-8 md:flex-nowrap md:px-8">
                <div className="w-full min-w-0 md:w-auto md:flex-1">
                    <Link href={ROUTES.ADMIN_BLOGS} className="inline-flex items-center gap-1 text-[13px] font-semibold text-text-muted hover:text-text"><ChevronLeft className="h-4 w-4" /> {t('blog.admin.back')}</Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h1 className="max-w-md truncate text-lg font-semibold text-text">{form.title.trim() || t('blog.admin.untitled')}</h1>
                        <StateBadge state={state} />
                        <p role="status" className={`text-[13px] ${failed?.form === form ? 'text-error-600 dark:text-error-400' : 'text-text-muted'}`}>{status}</p>
                        {failed?.form === form && !isSaving && isDraft && <button type="button" onClick={() => save()} className={btnSmall}>{t('blog.admin.save_retry')}</button>}
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <button type="button" onClick={preview} disabled={isBusy || (!post && !canSave)} className={btnSecondary}><Eye className="h-4 w-4" /> {t('blog.admin.preview')}</button>
                    {isDraft || state === 'archived'
                        ? <button type="button" onClick={() => saveThen(saved => run([saved.id], 'publish'))} disabled={isBusy || !form.title.trim()} className={btnPrimary}><Send className="h-4 w-4" /> {t('blog.admin.publish')}</button>
                        : !isDeleted && <button type="button" onClick={async () => { if (await save()) toast.success(t('blog.admin.updated')); }} disabled={isBusy || !canSave} className={btnPrimary}><Check className="h-4 w-4" /> {t('blog.admin.update')}</button>}
                    {post && (
                        <Menu label={t('blog.admin.more')} align="end" trigger={props => <button type="button" {...props} disabled={isBusy} aria-label={t('blog.admin.more')} className={`${btnSecondary} px-2.5`}><MoreHorizontal className="h-4 w-4" /></button>}
                            groups={menuOf(post, ['edit', 'preview', ...(isDraft || state === 'archived' ? ['publish'] : [])]).map(group => group.map(item => item && item.onSelect && canSave && !item.danger ? { ...item, onSelect: () => saveThen(() => item.onSelect!()) } : item))} />
                    )}
                </div>
            </div>
            {isDeleted && <p role="status" className="mb-5 rounded-lg border border-border bg-surface p-4 text-sm text-text">{t('blog.admin.deleted_note')}</p>}

            <fieldset disabled={isDeleted} className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0 space-y-5">
                    <Card>
                        <div>
                            <label htmlFor="post-title" className={labelClass}>{t('blog.admin.f_title')}</label>
                            <input id="post-title" value={form.title} maxLength={160} onChange={e => set('title', e.target.value)} placeholder={t('blog.admin.f_title_ph')} className={`${inputClass} text-base font-semibold`} />
                        </div>
                        <div>
                            <label htmlFor="post-slug" className={labelClass}>{t('blog.admin.f_slug')}</label>
                            <div className="flex items-center rounded-lg border border-border bg-surface focus-within:border-primary-500">
                                <span className="shrink-0 pl-3 text-sm text-text-muted">{ROUTES.BLOG}/</span>
                                <input id="post-slug" value={slug} maxLength={120} disabled={post?.slug_locked} spellCheck={false} onChange={e => { setAutoSlug(!e.target.value); set('slug', e.target.value); }} onBlur={() => { if (!autoSlug) set('slug', slugify(form.slug)); }} aria-describedby={post?.slug_locked ? 'post-slug-hint' : undefined} className="min-w-0 flex-1 bg-transparent py-2.5 pr-3 text-sm text-text outline-none focus-visible:outline-none disabled:text-text-muted" />
                                {!autoSlug && !post?.slug_locked && <button type="button" onClick={() => setAutoSlug(true)} className="shrink-0 px-3 text-xs font-semibold text-primary-600 dark:text-primary-400">{t('blog.admin.f_slug_auto')}</button>}
                            </div>
                            {post?.slug_locked && <Hint id="post-slug-hint">{t('blog.admin.f_slug_locked')}</Hint>}
                        </div>
                        <div>
                            <label htmlFor="post-summary" className={labelClass}>{t('blog.admin.f_summary')}</label>
                            <textarea id="post-summary" rows={3} value={form.summary} maxLength={400} onChange={e => set('summary', e.target.value)} aria-describedby="post-summary-hint" className={inputClass} />
                            <Hint id="post-summary-hint">{t('blog.admin.f_summary_hint')} {form.summary.length}/400</Hint>
                        </div>
                    </Card>
                    <section aria-label={t('blog.admin.f_content')}>
                        {isDeleted ? <div className="blog-content rounded-xl border border-border bg-surface p-5" dangerouslySetInnerHTML={{ __html: form.content_html }} />
                            : <RichTextEditor value={form.content_html} onChange={value => set('content_html', value)} placeholder={t('blog.admin.f_content_ph')} uploadImage={upload} tall />}
                    </section>
                    <Card>
                        <div>
                            <label htmlFor="post-points" className={labelClass}>{t('blog.admin.f_points')}</label>
                            <textarea id="post-points" rows={4} value={form.points} onChange={e => set('points', e.target.value)} aria-describedby="post-points-hint" className={inputClass} />
                            <Hint id="post-points-hint">{t('blog.admin.f_points_hint')}</Hint>
                        </div>
                    </Card>
                </div>

                <div className="min-w-0 space-y-5">
                    <Card title={t('blog.admin.checklist')}>
                        {!gaps.length ? <p className="flex items-start gap-2 text-sm text-text"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success-600 dark:text-success-400" /> {t('blog.admin.ready')}</p> : (
                            <ul className="space-y-1.5 text-sm">
                                {NEEDED.filter(n => n !== 'cover_alt' || form.cover.url).map(part => {
                                    const lacks = gaps.includes(part);
                                    return <li key={part} className={`flex items-center gap-2 ${lacks ? 'text-text' : 'text-text-muted'}`}>
                                        <span aria-hidden="true" className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${lacks ? 'border-input-border' : 'border-transparent bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400'}`}>{!lacks && <Check className="h-3 w-3" />}</span>
                                        <span className="block first-letter:uppercase">{t(`blog.admin.gaps.${part}`)}</span>
                                    </li>;
                                })}
                            </ul>
                        )}
                    </Card>
                    <Card>
                        <div>
                            <label htmlFor="post-category" className={labelClass}>{t('blog.admin.f_category')}</label>
                            <OptionPicker id="post-category" label={t('blog.admin.f_category')} placeholder={t('blog.admin.f_category_ph')} disabled={isDeleted} value={form.category ? [form.category] : []} onChange={([value]) => set('category', (value as BlogCategory) || null)} groups={[{ options: BLOG_CATEGORIES.map(c => ({ value: c, label: t(`blog.categories.${c}`) })) }]} />
                        </div>
                        <div>
                            <label htmlFor="post-audience" className={labelClass}>{t('blog.admin.f_audience')}</label>
                            <OptionPicker id="post-audience" label={t('blog.admin.f_audience')} placeholder={t('blog.admin.for_all')} disabled={isDeleted} value={form.target_audience === 'all' ? [] : [form.target_audience]} onChange={([value]) => set('target_audience', (value as BlogAudience) || 'all')} groups={[{ options: (['applicant', 'hr'] as const).map(a => ({ value: a, label: t(`blog.audience.${a}`) })) }]} />
                        </div>
                        <TagInput tags={form.tags} onChange={tags => set('tags', tags)} />
                    </Card>
                    <Card title={t('blog.admin.f_cover')}>
                        <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(',')} hidden onChange={e => { uploadCover(e.target.files?.[0]); e.target.value = ''; }} />
                        {form.cover.url ? (
                            <>
                                <img src={form.cover.url} alt={form.cover.alt} className="aspect-16/9 w-full rounded-lg object-cover" />
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => fileInput.current?.click()} disabled={isUploading} className={btnSmall}>{isUploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{t('blog.admin.f_cover_change')}</button>
                                    <button type="button" onClick={() => set('cover', NO_COVER)} className={btnSmall}>{t('blog.admin.f_cover_remove')}</button>
                                </div>
                                <div>
                                    <label htmlFor="cover-alt" className={labelClass}>{t('blog.admin.f_alt')}</label>
                                    <input id="cover-alt" value={form.cover.alt} maxLength={200} onChange={e => set('cover', { ...form.cover, alt: e.target.value })} placeholder={t('blog.admin.f_alt_ph')} className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="cover-credit" className={labelClass}>{t('blog.admin.f_credit')} <span className="font-normal text-text-muted">({t('blog.admin.f_optional').toLowerCase()})</span></label>
                                    <input id="cover-credit" value={form.cover.credit} maxLength={200} onChange={e => set('cover', { ...form.cover, credit: e.target.value })} placeholder={t('blog.admin.f_credit_ph')} className={inputClass} />
                                </div>
                            </>
                        ) : (
                            <div>
                                <button type="button" onClick={() => fileInput.current?.click()} disabled={isUploading} className="flex aspect-16/9 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input-border text-sm font-semibold text-text-muted transition-colors hover:border-primary-500 hover:text-text">
                                    {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />} {t('blog.admin.f_cover_pick')}
                                </button>
                                <Hint>{t('blog.admin.f_cover_hint')}</Hint>
                            </div>
                        )}
                    </Card>
                    <Card>
                        <div>
                            <label htmlFor="post-author" className={labelClass}>{t('blog.admin.f_author')}</label>
                            <input id="post-author" value={form.author.name} maxLength={100} onChange={e => set('author', { ...form.author, name: e.target.value })} placeholder={t('blog.admin.f_author_ph')} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="post-role" className={labelClass}>{t('blog.admin.f_role')} <span className="font-normal text-text-muted">({t('blog.admin.f_optional').toLowerCase()})</span></label>
                            <input id="post-role" value={form.author.role} maxLength={100} onChange={e => set('author', { ...form.author, role: e.target.value })} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="post-bio" className={labelClass}>{t('blog.admin.f_bio')} <span className="font-normal text-text-muted">({t('blog.admin.f_optional').toLowerCase()})</span></label>
                            <textarea id="post-bio" rows={2} value={form.author.bio} maxLength={500} onChange={e => set('author', { ...form.author, bio: e.target.value })} className={inputClass} />
                        </div>
                    </Card>
                    <Card>
                        <label className="flex cursor-pointer items-start gap-3">
                            <input type="checkbox" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-600" />
                            <span className="text-sm font-semibold text-text">{t('blog.admin.f_featured')}<span className="mt-0.5 block text-[13px] font-normal text-text-muted">{t('blog.admin.f_featured_hint')}</span></span>
                        </label>
                    </Card>
                </div>
            </fieldset>
            {dialogs}
        </div>
    );
}
