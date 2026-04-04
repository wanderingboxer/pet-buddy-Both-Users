import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { BlogPost as BlogPostType } from '../../types';
import { Calendar, ArrowLeft, Tag } from 'lucide-react';

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

// Simple markdown-to-HTML: handles ## headers, **bold**, tables, lists, paragraphs
const renderMarkdown = (md: string) => {
    const lines = md.split('\n');
    const html: string[] = [];
    let inTable = false;
    let tableHeader = false;
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        // Table row
        if (line.trim().startsWith('|')) {
            if (!inTable) { html.push('<div class="overflow-x-auto my-4"><table class="w-full text-sm border-collapse">'); inTable = true; tableHeader = false; }
            if (line.trim().replace(/[\|\-\s]/g, '') === '') { tableHeader = true; continue; }
            const tag = !tableHeader ? 'th' : 'td';
            const cls = !tableHeader ? 'bg-slate-50 font-bold text-slate-700 border border-slate-200 px-3 py-2 text-left' : 'border border-slate-200 px-3 py-2 text-slate-700';
            const cells = line.split('|').filter(c => c.trim() !== '').map(c => `<${tag} class="${cls}">${c.trim()}</${tag}>`).join('');
            html.push(`<tr>${cells}</tr>`);
            if (!tableHeader) tableHeader = true;
            continue;
        }
        if (inTable) { html.push('</table></div>'); inTable = false; }
        // H2
        if (line.startsWith('## ')) { html.push(`<h2 class="text-2xl font-black text-slate-900 mt-8 mb-3">${line.slice(3)}</h2>`); continue; }
        // H3
        if (line.startsWith('### ')) { html.push(`<h3 class="text-lg font-bold text-slate-800 mt-6 mb-2">${line.slice(4)}</h3>`); continue; }
        // List item
        if (line.startsWith('- ')) { html.push(`<li class="ml-4 list-disc text-slate-700 mb-1">${line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`); continue; }
        // Paragraph
        if (line.trim()) {
            line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            html.push(`<p class="text-slate-700 leading-relaxed mb-3">${line}</p>`);
        }
    }
    if (inTable) html.push('</table></div>');
    return html.join('');
};

export const BlogPostPage = () => {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<BlogPostType | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slug) return;
        api.getBlogPostBySlug(slug).then(p => { setPost(p || null); setLoading(false); });
    }, [slug]);

    if (loading) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="animate-spin h-10 w-10 border-b-2 border-orange-500 rounded-full" />
        </div>
    );

    if (!post) return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-6">
            <span className="text-5xl mb-4">📄</span>
            <h1 className="text-2xl font-bold text-slate-800">Post not found</h1>
            <Link to="/blog" className="mt-4 text-orange-600 font-semibold hover:underline">← Back to Blog</Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            {/* SEO meta handled inline since no helmet */}
            <title>{post.title} — Pet Buddy Blog</title>
            <meta name="description" content={post.summary} />
            <meta property="og:title" content={post.title} />
            <meta property="og:description" content={post.summary} />

            {/* Nav */}
            <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow">PB</div>
                    <span className="font-bold text-slate-800">Pet Buddy</span>
                </Link>
                <Link to="/login" className="text-sm bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-orange-700 transition-colors">Sign In</Link>
            </nav>

            {/* Cover image */}
            {post.coverImage && (
                <div className="h-56 md:h-80 overflow-hidden bg-slate-200 w-full">
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                </div>
            )}

            <div className="max-w-3xl mx-auto px-6 py-10">
                {/* Back */}
                <Link to="/blog" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium w-fit">
                    <ArrowLeft size={15} /> Back to Blog
                </Link>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.map(tag => (
                        <span key={tag} className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2.5 py-1 rounded-full font-semibold">{tag}</span>
                    ))}
                </div>

                <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">{post.title}</h1>

                <div className="flex items-center gap-4 text-sm text-slate-400 mb-8 pb-8 border-b border-slate-100">
                    <span className="font-medium text-slate-600">{post.authorName}</span>
                    <span className="flex items-center gap-1"><Calendar size={13} /> {formatDate(post.publishedAt)}</span>
                    {post.city && <span className="bg-slate-100 px-2 py-0.5 rounded-full text-xs">{post.city}</span>}
                </div>

                {/* Body */}
                <article
                    className="prose-custom"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }}
                />

                {/* CTA */}
                <div className="mt-12 bg-gradient-to-br from-orange-50 to-pink-50 border border-orange-100 rounded-3xl p-8 text-center">
                    <h3 className="text-xl font-black text-slate-800 mb-2">Track your pet's health on Pet Buddy</h3>
                    <p className="text-slate-500 text-sm mb-5">Store health records, get AI summaries, and never miss a vaccine reminder.</p>
                    <Link to="/login?role=parent"
                        className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-xl transition-colors">
                        Get Started Free →
                    </Link>
                </div>
            </div>

            <footer className="border-t border-slate-100 bg-white mt-8 px-6 py-6 text-center text-sm text-slate-400">
                <Link to="/blog" className="hover:text-slate-700 mr-6">Blog</Link>
                <Link to="/directory" className="hover:text-slate-700 mr-6">Vet Directory</Link>
                <Link to="/" className="hover:text-slate-700">Home</Link>
                <p className="mt-2 text-xs">© 2026 Pet Buddy</p>
            </footer>
        </div>
    );
};
