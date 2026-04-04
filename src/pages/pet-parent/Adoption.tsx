import React, { useState } from 'react';
import { AdoptionListing, Species } from '../../types';
import { Phone, MapPin, Heart, Filter } from 'lucide-react';
import { clsx } from 'clsx';

const DEMO_LISTINGS: AdoptionListing[] = [
    { id: 'a1', shelterName: 'Friendicoes SECA', city: 'Delhi', petName: 'Bruno', species: 'Dog', breed: 'Indie Mix', age: '3 months', gender: 'Male', description: 'Bruno is a playful puppy rescued from CR Park. He is vaccinated, dewormed, and very friendly with children. Looking for a loving forever home.', contactPhone: '+91 9876543210', images: ['https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=800'], status: 'available', postedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: 'a2', shelterName: 'Humane Society India', city: 'Mumbai', petName: 'Luna', species: 'Cat', breed: 'Tabby', age: '2 years', gender: 'Female', description: 'Luna was found abandoned in Bandra. She is spayed, FIV negative, and loves to cuddle. She does well with other cats. Will thrive in a calm home.', contactPhone: '+91 9001234567', images: ['https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?auto=format&fit=crop&q=80&w=800'], status: 'available', postedAt: new Date(Date.now() - 86400000 * 7).toISOString() },
    { id: 'a3', shelterName: 'People For Animals', city: 'Delhi', petName: 'Kalu', species: 'Dog', breed: 'Labrador Mix', age: '4 years', gender: 'Male', description: 'Kalu is a gentle, house-trained Labrador mix. He lived with a family for 4 years before they relocated. He knows basic commands and is great with kids.', contactPhone: '+91 9112223344', images: ['https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&q=80&w=800'], status: 'available', postedAt: new Date(Date.now() - 86400000 * 12).toISOString() },
    { id: 'a4', shelterName: 'World For All', city: 'Mumbai', petName: 'Mittens', species: 'Cat', breed: 'Persian Mix', age: '1 year', gender: 'Female', description: 'Mittens is a shy but sweet Persian mix. She took time to warm up at the shelter but is very affectionate once she trusts you. Needs a quiet home.', contactPhone: '+91 9223334455', images: ['https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?auto=format&fit=crop&q=80&w=800'], status: 'available', postedAt: new Date(Date.now() - 86400000 * 15).toISOString() },
];

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export const Adoption = () => {
    const [listings] = useState<AdoptionListing[]>(DEMO_LISTINGS);
    const [filterCity, setFilterCity] = useState('');
    const [filterSpecies, setFilterSpecies] = useState<Species | ''>('');
    const [savedListings, setSavedListings] = useState<Set<string>>(new Set());

    const cities = Array.from(new Set(listings.map(l => l.city)));

    const filtered = listings.filter(l => {
        if (filterCity && l.city !== filterCity) return false;
        if (filterSpecies && l.species !== filterSpecies) return false;
        return l.status === 'available';
    });

    const toggleSave = (id: string) => {
        setSavedListings(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Adopt a Pet 🐾</h1>
                <p className="text-slate-500 text-sm mt-1">Find pets looking for a forever home near you</p>
            </div>

            {/* Banner */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-200">
                <p className="text-2xl font-bold">Give a pet a home.</p>
                <p className="text-emerald-100 mt-1 text-sm">Every adoption makes room for another rescue. Browse listings from verified shelters across India.</p>
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap items-center">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm shadow-sm">
                    <Filter size={14} className="text-slate-400" />
                    <select value={filterCity} onChange={e => setFilterCity(e.target.value)} className="outline-none text-slate-700 bg-transparent">
                        <option value="">All Cities</option>
                        {cities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex gap-2">
                    {(['', 'Dog', 'Cat', 'Other'] as const).map(s => (
                        <button key={s} onClick={() => setFilterSpecies(s)}
                            className={clsx("px-4 py-2 rounded-xl text-sm font-medium border transition-colors",
                                filterSpecies === s ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300')}>
                            {s || 'All'} {s === 'Dog' ? '🐶' : s === 'Cat' ? '🐱' : s === 'Other' ? '🐾' : ''}
                        </button>
                    ))}
                </div>
            </div>

            <p className="text-sm text-slate-500">{filtered.length} pet{filtered.length !== 1 ? 's' : ''} available</p>

            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.map(listing => (
                    <div key={listing.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                        <div className="relative">
                            <img src={listing.images[0]} alt={listing.petName} className="w-full h-52 object-cover" />
                            <button onClick={() => toggleSave(listing.id)}
                                className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center shadow">
                                <Heart size={18} className={savedListings.has(listing.id) ? 'text-rose-500 fill-current' : 'text-slate-500'} />
                            </button>
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                                <p className="text-white font-bold text-lg">{listing.petName}</p>
                                <p className="text-white/80 text-sm">{listing.age} · {listing.gender} · {listing.breed || listing.species}</p>
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <MapPin size={14} className="text-slate-400 shrink-0" />
                                <span className="text-sm text-slate-500">{listing.shelterName} · {listing.city}</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{listing.description}</p>
                            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100">
                                <a href={`tel:${listing.contactPhone}`}
                                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm shadow-emerald-200">
                                    <Phone size={15} /> Call Shelter
                                </a>
                                <a href={`https://wa.me/${listing.contactPhone.replace(/\D/g, '')}`} target="_blank"
                                    className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1aaa52] text-white py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                    WhatsApp
                                </a>
                            </div>
                            <p className="text-xs text-slate-400 text-center mt-3">Listed {formatDate(listing.postedAt)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
