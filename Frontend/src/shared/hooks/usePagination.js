import { useMemo, useState } from "react";

// Paginación en cliente. Si la lista se achica (filtros, borrados), la página
// actual se ajusta sola a la última disponible.
export function usePagination(items, pageSize = 10) {
  const [page, setPage] = useState(1);

  const total      = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current    = Math.min(page, totalPages);
  const offset     = (current - 1) * pageSize;

  const pageItems = useMemo(
    () => items.slice(offset, offset + pageSize),
    [items, offset, pageSize]
  );

  return {
    page: current,
    setPage,
    totalPages,
    pageItems,
    offset,
    total,
    pageSize,
    reset: () => setPage(1),
  };
}
