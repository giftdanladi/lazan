import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Header } from '@/components/common/Header';
import { Card } from '@/components/common/Card';
import { Colors, BorderRadius, Shadows, Spacing } from '@/constants/theme';

interface FAQItem {
  question: string;
  answer: string;
  tag: string;
}

const FAQS: FAQItem[] = [
  {
    tag: 'basics',
    question: 'How do I make my very first AI video?',
    answer:
      'Go to the "Create" tab at the bottom. Type what you want to see (like "A golden retriever puppy surfing on ocean waves at sunset"), pick your favorite visual style (like Cinematic or 3D Animation), and tap "Generate Video". In about 45 seconds, your video will be ready!',
  },
  {
    tag: 'credits',
    question: 'What are AI Credits and do they expire?',
    answer:
      'Credits are like movie tokens. Whenever the AI generates a video, it uses a few credits to power the supercomputers rendering each scene frame-by-frame. Best of all: purchased credits NEVER expire. They stay in your account forever until you use them.',
  },
  {
    tag: 'credits',
    question: 'How many credits does a video use?',
    answer:
      'A 5-second video uses 10 credits. A 10-second scene uses 20 credits, and an extended 15-second cinematic shot uses 30 credits. You can check your remaining balance anytime at the top of the screen.',
  },
  {
    tag: 'commercial',
    question: 'Can I post these videos on TikTok, YouTube, or use them for ads?',
    answer:
      'Yes, 100%! You own all commercial and creative rights to every video you generate with Lazan. You can upload them to YouTube, TikTok, Instagram Reels, use them in client projects, or run them in paid advertisements.',
  },
  {
    tag: 'quality',
    question: 'How do I get the most realistic video quality?',
    answer:
      'The secret is being descriptive about lighting and camera movement. Instead of just "a sports car", write: "Cinematic close-up of a sleek red electric car speeding down a wet highway at dusk, golden reflections and rain drops". Mentioning lighting like "golden hour" or "neon night" creates incredible visual depth.',
  },
  {
    tag: 'save',
    question: 'How do I download videos to my phone gallery?',
    answer:
      'Tap on any video from your "Creations" tab or the player screen. Tap the "Download" or "Share" button at the bottom to save the high-definition MP4 directly to your device\'s camera roll.',
  },
  {
    tag: 'script',
    question: 'What is Screenplay / Script mode?',
    answer:
      'If you have a story with multiple scenes or a voiceover monologue, switch from "Prompt Mode" to "Script Mode" in the Create tab. You can paste your own script or click "AI Script Doctor" to automatically write dialogue and stage directions for you!',
  },
  {
    tag: 'audio',
    question: 'Does the video include voices and sound effects?',
    answer:
      'Yes! Lazan automatically generates natural AI voice narration and cinematic background music matched to your video\'s mood and genre.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<'all' | 'start' | 'credits' | 'tips' | 'faq'>('all');

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@lazan.ai?subject=Lazan%20Support%20Request').catch(() => {
      Alert.alert(
        'Contact Support',
        'You can reach our creator support team directly at support@lazan.ai anytime!'
      );
    });
  };

  const handleOpenDiscord = () => {
    Linking.openURL('https://discord.gg/lazan').catch(() => {
      Alert.alert('Community Discord', 'Join 12,000+ creators sharing tips, prompts, and tutorials on Discord!');
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <Header
          title="Help & Knowledge Base"
          subtitle="Everything you need to create amazing videos"
          showBack
          onBack={() => router.back()}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search questions, credits, prompts..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryPills}>
          <TouchableOpacity
            style={[styles.pill, activeCategory === 'all' && styles.pillActive]}
            onPress={() => setActiveCategory('all')}>
            <Text style={[styles.pillText, activeCategory === 'all' && styles.pillTextActive]}>
              🌟 Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, activeCategory === 'start' && styles.pillActive]}
            onPress={() => setActiveCategory('start')}>
            <Text style={[styles.pillText, activeCategory === 'start' && styles.pillTextActive]}>
              🚀 3-Step Beginner Guide
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, activeCategory === 'credits' && styles.pillActive]}
            onPress={() => setActiveCategory('credits')}>
            <Text style={[styles.pillText, activeCategory === 'credits' && styles.pillTextActive]}>
              ⚡ Credits Explained
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, activeCategory === 'tips' && styles.pillActive]}
            onPress={() => setActiveCategory('tips')}>
            <Text style={[styles.pillText, activeCategory === 'tips' && styles.pillTextActive]}>
              🎬 Prompting Tips
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, activeCategory === 'faq' && styles.pillActive]}
            onPress={() => setActiveCategory('faq')}>
            <Text style={[styles.pillText, activeCategory === 'faq' && styles.pillTextActive]}>
              ❓ FAQ
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* 1. 3-STEP BEGINNER WALKTHROUGH */}
        {(activeCategory === 'all' || activeCategory === 'start') && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="sparkles" size={16} color="#C4B5FD" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Create a Video in 3 Steps</Text>
                <Text style={styles.sectionSubtitle}>No filming or editing skills required</Text>
              </View>
            </View>

            {/* Step 1 */}
            <Card style={styles.stepCard} padding={16}>
              <View style={styles.stepHeader}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepTitle}>Describe what you want to see</Text>
              </View>
              <Text style={styles.stepDesc}>
                Open the <Text style={styles.boldText}>Create</Text> tab and write a simple sentence.
                Think of it like telling a director what picture you have in your head.
              </Text>
              <View style={styles.examplePromptBox}>
                <Ionicons name="chatbubble-ellipses-outline" size={14} color="#A855F7" />
                <Text style={styles.examplePromptText}>
                  "A coffee cup steaming on a cozy wooden desk next to a rain-splashed window, slow camera zoom."
                </Text>
              </View>
            </Card>

            {/* Step 2 */}
            <Card style={styles.stepCard} padding={16}>
              <View style={styles.stepHeader}>
                <View style={[styles.stepNumberBadge, { backgroundColor: '#8B5CF6' }]}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepTitle}>Pick a visual style</Text>
              </View>
              <Text style={styles.stepDesc}>
                Select the mood that fits your vision:
              </Text>
              <View style={styles.stylePillsGrid}>
                <View style={styles.miniStylePill}>
                  <Text style={styles.miniStyleText}>🎬 Cinematic (Movie Look)</Text>
                </View>
                <View style={styles.miniStylePill}>
                  <Text style={styles.miniStyleText}>✨ 3D Disney/Pixar</Text>
                </View>
                <View style={styles.miniStylePill}>
                  <Text style={styles.miniStyleText}>🏮 Japanese Anime</Text>
                </View>
                <View style={styles.miniStylePill}>
                  <Text style={styles.miniStyleText}>🌆 Cyberpunk Neon</Text>
                </View>
              </View>
            </Card>

            {/* Step 3 */}
            <Card style={styles.stepCard} padding={16}>
              <View style={styles.stepHeader}>
                <View style={[styles.stepNumberBadge, { backgroundColor: '#10B981' }]}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepTitle}>Tap Generate & Enjoy</Text>
              </View>
              <Text style={styles.stepDesc}>
                Sit back! In about 45 seconds, our neural video engine generates your camera shots, adds voice narration, and delivers a finished HD video ready to save or share.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push('/(tabs)/create')}
                style={styles.tryCreatingBtn}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.tryCreatingGrad}>
                  <Ionicons name="film-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.tryCreatingText}>Try Creating a Video Now</Text>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* 2. CREDITS EXPLAINED (LAYMAN'S GUIDE) */}
        {(activeCategory === 'all' || activeCategory === 'credits') && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(234, 179, 8, 0.15)' }]}>
                <Ionicons name="flash" size={16} color="#FACC15" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>How AI Credits Work</Text>
                <Text style={styles.sectionSubtitle}>Simple, transparent, and never expiring</Text>
              </View>
            </View>

            <Card style={styles.creditInfoCard} padding={18}>
              <View style={styles.creditFactRow}>
                <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.creditFactTitle}>Credits never expire</Text>
                  <Text style={styles.creditFactDesc}>
                    Any credits you buy stay in your creator account permanently. Use them whenever you want.
                  </Text>
                </View>
              </View>

              <View style={styles.creditDivider} />

              <View style={styles.creditFactRow}>
                <Ionicons name="time-outline" size={18} color="#60A5FA" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.creditFactTitle}>Cost depends on length</Text>
                  <Text style={styles.creditFactDesc}>
                    • 5 seconds = 10 credits{'\n'}
                    • 10 seconds = 20 credits{'\n'}
                    • 15 seconds = 30 credits
                  </Text>
                </View>
              </View>

              <View style={styles.creditDivider} />

              <View style={styles.creditFactRow}>
                <Ionicons name="cube-outline" size={18} color="#C084FC" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.creditFactTitle}>Refill anytime in 1 tap</Text>
                  <Text style={styles.creditFactDesc}>
                    Grab Starter ($4.99 for 100), Plus ($9.99 for 275), or Large ($19.99 for 700) packs.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/credits')}
                style={styles.topUpPillBtn}>
                <Text style={styles.topUpPillText}>View Credit Packs & Top Up</Text>
                <Ionicons name="chevron-forward" size={14} color="#C4B5FD" />
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* 3. PROMPTING CHEAT SHEET */}
        {(activeCategory === 'all' || activeCategory === 'tips') && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Ionicons name="bulb-outline" size={16} color="#34D399" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Pro Tips for Newbies</Text>
                <Text style={styles.sectionSubtitle}>Easy tricks to get breathtaking results</Text>
              </View>
            </View>

            <View style={styles.tipsList}>
              <View style={styles.tipCard}>
                <Text style={styles.tipBadge}>TIP 1</Text>
                <Text style={styles.tipHeading}>Name the Lighting</Text>
                <Text style={styles.tipBody}>
                  Words like <Text style={styles.highlightText}>"golden hour sunset"</Text>, <Text style={styles.highlightText}>"soft moody window light"</Text>, or <Text style={styles.highlightText}>"neon reflections"</Text> transform average shots into cinema art.
                </Text>
              </View>

              <View style={styles.tipCard}>
                <Text style={styles.tipBadge}>TIP 2</Text>
                <Text style={styles.tipHeading}>Direct the Camera</Text>
                <Text style={styles.tipBody}>
                  Tell the AI how the camera should move: <Text style={styles.highlightText}>"slow drone overhead"</Text>, <Text style={styles.highlightText}>"intimate close-up portrait"</Text>, or <Text style={styles.highlightText}>"panning camera"</Text>.
                </Text>
              </View>

              <View style={styles.tipCard}>
                <Text style={styles.tipBadge}>TIP 3</Text>
                <Text style={styles.tipHeading}>Avoid One-Word Prompts</Text>
                <Text style={styles.tipBody}>
                  Instead of just typing "dog", try: <Text style={styles.highlightText}>"A happy golden retriever running through autumn leaves in slow motion"</Text>. The more context, the better the video!
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 4. EXPANDABLE FAQS */}
        {(activeCategory === 'all' || activeCategory === 'faq') && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(99, 102, 241, 0.15)' }]}>
                <Ionicons name="help-circle-outline" size={16} color="#818CF8" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                <Text style={styles.sectionSubtitle}>Answers to common questions</Text>
              </View>
            </View>

            <View style={styles.faqList}>
              {filteredFaqs.map((faq, idx) => {
                const isOpen = expandedFaq === idx;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    onPress={() => setExpandedFaq(isOpen ? null : idx)}
                    style={[styles.faqCard, isOpen && styles.faqCardOpen]}>
                    <View style={styles.faqHeader}>
                      <Text style={styles.faqQuestion}>{faq.question}</Text>
                      <Ionicons
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={isOpen ? '#C4B5FD' : '#64748B'}
                      />
                    </View>
                    {isOpen && (
                      <Text style={styles.faqAnswer}>{faq.answer}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 5. COMMUNITY & HUMAN SUPPORT CARD */}
        <View style={styles.supportCard}>
          <View style={styles.supportHeader}>
            <Ionicons name="chatbubbles-outline" size={24} color="#C4B5FD" />
            <Text style={styles.supportTitle}>Still need a hand?</Text>
            <Text style={styles.supportSub}>
              Our creator community and support team are here to help you get the best from your studio.
            </Text>
          </View>

          <View style={styles.supportActionsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleContactSupport}
              style={styles.supportActionBtn}>
              <Ionicons name="mail-outline" size={16} color="#FFFFFF" />
              <Text style={styles.supportActionText}>Email Support</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenDiscord}
              style={[styles.supportActionBtn, styles.discordBtn]}>
              <Ionicons name="logo-discord" size={16} color="#FFFFFF" />
              <Text style={styles.supportActionText}>Join Discord</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Note */}
        <Text style={styles.footerNote}>
          Lazan AI Video Studio • Built for Creators & Storytellers
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerWrap: {
    paddingHorizontal: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 8,
    paddingBottom: Spacing.huge * 1.5,
    gap: 20,
  },
  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121522',
    borderWidth: 1,
    borderColor: '#23293D',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
  },
  // Pills
  categoryPills: {
    gap: 8,
    paddingVertical: 2,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: '#121522',
    borderWidth: 1,
    borderColor: '#23293D',
  },
  pillActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.22)',
    borderColor: '#8B5CF6',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  // Sections
  section: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  // Step Cards
  stepCard: {
    backgroundColor: '#121522',
    borderColor: '#23293D',
    borderRadius: BorderRadius.xl,
    gap: 8,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  boldText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  examplePromptBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    borderLeftWidth: 2.5,
    borderLeftColor: '#A855F7',
    padding: 10,
    borderRadius: 6,
    marginTop: 4,
  },
  examplePromptText: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
    color: '#E2E8F0',
    lineHeight: 17,
  },
  stylePillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  miniStylePill: {
    backgroundColor: '#1A1F30',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2D354E',
  },
  miniStyleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  tryCreatingBtn: {
    marginTop: 6,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  tryCreatingGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    gap: 6,
  },
  tryCreatingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Credit Info Card
  creditInfoCard: {
    backgroundColor: '#121522',
    borderColor: '#23293D',
    borderRadius: BorderRadius.xl,
    gap: 12,
  },
  creditFactRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  creditFactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  creditFactDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  creditDivider: {
    height: 1,
    backgroundColor: '#1E2436',
  },
  topUpPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    borderRadius: BorderRadius.lg,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 4,
  },
  topUpPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C4B5FD',
  },
  // Tips
  tipsList: {
    gap: 8,
  },
  tipCard: {
    backgroundColor: '#121522',
    borderWidth: 1,
    borderColor: '#23293D',
    borderRadius: BorderRadius.xl,
    padding: 14,
    gap: 4,
  },
  tipBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.8,
  },
  tipHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tipBody: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  highlightText: {
    color: '#F1F5F9',
    fontWeight: '600',
  },
  // FAQs
  faqList: {
    gap: 8,
  },
  faqCard: {
    backgroundColor: '#121522',
    borderWidth: 1,
    borderColor: '#23293D',
    borderRadius: BorderRadius.xl,
    padding: 14,
  },
  faqCardOpen: {
    borderColor: '#8B5CF6',
    backgroundColor: '#141828',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  faqAnswer: {
    fontSize: 12,
    color: '#CBD5E1',
    lineHeight: 18,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1F263B',
  },
  // Support
  supportCard: {
    backgroundColor: '#141726',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: '#2A334E',
    padding: 18,
    alignItems: 'center',
    gap: 14,
  },
  supportHeader: {
    alignItems: 'center',
    gap: 6,
  },
  supportTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  supportSub: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 17,
    maxWidth: 280,
  },
  supportActionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  supportActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#252C42',
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: '#36405F',
  },
  discordBtn: {
    backgroundColor: '#5865F2',
    borderColor: '#6D7AFF',
  },
  supportActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footerNote: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
});

