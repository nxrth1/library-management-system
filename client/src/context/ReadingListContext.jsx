import { createContext, useContext, useEffect, useReducer } from 'react';

export const READING_LIST_STORAGE_KEY = 'readingList';

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      return state.some((book) => book.id === action.payload.id)
        ? state
        : [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter(
        (book) =>
          book.id !==
          (typeof action.payload === 'object'
            ? action.payload.id
            : action.payload),
      );
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function getInitialReadingList() {
  try {
    const saved = localStorage.getItem(READING_LIST_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList,
  );

  useEffect(() => {
    localStorage.setItem(
      READING_LIST_STORAGE_KEY,
      JSON.stringify(readingList),
    );
  }, [readingList]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) =>
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  return (
    <ReadingListContext.Provider
      value={{ readingList, addBook, removeBook, clearList, dispatch }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}

export default ReadingListContext;
