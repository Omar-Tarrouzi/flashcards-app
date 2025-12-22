import { Platform } from 'react-native';

const shadowLight = {
    // Flattened design - no shadows
};

export default {
    container: {
        flex: 1,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    section: {
        marginBottom: 24,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    emptyState: {
        padding: 20,
        borderRadius: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        borderRadius: 0,
        padding: 16,
        ...shadowLight,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        borderRadius: 0,
        padding: 24,
        width: '100%',
        maxWidth: 500,
        maxHeight: '85%',
        ...shadowLight,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginTop: 20,
    },
    modalMainButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 0,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadowLight,
    },
    input: {
        borderWidth: 1,
        borderRadius: 0,
        padding: 12,
        fontSize: 16,
    },
    button: {
        borderRadius: 0,
        paddingVertical: 12,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',

    },
    bold: {
        fontWeight: '700',
    },
};