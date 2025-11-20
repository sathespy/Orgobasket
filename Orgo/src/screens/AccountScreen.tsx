import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient, {
  addMoneyToWallet,
  changePassword,
  deleteAddress,
  saveAddress,
  updateProfile,
} from '../api/apiClient';
import { Address, Order, Product, User } from '../types';
import RazorpayCheckout from 'react-native-razorpay';

const AccountScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [invoices, setInvoices] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);

  // UI states
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Orders'); // Default to Orders
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedUser, setEditedUser] = useState<Partial<User>>({});

  const [editingAddress, setEditingAddress] = useState<Partial<Address> | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Order | null>(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAllData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Fetch user profile first
      const userData = await apiClient.getCurrentUser();
      if (userData) {
        setUser(userData);
        setEditedUser(userData);
        setWalletBalance(userData.walletBalance ?? 0);
      } else {
        Alert.alert("Session Expired", "Please login again to view your account.");
        navigation.replace('Auth');
        return;
      }

      // Fetch other data
      const [ordersData, addressesData, wishlistData] = await Promise.all([
        apiClient.getOrders(),
        apiClient.getAddresses(),
        apiClient.getWishlist(),
      ]);
      setOrders(ordersData || []);
      setAddresses(addressesData || []);
      setWishlist(wishlistData || []);
      // Filter paid orders for invoices
      const paidInvoices = (ordersData || []).filter((order: Order) => order.status === 'delivered' || order.paymentStatus === 'PAID');
      setInvoices(paidInvoices);
    } catch (error) {
      console.error('Failed to load account data:', error);
      Alert.alert('Error', 'Could not load your account details.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await apiClient.logout(); // Assuming this clears tokens/session
          navigation.replace('Auth');
        },
      },
    ]);
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    try {
      await updateProfile(user.id, editedUser); // This API call seems correct
      Alert.alert('Success', 'Profile updated successfully.');
      setIsEditingProfile(false);
      loadAllData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  const handleSaveAddress = async () => {
    if (!user || !editingAddress) return;
    try {
      // saveAddress seems to handle both create and update
      await saveAddress(user.id, editingAddress as Address); 
      Alert.alert('Success', 'Address saved successfully.');
      setEditingAddress(null);
      setAddingAddress(false);
      loadAllData();
    } catch (error) {
      Alert.alert('Error', 'Failed to save address.');
    }
  };

  const handleDeleteAddress = (addressId: string) => {
    if (!user) return;
    Alert.alert('Delete Address', 'Are you sure you want to remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try { // This API call seems correct
            await deleteAddress(user.id, addressId);
            Alert.alert('Success', 'Address removed.');
            loadAllData();
          } catch (error) {
            Alert.alert('Error', "Couldn't delete address.");
          }
        },
      },
    ]);
  };

  const handleAddWallet = () => {
    Alert.prompt(
      'Add Money to Wallet',
      'Enter amount in ₹',
      async (amountString) => {
        const amount = Number(amountString);
        if (!amount || amount <= 0) {
          Alert.alert('Invalid Amount', 'Please enter a valid amount.');
          return;
        }

        if (!user) {
          Alert.alert('Error', 'User not found.');
          return;
        }

        try {
          const orderResponse = await apiClient.createRazorpayOrder(amount); // Backend creates order
          const { id: order_id, amount: razorpayAmount, currency } = orderResponse;

          const options = {
            description: `Add ₹${amount} to your wallet`,
            image: 'https://orgobasket.com/logo.png', 
            currency: currency,
            key: 'rzp_test_RDVjVVK8kGrJzO', // Replace with your Razorpay Key ID
            amount: razorpayAmount,
            name: 'Orgo Basket',
            order_id: order_id,
            prefill: {
              email: user.email,
              contact: user.phone,
              name: user.name,
            },
            theme: { color: COLORS.primary },
          };

          RazorpayCheckout.open(options)
            .then(async (data) => {
              // Step 2: Verify payment and update wallet
              const verificationPayload = {
                razorpay_order_id: data.razorpay_order_id,
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_signature: data.razorpay_signature,
                amount: amount,
                userId: user.id,
              };
              const verificationResponse = await addMoneyToWallet(verificationPayload); // Backend verifies
              if (verificationResponse.success) {
                Alert.alert('Success!', `₹${amount} added to your wallet.`);
                setWalletBalance(verificationResponse.newBalance);
              } else {
                throw new Error(verificationResponse.message || 'Payment verification failed.');
              }
            })
            .catch((error: any) => {
              // Handle failure
              Alert.alert('Payment Failed', error.description || 'Your payment was not completed.');
            });
        } catch (error) {
          console.error('Razorpay Error:', error);
          Alert.alert('Payment Error', 'Could not initiate payment.');
        }
      },
      'plain-text',
      '',
      'numeric'
    );
  };

  const handleChangePassword = () => {
    let oldPassword = '';
    let newPassword = '';

    Alert.prompt(
      'Change Password',
      'Enter your old password:',
      (text) => {
        oldPassword = text;
        Alert.prompt(
          'Change Password',
          'Enter your new password:',
          async (text) => {
            newPassword = text;
            if (!user || !oldPassword || !newPassword) {
              Alert.alert('Error', 'All fields are required.');
              return;
            }
            try {
              await changePassword(user.id, oldPassword, newPassword); // This API call seems correct
              Alert.alert('Success', 'Password changed successfully.');
            } catch (error) {
              Alert.alert('Error', 'Failed to change password.');
            }
          },
          'secure-text'
        );
      },
      'secure-text'
    );
  };

  const renderProfileCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Welcome back, {user?.name} 🌱</Text>
        <Text style={styles.cardSubtitle}>Your OrgoBasket account dashboard.</Text>
      </View>
      <View style={styles.cardContent}>
        {isEditingProfile ? (
          <View>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={editedUser.name}
              onChangeText={(text) => setEditedUser({ ...editedUser, name: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={editedUser.email}
              onChangeText={(text) => setEditedUser({ ...editedUser, email: text })}
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone"
              value={editedUser.phone}
              onChangeText={(text) => setEditedUser({ ...editedUser, phone: text })}
              keyboardType="phone-pad"
            />
            <View style={styles.buttonRow}>
              <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={handleUpdateProfile}>
                <Icon name="content-save" size={16} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={() => setIsEditingProfile(false)}>
                <Icon name="close" size={16} color={COLORS.text} />
                <Text style={[styles.actionButtonText, { color: COLORS.text }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            <Text style={styles.userInfoText}>📧 {user?.email}</Text>
            <Text style={styles.userInfoText}>📞 {user?.phone}</Text>
            <View style={styles.walletContainer}>
              <Text style={styles.walletBalance}>
                <Icon name="wallet" size={20} /> ₹{walletBalance.toFixed(2)}
              </Text>
              <TouchableOpacity style={[styles.actionButton, styles.addBalanceButton]} onPress={handleAddWallet}>
                <Icon name="plus" size={16} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Add Balance</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.buttonRow}>
              <TouchableOpacity style={[styles.actionButton, styles.editButton]} onPress={() => setIsEditingProfile(true)}>
                <Icon name="pencil" size={16} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Edit Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.passwordButton]} onPress={handleChangePassword}>
                <Icon name="lock" size={16} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {['Orders', 'Addresses', 'Invoices', 'Wishlist'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.activeTab]}
          onPress={() => setActiveTab(tab)}
        >
          <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOrders = () => (
    <View>
      {orders.length === 0 ? (
        <Text style={styles.emptyText}>You haven't placed any orders yet.</Text>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.listItem}>
            <View style={styles.listItemContent}>
              <Text style={styles.listItemTitle}>Order #{order.orderId || order.id} - {order.status?.toUpperCase() || 'UNKNOWN'}</Text>
              <Text>Total: ₹{order.totalAmount}</Text>
              <Text style={styles.listItemSub}>Date: {new Date(order.orderDate).toLocaleDateString()}</Text>
            </View>
            <TouchableOpacity style={styles.viewButton} onPress={() => setSelectedOrder(order)}>
              <Icon name="eye" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </View>
  );

  const renderAddresses = () => (
    <View>
      {!addingAddress && !editingAddress && (
        <TouchableOpacity style={styles.addButton} onPress={() => {
          setAddingAddress(true);
          setEditingAddress({ address: '', city: '', state: '', pincode: '', type: 'Home' });
        }}>
          <Icon name="plus" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add New Address</Text>
        </TouchableOpacity>
      )}
      {addresses.length === 0 && !addingAddress && <Text style={styles.emptyText}>You haven't saved any addresses yet.</Text>}
      {addresses.map((addr, index) => (
        <View key={addr.id || index} style={styles.listItem}>
          <View style={styles.listItemContent}>
            <Text style={styles.listItemTitle}>{addr.type || 'Address'}</Text>
            <Text>{addr.address}, {addr.city}</Text>
            <Text>{addr.state} - {addr.pincode}</Text>
          </View>
          <View style={styles.buttonColumn}>
            <TouchableOpacity style={styles.iconButton} onPress={() => setEditingAddress(addr)}>
              <Icon name="pencil" size={20} color={COLORS.info} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => handleDeleteAddress(String(addr.id))}>
              <Icon name="delete" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderWishlist = () => (
    <View>
      {wishlist.length === 0 ? (
        <Text style={styles.emptyText}>Your wishlist is empty.</Text>
      ) : (
        wishlist.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.listItem}
            onPress={() => navigation.navigate("ProductDetail", { productId: item.id })}
          >
            <Text style={styles.listItemTitle}>{item.name}</Text>
            <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))
      )}
    </View>
  );
  const renderInvoices = () => {
    return (
      <View>
        {invoices.length === 0 ? (
          <Text style={styles.emptyText}>No invoices available.</Text>
        ) : (
          invoices.map((inv, index) => (
            <View key={inv.id || index} style={styles.listItem}>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>Invoice #{inv.orderId || inv.id}</Text>
                <Text>Total: ₹{inv.totalAmount}</Text>
                <Text style={styles.listItemSub}>Date: {new Date(inv.orderDate).toLocaleDateString()}</Text>
              </View>
              <TouchableOpacity style={styles.viewButton} onPress={() => setSelectedInvoice(inv)}>
                <Icon name="eye" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    );
  };

  const renderAddressModal = () => (
    <Modal
      visible={!!editingAddress}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setEditingAddress(null)}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{addingAddress ? 'Add Address' : 'Edit Address'}</Text>
          <TextInput
            style={styles.input}
            placeholder="Address Line"
            value={editingAddress?.address || ''}
            onChangeText={(text) => setEditingAddress({ ...editingAddress, address: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="City"
            autoCapitalize="words"
            value={editingAddress?.city}
            onChangeText={(text) => setEditingAddress({ ...editingAddress, city: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="State"
            value={editingAddress?.state}
            autoCapitalize="words"
            onChangeText={(text) => setEditingAddress({ ...editingAddress, state: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Pincode"
            value={editingAddress?.pincode}
            onChangeText={(text) => setEditingAddress({ ...editingAddress, pincode: text })}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="Address Type (Home, Work)"
            autoCapitalize="words"
            value={editingAddress?.type || ''} // Ensure type is a string for TextInput
            onChangeText={(text) => setEditingAddress({ ...editingAddress, type: text as 'Home' | 'Work' | 'Other' })}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={handleSaveAddress}>
              <Text style={styles.actionButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={() => {
              setEditingAddress(null);
              setAddingAddress(false);
            }}>
              <Text style={[styles.actionButtonText, { color: COLORS.text }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

  const renderDetailModal = (order: Order | null, title: string, onClose: () => void) => (
    <Modal visible={!!order} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.detailModalContainer}>
        <Text style={styles.modalTitle}>{title}</Text>
        <ScrollView>
          {order && Object.entries(order).map(([key, value]) => {
            if (typeof value === 'object' && value !== null) {
              return null; // Skip objects for this simple view
            }
            return (
              <View key={key} style={styles.detailRow}>
                <Text style={styles.detailKey}>{key.replace(/([A-Z])/g, ' $1').toUpperCase()}</Text>
                <Text style={styles.detailValue}>{String(value)}</Text>
              </View>
            );
          })}
        </ScrollView>
        <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={onClose}>
          <Text style={styles.actionButtonText}>Close</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.primary} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Account</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Icon name="logout" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderProfileCard()}
        {renderTabs()}
        <View style={styles.tabContent}>
          {activeTab === 'Orders' && renderOrders()}
          {activeTab === 'Addresses' && renderAddresses()}
          {activeTab === 'Invoices' && renderInvoices()}
          {activeTab === 'Wishlist' && renderWishlist()}
        </View>
      </ScrollView>
      {renderAddressModal()}
      {renderDetailModal(selectedOrder, 'Order Details', () => setSelectedOrder(null))}
      {renderDetailModal(selectedInvoice, 'Invoice Details', () => setSelectedInvoice(null))}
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
  scrollContent: { padding: SPACING.md },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.medium,
    marginBottom: SPACING.lg,
  },
  cardHeader: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  cardTitle: { fontSize: FONTS.h4, fontWeight: 'bold', color: COLORS.primary },
  cardSubtitle: { fontSize: FONTS.small, color: COLORS.textSecondary, marginTop: 4 },
  cardContent: { padding: SPACING.md },
  userInfoText: { fontSize: FONTS.body, color: COLORS.text, marginBottom: 8 },
  walletContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginVertical: SPACING.sm,
  },
  walletBalance: { fontSize: FONTS.h4, fontWeight: 'bold', color: COLORS.primary },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: SPACING.md, gap: SPACING.sm },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius,
  },
  actionButtonText: { color: COLORS.white, fontWeight: 'bold', marginLeft: SPACING.xs },
  addBalanceButton: { backgroundColor: COLORS.success },
  editButton: { backgroundColor: COLORS.info },
  passwordButton: { backgroundColor: COLORS.warning },
  saveButton: { backgroundColor: COLORS.primary, flex: 1, justifyContent: 'center' },
  cancelButton: { backgroundColor: COLORS.divider, flex: 1, justifyContent: 'center' },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    ...SHADOWS.small,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    padding: SPACING.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  tabText: { fontSize: FONTS.body, color: COLORS.textSecondary, fontWeight: '600' },
  activeTabText: { color: COLORS.primary },
  tabContent: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, padding: SPACING.xl },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  listItemContent: { flex: 1 },
  listItemTitle: { fontSize: FONTS.body, fontWeight: 'bold', color: COLORS.text },
  listItemSub: { fontSize: FONTS.small, color: COLORS.textSecondary, marginTop: 4 },
  viewButton: { padding: SPACING.sm },
  iconButton: { padding: SPACING.xs },
  buttonColumn: { justifyContent: 'space-around' },
  addButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
  },
  addButtonText: { color: COLORS.white, fontWeight: 'bold', marginLeft: SPACING.sm },
  input: {
    height: SIZES.input,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.body,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    ...SHADOWS.large,
  },
  modalTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  detailModalContainer: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  detailKey: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: FONTS.body,
    color: COLORS.text,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
});

export default AccountScreen;