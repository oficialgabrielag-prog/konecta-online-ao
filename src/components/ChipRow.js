import React from 'react';
import { View, ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme/theme';

export function ChipRow({ items, value, onChange }) {
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}
        contentContainerStyle={styles.content}>
        {items.map((item) => {
          const active = item === value;
          return (
            <Pressable key={item} onPress={() => onChange(item)}
              style={[styles.chip, active ? styles.active : styles.inactive]}
              accessibilityRole="button" accessibilityState={{ selected: active }}>
              <Text numberOfLines={1} style={[styles.label, { color: active ? colors.white : colors.text }]}>{item}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 52, justifyContent: 'center' },
  scroll: { flexGrow: 0 },
  content: { alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  active: { backgroundColor: colors.primary },
  inactive: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18, includeFontPadding: false },
});
