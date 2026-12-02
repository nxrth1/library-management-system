import { Link } from 'react-router-dom';

const coverColors = ['cover-amber', 'cover-blue', 'cover-rose', 'cover-green'];

export default function BookCard({ book, index = 0 }) {
  return (
    <Link className="book-card" to={`/books/${book.id}`}>
      <div className={`book-cover ${coverColors[index % coverColors.length]}`}>
        {book.coverImage ? (
          <img src={book.coverImage} alt={`Cover of ${book.title}`} />
        ) : (
          <div className="cover-placeholder">
            <span className="cover-mark">S</span>
            <span className="cover-title">{book.title}</span>
            <span className="cover-author">{book.author}</span>
          </div>
        )}
      </div>
      <div className="book-card-info">
        <span className="book-genre">{book.genre?.name || 'Library pick'}</span>
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        <span className={`availability ${book.availableCopies > 0 ? 'is-available' : 'is-unavailable'}`}>
          <span aria-hidden="true">●</span>
          {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Currently out'}
        </span>
      </div>
    </Link>
  );
}
