
export function createBooksController({ supabase, Alert, state }) {
  const { profiles, setBooks, setBooksLoading, bookSearch, setSelectedBook, setSelectedChapter } = state;
  const loadBooks = async (term = bookSearch) => {
    setBooksLoading(true);
    let query = supabase.from('author_books')
      .select('id, title, subtitle, synopsis, genre, language, cover_url, pdf_url, author_id, created_at, book_chapters(id)')
      .order('created_at', { ascending: false }).limit(25);
    const { data, error } = await query;
    if (error) Alert.alert('Biblioteca', error.message);
    else {
      const rows = data || [];
      const q = term.trim().toLowerCase();
      const authorIds = [...new Set(rows.map(b => b.author_id).filter(Boolean))];
      const { data: authors } = authorIds.length ? await supabase.from('profiles').select('user_id, display_name, username, is_verified').in('user_id', authorIds) : { data: [] };
      const map = {};
      (authors || []).forEach(a => { map[a.user_id] = a; });
      const mapped = rows.map(b => ({
        ...b,
        author: map[b.author_id] || {},
        book_chapters: (b.book_chapters || []).sort((a,c) => (a.chapter_number || 0) - (c.chapter_number || 0))
      }));
      const filtered = q ? mapped.filter(b =>
        [b.title, b.synopsis, b.genre, b.author?.display_name, b.author?.username]
          .some(value => String(value || '').toLowerCase().includes(q))
      ) : mapped;
      setBooks(filtered);
    }
    setBooksLoading(false);
  };

  const openBook = async (book) => {
    const { data, error } = await supabase.from('author_books')
      .select('id, title, subtitle, synopsis, genre, language, cover_url, pdf_url, author_id, book_chapters(id, title, chapter_number, content)')
      .eq('id', book.id).maybeSingle();
    if (error) Alert.alert('Livro', error.message);
    else setSelectedBook({ ...book, ...(data || {}), book_chapters: (data?.book_chapters || []).sort((a,c) => (a.chapter_number || 0) - (c.chapter_number || 0)) });
    setSelectedChapter(null);
  };

  return { loadBooks, openBook };
}
