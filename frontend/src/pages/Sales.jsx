import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Receipt, 
  CreditCard, 
  Wallet, 
  Banknote,
  Package,
  X,
  CheckCircle2,
  Printer
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { format } from 'date-fns';

const Sales = () => {
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [loading, setLoading] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);

  const fetchMedicines = async (keyword = '') => {
    try {
      const { data } = await api.get(`/medicines?keyword=${keyword}`);
      setMedicines(data.filter(m => m.quantity > 0)); // Only show items in stock
    } catch (error) {
      toast.error('Failed to search medicines');
    }
  };

  useEffect(() => {
    if (searchTerm.length > 1) {
      const delayDebounceFn = setTimeout(() => {
        fetchMedicines(searchTerm);
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setMedicines([]);
    }
  }, [searchTerm]);

  const addToCart = (medicine) => {
    const existing = cart.find(item => item._id === medicine._id);
    if (existing) {
      if (existing.cartQuantity >= medicine.quantity) {
        toast.error('Not enough stock available');
        return;
      }
      setCart(cart.map(item => 
        item._id === medicine._id 
          ? { ...item, cartQuantity: item.cartQuantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...medicine, cartQuantity: 1 }]);
    }
    setSearchTerm('');
    setMedicines([]);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const updateQuantity = (id, delta) => {
    setCart(cart.map(item => {
      if (item._id === id) {
        const newQty = item.cartQuantity + delta;
        if (newQty > item.quantity) {
          toast.error('Exceeds available stock');
          return item;
        }
        if (newQty < 1) return item;
        return { ...item, cartQuantity: newQty };
      }
      return item;
    }));
  };

  const calculateTotals = () => {
    const subTotal = cart.reduce((acc, item) => acc + (item.price * item.cartQuantity), 0);
    const totalDiscount = cart.reduce((acc, item) => acc + (item.price * item.cartQuantity * item.discount / 100), 0);
    const totalTax = cart.reduce((acc, item) => {
      const discounted = (item.price * item.cartQuantity) - (item.price * item.cartQuantity * item.discount / 100);
      return acc + (discounted * item.gst / 100);
    }, 0);
    const grandTotal = subTotal - totalDiscount + totalTax;

    return { subTotal, totalDiscount, totalTax, grandTotal };
  };

  const { subTotal, totalDiscount, totalTax, grandTotal } = calculateTotals();

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      setLoading(true);
      const saleData = {
        items: cart.map(item => ({
          medicine: item._id,
          quantity: item.cartQuantity,
          price: item.price,
          discount: item.discount,
          gst: item.gst,
          total: (item.price * item.cartQuantity * (1 - item.discount / 100)) * (1 + item.gst / 100)
        })),
        subTotal,
        totalDiscount,
        totalTax,
        grandTotal,
        paymentMethod
      };

      const { data } = await api.post('/sales', saleData);
      setLastSale(data);
      setShowReceipt(true);
      setCart([]);
      toast.success('Sale completed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Sale failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-in fade-in duration-500">
      {/* Left: Product Search & Selection */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="bg-white dark:bg-dark-surface p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={22} />
            <input 
              type="text" 
              placeholder="Search medicine name or batch..."
              className="input-field pl-12 h-14 text-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={() => {setSearchTerm(''); setMedicines([]);}}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            )}
          </div>
          
          {/* Search Results Dropdown */}
          {medicines.length > 0 && (
            <div className="absolute left-4 right-4 mt-2 bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-border rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto">
              {medicines.map((m) => (
                <button 
                  key={m._id}
                  onClick={() => addToCart(m)}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-dark-bg border-b last:border-0 border-gray-100 dark:border-dark-border transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 font-bold">
                      {m.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{m.name}</p>
                      <p className="text-xs text-gray-500">Batch: {m.batchNumber} • Exp: {format(new Date(m.expiryDate), 'MM/yy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-600">₹{m.price.toFixed(2)}</p>
                    <p className="text-[10px] text-emerald-600">Stock: {m.quantity}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Access / Recent (Empty for now) */}
        <div className="flex-1 bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border p-6 flex flex-col items-center justify-center text-gray-400">
          <Package size={64} className="mb-4 opacity-20" />
          <p className="text-lg">Select items to begin checkout</p>
          <p className="text-sm">Use the search bar above to find medicines</p>
        </div>
      </div>

      {/* Right: Cart & Checkout */}
      <div className="w-full lg:w-[400px] bg-white dark:bg-dark-surface rounded-2xl shadow-xl border border-gray-100 dark:border-dark-border flex flex-col overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="text-primary-600" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Current Order</h2>
          </div>
          <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-full text-xs font-bold">
            {cart.length} Items
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
              <ShoppingCart size={48} className="mb-2 opacity-20" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item._id} className="p-4 bg-gray-50 dark:bg-dark-bg rounded-xl border border-gray-100 dark:border-dark-border group">
                <div className="flex justify-between mb-2">
                  <p className="font-bold text-gray-900 dark:text-white truncate pr-2">{item.name}</p>
                  <button 
                    onClick={() => removeFromCart(item._id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center bg-white dark:bg-dark-surface rounded-lg border border-gray-200 dark:border-dark-border p-1">
                    <button 
                      onClick={() => updateQuantity(item._id, -1)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-dark-bg rounded text-gray-500"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-10 text-center font-bold text-sm">{item.cartQuantity}</span>
                    <button 
                      onClick={() => updateQuantity(item._id, 1)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-dark-bg rounded text-gray-500"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">₹{(item.price * item.cartQuantity).toFixed(2)}</p>
                    <p className="text-[10px] text-gray-500 italic">@ ₹{item.price.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-gray-50 dark:bg-dark-bg border-t border-gray-100 dark:border-dark-border space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>₹{subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Discount</span>
              <span className="text-red-500">-₹{totalDiscount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Tax (GST)</span>
              <span>₹{totalTax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-black text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-dark-border">
              <span>Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 py-2">
            {[
              { id: 'Cash', icon: Banknote },
              { id: 'Card', icon: CreditCard },
              { id: 'UPI', icon: Wallet }
            ].map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border-2 transition-all ${
                  paymentMethod === method.id 
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-600' 
                    : 'border-gray-200 dark:border-dark-border text-gray-400 hover:border-gray-300'
                }`}
              >
                <method.icon size={20} />
                <span className="text-[10px] font-bold uppercase">{method.id}</span>
              </button>
            ))}
          </div>

          <button 
            disabled={cart.length === 0 || loading}
            onClick={handleCheckout}
            className="w-full btn-primary h-14 text-lg font-black shadow-xl shadow-primary-500/30 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>Complete Order <ChevronRight size={20} /></>
            )}
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastSale && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-dark-surface w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 text-center bg-primary-600 text-white relative">
              <div className="mx-auto w-20 h-20 bg-white rounded-full flex items-center justify-center text-primary-600 mb-4 shadow-lg">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-2xl font-black">Sale Completed!</h2>
              <p className="text-primary-100 opacity-80">Invoice #{lastSale.invoiceNumber || 'INV-12345'}</p>
              
              <button 
                onClick={() => setShowReceipt(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-4">
                {lastSale.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      <span className="font-bold text-gray-900 dark:text-white">{item.quantity}x</span> {item.medicine?.name || 'Medicine'}
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">₹{item.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              
              <div className="pt-6 border-t border-dashed border-gray-200 dark:border-dark-border space-y-2">
                <div className="flex justify-between text-gray-500">
                  <span>Payment Method</span>
                  <span className="font-bold text-gray-900 dark:text-white">{lastSale.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-xl font-black text-gray-900 dark:text-white pt-2">
                  <span>Paid Total</span>
                  <span className="text-primary-600">₹{lastSale.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => window.print()}
                  className="flex-1 px-6 py-3 border border-gray-200 dark:border-dark-border rounded-xl text-gray-600 dark:text-gray-400 font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                >
                  <Printer size={18} /> Print
                </button>
                <button 
                  onClick={() => setShowReceipt(false)}
                  className="flex-1 btn-primary font-bold"
                >
                  New Order
                </button>
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-dark-bg text-center text-[10px] text-gray-400 uppercase tracking-widest">
              Thank you for choosing PharmaCare
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
