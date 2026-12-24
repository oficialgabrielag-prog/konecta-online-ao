import React, { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons as MCI } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const C = { blue:'#0B5CE0', cyan:'#19B5F1', navy:'#0A2E80', text:'#0B0F19', muted:'#64748B', line:'#E5E9F0', bg:'#F4F6FA', soft:'#EAF1FD', white:'#FFFFFF' };

export type HomeStory = { id:string|number; name?:string; photo?:string|null; verified?:boolean; logo?:boolean };
export type HomePostData = { id:string|number; author:string; avatar?:string|null; logo?:boolean; verified?:boolean; time?:string; text?:string; tags?:string; image?:string|null; likes?:number; comments?:number; shares?:string|number; books?:boolean };
export type HomeBook = { id:string|number; title:string; author?:string; color?:string };

type Props = {
  stories?:HomeStory[]; posts?:HomePostData[]; books?:HomeBook[];
  onCreateStory?:()=>void; onOpenStory?:(story:HomeStory)=>void;
  onSearch?:()=>void; onMessages?:()=>void; onMenu?:()=>void;
  onChipPress?:(label:string)=>void; onOpenBook?:(book:HomeBook)=>void;
  onComment?:(post:HomePostData)=>void; onShare?:(post:HomePostData)=>void;
  onLike?:(post:HomePostData)=>void; onSave?:(post:HomePostData)=>void;
  onCreatePost?:()=>void; onNavigate?:(tab:string)=>void;
  showBottomBar?:boolean; refreshing?:boolean; onRefresh?:()=>void;
};

const Logo = ({size}:{size:number}) => <View style={[s.logo,{width:size,height:size,borderRadius:size/2}]}><Text style={{color:C.white,fontWeight:'900',fontSize:size*.55}}>K</Text></View>;
const Verified = () => <MCI name="check-decagram" size={18} color={C.blue}/>;
const IconBtn = ({name,onPress,size=28,color=C.text,label}:any) => <Pressable onPress={onPress} hitSlop={10} accessibilityLabel={label} style={({pressed})=>({opacity:pressed?.5:1})}><Ionicons name={name} size={size} color={color}/></Pressable>;

function Header({onSearch,onMessages,onMenu}:{onSearch?:()=>void;onMessages?:()=>void;onMenu?:()=>void}) {
 return <View style={s.header}><Text style={s.bigK}>K</Text><View style={{flex:1}}><Text style={s.brand}>KONECTA</Text><Text style={s.slogan} numberOfLines={1}>Ideias que unem. Pessoas que realizam.</Text></View><IconBtn name="search" label="Pesquisar" onPress={onSearch}/><Pressable style={s.msgBtn} onPress={onMessages} accessibilityLabel="Mensagens"><MCI name="facebook-messenger" size={26} color={C.text}/></Pressable><IconBtn name="menu" size={32} label="Menu" onPress={onMenu}/></View>;
}
function Stories({items,onCreate,onOpen}:{items:HomeStory[];onCreate?:()=>void;onOpen?:(story:HomeStory)=>void}) {
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.stories} contentContainerStyle={{paddingHorizontal:8,paddingVertical:10}}>
  <Pressable style={s.story} onPress={onCreate}><View style={s.ring}><View style={[s.storyImg,s.center]}><Ionicons name="add" size={32} color="#B6BDC9"/></View><View style={s.badge}><Ionicons name="add" size={18} color={C.blue}/></View></View><Text style={s.storyName}>O teu Story</Text></Pressable>
  {items.map(st=><Pressable key={String(st.id)} style={s.story} onPress={()=>onOpen?.(st)}><View style={s.ring}>{st.logo?<Logo size={62}/>:<Image source={st.photo?{uri:st.photo}:undefined} style={s.storyImg}/ >}{st.verified&&<View style={s.badge}><Verified/></View>}</View><Text style={s.storyName} numberOfLines={2}>{st.name||'Membro'}</Text></Pressable>)}
 </ScrollView>;
}
function Chips({onPress}:{onPress?:(label:string)=>void}) {
 const [active,setActive]=useState('Para ti'); const chips=[{label:'Para ti'},{label:'Comunidades',icon:'people-outline'},{label:'Livros',icon:'book-outline'},{label:'Vídeos',icon:'play-circle-outline'},{label:'Eventos'}];
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{padding:12,gap:8}}>{chips.map(c=>{const on=c.label===active;return <Pressable key={c.label} onPress={()=>{setActive(c.label);onPress?.(c.label)}} style={[s.chip,on&&s.chipOn]}>{c.icon&&<Ionicons name={c.icon as any} size={19} color={on?C.white:C.text}/>}<Text style={[s.chipText,on&&{color:C.white}]}>{c.label}</Text></Pressable>})}</ScrollView>;
}
function Books({items,onOpen}:{items:HomeBook[];onOpen?:(book:HomeBook)=>void}) {
 if(!items.length)return null;
 return <View style={s.books}><View style={s.row}><Ionicons name="book-outline" size={24} color={C.blue}/><View style={{flex:1,marginLeft:10}}><Text style={s.booksTitle}>Recomendação de Livros</Text><Text style={s.small}>Para ti, hoje</Text></View><Text style={s.link}>Ver tudo ›</Text></View><ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10,paddingTop:10}}>{items.map(b=><View key={String(b.id)} style={{width:92}}><View style={[s.cover,{backgroundColor:b.color||'#10234A'}]}><Text style={s.coverTitle}>{b.title}</Text><Text style={s.coverAuthor}>{b.author||''}</Text></View><Pressable style={s.read} onPress={()=>onOpen?.(b)}><Text style={s.readText}>Ler</Text></Pressable></View>)}</ScrollView></View>;
}
function Post({p,onLike,onComment,onShare,onSave,books,onOpenBook}:{p:HomePostData;onLike?:()=>void;onComment?:()=>void;onShare?:()=>void;onSave?:()=>void;books:HomeBook[];onOpenBook?:(book:HomeBook)=>void}) {
 const [liked,setLiked]=useState(false),[saved,setSaved]=useState(false);
 return <View style={s.card}><View style={[s.row,{padding:12}]}>{p.logo?<Logo size={48}/>:<Image source={p.avatar?{uri:p.avatar}:undefined} style={s.avatar}/>}<View style={{flex:1,marginLeft:10}}><View style={s.row}><Text style={s.author}>{p.author} </Text>{p.verified&&<Verified/>}</View><Text style={s.small}>{p.time||'agora'} · <Ionicons name="earth" size={13}/></Text></View><IconBtn name="ellipsis-horizontal" size={24} label="Opções"/></View><Text style={s.body}>{p.text||''}</Text>{p.tags?<Text style={s.tags}>{p.tags}</Text>:null}{p.image?<Image source={{uri:p.image}} style={s.postImg}/>:null}<View style={s.actions}><IconBtn name={liked?'heart':'heart-outline'} color={liked?'#F0284A':C.text} onPress={()=>{setLiked(!liked);onLike?.()}} label="Gostar"/><IconBtn name="chatbubble-outline" size={26} onPress={onComment} label="Comentar"/><IconBtn name="paper-plane-outline" size={26} onPress={onShare} label="Partilhar"/><View style={{flex:1}}/><IconBtn name={saved?'bookmark':'bookmark-outline'} onPress={()=>{setSaved(!saved);onSave?.()}} label="Guardar"/></View><Text style={s.stats}> <Text style={s.bold}>{Number(p.likes||0)+(liked?1:0)} gostos</Text>　{p.comments||0} comentários · {p.shares||0} partilhas</Text>{p.books?<Books items={books} onOpen={onOpenBook}/>:null}</View>;
}
function BottomBar({onNavigate,onCreate}:{onNavigate?:(tab:string)=>void;onCreate?:()=>void}) {
 const {bottom}=useSafeAreaInsets(); const [tab,setTab]=useState('Início');
 const item=(key:string,on:string,off:string)=><Pressable onPress={()=>{setTab(key);onNavigate?.(key)}}><Ionicons name={tab===key?on:off} size={30} color={tab===key?C.blue:C.text}/></Pressable>;
 return <View style={[s.bar,{paddingBottom:bottom+8}]}>{item('Início','home','home-outline')}{item('Vídeos','play-circle','play-circle-outline')}<Pressable style={s.fab} onPress={onCreate} accessibilityLabel="Publicar"><Ionicons name="add" size={36} color={C.white}/></Pressable>{item('Destaques','star','star-outline')}{item('Perfil','person','person-outline')}</View>;
}

export default function HomeScreen({stories=[],posts=[],books=[],showBottomBar=true,onCreateStory,onOpenStory,onSearch,onMessages,onMenu,onChipPress,onOpenBook,onComment,onShare,onLike,onSave,onCreatePost,onNavigate}:Props) {
 return <SafeAreaView style={s.screen} edges={['top']}><StatusBar style="dark"/><Header onSearch={onSearch} onMessages={onMessages} onMenu={onMenu}/><FlatList data={posts} keyExtractor={p=>String(p.id)} renderItem={({item})=><Post p={item} books={books} onOpenBook={onOpenBook} onLike={()=>onLike?.(item)} onComment={()=>onComment?.(item)} onShare={()=>onShare?.(item)} onSave={()=>onSave?.(item)}/>} ListHeaderComponent={<><Stories items={stories} onCreate={onCreateStory} onOpen={onOpenStory}/><Chips onPress={onChipPress}/></>} style={{backgroundColor:C.bg}} showsVerticalScrollIndicator={false}/>{showBottomBar&&<BottomBar onNavigate={onNavigate} onCreate={onCreatePost}/>}</SafeAreaView>;
}

const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:C.white},row:{flexDirection:'row',alignItems:'center'},center:{alignItems:'center',justifyContent:'center'},logo:{backgroundColor:C.blue,alignItems:'center',justifyContent:'center'},
 header:{flexDirection:'row',alignItems:'center',paddingHorizontal:14,paddingVertical:6,gap:12},bigK:{fontSize:50,fontWeight:'900',color:C.blue},brand:{fontSize:26,fontWeight:'900',color:C.blue},slogan:{fontSize:11,color:C.navy},msgBtn:{width:42,height:42,borderRadius:21,backgroundColor:C.bg,alignItems:'center',justifyContent:'center'},
 stories:{backgroundColor:C.white},story:{width:80,alignItems:'center'},ring:{width:72,height:72,borderRadius:36,borderWidth:3,borderColor:C.cyan,alignItems:'center',justifyContent:'center'},storyImg:{width:62,height:62,borderRadius:31,backgroundColor:C.line},badge:{position:'absolute',right:-4,bottom:-2,width:24,height:24,borderRadius:12,backgroundColor:C.white,alignItems:'center',justifyContent:'center'},storyName:{fontSize:12,textAlign:'center',marginTop:5,color:C.text},
 chip:{flexDirection:'row',alignItems:'center',gap:6,height:38,paddingHorizontal:15,borderRadius:19,backgroundColor:C.white,borderWidth:1,borderColor:C.line},chipOn:{backgroundColor:C.blue,borderColor:C.blue},chipText:{fontSize:14,fontWeight:'600',color:C.text},
 card:{backgroundColor:C.white,marginHorizontal:8,marginBottom:10,borderRadius:14,overflow:'hidden'},avatar:{width:48,height:48,borderRadius:24,backgroundColor:C.line},author:{fontSize:17,fontWeight:'700',color:C.text},small:{fontSize:12,color:C.muted},body:{paddingHorizontal:12,fontSize:16,lineHeight:22,color:C.text},tags:{paddingHorizontal:12,paddingBottom:8,fontSize:15,color:C.blue},postImg:{width:'100%',aspectRatio:3.2/1.2,backgroundColor:C.line},actions:{flexDirection:'row',alignItems:'center',gap:18,paddingHorizontal:12,paddingVertical:10},stats:{paddingHorizontal:12,paddingBottom:12,fontSize:13,color:C.muted},bold:{fontWeight:'700',color:C.text},books:{backgroundColor:C.soft,margin:8,marginTop:0,borderRadius:14,padding:10},booksTitle:{fontSize:15,fontWeight:'700',color:C.text},link:{color:C.blue,fontWeight:'700'},cover:{height:116,borderRadius:9,padding:7,justifyContent:'space-between'},coverTitle:{color:C.white,fontSize:13,fontWeight:'900',textAlign:'center'},coverAuthor:{color:C.white,fontSize:8,textAlign:'center'},read:{marginTop:8,backgroundColor:C.blue,borderRadius:7,paddingVertical:7,alignItems:'center'},readText:{color:C.white,fontWeight:'700'},bar:{flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingTop:8,backgroundColor:C.white,borderTopWidth:1,borderTopColor:C.line},fab:{width:56,height:56,borderRadius:28,backgroundColor:C.blue,alignItems:'center',justifyContent:'center',elevation:6}
});
