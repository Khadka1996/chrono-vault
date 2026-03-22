// src/app/admin/products/page.js
/**
 * PRODUCT MANAGEMENT PAGE
 * List all products with actions
 * - Search & filter
 * - Create/Edit product modal
 * - Delete confirmation
 * No business logic - uses AdminContext for modals
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import ProductModal from '../components/ProductModal';
import AuctionModal from '../components/AuctionModal';
import { useState, useEffect, useCallback } from 'react';
import {
  Package,
  Search,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Archive,
  Zap,
  Check,
  X,
} from 'lucide-react';

export default function ProductsPage() {
  // Protected route - redirects to login if not authenticated/admin
  const { loading: authLoading, user } = useAdminRoute('admin');
  
  const { openModal, addNotification } = useAdmin();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showAuctionModal, setShowAuctionModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [editingQuantity, setEditingQuantity] = useState(null); // null or product._id
  const [quantityValue, setQuantityValue] = useState('');

  

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  // Helper function to check if string is valid MongoDB ObjectId
  const isValidMongoId = (str) => {
    return /^[0-9a-f]{24}$/i.test(str);
  };

  const fetchTags = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setTags(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  useEffect(() => {
    if (!searchTerm) {
      setFilteredProducts(products);
    } else {
      const term = searchTerm.trim().toLowerCase();
      
      // Check if searching by product ID
      if (isValidMongoId(term)) {
        // ID search - backend already filtered, just show what we got
        setFilteredProducts(products);
      } else {
        // Name/Category search - client-side filtering for speed
        setFilteredProducts(
          products.filter(
            (p) =>
              p.title?.toLowerCase().includes(term) ||
              p.category?.name?.toLowerCase().includes(term) ||
              p._id?.toLowerCase().includes(term)
          )
        );
      }
    }
  }, [searchTerm, products]);

  const fetchProducts = useCallback(async (pageArg) => {
    try {
      setLoading(true);
      const usePage = pageArg || page;
      
      const params = new URLSearchParams();
      params.set('page', String(usePage));
      params.set('limit', String(limit));
      params.set('excludeAuction', 'true');
      params.set('sortBy', sortBy);

      // Check if searchTerm is a valid MongoDB ID
      const trimmedSearch = searchTerm.trim();
      const isIdSearch = trimmedSearch && isValidMongoId(trimmedSearch);
      
      if (isIdSearch) {
        // Search by product ID - bypass category filter
        params.set('id', trimmedSearch);
      } else {
        // Regular search - apply category filter
        if (selectedCategory && selectedCategory !== 'all') {
          params.set('category', selectedCategory);
        }
      }
      
      const url = `${process.env.NEXT_PUBLIC_API_URL}/admin/products?${params.toString()}`;
      console.log('Fetching from URL:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Response error:', errorData);
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

      const data = await response.json();
      const fetchedProducts = data.data || [];
      setProducts(fetchedProducts);
      setFilteredProducts(fetchedProducts);

      if (data.pagination) {
        setPage(data.pagination.page || usePage || 1);
        setLimit(data.pagination.limit || limit);
        setTotalPages(data.pagination.pages || 1);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
      addNotification({
        type: 'error',
        message: `Failed to load products: ${error.message}`,
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, selectedCategory, sortBy, searchTerm, addNotification]);

  // Initial load - only fetch when auth is complete
  useEffect(() => {
    if (authLoading || !user) {
      return;
    }
    
    // Fetch initial data
    fetchProducts(1);
    fetchCategories();
    fetchTags();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  // Refetch when search/filter params change
  useEffect(() => {
    if (!user || page === 0) {
      return;
    }
    
    fetchProducts(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, selectedCategory, sortBy, searchTerm]);

  const handlePrevPage = () => {
    if (page > 1) {
      const np = page - 1;
      setPage(np);
      fetchProducts(np);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      const np = page + 1;
      setPage(np);
      fetchProducts(np);
    }
  };

  const formatPrice = (amount, currency) => {
    try {
      const code = currency && ['USD', 'EUR', 'GBP', 'NPR'].includes(currency) ? currency : 'USD';
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: code }).format(Number(amount || 0));
    } catch (e) {
      const symbols = { USD: '$', EUR: '€', GBP: '£', NPR: 'Rs' };
      const sym = symbols[currency] || '$';
      return `${sym}${Number(amount || 0).toFixed(2)}`;
    }
  };

  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const handleDeleteProduct = (product) => {
    openModal('confirmation', {
      title: 'Delete Product',
      message: `Are you sure you want to delete "${product.title || product.name}"? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/products/${product._id}`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' }
            }
          );

          if (!response.ok) throw new Error('Delete failed');

          addNotification({
            type: 'success',
            message: 'Product deleted successfully',
          });
          fetchProducts();
        } catch (error) {
          console.error('Delete error:', error);
          addNotification({
            type: 'error',
            message: 'Failed to delete product',
          });
        }
      },
    });
  };

  const handleArchiveProduct = (product) => {
    const isPublished = product.status === 'available';
    openModal('confirmation', {
      title: `${isPublished ? 'Archive' : 'Publish'} Product`,
      message: `Are you sure you want to ${isPublished ? 'archive' : 'publish'} "${product.title || product.name}"?`,
      type: 'warning',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/products/${product._id}`,
            {
              method: 'PATCH',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                status: isPublished ? 'archived' : 'available'
              })
            }
          );

          if (!response.ok) throw new Error('Update failed');

          addNotification({
            type: 'success',
            message: `Product ${isPublished ? 'archived' : 'published'} successfully`,
          });
          fetchProducts();
        } catch (error) {
          console.error('Archive error:', error);
          addNotification({
            type: 'error',
            message: `Failed to ${isPublished ? 'archive' : 'publish'} product`,
          });
        }
      },
    });
  };

  const handleModalSubmit = async () => {
    await fetchProducts();
  };

  const handleEnableAuction = (product) => {
    setSelectedProduct(product);
    setShowAuctionModal(true);
  };

  const handleEditQuantity = (product) => {
    console.log('Editing quantity for product:', product._id, 'Current qty:', product.quantity);
    setEditingQuantity(product._id);
    setQuantityValue(String(product.quantity || 0));
  };

  const handleCancelQuantityEdit = () => {
    setEditingQuantity(null);
    setQuantityValue('');
  };

  const handleSaveQuantity = async (product) => {
    try {
      const newQuantity = parseInt(quantityValue, 10);
      if (isNaN(newQuantity) || newQuantity < 0) {
        addNotification({
          type: 'error',
          message: 'Quantity must be a non-negative number',
        });
        return;
      }

      console.log('Saving quantity update:', product._id, 'New qty:', newQuantity);
      
      // Use the inventory endpoint, NOT the product update endpoint!
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/products/${product._id}/inventory`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache'
          },
          body: JSON.stringify({ quantity: newQuantity })
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Update failed');
      }

      console.log('Quantity update successful, response:', response.status);

      // Show appropriate notification based on new quantity
      if (newQuantity === 0) {
        addNotification({
          type: 'warning',
          message: `⚠️ "${product.title}" is now OUT OF STOCK!`,
        });
      } else if (product.quantity === 0 && newQuantity > 0) {
        addNotification({
          type: 'success',
          message: `✅ "${product.title}" is back in stock!`,
        });
      } else {
        addNotification({
          type: 'success',
          message: 'Quantity updated successfully',
        });
      }
      
      setEditingQuantity(null);
      setQuantityValue('');
      
      // Refetch products to show updated quantity
      // Add small delay to ensure backend commit, then refetch current page
      setTimeout(() => {
        console.log('Refetching products after quantity update, current page:', page);
        fetchProducts(page);
      }, 300);
    } catch (error) {
      console.error('Update quantity error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to update quantity',
      });
    }
  };

  // Show loading while auth check is in progress
  if (authLoading) {
    return (
      <div className="px-6 py-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 mb-4 border-4 border-red-900/30 border-t-red-600 rounded-full animate-spin" />
          <p className="text-red-200">Verifying permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-red-50 flex items-center gap-2">
            <Package className="w-8 h-8" />
            Product Management
          </h1>
          <p className="text-red-300 mt-1 text-sm sm:text-base">Manage products and inventory</p>
        </div>
        <button
          onClick={handleCreateProduct}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Product
        </button>
      </div>

      {/* Unified Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by name, category, or Product ID (24-char)..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
          className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-500 focus:outline-none focus:border-red-600 transition-colors"
        />
        {searchTerm && isValidMongoId(searchTerm.trim()) && (
          <span className="absolute right-4 top-3 text-xs text-red-400 font-semibold">Searching by ID</span>
        )}
      </div>

      <div className="flex gap-4 items-center">
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); fetchProducts(1); }}
          className="px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setPage(1); fetchProducts(1); }}
          className="px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none"
        >
          <option value="createdAt">Sort: Newest</option>
          <option value="title">Sort: Title</option>
          <option value="price">Sort: Price</option>
          <option value="category">Sort: Category</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-red-300">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-red-300">
            No products found. {products.length === 0 && <span>Create your first product!</span>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Image</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Name</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Category</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Price</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Stock</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-red-600/5 transition-colors">
                    <td className="px-6 py-4">
                      {product.primaryImage?.thumbnail ? (
                        <img
                          src={product.primaryImage.thumbnail}
                          alt={product.title}
                          className="w-12 h-12 rounded object-cover border border-red-700/30"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded bg-red-700/20 border border-red-700/30 flex items-center justify-center text-red-500 text-xs">
                          No Image
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-red-50 font-medium">{product.title}</td>
                    <td className="px-6 py-4 text-red-200 capitalize">{product.category?.name || 'Uncategorized'}</td>
                    <td className="px-6 py-4 text-red-50 font-semibold">
                      {formatPrice(product.price, product.currency)}
                    </td>
                    <td className="px-6 py-4 text-red-200">
                      {editingQuantity === product._id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={quantityValue}
                            onChange={(e) => setQuantityValue(e.target.value)}
                            className="w-16 px-2 py-1 bg-slate-700 border border-red-500 rounded text-white text-sm"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveQuantity(product)}
                            className="p-1 hover:bg-green-600/20 rounded text-green-400"
                            title="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelQuantityEdit}
                            className="p-1 hover:bg-red-600/20 rounded text-red-400"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span 
                          onClick={() => handleEditQuantity(product)}
                          className={`cursor-pointer hover:opacity-70 ${product.quantity > 0 ? 'text-green-400' : 'text-red-400'}`}
                          title="Click to edit quantity"
                        >
                          {product.quantity} units
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          product.auction?.enabled
                            ? 'bg-yellow-600/20 border border-yellow-700/50 text-yellow-300'
                            : product.quantity === 0
                            ? 'bg-red-600/20 border border-red-700/50 text-red-300'
                            : product.status === 'available'
                            ? 'bg-green-600/20 border border-green-700/50 text-green-300'
                            : product.status === 'draft'
                            ? 'bg-blue-600/20 border border-blue-700/50 text-blue-300'
                            : 'bg-gray-600/20 border border-gray-700/50 text-gray-300'
                        }`}
                      >
                        {product.auction?.enabled 
                          ? 'auction' 
                          : product.quantity === 0 
                          ? 'out of stock' 
                          : product.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEnableAuction(product)}
                          disabled={product.status !== 'available' || product.quantity !== 1}
                          className={`p-2 rounded-lg transition-colors ${
                            product.status === 'available' && product.quantity === 1
                              ? 'hover:bg-green-600/20 text-green-400 cursor-pointer'
                              : 'text-slate-600 cursor-not-allowed opacity-50'
                          }`}
                          title={product.status !== 'available' ? 'Product must be available' : product.quantity !== 1 ? 'Product must have exactly 1 unit' : 'Enable auction'}
                        >
                          <Zap className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleArchiveProduct(product)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title={product.published ? 'Archive' : 'Publish'}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-red-300">Page {page} of {totalPages}</div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrevPage} className="px-3 py-1 bg-black/30 border rounded text-red-200" disabled={page<=1}>Prev</button>
          <button onClick={handleNextPage} className="px-3 py-1 bg-black/30 border rounded text-red-200" disabled={page>=totalPages}>Next</button>
        </div>
      </div>

      {/* Product Modal */}
      <ProductModal
        isOpen={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setSelectedProduct(null);
        }}
        onSubmit={handleModalSubmit}
        product={selectedProduct}
        categories={categories}
        tags={tags}
      />

      {/* Auction Modal */}
      {showAuctionModal && selectedProduct && (
        <AuctionModal
          product={selectedProduct}
          onClose={() => {
            setShowAuctionModal(false);
            setSelectedProduct(null);
          }}
          onSuccess={() => {
            fetchProducts();
          }}
        />
      )}
    </div>
  );
}