import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS, FONTS, SPACING, SIZES } from '../../theme';
import apiClient from '../../api/apiClient';

const RegisterScreen = ({ navigation }: any) => {
  const [form, setForm] = useState({
    name: '',
    dob: '',
    email: '',
    phone: '',
    altPhone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (name: string, value: string) => {
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    if (!form.name || !form.password) {
      Alert.alert('Error', 'Please fill all required fields.');
      return;
    }

    setLoading(true);
    console.log('--- Sending Registration Data to Backend ---', form);
    try {
      const response = await apiClient.register(form);
      console.log('--- Registration API Response ---', response);

      if (response.success) {
        const { otp, userId } = response.data || {};
        if (otp && userId) {
          Alert.alert('Success', 'Registration successful! Please verify your OTP.');
          navigation.navigate('OTPVerification', {
            identifier: form.email || form.phone,
            userId: userId,
            isRegistering: true,
            demoOtp: otp, // Pass OTP for demo purposes
          });
        } else {
          throw new Error('OTP or UserID not received from server.');
        }
      } else {
        Alert.alert('Registration Failed', response.message || 'Could not create account.');
      }
    } catch (error: any) {
      console.log('--- Registration API Error ---', error.message);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'An unexpected error occurred.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    name: keyof typeof form,
    placeholder: string,
    keyboardType: 'default' | 'email-address' | 'phone-pad' = 'default',
    isPassword = false,
    required = false
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{placeholder}{required && ' *'}</Text>
      <TextInput
        style={styles.input}
        placeholder={`Enter ${placeholder.toLowerCase()}`}
        placeholderTextColor={COLORS.textLight}
        value={form[name]}
        onChangeText={(value) => handleChange(name, value)}
        keyboardType={keyboardType}
        secureTextEntry={isPassword}
        autoCapitalize="none"
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Join OrgoBasket for fresh, organic produce delivered to you.
          </Text>
        </View>

        <View style={styles.form}>
          {renderInput('name', 'Full Name', 'default', false, true)}
          {renderInput('email', 'Email Address', 'email-address')}
          {renderInput('phone', 'Phone Number', 'phone-pad', false, true)}
          {renderInput('password', 'Password', 'default', true, true)}
          {renderInput('confirmPassword', 'Confirm Password', 'default', true, true)}
          {renderInput('dob', 'Date of Birth (YYYY-MM-DD)')}
          {renderInput('altPhone', 'Alternate Phone (Optional)', 'phone-pad')}
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Register & Get OTP</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
          <Text style={styles.loginLink}>
            Already have an account? <Text style={styles.loginLinkText}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  form: {
    marginBottom: SPACING.lg,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONTS.small,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '600',
  },
  input: {
    height: SIZES.input,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.body,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  button: {
    backgroundColor: COLORS.primary,
    height: SIZES.button,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  loginLink: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
  },
  loginLinkText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});

export default RegisterScreen;