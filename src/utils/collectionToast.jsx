import { Bookmark, Heart } from "lucide-react";
import { toast } from "sonner";
import { getMovieKey, getMovieTitle } from "./movieCollections";

const TOAST_DURATION_MS = 3600;

export function showCollectionToast({ movie, type, action, onUndo }) {
  const isWatchlist = type === "watchlist";
  const Icon = isWatchlist ? Bookmark : Heart;
  const collectionLabel = isWatchlist ? "watchlist" : "favorites";
  const title = getMovieTitle(movie);
  const message = `${title} ${action} ${action === "removed" ? "from" : "to"} ${collectionLabel}`;

  toast.custom(
    (id) => (
      <div className={`app-toast app-toast--${type}`}>
        <Icon aria-hidden="true" size={16} />
        <span role="status">{message}</span>
        {onUndo && (
          <button
            type="button"
            className="app-toast__undo"
            aria-label={`Undo removal of ${title}`}
            onClick={() => {
              toast.dismiss(id);
              onUndo();
            }}
          >
            Undo
          </button>
        )}
      </div>
    ),
    {
      duration: onUndo ? 8000 : TOAST_DURATION_MS,
      id: `${type}-${getMovieKey(movie)}`,
      position: "bottom-center",
    },
  );
}
