
import React from 'react';

const Shop: React.FC = () => {
  const products = [
    { id: '1', name: 'Premium Puppy Kibble', brand: 'Drools', price: 1250, category: 'Food', img: 'https://picsum.photos/seed/food1/200' },
    { id: '2', name: 'Anti-Tick Shampoo', brand: 'Himalaya', price: 450, category: 'Grooming', img: 'https://picsum.photos/seed/shampoo/200' },
    { id: '3', name: 'Rubber Chew Toy', brand: 'Kong', price: 899, category: 'Toys', img: 'https://picsum.photos/seed/toy/200' },
    { id: '4', name: 'Calcium Supplement', brand: 'Beaphar', price: 650, category: 'Health', img: 'https://picsum.photos/seed/supps/200' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pet Buddy Shop 🛒</h1>
          <p className="text-slate-500 font-medium mt-1">Expertly picked supplies for your buddies.</p>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {products.map(product => (
          <div key={product.id} className="group bg-white rounded-3xl border border-slate-100 p-4 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
            <div className="aspect-square bg-slate-50 rounded-2xl mb-4 overflow-hidden relative">
              <img src={product.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 mix-blend-multiply" />
              <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-slate-900 shadow-sm">
                ⭐ 4.5
              </div>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{product.brand}</p>
            <h3 className="text-sm font-bold text-slate-800 line-clamp-2 mb-2 leading-tight min-h-[2.5em]">{product.name}</h3>
            <div className="mt-auto flex items-end justify-between">
              <p className="text-orange-600 font-extrabold text-lg">₹{product.price}</p>
              <button className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-orange-500 transition-colors shadow-md">
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[2rem] p-8 text-white text-center relative overflow-hidden shadow-2xl shadow-slate-900/20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-800 to-slate-900"></div>
        <div className="relative z-10">
          <span className="text-4xl block mb-4">📦</span>
          <h3 className="text-2xl font-bold mb-2">Subscribe & Save</h3>
          <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">Never run out of food. Get monthly delivery with 10% discount on all premium brands.</p>
          <button className="bg-orange-500 px-8 py-3 rounded-full font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all hover:scale-105 active:scale-95">
            Start Subscription
          </button>
        </div>
      </div>
    </div>
  );
};

export default Shop;
