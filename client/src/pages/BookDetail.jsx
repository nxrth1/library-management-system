import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadBook() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/books/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (response.status === 404) throw new Error('We couldn’t find that book.');
        if (!response.ok) throw new Error(`Book request failed (${response.status})`);
        setBook(await response.json());
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'We couldn’t load this book. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) return <div className="detail-state">Finding your book…</div>;
  if (error) {
    return (
      <div className="detail-state" role="alert">
        <p>{error}</p>
        <Link className="back-link" to="/">← Back to the collection</Link>
      </div>
    );
  }

  return (
    <article className="book-detail">
      <Link className="back-link" to="/">← Back to the collection</Link>
      <div className="detail-layout">
        <div className="detail-cover-wrap">
          {book.coverImage ? (
            <img className="detail-cover-image" src={book.coverImage} alt={`Cover of ${book.title}`} />
          ) : (
            <div className="detail-cover cover-amber">
              <span className="cover-mark">S</span>
              <span className="cover-title">{book.title}</span>
              <span className="cover-author">{book.author}</span>
            </div>
          )}
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{book.genre?.name || 'THE COLLECTION'}</span>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <div className="detail-rule" />
          <p className="detail-description">{book.description}</p>
          <dl className="book-facts">
            <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
            <div><dt>Copies</dt><dd>{book.totalCopies}</dd></div>
            <div>
              <dt>Availability</dt>
              <dd>{book.availableCopies > 0 ? `${book.availableCopies} available` : 'Currently out'}</dd>
            </div>
          </dl>
          {readingList.some((item) => item.id === book.id) ? (
            <button
              className="reading-list-button"
              type="button"
              onClick={() => removeBook(book.id)}
            >
              Remove from reading list
            </button>
          ) : (
            <button
              className="reading-list-button"
              type="button"
              onClick={() => addBook(book)}
            >
              Add to reading list
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
