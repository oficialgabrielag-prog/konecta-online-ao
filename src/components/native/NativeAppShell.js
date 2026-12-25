import React, { useEffect, useState } from 'react';
import { Text as NativeText, Pressable, ScrollView, View, Platform } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { KONECTA_COLORS } from '../../design-system/tokens';

export class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, componentStack: '', showDetails: false, attempt: 0 };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('[KONECTA ErrorBoundary]', error?.message, '\n', error?.stack, '\n', info?.componentStack);
    this.setState({ componentStack: info?.componentStack || '' });
  }
  reset = () => this.setState(state => ({
    error: null,
    componentStack: '',
    showDetails: false,
    attempt: state.attempt + 1
  }));
  render() {
    const { error, componentStack, showDetails, attempt } = this.state;
    if (!error) return <React.Fragment key={attempt}>{this.props.children}</React.Fragment>;
    return (
      <View style={{flex:1,backgroundColor:KONECTA_COLORS.background,alignItems:'center',justifyContent:'center',padding:28}}>
        <NativeText style={{fontSize:25,fontWeight:'900',color:KONECTA_COLORS.primary}}>KONECTA</NativeText>
        <NativeText style={{fontSize:16,fontWeight:'800',color:KONECTA_COLORS.text,marginTop:14,textAlign:'center'}}>Ocorreu um erro nesta página.</NativeText>
        <NativeText style={{fontSize:13,color:'#667085',marginTop:8,textAlign:'center',lineHeight:20}}>A aplicação continua aberta. Podes tentar carregar novamente esta área.</NativeText>
        <Pressable onPress={this.reset} style={{marginTop:20,backgroundColor:KONECTA_COLORS.primary,paddingHorizontal:22,paddingVertical:12,borderRadius:12}}>
          <NativeText style={{color:'#FFFFFF',fontWeight:'800'}}>Tentar novamente</NativeText>
        </Pressable>
        <Pressable onPress={() => this.setState(state => ({showDetails: !state.showDetails}))} hitSlop={12}>
          <NativeText style={{color:'#4267B2',fontWeight:'700',marginTop:18}}>{showDetails ? 'Ocultar detalhes' : 'Ver detalhes do erro'}</NativeText>
        </Pressable>
        {showDetails ? (
          <ScrollView style={{maxHeight:220,alignSelf:'stretch',marginTop:12,backgroundColor:KONECTA_COLORS.surface,borderRadius:12}} contentContainerStyle={{padding:12}}>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054',marginBottom:8}}>{String(error?.message || error)}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054',marginBottom:8}}>{String(error?.stack || '').split('\\n').slice(0,8).join('\\n')}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054'}}>{String(componentStack || '').split('\\n').slice(0,8).join('\\n')}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054'}}>{String(componentStack || '').split('\n').slice(0,8).join('\n')}</NativeText>
          </ScrollView>
        ) : null}
      </View>
    );
  }
}

const KONECTA_SPLASH_MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path fill="#FFFFFF" d="M34 14c-7 0-12 5-12 12v68c0 7 5 12 12 12s12-5 12-12V26c0-7-5-12-12-12Z"/><path fill="#FFFFFF" d="M84 16c5-5 13-5 18 0s5 13 0 18L75 60l27 26c5 5 5 13 0 18s-13 5-18 0L48 68c-4-4-4-12 0-16Z"/></svg>`;

export function KonectaBrandSplash() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2300);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <LinearGradient colors={["#0866FF", "#0755D8", "#0647B8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, elevation: 999, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: -110, left: -80, width: 420, height: 260, borderRadius: 220, backgroundColor: '#1265E8', opacity: 0.5, transform: [{ rotate: '-14deg' }] }} />
      <View style={{ position: 'absolute', bottom: -170, left: -100, width: 560, height: 300, borderRadius: 280, backgroundColor: '#1877F2', opacity: 0.72, transform: [{ rotate: '-12deg' }] }} />
      <View style={{ position: 'absolute', bottom: -205, left: -120, width: 600, height: 300, borderRadius: 300, borderWidth: 18, borderColor: '#063A9D', opacity: 0.7 }} />
      <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: -24 }}>
        <SvgXml xml={KONECTA_SPLASH_MARK} width={112} height={112} />
        <NativeText style={{ color: '#FFFFFF', fontSize: 37, fontWeight: '800', letterSpacing: 3.2, marginTop: 18 }}>KONECTA</NativeText>
        <NativeText style={{ color: '#FFFFFF', fontSize: 16, lineHeight: 26, textAlign: 'center', marginTop: 54, paddingHorizontal: 34 }}>Conecte-se. Compartilhe. Faça{"\n"}parte desta rede.</NativeText>
      </View>
    </LinearGradient>
  );
}
