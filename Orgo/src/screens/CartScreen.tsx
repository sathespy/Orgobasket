import React, { useState, useEffect, useMemo, useReducer } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  FlatList,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RazorpayCheckout from 'react-native-razorpay';

import { COLORS, FONTS, SIZES, SPACING, SHADOWS } from '../theme';
import { Address, CartItem, User } from '../types';
import apiClient, { saveAddress } from '../api/apiClient'; // Assuming you have cart functions here
import axiosInstance from '../api/axiosInstance';

// State Management with useReducer (similar to your web code)
type State = {
  cart: any[];
  loading: boolean;
  userId: string | null;
  customerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  addresses: Address[];
  selectedAddress: Address | null;
};

// Offer type used for special offers
type Offer = {
  variantId: any;
  productId: any;
  id: number;
  productName: string;
  variantName?: string;
  actualPrice: number;
  offerPrice: number;
  minCartValue: number;
  imageUrl?: string;
};

type Action =
  | { type: 'SET_CART'; payload: any[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: { userId: string | null; name: string; email: string; phone: string } }
  | { type: 'SET_ADDRESSES'; payload: Address[] }
  | { type: 'SET_SELECTED_ADDRESS'; payload: Address | null };

const initialState: State = {
  cart: [],
  loading: true,
  userId: null,
  customerDetails: { name: '', email: '', phone: '' },
  addresses: [],
  selectedAddress: null,
};

function cartReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, cart: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_USER':
      return {
        ...state,
        userId: action.payload.userId,
        customerDetails: {
          name: action.payload.name,
          email: action.payload.email,
          phone: action.payload.phone,
        },
      };
    case 'SET_ADDRESSES':
      return { ...state, addresses: action.payload };
    case 'SET_SELECTED_ADDRESS':
      return { ...state, selectedAddress: action.payload };
    default:
      return state;
  }
}

const baseUrl = axiosInstance.defaults.baseURL;

const getImageUrl = (img?: string): string => {

  if (!img) return "https://via.placeholder.com/400";

  // Already full URL
  if (img.startsWith("http")) return img;
  if (img.startsWith("/uploads/")) {
    return `${baseUrl}${img}`;
  }

  // fallback
  return `${baseUrl}/file/download/${img}`;
};


const CartItemCard = ({ item, onDecrease, onIncrease, onRemove }: any) => {
  return (
    <View style={styles.card}>
      <Image source={{ uri: item.image || 'https://via.placeholder.com/100' }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{item.name}</Text>
          <TouchableOpacity onPress={() => onRemove(item.id)}>
            <Icon name="trash-can-outline" size={22} color={COLORS.error} />
          </TouchableOpacity>
        </View>
        <Text style={styles.itemCategory}>{item.category}</Text>
        <View style={styles.itemFooter}>
          <Text style={styles.itemPrice}>₹{item.price.toLocaleString()}</Text>
          <View style={styles.quantityControl}>
            <TouchableOpacity
              onPress={() => onDecrease(item.id)}
              disabled={item.quantity <= 1}
              style={styles.quantityButton}>
              <Icon name="minus" size={18} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <TouchableOpacity onPress={() => onIncrease(item.id)} style={styles.quantityButton}>
              <Icon name="plus" size={18} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <Text style={styles.itemTotalPrice}>₹{(item.price * item.quantity).toLocaleString()}</Text>
        </View>
      </View>
    </View>
  );
};


const CartScreen = () => {
  const navigation = useNavigation();
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { cart, loading, userId, customerDetails, addresses, selectedAddress } = state;

   // New: offers state
  const [offers, setOffers] = useState<Offer[]>([]);
  const [offersLoading, setOffersLoading] = useState(false);

  // State for address modals
  const [isAddressListVisible, setIsAddressListVisible] = useState(false);
  const [isAddressFormVisible, setIsAddressFormVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Partial<Address> | null>(null);




  const refreshCart = async (currentUserId: string) => {
    if (!state.loading) dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const cartData = await apiClient.getCart(); // Use the real API call
      const formattedCart = (cartData || []).map((item: any) => ({
        id: item.id,                     // cartItemId
        productId: item.productId,
        variantId: item.variant?.id,     // <-- ADD THIS
        name: `${item.productName} ${item.variant?.variantName ? `(${item.variant.variantName})` : ''}`,
        price: Number(item.unitPrice || 0),
        quantity: Number(item.quantity || 1),
        image: item.variant?.images?.[0]
          ? getImageUrl(item.variant.images[0])
          : "https://via.placeholder.com/400",
        category: item.categoryName || 'Product',
      }));

      dispatch({ type: 'SET_CART', payload: formattedCart });
    } catch (error) {
      console.error('Failed to refresh cart:', error);
      Alert.alert('Error', 'Could not load your cart.');
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const refreshAddresses = async (currentUserId: string) => {
    try {
      const addressesData = await apiClient.getAddresses();
      dispatch({ type: 'SET_ADDRESSES', payload: addressesData });

      // Auto-select an address if none is selected
      if (!selectedAddress && addressesData.length > 0) {
        const defaultAddress = addressesData.find(a => a.isDefault) || addressesData[0];
        dispatch({ type: 'SET_SELECTED_ADDRESS', payload: defaultAddress });
      }
    } catch (error) {
      console.error('Failed to refresh addresses:', error);
      Alert.alert('Error', 'Could not load your addresses.');
    }
  };

// fetch offers
 const fetchOffers = async () => {
  console.log("🚀 Fetching special offers...");
  setOffersLoading(true);

  try {
    const data = await apiClient.getSpecialOffers();
    console.log("📦 Raw Special Offers API Response:", data);

    const normalized = (data || []).map((o: any) => {
      console.log("🔍 Normalizing offer:", o);

      const offer: Offer = {
        id: o.id,
        productName: o.productName || o.product?.name || 'Offer Product',
        variantName: o.variantName || (o.variant ? o.variant.variantName : '') || '',
        actualPrice: Number(o.actualPrice ?? o.mrp ?? 0),
        offerPrice: Number(o.offerPrice ?? o.price ?? 0),
        minCartValue: Number(o.minCartValue ?? o.minCart ?? 0),
        imageUrl: o.imageUrl || o.image || (o.variant?.images?.[0] ?? null),
        productId: o.productId || o.product?.id,
        variantId: o.variantId || o.variant?.id,
      };
      return offer;
    });

    console.log("✅ Normalized Offers:", normalized);

    setOffers(normalized);
  } catch (err) {
    console.error("❌ Failed to load offers:", err);
  } finally {
    setOffersLoading(false);
  }
};



  useFocusEffect(
    React.useCallback(() => {
      const initialize = async () => {

        const userJson = await AsyncStorage.getItem('user');

        if (userJson) {
          const user = JSON.parse(userJson);
          const currentUserId = user?.id; // ✅ FIXED (use correct ID)

          if (currentUserId) {
            dispatch({
              type: 'SET_USER',
              payload: {
                userId: currentUserId,
                name: user.name || '',   // ✅ FIXED
                email: user.email || '', // ✅ FIXED
                phone: user.phone || '', // ✅ FIXED
              },
            });

            refreshCart(currentUserId);
            refreshAddresses(currentUserId);
          }
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
         fetchOffers();
      };

      initialize();
    }, [])
  );

  const handleDecreaseQty = async (id: string) => {
    const item = cart.find((i) => i.id === id);
    if (!item || !userId) return;
    const nextQty = Math.max(1, item.quantity - 1);
    await apiClient.updateCartItem(String(id), nextQty);
    refreshCart(userId);
  };

  const handleIncreaseQty = async (id: string) => {
    const item = cart.find((i) => i.id === id);
    if (!item || !userId) return;
    const nextQty = item.quantity + 1;
    await apiClient.updateCartItem(String(id), nextQty);
    refreshCart(userId);
  };

  const handleRemoveItem = async (id: string) => {
    if (!userId) return;
    await apiClient.removeFromCart(String(id));
    refreshCart(userId);
  };

   // claim offer
  const claimOffer = async (offer: Offer) => {
    if (!userId) {
      Alert.alert('Login required', 'Please login to claim offers.');
      return;
    }

    // Check if an offer has already been claimed
    const offerProductIds = new Set(offers.map(o => o.productId));
    const hasClaimedOffer = cart.some(cartItem => offerProductIds.has(cartItem.productId));

    if (hasClaimedOffer) {
      Alert.alert(
        'Offer Limit Reached',
        'You can only claim one special offer at a time. Please remove the existing offer from your cart to claim a new one.'
      );
      return;
    }

    // Validate if cart value is sufficient for the offer
    if (subtotal < offer.minCartValue) {
      Alert.alert(
        'Cart Value Too Low',
        `Your cart total is ₹${subtotal}, but you need ₹${offer.minCartValue} to claim this offer. Add more items to unlock!`
      );
      return;
    }
    try {
      // Instead of a separate claim endpoint, we add the offer product directly to the cart.
      // The backend will handle applying the special offer price during checkout.
      const offerProductId = offer.productId;
      const offerVariantId = offer.variantId;
      const offerQuantity = 1; // Offers are typically for a single quantity

      if (!offerProductId || !offerVariantId) {
        throw new Error("Offer product details are missing.");
      }
      await apiClient.addToCart(Number(userId), offerProductId, offerVariantId, offerQuantity);

      Alert.alert(
        'Yay! Offer Claimed!',
        `You've successfully claimed ${offer.productName}. Continue shopping or proceed to checkout.`
      );
      // refresh both cart and offers
      await Promise.all([refreshCart(userId), fetchOffers()]);
      // optional: navigate to cart screen or show success
    } catch (err: any) {
      console.error('Claim offer failed:', err);
      const msg = err?.response?.data?.message || err?.message || 'Could not claim the offer.';
      Alert.alert('Error', msg);
    }
  };

  const RAZORPAY_TEST_KEY = "rzp_test_RjtG746cbceziJ";

const startPayment = async () => {
  if (!selectedAddress) { Alert.alert("Address Missing", "Please select or add a delivery address."); return; }
  try {
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    if (cart.length === 0) {
      Alert.alert("Error", "Cart is empty");
      return;
    }

    const totalAmount = total; // original price in INR

    console.log("🚀 Calling API: createRazorpayOrder", { amount: totalAmount });

    // 1️⃣ Create order on backend
    const order = await apiClient.createRazorpayOrder(totalAmount);
    console.log("ORDER CREATED:", order);

    const options = {
      description: "Orgo Basket Order",
      image: "https://razorpay.com/favicon.png",
      currency: "INR",
      key: RAZORPAY_TEST_KEY,
      amount: Number(order.amount), // original amount in INR
      name: "Orgo Basket",
      order_id: order.id,
      prefill: {
        name: customerDetails.name,
        email: customerDetails.email,
        contact: customerDetails.phone,
      },
      theme: { color: "#53a20e" },
    };

    // 2️⃣ Open Razorpay Checkout
    RazorpayCheckout.open(options)
      .then(async (paymentData) => {
        console.log("PAYMENT SUCCESS:", paymentData);
        
        // 3️⃣ Construct the final order payload to match the backend DTO
        const orderPayload = {
          userId,
          // Enrich items array to match backend DTO
          items: cart.filter(item => item.variantId != null).map(item => ({
            id: item.id, // cartItemId
            name: item.name,
            variantId: item.variantId,
            price: item.price,
            quantity: item.quantity,
          })),
          // Customer and Address details (flattened)
          name: customerDetails.name,
          email: customerDetails.email,
          phone: customerDetails.phone,
          address: selectedAddress?.addressLine,
          city: selectedAddress?.city,
          zipCode: selectedAddress?.pincode,
          // Payment details (flattened)
          total: total,
          amountPaid: total, // Assuming total amount is paid
          paymentMethod: 'online',
          paymentStatus: 'PAID',
          orderStatus: 'PENDING', // Use 'PENDING' as it's a more standard enum value for new orders
          paymentId: paymentData.razorpay_payment_id,
          orderIdRazorpay: paymentData.razorpay_order_id,
        };

        // This new API endpoint will handle order creation after successful payment
        const res = await apiClient.createOrder(orderPayload); // Changed from placeOrder to createOrder

        Alert.alert(
          "Order Successful",
          `Order ID: ${res.orderId}\nOrgoCoins Earned: ${res.orgoCoin}`,
          [
            { text: 'View My Orders', onPress: () => navigation.navigate('Orders' as never) }
          ]
        );

        // Clear the cart after successful order placement
        await apiClient.clearCart();
        
        navigation.navigate('Orders' as never);
      })
      .catch((error: any) => {
        console.log("PAYMENT FAILED:", error);
        Alert.alert(
          "Payment Failed",
          error?.description || "Payment was not completed"
        );
      });
  } catch (err) {
    console.log("RAZORPAY ERROR:", err);
    Alert.alert("Error", "Something went wrong starting payment");
  }
};

  const handleSaveAddress = async () => {
    if (!userId || !editingAddress) return;
    try {
      await saveAddress(userId, editingAddress as Address);
      Alert.alert('Success', 'Address saved successfully.');
      setIsAddressFormVisible(false);
      setEditingAddress(null);
      // Refresh addresses and auto-select the new one
      await refreshAddresses(userId);
      setIsAddressListVisible(false); // Close the list modal too
    } catch (error) {
      console.error('Save address error:', error);
      Alert.alert('Error', 'Failed to save address.');
    }
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const deliveryFee = 0; // Or calculate based on logic
  const total = subtotal + deliveryFee;

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.primary} />;
  }

  if (!userId || cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="cart-off" size={80} color={COLORS.divider} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          {userId ? 'Start shopping to add items.' : 'Login to see your cart or add items.'}
        </Text>
        <TouchableOpacity style={styles.shopButton} onPress={() => (navigation as any).navigate('Main', { screen: 'Home' })}>
          <Text style={styles.shopButtonText}>Start Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shopping & Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Your Items</Text>
        {cart.map((item) => (
          <CartItemCard
            key={item.id}
            item={item}
            onDecrease={handleDecreaseQty}
            onIncrease={handleIncreaseQty}
            onRemove={handleRemoveItem}
          />
        ))}

         {/* ===== Special Offers Section ===== */}
        <View style={{ marginTop: SPACING.lg }}>
          <Text style={[styles.sectionTitle, { marginBottom: SPACING.sm }]}>Special Offers</Text>

          {offersLoading ? (
            <ActivityIndicator size="small" style={{ marginVertical: SPACING.md }} />
          ) : offers.length === 0 ? (
            <Text style={{ color: COLORS.textSecondary, marginBottom: SPACING.md }}>No special offers available.</Text>
          ) : (
            offers.map((offer) => {
               console.log("🔍 Offer Item:", {
    id: offer.id,
    productName: offer.productName,
    variantName: offer.variantName,
    imageUrl: offer.imageUrl,
    offerPrice: offer.offerPrice,
    actualPrice: offer.actualPrice,
    minCartValue: offer.minCartValue,
    eligible: subtotal >= offer.minCartValue
  });

              const eligible = subtotal >= offer.minCartValue;
              return (
                <View key={offer.id} style={styles.offerCard}>
                 <Image source={{ uri: getImageUrl(offer.imageUrl ?? '') }} style={styles.offerImage} />

                  <View style={styles.offerDetails}>
                    <Text style={styles.offerProductName}>{offer.productName}</Text>
                    {offer.variantName ? <Text style={styles.offerVariantName}>{offer.variantName}</Text> : null}
                    <View style={styles.priceContainer}>
                      <Text style={styles.offerPrice}>₹{offer.offerPrice}</Text>
                      <Text style={styles.actualPrice}>₹{offer.actualPrice}</Text>
                    </View>
                    <Text style={styles.minCartText}>Min cart: ₹{offer.minCartValue}</Text>

                    {eligible ? (
                      <TouchableOpacity style={styles.claimButton} onPress={() => claimOffer(offer)}>
                        <Text style={styles.claimButtonText}>Claim Offer</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.unlockText}>Add ₹{Math.max(0, offer.minCartValue - subtotal)} to unlock</Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        <Text style={styles.sectionTitle}>Delivery Details</Text>
        {selectedAddress ? (
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressType}>{selectedAddress.type || 'Home'}</Text>
              <TouchableOpacity onPress={() => setIsAddressListVisible(true)}>
                <Text style={styles.changeText}>Change</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.addressLine}>{selectedAddress.addressLine}</Text>
            <Text style={styles.addressLine}>
              {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
            </Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.addAddressButton} onPress={() => {
            setEditingAddress({});
            setIsAddressFormVisible(true);
          }}>
            <Icon name="plus-circle-outline" size={22} color={COLORS.primary} />
            <Text style={styles.addAddressText}>Add a Delivery Address</Text>
          </TouchableOpacity>
        )}

        {/* Address List Modal */}
        <Modal
          visible={isAddressListVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsAddressListVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select an Address</Text>
              <FlatList
                data={addresses}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.modalAddressItem,
                      selectedAddress?.id === item.id && styles.modalAddressItemSelected
                    ]}
                    onPress={() => {
                      dispatch({ type: 'SET_SELECTED_ADDRESS', payload: item });
                      setIsAddressListVisible(false);
                    }}
                  >
                    <Text style={styles.modalAddressType}>{item.type}</Text>
                    <Text style={styles.modalAddressLine}>{item.addressLine}</Text>
                    <Text style={styles.modalAddressLine}>{item.city}, {item.pincode}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity
                style={styles.modalAddNewButton}
                onPress={() => {
                  setIsAddressListVisible(false);
                  setEditingAddress({});
                  setIsAddressFormVisible(true);
                }}
              >
                <Icon name="plus" size={20} color={COLORS.white} />
                <Text style={styles.modalAddNewButtonText}>Add New Address</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setIsAddressListVisible(false)}>
                <Text style={styles.modalCloseButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Add/Edit Address Form Modal */}
        <Modal
          visible={isAddressFormVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsAddressFormVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContainer}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editingAddress?.id ? 'Edit Address' : 'Add New Address'}
              </Text>
              <View style={styles.inputGroup}>
                <Icon name="account-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  value={editingAddress?.name || customerDetails.name}
                  onChangeText={(text) => setEditingAddress({ ...editingAddress, name: text })}
                />
              </View>
              <View style={styles.inputGroup}>
                <Icon name="phone-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Phone Number"
                  value={editingAddress?.phone || customerDetails.phone}
                  onChangeText={(text) => setEditingAddress({ ...editingAddress, phone: text })}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={styles.inputGroup}>
                <Icon name="map-marker-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Address Line (House No, Street)"
                  value={editingAddress?.addressLine || ''}
                  onChangeText={(text) => setEditingAddress({ ...editingAddress, addressLine: text })}
                />
              </View>
              <View style={styles.inputGroup}>
                <Icon name="map-marker-radius-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="City"
                  value={editingAddress?.city || ''}
                  onChangeText={(text) => setEditingAddress({ ...editingAddress, city: text })}
                />
              </View>
              <View style={{ flexDirection: 'row', gap: SPACING.md }}>
                <View style={[styles.inputGroup, { flex: 1, marginBottom: 0 }]}>
                  <Icon name="map" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="State"
                    value={editingAddress?.state || ''}
                    onChangeText={(text) => setEditingAddress({ ...editingAddress, state: text })}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginBottom: 0 }]}>
                  <Icon name="pound" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Pincode"
                    value={editingAddress?.pincode || ''}
                    onChangeText={(text) => setEditingAddress({ ...editingAddress, pincode: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.addressTypeContainer}>
                {['Home', 'Work', 'Other'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.addressTypeButton,
                      editingAddress?.type === type && styles.addressTypeButtonActive,
                    ]}
                    onPress={() => setEditingAddress({ ...editingAddress, type: type as any })}
                  >
                    <Text style={[styles.addressTypeButtonText, editingAddress?.type === type && { color: COLORS.white }]}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsAddressFormVisible(false)}
                >
                  <Text style={[styles.modalButtonText, { color: COLORS.text }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSaveAddress}
                >
                  <Text style={styles.modalButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>
              {deliveryFee > 0 ? `₹${deliveryFee.toLocaleString()}` : 'Free'}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total.toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.checkoutButton} onPress={startPayment}>

          <Text style={styles.checkoutButtonText}>Proceed to Payment</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.backgroundGray },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.small,
  },
  headerTitle: { fontSize: FONTS.h3, fontWeight: 'bold', color: COLORS.text },
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: SPACING.lg,
  },
  // Empty Cart Styles
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
  },
  emptyTitle: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  shopButton: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: SIZES.radius,
  },
  shopButtonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  // Cart Item Card
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: SIZES.radius,
    marginRight: SPACING.md,
  },
  itemDetails: { flex: 1, justifyContent: 'space-between' },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  itemCategory: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  itemPrice: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
  },
  quantityButton: {
    padding: SPACING.xs,
  },
  quantityText: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingHorizontal: SPACING.md,
  },
  itemTotalPrice: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    minWidth: 60,
    textAlign: 'right',
  },
  // Offers
  offerCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
    overflow: 'hidden',
  },
  offerImage: {
    width: 100,
    height: 100,
    borderRadius: SIZES.radius,
    marginRight: SPACING.md,
  },
  offerDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  offerProductName: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  offerVariantName: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  offerPrice: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.success,
    marginRight: SPACING.sm,
  },
  actualPrice: {
    fontSize: FONTS.small,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  minCartText: {
    fontSize: FONTS.tiny,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  claimButton: {
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  claimButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  unlockText: {
    fontSize: FONTS.small,
    color: COLORS.warning,
    fontWeight: '600',
    marginTop: SPACING.sm,
  },
  // Form
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    height: SIZES.input,
    fontSize: FONTS.body,
    color: COLORS.text,
  },
  // Summary
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    ...SHADOWS.small,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
  },
  totalLabel: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  checkoutButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: COLORS.white,
    fontSize: FONTS.h4,
    fontWeight: 'bold',
  },
  // Address Styles
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    ...SHADOWS.small,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  addressType: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  changeText: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  addressLine: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: SIZES.radius,
  },
  addAddressText: {
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderTopLeftRadius: SIZES.radius * 2,
    borderTopRightRadius: SIZES.radius * 2,
  },
  modalTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  modalAddressItem: {
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
  },
  modalAddressItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  modalAddressType: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  modalAddressLine: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
  },
  modalAddNewButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  modalAddNewButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    marginLeft: SPACING.sm,
  },
  addressTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: SPACING.lg,
  },
  addressTypeButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addressTypeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  addressTypeButtonText: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modalCloseButton: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    marginLeft: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: COLORS.divider,
    marginRight: SPACING.sm,
  },
  modalButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});

export default CartScreen;