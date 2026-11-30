import { useCallback, useEffect, useRef, useState } from "react";
import { COLLECTIONS_STORAGE_KEY, getMovieKey, parseCollections, restoreMovie, toggleMovie } from "../utils/movieCollections";
import { showCollectionToast } from "../utils/collectionToast";

function useStoredMovieCollections() {
  const [collections, setCollections] = useState(() => {
    try {
      return parseCollections(window.localStorage.getItem(COLLECTIONS_STORAGE_KEY));
    } catch {
      return parseCollections(null);
    }
  });
  const current = useRef(collections);

  const commit = useCallback((next) => {
    current.current = next;
    setCollections(next);
    try {
      window.localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Private mode or a full storage quota must not prevent in-session toggles.
    }
  }, []);

  useEffect(() => {
    const sync = (event) => {
      if (event.storageArea !== window.localStorage ||
          (event.key !== COLLECTIONS_STORAGE_KEY && event.key !== null)) return;
      const next = parseCollections(event.newValue);
      current.current = next;
      setCollections(next);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const toggle = useCallback((collection, movie) => {
    const previous = current.current[collection];
    const next = toggleMovie(previous, movie);
    if (next === previous) return;
    commit({ ...current.current, [collection]: next });
    showCollectionToast({
      movie,
      type: collection === "favorites" ? "favorite" : "watchlist",
      action: next.length < previous.length ? "removed" : "added",
    });
  }, [commit]);

  const onToggleWatchlist = useCallback((movie) => toggle("watchlist", movie), [toggle]);
  const onToggleFavorite = useCallback((movie) => toggle("favorites", movie), [toggle]);
  const onRemoveFromCollection = useCallback((type, movie) => {
    const previous = current.current[type];
    const index = previous.findIndex((item) => getMovieKey(item) === getMovieKey(movie));
    if (index === -1) return;

    const removed = previous[index];
    const label = type === "favorites" ? "favorite" : "watchlist";
    commit({ ...current.current, [type]: previous.filter((_, position) => position !== index) });
    showCollectionToast({
      movie: removed,
      type: label,
      action: "removed",
      onUndo: () => {
        const list = current.current[type];
        const restored = restoreMovie(list, removed, index);
        if (restored === list) return;
        commit({ ...current.current, [type]: restored });
        showCollectionToast({ movie: removed, type: label, action: "restored" });
      },
    });
  }, [commit]);

  const onClearCollection = useCallback((type) => {
    if (type === "watchlist" || type === "favorites") commit({ ...current.current, [type]: [] });
  }, [commit]);

  return { ...collections, onToggleWatchlist, onToggleFavorite, onClearCollection, onRemoveFromCollection };
}

export default useStoredMovieCollections;
