// Controles de paginación compartidos. Recibe el objeto que devuelve usePagination.

// Páginas a mostrar: primera, última y vecinas de la actual, con "…" entre saltos.
function pagesToShow(current, totalPages) {
  const pages = new Set([1, totalPages, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…" + p);
    out.push(p);
  });
  return out;
}

export default function Pagination({ pagination, label = "registros" }) {
  const { page, setPage, totalPages, offset, total, pageItems } = pagination;
  if (total === 0) return null;

  const desde = offset + 1;
  const hasta = offset + pageItems.length;

  return (
    <div className="pagination-bar">
      <div className="pagination-bar__info">
        Mostrando <strong>{desde}–{hasta}</strong> de <strong>{total}</strong> {label}
      </div>

      <div className="pagination-bar__pages fa-pagination">
        {totalPages > 1 && (
          <>
            <button
              className="btn btn-sm btn-outline-light"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              aria-label="Página anterior"
            >«</button>

            {pagesToShow(page, totalPages).map((p) =>
              typeof p === "string" ? (
                <span key={p} className="pagination-bar__gap">…</span>
              ) : (
                <button
                  key={p}
                  className={`btn btn-sm ${page === p ? "btn-primary" : "btn-outline-light"}`}
                  onClick={() => setPage(p)}
                  aria-current={page === p ? "page" : undefined}
                >{p}</button>
              )
            )}

            <button
              className="btn btn-sm btn-outline-light"
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              aria-label="Página siguiente"
            >»</button>
          </>
        )}
      </div>

      {/* Columna vacía para que los botones queden centrados */}
      <div aria-hidden="true" />
    </div>
  );
}
