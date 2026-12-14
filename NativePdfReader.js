import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Pdf from 'react-native-pdf';
import KonectaIcon from './NativeIcon';

const BLUE = '#1877F2';
const INK = '#172033';
const MUTED = '#7A8494';

export default function NativePdfReader({uri,page=1,onPageChanged}) {
  const [pages,setPages]=useState(0);
  const [currentPage,setCurrentPage]=useState(Math.max(1,page||1));
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [reloadKey,setReloadKey]=useState(0);

  useEffect(()=>{setCurrentPage(Math.max(1,page||1));},[page]);
  const progress=useMemo(()=>pages>0?Math.min(1,currentPage/pages):0,[currentPage,pages]);
  const goToPage=(next)=>{
    const safe=Math.max(1,Math.min(pages||currentPage+1,next));
    setCurrentPage(safe);
    onPageChanged?.(safe);
  };
  const retry=()=>{
    setError('');
    setLoading(true);
    setPages(0);
    setReloadKey(value=>value+1);
  };

  return <View style={styles.root}>
    <View style={styles.topBar}>
      <View style={styles.readerIdentity}>
        <View style={styles.bookIcon}><KonectaIcon name="book" size={17} color={BLUE}/></View>
        <View>
          <Text style={styles.readerEyebrow}>MODO DE LEITURA</Text>
          <Text style={styles.readerTitle}>Livro digital</Text>
        </View>
      </View>
      <View style={styles.pageCounter}>
        <Text style={styles.pageNumber}>{currentPage}</Text>
        <Text style={styles.pageDivider}>/</Text>
        <Text style={styles.pageTotal}>{pages||'—'}</Text>
      </View>
    </View>

    <View style={styles.readingStage}>
      <View style={styles.paperFrame}>
        {error ? <View style={styles.errorState}>
          <View style={styles.errorIcon}><KonectaIcon name="book" size={27} color={BLUE}/></View>
          <Text style={styles.errorTitle}>Não foi possível abrir este PDF.</Text>
          <Text style={styles.errorCopy}>{error}</Text>
          <Pressable onPress={retry} style={({pressed})=>[styles.retryButton,pressed&&{opacity:0.8}]}>
            <KonectaIcon name="refresh" size={16} color="#FFFFFF"/>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        </View> : <Pdf
          key={reloadKey}
          source={{uri,cache:true}}
          page={currentPage}
          enablePaging
          horizontal
          spacing={16}
          fitPolicy={0}
          minScale={0.85}
          maxScale={3}
          enableDoubleTapZoom
          trustAllCerts={false}
          onLoadComplete={count=>{setPages(count);setLoading(false);}}
          onPageChanged={(next,count)=>{setCurrentPage(next);setPages(count);onPageChanged?.(next);}}
          onError={e=>{setLoading(false);setError(String(e?.message||e));}}
          style={styles.pdf}
        />}
        {loading&&!error?<View pointerEvents="none" style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={BLUE}/>
          <Text style={styles.loadingText}>A preparar as páginas…</Text>
        </View>:null}
      </View>
      <Text style={styles.swipeHint}>Deslize para a esquerda ou direita para virar a folha</Text>
    </View>

    <View style={styles.bottomBar}>
      <View style={styles.progressTrack}><View style={[styles.progressFill,{width:(progress*100)+'%'}]}/></View>
      <View style={styles.controls}>
        <Pressable onPress={()=>goToPage(currentPage-1)} disabled={currentPage<=1}
          style={({pressed})=>[styles.navButton,currentPage<=1&&styles.disabledButton,pressed&&currentPage>1&&styles.pressed]}>
          <KonectaIcon name="back" size={17} color={currentPage<=1?'#B9C1CC':BLUE}/>
          <Text style={[styles.navText,currentPage<=1&&styles.disabledText]}>Anterior</Text>
        </Pressable>
        <View style={styles.progressLabel}>
          <Text style={styles.progressPercent}>{Math.round(progress*100)}%</Text>
          <Text style={styles.progressCaption}>lido</Text>
        </View>
        <Pressable onPress={()=>goToPage(currentPage+1)} disabled={!!pages&&currentPage>=pages}
          style={({pressed})=>[styles.navButton,!!pages&&currentPage>=pages&&styles.disabledButton,pressed&&(!pages||currentPage<pages)&&styles.pressed]}>
          <Text style={[styles.navText,!!pages&&currentPage>=pages&&styles.disabledText]}>Próxima</Text>
          <KonectaIcon name="forward" size={17} color={!!pages&&currentPage>=pages?'#B9C1CC':BLUE}/>
        </Pressable>
      </View>
    </View>
  </View>;
}

const styles=StyleSheet.create({
  root:{flex:1,backgroundColor:'#F1EEE7'},
  topBar:{minHeight:62,backgroundColor:'#FFFFFF',paddingHorizontal:16,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:'#E5E1D8'},
  readerIdentity:{flexDirection:'row',alignItems:'center',gap:10},
  bookIcon:{width:36,height:36,borderRadius:12,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'},
  readerEyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.05,color:MUTED},
  readerTitle:{fontSize:14,fontWeight:'800',color:INK,marginTop:2},
  pageCounter:{flexDirection:'row',alignItems:'baseline',gap:5,paddingHorizontal:12,paddingVertical:7,borderRadius:18,backgroundColor:'#F4F7FB'},
  pageNumber:{fontSize:15,fontWeight:'900',color:BLUE,fontVariant:['tabular-nums']},
  pageDivider:{fontSize:12,color:'#AAB2BE'},
  pageTotal:{fontSize:12,fontWeight:'700',color:MUTED},
  readingStage:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:9,paddingTop:10,paddingBottom:5},
  paperFrame:{flex:1,width:'100%',backgroundColor:'#FFFFFF',borderRadius:5,overflow:'hidden',borderWidth:1,borderColor:'#E4DED2',shadowColor:'#4A4032',shadowOpacity:0.13,shadowRadius:13,shadowOffset:{width:0,height:5},elevation:4},
  pdf:{flex:1,width:'100%',backgroundColor:'#FFFFFF'},
  loadingOverlay:{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(255,255,255,0.94)'},
  loadingText:{color:MUTED,fontSize:12,fontWeight:'600',marginTop:11},
  swipeHint:{fontSize:10,color:'#8A8175',fontWeight:'600',paddingTop:8,paddingBottom:4},
  bottomBar:{backgroundColor:'#FFFFFF',paddingHorizontal:16,paddingTop:12,paddingBottom:12,borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:'#E5E1D8'},
  progressTrack:{height:4,borderRadius:3,backgroundColor:'#E8EDF4',overflow:'hidden'},
  progressFill:{height:4,borderRadius:3,backgroundColor:BLUE},
  controls:{height:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  navButton:{minWidth:104,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,paddingHorizontal:10,paddingVertical:9,borderRadius:13,backgroundColor:'#EEF5FF'},
  navText:{fontSize:12,fontWeight:'800',color:BLUE},
  disabledButton:{backgroundColor:'#F5F6F7'},
  disabledText:{color:'#B9C1CC'},
  pressed:{opacity:0.72,transform:[{scale:0.97}]},
  progressLabel:{alignItems:'center',justifyContent:'center',minWidth:50},
  progressPercent:{fontSize:12,fontWeight:'900',color:INK,fontVariant:['tabular-nums']},
  progressCaption:{fontSize:9,color:MUTED,fontWeight:'600',marginTop:1},
  errorState:{flex:1,alignItems:'center',justifyContent:'center',padding:25,backgroundColor:'#FFFFFF'},
  errorIcon:{width:58,height:58,borderRadius:20,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center',marginBottom:14},
  errorTitle:{fontSize:15,fontWeight:'900',color:INK,textAlign:'center'},
  errorCopy:{fontSize:12,color:MUTED,textAlign:'center',marginTop:8,lineHeight:18},
  retryButton:{marginTop:17,backgroundColor:BLUE,paddingHorizontal:16,paddingVertical:11,borderRadius:13,flexDirection:'row',alignItems:'center',gap:8},
  retryText:{fontSize:12,fontWeight:'800',color:'#FFFFFF'}
});
