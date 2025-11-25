import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Order } from '../types';

const OrderDetailScreen = ({ route }: any) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, []);

  const loadOrder = async () => {
    try {
      const data = await apiClient.getOrderById(orderId);
      setOrder(data);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return COLORS.success;
      case 'shipped': return COLORS.info;
      case 'processing': return COLORS.warning;
      case 'cancelled': return COLORS.error;
      default: return COLORS.textSecondary;
    }
  };

  if (loading || !order) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Order Header */}
      <View style={styles.header}>
        <View style={styles.orderIdContainer}>
          <Text style={styles.orderLabel}>Order ID</Text>
          <Text style={styles.orderNumber}>#{order.orderId || order.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.paymentStatus) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(order.paymentStatus) }]}>
            {order.paymentStatus?.toUpperCase() || 'UNKNOWN'}
          </Text>
        </View>
      </View>

      <View style={styles.dateContainer}>
        <Icon name="calendar" size={16} color={COLORS.textSecondary} />
        <Text style={styles.dateText}>
          Placed on {new Date(order.orderDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Text>
      </View>

      {/* Order Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📦 Order Items</Text>
        {order.items.map((item, index) => (
          <View key={item.id} style={styles.itemCard}>
            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemUnit}>{item.name || item.unit}</Text>
              <View style={styles.itemPriceRow}>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
              </View>
            </View>
            <Text style={styles.itemTotal}>₹{item.price * item.quantity}</Text>
          </View>
        ))}
      </View>

      {/* Bill Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 Bill Details</Text>
        <View style={styles.billCard}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>₹{order.subtotal || order.totalAmount}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>₹{order.deliveryFee || 0}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: COLORS.success }]}>Discount</Text>
            <Text style={[styles.billValue, { color: COLORS.success }]}>-₹{order.discount || 0}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{order.totalAmount}</Text>
          </View>
        </View>
      </View>

      {/* Delivery Address */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
        <View style={styles.addressCard}>
          <Text style={styles.addressName}>{order.customerName}</Text>
          <Text style={styles.addressText}>{order.address}</Text>
          <Text style={styles.addressText}>
            {order.city} - {order.zipCode}
          </Text>
          <View style={styles.phoneContainer}>
            <Icon name="phone" size={14} color={COLORS.textSecondary} />
            <Text style={styles.phoneText}>{order.customerName}</Text>
          </View>
        </View>
      </View>

      {/* Payment Method */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💳 Payment Method</Text>
        <View style={styles.paymentCard}>
          <Icon name={order.paymentMethod === 'Cash on Delivery' ? 'cash' : 'credit-card'} 
                size={24} color={COLORS.primary} />
          <Text style={styles.paymentText}>{order.paymentMethod}</Text>
        </View>
      </View>
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  orderIdContainer: {
    flex: 1,
  },
  orderLabel: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: SIZES.radius,
  },
  statusText: {
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    paddingTop: 0,
    marginBottom: SPACING.sm,
  },
  dateText: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.sm,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.white,
  },
  itemInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  itemUnit: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: SPACING.sm,
  },
  itemQty: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
  },
  itemTotal: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    alignSelf: 'center',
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
  addressCard: {
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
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
  phoneText: {
    fontSize: FONTS.small,
    color: COLORS.text,
    fontWeight: '600',
    marginLeft: 4,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
  },
  paymentText: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },
});

export default OrderDetailScreen;