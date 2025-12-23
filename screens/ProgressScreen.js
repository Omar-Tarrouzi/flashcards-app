import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
<<<<<<< HEAD
=======
import commonStyles from '../styles/common';
>>>>>>> origin/rayane-v2

export default function ProgressScreen() {
    const { theme } = useTheme();

    return (
<<<<<<< HEAD
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
=======
        <SafeAreaView style={[commonStyles.container, { backgroundColor: theme.background }]}>
>>>>>>> origin/rayane-v2
            <View style={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Progress</Text>
                <Text style={[styles.subtitle, { color: theme.textLight }]}>
                    TO BE IMPLEMENTED - See README for instructions
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
<<<<<<< HEAD
    container: {
        flex: 1,
    },
=======
>>>>>>> origin/rayane-v2
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
});
