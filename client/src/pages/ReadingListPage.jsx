import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  return (
    <section className="reading-list-page">
      <div className="reading-list-heading">
        <div>
          <span className="eyebrow">YOUR SELECTION</span>
          <h1>Reading list</h1>
        </div>
        {readingList.length > 0 && (
          <button type="button" className="clear-list-button" onClick={clearList}>Clear list</button>
        )}
      </div>
      {readingList.length === 0 ? (
        <div className="state-card">
          <div className="empty-icon">○</div>
          <h3>Your reading list is empty</h3>
          <p>Add a book from the collection to save it here.</p>
          <Link className="back-link" to="/">Browse the collection</Link>
        </div>
      ) : (
        <div className="reading-list-items">
          {readingList.map((book) => (
            <article className="reading-list-item" key={book.id}>
              <div>
                <h2>{book.title}</h2>
                <p>{book.author}</p>
              </div>
              <div>
                <Link to={`/books/${book.id}`}>View</Link>
                <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
