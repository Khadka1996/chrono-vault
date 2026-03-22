'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Star, ShoppingCart, ArrowLeft, Shield, Truck, Clock, Package,
  CheckCircle, Award, TrendingUp, Heart, Share2, MessageCircle,
  Facebook, Twitter, Instagram, Linkedin, Copy, Check, X, ZoomIn, ZoomOut
} from 'lucide-react';

import { productAPI, cartAPI, reviewAPI, wishlistAPI, userAPI, analyticsAPI } from '@/lib/api';
import { useCart } from '@/lib/useCart';
import { getProductImages } from '@/lib/imageHelper';

import ReviewProduct from '../ReviewProduct';
import SimilarProduct from '../SimilarProduct';

// ────────────────────────────────────────────────
const REVIEWS_PER_PAGE = 5; // ← increased a bit, feels better

export default function ProductDetailPage({ params }) {
  const resolvedParams = React.use ? React.use(params) : params;
  const productId = resolvedParams?.id; // can be _id or slug

  // auth hook exposes both names now; older consumers grabbed
  // `isAuthenticated`, newer ones use `isLoggedIn`.
  const { user: currentUser, isAuthenticated, isLoggedIn } = useAuth();
  // use a single flag throughout this component, preferring the
  // explicit `isAuthenticated` if provided (it will be), otherwise
  // fall back to `isLoggedIn`.
  const auth = isAuthenticated !== undefined ? isAuthenticated : isLoggedIn; 
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [reviewsPagination, setReviewsPagination] = useState({
    page: 1,
    limit: REVIEWS_PER_PAGE,
    total: 0,
    pages: 1
  });

  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);

  const [loadingProduct, setLoadingProduct] = useState(true);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  
  // Zoom functionality states
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef(null);
  const zoomImageRef = useRef(null);
  
  // Share functionality states
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [dialog, setDialog] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    onCancel: null
  });

  // ─── Helpers ────────────────────────────────────────
  const showDialog = (title, message, type = 'info', onConfirm = null, onCancel = null) => {
    setDialog({ visible: true, title, message, type, onConfirm, onCancel });
  };

  const closeDialog = () => {
    setDialog({ visible: false, title: '', message: '', type: 'info', onConfirm: null, onCancel: null });
  };

  // Zoom functionality handlers
  const handleMouseMove = (e) => {
    if (!isZoomed || !imageContainerRef.current) return;
    
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    
    setZoomPosition({
      x: Math.min(Math.max(x, 0), 100),
      y: Math.min(Math.max(y, 0), 100)
    });
  };

  const handleMouseEnter = () => {
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
  };

  // Share functionality
  const handleShare = (platform) => {
    if (!product) return;
    
    const title = product.title;
    const description = product.shortDescription || product.description?.substring(0, 100) || '';
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const shareLinks = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}`
    };

    if (platform === 'instagram') {
      window.open('https://www.instagram.com/', '_blank');
    } else if (shareLinks[platform]) {
      window.open(shareLinks[platform], '_blank', 'width=600,height=400');
    }
    setShowShareMenu(false);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      setTimeout(() => setShowShareMenu(false), 1500);
    } catch (err) {
      showDialog('Error', 'Failed to copy link', 'error');
    }
  };

  // ─── OG Meta Tags for Social Sharing ────────────────
  useEffect(() => {
    if (!product) return;

    const images = getProductImages(product);
    const mainImage = images[0] || '';
    const description = product.shortDescription || product.description?.substring(0, 160) || 'Check out this amazing product!';

    // Set OG meta tags for social sharing
    const setMetaTag = (property, content) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    const setMetaTagName = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // OpenGraph tags for social sharing
    setMetaTag('og:title', product.title);
    setMetaTag('og:description', description);
    setMetaTag('og:image', mainImage);
    setMetaTag('og:type', 'product');
    setMetaTag('og:url', typeof window !== 'undefined' ? window.location.href : '');

    // Twitter Card tags
    setMetaTagName('twitter:card', 'summary_large_image');
    setMetaTagName('twitter:title', product.title);
    setMetaTagName('twitter:description', description);
    setMetaTagName('twitter:image', mainImage);

    // Update page title
    document.title = `${product.title} | Chrono Vault`;

    return () => {
      // Cleanup is minimal but could reset if needed
    };
  }, [product]);

  // ─── Data fetching ──────────────────────────────────
  useEffect(() => {
    if (!productId) {
      setLoadingProduct(false);
      return;
    }

    let isCurrent = true;

    const loadProduct = async () => {
      setLoadingProduct(true);
      try {
        let data;
        try {
          const res = await productAPI.get(productId);
          data = res.data || res;
        } catch (err) {
          if (err?.response?.status !== 404) throw err;
          // retry with slug (if your backend supports it)
          const res = await productAPI.get(productId); // same call — depends on your API
          data = res.data || res;
        }

        if (!isCurrent) return;
        setProduct(data);

        // parallel fetches
        const [similarPromise, reviewsPromise, statsPromise] = [
          productAPI.getSimilar(data._id, 6).catch(() => ({ data: [] })),
          reviewAPI.getProductReviews(data._id, 1, REVIEWS_PER_PAGE).catch(() => ({ data: { reviews: [] } })),
          reviewAPI.getProductStats(data._id).catch(() => ({ data: null }))
        ];

        const [similarRes, reviewsRes, statsRes] = await Promise.allSettled([
          similarPromise, reviewsPromise, statsPromise
        ]);

        if (similarRes.status === 'fulfilled') {
          let items = Array.isArray(similarRes.value?.data)
            ? similarRes.value.data
            : similarRes.value || [];

          // If backend returned no similar products, fall back to a
          // small random selection from the product catalog (exclude
          // current product). This ensures the UI never shows the
          // "No similar products" message — instead we surface a
          // handful of alternatives.
          if (!items || items.length === 0) {
            try {
              const listRes = await productAPI.list({ limit: 50 });
              const pool = Array.isArray(listRes?.data) ? listRes.data : listRes || [];
              const poolFiltered = pool.filter(p => String(p._id) !== String(data._id));

              const picks = [];
              const maxPick = Math.min(5, poolFiltered.length);
              // pick unique random items
              while (picks.length < maxPick && poolFiltered.length > 0) {
                const idx = Math.floor(Math.random() * poolFiltered.length);
                const [candidate] = poolFiltered.splice(idx, 1);
                if (candidate) picks.push(candidate);
              }

              items = picks;
            } catch (e) {
              // If fallback fetch fails just leave items empty
              items = [];
            }
          }

          // Ensure we only show 5 similar products maximum
          setSimilarProducts(items.slice(0, 5));
        }

        if (reviewsRes.status === 'fulfilled' && reviewsRes.value?.data) {
          const { reviews: revs, pagination } = reviewsRes.value.data;
          setReviews(revs || []);
          if (pagination) setReviewsPagination(pagination);
        }

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setReviewStats({
            average: statsRes.value.data.averageRating || 0,
            count: statsRes.value.data.totalReviews || 0,
            distribution: statsRes.value.data.ratingDistribution || {}
          });
        }

        // Wishlist status
        if (auth) {
          try {
            const check = await wishlistAPI.check(data._id);
            setInWishlist(!!check?.inWishlist);
          } catch {}
        }

        // View tracking (fire & forget)
        analyticsAPI.trackProductView(data._id).catch(() => {});
      } catch (err) {
        console.error("Product load failed:", err);
      } finally {
        if (isCurrent) setLoadingProduct(false);
      }
    };

    loadProduct();

    return () => { isCurrent = false; };
  }, [productId, auth]);

  // Load reviews when page changes
  useEffect(() => {
    if (!product?._id || loadingProduct) return;

    let isCurrent = true;
    setLoadingReviews(true);

    reviewAPI.getProductReviews(product._id, reviewsPagination.page, REVIEWS_PER_PAGE)
      .then(res => {
        if (!isCurrent) return;
        const { reviews: revs, pagination } = res.data || {};
        setReviews(revs || []);
        if (pagination) setReviewsPagination(pagination);
      })
      .catch(err => console.error("Reviews page load failed:", err))
      .finally(() => {
        if (isCurrent) setLoadingReviews(false);
      });

    return () => { isCurrent = false; };
  }, [product?._id, reviewsPagination.page, loadingProduct]);

  // ─── Actions ────────────────────────────────────────
  const handleAddToCart = async () => {
    if (!product) return;
    if (!product._id && !productId) return;

    setAddingToCart(true);
    try {
      await addToCart(product._id || productId, product, quantity);
      showDialog('Success', 'Added to cart!', 'success');
      analyticsAPI.trackProductInteraction(product._id || productId, 'add_to_cart', { quantity });
      setQuantity(1);
    } catch (err) {
      showDialog('Error', err?.message || 'Could not add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    
    setAddingToCart(true);
    try {
      // Add to cart first
      await addToCart(product._id || productId, product, quantity);
      showDialog('Success', 'Added to cart! Redirecting to checkout...', 'success');
      analyticsAPI.trackProductInteraction(product._id || productId, 'buy_now', { quantity });
      
      // Redirect to checkout after a short delay
      setTimeout(() => {
        window.location.href = '/checkout';
      }, 800);
    } catch (err) {
      showDialog('Error', err?.message || 'Could not add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!auth) {
      window.location.href = '/auth/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }
    try {
      if (inWishlist) {
        await wishlistAPI.remove(product._id);
        setInWishlist(false);
        showDialog('Success', 'Removed from wishlist', 'success');
      } else {
        await wishlistAPI.add(product._id);
        setInWishlist(true);
        showDialog('Success', 'Added to wishlist!', 'success');
      }
    } catch (err) {
      showDialog('Error', 'Wishlist action failed', 'error');
    }
  };

  const handleSubmitOrUpdateReview = async () => {
    const comment = newComment.trim();
    if (comment.length < 2) {
      showDialog('Error', 'Please write at least 2 characters', 'error');
      return;
    }

    try {
      if (editingReviewId) {
        await reviewAPI.update(editingReviewId, { rating: newRating, comment });
        showDialog('Success', 'Review updated!', 'success');
        setEditingReviewId(null);
      } else {
        await reviewAPI.create({ productId: product._id, rating: newRating, comment });
        showDialog('Success', 'Thank you for your review!', 'success');
      }

      setNewComment('');
      setNewRating(5);

      // refresh current page + stats
      const [revRes, statRes] = await Promise.all([
        reviewAPI.getProductReviews(product._id, reviewsPagination.page, REVIEWS_PER_PAGE),
        reviewAPI.getProductStats(product._id)
      ]);

      const { reviews: revs, pagination } = revRes.data || {};
      setReviews(revs || []);
      if (pagination) setReviewsPagination(pagination);

      if (statRes.data) {
        setReviewStats({
          average: statRes.data.averageRating || 0,
          count: statRes.data.totalReviews || 0,
          distribution: statRes.data.ratingDistribution || {}
        });
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        window.location.href = '/auth/login';
        return;
      }
      showDialog('Error', err?.message || 'Review could not be saved', 'error');
    }
  };

  // ─── Derived / Memo ────────────────────────────────
  const images = useMemo(() => getProductImages(product || {}), [product]);
  const mainImage = images[selectedImage] || images[0] || '';

  // Deduplicate reviews by id to avoid rendering duplicates from API
  const dedupedReviews = useMemo(() => {
    if (!Array.isArray(reviews)) return [];
    const map = new Map();
    reviews.forEach(r => {
      const id = r._id || r.id || `${r.userId?._id || r.userId}-${r.createdAt}`;
      if (!map.has(id)) map.set(id, r);
    });
    return Array.from(map.values());
  }, [reviews]);

  const discount = useMemo(() => {
    if (!product) return 0;
    if (product.discountPercentage > 0) return product.discountPercentage;
    if (product.originalPrice && product.originalPrice > product.price) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  }, [product]);

  const inStock = (product?.stock ?? product?.quantity ?? 0) > 0;

  // ─── Render ─────────────────────────────────────────
  if (loadingProduct) {
    return (
      <div className="min-h-screen bg-amber-950 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-6 w-48 bg-amber-800/40 rounded" />
            <div className="grid lg:grid-cols-2 gap-8 xl:gap-10">
              {/* Image Skeleton */}
              <div className="space-y-3">
                <div className="aspect-[4/3] bg-amber-900/50 rounded-xl" />
                <div className="flex gap-2">
                  {Array(4).fill(0).map((_, i) => (
                    <div key={i} className="w-14 h-14 bg-amber-800/40 rounded-lg" />
                  ))}
                </div>
              </div>
              {/* Info Skeleton */}
              <div className="space-y-5">
                <div className="flex gap-2">
                  <div className="h-6 w-24 bg-amber-800/40 rounded-full" />
                  <div className="h-6 w-24 bg-amber-800/40 rounded-full" />
                </div>
                <div className="h-10 w-3/4 bg-amber-800/40 rounded" />
                <div className="h-4 w-full bg-amber-800/30 rounded" />
                <div className="h-4 w-5/6 bg-amber-800/30 rounded" />
                <div className="space-y-2">
                  <div className="h-4 w-40 bg-amber-800/30 rounded" />
                  <div className="h-4 w-32 bg-amber-800/30 rounded" />
                </div>
                <div className="h-10 w-full bg-amber-800/40 rounded-lg" />
                <div className="h-10 w-full bg-amber-800/30 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-amber-950 text-amber-300">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto mb-6 text-amber-700" />
          <h2 className="text-3xl font-bold mb-4">Product not found</h2>
          <p className="mb-8 text-amber-400">It may have been removed or the link is incorrect.</p>
          <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-700 hover:bg-amber-600 rounded-lg">
            <ArrowLeft /> Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-amber-950 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Breadcrumb - Compact */}
        <nav className="mb-5 text-sm text-amber-400">
          <Link href="/" className="hover:text-amber-300">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/products" className="hover:text-amber-300">Products</Link>
          <span className="mx-2">/</span>
          <span className="text-amber-200 truncate">{product.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 xl:gap-10">
          {/* ── Images with Zoom Feature ── */}
          <div>
            <div 
              ref={imageContainerRef}
              className="relative rounded-xl overflow-hidden bg-amber-900 border border-amber-800/60 aspect-[4/3] shadow-xl max-w-md mx-auto cursor-crosshair"
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {mainImage ? (
                <>
                  {/* Main Image */}
                  <div className="relative w-full h-full">
                    <Image
                      src={mainImage}
                      alt={product.title}
                      fill
                      className="object-cover transition-transform duration-200"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                    
                    {/* Zoom Icon Overlay */}
                    <button
                      onClick={toggleZoom}
                      className="absolute bottom-3 right-3 p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-all z-10"
                      aria-label="Zoom image"
                    >
                      {isZoomed ? <ZoomOut size={20} className="text-white" /> : <ZoomIn size={20} className="text-white" />}
                    </button>
                  </div>

                  {/* Zoomed Lens Effect */}
                  {isZoomed && (
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none z-20"
                      style={{
                        backgroundImage: `url(${mainImage})`,
                        backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                        backgroundSize: '200%',
                        backgroundRepeat: 'no-repeat'
                      }}
                    />
                  )}
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Package className="w-24 h-24 text-amber-800/60" />
                </div>
              )}

              {!inStock && (
                <div className="absolute top-4 right-4 px-4 py-1.5 bg-black/60 backdrop-blur-sm text-red-400 font-semibold rounded-lg border border-red-900/40 z-30">
                  Out of Stock
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 snap-center transition-all ${
                      i === selectedImage
                        ? 'border-amber-500 shadow-lg scale-105'
                        : 'border-amber-800/60 hover:border-amber-600'
                    }`}
                  >
                    <Image src={img} alt="" width={56} height={56} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Info ── */}
          <div className="space-y-5">
            {/* Title & badges */}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {product.category?.name && (
                  <span className="px-2.5 py-0.5 bg-amber-900/50 text-amber-300 rounded-full text-xs border border-amber-800/60">
                    {product.category.name}
                  </span>
                )}
                {product.condition && (
                  <span className="px-2.5 py-0.5 bg-amber-900/50 text-amber-300 rounded-full text-xs border border-amber-800/60">
                    {product.condition}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-amber-50 leading-tight mb-2">
                {product.title}
              </h1>
              
              {/* Short Description */}
              {product.shortDescription && (
                <p className="text-amber-300 text-sm mb-3 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  {Array(5).fill(0).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className={i < Math.floor(reviewStats?.average || product.rating || 0)
                        ? "fill-amber-400 text-amber-400"
                        : "text-amber-700"}
                    />
                  ))}
                  <span className="text-amber-300 font-medium text-sm ml-1">
                    {(reviewStats?.average || product.rating || 0).toFixed(1)}
                  </span>
                  <span className="text-amber-500 text-sm">
                    ({reviewStats?.count || product.reviewCount || reviews.length || 0})
                  </span>
                </div>
                
                {/* Share Button */}
                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-800/40 hover:bg-amber-700/50 rounded-lg text-amber-300 transition-all text-sm"
                  >
                    <Share2 size={16} />
                    <span>Share</span>
                  </button>
                  
                  {showShareMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowShareMenu(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 bg-amber-900 border border-amber-700 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-2 space-y-1">
                          <button
                            onClick={() => handleShare('facebook')}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            <Facebook size={18} />
                            <span>Facebook</span>
                          </button>
                          <button
                            onClick={() => handleShare('twitter')}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            <Twitter size={18} />
                            <span>X (Twitter)</span>
                          </button>
                          <button
                            onClick={() => handleShare('whatsapp')}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            <MessageCircle size={18} />
                            <span>WhatsApp</span>
                          </button>
                          <button
                            onClick={() => handleShare('instagram')}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            <Instagram size={18} />
                            <span>Instagram</span>
                          </button>
                          <button
                            onClick={() => handleShare('linkedin')}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            <Linkedin size={18} />
                            <span>LinkedIn</span>
                          </button>
                          <div className="h-px bg-amber-800 my-1" />
                          <button
                            onClick={handleCopyLink}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-amber-800 rounded-lg transition-colors text-amber-200"
                          >
                            {copiedLink ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                            <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Stock Status Only */}
            <div className="flex flex-wrap gap-5 pb-2">
              <div className={`flex items-center gap-2 text-base font-medium ${
                inStock ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {inStock ? <CheckCircle size={18} /> : <Clock size={18} />}
                {inStock ? 'In Stock' : 'Out of Stock'}
                {inStock && product.quantity && (
                  <span className="text-amber-500 text-sm">({product.quantity} left)</span>
                )}
              </div>
            </div>

            {/* WhatsApp Contact Button Only */}
            <div className="pt-4 border-t border-amber-800/50 space-y-4">
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => {
                    const whatsappUrl = `https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (Product ID: ${product._id || product.id})`;
                    window.open(whatsappUrl, '_blank');
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-700/40 hover:bg-green-600/50 rounded-lg border border-green-600/50 text-green-200 transition-colors text-sm"
                >
                  <MessageCircle size={16} />
                  Contact via WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Description + Specs - Compact */}
        <div className="mt-12 grid lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-bold text-amber-100 mb-3">Description</h2>
            <div className="prose prose-invert max-w-none text-amber-200 leading-relaxed text-sm">
              {product.description || <p className="text-amber-500 italic">No description provided.</p>}
            </div>
          </div>

          {product.specs && Object.keys(product.specs).length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-amber-100 mb-3">Specifications</h2>
              <dl className="grid gap-2 text-amber-300 text-sm">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="grid grid-cols-[1fr,2fr] gap-3 py-1.5 border-b border-amber-800/40">
                    <dt className="font-medium text-amber-400 text-xs uppercase tracking-wide">{key}</dt>
                    <dd className="text-sm">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Similar Products - Now showing exactly 5 products */}
        <section className="mt-16 pt-8 border-t border-amber-800/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-amber-50">Similar Products</h2>
            <Link href="/products" className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 text-sm">
              View All <span aria-hidden>→</span>
            </Link>
          </div>

          {loadingSimilar ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-square bg-amber-900/50 rounded-xl mb-3" />
                  <div className="h-4 bg-amber-800/40 rounded w-4/5 mb-1.5" />
                  <div className="h-4 bg-amber-800/30 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : similarProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {similarProducts.slice(0, 5).map(item => (
                <SimilarProduct
                  key={item._id}
                  item={item}
                  addToCart={addToCart}
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-amber-500 py-8">No similar products found.</p>
          )}
        </section>

        {/* Reviews Section - Compact */}
        <section className="mt-16 pt-8 border-t border-amber-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-amber-50">Customer Reviews</h2>
            <div className="text-amber-300 text-sm">
              {reviewStats
                ? `${reviewStats.average.toFixed(1)} ★ • ${reviewStats.count} reviews`
                : 'No reviews yet'}
            </div>
          </div>

          {loadingReviews ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse p-5 bg-amber-900/30 rounded-xl border border-amber-800/40">
                  <div className="flex gap-3 mb-3">
                    <div className="w-10 h-10 bg-amber-800/50 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-amber-800/50 rounded w-1/3" />
                      <div className="h-3 bg-amber-800/40 rounded w-1/4" />
                    </div>
                  </div>
                  <div className="h-3 bg-amber-800/40 rounded mb-1.5 w-full" />
                  <div className="h-3 bg-amber-800/40 rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-8 text-amber-400 text-sm">
              No reviews yet. Be the first to share your experience!
            </div>
          ) : (
            <div className="space-y-5">
              {dedupedReviews.map(review => (
                <div key={review._id || review.id}>
                  {editingReviewId === (review._id || review.id) ? (
                    <div className="p-4 bg-amber-900/20 rounded-lg border border-amber-700/30">
                      <div className="mb-2 text-amber-200 font-medium text-sm">Editing review</div>
                      <div className="mb-2">
                        <label className="block text-amber-300 mb-1 text-xs">Rating</label>
                        <select
                          value={newRating}
                          onChange={e => setNewRating(Number(e.target.value))}
                          className="bg-amber-950 border border-amber-700/60 text-amber-100 rounded-lg px-3 py-1.5 text-sm"
                        >
                          {[5,4,3,2,1].map(n => (
                            <option key={n} value={n}>{n} stars</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="block text-amber-300 mb-1 text-xs">Your review</label>
                        <textarea
                          value={newComment}
                          onChange={e => setNewComment(e.target.value)}
                          rows={3}
                          className="w-full bg-amber-950 border border-amber-700/60 text-amber-100 rounded-lg p-2 text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleSubmitOrUpdateReview}
                          className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 rounded-lg text-sm"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => {
                            setEditingReviewId(null);
                            setNewComment('');
                            setNewRating(5);
                          }}
                          className="px-3 py-1.5 bg-amber-900/40 hover:bg-amber-800 rounded-lg text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <ReviewProduct
                      review={review}
                      currentUser={currentUser}
                      onEdit={() => {
                        setEditingReviewId(review._id || review.id);
                        setNewRating(review.rating);
                        setNewComment(review.comment || '');
                      }}
                      onDelete={() => {
                        showDialog(
                          'Delete Review',
                          'This action cannot be undone.',
                          'warning',
                          async () => {
                            try {
                              await reviewAPI.delete(review._id || review.id);
                              setReviews(prev => prev.filter(r => (r._id || r.id) !== (review._id || review.id)));
                              // refresh stats
                              const statsRes = await reviewAPI.getProductStats(product._id);
                              if (statsRes.data) {
                                setReviewStats({
                                  average: statsRes.data.averageRating || 0,
                                  count: statsRes.data.totalReviews || 0,
                                  distribution: statsRes.data.ratingDistribution || {}
                                });
                              }
                              showDialog('Success', 'Review deleted', 'success');
                            } catch (err) {
                              showDialog('Error', 'Could not delete review', 'error');
                            }
                            closeDialog();
                          },
                          closeDialog
                        );
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {reviewsPagination.pages > 1 && (
            <div className="flex justify-center items-center gap-5 mt-8">
              <button
                disabled={reviewsPagination.page <= 1}
                onClick={() => setReviewsPagination(p => ({ ...p, page: p.page - 1 }))}
                className="px-4 py-1.5 bg-amber-900/60 hover:bg-amber-800/60 disabled:opacity-40 rounded-lg text-amber-200 text-sm disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-amber-300 text-sm">
                Page {reviewsPagination.page} of {reviewsPagination.pages}
              </span>
              <button
                disabled={reviewsPagination.page >= reviewsPagination.pages}
                onClick={() => setReviewsPagination(p => ({ ...p, page: p.page + 1 }))}
                className="px-4 py-1.5 bg-amber-900/60 hover:bg-amber-800/60 disabled:opacity-40 rounded-lg text-amber-200 text-sm disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}

          {/* Review Form - Compact */}
          <div className="mt-8 p-5 bg-amber-900/30 rounded-xl border border-amber-800/50">
            <h3 className="text-base font-semibold text-amber-100 mb-3">
              {editingReviewId ? 'Edit your review' : 'Write a review'}
            </h3>

            {!auth ? (
              <p className="text-amber-400 text-sm">
                Please <Link href="/auth/login" className="text-amber-300 underline">sign in</Link> to leave a review.
              </p>
            ) : (
              <div className="space-y-3">
                {editingReviewId && (
                  <div className="p-2 bg-amber-800/30 rounded-lg text-amber-300 text-xs">
                    You are editing your existing review.
                  </div>
                )}

                <div>
                  <label className="block text-amber-300 mb-1 text-xs font-medium">Rating</label>
                  <select
                    value={newRating}
                    onChange={e => setNewRating(Number(e.target.value))}
                    className="bg-amber-950 border border-amber-700/60 text-amber-100 rounded-lg px-3 py-1.5 text-sm w-full sm:w-auto"
                  >
                    {[5,4,3,2,1].map(n => (
                      <option key={n} value={n}>{n} stars</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-amber-300 mb-1 text-xs font-medium">Your review</label>
                  <textarea
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    rows={3}
                    className="w-full bg-amber-950 border border-amber-700/60 text-amber-100 rounded-lg p-2 text-sm focus:outline-none focus:border-amber-500 resize-y"
                    placeholder="Share your honest experience with this product..."
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleSubmitOrUpdateReview}
                    className="px-5 py-1.5 bg-amber-700 hover:bg-amber-600 rounded-lg text-sm font-medium transition-colors"
                  >
                    {editingReviewId ? 'Update Review' : 'Submit Review'}
                  </button>

                  {editingReviewId && (
                    <button
                      onClick={() => {
                        setEditingReviewId(null);
                        setNewComment('');
                        setNewRating(5);
                      }}
                      className="px-5 py-1.5 bg-amber-950 border border-amber-700/60 hover:bg-amber-900/60 rounded-lg text-amber-200 text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Dialog */}
      {dialog.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-amber-950 border border-amber-800/60 rounded-2xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95">
            <div className="p-6 text-center">
              <div className="mb-4">
                {dialog.type === 'success' && <CheckCircle className="w-12 h-12 mx-auto text-green-500" />}
                {dialog.type === 'error'   && <div className="w-12 h-12 mx-auto text-red-500 text-4xl font-bold">!</div>}
                {dialog.type === 'warning' && <Award className="w-12 h-12 mx-auto text-amber-500" />}
              </div>

              <h3 className="text-xl font-bold text-amber-50 mb-2">{dialog.title}</h3>
              <p className="text-amber-300 text-sm mb-5">{dialog.message}</p>

              <div className="flex gap-3 justify-center">
                {dialog.onConfirm && (
                  <button
                    onClick={() => {
                      dialog.onConfirm();
                      closeDialog();
                    }}
                    className={`px-6 py-2 rounded-lg font-medium min-w-[100px] ${
                      dialog.type === 'warning' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-700 hover:bg-amber-600'
                    } text-white transition-colors text-sm`}
                  >
                    {dialog.type === 'warning' ? 'Delete' : 'Confirm'}
                  </button>
                )}

                <button
                  onClick={closeDialog}
                  className="px-6 py-2 bg-amber-900/60 hover:bg-amber-800/60 rounded-lg text-amber-200 min-w-[100px] transition-colors text-sm"
                >
                  {dialog.onConfirm ? 'Cancel' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
