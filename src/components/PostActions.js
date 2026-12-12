import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import KonectaIcon from '../../NativeIcon';
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;
import { colors, fonts } from '../theme/theme';

export function PostActions({ liked, likes = 0, comments = 0, onLike, onComment, onShare }) {
  const muted = colors.muted;
  return (
    <View style={styles.row}>
      <Pressable onPress={onLike} style={styles.button} hitSlop={8} accessibilityRole="button" accessibilityLabel="Gostos">
        <Heart size={20} strokeWidth={2} color={liked ? colors.danger : muted} fill={liked ? colors.danger : 'none'} />
        <Text style={[styles.count, liked && { color: colors.danger }]}>{likes}</Text>
      </Pressable>
      <Pressable onPress={onComment} style={styles.button} hitSlop={8} accessibilityRole="button" accessibilityLabel="Comentários">
        <MessageCircle size={20} strokeWidth={2} color={muted} />
        <Text style={styles.count}>{comments}</Text>
      </Pressable>
      <View style={{ flex: 1 }} />
      <Pressable onPress={onShare} style={styles.button} hitSlop={8} accessibilityRole="button" accessibilityLabel="Partilhar">
        <Share2 size={18} strokeWidth={2} color={muted} />
        <Text style={styles.count}>Partilhar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 44, paddingHorizontal: 12, gap: 20, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 8 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
});
