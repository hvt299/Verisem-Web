'use client';

import { CKEditor } from '@ckeditor/ckeditor5-react';
import { ClassicEditor, Essentials, Paragraph, Bold, Italic, Underline, Heading, Link, List, Alignment, Indent, IndentBlock, RemoveFormat, PasteFromOffice, Autoformat, Undo, BlockQuote, FileRepository, ImageBlock, ImageCaption, ImageTextAlternative, ImageToolbar, ImageUpload, type Editor, type EditorConfig } from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import { useTranslation } from '@/store/useLanguageStore';

interface RichTextEditorProps {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    /** Turns on photos in the text. Returns the address of the uploaded photo, throws when it was not accepted. */
    uploadImage?: (file: File) => Promise<string>;
    /** Long texts: a taller box, and quotes. */
    tall?: boolean;
}

const uploadWith = (upload: (file: File) => Promise<string>) => function UploadPlugin(editor: Editor) {
    editor.plugins.get('FileRepository').createUploadAdapter = loader => ({
        upload: async () => ({ default: await upload((await loader.file)!) }),
        abort: () => {},
    });
};

export default function RichTextEditor({ value, onChange, placeholder, uploadImage, tall }: RichTextEditorProps) {
    const { t } = useTranslation();
    const config: EditorConfig = {
        licenseKey: 'GPL',
        plugins: [Essentials, Paragraph, Heading, Bold, Italic, Underline, Link, List, Alignment, Indent, IndentBlock, RemoveFormat, PasteFromOffice, Autoformat, Undo, ...(tall ? [BlockQuote] : []), ...(uploadImage ? [FileRepository, ImageBlock, ImageCaption, ImageTextAlternative, ImageToolbar, ImageUpload] : [])],
        extraPlugins: uploadImage ? [uploadWith(uploadImage)] : [],
        image: { toolbar: ['toggleImageCaption', 'imageTextAlternative'] },
        toolbar: {
            shouldNotGroupWhenFull: true,
            items: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'underline', '|', 'bulletedList', 'numberedList', '|', 'alignment', '|', 'link', ...(tall ? ['blockQuote'] : []), ...(uploadImage ? ['uploadImage'] : []), 'removeFormat']
        },
        heading: {
            options: [
                { model: 'paragraph', title: t('common.editor.paragraph'), class: 'ck-heading_paragraph' },
                { model: 'heading2', view: 'h2', title: t('common.editor.heading2'), class: 'ck-heading_heading2' },
                { model: 'heading3', view: 'h3', title: t('common.editor.heading3'), class: 'ck-heading_heading3' }
            ]
        },
        placeholder: placeholder ?? t('common.editor.placeholder')
    };

    return (
        <div className={`jd-rich-editor ${tall ? 'jd-rich-editor-tall ' : ''}w-full overflow-hidden rounded-xl border border-slate-200 bg-white transition-all focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900`}>
            <style jsx global>{`
                .jd-rich-editor .ck.ck-editor {
                    width: 100%;
                    border: none !important;
                }

                .jd-rich-editor .ck.ck-sticky-panel .ck-sticky-panel__content {
                    border: 0 !important;
                }

                .jd-rich-editor .ck-content {
                    font-family: inherit;
                }

                .jd-rich-editor .ck.ck-toolbar {
                    border: 0 !important;
                    border-bottom: 1px solid rgb(226 232 240) !important;
                    background: rgb(248 250 252) !important;
                    padding: 5px 8px !important;
                    min-height: 42px;
                    border-radius: 0 !important;
                }

                .dark .jd-rich-editor .ck.ck-toolbar {
                    background: rgb(15 23 42) !important;
                    border-bottom-color: rgb(51 65 85) !important;
                }

                .jd-rich-editor .ck.ck-toolbar .ck.ck-button {
                    min-width: 32px;
                    min-height: 32px;
                    border-radius: 6px !important;
                    margin: 1px !important;
                }

                .jd-rich-editor .ck.ck-toolbar .ck.ck-button:hover {
                    background: rgb(226 232 240) !important;
                }

                .dark .jd-rich-editor .ck.ck-toolbar .ck.ck-button:hover {
                    background: rgb(51 65 85) !important;
                }

                .jd-rich-editor .ck.ck-button.ck-on {
                    background: rgb(59 130 246 / 0.12) !important;
                    color: rgb(37 99 235) !important;
                }

                .jd-rich-editor .ck.ck-editor__main > .ck-editor__editable {
                    min-height: 220px;
                    max-height: 320px;
                    overflow-y: auto;
                    border: 0 !important;
                    box-shadow: none !important;
                    padding: 14px 16px !important;
                    font-size: 14px;
                    line-height: 1.7;
                    background: transparent !important;
                    color: rgb(51 65 85);
                }

                .jd-rich-editor .ck.ck-editor__main > .ck-editor__editable.ck-focused {
                    border: 0 !important;
                    box-shadow: none !important;
                }

                .jd-rich-editor-tall .ck.ck-editor__main > .ck-editor__editable {
                    min-height: 480px !important;
                    max-height: 70vh !important;
                    font-size: 16px !important;
                }

                .dark .jd-rich-editor .ck.ck-editor__main > .ck-editor__editable {
                    color: rgb(226 232 240);
                }

                .jd-rich-editor .ck.ck-editor__editable .ck-placeholder::before {
                    color: rgb(148 163 184) !important;
                    font-style: normal !important;
                }

                .jd-rich-editor .ck-content h2 {
                    font-size: 18px;
                    font-weight: 700;
                    margin: 12px 0 8px;
                    color: rgb(30 41 59);
                }

                .jd-rich-editor .ck-content h3 {
                    font-size: 16px;
                    font-weight: 700;
                    margin: 10px 0 6px;
                    color: rgb(51 65 85);
                }

                .dark .jd-rich-editor .ck-content h2,
                .dark .jd-rich-editor .ck-content h3 {
                    color: rgb(248 250 252);
                }

                .jd-rich-editor .ck-content p {
                    margin: 0 0 8px;
                }

                .jd-rich-editor .ck-content ul,
                .jd-rich-editor .ck-content ol {
                    padding-left: 24px;
                    margin: 8px 0;
                }

                .jd-rich-editor .ck-content li {
                    margin: 3px 0;
                }

                .jd-rich-editor .ck.ck-dropdown__panel,
                .jd-rich-editor .ck.ck-list {
                    border-radius: 8px !important;
                }

                .jd-rich-editor .ck-editor__editable::-webkit-scrollbar {
                    width: 6px;
                }

                .jd-rich-editor .ck-editor__editable::-webkit-scrollbar-track {
                    background: transparent;
                }

                .jd-rich-editor .ck-editor__editable::-webkit-scrollbar-thumb {
                    background: rgb(203 213 225);
                    border-radius: 999px;
                }

                .dark .jd-rich-editor .ck-editor__editable::-webkit-scrollbar-thumb {
                    background: rgb(71 85 105);
                }

                @media (max-width: 640px) {
                    .jd-rich-editor .ck.ck-toolbar {
                        padding: 4px !important;
                    }

                    .jd-rich-editor .ck.ck-toolbar .ck.ck-button {
                        min-width: 30px;
                        min-height: 30px;
                    }

                    .jd-rich-editor .ck.ck-editor__main > .ck-editor__editable {
                        min-height: 200px;
                        max-height: 280px;
                        padding: 12px !important;
                        font-size: 14px;
                    }
                }
            `}</style>

            <CKEditor editor={ClassicEditor} config={config} data={value || ''} onChange={(_, editor) => onChange(editor.getData())} />
        </div>
    );
}