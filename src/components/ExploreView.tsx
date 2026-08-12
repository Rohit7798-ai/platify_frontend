import React, { useState } from 'react';
import ToolsView from './ToolsView';
import ARView from './ARView';
import ConsultView from './ConsultView';
import { PlantItem } from '../types';
import { useRecentScans } from '../hooks/usePlantify';
import { useTheme } from '../context/ThemeContext';

interface ExploreViewProps {
   onPlantClick?: (plant: PlantItem) => void;
}

const FALLBACK_PLANT_IMG = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop&q=80';

const staticDatabase = [
   {
      id: 'db1',
      name: 'Aloe Vera',
      scientificName: 'Aloe barbadensis miller',
      type: 'Succulent',
      category: 'Succulent',
      tags: ['Succulent', 'Air Pure', 'Easy Care'],
      img: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=600&auto=format&fit=crop&q=80',
      description: 'A succulent plant species of the genus Aloe. It is widely grown as an ornamental and medicinal plant.',
      care: { water: 'Every 3 weeks', light: 'Bright direct light', soil: 'Cactus & succulent mix', fertilizer: 'Diluted low-nitrogen fertilizer in spring' },
   },
   {
      id: 'db2',
      name: 'Peace Lily',
      scientificName: 'Spathiphyllum',
      type: 'Indoor',
      category: 'Indoor',
      tags: ['Indoor', 'Air Pure', 'Flowers'],
      img: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=600&auto=format&fit=crop&q=80',
      description: 'Famous for its elegant white spathes and air-purifying foliage. Thrives in indoor shaded conditions.',
      care: { water: 'Weekly, keep moist', light: 'Medium indirect light', soil: 'Rich peat-based potting soil', fertilizer: 'Balanced liquid fertilizer bi-weekly' },
   },
   {
      id: 'db3',
      name: 'Spider Plant',
      scientificName: 'Chlorophytum comosum',
      type: 'Pet Safe',
      category: 'Pet Safe',
      tags: ['Pet Safe', 'Air Pure', 'Indoor'],
      img: 'https://images.unsplash.com/photo-1572688484438-313a6e50c333?w=600&auto=format&fit=crop&q=80',
      description: 'Adaptable houseplant with arching leaves producing baby plantlets. Non-toxic to cats and dogs.',
      care: { water: 'Every 1-2 weeks', light: 'Bright indirect light', soil: 'Well-draining potting mix', fertilizer: 'Monthly during spring/summer' },
   },
   {
      id: 'db4',
      name: 'Rubber Plant',
      scientificName: 'Ficus elastica',
      type: 'Indoor',
      category: 'Indoor',
      tags: ['Indoor', 'Air Pure', 'Easy Care'],
      img: 'https://images.unsplash.com/photo-1600411833196-7c1f6b1a8b90?w=600&auto=format&fit=crop&q=80',
      description: 'Features broad, glossy, dark green leaves that add bold structure to any room.',
      care: { water: 'When top soil dries out', light: 'Bright indirect light', soil: 'Aerated well-draining mix', fertilizer: 'Monthly during growing season' },
   },
   {
      id: 'db5',
      name: 'Monstera Deliciosa',
      scientificName: 'Monstera deliciosa',
      type: 'Indoor',
      category: 'Indoor',
      tags: ['Indoor', 'Air Pure', 'Tropical'],
      img: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop&q=80',
      description: 'Iconic tropical vine featuring dramatic split leaves and aerial roots.',
      care: { water: 'Every 1-2 weeks', light: 'Bright to medium indirect light', soil: 'Peat-based aerated mix', fertilizer: 'Monthly spring through summer' },
   },
   {
      id: 'db6',
      name: 'Fiddle Leaf Fig',
      scientificName: 'Ficus lyrata',
      type: 'Indoor',
      category: 'Indoor',
      tags: ['Indoor', 'Statement Plant'],
      img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600&auto=format&fit=crop&q=80',
      description: 'Popular indoor tree with broad, violin-shaped glossy green leaves.',
      care: { water: 'When top 2 inches dry', light: 'Bright indirect sunlight', soil: 'Well-draining indoor potting soil', fertilizer: 'Bi-weekly in growing season' },
   },
   {
      id: 'db7',
      name: 'Snake Plant',
      scientificName: 'Sansevieria trifasciata',
      type: 'Air Pure',
      category: 'Air Pure',
      tags: ['Air Pure', 'Easy Care', 'Indoor'],
      img: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?w=600&auto=format&fit=crop&q=80',
      description: 'Extremely resilient architectural plant that purifies air and survives in low light.',
      care: { water: 'Every 2-4 weeks', light: 'Low to bright indirect light', soil: 'Sandy well-draining soil', fertilizer: 'Once in spring and summer' },
   },
   {
      id: 'db8',
      name: 'Boston Fern',
      scientificName: 'Nephrolepis exaltata',
      type: 'Outdoor',
      category: 'Outdoor',
      tags: ['Outdoor', 'Pet Safe', 'Shade Friendly'],
      img: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=600&auto=format&fit=crop&q=80',
      description: 'Lush, feathery green fronds perfect for hanging baskets and shaded patios.',
      care: { water: 'Keep consistently moist', light: 'Filtered shade / indirect light', soil: 'Rich porous soil', fertilizer: 'Monthly at half-strength' },
   },
   {
      id: 'db9',
      name: 'Jade Plant',
      scientificName: 'Crassula ovata',
      type: 'Succulent',
      category: 'Succulent',
      tags: ['Succulent', 'Easy Care', 'Symbolic'],
      img: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=600&auto=format&fit=crop&q=80',
      description: 'Classic succulent tree with thick fleshy leaves symbolizing good fortune.',
      care: { water: 'When soil completely dries', light: 'Full sun to partial shade', soil: 'Well-draining succulent soil', fertilizer: 'Quarter-strength during summer' },
   },
   {
      id: 'db10',
      name: 'Golden Pothos',
      scientificName: 'Epipremnum aureum',
      type: 'Pet Safe',
      category: 'Pet Safe',
      tags: ['Pet Safe', 'Easy Care', 'Trailing'],
      img: 'https://images.unsplash.com/photo-1598880940371-c756e015fea1?w=600&auto=format&fit=crop&q=80',
      description: 'Fast-growing vine with variegated heart-shaped leaves, perfect for hanging shelves.',
      care: { water: 'Every 1-2 weeks', light: 'Low to bright indirect light', soil: 'Standard potting soil', fertilizer: 'Monthly in spring/summer' },
   },
   {
      id: 'db11',
      name: 'Pink Orchid',
      scientificName: 'Phalaenopsis',
      type: 'Flowers',
      category: 'Flowers',
      tags: ['Flowers', 'Indoor', 'Elegant'],
      img: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=600&auto=format&fit=crop&q=80',
      description: 'Stunning moth orchid displaying long-lasting vivid pink blooms.',
      care: { water: 'Weekly bark soak', light: 'Bright indirect east window', soil: 'Orchid bark mix', fertilizer: 'Weakly every 2 weeks' },
   },
   {
      id: 'db12',
      name: 'English Ivy',
      scientificName: 'Hedera helix',
      type: 'Outdoor',
      category: 'Outdoor',
      tags: ['Outdoor', 'Air Pure', 'Climbing'],
      img: 'https://images.unsplash.com/photo-1588612711690-30d89e5e7ec4?w=600&auto=format&fit=crop&q=80',
      description: 'Evergreen climbing vine with classic lobed leaves, ideal for trellises or ground cover.',
      care: { water: 'Keep evenly moist', light: 'Partial to full shade', soil: 'Fertile well-draining soil', fertilizer: 'Monthly during active growth' },
   },
];

const ExploreView: React.FC<ExploreViewProps> = ({ onPlantClick }) => {
   const { isDarkMode, toggleDarkMode } = useTheme();
   const [view, setView] = useState<'main' | 'tools' | 'ar' | 'consult'>('main');
   const [searchTerm, setSearchTerm] = useState('');
   const [selectedCategory, setSelectedCategory] = useState<string>('All');
   
   const { data: recentScansData } = useRecentScans();

   const scanHistory: any[] = (recentScansData as any) || [];

   const categories = [
      { name: 'All', icon: 'border_all', color: 'bg-emerald-100 text-emerald-700' },
      { name: 'Indoor', icon: 'potted_plant', color: 'bg-green-100 text-green-700' },
      { name: 'Outdoor', icon: 'park', color: 'bg-blue-100 text-blue-700' },
      { name: 'Pet Safe', icon: 'pets', color: 'bg-orange-100 text-orange-700' },
      { name: 'Air Pure', icon: 'air', color: 'bg-purple-100 text-purple-700' },
      { name: 'Succulent', icon: 'spa', color: 'bg-teal-100 text-teal-700' },
      { name: 'Flowers', icon: 'local_florist', color: 'bg-pink-100 text-pink-700' },
   ];

   const historyDisplayItems = scanHistory.map(p => {
      const imgUrl = p.image || p.imageUrl || p.image_url || FALLBACK_PLANT_IMG;
      return {
         id: p.id || 'scan-' + Math.random(),
         name: p.name || p.commonName || 'Scanned Plant',
         scientificName: p.scientific_name || p.scientificName || 'Botanical Species',
         type: 'Scanned',
         category: 'Recent Scan',
         tags: ['Recent Scan', 'My Scan', 'Indoor'],
         img: imgUrl,
         isHistory: true,
         original: {
            id: p.id || 'scan-' + Math.random(),
            name: p.name || 'Scanned Plant',
            scientificName: p.scientific_name || p.scientificName || 'Botanical Species',
            date: p.scannedAt || 'Recently',
            image: imgUrl,
            tags: ['My Scan', 'AI Diagnosis'],
            data: {
               commonName: p.name || 'Scanned Plant',
               scientificName: p.scientific_name || 'Botanical Species',
               description: 'Analyzed with Plantify AI botanical vision.',
               careInstructions: { light: 'Bright indirect light', water: 'Regular watering', soil: 'Well-draining mix', fertilizer: 'Monthly' },
               funFact: 'Plants help boost oxygen levels and reduce strain.',
               isToxic: false,
               matchScore: 95,
               similarPlants: [],
            }
         } as PlantItem
      };
   });

   const combinedDatabase = [...historyDisplayItems, ...staticDatabase];

   const filteredPlants = combinedDatabase.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (p.scientificName && p.scientificName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                            p.type.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || 
                              p.type === selectedCategory || 
                              p.category === selectedCategory ||
                              (p.tags && p.tags.includes(selectedCategory));

      return matchesSearch && matchesCategory;
   });

   const handleSelectPlant = (plant: any) => {
      if (!onPlantClick) return;

      if (plant.isHistory && plant.original) {
         onPlantClick(plant.original);
      } else {
         const fullItem: PlantItem = {
            id: plant.id,
            name: plant.name,
            scientificName: plant.scientificName || plant.name,
            date: 'Catalog Item',
            image: plant.img,
            tags: plant.tags || [plant.type],
            data: {
               commonName: plant.name,
               scientificName: plant.scientificName || plant.name,
               description: plant.description || `${plant.name} care guide and species overview.`,
               careInstructions: {
                  light: plant.care?.light || 'Bright indirect sunlight',
                  water: plant.care?.water || 'Water when top soil feels dry',
                  soil: plant.care?.soil || 'Well-draining potting soil mix',
                  fertilizer: plant.care?.fertilizer || 'Balanced fertilizer during spring & summer',
               },
               funFact: `${plant.name} is one of the most popular ${plant.type.toLowerCase()} species worldwide!`,
               isToxic: plant.category === 'Pet Safe' ? false : true,
               toxicityDetails: plant.category === 'Pet Safe' ? 'Non-toxic to common household pets' : 'May cause mild stomach upset if ingested by pets',
               matchScore: 98,
               similarPlants: [],
            }
         };
         onPlantClick(fullItem);
      }
   };

   if (view === 'tools') return <div className="min-h-screen relative pb-20"><button onClick={() => setView('main')} className="absolute top-4 left-4 z-20 p-2 rounded-full bg-white/20 backdrop-blur-md shadow-md"><span className="material-symbols-outlined">arrow_back</span></button><ToolsView /></div>;
   if (view === 'ar') return <ARView onBack={() => setView('main')} />;
   if (view === 'consult') return <ConsultView onBack={() => setView('main')} />;

   return (
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark pb-28">
         {/* Header */}
         <div className="sticky top-0 z-10 flex flex-col bg-background-light/95 dark:bg-background-dark/95 px-4 pt-4 pb-2 backdrop-blur-md border-b border-black/5 dark:border-white/5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
               <h2 className="text-xl font-semibold font-display text-text-primary dark:text-white">Explore</h2>
               <button 
                  onClick={toggleDarkMode}
                  title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className="size-9 rounded-full bg-white dark:bg-white/10 shadow-subtle dark:shadow-subtle-dark flex items-center justify-center text-forest dark:text-amber-300 hover:scale-105 active:scale-95 transition-all"
               >
                  <span className="material-symbols-outlined text-xl">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
               </button>
            </div>

            {/* Search Bar */}
            <div className="relative w-full">
               <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
               <input
                  type="text"
                  placeholder="Search plants, scientific names, categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 outline-none focus:border-forest text-sm shadow-sm"
               />
               {searchTerm && (
                  <button 
                     onClick={() => setSearchTerm('')} 
                     className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                     <span className="material-symbols-outlined text-sm">close</span>
                  </button>
               )}
            </div>
         </div>

         <main className="flex-grow px-4 pt-4 flex flex-col gap-6 animate-fade-in">

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-3">
               <div onClick={() => setView('ar')} className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg cursor-pointer active:scale-95 transition-transform relative overflow-hidden">
                  <span className="material-symbols-outlined text-3xl mb-1">view_in_ar</span>
                  <h3 className="font-bold">AR Place</h3>
                  <p className="text-xs opacity-80">Visualize in space</p>
                  <div className="absolute -right-4 -bottom-4 size-20 bg-white/10 rounded-full blur-xl"></div>
               </div>
               <div onClick={() => setView('consult')} className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-4 text-white shadow-lg cursor-pointer active:scale-95 transition-transform relative overflow-hidden">
                  <span className="material-symbols-outlined text-3xl mb-1">support_agent</span>
                  <h3 className="font-bold">Expert Help</h3>
                  <p className="text-xs opacity-80">Ask a botanist</p>
                  <div className="absolute -right-4 -bottom-4 size-20 bg-white/10 rounded-full blur-xl"></div>
               </div>
               <div onClick={() => setView('tools')} className="col-span-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl p-4 flex items-center justify-between shadow-subtle cursor-pointer active:scale-95 transition-transform">
                  <div className="flex items-center gap-3">
                     <div className="size-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                        <span className="material-symbols-outlined">home_repair_service</span>
                     </div>
                     <div>
                        <h3 className="font-bold text-text-primary dark:text-white">Care Tools</h3>
                        <p className="text-xs text-text-secondary dark:text-gray-400">Water Calculator, Light Meter</p>
                     </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-400">chevron_right</span>
               </div>
            </div>

            {/* Categories */}
            <div>
               <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-text-primary dark:text-white">Browse by Category</h3>
                  {selectedCategory !== 'All' && (
                     <button 
                        onClick={() => setSelectedCategory('All')} 
                        className="text-xs font-semibold text-forest dark:text-sage hover:underline"
                     >
                        Reset Filter
                     </button>
                  )}
               </div>
               <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                  {categories.map((cat) => {
                     const isSelected = selectedCategory === cat.name;
                     return (
                        <button
                           key={cat.name}
                           onClick={() => setSelectedCategory(cat.name)}
                           className={`rounded-2xl px-4 py-2.5 flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
                              isSelected
                                ? 'bg-forest text-white shadow-md scale-105 dark:bg-emerald-600'
                                : 'bg-white dark:bg-zinc-800 text-text-primary dark:text-gray-300 border border-gray-100 dark:border-zinc-700 hover:bg-gray-50'
                           }`}
                        >
                           <span className={`material-symbols-outlined text-lg ${isSelected ? 'text-white' : ''}`}>
                              {cat.icon}
                           </span>
                           <span className="text-xs font-semibold whitespace-nowrap">{cat.name}</span>
                        </button>
                     );
                  })}
               </div>
            </div>

            {/* Plant Database Grid */}
            <div>
               <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-text-primary dark:text-white">
                     {selectedCategory === 'All' ? 'Botanical Library' : `${selectedCategory} Plants`}
                  </h3>
                  <span className="text-xs text-gray-400 font-medium">{filteredPlants.length} species</span>
               </div>

               {filteredPlants.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                     {filteredPlants.map((plant: any) => (
                        <div
                           key={plant.id}
                           onClick={() => handleSelectPlant(plant)}
                           className="group relative bg-white dark:bg-zinc-800 rounded-2xl overflow-hidden shadow-subtle dark:shadow-subtle-dark border border-gray-100 dark:border-zinc-700 cursor-pointer hover:shadow-xl transition-all duration-300 active:scale-[0.98]"
                        >
                           <div className="aspect-square bg-gray-100 dark:bg-zinc-900 overflow-hidden relative">
                              <img 
                                 src={plant.img || FALLBACK_PLANT_IMG} 
                                 alt={plant.name}
                                 referrerPolicy="no-referrer"
                                 onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = FALLBACK_PLANT_IMG;
                                 }}
                                 className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                 loading="lazy" 
                              />

                              {/* History Badge */}
                              {plant.isHistory ? (
                                 <div className="absolute top-2 left-2 z-10 bg-forest/90 backdrop-blur-md text-[10px] font-bold text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                                    <span className="material-symbols-outlined !text-[12px]">camera</span>
                                    MY SCAN
                                 </div>
                              ) : (
                                 <div className="absolute top-2 right-2 z-10 bg-black/40 backdrop-blur-md text-[10px] font-medium text-white px-2 py-0.5 rounded-full">
                                    {plant.type}
                                 </div>
                              )}
                           </div>

                           <div className="p-3">
                              <h4 className="font-bold text-sm text-text-primary dark:text-white truncate">{plant.name}</h4>
                              <p className="text-[10px] italic font-medium text-text-secondary dark:text-gray-400 truncate">
                                 {plant.scientificName || plant.type}
                              </p>
                           </div>

                           <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="material-symbols-outlined text-forest dark:text-emerald-400 text-lg">arrow_forward</span>
                           </div>
                        </div>
                     ))}
                  </div>
               ) : (
                  <div className="p-8 text-center bg-white dark:bg-zinc-800 rounded-2xl border border-gray-100 dark:border-zinc-700">
                     <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">potted_plant</span>
                     <p className="font-semibold text-sm text-text-primary dark:text-white">No plants found</p>
                     <p className="text-xs text-gray-400 mt-1">Try resetting your search or selecting another category</p>
                     <button 
                        onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
                        className="mt-3 px-4 py-2 bg-forest text-white rounded-xl text-xs font-semibold hover:bg-forest-dark transition-colors"
                     >
                        Clear Filters
                     </button>
                  </div>
               )}
            </div>

         </main>
      </div>
   );
};

export default ExploreView;

