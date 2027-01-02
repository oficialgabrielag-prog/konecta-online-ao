import React, { useEffect, useState } from 'react';
import { Text as NativeText, Pressable, ScrollView, View, Platform, Image } from 'react-native';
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

const KONECTA_SPLASH_IMAGE = "https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png";

export function KonectaBrandSplash() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2300);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, elevation: 999, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
      <Image
        source={{ uri: KONECTA_SPLASH_IMAGE }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        resizeMode="contain"
        accessible
        accessibilityLabel="Imagem oficial completa da KONECTA, sem corte nem deformação"
      />
    </View>
  );
}
