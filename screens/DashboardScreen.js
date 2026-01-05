import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useXp } from '../contexts/XpContext';
import { getStudySets } from '../services/setsService';

export default function DashboardScreen({ onNavigate, onStudySet, cards }) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { dailyProgress, dailyGoal, streak, currentRank } = useXp();

  const [sets, setSets] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Load sets on mount
  useEffect(() => {
    loadSets();
  }, []);

  const loadSets = async () => {
    try {
      const userSets = await getStudySets(user.uid);
      setSets(userSets);
    } catch (error) {
      console.error('Error loading sets:', error);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadSets();
    setRefreshing(false);
  }, []);

  const filteredSets = sets.filter(set =>
    set.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const RecentSetCard = ({ set }) => (
    <TouchableOpacity
      style={[styles.recentCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}
      onPress={() => onStudySet(set)}
    >
      <Text style={[styles.recentCardTitle, { color: theme.text }]} numberOfLines={2}>
        {set.name}
      </Text>
      <View style={styles.recentCardFooter}>
        <Text style={[styles.recentCardCount, { color: theme.textLight }]}>
          {set.cardIds?.length || 0} terms
        </Text>
        <View style={[styles.avatarPlaceholder, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{user?.email?.[0].toUpperCase()}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={theme.gradientBackground}
      style={styles.container}
    >
      <LinearGradient
        colors={theme.primaryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <Text style={styles.greeting}>Hello, {user?.email?.split('@')[0] || 'Student'}</Text>
          <View style={styles.headerIcons}>
          </View>
        </View>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            placeholder="chercher un set"
            placeholderTextColor="#A0A0A0"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      >
        {/* Daily Progress Section */}
        <View style={styles.section}>
          <View style={[styles.progressCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={[styles.progressTitle, { color: theme.text }]}>Daily Goal</Text>
                <Text style={[styles.rankText, { color: currentRank.color }]}>{currentRank.name} Rank</Text>
              </View>
              <View style={[styles.streakContainer, { backgroundColor: theme.secondary + '20' }]}>
                <Text style={styles.streakEmoji}>🔥</Text>
                <Text style={[styles.streakCount, { color: theme.secondary }]}>{streak}</Text>
              </View>
            </View>

            <View style={styles.progressBarBg}>
              <View style={[
                styles.progressBarFill,
                {
                  width: `${Math.min((dailyProgress / dailyGoal) * 100, 100)}%`,
                  backgroundColor: dailyProgress >= dailyGoal ? theme.success : theme.primary
                }
              ]} />
            </View>

            <View style={styles.progressFooter}>
              <Text style={[styles.progressText, { color: theme.textLight }]}>
                {dailyProgress} / {dailyGoal} XP
              </Text>
              {dailyProgress >= dailyGoal && (
                <Text style={{ color: theme.success, fontWeight: 'bold' }}>Completed!</Text>
              )}
            </View>

            <TouchableOpacity onPress={() => onNavigate('quests')} style={styles.viewQuestsBtn}>
              <Text style={[styles.viewQuestsText, { color: theme.primary }]}>View Quests &rarr;</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Sets */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {searchQuery ? 'Search Results' : 'Recent'}
            </Text>
            {!searchQuery && (
              <TouchableOpacity onPress={() => onNavigate('files')}>
                <Text style={[styles.seeAll, { color: theme.primary }]}>See all</Text>
              </TouchableOpacity>
            )}
          </View>

          {filteredSets.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
              {filteredSets.map(set => <RecentSetCard key={set.id} set={set} />)}
            </ScrollView>
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
              <Text style={{ color: theme.textLight }}>
                {searchQuery ? 'No sets found matching your search.' : 'No sets found. Create one!'}
              </Text>
              {!searchQuery && (
                <TouchableOpacity onPress={() => onNavigate('manage')}>
                  <Text style={{ color: theme.primary, fontWeight: 'bold', marginTop: 8 }}>Create Set</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
  },
  scrollContent: {
    paddingTop: 24,
    paddingBottom: 80,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  seeAll: {
    fontWeight: '600',
    fontSize: 13,
  },
  horizontalScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingBottom: 10, // For shadow visibility
  },
  recentCard: {
    width: 150,
    height: 110,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    justifyContent: 'space-between',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  recentCardTitle: {
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
  },
  recentCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentCardCount: {
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.8,
  },
  avatarPlaceholder: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  emptyState: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Progress Card Styles
  progressCard: {
    padding: 20,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  rankText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  streakEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  streakCount: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '500',
  },
  viewQuestsBtn: {
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  viewQuestsText: {
    fontWeight: '600',
    fontSize: 14,
  }
});
