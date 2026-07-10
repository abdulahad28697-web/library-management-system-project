import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-code">404</div>

      <p className="not-found-message">
        Oops! The page you&apos;re looking for doesn&apos;t exist.
      </p>

      <Link to="/">
        <button className="btn-primary">
          ← Back to Home
        </button>
      </Link>
    </div>
  );
}

export default NotFound;