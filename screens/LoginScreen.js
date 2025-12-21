import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
    Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen() {
    const { theme } = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAuth = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            if (isSignUp) {
                await createUserWithEmailAndPassword(auth, email.trim(), password);
                Alert.alert('Success', 'Account created successfully!');
            } else {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            }
        } catch (error) {
            console.error('Auth error:', error);
            let errorMessage = 'An error occurred';

            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'This email is already registered';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Password is too weak';
            } else if (error.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'Incorrect password';
            } else if (error.code === 'auth/invalid-credential') {
                errorMessage = 'Invalid email or password';
            } else {
                errorMessage = error.message;
            }

            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <StatusBar style="light" />
            <LinearGradient
                colors={[theme.primary, '#6E7CFF', '#8B99FF']}
                style={styles.gradient}
            >
                <SafeAreaView style={styles.container}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.keyboardView}
                    >
                        <View style={styles.content}>
                            <View style={styles.videoContainer}>
                                <View style={styles.videoWrapper}>
                                    <Image
                                        source={require('../assets/images/intro_login.gif')}
                                        style={{ width: '100%', height: '100%' }}
                                        resizeMode="cover"
                                    />
                                </View>
                            </View>

                            <Text style={styles.welcomeText}>
                                {isSignUp ? 'Join the Adventure! 🚀' : 'Welcome Back, Hero! ⚡'}
                            </Text>

                            <View style={styles.formContainer}>
                                <TextInput
                                    style={[styles.input, { color: theme.primaryDark }]}
                                    placeholder="📧 Email"
                                    placeholderTextColor={theme.textLight}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />

                                <TextInput
                                    style={[styles.input, { color: theme.primaryDark }]}
                                    placeholder="🔑 Password"
                                    placeholderTextColor={theme.textLight}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                    autoCapitalize="none"
                                />

                                <TouchableOpacity
                                    style={[
                                        styles.button,
                                        { backgroundColor: theme.secondary, shadowColor: theme.secondary },
                                        loading && styles.buttonDisabled
                                    ]}
                                    onPress={handleAuth}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color={theme.primaryDark} />
                                    ) : (
                                        <Text style={[styles.buttonText, { color: theme.primaryDark }]}>
                                            {isSignUp ? 'Start Your Quest!' : "Let's Go!"}
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.switchButton}
                                    onPress={() => setIsSignUp(!isSignUp)}
                                    disabled={loading}
                                >
                                    <Text style={styles.switchButtonText}>
                                        {isSignUp
                                            ? 'Already have a login? Sign In'
                                            : "New here? Create Account"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    gradient: { flex: 1 },
    container: { flex: 1 },
    keyboardView: { flex: 1 },
    content: { flex: 1, justifyContent: 'center', padding: 24 },
    videoContainer: {
        alignItems: 'center',
        marginBottom: 30,
        height: 250,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    videoWrapper: {
        borderRadius: 40,
        overflow: 'hidden',
        borderWidth: 6,
        borderColor: 'rgba(255,255,255,0.3)',
        width: 250,
        height: 250,
    },
    welcomeText: {
        textAlign: 'center',
        marginBottom: 24,
        color: 'rgba(255,255,255,0.9)',
        fontSize: 22,
        fontWeight: '700',
    },
    formContainer: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        padding: 24,
        borderRadius: 32,
        gap: 12,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 20,
        padding: 18,
        fontSize: 16,
        marginBottom: 4,
        fontWeight: '600',
    },
    button: {
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        marginTop: 12,
        borderBottomWidth: 6,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    buttonDisabled: { opacity: 0.7 },
    buttonText: { fontSize: 20, fontWeight: '800' },
    switchButton: { marginTop: 20, alignItems: 'center' },
    switchButtonText: { fontSize: 16, fontWeight: '600', color: '#FFF' },
});
