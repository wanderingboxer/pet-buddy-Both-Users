import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { CommunityPost } from '../../types';
import { Heart, MessageSquare, Plus, X, Tag } from 'lucide-react';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const DEMO_POSTS: CommunityPost[] = [
    { id: 'p1', authorUserId: 'user_demo', city: 'Delhi', title: 'Best dog-friendly parks in South Delhi?', body: 'Hi fellow pet parents! I recently moved to Greater Kailash and am looking for safe, open parks where I can let Sheru off-leash. Any suggestions? Especially areas with natural water bodies are great!', tags: ['Parks', 'Delhi', 'Dogs'], likes: 24, commentsCount: 8, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'p2', authorUserId: 'user_vet', city: 'Delhi', title: '🚨 Tick fever cases rising this monsoon', body: 'As a vet, I\'m seeing a sharp rise in tick fever cases this season. Please check your pets\' paws, ears, and skin folds after every outdoor walk. Use a vet-recommended tick prevention treatment monthly.', tags: ['Health Alert', 'Ticks', 'Monsoon'], likes: 87, commentsCount: 22, imageUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=800', createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: 'p3', authorUserId: 'user_demo', city: 'Mumbai', title: 'Persian cat grooming tips for monsoon', body: 'Monsoon is tough for Persian cats! The humidity causes matting. Here\'s what works for Mimi: brush twice daily, use a detangling spray, and keep the belly fur trimmed. A quick bath every 2 weeks helps too.', tags: ['Cats', 'Grooming', 'Monsoon'], likes: 45, commentsCount: 12, createdAt: new Date(Date.now() - 86400000 * 7).toISOString() },
];

const TAG_COLORS = ['bg-orange-50 text-orange-600 border-orange-100', 'bg-blue-50 text-blue-600 border-blue-100', 'bg-emerald-50 text-emerald-600 border-emerald-100', 'bg-purple-50 text-purple-600 border-purple-100', 'bg-amber-50 text-amber-600 border-amber-100'];

interface PostForm { title: string; body: string; tags: string; }

export const Community = () => {
    const { user } = useAuthStore();
    const [posts, setPosts] = useState<CommunityPost[]>(DEMO_POSTS);
    const [showNew, setShowNew] = useState(false);
    const [form, setForm] = useState<PostForm>({ title: '', body: '', tags: '' });
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
    const [filterTag, setFilterTag] = useState('');

    const allTags = Array.from(new Set(posts.flatMap(p => p.tags)));

    const handlePost = () => {
        if (!user || !form.title || !form.body) return;
        const newPost: CommunityPost = {
            id: `post_${Date.now()}`,
            authorUserId: user.id,
            city: user.city,
            title: form.title,
            body: form.body,
            tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
            likes: 0,
            commentsCount: 0,
            createdAt: new Date().toISOString(),
        };
        setPosts(prev => [newPost, ...prev]);
        setShowNew(false);
        setForm({ title: '', body: '', tags: '' });
    };

    const toggleLike = (postId: string) => {
        setLikedPosts(prev => {
            const next = new Set(prev);
            if (next.has(postId)) {
                next.delete(postId);
                setPosts(p => p.map(post => post.id === postId ? { ...post, likes: post.likes - 1 } : post));
            } else {
                next.add(postId);
                setPosts(p => p.map(post => post.id === postId ? { ...post, likes: post.likes + 1 } : post));
            }
            return next;
        });
    };

    const filtered = filterTag ? posts.filter(p => p.tags.includes(filterTag)) : posts;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Community</h1>
                    <p className="text-slate-500 text-sm mt-1">Connect with pet parents in {user?.city || 'your city'}</p>
                </div>
                <button onClick={() => setShowNew(true)}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-orange-200 transition-all">
                    <Plus size={18} /> Post
                </button>
            </div>

            {/* Tag filters */}
            <div className="flex gap-2 flex-wrap">
                <button onClick={() => setFilterTag('')}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${!filterTag ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
                    All
                </button>
                {allTags.map((tag, i) => (
                    <button key={tag} onClick={() => setFilterTag(tag === filterTag ? '' : tag)}
                        className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${filterTag === tag ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
                        #{tag}
                    </button>
                ))}
            </div>

            {/* Posts */}
            <div className="space-y-4">
                {filtered.map((post, i) => (
                    <div key={post.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                        {post.imageUrl && (
                            <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
                        )}
                        <div className="p-5">
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div>
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        {post.tags.map((tag, j) => (
                                            <span key={tag} className={`text-xs px-2 py-0.5 rounded-full border font-medium ${TAG_COLORS[j % TAG_COLORS.length]}`}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h3 className="font-bold text-slate-800 text-base leading-snug">{post.title}</h3>
                                </div>
                                <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">{formatDate(post.createdAt)}</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{post.body}</p>
                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
                                <button onClick={() => toggleLike(post.id)}
                                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${likedPosts.has(post.id) ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}>
                                    <Heart size={16} fill={likedPosts.has(post.id) ? 'currentColor' : 'none'} />
                                    {post.likes}
                                </button>
                                <button className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-blue-500 font-medium transition-colors">
                                    <MessageSquare size={16} />
                                    {post.commentsCount} comments
                                </button>
                                <span className="ml-auto text-xs text-slate-400">{post.city}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* New Post Modal */}
            {showNew && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">New Post</h2>
                            <button onClick={() => setShowNew(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><X size={16} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    placeholder="e.g., Best dog parks in Delhi?" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                                <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                                    rows={5} placeholder="Share your experience, question, or tip..."
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none resize-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tags</label>
                                <div className="relative">
                                    <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                                        placeholder="Dogs, Health, Delhi (comma-separated)" className="w-full pl-9 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                                </div>
                            </div>
                            <button onClick={handlePost} disabled={!form.title || !form.body}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-200 transition-all">
                                Post to Community
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
