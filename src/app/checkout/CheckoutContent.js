'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { cartAPI, userAPI, orderAPI, paymentAPI } from '@/lib/api';
import { CartSummary } from '@/components/CartSummary';
import { convertImageKey } from '@/lib/imageHelper';
import MapPicker from '@/app/components/MapPicker';
import { formatCurrency } from '@/lib/currency';
import { PaymentProviderSelector } from '@/components/PaymentProviderSelector';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { AlertCircle, CheckCircle, MapPin, Plus, X, Shield } from 'lucide-react';
import { getLocalCart } from '@/lib/cartManager';

function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddr, setSelectedAddr] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState({
    phoneVerified: false,
    addressVerified: false
  });
  const [addressForm, setAddressForm] = useState({
    label: 'home',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Nepal',
    latitude: '',
    longitude: ''
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    // Wait for auth loading to complete
    if (authLoading) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Check if user is authenticated via AuthContext
        if (!isLoggedIn || !user || !user._id) {
          console.warn('User not authenticated via AuthContext');
          router.push('/auth/login');
          return;
        }

        console.log('User authenticated:', user._id);

        // Fetch cart from backend
        let cartResponse = await cartAPI.get();
        let cartJson = cartResponse?.data || cartResponse || {};
        
        // If backend cart is empty, fall back to localStorage cart
        if (!cartJson || !cartJson.items || cartJson.items.length === 0) {
          console.log('Backend cart empty, checking localStorage...');
          const localCart = getLocalCart();
          if (localCart && localCart.items && localCart.items.length > 0) {
            console.log('Found items in localStorage, using them for checkout');
            cartJson = localCart;
          }
        }
        
        setCart(cartJson || {});
        
        // Fetch addresses
        const addrsResponse = await userAPI.getAddresses();
        
        // Extract addresses array from the response object
        const addrsJson = addrsResponse?.data?.addresses || [];
        setAddresses(addrsJson);
        
        // Require at least one address for checkout
        if (!Array.isArray(addrsJson) || addrsJson.length === 0) {
          console.log('No addresses found - redirecting to settings to add address');
          router.push(`/settings?returnTo=/checkout`);
          return;
        }
        
        // Auto-select default address or first one
        const defaultAddr = addrsJson.find(a => a.isDefault);
        setSelectedAddr(defaultAddr?._id || addrsJson[0]._id);
        setShowAddressForm(false);
      } catch (err) {
        console.error('Checkout data fetch error:', err);
        setError(err?.message || 'Failed to load checkout data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [authLoading, isLoggedIn, user, router]);

  // Validate address form fields
  const validateAddressForm = () => {
    const errors = {};
    if (!addressForm.label?.trim()) errors.label = 'Label is required';
    if (!addressForm.street?.trim()) errors.street = 'Street address is required';
    if (!addressForm.city?.trim()) errors.city = 'City is required';
    if (!addressForm.state?.trim()) errors.state = 'State is required';
    if (!addressForm.zipCode?.trim()) errors.zipCode = 'Zip code is required';
    return errors;
  };

  // Handle address form input change
  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressForm(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (addressErrors[name]) {
      setAddressErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle address form submission
  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    const errors = validateAddressForm();
    
    if (Object.keys(errors).length > 0) {
      setAddressErrors(errors);
      return;
    }

    setSavingAddress(true);
    try {
      // Save address to user profile
      const savedAddr = await userAPI.addAddress(addressForm);
      
      // Update addresses list and select the new one
      setAddresses(prev => [...prev, savedAddr]);
      setSelectedAddr(savedAddr._id);
      setShowAddressForm(false);
      setAddressForm({
        label: 'home',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'Nepal',
        latitude: '',
        longitude: ''
      });
      setError(null);
    } catch (err) {
      setAddressErrors({ submit: err?.message || 'Failed to save address' });
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddr) {
      setError('Please select a shipping address');
      return;
    }
    if (!cart?.items?.length) {
      setError('Cart is empty');
      return;
    }

    // Get the selected address object
    const selectedAddressObj = addresses.find(addr => addr._id === selectedAddr);
    if (!selectedAddressObj) {
      setError('Selected address not found');
      return;
    }

    setProcessing(true);
    setError(null);
    try {
      // Build shipping address with all required fields for backend
      const shippingAddress = {
        fullName: user?.name || user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Customer',
        phone: user?.phone || user?.phoneNumber || '',
        address: selectedAddressObj.street || '', // maps to freeform address field
        street: selectedAddressObj.street,
        city: selectedAddressObj.city,
        state: selectedAddressObj.state,
        zipCode: selectedAddressObj.zipCode,
        country: selectedAddressObj.country,
        ...(selectedAddressObj.latitude && selectedAddressObj.longitude && {
          location: {
            lat: parseFloat(selectedAddressObj.latitude),
            lng: parseFloat(selectedAddressObj.longitude)
          }
        })
      };

      // Create order
      const orderData = await orderAPI.create({
        shippingAddress,
        paymentMethod,
        items: cart?.items || [], // Include cart items
      }).catch(err => {
        // Better error logging for auth issues
        if (err?.status === 401) {
          console.error('Authentication failed when placing order:', {
            status: err.status,
            message: err.message,
            data: err.data,
            userId: user?._id,
            userEmail: user?.email
          });
          // Force re-login
          router.push('/auth/login?redirect=/checkout');
          throw err;
        }
        throw err;
      });

      console.log('Order created response:', orderData); // Debug logging
      
      // Extract order ID (handle both _id and orderId from response)
      const finalOrderId = orderData?.data?._id || orderData?.data?.orderId || orderData?._id || orderData?.orderId;
      
      console.log('Extracted order ID:', finalOrderId); // Debug logging
      
      if (!finalOrderId) {
        console.error('Order created but ID is missing:', orderData);
        setError('Order created but ID is missing. Please check your email for order details.');
        return;
      }

      // Clear quick-buy product from session
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('quickBuyProduct');
      }

      // For COD, show success modal
      if (paymentMethod === 'cod') {
        setSuccessOrderId(finalOrderId);
        setShowSuccessModal(true);
        return;
      }

      // For other payment methods, initiate payment
      const paymentData = await paymentAPI.initiate({
        orderId: finalOrderId,
        amount: orderData?.data?.total || orderData?.total,
        method: paymentMethod,
        returnUrl: `${window.location.origin}/orders/${finalOrderId}`,
      });

      // Redirect to payment provider or confirmation
      if (paymentData.redirectUrl) {
        window.location.href = paymentData.redirectUrl;
      } else {
        window.location.href = `/orders/${finalOrderId}`;
      }
    } catch (err) {
      // Check if error is due to incomplete verification
      if (err?.status === 403 && err?.data?.code === 'PHONE_NOT_VERIFIED') {
        router.push(`/settings?returnTo=/checkout&tab=verification&error=phone`);
        return;
      }
      if (err?.status === 403 && err?.data?.code === 'ADDRESS_NOT_VERIFIED') {
        router.push(`/settings?returnTo=/checkout&tab=verification&error=address`);
        return;
      }
      setError(err?.message || 'Failed to create order');
      setProcessing(false);
    }
  };

  // Still loading auth or checkout data
  if (authLoading || loading) return <LoadingSkeleton count={3} />;

  // Redirect check - if not authenticated, show message while redirecting
  if (!isLoggedIn || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-amber-950 to-black p-6 flex items-center justify-center">
        <div className="max-w-md text-center">
          <AlertCircle size={48} className="text-amber-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-amber-100 mb-2">Please Log In</h2>
          <p className="text-amber-400 mb-6">You need to be logged in to proceed with checkout.</p>
          <Link href="/auth/login" className="inline-block px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold transition-colors">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-amber-950 to-black p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-amber-100 mb-2">Checkout</h1>
          <p className="text-amber-400">Review and complete your order</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-amber-900/20 border border-amber-700/50 text-amber-300 rounded-lg flex gap-3">
            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Checkout Form */}
          <div className="md:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="bg-amber-900/10 border border-amber-700/50 rounded-lg p-4">
              <h2 className="text-lg font-bold text-amber-300 mb-4 flex items-center gap-2">
                <MapPin size={20} />
                Shipping Address
              </h2>

              {!showAddressForm && addresses.length > 0 ? (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label key={addr._id} className="block p-3 border border-amber-700/30 rounded-lg hover:bg-amber-900/10 cursor-pointer transition-colors">
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="address"
                          value={addr._id}
                          checked={selectedAddr === addr._id}
                          onChange={() => setSelectedAddr(addr._id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-amber-100">{addr.label || 'address'}</p>
                          <p className="text-sm text-gray-400">
                            {addr.street}, {addr.city}, {addr.state} {addr.zipCode}
                          </p>
                          {addr.isDefault && (
                            <span className="inline-block mt-1 text-xs px-2 py-1 bg-green-900/30 text-green-300 rounded">
                              Default
                            </span>
                          )}
                        </div>
                      </div>
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="w-full mt-2 px-4 py-2 border border-amber-600/50 text-amber-300 hover:bg-amber-900/20 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Add Another Address
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  {addressErrors.submit && (
                    <div className="p-3 bg-red-900/20 border border-red-700/50 text-red-300 rounded-lg text-sm">
                      {addressErrors.submit}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Label */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Label *</label>
                      <input
                        type="text"
                        name="label"
                        value={addressForm.label}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="Home / Work"
                      />
                      {addressErrors.label && <p className="text-red-400 text-xs mt-1">{addressErrors.label}</p>}
                    </div>

                    {/* Street */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Street Address *</label>
                      <input
                        type="text"
                        name="street"
                        value={addressForm.street}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="123 Main Street"
                      />
                      {addressErrors.street && <p className="text-red-400 text-xs mt-1">{addressErrors.street}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* City */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">City *</label>
                      <input
                        type="text"
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="Kathmandu"
                      />
                      {addressErrors.city && <p className="text-red-400 text-xs mt-1">{addressErrors.city}</p>}
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">State *</label>
                      <input
                        type="text"
                        name="state"
                        value={addressForm.state}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="State/Province"
                      />
                      {addressErrors.state && <p className="text-red-400 text-xs mt-1">{addressErrors.state}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Zip Code */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Zip Code *</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={addressForm.zipCode}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="12345"
                      />
                      {addressErrors.zipCode && <p className="text-red-400 text-xs mt-1">{addressErrors.zipCode}</p>}
                    </div>

                    {/* Country */}
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Country</label>
                      <select
                        name="country"
                        value={addressForm.country}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="Nepal">Nepal</option>
                        <option value="India">India</option>
                        <option value="USA">USA</option>
                        <option value="UK">UK</option>
                      </select>
                    </div>
                  </div>

                  {/* Map picker for coordinates */}
                  <div className="mt-4">
                    <MapPicker
                      initialCoordinates={addressForm.latitude && addressForm.longitude ? [addressForm.longitude, addressForm.latitude] : null}
                      onLocationSelect={(coords) => {
                        setAddressForm(prev => ({
                          ...prev,
                          longitude: coords[0],
                          latitude: coords[1]
                        }));
                      }}
                      onAddressChange={(addr) => {
                        setAddressForm(prev => ({ ...prev, street: addr || prev.street }));
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Latitude (optional)</label>
                      <input
                        type="text"
                        name="latitude"
                        value={addressForm.latitude}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="27.7172"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-1">Longitude (optional)</label>
                      <input
                        type="text"
                        name="longitude"
                        value={addressForm.longitude}
                        onChange={handleAddressChange}
                        className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                        placeholder="85.3240"
                      />
                    </div>
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm font-medium text-amber-300 mb-1">Country *</label>
                    <select
                      name="country"
                      value={addressForm.country}
                      onChange={handleAddressChange}
                      className="w-full px-3 py-2 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Nepal">Nepal</option>
                      <option value="India">India</option>
                      <option value="USA">USA</option>
                      <option value="UK">UK</option>
                    </select>
                  </div>

                  {/* Form Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
                    >
                      {savingAddress ? '⏳ Saving...' : '✓ Save Address'}
                    </button>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="flex-1 px-4 py-2 border border-amber-700/50 text-amber-300 hover:bg-amber-900/10 rounded-lg font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-amber-900/10 border border-amber-700/50 rounded-lg p-4">
              <PaymentProviderSelector
                selectedProvider={paymentMethod}
                onSelect={setPaymentMethod}
              />
            </div>

            {/* Order Summary */}
            <div className="bg-amber-900/10 border border-amber-700/50 rounded-lg p-4">
              <h3 className="text-lg font-bold text-amber-300 mb-4">Order Items</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {cart?.items?.map((item) => (
                  <div key={item.productId || item._id} className="flex items-center justify-between text-sm text-amber-200 pb-2 border-b border-amber-700/20">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-amber-900/20 rounded overflow-hidden flex-shrink-0">
                        {item.image || item.productImage || item.thumbnail ? (
                          <img src={convertImageKey(item.image || item.productImage || item.thumbnail)} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-amber-900/30 flex items-center justify-center text-xs text-amber-500">No image</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium truncate max-w-xs">{item.title}</div>
                        <div className="text-amber-400 text-xs">Qty: {item.quantity}</div>
                      </div>
                    </div>

                    <div className="text-right text-sm text-amber-200">
                      <div className="font-medium">{formatCurrency((item.price || 0) * (item.quantity || 1), item.currency || cart.currency || 'NPR')}</div>
                      <div className="text-xs text-amber-400">{formatCurrency(item.price || 0, item.currency || cart.currency || 'NPR')} each</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar: Cart Summary + CTA */}
          <div className="md:col-span-1">
            {cart ? (
              <>
                <CartSummary cart={cart} showMismatchWarning={true} />

                {/* Place Order Button */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={processing || addresses.length === 0}
                  className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-all"
                >
                  {processing ? '⏳ Processing...' : '✓ Place Order'}
                </button>

                {/* Continue Shopping */}
                <Link
                  href="/products"
                  className="w-full mt-2 px-4 py-3 border border-amber-700/50 text-amber-300 hover:bg-amber-900/10 rounded-lg font-medium text-center transition-all block"
                >
                  Continue Shopping
                </Link>
              </>
            ) : (
              <div className="text-gray-400">Loading cart summary...</div>
            )}
          </div>
        </div>

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-amber-950 border-2 border-green-500 rounded-lg shadow-2xl max-w-md w-full p-8 text-center">
              {/* Checkmark Icon */}
              <div className="flex justify-center mb-6">
                <div className="bg-green-500 rounded-full p-4 animate-bounce">
                  <CheckCircle className="w-16 h-16 text-white" />
                </div>
              </div>

              {/* Success Message */}
              <h2 className="text-2xl font-bold text-green-400 mb-2">Order Placed!</h2>
              <p className="text-amber-200 mb-2">Your order has been successfully created.</p>
              <p className="text-amber-300 text-sm mb-6">
                Order ID: <span className="font-mono font-bold text-green-400 break-all">{successOrderId || 'Loading...'}</span>
              </p>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    window.location.href = `/orders/${successOrderId}`;
                  }}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-colors"
                >
                  View Order Details
                </button>
                <Link
                  href="/products"
                  className="block w-full px-4 py-3 bg-amber-700 hover:bg-amber-600 text-white rounded-lg font-bold text-center transition-colors"
                >
                  Continue Shopping
                </Link>
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full px-4 py-2 border border-amber-700 text-amber-300 hover:bg-amber-900/20 rounded-lg font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Wrapper to handle Suspense boundary
export default function CheckoutPage() {
  return (
    <Suspense fallback={<LoadingSkeleton count={3} />}>
      <CheckoutPageContent />
    </Suspense>
  );
}
