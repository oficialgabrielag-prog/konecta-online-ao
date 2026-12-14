import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import KonectaIcon from '../../NativeIcon';
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;
import { colors, fonts } from '../theme/theme';

export function PostActions({ liked, likes = 0, comments = 0, onLike, onComment, onShare }) {
  const muted = colors.muted;
  const heartScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!liked) return;
    Animated.sequence([
      Animated.spring(heartScale,{toValue:1.28,friction:3,useNativeDriver:true}),
      Animated.spring(heartScale,{toValue:1,friction:4,useNativeDriver:true})
    ]).start();
  },[liked,heartScale]);
  return (
    <View style={styles.row}>
      <Pressable onPress={onLike} style={styles.button} hitSlop={8} android_ripple={{color:'#E7F3FF',borderless:true,radius:26}} accessibilityRole="button" accessibilityLabel="Adoro">
        <Animated.View style={{transform:[{scale:heartScale}]}}><Heart size={22} strokeWidth={2} color={liked ? colors.danger : muted} fill={liked ? colors.danger : 'none'} /></Animated.View>
        <Text style={[styles.count, liked && { color: colors.danger }]}>Adoro · {likes}</Text>
      </Pressable>
      <Pressable onPress={onComment} style={styles.button} hitSlop={8} android_ripple={{color:'#E7F3FF',borderless:true,radius:26}} accessibilityRole="button" accessibilityLabel="Comentários">
        <MessageCircle size={22} strokeWidth={2} color={muted} />
        <Text style={styles.count}>{comments}</Text>
      </Pressable>
      <Pressable onPress={onShare} style={styles.button} hitSlop={8} android_ripple={{color:'#E7F3FF',borderless:true,radius:26}} accessibilityRole="button" accessibilityLabel="Partilhar">
        <Share2 size={22} strokeWidth={2} color={muted} />
        <Text style={styles.count}>Partilhar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', height: 48, paddingHorizontal: 4, gap: 8, borderTopWidth: 1, borderTopColor: '#EEF0F3', marginTop: 8 },
  button: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 44, borderRadius: 10, overflow:'hidden' },
  count: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
});
