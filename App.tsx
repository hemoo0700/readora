
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Book, Quote, Language, AppContent } from './types';
import { getData, addBook as serviceAddBook, deleteBook as serviceDeleteBook, addQuote as serviceAddQuote, deleteQuote as serviceDeleteQuote } from './services/dataService';
import LibraryBackground from './components/LibraryBackground';
import ChatWidget from './components/ChatWidget';
import { BookOpen, Quote as QuoteIcon, PenTool, Search, Languages, UserCog, LogOut, Facebook, Heart } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Components defined within App.tsx to ensure context availability easily ---

const Navigation: React.FC<{ 
  lang: Language; 
  setLang: (l: Language) => void; 
  isAuthenticated: boolean;
  onLogout: () => void;
  searchTerm: string;
  setSearchTerm: (s: string) => void;
}> = ({ lang, setLang, isAuthenticated, onLogout, searchTerm, setSearchTerm }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-stone-900/95 shadow-xl border-b border-amber-900/50 py-2' : 'bg-transparent py-4'}`}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <BookOpen className="text-amber-500 w-8 h-8 group-hover:text-amber-400 transition-colors" />
          <div className="flex flex-col">
            <span className="font-cinzel text-2xl font-bold text-amber-100 tracking-wider">READORA</span>
            <span className="font-amiri text-xs text-amber-500/80 -mt-1 tracking-widest text-center">ريدورا</span>
          </div>
        </Link>

        {/* Search Bar */}
        <div className="hidden md:flex relative group max-w-md w-full mx-4">
          <input
            type="text"
            placeholder={lang === 'ar' ? "ابحث عن كتاب أو اقتباس..." : "Search for books or quotes..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full bg-stone-950/50 border border-amber-900/30 rounded-full py-2 px-10 text-amber-100 focus:outline-none focus:border-amber-500/50 transition-all ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          />
          <Search className={`absolute top-2.5 text-stone-500 w-5 h-5 ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="p-2 hover:bg-stone-800 rounded-full text-amber-200 transition-colors"
          >
            <Languages size={20} />
          </button>

          {isAuthenticated ? (
            <div className="flex gap-2">
              <Link to="/admin" className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-stone-100 rounded-lg text-sm font-bold flex items-center gap-2 transition-all">
                <UserCog size={16} /> {lang === 'ar' ? 'الإدارة' : 'Admin'}
              </Link>
              <button onClick={onLogout} className="p-2 bg-stone-800 hover:bg-red-900/50 text-red-400 rounded-lg transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="text-amber-500/50 hover:text-amber-500 transition-colors">
              <UserCog size={20} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const Footer: React.FC<{ lang: Language }> = ({ lang }) => (
  <footer className="bg-stone-950 border-t border-amber-900/30 py-12 mt-20 relative overflow-hidden">
    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-10"></div>
    <div className="container mx-auto px-4 relative z-10 text-center">
      <h3 className="text-3xl font-cinzel text-amber-500 mb-2">READORA</h3>
      <p className="text-stone-500 font-amiri text-lg mb-8">
        {lang === 'ar' ? 'مكتبة الكترونية خاصة بالكاتبة أحلام عوض' : 'Electronic Library by Author Ahlam Awad'}
      </p>
      
      <div className="flex justify-center items-center gap-2 text-stone-400 text-sm font-cairo">
        <span>{lang === 'ar' ? 'تم تطويره بواسطة' : 'Developed by'}</span>
        <a 
          href="https://www.facebook.com/5AB00" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition-colors border-b border-transparent hover:border-amber-400 pb-0.5"
        >
          <Facebook size={14} />
          {lang === 'ar' ? 'إبراهيم القرشي' : 'Ibrahim Al-Quraishi'}
        </a>
      </div>
      <p className="mt-4 text-stone-700 text-xs">&copy; {new Date().getFullYear()} Readora. All Rights Reserved.</p>
    </div>
  </footer>
);

// --- Pages ---

const Home: React.FC<{ 
  lang: Language; 
  data: AppContent; 
  searchTerm: string; 
}> = ({ lang, data, searchTerm }) => {
  
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Filter content based on search
  const filteredBooks = data.books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.author.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredQuotes = data.quotes.filter(q => 
    q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Hero Animation Cycler
  useEffect(() => {
    const interval = setInterval(() => {
      if (data.quotes.length > 0) {
        setQuoteIndex((prev) => (prev + 1) % data.quotes.length);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [data.quotes.length]);

  const currentQuote = data.quotes[quoteIndex];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900/80 via-stone-900/60 to-stone-950 z-10"></div>
        {/* Animated Background is global in App, but we layer here for content */}
        
        <div className="relative z-20 container mx-auto px-4 text-center">
          <div className="animate-fade-in-up">
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200 drop-shadow-2xl mb-6">
              READORA
            </h1>
            <p className="text-xl md:text-2xl font-amiri text-amber-200/90 mb-12 drop-shadow-md max-w-3xl mx-auto leading-loose italic">
              {lang === 'ar' 
                ? 'ملاذٌ أدبيٌ فاخرٌ يجمعُ بينَ عبقِ الرواياتِ وسحرِ الكلمات، حيثُ يُعادُ تشكيلُ الواقعِ بحبرِ الخيال' 
                : 'A luxurious literary sanctuary combining the fragrance of novels and the magic of words, where reality is reshaped by the ink of imagination'}
            </p>
          </div>

          {currentQuote && (
            <div className="max-w-4xl mx-auto bg-stone-900/60 backdrop-blur-sm p-8 rounded-2xl border border-amber-500/20 transform transition-all duration-1000 ease-in-out hover:scale-105">
              <QuoteIcon className="text-amber-500 w-12 h-12 mx-auto mb-4 opacity-80" />
              <p className="text-2xl md:text-4xl font-amiri leading-relaxed text-amber-50 mb-6">
                "{currentQuote.text}"
              </p>
              <p className="text-amber-400 font-cairo text-lg">— {currentQuote.author}</p>
            </div>
          )}
        </div>
        
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
          <div className="w-1 h-16 rounded-full bg-gradient-to-b from-amber-500 to-transparent opacity-50"></div>
        </div>
      </section>

      {/* Books Section */}
      <section id="books" className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-16 border-b border-amber-900/50 pb-4 justify-center md:justify-start">
            <BookOpen className="text-amber-500 w-8 h-8" />
            <h3 className={`text-4xl font-amiri text-amber-100 ${lang === 'ar' ? 'mr-2' : 'ml-2'}`}>
              {lang === 'ar' ? 'الكتب والروايات' : 'Books & Novels'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
            {filteredBooks.map((book) => (
              <div key={book.id} className="group relative cursor-pointer hover:-translate-y-2 transition-transform duration-500">
                
                {/* Frame Outer (Wood Texture Simulation) */}
                <div className="relative p-3 bg-[#2a1b12] rounded shadow-2xl border border-[#4a3222] ring-1 ring-[#1a110b]">
                    
                    {/* Frame Inner Decorations (Gold) */}
                    <div className="absolute inset-2 border border-amber-600/30 rounded-sm pointer-events-none z-20"></div>
                    <div className="absolute inset-3 border border-amber-500/10 rounded-sm pointer-events-none z-20"></div>
                    
                    {/* Corner Ornaments */}
                    <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-amber-700/60 z-20"></div>
                    <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-amber-700/60 z-20"></div>
                    <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-amber-700/60 z-20"></div>
                    <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-amber-700/60 z-20"></div>

                    {/* Book Aspect Ratio Container */}
                    <div className="relative w-full aspect-[2/3] overflow-hidden rounded-sm shadow-inner bg-stone-900">
                        <img 
                          src={book.coverUrl} 
                          alt={book.title} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-95 group-hover:opacity-100"
                        />
                        
                        {/* Dark Overlay Gradient for depth */}
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        
                        {/* Content Overlay (Slide up) */}
                        <div className="absolute inset-0 bg-stone-950/90 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out flex flex-col justify-center items-center p-4 text-center backdrop-blur-sm border-t-2 border-amber-700">
                            <h4 className="text-xl font-bold text-amber-100 font-amiri mb-2">{book.title}</h4>
                            <p className="text-amber-500 text-sm mb-3 font-cairo">{book.author}</p>
                            <p className="text-stone-300 text-xs mb-4 line-clamp-4 font-cairo leading-relaxed">{book.description}</p>
                            <button className="px-5 py-2 bg-gradient-to-r from-amber-800 to-amber-700 text-white rounded text-xs border border-amber-500/30 hover:from-amber-700 hover:to-amber-600 transition-all font-cairo tracking-wide shadow-lg">
                              {lang === 'ar' ? 'عرض التفاصيل' : 'View Details'}
                            </button>
                        </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
          {filteredBooks.length === 0 && (
             <div className="text-center py-20 text-stone-600 font-cairo">
               {lang === 'ar' ? 'لا توجد نتائج' : 'No books found'}
             </div>
          )}
        </div>
      </section>

      {/* Quotes & Thoughts Section */}
      <section className="py-20 bg-stone-900/50 relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-12 border-b border-amber-900/50 pb-4 justify-center md:justify-start">
            <PenTool className="text-amber-500 w-8 h-8" />
            <h3 className={`text-3xl font-amiri text-amber-100 ${lang === 'ar' ? 'mr-2' : 'ml-2'}`}>
              {lang === 'ar' ? 'خواطر واقتباسات' : 'Thoughts & Quotes'}
            </h3>
          </div>

          <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
            {filteredQuotes.map((quote) => (
              <div key={quote.id} className="break-inside-avoid bg-[#1c1917] p-8 rounded-xl border border-stone-800 hover:border-amber-700/50 transition-colors shadow-lg relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <QuoteIcon size={60} />
                </div>
                <div className="relative z-10">
                  <p className={`text-xl text-stone-300 font-amiri leading-loose mb-4 text-${lang === 'ar' ? 'right' : 'left'}`}>
                    "{quote.text}"
                  </p>
                  <div className="flex justify-between items-center mt-4 border-t border-stone-800 pt-4">
                    <span className="text-amber-500 text-sm font-bold font-cairo">{quote.author}</span>
                    <span className="text-stone-600 text-xs px-2 py-1 bg-stone-800 rounded">{quote.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
           {filteredQuotes.length === 0 && (
             <div className="text-center py-20 text-stone-600 font-cairo">
               {lang === 'ar' ? 'لا توجد نتائج' : 'No quotes found'}
             </div>
          )}
        </div>
      </section>
    </div>
  );
};

const AdminLogin: React.FC<{ onLogin: (status: boolean) => void; lang: Language }> = ({ onLogin, lang }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = React.useMemo(() => {
    // In React Router v6, useNavigate needs to be inside Router context.
    // This component is rendered inside Routes, so we can use hook logic if needed,
    // but here we just pass callback.
    return null; 
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === '771277339') {
      onLogin(true);
    } else {
      setError(lang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative z-20">
      <div className="bg-stone-900 border border-amber-900/30 p-8 rounded-2xl shadow-2xl max-w-md w-full">
        <h2 className="text-2xl font-cinzel text-amber-500 mb-6 text-center">Admin Access</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-stone-400 mb-2 font-cairo text-sm">{lang === 'ar' ? 'اسم المستخدم' : 'Username'}</label>
            <input 
              type="text" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded p-3 text-white focus:border-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-2 font-cairo text-sm">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded p-3 text-white focus:border-amber-500 outline-none"
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center font-cairo">{error}</p>}
          <button type="submit" className="w-full bg-amber-700 hover:bg-amber-600 text-white py-3 rounded font-bold transition-colors">
            {lang === 'ar' ? 'دخول' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{ lang: Language; data: AppContent; refreshData: () => void }> = ({ lang, data, refreshData }) => {
  const [activeTab, setActiveTab] = useState<'books' | 'quotes'>('books');
  
  // Book Form State
  const [bookForm, setBookForm] = useState<Partial<Book>>({ title: '', author: '', description: '', coverUrl: '', genre: '' });
  
  // Quote Form State
  const [quoteForm, setQuoteForm] = useState<Partial<Quote>>({ text: '', author: 'أحلام عوض', category: 'quote' });

  // Gemini Integration
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if(bookForm.title && bookForm.author) {
      serviceAddBook({
        id: Date.now().toString(),
        title: bookForm.title!,
        author: bookForm.author!,
        description: bookForm.description || '',
        coverUrl: bookForm.coverUrl || `https://picsum.photos/seed/${Date.now()}/300/450`,
        genre: bookForm.genre || 'General',
        downloadUrl: '#'
      });
      setBookForm({ title: '', author: '', description: '', coverUrl: '', genre: '' });
      refreshData();
    }
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if(quoteForm.text) {
      serviceAddQuote({
        id: Date.now().toString(),
        text: quoteForm.text!,
        author: quoteForm.author || 'Unknown',
        category: quoteForm.category as any
      });
      setQuoteForm({ text: '', author: 'أحلام عوض', category: 'quote' });
      refreshData();
    }
  };

  const handleDeleteBook = (id: string) => {
    if(window.confirm('Delete this book?')) {
      serviceDeleteBook(id);
      refreshData();
    }
  };

  const handleDeleteQuote = (id: string) => {
    if(window.confirm('Delete this quote?')) {
      serviceDeleteQuote(id);
      refreshData();
    }
  };

  // AI Generation (Optional Polish for Admin)
  const generateDescription = async () => {
    if (!process.env.API_KEY || !aiPrompt) return;
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write a short, engaging description for a book about: ${aiPrompt}. Language: ${lang === 'ar' ? 'Arabic' : 'English'}. Max 50 words.`
        });
        if (response.text) {
            setBookForm(prev => ({ ...prev, description: response.text }));
        }
    } catch (e) {
        console.error("AI Error", e);
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-24 relative z-20">
      <h1 className="text-4xl font-amiri text-amber-500 mb-8">{lang === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</h1>
      
      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('books')}
          className={`px-6 py-2 rounded-t-lg font-bold ${activeTab === 'books' ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-400'}`}
        >
          {lang === 'ar' ? 'الكتب' : 'Books'}
        </button>
        <button 
          onClick={() => setActiveTab('quotes')}
          className={`px-6 py-2 rounded-t-lg font-bold ${activeTab === 'quotes' ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-400'}`}
        >
          {lang === 'ar' ? 'الاقتباسات' : 'Quotes'}
        </button>
      </div>

      <div className="bg-stone-900 border border-amber-900/30 p-8 rounded-b-lg rounded-tr-lg min-h-[500px]">
        
        {/* Books Tab */}
        {activeTab === 'books' && (
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xl text-amber-200 mb-4 font-cinzel">Add New Book</h3>
              <form onSubmit={handleAddBook} className="space-y-4">
                <input 
                  placeholder={lang === 'ar' ? "عنوان الكتاب" : "Book Title"} 
                  className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none"
                  value={bookForm.title} onChange={e => setBookForm({...bookForm, title: e.target.value})}
                  required
                />
                <input 
                  placeholder={lang === 'ar' ? "المؤلف" : "Author"}
                  className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none"
                  value={bookForm.author} onChange={e => setBookForm({...bookForm, author: e.target.value})}
                  required
                />
                
                {/* AI Helper */}
                {process.env.API_KEY && (
                    <div className="flex gap-2">
                        <input 
                             placeholder="AI Prompt for description..."
                             className="flex-1 bg-stone-800 p-2 text-sm rounded"
                             value={aiPrompt}
                             onChange={e => setAiPrompt(e.target.value)}
                        />
                        <button type="button" onClick={generateDescription} disabled={isGenerating} className="text-xs bg-purple-900 px-3 rounded hover:bg-purple-800">
                            {isGenerating ? '...' : 'AI Generate'}
                        </button>
                    </div>
                )}

                <textarea 
                  placeholder={lang === 'ar' ? "الوصف" : "Description"}
                  className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none h-32"
                  value={bookForm.description} onChange={e => setBookForm({...bookForm, description: e.target.value})}
                />
                <input 
                  placeholder={lang === 'ar' ? "رابط الغلاف (اختياري)" : "Cover URL (Optional)"}
                  className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none"
                  value={bookForm.coverUrl} onChange={e => setBookForm({...bookForm, coverUrl: e.target.value})}
                />
                <button type="submit" className="w-full bg-amber-600 hover:bg-amber-500 py-3 rounded font-bold text-white transition-colors">
                  {lang === 'ar' ? 'إضافة الكتاب' : 'Add Book'}
                </button>
              </form>
            </div>
            
            <div className="overflow-y-auto max-h-[600px] border border-stone-800 rounded p-4">
               {data.books.map(b => (
                 <div key={b.id} className="flex gap-4 mb-4 bg-stone-950 p-3 rounded hover:bg-stone-800 transition-colors">
                    <img src={b.coverUrl} alt="cover" className="w-12 h-16 object-cover rounded" />
                    <div className="flex-1">
                      <h4 className="font-bold text-amber-100">{b.title}</h4>
                      <p className="text-xs text-stone-500">{b.author}</p>
                    </div>
                    <button onClick={() => handleDeleteBook(b.id)} className="text-red-500 hover:text-red-400">
                      <LogOut size={16} />
                    </button>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* Quotes Tab */}
        {activeTab === 'quotes' && (
           <div className="grid lg:grid-cols-2 gap-12">
           <div>
             <h3 className="text-xl text-amber-200 mb-4 font-cinzel">Add New Quote</h3>
             <form onSubmit={handleAddQuote} className="space-y-4">
               <textarea 
                 placeholder={lang === 'ar' ? "نص الاقتباس" : "Quote Text"} 
                 className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none h-32 font-amiri text-lg"
                 value={quoteForm.text} onChange={e => setQuoteForm({...quoteForm, text: e.target.value})}
                 required
               />
               <input 
                 placeholder={lang === 'ar' ? "القائل" : "Author"}
                 className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none"
                 value={quoteForm.author} onChange={e => setQuoteForm({...quoteForm, author: e.target.value})}
               />
               <select 
                  className="w-full bg-stone-950 p-3 rounded border border-stone-800 focus:border-amber-500 outline-none"
                  value={quoteForm.category}
                  onChange={e => setQuoteForm({...quoteForm, category: e.target.value as any})}
               >
                 <option value="quote">Quote (اقتباس)</option>
                 <option value="phrase">Phrase (عبارة)</option>
                 <option value="thought">Thought (خاطرة)</option>
               </select>
               <button type="submit" className="w-full bg-amber-600 hover:bg-amber-500 py-3 rounded font-bold text-white transition-colors">
                 {lang === 'ar' ? 'إضافة' : 'Add'}
               </button>
             </form>
           </div>
           
           <div className="overflow-y-auto max-h-[600px] border border-stone-800 rounded p-4">
              {data.quotes.map(q => (
                <div key={q.id} className="flex gap-4 mb-4 bg-stone-950 p-3 rounded hover:bg-stone-800 transition-colors items-center">
                   <div className="flex-1">
                     <p className="font-amiri text-amber-100 text-lg">"{q.text}"</p>
                     <p className="text-xs text-stone-500">- {q.author}</p>
                   </div>
                   <button onClick={() => handleDeleteQuote(q.id)} className="text-red-500 hover:text-red-400">
                     <LogOut size={16} />
                   </button>
                </div>
              ))}
           </div>
         </div>
        )}

      </div>
    </div>
  );
};


const AppContentWrapper: React.FC = () => {
  const [lang, setLang] = useState<Language>('ar');
  const [data, setData] = useState<AppContent>(getData());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Direction handling
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const refreshData = () => {
    setData(getData());
  };

  return (
    <Router>
      <div className={`min-h-screen text-stone-100 font-sans selection:bg-amber-500/30 ${lang === 'ar' ? 'font-cairo' : ''}`}>
        <LibraryBackground />
        
        <Navigation 
          lang={lang} 
          setLang={setLang} 
          isAuthenticated={isAuthenticated}
          onLogout={() => setIsAuthenticated(false)}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <Routes>
          <Route path="/" element={<Home lang={lang} data={data} searchTerm={searchTerm} />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/admin" /> : <AdminLogin lang={lang} onLogin={(status) => setIsAuthenticated(status)} />} />
          <Route path="/admin" element={isAuthenticated ? <Dashboard lang={lang} data={data} refreshData={refreshData} /> : <Navigate to="/login" />} />
        </Routes>

        <ChatWidget lang={lang} />

        <Footer lang={lang} />
      </div>
    </Router>
  );
};

const App: React.FC = () => {
  return <AppContentWrapper />;
};

export default App;
