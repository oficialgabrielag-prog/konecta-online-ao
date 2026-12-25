import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { C, HomeHeader, Stories, Filters, PostCard, BookRow, BottomBar } from '../components/native/KonectaUI';

export type HomeStory = { id:string|number; name?:string; photo?:string|null; verified?:boolean; logo?:boolean; [key:string]:any };
export type HomePostData = { id:string|number; author:string; avatar?:string|null; logo?:boolean; verified?:boolean; time?:string; text?:string; tags?:string; image?:string|null; likes?:number; comments?:number; shares?:string|number; books?:boolean; [key:string]:any };
export type HomeBook = { id:string|number; title:string; author?:string; color?:string; [key:string]:any };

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

function Post({ p, books, props }: { p:HomePostData; books:HomeBook[]; props:Props }) {
  const [liked, setLiked] = useState(false), [saved, setSaved] = useState(false);
  const post = {
    ...p,
    text: [p.text, p.tags].filter(Boolean).join('\n'),
    liked,
    saved,
    likes: Number(p.likes || 0) + (liked ? 1 : 0)
  };
  return (
    <View>
      <PostCard post={post}
        onLike={() => { setLiked(value => !value); props.onLike?.(p); }}
        onSave={() => { setSaved(value => !value); props.onSave?.(p); }}
        onComment={() => props.onComment?.(p)}
        onShare={() => props.onShare?.(p)} />
      {p.books ? <BookRow books={books} onRead={props.onOpenBook}/> : null}
    </View>
  );
}

export default function HomeScreen(props: Props) {
  const { stories = [], posts = [], books = [], showBottomBar = true } = props;
  const [filtro, setFiltro] = useState('Para ti');
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="dark" />
      <HomeHeader onSearch={props.onSearch} onMessages={props.onMessages} onMenu={props.onMenu} />
      <FlatList
        data={posts}
        keyExtractor={p => String(p.id)}
        renderItem={({ item }) => <Post p={item} books={books} props={props}/>}
        refreshing={props.refreshing ?? false}
        onRefresh={props.onRefresh}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Stories stories={stories.map(s => ({ ...s, avatar: s.photo || s.avatar }))} onCreate={props.onCreateStory} onOpen={props.onOpenStory}/>
            <Filters active={filtro} onChange={(f: string) => { setFiltro(f); props.onChipPress?.(f); }}/>
          </>
        }
      />
      {showBottomBar ? (
        <BottomBar active="home"
          onPress={(id: string) => id === 'create'
            ? props.onCreatePost?.()
            : props.onNavigate?.(({ home:'Início', videos:'Vídeos', highlights:'Destaques', profile:'Perfil' } as Record<string,string>)[id])}/>
      ) : null}
    </View>
  );
}
