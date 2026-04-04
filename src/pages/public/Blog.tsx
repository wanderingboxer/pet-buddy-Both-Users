import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { BlogPost } from '../../types';
import { Calendar, Tag, ArrowRight } from 'lucide-react';

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export const Blog = () => {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getBlogPosts().then(p => { setPosts(p); setLoading(false); });
    }, []);

    return (
        <div className="min-h-screen bg-slate-50">
            <title>Pet Buddy Blog — Vet tips, seasonal care & AI insights</title>

            {/* Nav */}
            <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow">PB</div>
                    <span className="font-bold text-slate-800">Pet Buddy</span>
                </Link>
                <div className="flex gap-3">
                    <Link to="/directory" className="text-sm text-slate-500 hover:text-slate-800 font-medium hidden sm:block">Vet Directory</Link>
                    <Link to="/login" className="text-sm bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-orange-700 transition-colors">Sign In</Link>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-6 py-12">
                <div className="mb-10">
                    <h1 className="text-3xl font-black text-slate-900">Pet Buddy Blog</h1>
                    <p className="text-slate-500 mt-2">Vet-verified pet health tips, seasonal guides, and AI insights for Indian pet parents</p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="animate-spin h-10 w-10 border-b-2 border-orange-500 rounded-full" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {posts.map((post, i) => (
                            <Link key={post.id} to={`/blog/${post.slug}`}
                                className={`flex ${i === 0 ? 'flex-col' : 'flex-col sm:flex-row'} bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group`}
                            >
                                {post.coverImage && (
                                    <div className={`${i === 0 ? 'h-56 md:h-72' : 'sm:w-52 h-40 sm:h-auto'} overflow-hidden bg-slate-100 shrink-0`}>
                                        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    </div>
                                )}
                                <div className="p-6 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                                            {post.tags.slice(0, 3).map(tag => (
                                                <span key={tag} className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                                            ))}
                                        </div>
                                        <h2 className={`font-black text-slate-900 group-hover:text-orange-600 transition-colors leading-snug ${i === 0 ? 'text-2xl' : 'text-lg'}`}>{post.title}</h2>
                                        <p className="text-slate-500 text-sm mt-2 leading-relaxed line-clamp-2">{post.summary}</p>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="flex items-center gap-3 text-xs text-slate-400">
                                            <span className="font-medium">{post.authorName}</span>
                                            <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(post.publishedAt)}</span>
                                        </div>
                                        <span className="flex items-center gap-1 text-sm text-orange-600 font-semibold group-hover:gap-2 transition-all">
                                            Read <ArrowRight size={14} />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <footer className="border-t border-slate-100 bg-white mt-16 px-6 py-6 text-center text-sm text-slate-400">
                <Link to="/directory" className="hover:text-slate-700 mr-6">Vet Directory</Link>
                <Link to="/" className="hover:text-slate-700 mr-6">Home</Link>
                <Link to="/login" className="hover:text-slate-700">Sign In</Link>
                <p className="mt-2 text-xs">© 2026 Pet Buddy</p>
            </footer>
        </div>
    );
};
