import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Address, CartItem } from '../types';

const CheckoutScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cart, addr] = await Promise.all([
        apiClient.getCart(),
        apiClient.getAddresses(),
      ]);
      setCartItems(cart);
      setAddresses(addr);
      setSelectedAddress(addr.find(a => a.isDefault) || addr[0]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const discount = Math.floor(subtotal * 0.1);
    const deliveryFee = subtotal > 500 ? 0 : 40;
    return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a delivery address');
      return;
    }

    setPlacing(true);
    try {
      const { subtotal, discount, deliveryFee, total } = calculateTotal();
      const items = cartItems.map(item => ({
        id: Date.now().toString(),
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0],
        price: item.product.price,
        quantity: item.quantity,
        unit: item.product.unit,
      }));

      await apiClient.createOrder({
        items,
        subtotal,
        discount,
        deliveryFee,
        total,
        deliveryAddress: selectedAddress,
        paymentMethod: paymentMethod === 'online' ? 'Online Payment' : 'Cash on Delivery',
      });

      Alert.alert('Success', 'Order placed successfully! 🎉', [
        { text: 'View Orders', onPress: () => navigation.navigate('Orders') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const { subtotal, discount, deliveryFee, total } = calculateTotal();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
          </View>
          
          {selectedAddress ? (
            <View style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <View style={styles.addressTypeBadge}>
                  <Text style={styles.addressType}>{selectedAddress.type}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Address')}>
                  <Text style={styles.changeText}>Change</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.addressName}>{selectedAddress.name}</Text>
              <Text style={styles.addressText}>{selectedAddress.address}</Text>
              <Text style={styles.addressText}>
                {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
              </Text>
              <View style={styles.phoneContainer}>
                <Icon name="phone" size={14} color={COLORS.textSecondary} />
                <Text style={styles.addressPhone}>{selectedAddress.phone}</Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.addAddressButton}>
              <Icon name="plus" size={20} color={COLORS.primary} />
              <Text style={styles.addAddressText}>Add Delivery Address</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>💳 Payment Method</Text>
          </View>
          
          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'online' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMethod('online')}
          >
            <View style={[styles.iconContainer, paymentMethod === 'online' && styles.iconContainerSelected]}>
              <Icon name="credit-card" size={24} color={paymentMethod === 'online' ? COLORS.white : COLORS.text} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={[styles.paymentText, paymentMethod === 'online' && styles.paymentTextSelected]}>
                Online Payment
              </Text>
              <Text style={styles.paymentDesc}>UPI, Cards, Net Banking, Wallets</Text>
            </View>
            <View style={[styles.radio, paymentMethod === 'online' && styles.radioSelected]}>
              {paymentMethod === 'online' && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMethod('cod')}
          >
            <View style={[styles.iconContainer, paymentMethod === 'cod' && styles.iconContainerSelected]}>
              <Icon name="cash" size={24} color={paymentMethod === 'cod' ? COLORS.white : COLORS.text} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={[styles.paymentText, paymentMethod === 'cod' && styles.paymentTextSelected]}>
                Cash on Delivery
              </Text>
              <Text style={styles.paymentDesc}>Pay when you receive the order</Text>
            </View>
            <View style={[styles.radio, paymentMethod === 'cod' && styles.radioSelected]}>
              {paymentMethod === 'cod' && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Bill Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📝 Bill Summary</Text>
          </View>
          
          <View style={styles.billCard}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total ({cartItems.length} items)</Text>
              <Text style={styles.billValue}>₹{subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery Fee</Text>
              {deliveryFee === 0 ? (
                <Text style={[styles.billValue, { color: COLORS.success }]}>FREE 🎉</Text>
              ) : (
                <Text style={styles.billValue}>₹{deliveryFee}</Text>
              )}
            </View>
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: COLORS.success }]}>Discount (10%)</Text>
              <Text style={[styles.billValue, { color: COLORS.success }]}>-₹{discount}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.billRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>

          {deliveryFee > 0 && (
            <View style={styles.savingsNote}>
              <Icon name="information" size={16} color={COLORS.info} />
              <Text style={styles.savingsText}>
                Add items worth ₹{500 - subtotal} more to get FREE delivery
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.payText}>₹{total}</Text>
          <Text style={styles.paySubtext}>Total Amount</Text>
        </View>
        
        <TouchableOpacity
          style={[styles.placeOrderButton, placing && styles.buttonDisabled]}
          onPress={handlePlaceOrder}
          disabled={placing}
        >
          {placing ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.placeOrderText}>Place Order</Text>
              <Icon name="arrow-right" size={20} color={COLORS.white} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: COLORS.white,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  sectionHeader: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addressCard: {
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  addressTypeBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 4,
  },
  addressType: {
    fontSize: FONTS.small,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  changeText: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  addressName: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  addressText: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  addressPhone: {
    fontSize: FONTS.small,
    color: COLORS.text,
    marginLeft: 4,
    fontWeight: '600',
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: SIZES.radius,
  },
  addAddressText: {
    fontSize: FONTS.body,
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paymentOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerSelected: {
    backgroundColor: COLORS.primary,
  },
  paymentInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  paymentText: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  paymentTextSelected: {
    color: COLORS.primary,
  },
  paymentDesc: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  billCard: {
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  billLabel: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  billValue: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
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
  savingsNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.info + '15',
    borderRadius: SIZES.radius,
  },
  savingsText: {
    fontSize: FONTS.small,
    color: COLORS.info,
    marginLeft: SPACING.xs,
    flex: 1,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    ...SHADOWS.large,
  },
  totalContainer: {
    flex: 1,
  },
  payText: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  paySubtext: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  placeOrderButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  placeOrderText: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.white,
    marginRight: SPACING.xs,
  },
});

export default CheckoutScreen;