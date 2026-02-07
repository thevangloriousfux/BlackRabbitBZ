
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Send, Instagram, Facebook, Music2, ChevronDown, Clover, MapPin, Phone, ShoppingBag, Trash2 } from 'lucide-react';
import { BentoCard } from './components/BentoCard';
import { RabbitRunner } from './components/RabbitRunner';
import { MenuItem, CartItem } from './types';
import { MENU_ITEMS, BUSINESS_INFO, SOCIAL_LINKS } from './constants';

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showSocials, setShowSocials] = useState(false);
  const [showGame, setShowGame] = useState(false);

  // Cart Logic
  const addToCart = (item: MenuItem, option?: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id && i.selectedOption === option);
      if (existing) {
        return prev.map(i => i.id === item.id && i.selectedOption === option ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, selectedOption: option }];
    });
  };

  const removeFromCart = (item: MenuItem, option?: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id && i.selectedOption === option);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.id === item.id && i.selectedOption === option ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => !(i.id === item.id && i.selectedOption === option));
    });
  };

  const clearCart = () => {
    // Immediate reset without dialog for a high-performance feel
    setCart([]);
  };

  const total = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  const sendOrder = () => {
    const itemList = cart.map(i => `${i.quantity}x ${i.name}${i.selectedOption ? ` (${i.selectedOption})` : ''} ($${i.price * i.quantity} BZD)`).join('%0A');
    const message = `New Order from Black Rabbit:%0A%0A${itemList}%0A%0ATotal: $${total} BZD`;
    window.open(`https://wa.me/${BUSINESS_INFO.whatsapp}?text=${message}`, '_blank');
  };

  const categories = Array.from(new Set(MENU_ITEMS.map(i => i.category)));

  return (
    <div className="min-h-screen pb-32 selection:bg-white selection:text-black">
      {/* Header */}
      <header className="flex flex-col items-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative group"
        >
          <div className="absolute -inset-1 bg-white opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
          <img 
            src={BUSINESS_INFO.logo} 
            alt="Black Rabbit Logo" 
            className="w-32 h-32 md:w-48 md:h-48 object-cover border border-white rounded-full grayscale hover:grayscale-0 transition-all duration-700"
          />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-5xl md:text-7xl mt-8 italic tracking-tighter"
        >
          {BUSINESS_INFO.name}
        </motion.h1>
        <p className="font-mono text-xs md:text-sm mt-2 opacity-60 uppercase tracking-widest text-center max-w-xs">
          Belmopan, Belize
        </p>
      </header>

      {/* Main Content (Bento Grid) */}
      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Info Card */}
        <BentoCard className="md:col-span-1" title="The Burrow">
          <div className="space-y-6 font-mono text-sm">
            <div className="flex items-start gap-4">
              <MapPin className="shrink-0" size={18} />
              <p>{BUSINESS_INFO.address}</p>
            </div>
            <div className="flex items-center gap-4">
              <Phone className="shrink-0" size={18} />
              <p>{BUSINESS_INFO.phone}</p>
            </div>
            
            <div className="pt-4 border-t border-white/10">
              <button 
                onClick={() => setShowSocials(!showSocials)}
                className="w-full flex items-center justify-between group"
              >
                <span className="font-serif text-xl italic">Follow The Rabbit Neo</span>
                <ChevronDown className={`transition-transform duration-300 ${showSocials ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {showSocials && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-2 pt-4">
                      {SOCIAL_LINKS.map(link => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 border border-white/20 hover:bg-white hover:text-black transition-colors"
                        >
                          {link.name === 'Instagram' && <Instagram size={18} />}
                          {link.name === 'Facebook' && <Facebook size={18} />}
                          {link.name === 'TikTok' && <Music2 size={18} />}
                          {link.name === 'Catalog' && <ShoppingBag size={18} />}
                          <span className="font-mono text-sm uppercase tracking-wider">{link.name}</span>
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </BentoCard>

        {/* Menu Section */}
        {categories.map((cat, idx) => (
          <BentoCard 
            key={cat} 
            title={cat}
            className={idx === 1 ? "md:col-span-2" : "md:col-span-1"}
          >
            <div className="space-y-6">
              {MENU_ITEMS.filter(item => item.category === cat).map(item => (
                <div key={item.id} className="group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-serif text-xl md:text-2xl group-hover:italic transition-all">
                        {item.name}
                      </h4>
                      <p className="font-mono text-xs opacity-50 uppercase mt-1">
                        ${item.price} BZD
                      </p>
                    </div>
                  </div>

                  {item.options ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {item.options.map(opt => {
                        const quantity = cart.find(i => i.id === item.id && i.selectedOption === opt)?.quantity || 0;
                        return (
                          <div key={opt} className="flex items-center border border-white/40">
                            <span className="px-3 py-1 font-mono text-[10px] uppercase border-r border-white/40 opacity-80">
                              {opt}
                            </span>
                            <div className="flex items-center">
                              <button 
                                onClick={() => removeFromCart(item, opt)}
                                className="p-2 hover:bg-white hover:text-black transition-colors disabled:opacity-20"
                                disabled={quantity === 0}
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-8 text-center font-mono text-sm">{quantity}</span>
                              <button 
                                onClick={() => addToCart(item, opt)}
                                className="p-2 hover:bg-white hover:text-black transition-colors"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center border border-white/40 mt-3 w-fit">
                      <button 
                        onClick={() => removeFromCart(item)}
                        className="p-2 hover:bg-white hover:text-black transition-colors disabled:opacity-20"
                        disabled={!cart.find(i => i.id === item.id)}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-12 text-center font-mono text-sm">
                        {cart.find(i => i.id === item.id)?.quantity || 0}
                      </span>
                      <button 
                        onClick={() => addToCart(item)}
                        className="p-2 hover:bg-white hover:text-black transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </BentoCard>
        ))}
      </main>

      {/* Footer / Secret Game Trigger */}
      <footer className="mt-20 px-4 py-8 border-t border-white/10 text-center">
        <p className="font-mono text-[10px] opacity-40 uppercase tracking-[0.2em] mb-4">
          © {new Date().getFullYear()} Black Rabbit Belmopan. All rights reserved.
        </p>
        <button 
          onClick={() => setShowGame(true)}
          className="p-4 rounded-full border border-white/10 hover:border-white/40 hover:scale-110 transition-all duration-500 opacity-20 hover:opacity-100"
        >
          <Clover size={20} className="text-white" />
        </button>
      </footer>

      {/* Sticky Cart Bar */}
      <AnimatePresence>
        {total > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-40 p-4 pointer-events-none"
          >
            <div className="max-w-4xl mx-auto pointer-events-auto">
              <div className="bg-white text-black p-4 flex items-center justify-between shadow-2xl border border-black">
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] uppercase tracking-tighter opacity-60">Total Amount</span>
                  <span className="font-mono text-2xl font-bold leading-none">${total} BZD</span>
                  <button 
                    onClick={clearCart}
                    className="mt-3 py-1 flex items-center gap-2 group"
                  >
                    <Trash2 size={12} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] opacity-40 group-hover:opacity-100 transition-opacity underline underline-offset-4 decoration-1">
                      Clear Order
                    </span>
                  </button>
                </div>
                <button 
                  onClick={sendOrder}
                  className="bg-black text-white px-8 py-3 font-mono uppercase tracking-widest text-sm flex items-center gap-3 hover:bg-neutral-800 active:scale-95 transition-all shadow-lg"
                >
                  Send Order <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secret Game Overlay */}
      <AnimatePresence>
        {showGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black"
          >
            <RabbitRunner onClose={() => setShowGame(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
