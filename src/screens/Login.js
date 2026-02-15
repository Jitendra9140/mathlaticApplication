

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon6 from 'react-native-vector-icons/FontAwesome6';
import { useTranslation } from 'react-i18next';
import AuthHeader from '../components/AuthHeader';
import { wp, hp, normalizeFont } from '../utils/Responsive';
import { AuthContext } from '../context/AuthProvider';

const { width, height } = Dimensions.get('window');

export default function Login() {
  const insets = useSafeAreaInsets();
  const passwordInputRef = useRef(null);
  const navigation = useNavigation();
  const { login } = React.useContext(AuthContext);
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loginError, setLoginError] = useState('');

  // ✅ Check if already logged in or handle initial focus
  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        // Option to auto-navigate to Home if token exists
        // navigation.navigate('Home');
      }
    };
    checkLogin();
  }, []);

  // ✅ Validate Email helper
  const validateEmail = (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setEmailError(t('errors.requiredField'));
      return;
    }

    if (!validateEmail(email.trim())) {
      setEmailError(t('auth.invalidEmail'));
      return;
    }

    setEmailError("");

    try {
      const response = await fetch(
        "http://43.204.167.118:3000/api/auth/sendForgotPassOtp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: t('auth.otpSent'),
          text2: t('auth.otpSentMessage'),
        });

        navigation.navigate("ForgetPassword", { email });
      } else {
        Toast.show({
          type: "error",
          text1: t('common.failed'), // Check if exists, else "Failed"
          text2: result.message || t('errors.somethingWentWrong'),
        });
      }
    } catch (error) {
      console.error(error);
      Toast.show({
        type: "error",
        text1: t('errors.networkError'),
        text2: t('notifications.tryAgainLater'),
      });
    }
  };


  const handleLogin = async () => {
    let valid = true;

    if (email.trim() === '') {
      setEmailError(t('errors.requiredField'));
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError(t('auth.invalidEmail'));
      valid = false;
    } else {
      setEmailError('');
    }

    if (password.trim() === '') {
      setPasswordError(t('errors.requiredField'));
      valid = false;
    } else {
      setPasswordError('');
    }

    if (!valid) return;

    try {
      const response = await fetch(
        'http://43.204.167.118:3000/api/auth/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        },
      );

      const data = await response.json();
      console.log('Login Response:', data);

      if (response.ok) {
        const { token, player: user } = data;
        if (token && user) {
          await login(token, user, data);
          console.log('✅ Logged in via AuthProvider');
          navigation.navigate('BottomTab');
        } else {
          Alert.alert(t('auth.login'), 'Token or user data not received');
        }
      } else {
        // Handle specific errors
        if (response.status === 404 || data?.message?.toLowerCase().includes('user') || data?.message?.toLowerCase().includes('email')) {
          setLoginError(t('auth.emailWrong'));
        } else if (response.status === 401 || data?.message?.toLowerCase().includes('password')) {
          setLoginError(t('auth.passwordWrong'));
        } else {
          setLoginError(data?.message || t('auth.loginError'));
        }
      }
    } catch (error) {
      console.log('Login error:', error);
      Alert.alert(t('common.error'), t('errors.somethingWentWrong'));
    }
  };


  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top + 30 }]}>
      <LinearGradient colors={['#0f162b', '#0f162b']} style={styles.formContainer}>
        <AuthHeader title={t('auth.signInTitle')} />
        {
          loginError !== '' && (
            <View style={styles.loginErrorBox}>
              <Text style={styles.loginErrorText}>{loginError}</Text>
            </View>
          )
        }
        <Toast />
        <View style={[styles.inputContainer, emailError ? styles.errorBorder : null]}>

          <MaterialIcons name="email" size={normalizeFont(20)} color="#94A3B8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={t('auth.enterEmail')}
            placeholderTextColor="#94A3B8"
            value={email}
            returnKeyType='next'
            onSubmitEditing={() => passwordInputRef.current.focus()}
            onChangeText={(text) => {
              setEmail(text);
              setEmailError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

        <View style={[styles.inputContainer, passwordError ? styles.errorBorder : null]}>
          <MaterialIcons name="lock" size={normalizeFont(20)} color="#94A3B8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            ref={passwordInputRef}
            placeholder={t('auth.enterPassword')}
            placeholderTextColor="#94A3B8"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError('');
            }}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialIcons
              name={showPassword ? 'visibility' : 'visibility-off'}
              size={normalizeFont(20)}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>
        {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

        <TouchableOpacity onPress={handleForgotPassword} hitSlop={{ top: 30, bottom: 30, left: 30, right: 30 }}>
          <Text style={styles.forgotPassword}>{t('auth.forgotPasswordTitle')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>{t('auth.signInTitle')}</Text>
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>{t('auth.orContinueWith')}</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.socialContainer}>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Info', t('auth.googleLoginComingSoon'))}>
            <Icon6 name="google" size={normalizeFont(20)} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Info', t('auth.twitterLoginComingSoon'))}>
            <Icon6 name="x-twitter" size={normalizeFont(20)} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Info', t('auth.facebookLoginComingSoon'))}>
            <Icon6 name="facebook" size={normalizeFont(20)} color="#fff" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('SignUp')} activeOpacity={0.7} hitSlop={{ top: 30, bottom: 30, left: 30, right: 30 }}>
          <Text style={styles.registerText}>
            {t('auth.notAMember')} <Text style={styles.registerLink}>{t('auth.registerNow')}</Text>
          </Text>
        </TouchableOpacity>

      </LinearGradient>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#0f162b",
  },
  formContainer: {
    width: width > 500 ? 500 : wp('90%'),
    padding: normalizeFont(20),
    // paddingTop:60
  },
  title: {
    fontSize: normalizeFont(32),
    fontWeight: '600',
    color: 'white',
    marginBottom: normalizeFont(70),
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    marginBottom: normalizeFont(10),
    paddingHorizontal: normalizeFont(15),
  },
  inputIcon: {
    marginRight: normalizeFont(10),
  },
  input: {
    flex: 1,
    height: normalizeFont(43),
    color: 'white',
    fontSize: normalizeFont(16),
    paddingRight: normalizeFont(10),
  },
  errorText: {
    color: 'red',
    fontSize: normalizeFont(12),
    marginTop: -normalizeFont(8),
    marginBottom: normalizeFont(10),
    marginLeft: normalizeFont(5),
  },
  errorBorder: {
    borderWidth: 1,
    borderColor: 'red',
  },
  forgotPassword: {
    color: '#94A3B8',
    textAlign: 'right',
    marginBottom: normalizeFont(20),
    fontSize: normalizeFont(14),
  },
  loginButton: {
    backgroundColor: '#FB923C',
    borderRadius: 50,
    height: normalizeFont(50),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: normalizeFont(20),
  },
  loginButtonText: {
    color: 'white',
    fontSize: normalizeFont(18),
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: normalizeFont(20),
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#FFF',
  },
  dividerText: {
    color: '#94A3B8',
    paddingHorizontal: normalizeFont(10),
    fontSize: normalizeFont(14),
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: normalizeFont(10),
  },
  socialButton: {
    width: normalizeFont(40),
    height: normalizeFont(40),
    borderRadius: normalizeFont(20),
    backgroundColor: '#17677F',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: wp('2%'),
  },
  registerText: {
    marginTop: normalizeFont(30),
    color: '#94A3B8',
    textAlign: 'center',
    fontSize: normalizeFont(14),
  },
  registerLink: {
    color: '#ff8c00',
  },
  loginErrorBox: {
    width: "100%",
    // backgroundColor: "white",
    // borderWidth: 1,
    // borderColor: "red",
    paddingVertical: normalizeFont(6),
    paddingHorizontal: normalizeFont(10),
    marginBottom: normalizeFont(15),
    borderRadius: 5,
  },
  loginErrorText: {
    color: "red",
    fontSize: normalizeFont(14),
    fontStyle: "italic",
  },

});
