import { useRef, useState } from 'react';

export function useBooksState() {
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [pdfReaderBook, setPdfReaderBook] = useState(null);
  const [pdfReaderPage, setPdfReaderPage] = useState(1);
  return {
    books,
    setBooks,
    booksLoading,
    setBooksLoading,
    bookSearch,
    setBookSearch,
    selectedBook,
    setSelectedBook,
    selectedChapter,
    setSelectedChapter,
    pdfReaderBook,
    setPdfReaderBook,
    pdfReaderPage,
    setPdfReaderPage
  };
}
