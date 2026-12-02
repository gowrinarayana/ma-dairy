'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { Product, ProductSizeOption } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  X,
  Droplets,
  Package,
  Zap,
  Tag,
  AlertCircle,
  Percent,
  Sparkles
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

type UnitMode = 'liters' | 'kg' | 'dozen' | 'pieces';

const UNIT_PRESETS: Record<UnitMode, { label: string; unitLabel: string; baseLabel: string; steps: { size: string; volumeMultiplier: number }[] }> = {
  liters: {
    label: 'Litres / ml (250ml - 3L)',
    unitLabel: 'Per Litre (Choose 250ml to 3L)',
    baseLabel: '1 Litre Price (₹) *',
    steps: [
      { size: '250 ml', volumeMultiplier: 0.25 },
      { size: '500 ml', volumeMultiplier: 0.5 },
      { size: '750 ml', volumeMultiplier: 0.75 },
      { size: '1 Litre', volumeMultiplier: 1.0 },
      { size: '1.25 Litres', volumeMultiplier: 1.25 },
      { size: '1.5 Litres', volumeMultiplier: 1.5 },
      { size: '1.75 Litres', volumeMultiplier: 1.75 },
      { size: '2 Litres', volumeMultiplier: 2.0 },
      { size: '2.5 Litres', volumeMultiplier: 2.5 },
      { size: '3 Litres', volumeMultiplier: 3.0 },
    ],
  },
  kg: {
    label: 'Kg / Grams (250g - 5Kg)',
    unitLabel: 'Per Kg (Choose 250g to 5Kg)',
    baseLabel: '1 Kg Price (₹) *',
    steps: [
      { size: '250 grams', volumeMultiplier: 0.25 },
      { size: '500 grams', volumeMultiplier: 0.5 },
      { size: '1 Kg', volumeMultiplier: 1.0 },
      { size: '2 Kg', volumeMultiplier: 2.0 },
      { size: '5 Kg', volumeMultiplier: 5.0 },
    ],
  },
  dozen: {
    label: 'Dozen (6 pcs - 3 Dozen)',
    unitLabel: 'Per Dozen (12 pcs)',
    baseLabel: '1 Dozen Price (₹) *',
    steps: [
      { size: '6 Pieces (Half Dozen)', volumeMultiplier: 0.5 },
      { size: '1 Dozen (12 pcs)', volumeMultiplier: 1.0 },
      { size: '2 Dozen (24 pcs)', volumeMultiplier: 2.0 },
      { size: '3 Dozen (36 pcs)', volumeMultiplier: 3.0 },
    ],
  },
  pieces: {
    label: 'Pieces / Nos (1 - 10 pcs)',
    unitLabel: 'Per Piece / No',
    baseLabel: '1 Piece / No Price (₹) *',
    steps: [
      { size: '1 Piece', volumeMultiplier: 1 },
      { size: '2 Pieces', volumeMultiplier: 2 },
      { size: '5 Pieces', volumeMultiplier: 5 },
      { size: '10 Pieces', volumeMultiplier: 10 },
    ],
  },
};

const generateSizesByUnit = (mode: UnitMode, basePrice: number): ProductSizeOption[] => {
  const safePrice = Math.max(0, Number(basePrice) || 0);
  return UNIT_PRESETS[mode].steps.map((step) => ({
    size: step.size,
    volumeMultiplier: step.volumeMultiplier,
    price: Math.round(safePrice * step.volumeMultiplier),
  }));
};

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct } = useDairy();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [teluguName, setTeluguName] = useState('');
  const [category, setCategory] = useState<Product['category']>('milk');
  const [unitMode, setUnitMode] = useState<UnitMode>('liters');
  const [price, setPrice] = useState<number>(85);
  const [unit, setUnit] = useState('1 Litre Pouch');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [fatPercent, setFatPercent] = useState<number>(4.8);
  const [snfPercent, setSnfPercent] = useState<number>(8.9);
  const [shelfLife, setShelfLife] = useState('48 hours chilled');
  const [stockCount, setStockCount] = useState<number>(100);
  const [inStock, setInStock] = useState(true);
  const [instantAvailable, setInstantAvailable] = useState(true);
  const [badgesInput, setBadgesInput] = useState('A2 Certified, Farm Fresh');
  
  // Size options for custom sizing
  const [sizesList, setSizesList] = useState<ProductSizeOption[]>(() => generateSizesByUnit('liters', 85));

  const categories = [
    { key: 'all', label: 'All Items' },
    { key: 'milk', label: 'Fresh Milk' },
    { key: 'ghee', label: 'Bilona Ghee' },
    { key: 'paneer', label: 'Paneer' },
    { key: 'curd', label: 'Curd & Buttermilk' },
    { key: 'butter', label: 'Butter' },
    { key: 'sweets', label: 'Farm Sweets' },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.teluguName && p.teluguName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingProductId(null);
    setName('');
    setTeluguName('');
    setCategory('milk');
    setPrice(85);
    setUnit('Per Litre (Choose 250ml to 3L)');
    setImage('https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80');
    setDescription('Pure morning milk straight from certified healthy cows, zero preservatives.');
    setFatPercent(4.8);
    setSnfPercent(8.9);
    setShelfLife('48 hours chilled at 4°C');
    setStockCount(120);
    setInStock(true);
    setInstantAvailable(true);
    setBadgesInput('A2 Certified, Zero Preservatives');
    setUnitMode('liters');
    setSizesList(generateSizesByUnit('liters', 85));
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProductId(p.id);
    setName(p.name);
    setTeluguName(p.teluguName || '');
    setCategory(p.category);
    setPrice(p.price);
    setUnit(p.unit);
    setImage(p.image);
    setDescription(p.description);
    setFatPercent(p.fatPercent);
    setSnfPercent(p.snfPercent);
    setShelfLife(p.shelfLife);
    setStockCount(p.stockCount);
    setInStock(p.inStock);
    setInstantAvailable(p.instantAvailable);
    setBadgesInput(p.badges?.join(', ') || '');
    setSizesList(
      p.sizeOptions && p.sizeOptions.length > 0
        ? p.sizeOptions
        : [{ size: p.unit, volumeMultiplier: 1.0, price: p.price }]
    );
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const badges = badgesInput
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);

    const productPayload = {
      name,
      teluguName: teluguName.trim() || undefined,
      category,
      price: Number(price),
      unit,
      image: image.trim() || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80',
      description,
      fatPercent: Number(fatPercent),
      snfPercent: Number(snfPercent),
      shelfLife,
      stockCount: Number(stockCount),
      inStock,
      instantAvailable,
      badges,
      sizeOptions: sizesList.length > 0 ? sizesList : undefined
    };

    if (editingProductId) {
      updateProduct(editingProductId, productPayload);
    } else {
      addProduct(productPayload);
      triggerConfetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, prodName: string) => {
    if (confirm(`Are you sure you want to delete "${prodName}" from catalog?`)) {
      deleteProduct(id);
    }
  };

  const handleAddSizeOption = () => {
    setSizesList([...sizesList, { size: 'Custom Size', volumeMultiplier: 1.0, price: Number(price) }]);
  };

  const handleUpdateSizeOption = (index: number, field: keyof ProductSizeOption, value: string | number) => {
    const updated = [...sizesList];
    updated[index] = { ...updated[index], [field]: value };
    setSizesList(updated);
  };

  const handleRemoveSizeOption = (index: number) => {
    setSizesList(sizesList.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            Catalog & Inventory Master
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">
            Admin Product Management
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Add new dairy items, update live pricing, sizes (250ml to 3L), FAT/SNF %, and stock levels
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-md transition active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by product name, Telugu name, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition ${
                categoryFilter === cat.key
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-3xl border border-gray-200 p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition"
          >
            <div>
              {/* Image & Basic Meta */}
              <div className="flex items-start gap-4 mb-3.5">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-gray-100 shrink-0 bg-gray-50"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                      {p.category}
                    </span>
                    {p.instantAvailable && (
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                        <Zap className="w-3 h-3 text-amber-600 fill-amber-600" /> Instant
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                        p.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {p.inStock ? `${p.stockCount} in stock` : 'Out of Stock'}
                    </span>
                  </div>

                  <h3 className="font-black text-gray-950 text-base leading-snug truncate">
                    {p.name}
                  </h3>
                  {p.teluguName && (
                    <p className="text-xs text-emerald-800 font-bold">{p.teluguName}</p>
                  )}
                  <p className="text-sm font-black text-emerald-700 mt-1">
                    {formatCurrency(p.price)} <span className="text-xs text-gray-400 font-normal">/ {p.unit}</span>
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-500 line-clamp-2 mb-3">{p.description}</p>

              {/* Quality Metrics */}
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-gray-50 rounded-2xl text-[11px] mb-3 border border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">FAT Content</span>
                  <strong className="text-gray-800 font-bold">{p.fatPercent}% FAT</strong>
                </div>
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">SNF Content</span>
                  <strong className="text-gray-800 font-bold">{p.snfPercent}% SNF</strong>
                </div>
              </div>

              {/* Available Sizes List */}
              {p.sizeOptions && p.sizeOptions.length > 0 && (
                <div className="mb-4">
                  <span className="text-[10px] font-black uppercase text-gray-400 block mb-1.5">
                    Available Sizes ({p.sizeOptions.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.sizeOptions.map((sz, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-100 px-2 py-0.5 rounded-lg"
                      >
                        {sz.size} - {formatCurrency(sz.price)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => updateProduct(p.id, { inStock: !p.inStock })}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition ${
                    p.inStock
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {p.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(p)}
                  className="p-2 text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition"
                  title="Edit Product"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id, p.name)}
                  className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                  title="Delete Product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="bg-white p-12 text-center rounded-3xl border border-gray-200">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <h4 className="font-black text-gray-700">No Products Found</h4>
          <p className="text-xs text-gray-400 mt-1">Try searching another term or add a new product above.</p>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto border border-gray-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-950">
                    {editingProductId ? 'Edit Product' : 'Add New Dairy Product'}
                  </h3>
                  <p className="text-xs text-gray-500">Configure catalog information and multi-pack options</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Product Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Desi Gir Cow A2 Milk"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Telugu Name (Optional)</label>
                  <input
                    type="text"
                    value={teluguName}
                    onChange={(e) => setTeluguName(e.target.value)}
                    placeholder="e.g. నాటు ఆవు పాలు"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value as Product['category'];
                      setCategory(nextCat);
                      if (nextCat === 'milk') {
                        setUnitMode('liters');
                        setSizesList(generateSizesByUnit('liters', price));
                        setUnit(UNIT_PRESETS.liters.unitLabel);
                      } else if (nextCat === 'eggs') {
                        setUnitMode('dozen');
                        setSizesList(generateSizesByUnit('dozen', price));
                        setUnit(UNIT_PRESETS.dozen.unitLabel);
                      } else if (nextCat === 'paneer' || nextCat === 'ghee' || nextCat === 'curd' || nextCat === 'butter' || nextCat === 'sweets') {
                        setUnitMode('kg');
                        setSizesList(generateSizesByUnit('kg', price));
                        setUnit(UNIT_PRESETS.kg.unitLabel);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="milk">Fresh Milk</option>
                    <option value="ghee">Bilona Ghee</option>
                    <option value="paneer">Paneer</option>
                    <option value="curd">Curd & Buttermilk</option>
                    <option value="butter">Butter</option>
                    <option value="sweets">Farm Sweets</option>
                    <option value="eggs">Desi Eggs</option>
                    <option value="other">Other Farm Produce</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Unit Pricing Mode *</label>
                  <select
                    value={unitMode}
                    onChange={(e) => {
                      const nextMode = e.target.value as UnitMode;
                      setUnitMode(nextMode);
                      setUnit(UNIT_PRESETS[nextMode].unitLabel);
                      setSizesList(generateSizesByUnit(nextMode, price));
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-emerald-50/40 font-bold text-emerald-950"
                  >
                    {(Object.keys(UNIT_PRESETS) as UnitMode[]).map((k) => (
                      <option key={k} value={k}>
                        {UNIT_PRESETS[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    {UNIT_PRESETS[unitMode].baseLabel}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => {
                      const nextPrice = Number(e.target.value);
                      setPrice(nextPrice);
                      setSizesList(generateSizesByUnit(unitMode, nextPrice));
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <span className="text-[10px] font-bold text-emerald-700 block mt-1">
                    ⚡ Auto-calculates all {unitMode} variants below
                  </span>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Unit Label *</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. 1 Litre or 500g"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">FAT %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={fatPercent}
                    onChange={(e) => setFatPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">SNF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={snfPercent}
                    onChange={(e) => setSnfPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={stockCount}
                    onChange={(e) => setStockCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Shelf Life</label>
                  <input
                    type="text"
                    value={shelfLife}
                    onChange={(e) => setShelfLife(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 py-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Mark as In Stock</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={instantAvailable}
                    onChange={(e) => setInstantAvailable(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span>Allow 35-min Instant Delivery</span>
                </label>
              </div>

              {/* Badges */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Badges (comma separated)</label>
                <input
                  type="text"
                  value={badgesInput}
                  onChange={(e) => setBadgesInput(e.target.value)}
                  placeholder="e.g. Best Seller, A2 Gir Cow, Zero Chemicals"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Multi-Size Options Configurator */}
              <div className="border border-emerald-100 bg-emerald-50/50 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">
                      Volume & Size Packaging Variants
                    </h4>
                    <p className="text-[11px] text-emerald-800">
                      Allows customers to pick 250ml, 500ml, 1L, 2L with custom pricing
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSizeOption}
                    className="text-xs font-black bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl flex items-center gap-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Size Variant</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {sizesList.map((sz, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-gray-200 text-xs">
                      <input
                        type="text"
                        placeholder="Size label (e.g. 500 ml)"
                        value={sz.size}
                        onChange={(e) => handleUpdateSizeOption(idx, 'size', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400 text-xs">₹</span>
                        <input
                          type="number"
                          placeholder="Price"
                          value={sz.price}
                          onChange={(e) => handleUpdateSizeOption(idx, 'price', Number(e.target.value))}
                          className="w-20 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSizeOption(idx)}
                        className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-emerald-700 hover:bg-emerald-800 text-white shadow-md transition"
                >
                  {editingProductId ? 'Save Product Changes' : 'Publish Product to Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
