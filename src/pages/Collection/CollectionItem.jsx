import { useEffect, useId, useRef, useState } from "react";
import { Bookmark, Ellipsis, Film, Heart, Star, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import ImageWithSkeleton from "../../components/ImageWithSkeleton/ImageWithSkeleton";
import { useMovieActions } from "../../context/MovieCollectionsContext";
import { posterUrl } from "../../queries/movieQueries";
import { getMediaType, getMoviePath, getMovieTitle } from "../../utils/movieCollections";

function CollectionItem({ movie, type, onRemove }) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsId = useId();
  const menu = useRef(null);
  const more = useRef(null);
  const { isInFavorites, isInWatchlist, onToggleFavorite, onToggleWatchlist } = useMovieActions(movie);
  const title = getMovieTitle(movie);
  const path = getMoviePath(movie);
  const isTV = getMediaType(movie) === "tv";
  const year = (isTV ? movie.first_air_date || movie.release_date : movie.release_date)?.match?.(/^\d{4}/)?.[0];
  const rating = Number(movie.vote_average);
  const onWatchlist = type === "watchlist";
  const OtherIcon = onWatchlist ? Heart : Bookmark;
  const isInOther = onWatchlist ? isInFavorites : isInWatchlist;
  const otherLabel = onWatchlist ? "favorites" : "watchlist";
  const otherAction = onWatchlist ? onToggleFavorite : onToggleWatchlist;
  const actionLabel = `${isInOther ? "Remove" : "Add"} ${title} ${isInOther ? "from" : "to"} ${otherLabel}`;

  useEffect(() => {
    if (!actionsOpen) return;

    function closeOnOutsideInteraction(event) {
      if (!menu.current?.contains(event.target)) setActionsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideInteraction);
    document.addEventListener("focusin", closeOnOutsideInteraction);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideInteraction);
      document.removeEventListener("focusin", closeOnOutsideInteraction);
    };
  }, [actionsOpen]);

  return (
    <article className="collection-item">
      <Link className="collection-item__poster" to={path} aria-label={`View details for ${title}`}>
        <ImageWithSkeleton
          src={posterUrl(movie.poster_path, "w342")}
          alt=""
          fallback={<span className="collection-item__fallback" aria-hidden="true"><Film size={30} /></span>}
        />
      </Link>
      <div className="collection-item__actions">
        <button
          type="button"
          className={`collection-item__icon-button collection-item__secondary--${otherLabel}`}
          aria-label={actionLabel}
          title={actionLabel}
          aria-pressed={isInOther}
          onClick={() => otherAction(movie)}
        >
          <OtherIcon size={14} aria-hidden="true" fill={isInOther ? "currentColor" : "none"} />
        </button>
        <div
          ref={menu}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !actionsOpen) return;
            event.preventDefault();
            setActionsOpen(false);
            more.current.focus();
          }}
        >
          <button
            ref={more}
            type="button"
            className="collection-item__icon-button collection-item__more"
            aria-label={`More actions for ${title}`}
            aria-expanded={actionsOpen}
            aria-controls={actionsId}
            onClick={() => setActionsOpen(!actionsOpen)}
          >
            <Ellipsis size={17} aria-hidden="true" />
          </button>
          <div id={actionsId} className="collection-item__menu" hidden={!actionsOpen}>
            <button
              type="button"
              className="collection-item__remove"
              aria-label={`Remove ${title} from ${type}`}
              onClick={onRemove}
            >
              <Trash2 size={13} aria-hidden="true" />
              Remove from {type}
            </button>
          </div>
        </div>
      </div>
      <div className="collection-item__body">
        <div className="collection-item__meta">
          <span>{isTV ? "TV series" : "Movie"}</span>
          {year && <span>{year}</span>}
          {rating > 0 && (
            <span className="collection-item__rating" aria-label={`Rating ${rating.toFixed(1)} out of 10`}>
              <Star size={13} fill="currentColor" aria-hidden="true" />{rating.toFixed(1)}
            </span>
          )}
        </div>
        <h2><Link to={path}>{title}</Link></h2>
      </div>
    </article>
  );
}

export default CollectionItem;
