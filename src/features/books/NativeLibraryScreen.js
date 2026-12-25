import React from 'react';
import { Text } from '../../components/native/NativeTypography';

export default function NativeLibraryScreen({
  state,
  styles,
  COLORS,
  Image,
  BookOpen,
  ChevronLeft,
  ActivityIndicator,
  FlatList,
  Pressable,
  TextInput,
  View,
  NativeBookReviews,
  supabase,
  loadBooks,
  openBook,
  setTab,
  setSelectedBook,
  setSelectedChapter,
  setPdfReaderPage,
  setPdfReaderBook
}) {
  const {
    selectedChapter,
    selectedBook,
    books,
    booksLoading,
    bookSearch,
    setBookSearch,
    session
  } = state;

  return (
    <View style={styles.page}>
      {selectedChapter ? <>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>setSelectedChapter(null)} style={{flexDirection:'row',alignItems:'center'}}>
            <ChevronLeft size={18} color={COLORS.primary}/>
            <Text style={styles.refresh}>Capítulos</Text>
          </Pressable>
          <Text style={styles.date}>Capítulo {selectedChapter.chapter_number||''}</Text>
        </View>
        <Text style={styles.sectionTitle}>{selectedChapter.title}</Text>
        <FlatList
          data={[selectedChapter]}
          keyExtractor={item=>String(item.id)}
          renderItem={({item})=><Text style={styles.chapterText}>{item.content||'Este capítulo ainda não tem texto.'}</Text>}
        />
      </> : selectedBook ? <>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>setSelectedBook(null)} style={{flexDirection:'row',alignItems:'center'}}>
            <ChevronLeft size={18} color={COLORS.primary}/>
            <Text style={styles.refresh}>Biblioteca</Text>
          </Pressable>
          <Text style={styles.date}>{selectedBook.genre||'Livro'}</Text>
        </View>
        <Text style={styles.sectionTitle}>{selectedBook.title}</Text>
        {selectedBook.subtitle?<Text style={styles.bookSubtitle}>{selectedBook.subtitle}</Text>:null}
        <Text style={styles.bookSynopsis}>{selectedBook.synopsis||'Sem sinopse disponível.'}</Text>
        <Text style={styles.date}>Autor: {selectedBook.author?.display_name||selectedBook.author?.username||'Autor KONECTA'}</Text>
        <Text style={styles.commentsTitle}>Capítulos</Text>
        <FlatList
          data={selectedBook.book_chapters||[]}
          keyExtractor={item=>String(item.id)}
          ListEmptyComponent={<Text style={styles.empty}>Este livro ainda não tem capítulos publicados.</Text>}
          renderItem={({item})=>
            <Pressable style={styles.personRow} onPress={()=>setSelectedChapter(item)}>
              <View style={{flex:1}}>
                <Text style={styles.author}>{item.chapter_number?item.chapter_number+'. ':''}{item.title}</Text>
                <Text style={styles.date}>Ler capítulo</Text>
              </View>
              <Text style={styles.refresh}>Ler</Text>
            </Pressable>
          }
        />
        {selectedBook.pdf_url?
          <Pressable style={styles.videoOpen} onPress={()=>{setPdfReaderPage(1);setPdfReaderBook(selectedBook);}}>
            <Text style={styles.videoOpenText}>Ler PDF dentro da KONECTA</Text>
          </Pressable>:null}
        <NativeBookReviews supabase={supabase} userId={session?.user?.id} book={selectedBook}/>
      </> : <>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>setTab('Mais')} accessibilityRole="button" accessibilityLabel="Voltar" style={{flexDirection:'row',alignItems:'center',gap:4,paddingVertical:7,paddingRight:8}}>
            <ChevronLeft size={21} color={COLORS.primary}/>
            <Text style={styles.refresh}>Voltar</Text>
          </Pressable>
          <Text style={[styles.sectionTitle,{flex:1}]}>Biblioteca de livros</Text>
          <Pressable onPress={()=>loadBooks()}><Text style={styles.refresh}>Atualizar</Text></Pressable>
        </View>
        <View style={styles.searchRow}>
          <TextInput
            style={[styles.input,styles.searchInput]}
            value={bookSearch}
            onChangeText={setBookSearch}
            placeholder="Pesquisar livros, autores ou género"
            placeholderTextColor={COLORS.muted}
            onSubmitEditing={()=>loadBooks()}
          />
          <Pressable style={styles.searchButton} onPress={()=>loadBooks()}>
            <Text style={styles.searchButtonText}>Pesquisar</Text>
          </Pressable>
        </View>
        {booksLoading?
          <ActivityIndicator color={COLORS.navy} style={{marginTop:24}}/>:
          <FlatList
            data={books}
            keyExtractor={book=>String(book.id)}
            numColumns={2}
            columnWrapperStyle={{gap:12}}
            contentContainerStyle={{paddingBottom:24}}
            ListEmptyComponent={<Text style={styles.empty}>Ainda não há livros disponíveis.</Text>}
            renderItem={({item})=>
              <Pressable style={styles.bookGridTile} onPress={()=>openBook(item)}>
                {item.cover_url?
                  <Image source={{uri:item.cover_url}} style={styles.bookGridCover} resizeMode="cover"/>:
                  <View style={styles.bookGridCoverFallback}>
                    <BookOpen size={42} color={COLORS.primary} style={{marginBottom:12}}/>
                    <Text style={styles.bookGridFallbackTitle} numberOfLines={3}>{item.title}</Text>
                  </View>}
                <Text style={styles.bookGridTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.bookGridAuthor} numberOfLines={1}>{item.author?.display_name||item.author?.username||'Autor KONECTA'}</Text>
                <Text style={styles.bookGridMeta}>{item.book_chapters?.length||0} capítulos</Text>
              </Pressable>
            }
          />
        }
      </>}
    </View>
  );
}
