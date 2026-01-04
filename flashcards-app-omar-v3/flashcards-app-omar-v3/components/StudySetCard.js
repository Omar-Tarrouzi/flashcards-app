import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import commonStyles from '../styles/common';

/**
 * StudySetCard Component
 * Displays a study set in a modern, visually appealing card format
 * 
 * Features:
 * - Shows set name, description, and card count
 * - Displays last studied date if available
 * - Three action buttons: Study Now, Edit, Delete
 * - Modern 3D design with shadows and rounded corners
 * - Theme-aware styling
 * 
 * @param {Object} set - Study set object {id, name, description, cardCount, lastStudied}
 * @param {Function} onPress - Handler for card tap (optional)
 * @param {Function} onDelete - Handler for delete button
 * @param {Function} onEdit - Handler for edit button
 * @param {Function} onStudy - Handler for study button
 */
export default function StudySetCard({ set, onPress, onDelete, onEdit, onStudy }) {
    const { theme } = useTheme();

    return (
        <View style={[commonStyles.card, { borderRadius: 0, marginBottom: 20, backgroundColor: theme.surface }]}>
            <TouchableOpacity style={styles.cardContent} onPress={onPress} activeOpacity={0.9}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                        {set.name}
                    </Text>
                </View>
                <Text style={[styles.description, { color: theme.textLight }]} numberOfLines={2}>
                    {set.description || 'No description provided.'}
                </Text>
                <View style={styles.footer}>
                    <View style={[styles.cardCountBadge, { backgroundColor: theme.primary + '15' }]}>
                        <Text style={[styles.cardCount, { color: theme.primary }]}>
                            {set.cardCount || 0} Cards
                        </Text>
                    </View>
                    {set.lastStudied && (
                        <Text style={[styles.lastStudied, { color: theme.textLight }]}>
                            Studied {new Date(set.lastStudied.toDate()).toLocaleDateString()}
                        </Text>
                    )}
                </View>
            </TouchableOpacity>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.studyButton, { backgroundColor: theme.primary }]}
                    onPress={() => onStudy && onStudy(set)}
                    disabled={!set.cardCount || set.cardCount === 0}
                >
                    <Text style={styles.studyButtonText}>Study Now</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, { borderColor: theme.border }]}
                    onPress={() => onEdit && onEdit(set)}
                >
                    <Text style={[styles.actionText, { color: theme.textLight }]}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, { borderColor: theme.error + '40', backgroundColor: theme.error + '10' }]}
                    onPress={() => onDelete && onDelete(set.id)}
                >
                    <Text style={[styles.actionText, { color: theme.error }]}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    cardContent: {
        padding: 20,
    },
    header: {
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        flex: 1,
        letterSpacing: -0.5,
    },
    description: {
        fontSize: 15,
        marginBottom: 16,
        lineHeight: 22,
        opacity: 0.8,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    cardCountBadge: {
        paddingVertical: 4,
        borderRadius: 0,
        overflow: 'hidden',
    },
    cardCount: {
        fontSize: 13,
        fontWeight: '700',
    },
    lastStudied: {
        fontSize: 12,
        opacity: 0.6,
    },
    actions: {
        flexDirection: 'row',
        padding: 12,
        paddingTop: 0,
        gap: 10,
    },
    studyButton: {
        flex: 2,
        paddingVertical: 12,
        borderRadius: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    studyButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 0,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)',
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
    },
});
