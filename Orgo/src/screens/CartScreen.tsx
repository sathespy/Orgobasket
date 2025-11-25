import React, { useState,useEffect, useMemo, useReducer } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RazorpayCheckout from 'react-native-razorpay';

import { COLORS, FONTS, SIZES, SPACING, SHADOWS } from '../theme';
import { CartItem, User } from '../types';
import apiClient from '../api/apiClient'; // Assuming you have cart functions here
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
  | { type: 'SET_USER'; payload: { userId: string | null; name: string; email: string; phone: string } };

const initialState: State = {
  cart: [],
  loading: true,
  userId: null,
  customerDetails: { name: '', email: '', phone: '' },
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
  const { cart, loading, userId, customerDetails } = state;

   // New: offers state
  const [offers, setOffers] = useState<Offer[]>([]);
  const [offersLoading, setOffersLoading] = useState(false);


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

            refreshCart(currentUserId); // ✅ now loads correct user cart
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
    // The backend expects the amount inside an object, not as a raw number.
    const order = await apiClient.createRazorpayOrder({
      amount: totalAmount
    });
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
        Alert.alert("Success", "Payment Successful!");
        
        // 3️⃣ Verify payment and place the final order on your backend
        const orderPayload = {
          userId,
          cartItems: cart,
          totalAmount: total,
          paymentMethod: 'online',
          paymentStatus: 'PAID',
          addressId: null, // You might want to add address selection logic
          razorpayDetails: {
            orderId: paymentData.razorpay_order_id,
            paymentId: paymentData.razorpay_payment_id,
            signature: paymentData.razorpay_signature,
          },
        };

        // This new API endpoint will handle order creation after successful payment
        await apiClient.createOrder(orderPayload);

        Alert.alert("Order Placed!", "Your order has been successfully placed.");

        refreshCart(userId); 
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
        <View style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Icon name="account-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={customerDetails.name}
              placeholder="Full Name"
            // onChangeText={(text) => ...}
            />
          </View>
          <View style={styles.inputGroup}>
            <Icon name="email-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={customerDetails.email}
              placeholder="Email Address"
              keyboardType="email-address"
            // onChangeText={(text) => ...}
            />
          </View>
          <View style={styles.inputGroup}>
            <Icon name="phone-outline" size={20} color={COLORS.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={customerDetails.phone}
              placeholder="Phone Number"
              keyboardType="phone-pad"
            // onChangeText={(text) => ...}
            />
          </View>
          {/* Add Address fields and map logic here */}
        </View>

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
});

export default CartScreen;