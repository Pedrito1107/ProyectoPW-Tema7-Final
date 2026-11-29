import { D as apiGet, H as seg, r as reactExports, j as jsxRuntimeExports, $ as ActiveFilters, as as EquipmentCard, P as Pagination } from "./NotFoundPage.js";
const getCatalogoActual = () => apiGet("/api/v1/catalogo");
const getCategoriasActuales = () => apiGet("/api/v1/catalogo/categorias");
const getDetalle = (id) => apiGet("/api/v1/catalogo/" + seg(id));
const getCursos = () => apiGet("/api/v1/cursos");
function CatalogPage({ base = "/student" }) {
  const fichaBase = base === "/public" ? "/public/equipos/" : "/student/equipos/";
  const [equipos, setEquipos] = reactExports.useState([]);
  const [conteoCategorias, setConteoCategorias] = reactExports.useState([]);
  const [cargando, setCargando] = reactExports.useState(true);
  const [errorCarga, setErrorCarga] = reactExports.useState("");
  const actualizarInventario = () => Promise.all([getCatalogoActual(), getCategoriasActuales()]).then(([lista, conteo]) => {
    setEquipos(lista);
    setConteoCategorias(conteo);
    setErrorCarga("");
  }).catch((err) => setErrorCarga(err.message)).finally(() => setCargando(false));
  reactExports.useEffect(() => {
    actualizarInventario();
  }, []);
  const [categorias, setCategorias] = reactExports.useState([]);
  const [disponibilidad, setDisponibilidad] = reactExports.useState("libres");
  const [duracion, setDuracion] = reactExports.useState("sin-limite");
  const [filtrosAplicados, setFiltrosAplicados] = reactExports.useState({
    categorias: [],
    disponibilidad: "libres",
    duracion: "sin-limite"
  });
  const [busqueda, setBusqueda] = reactExports.useState("");
  const [orden, setOrden] = reactExports.useState("disponibles");
  const [pagina, setPagina] = reactExports.useState(1);
  const pageSize = 8;
  const normalizar = (texto) => String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const aplicarFiltros = () => {
    actualizarInventario();
    setFiltrosAplicados({
      categorias: [...categorias],
      disponibilidad,
      duracion
    });
    setPagina(1);
  };
  const cambiarCategorias = (cat, marcado) => {
    setCategorias(
      (anteriores) => marcado ? [...anteriores, cat] : anteriores.filter((c) => c !== cat)
    );
  };
  const limpiarFiltros = () => {
    actualizarInventario();
    setCategorias([]);
    setDisponibilidad("libres");
    setDuracion("sin-limite");
    setFiltrosAplicados({
      categorias: [],
      disponibilidad: "libres",
      duracion: "sin-limite"
    });
    setBusqueda("");
    setOrden("disponibles");
    setPagina(1);
  };
  const equiposFiltrados = equipos.filter((equipo) => {
    const coincideCategoria = filtrosAplicados.categorias.length === 0 || filtrosAplicados.categorias.includes(equipo.categoria);
    const coincideDisponibilidad = filtrosAplicados.disponibilidad === "todas" || equipo.libres > 0;
    const coincideDuracion = filtrosAplicados.duracion === "sin-limite" || equipo.duracion <= Number(filtrosAplicados.duracion);
    const textoEquipo = normalizar([
      equipo.nombre,
      equipo.marca,
      equipo.modelo,
      equipo.categoria
    ].join(" "));
    const coincideBusqueda = textoEquipo.includes(normalizar(busqueda.trim()));
    return coincideCategoria && coincideDisponibilidad && coincideDuracion && coincideBusqueda;
  }).sort((a, b) => {
    if (orden === "nombre") {
      return a.nombre.localeCompare(b.nombre, "es");
    }
    if (orden === "categoria") {
      return a.categoria.localeCompare(b.categoria, "es") || a.nombre.localeCompare(b.nombre, "es");
    }
    return b.libres - a.libres;
  });
  const totalPaginas = Math.max(
    1,
    Math.ceil(equiposFiltrados.length / pageSize)
  );
  const paginaActual = Math.min(pagina, totalPaginas);
  const equiposPagina = equiposFiltrados.slice(
    (paginaActual - 1) * pageSize,
    paginaActual * pageSize
  );
  const filtrosActivos = [
    ...filtrosAplicados.categorias.map(
      (cat) => `Categoría: ${cat}`
    ),
    ...filtrosAplicados.disponibilidad === "libres" ? ["Disponibilidad: con unidades libres"] : [],
    ...filtrosAplicados.duracion !== "sin-limite" ? [`Duración: hasta ${filtrosAplicados.duracion} días`] : []
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "catalog-layout", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "card filter-panel", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Filtros" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "CATEGORÍA" }),
      conteoCategorias.map(([cat, n]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "checkbox",
            checked: categorias.includes(cat),
            onChange: (e) => cambiarCategorias(cat, e.target.checked)
          }
        ),
        cat,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { children: [
          "(",
          n,
          ")"
        ] })
      ] }, cat)),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "DISPONIBILIDAD" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "disp",
            checked: disponibilidad === "libres",
            onChange: () => setDisponibilidad("libres")
          }
        ),
        "Con unidades libres"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "disp",
            checked: disponibilidad === "todas",
            onChange: () => setDisponibilidad("todas")
          }
        ),
        "Todas"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "DURACIÓN MÁXIMA" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "dur",
            checked: duracion === "7",
            onChange: () => setDuracion("7")
          }
        ),
        "Hasta 7 días"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "dur",
            checked: duracion === "15",
            onChange: () => setDuracion("15")
          }
        ),
        "Hasta 15 días"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "radio",
            name: "dur",
            checked: duracion === "sin-limite",
            onChange: () => setDuracion("sin-limite")
          }
        ),
        "Sin límite"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "btn btn-primary btn-block",
          onClick: aplicarFiltros,
          children: "Aplicar filtros"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "btn btn-tertiary btn-block",
          onClick: limpiarFiltros,
          children: "Limpiar todo"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "catalog-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Catálogo de equipos" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
            equiposFiltrados.length,
            " equipos encontrados"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Ordenar:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              value: orden,
              onChange: (e) => {
                setOrden(e.target.value);
                setPagina(1);
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "disponibles", children: "más disponibles" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "nombre", children: "nombre" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "categoria", children: "categoría" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginBottom: "16px" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "search",
          className: "form-control",
          placeholder: "Buscar equipo por nombre, marca, modelo o categoría...",
          "aria-label": "Buscar equipos",
          value: busqueda,
          onChange: (e) => {
            setBusqueda(e.target.value);
            setPagina(1);
          },
          style: {
            width: "100%",
            padding: "12px",
            border: "1px solid #D8E0E2",
            borderRadius: "4px",
            fontSize: "14px",
            boxSizing: "border-box"
          }
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        ActiveFilters,
        {
          items: filtrosActivos,
          onClear: limpiarFiltros
        }
      ),
      errorCarga && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
        "No pudimos cargar el catálogo. ",
        errorCarga
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "catalog-grid", children: cargando ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "empty-state", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Cargando equipos…" }) }) : equiposPagina.length > 0 ? equiposPagina.map((equipo) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        EquipmentCard,
        {
          equipo,
          href: fichaBase + equipo.id
        },
        equipo.id
      )) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "empty-state", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: "No se encontraron equipos" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Prueba buscando otro equipo o cambiando los filtros." })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Pagination,
        {
          page: paginaActual,
          pageSize,
          total: equiposFiltrados.length,
          noun: "equipos",
          onChange: setPagina
        }
      )
    ] })
  ] }) });
}
export {
  CatalogPage as C,
  getCursos as a,
  getDetalle as g
};
