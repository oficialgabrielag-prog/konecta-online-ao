import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';
import { fonts, theme, activeThemeMode } from '../../theme/theme';
import { getNativeLanguage, translateNativeText } from '../../i18n/nativeI18n';


const LIGHT_TEXT_COLORS = new Set(['#111827','#1C1E21','#17212F','#303B49','#263241','#343942','#253044','#202938','#555F6D','#263449']);
const MUTED_TEXT_COLORS = new Set(['#64748B','#7E899A','#8793A5','#8A94A6','#7C8795','#707B89','#718096','#65676B','#7B8797','#8495AC']);
const LIGHT_SURFACES = new Set(['#FFFFFF','#FFF','#fff','#F2F6FC','#F2F4F7','#F2F6FD','#F6F7F8','#F7FAFF','#F4F8FF','#EEF2F7','#F1F6FF','#EAF3FF','#EAF1FC','#EEF4FF']);

function darkAwareStyle(style) {
  const flat = StyleSheet.flatten(style);
  if (!flat || activeThemeMode !== 'dark') return style;
  const next = { ...flat };
  const color = typeof next.color === 'string' ? next.color.toUpperCase() : '';
  const background = typeof next.backgroundColor === 'string' ? next.backgroundColor.toUpperCase() : '';
  const border = typeof next.borderColor === 'string' ? next.borderColor.toUpperCase() : '';
  if (LIGHT_TEXT_COLORS.has(color)) next.color = theme.colors.text;
  else if (MUTED_TEXT_COLORS.has(color)) next.color = theme.colors.muted;
  if (LIGHT_SURFACES.has(background)) next.backgroundColor = theme.colors.surface;
  else if (['#EAF3FF','#EAF1FC','#EEF4FF','#F2F6FC','#F2F4F7'].includes(background)) next.backgroundColor = theme.colors.surfaceSoft;
  if (border && ['#E6EBF2','#E8EDF3','#E0E4EA','#D7DAE0','#DCE7F5','#D8DDE5','#E6EEFB','#E5E7EB'].includes(border)) next.borderColor = theme.colors.border;
  return next;
}

function useNativeLanguage() {
  const [language, setLanguage] = useState(getNativeLanguage());
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('konecta:language-change', next => setLanguage(next || 'pt'));
    return () => subscription.remove();
  }, []);
  return language;
}

function translateChildren(children, language) {
  if (typeof children === 'string') return translateNativeText(children, language);
  if (Array.isArray(children)) return children.map((child, index) => React.isValidElement(child)
    ? React.cloneElement(child, { key: child.key || index, children: translateChildren(child.props.children, language) })
    : translateChildren(child, language));
  if (React.isValidElement(children)) return React.cloneElement(children, {
    children: translateChildren(children.props.children, language),
  });
  return children;
}

export function fontFamilyFor(style) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return flat.fontFamily;
  const weight = String(flat.fontWeight || '400');
  if (weight === 'bold' || Number(weight) >= 800) return fonts.extrabold;
  if (Number(weight) >= 700) return fonts.bold;
  if (Number(weight) >= 600) return fonts.semibold;
  if (Number(weight) >= 500) return fonts.medium;
  return fonts.regular;
}

export function Text({ style, children, ...props }) {
  const language = useNativeLanguage();
  return <NativeText {...props} style={[{ fontFamily: fontFamilyFor(style), color: theme.colors.text, ...(language === 'ar' ? { writingDirection: 'rtl', textAlign: 'right' } : {}) }, darkAwareStyle(style)]}>
    {translateChildren(children, language)}
  </NativeText>;
}

export function TextInput({ style, placeholder, accessibilityLabel, ...props }) {
  const language = useNativeLanguage();
  return <NativeTextInput
    {...props}
    placeholder={translateNativeText(placeholder, language)}
    accessibilityLabel={translateNativeText(accessibilityLabel, language)}
    style={[{ fontFamily: fonts.regular, color: theme.colors.text, ...(language === 'ar' ? { writingDirection: 'rtl', textAlign: 'right' } : {}) }, darkAwareStyle(style)]}
  />;
}
