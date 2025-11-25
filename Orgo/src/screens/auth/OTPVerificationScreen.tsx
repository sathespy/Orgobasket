import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { COLORS, FONTS, SPACING, SIZES } from '../../theme';
import apiClient from '../../api/apiClient'; 

const OTPVerificationScreen = ({ route, navigation }: any) => {
  // identifier can be email or phone
  const { identifier, userId, isRegistering, demoOtp } = route.params;
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every(digit => digit !== '') && index === 5) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (otpCode?: string) => {
    const otpValue = otpCode || otp.join('');
    
    if (otpValue.length !== 6) {
      Alert.alert('Error', 'Please enter complete OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.verifyOTP(identifier, otpValue);
      
      if (response.success) {
        if (isRegistering && userId) {
          await apiClient.addWalletBonus(userId, 100);
          Alert.alert(
            'Welcome! 🎉',
            'Your account is verified and a ₹100 bonus has been added to your wallet!',
            [{ text: 'Login Now', onPress: () => navigation.replace('Login') }]
          );
        } else {
          // Handle other OTP flows if any (e.g., password reset)
          Alert.alert('Success', 'OTP Verified!', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
        }
      }
      else {
        Alert.alert('Error', 'Invalid OTP. Please try again.');
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setTimer(30);
    try {
      // Re-use the login/send-otp endpoint to resend the code
      await apiClient.login(identifier);
      Alert.alert('Success', 'OTP resent successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to resend OTP');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>📱</Text>
        <Text style={styles.title}>Verify Phone Number</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to{'\n'}
          <Text style={styles.phone}>{identifier}</Text>
        </Text>

        {/* Display Demo OTP if available */}
        {demoOtp && (
          <Text style={styles.demoOtpText}>
            (For Demo) Your OTP is: {demoOtp}
          </Text>
        )}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
        <TextInput
  key={index}
  ref={(ref) => {
    inputRefs.current[index] = ref; // assign it
  }}
              style={[
                styles.otpInput,
                digit && styles.otpInputFilled,
              ]}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        {timer > 0 ? (
          <Text style={styles.timer}>Resend OTP in {timer}s</Text>
        ) : (
          <TouchableOpacity onPress={handleResend}>
            <Text style={styles.resendText}>Resend OTP</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={() => handleVerify()}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.changeNumber}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.changeNumberText}>Change Phone Number</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    flex: 1,
    padding: SPACING.xl,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 60,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 24,
  },
  phone: {
    fontWeight: 'bold',
    color: COLORS.text,
  },
  demoOtpText: {
    textAlign: 'center',
    color: COLORS.primary,
    fontSize: FONTS.body,
    marginBottom: SPACING.md,
    fontWeight: 'bold',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  otpInput: {
    width: 50,
    height: 56,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    textAlign: 'center',
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    backgroundColor: COLORS.backgroundGray,
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  timer: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  resendText: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: SPACING.lg,
  },
  button: {
    backgroundColor: COLORS.primary,
    height: SIZES.button,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  changeNumber: {
    padding: SPACING.sm,
    alignItems: 'center',
  },
  changeNumberText: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default OTPVerificationScreen;