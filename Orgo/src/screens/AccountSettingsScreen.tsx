import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient, { updateProfile, changePassword, addMoneyToWallet } from '../api/apiClient';
import { User } from '../types';
import RazorpayCheckout from 'react-native-razorpay';

const AccountSettingsScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // State for forms
  const [editedUser, setEditedUser] = useState<Partial<User>>({});
  const [walletBalance, setWalletBalance] = useState(0);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isAddingToWallet, setIsAddingToWallet] = useState(false);
  const [walletAmount, setWalletAmount] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await apiClient.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setEditedUser(currentUser); // Initialize form with current user data
          setWalletBalance(currentUser.walletBalance ?? 0);
        } else {
          Alert.alert("Session Expired", "Please login again.");
          navigation.replace('Auth');
        }
      } catch (error) {
        console.error("Failed to load user data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const handleUpdateProfile = async () => {
    if (!user || !editedUser.name) {
      Alert.alert('Error', 'Name cannot be empty.');
      return;
    }
    try {
      // Send only the fields that can be updated
      const profileData = { name: editedUser.name, email: editedUser.email, phone: editedUser.phone };
      await updateProfile(user.id, profileData);
      Alert.alert('Success', 'Your profile has been updated.');
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Failed to update your profile.');
    }
  };

  const handlePasswordChange = async () => {
    if (!user || !oldPassword || !newPassword) {
      Alert.alert('Error', 'Please fill in all password fields.');
      return;
    }
    try {
      await changePassword(user.id, oldPassword, newPassword);
      Alert.alert('Success', 'Your password has been changed successfully.');
      setOldPassword('');
      setNewPassword('');
    } catch (error) {
      console.error('Change password error:', error);
      Alert.alert('Error', 'Failed to change password. Please check your old password.');
    }
  };

  const handleProceedToPay = async () => {
    const amount = Number(walletAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    if (!user) return;

    try {
      const orderResponse = await apiClient.createRazorpayOrder(amount);
      const { id: order_id, amount: razorpayAmount, currency } = orderResponse;

      const options = {
        description: `Add ₹${amount} to your wallet`,
        image: 'https://orgobasket.com/logo.png',
        currency: currency,
        key: 'rzp_test_RDVjVVK8kGrJzO', // Replace with your Razorpay Key ID
        amount: razorpayAmount,
        name: 'Orgo Basket',
        order_id: order_id,
        prefill: { email: user.email, contact: user.phone, name: user.name },
        theme: { color: COLORS.primary },
      };

      RazorpayCheckout.open(options)
        .then(async (data) => {
          const verificationPayload = {
            razorpay_order_id: data.razorpay_order_id,
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_signature: data.razorpay_signature,
            amount: amount,
            userId: user.id,
          };
          const verificationResponse = await addMoneyToWallet(verificationPayload);
          if (verificationResponse.success) {
            Alert.alert('Success!', `₹${amount} added to your wallet.`);
            setWalletBalance(verificationResponse.newBalance);
            setIsAddingToWallet(false); // Hide input on success
            setWalletAmount('');
          } else {
            throw new Error(verificationResponse.message || 'Payment verification failed.');
          }
        })
        .catch((error: any) => {
          if (error.code === 2) {
            Alert.alert('Payment Cancelled', 'You cancelled the payment process.');
          } else {
            Alert.alert('Payment Failed', error.description || 'Your payment was not completed.');
          }
          setIsAddingToWallet(false); // Hide input on failure/cancel
          setWalletAmount('');
        });
    } catch (error) {
      console.error('Razorpay Error:', error);
      Alert.alert('Payment Error', 'Could not initiate payment.');
      setIsAddingToWallet(false); // Hide input on error
      setWalletAmount('');
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" color={COLORS.primary} />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Update Profile Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Edit Profile</Text>
        <View style={styles.inputGroup}>
          <Icon name="account" size={20} color={COLORS.textSecondary} style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={editedUser.name}
            onChangeText={(text) => setEditedUser({ ...editedUser, name: text })}
          />
        </View>
        <View style={styles.inputGroup}>
          <Icon name="email" size={20} color={COLORS.textSecondary} style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            value={editedUser.email}
            onChangeText={(text) => setEditedUser({ ...editedUser, email: text })}
            keyboardType="email-address"
          />
        </View>
        <View style={styles.inputGroup}>
          <Icon name="phone" size={20} color={COLORS.textSecondary} style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={editedUser.phone}
            onChangeText={(text) => setEditedUser({ ...editedUser, phone: text })}
            keyboardType="phone-pad"
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>Save Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Change Password Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Change Password</Text>
        <View style={styles.inputGroup}>
          <Icon name="lock-outline" size={20} color={COLORS.textSecondary} style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Old Password"
            secureTextEntry
            value={oldPassword}
            onChangeText={setOldPassword}
          />
        </View>
        <View style={styles.inputGroup}>
          <Icon name="lock" size={20} color={COLORS.textSecondary} style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="New Password"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handlePasswordChange}>
          <Text style={styles.buttonText}>Update Password</Text>
        </TouchableOpacity>
      </View>

      {/* Wallet Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Wallet</Text>
        <View style={styles.walletInfo}>
          <Text style={styles.walletLabel}>Current Balance</Text>
          <Text style={styles.walletBalance}>₹{walletBalance.toFixed(2)}</Text>
        </View>
        
        {!isAddingToWallet ? (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: COLORS.success }]}
            onPress={() => setIsAddingToWallet(true)}>
            <Text style={styles.buttonText}>Add Money to Wallet</Text>
          </TouchableOpacity>
        ) : (
          <View>
            <View style={styles.inputGroup}>
              <Icon name="currency-inr" size={20} color={COLORS.textSecondary} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Enter Amount"
                keyboardType="numeric"
                value={walletAmount}
                onChangeText={setWalletAmount}
                autoFocus={true}
              />
            </View>
            <View style={styles.inlineButtonRow}>
              <TouchableOpacity style={[styles.inlineButton, styles.cancelButton]} onPress={() => setIsAddingToWallet(false)}>
                <Text style={[styles.buttonText, { color: COLORS.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.inlineButton, styles.proceedButton]} onPress={handleProceedToPay}>
                <Text style={styles.buttonText}>Proceed to Pay</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  cardTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icon: {
    paddingHorizontal: SPACING.md,
  },
  input: {
    flex: 1,
    height: SIZES.input,
    fontSize: FONTS.body,
    color: COLORS.text,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  inlineButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  inlineButton: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  proceedButton: {
    backgroundColor: COLORS.success,
    marginLeft: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: COLORS.divider,
    marginRight: SPACING.sm,
  },
  // Wallet Styles
  walletInfo: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.primary + '10',
    borderRadius: SIZES.radius,
    marginBottom: SPACING.lg,
  },
  walletLabel: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  walletBalance: {
    fontSize: FONTS.h1,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
});

export default AccountSettingsScreen;