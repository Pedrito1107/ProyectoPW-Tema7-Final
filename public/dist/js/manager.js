import { u as useInventory, a as useAuth, b as useSearchParams, r as reactExports, j as jsxRuntimeExports, p as plural, L as Link, C as CATEGORIAS, E as ESTADOS_UNIDAD, S as StatusBadge, c as Spinner, d as EmptyState, e as EquipmentPhoto, P as Pagination, f as useParams, g as useNavigate, h as useToast, N as NotFoundContent, F as Field, M as MAX_DESCRIPCION, A as Alert, i as ConfirmDialog, k as isUrl, v as validateEquipoData, l as hasErrors, m as Modal, T as TRANSICIONES_UNIDAD, n as isInventoryCode, o as dateTime, q as opcionesDeAprobacion, s as dateOnly, t as aprobarSolicitud, w as rechazarSolicitud, x as listarBandeja, y as money, R as RequestBadge, z as buscarSolicitud, B as registrarEntrega, D as apiGet, G as apiPost, H as seg, I as listarPrestamosVigentes, J as DueIndicator, K as FECHA_CORTE, O as MOTIVOS_DESBLOQUEO, Q as MOTIVOS_BLOQUEO, U as MAX_DETALLE_BLOQUEO, V as validateBloqueo, W as useMetrics, X as StatCard, Y as validateRango, Z as ESTADOS_USUARIO, _ as CARRERAS, $ as ActiveFilters, a0 as shortCarrera, a1 as client, a2 as React, a3 as BrowserRouter, a4 as ToastProvider, a5 as Routes, a6 as Route, a7 as Navigate, a8 as InventoryProvider, a9 as MetricsProvider, aa as ManagerLayout, ab as Outlet } from "./NotFoundPage.js";
import { l as listarReservasAlmacen, a as listarListaEspera, b as asignarDeLista, M as MyAccountPage, D as DeliveryReceiptPage } from "./reservationsService.js";
import { C as CondicionesPreview } from "./conditions.js";
const PAGE_SIZE$1 = 8;
function ResumenUnidades({ r }) {
  const partes = [];
  if (r.disponible) {
    partes.push([
      "est-libre",
      r.disponible + (r.disponible === 1 ? " libre" : " libres")
    ]);
  }
  if (r.prestada) {
    partes.push([
      "est-prestada",
      r.prestada + (r.prestada === 1 ? " prestada" : " prestadas")
    ]);
  }
  if (r.mantenimiento) {
    partes.push(["est-mant", r.mantenimiento + " mant."]);
  }
  if (r.baja) {
    partes.push(["est-baja", r.baja + " de baja"]);
  }
  if (!partes.length) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "est est-baja", children: "Sin unidades" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "est-resumen", children: partes.map(([clase, texto], i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
    i > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "est-sep", children: " · " }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "est " + clase, children: texto })
  ] }, clase)) });
}
function InventoryPage() {
  const {
    equipos,
    unidades,
    loading,
    totales
  } = useInventory();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const categoria = params.get("categoria") || "";
  const estado = params.get("estado") || "";
  const codigo = (params.get("codigo") || "").trim().toUpperCase();
  const pageParam = Number(params.get("page")) || 1;
  function setFiltro(name, value) {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }
    if (name !== "page") {
      next.delete("page");
    }
    setParams(next);
  }
  const [codigoInput, setCodigoInput] = reactExports.useState(codigo);
  reactExports.useEffect(() => {
    setCodigoInput(codigo);
  }, [codigo]);
  const filtrados = reactExports.useMemo(() => {
    return equipos.filter((e) => {
      if (categoria && e.categoria !== categoria) {
        return false;
      }
      if (estado === "sin_unidades") {
        return e.resumen.total === 0;
      }
      if (estado && !e.resumen[estado]) {
        return false;
      }
      if (codigo) {
        return unidades.some(
          (u) => u.equipoId === e.id && u.codigo.includes(codigo)
        );
      }
      return true;
    });
  }, [
    equipos,
    unidades,
    categoria,
    estado,
    codigo
  ]);
  const page = Math.min(
    Math.max(
      1,
      pageParam
    ),
    Math.max(
      1,
      Math.ceil(
        filtrados.length / PAGE_SIZE$1
      )
    )
  );
  const unidadExacta = codigo ? unidades.find(
    (u) => u.codigo === codigo
  ) : null;
  const visibles = filtrados.slice(
    (page - 1) * PAGE_SIZE$1,
    page * PAGE_SIZE$1
  );
  const hayFiltros = Boolean(
    categoria || estado || codigo
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Inventario de equipos" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "p",
          {
            className: "page-subtitle",
            hidden: loading,
            children: [
              plural(
                equipos.length,
                "modelo",
                "modelos"
              ),
              " · ",
              plural(
                totales.total,
                "unidad registrada",
                "unidades registradas"
              ),
              (user == null ? void 0 : user.almacen) ? " en el " + user.almacen : ""
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Link,
        {
          to: "/manager/inventario/nuevo",
          className: "btn btn-primary",
          children: "Nuevo equipo"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "toolbar-select", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          "aria-label": "Categoría",
          value: categoria,
          onChange: (e) => setFiltro(
            "categoria",
            e.target.value
          ),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Categoría: todas" }),
            CATEGORIAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "option",
              {
                value: c,
                children: c
              },
              c
            ))
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "toolbar-select", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          "aria-label": "Estado",
          value: estado,
          onChange: (e) => setFiltro(
            "estado",
            e.target.value
          ),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Estado: todos" }),
            Object.entries(
              ESTADOS_UNIDAD
            ).map(([k, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "option",
              {
                value: k,
                children: [
                  "Con unidades: ",
                  v.toLowerCase()
                ]
              },
              k
            )),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "sin_unidades", children: "Sin unidades" })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          className: "toolbar-search",
          role: "search",
          onSubmit: (e) => {
            e.preventDefault();
            setFiltro(
              "codigo",
              codigoInput.trim().toUpperCase()
            );
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "⌕" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "search",
                placeholder: "Código de inventario",
                value: codigoInput,
                onChange: (e) => {
                  setCodigoInput(
                    e.target.value
                  );
                  if (e.target.value === "") {
                    setFiltro(
                      "codigo",
                      ""
                    );
                  }
                },
                "aria-label": "Buscar por código de inventario"
              }
            )
          ]
        }
      ),
      hayFiltros && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "btn-link",
          onClick: () => {
            setCodigoInput("");
            setParams({});
          },
          children: "Limpiar filtros"
        }
      )
    ] }),
    unidadExacta && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-info", children: [
      "La unidad",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: unidadExacta.codigo }),
      " ",
      "está",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatusBadge,
        {
          estado: unidadExacta.estado
        }
      ),
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Link,
        {
          to: "/manager/inventario/" + unidadExacta.equipoId + "?unidad=" + unidadExacta.codigo,
          children: "Ver la unidad →"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      Spinner,
      {
        text: "Cargando inventario…"
      }
    ) : filtrados.length === 0 ? hayFiltros ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: "Ningún equipo coincide con estos filtros",
        text: codigo ? "No hay unidades con el código «" + codigo + "»." : "Prueba con otra categoría o estado.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              setCodigoInput("");
              setParams({});
            },
            children: "Limpiar filtros"
          }
        )
      }
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: "Aún no hay equipos en el inventario",
        text: "Registra el primer equipo y luego sus unidades.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/manager/inventario/nuevo",
            className: "btn btn-primary",
            children: "Nuevo equipo"
          }
        )
      }
    ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table table-inventory", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "FOTO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "MARCA Y MODELO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "CATEGORÍA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "UNIDADES POR ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIONES" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: visibles.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            EquipmentPhoto,
            {
              equipo: e
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/manager/inventario/" + e.id,
                className: "cell-title",
                children: e.nombre
              }
            ),
            e.borrador && /* @__PURE__ */ jsxRuntimeExports.jsx(
              StatusBadge,
              {
                estado: "borrador"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "cell-muted", children: [
            e.marca,
            e.modelo
          ].filter(Boolean).join(" · ") || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "cell-muted", children: e.categoria || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            ResumenUnidades,
            {
              r: e.resumen
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/manager/inventario/" + e.id,
                children: "Unidades"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sep", children: "·" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/manager/inventario/" + e.id + "?tab=condiciones",
                children: "Condiciones"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sep", children: "·" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/manager/inventario/" + e.id + "/editar",
                children: "Editar"
              }
            )
          ] })
        ] }, e.id)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Pagination,
        {
          page,
          pageSize: PAGE_SIZE$1,
          total: filtrados.length,
          noun: "equipos",
          onChange: (n) => setFiltro(
            "page",
            String(n)
          )
        }
      )
    ] }) })
  ] });
}
const EMPTY = { nombre: "", categoria: "", marca: "", modelo: "", descripcion: "", accesorios: [], fotos: [] };
function EquipmentFormPage() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { getEquipo, createEquipo, updateEquipo, deleteEquipo } = useInventory();
  const [form, setForm] = reactExports.useState(EMPTY);
  const [errors, setErrors] = reactExports.useState({});
  const [loading, setLoading] = reactExports.useState(editando);
  const [notFound, setNotFound] = reactExports.useState(false);
  const [saving, setSaving] = reactExports.useState(null);
  const [nuevoAccesorio, setNuevoAccesorio] = reactExports.useState("");
  const [nuevaFoto, setNuevaFoto] = reactExports.useState("");
  const [fotoError, setFotoError] = reactExports.useState("");
  const [confirmarBorrado, setConfirmarBorrado] = reactExports.useState(false);
  const [borrando, setBorrando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!editando) return;
    getEquipo(id).then((e) => setForm({
      nombre: e.nombre,
      categoria: e.categoria,
      marca: e.marca,
      modelo: e.modelo,
      descripcion: e.descripcion,
      accesorios: e.accesorios,
      fotos: e.fotos
    })).catch(() => setNotFound(true)).finally(() => setLoading(false));
  }, [editando, id, getEquipo]);
  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: void 0 });
  }
  function agregarAccesorio() {
    const valor = nuevoAccesorio.trim();
    if (!valor) return;
    if (form.accesorios.some((a) => a.toLowerCase() === valor.toLowerCase())) {
      setErrors({ ...errors, accesorios: "El accesorio «" + valor + "» ya está en la lista." });
      return;
    }
    setForm({ ...form, accesorios: [...form.accesorios, valor] });
    setErrors({ ...errors, accesorios: void 0 });
    setNuevoAccesorio("");
  }
  function quitarAccesorio(index) {
    setForm({ ...form, accesorios: form.accesorios.filter((_, i) => i !== index) });
  }
  function agregarFoto() {
    const valor = nuevaFoto.trim();
    if (!valor) return;
    if (!isUrl(valor)) {
      setFotoError("Ingresa una URL válida que empiece con http:// o https://");
      return;
    }
    setForm({ ...form, fotos: [...form.fotos, valor] });
    setFotoError("");
    setNuevaFoto("");
  }
  function quitarFoto(index) {
    setForm({ ...form, fotos: form.fotos.filter((_, i) => i !== index) });
  }
  function hacerPrincipal(index) {
    const fotos = [...form.fotos];
    const [foto] = fotos.splice(index, 1);
    setForm({ ...form, fotos: [foto, ...fotos] });
  }
  function onEnter(fn) {
    return (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        fn();
      }
    };
  }
  async function guardar(borrador) {
    const clean = {
      ...form,
      nombre: form.nombre.trim(),
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      descripcion: form.descripcion.trim()
    };
    const nuevos = validateEquipoData(clean, borrador, { categorias: CATEGORIAS, maxDescripcion: MAX_DESCRIPCION });
    setErrors(nuevos);
    if (hasErrors(nuevos)) return;
    setSaving(borrador ? "borrador" : "publicar");
    try {
      const equipo = editando ? await updateEquipo(id, clean, { borrador }) : await createEquipo(clean, { borrador });
      toast.success(borrador ? "Borrador guardado. No se mostrará en el catálogo hasta publicarlo." : editando ? "Equipo actualizado." : "Equipo registrado. Ahora agrega sus unidades.");
      navigate("/manager/inventario/" + equipo.id);
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
    } finally {
      setSaving(null);
    }
  }
  async function eliminar() {
    setBorrando(true);
    try {
      await deleteEquipo(id);
      toast.success("Equipo «" + form.nombre + "» eliminado del inventario.");
      navigate("/manager/inventario");
    } catch (err) {
      toast.error(err.message);
      setBorrando(false);
      setConfirmarBorrado(false);
    }
  }
  if (notFound) return /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, { message: "El equipo que intentas editar no existe." });
  if (loading) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const totalErrores = Object.values(errors).filter(Boolean).length;
  const titulo = editando ? "Editar equipo" : "Nuevo equipo";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario", children: "Inventario" }),
      " / ",
      titulo
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: titulo }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "equipment-layout", onSubmit: (e) => {
      e.preventDefault();
      guardar(false);
    }, noValidate: true, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "form-section", children: "IDENTIFICACIÓN" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-row-a", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "NOMBRE DEL EQUIPO", error: errors.nombre, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "nombre", value: form.nombre, onChange, placeholder: "Analizador de redes portátil" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CATEGORÍA", error: errors.categoria, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { name: "categoria", value: form.categoria, onChange, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Selecciona" }),
            CATEGORIAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-row-b", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MARCA", error: errors.marca, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "marca", value: form.marca, onChange, placeholder: "NetAlly" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MODELO", error: errors.modelo, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "modelo", className: "mono-input", value: form.modelo, onChange, placeholder: "LinkRunner AT 2000" }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "form-section", children: "DESCRIPCIÓN" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Field,
          {
            error: errors.descripcion,
            help: "Máximo " + MAX_DESCRIPCION + " caracteres. Se muestra en la ficha pública del catálogo.",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { name: "descripcion", rows: "4", value: form.descripcion, onChange, "aria-label": "Descripción" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "form-section", children: "ACCESORIOS INCLUIDOS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "chip-list", children: form.accesorios.map((a, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "list-row", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: a }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link danger", onClick: () => quitarAccesorio(i), children: "Quitar" })
        ] }, a)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { error: errors.accesorios, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-add", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              placeholder: "Nombre del accesorio",
              value: nuevoAccesorio,
              onChange: (e) => setNuevoAccesorio(e.target.value),
              onKeyDown: onEnter(agregarAccesorio),
              "aria-label": "Nombre del accesorio"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: agregarAccesorio, children: "Agregar" })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "equipment-side", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "form-section", children: "FOTOGRAFÍAS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "photo-grid", children: [
            form.fotos.map((url, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "photo-item", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "photo photo-md", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: url, alt: "Fotografía " + (i + 1) }),
                i === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "photo-tag", children: "principal" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "photo-actions", children: [
                i === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}) : /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => hacerPrincipal(i), children: "Hacer principal" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link danger", onClick: () => quitarFoto(i), children: "Quitar" })
              ] })
            ] }, url + i)),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "dropzone", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: form.fotos.length === 0 ? "La primera fotografía será la principal" : "Agrega otra fotografía" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "JPG o PNG · encuadre cuadrado" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { error: fotoError || errors.fotos, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-add", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "url",
                    placeholder: "https://…/foto.jpg",
                    value: nuevaFoto,
                    onChange: (e) => {
                      setNuevaFoto(e.target.value);
                      setFotoError("");
                    },
                    onKeyDown: onEnter(agregarFoto),
                    "aria-label": "URL de la fotografía"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: agregarFoto, children: "Agregar" })
              ] }) })
            ] })
          ] })
        ] }),
        totalErrores > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { type: "danger", children: [
          "No se pudo guardar. Revisa ",
          totalErrores,
          " ",
          totalErrores === 1 ? "campo marcado" : "campos marcados",
          "."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions-bare", children: [
          editando && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link danger", onClick: () => setConfirmarBorrado(true), disabled: Boolean(saving), children: "Eliminar equipo" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => navigate(-1), disabled: Boolean(saving), children: "Cancelar" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: () => guardar(true), disabled: Boolean(saving), children: saving === "borrador" ? "Guardando…" : "Guardar borrador" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "btn btn-primary", disabled: Boolean(saving), children: saving === "publicar" ? "Guardando…" : "Guardar equipo" })
        ] })
      ] })
    ] }),
    confirmarBorrado && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        title: "Eliminar equipo",
        message: "¿Eliminar «" + form.nombre + "» y todas sus unidades? Esta acción no se puede deshacer.",
        confirmLabel: "Eliminar equipo",
        busy: borrando,
        onConfirm: eliminar,
        onCancel: () => setConfirmarBorrado(false)
      }
    )
  ] });
}
function UnitFormModal({ equipo, unidad, onClose, onSaved }) {
  const editando = Boolean(unidad);
  const { createUnidad, updateUnidad, suggestCodigo } = useInventory();
  const toast = useToast();
  const [form, setForm] = reactExports.useState(() => ({
    codigo: (unidad == null ? void 0 : unidad.codigo) || suggestCodigo(equipo.id, equipo.nombre),
    ubicacion: (unidad == null ? void 0 : unidad.ubicacion) || equipo.almacen || "",
    observaciones: (unidad == null ? void 0 : unidad.observaciones) || ""
  }));
  const [errors, setErrors] = reactExports.useState({});
  const [saving, setSaving] = reactExports.useState(false);
  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: void 0 });
  }
  async function guardar(e) {
    e.preventDefault();
    const nuevos = {};
    if (!editando && !isInventoryCode(form.codigo.trim().toUpperCase())) nuevos.codigo = "Usa el formato INV-XXX-0000.";
    if (!form.ubicacion.trim()) nuevos.ubicacion = "Indica la ubicación.";
    setErrors(nuevos);
    if (Object.keys(nuevos).length) return;
    setSaving(true);
    try {
      const saved = editando ? await updateUnidad(unidad.id, form) : await createUnidad(equipo.id, form);
      toast.success(editando ? "Unidad " + saved.codigo + " actualizada." : "Unidad " + saved.codigo + " registrada como disponible.");
      onSaved();
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
      setSaving(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Modal,
    {
      title: editando ? "Editar unidad" : "Nueva unidad",
      onClose,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, disabled: saving, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", form: "unit-form", className: "btn btn-primary", disabled: saving, children: saving ? "Guardando…" : editando ? "Guardar cambios" : "Registrar unidad" })
      ] }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { id: "unit-form", onSubmit: guardar, noValidate: true, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "modal-text modal-sub", children: equipo.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-row-b", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CÓDIGO DE INVENTARIO", error: errors.codigo, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              name: "codigo",
              className: "mono-input",
              value: form.codigo,
              onChange,
              disabled: editando,
              onBlur: () => setForm({ ...form, codigo: form.codigo.trim().toUpperCase() })
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "UBICACIÓN", error: errors.ubicacion, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "ubicacion", value: form.ubicacion, onChange, placeholder: "Almacén H-102 · anaquel 3" }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "field-help modal-help", children: editando ? "El código no se puede modificar." : "Formato INV-XXX-0000, único en el almacén." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "OBSERVACIONES", help: "Opcional. Estado físico, faltantes, etc.", children: /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { name: "observaciones", rows: "3", value: form.observaciones, onChange }) })
      ] })
    }
  );
}
const ETIQUETA_OPCION = {
  disponible: "Disponible",
  mantenimiento: "En mantenimiento",
  baja: "Dada de baja"
};
const AYUDA_ESTADO = {
  prestada: "La unidad está prestada. Volverá a «Disponible» cuando se registre su devolución (HU-5).",
  baja: "La unidad fue dada de baja. Es un estado final y no admite cambios."
};
function UnitStateModal({ unidad, equipoNombre, onClose, onSaved }) {
  const { changeEstadoUnidad } = useInventory();
  const toast = useToast();
  const opciones = TRANSICIONES_UNIDAD[unidad.estado];
  const [hacia, setHacia] = reactExports.useState(opciones[0] || "");
  const [motivo, setMotivo] = reactExports.useState("");
  const [errors, setErrors] = reactExports.useState({});
  const [saving, setSaving] = reactExports.useState(false);
  async function guardar(e) {
    e.preventDefault();
    if (motivo.trim().length < 10) {
      setErrors({ motivo: "Describe el motivo (mínimo 10 caracteres)." });
      return;
    }
    setSaving(true);
    try {
      await changeEstadoUnidad(unidad.id, hacia, motivo);
      toast.success("La unidad " + unidad.codigo + " pasó a «" + ESTADOS_UNIDAD[hacia] + "».");
      onSaved();
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
      setSaving(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: "Cambiar estado de la unidad",
      onClose,
      footer: opciones.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, disabled: saving, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            form: "state-form",
            className: "btn " + (hacia === "baja" ? "btn-danger" : "btn-primary"),
            disabled: saving,
            children: saving ? "Guardando…" : "Guardar estado"
          }
        )
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-text modal-sub", children: [
          unidad.codigo,
          equipoNombre ? "  ·  " + equipoNombre : ""
        ] }),
        opciones.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-current", children: [
          "Estado actual: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: unidad.estado })
        ] }),
        opciones.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "info", children: AYUDA_ESTADO[unidad.estado] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { id: "state-form", onSubmit: guardar, noValidate: true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "NUEVO ESTADO", error: errors.hacia, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "segmented", children: opciones.map((op) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: (hacia === op ? "on " : "") + "is-" + op, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "radio", name: "hacia", value: op, checked: hacia === op, onChange: () => setHacia(op) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "dot" }),
            ETIQUETA_OPCION[op] || ESTADOS_UNIDAD[op]
          ] }, op)) }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MOTIVO DEL CAMBIO", error: errors.motivo, help: "Queda registrado en el historial de la unidad.", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              rows: "3",
              value: motivo,
              onChange: (e) => {
                setMotivo(e.target.value);
                setErrors({});
              },
              placeholder: "Sonda 2 con falso contacto; se envía a servicio técnico."
            }
          ) }),
          hacia === "baja" && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "danger", children: "Dar de baja es definitivo: la unidad dejará de contarse en la disponibilidad y no podrá volver a prestarse." }),
          hacia === "mantenimiento" && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "warning", children: "La disponibilidad del equipo bajará en una unidad mientras dure el mantenimiento." })
        ] })
      ]
    }
  );
}
function toForm(c) {
  return {
    duracionMaxima: String(c.duracionMaxima),
    requiereAutorizacion: c.requiereAutorizacion,
    admiteRenovacion: c.admiteRenovacion,
    penalidadDia: Number(c.penalidadDia).toFixed(2)
  };
}
function ConditionsForm({ equipo, onSaved }) {
  const { updateCondiciones } = useInventory();
  const toast = useToast();
  const [form, setForm] = reactExports.useState(() => toForm(equipo.condiciones));
  const [errors, setErrors] = reactExports.useState({});
  const [saving, setSaving] = reactExports.useState(false);
  const original = toForm(equipo.condiciones);
  const dirty = Object.keys(form).some((k) => form[k] !== original[k]);
  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: void 0 });
  }
  async function guardar(e) {
    e.preventDefault();
    const nuevos = {};
    const dias = Number(form.duracionMaxima);
    if (!Number.isInteger(dias) || dias < 1 || dias > 60) nuevos.duracionMaxima = "Ingresa un número entero de días entre 1 y 60.";
    if (form.penalidadDia === "" || Number(form.penalidadDia) < 0) nuevos.penalidadDia = "Ingresa un monto mayor o igual a 0.";
    setErrors(nuevos);
    if (Object.keys(nuevos).length) return;
    setSaving(true);
    try {
      await updateCondiciones(equipo.id, form);
      toast.success("Condiciones del préstamo actualizadas.");
      onSaved();
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }
  const preview = {
    duracionMaxima: Number(form.duracionMaxima) || 0,
    requiereAutorizacion: form.requiereAutorizacion,
    admiteRenovacion: form.admiteRenovacion,
    penalidadDia: Number(form.penalidadDia) || 0
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card conditions-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Condiciones del préstamo" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "conditions", onSubmit: guardar, noValidate: true, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "conditions-fields", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "DURACIÓN MÁXIMA", error: errors.duracionMaxima, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "input-suffix", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "duracionMaxima", type: "number", min: "1", max: "60", value: form.duracionMaxima, onChange }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "días calendario" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "switch-row", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", name: "requiereAutorizacion", checked: form.requiereAutorizacion, onChange }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Requiere autorización del docente" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "switch-row", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", name: "admiteRenovacion", checked: form.admiteRenovacion, onChange }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Admite renovación" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "PENALIDAD POR DÍA", error: errors.penalidadDia, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "input-prefix", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "S/" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "penalidadDia", type: "number", min: "0", step: "0.5", value: form.penalidadDia, onChange })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "conditions-side", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "VISTA PREVIA PARA EL ESTUDIANTE" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "preview-box", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Condiciones de este equipo" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CondicionesPreview, { c: preview })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "btn btn-secondary",
              disabled: !dirty || saving,
              onClick: () => {
                setForm(original);
                setErrors({});
              },
              children: "Descartar"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "btn btn-primary", disabled: !dirty || saving, children: saving ? "Guardando…" : "Guardar condiciones" })
        ] })
      ] })
    ] })
  ] });
}
const TABS = [
  ["unidades", "Unidades"],
  ["condiciones", "Condiciones del préstamo"],
  ["historial", "Historial"]
];
function EquipmentDetailPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { getEquipo } = useInventory();
  const [equipo, setEquipo] = reactExports.useState(null);
  const [notFound, setNotFound] = reactExports.useState(false);
  const [modal, setModal] = reactExports.useState(null);
  const tab = params.get("tab") || "unidades";
  const resaltada = params.get("unidad");
  const cargar = reactExports.useCallback(() => {
    return getEquipo(id).then(setEquipo).catch(() => setNotFound(true));
  }, [getEquipo, id]);
  reactExports.useEffect(() => {
    cargar();
  }, [cargar]);
  function cerrarYRecargar() {
    setModal(null);
    cargar();
  }
  if (notFound) return /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, { message: "El equipo no existe o fue eliminado del inventario." });
  if (!equipo) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario", children: "Inventario" }),
      equipo.categoria && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        " / ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario?categoria=" + encodeURIComponent(equipo.categoria), children: equipo.categoria })
      ] }),
      " / ",
      equipo.nombre
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header-main", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentPhoto, { equipo, size: "md" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "page-title", children: [
            equipo.nombre,
            " ",
            equipo.borrador && /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: "borrador" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
            [equipo.marca, equipo.modelo].filter(Boolean).join(" · "),
            " · ",
            plural(equipo.resumen.total, "unidad registrada", "unidades registradas"),
            " · ",
            equipo.almacen
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario/" + equipo.id + "/editar", className: "btn btn-secondary", children: "Editar equipo" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", onClick: () => setModal({ type: "nueva" }), children: "Nueva unidad" })
      ] })
    ] }),
    equipo.borrador && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
      "Este equipo es un ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "borrador" }),
      ": no aparece en el catálogo. Edítalo y usa «Guardar equipo» para publicarlo."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tabs", role: "tablist", children: TABS.map(([key, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": tab === key,
        className: "tab" + (tab === key ? " active" : ""),
        onClick: () => setParams(key === "unidades" ? {} : { tab: key }),
        children: label
      },
      key
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: tab === "condiciones" ? "" : "card card-flush", children: [
      tab === "unidades" && (equipo.unidades.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          icon: "+",
          title: "Este equipo aún no tiene unidades",
          text: "Registra al menos una unidad con su código de inventario para que aparezca en el catálogo.",
          action: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", onClick: () => setModal({ type: "nueva" }), children: "Registrar unidad" })
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table table-units", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "CÓDIGO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "UBICACIÓN" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "OBSERVACIONES" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "PRÉSTAMO VIGENTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIONES" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: equipo.unidades.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: resaltada === u.codigo ? "row-highlight" : "", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "unit-code", children: u.codigo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "cell-muted", children: u.ubicacion }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: u.estado }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "cell-muted", children: u.observaciones || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: u.prestamoVigente ? "unit-loan" : "cell-muted", children: u.prestamoVigente || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => setModal({ type: "editar", unidad: u }), children: "Editar" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sep", children: "·" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => setModal({ type: "estado", unidad: u }), children: "Cambiar estado" })
          ] })
        ] }, u.id)) })
      ] }) })),
      tab === "condiciones" && /* @__PURE__ */ jsxRuntimeExports.jsx(ConditionsForm, { equipo, onSaved: cargar }, JSON.stringify(equipo.condiciones)),
      tab === "historial" && (equipo.historial.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          icon: "▤",
          title: "Sin cambios de estado registrados",
          text: "Cada vez que una unidad cambie de estado, el motivo quedará registrado aquí."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "FECHA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "UNIDAD" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "CAMBIO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "MOTIVO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "REGISTRADO POR" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: equipo.historial.map((h) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: dateTime(h.fecha) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono strong", children: h.codigo }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "nowrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: h.desde }),
            " → ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: h.hacia })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: h.motivo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: h.usuario })
        ] }, h.id)) })
      ] }) }))
    ] }),
    (modal == null ? void 0 : modal.type) === "nueva" && /* @__PURE__ */ jsxRuntimeExports.jsx(UnitFormModal, { equipo, onClose: () => setModal(null), onSaved: cerrarYRecargar }),
    (modal == null ? void 0 : modal.type) === "editar" && /* @__PURE__ */ jsxRuntimeExports.jsx(UnitFormModal, { equipo, unidad: modal.unidad, onClose: () => setModal(null), onSaved: cerrarYRecargar }),
    (modal == null ? void 0 : modal.type) === "estado" && /* @__PURE__ */ jsxRuntimeExports.jsx(UnitStateModal, { unidad: modal.unidad, equipoNombre: equipo.nombre, onClose: () => setModal(null), onSaved: cerrarYRecargar })
  ] });
}
function ApproveModal({ solicitud, onClose, onDone }) {
  const [opciones, setOpciones] = reactExports.useState(null);
  const [unidad, setUnidad] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    opcionesDeAprobacion(solicitud.id).then((o) => {
      var _a;
      setOpciones(o);
      setUnidad(((_a = o.unidades.find((u) => u.libre)) == null ? void 0 : _a.id) || "");
    }).catch((err) => {
      setOpciones({ unidades: [], capacidad: 0 });
      setError(err.message);
    });
  }, [solicitud.id]);
  const libres = opciones ? opciones.unidades.filter((u) => u.libre) : [];
  const sinUnidades = opciones && (libres.length === 0 || opciones.capacidad === 0);
  async function confirmar() {
    setEnviando(true);
    setError("");
    try {
      onDone(await aprobarSolicitud(solicitud.id, unidad));
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: "Aprobar solicitud · " + solicitud.id,
      onClose,
      footer: sinUnidades ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cerrar" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", disabled: !unidad || enviando || !opciones, onClick: confirmar, children: enviando ? "Aprobando…" : "Aprobar y asignar" })
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-text", children: [
          solicitud.estudiante,
          " · ",
          solicitud.equipo,
          " · ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: solicitud.fechas })
        ] }),
        solicitud.deuda && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", style: { marginBottom: "10px" }, children: [
          "El solicitante tiene una penalidad pendiente de ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: solicitud.deuda }),
          "."
        ] }),
        error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
        !opciones ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, { text: "Revisando la disponibilidad…" }) : sinUnidades ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
          "No hay unidades libres en todo el rango solicitado",
          libres.length > 0 && " (las libres ya están comprometidas por reservas confirmadas)",
          ".",
          opciones.proximaLiberacion ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            " La primera se libera el ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: dateOnly(opciones.proximaLiberacion) }),
            "."
          ] }) : " Sin fecha estimada de liberación."
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "UNIDAD A ASIGNAR" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "unit-options", children: opciones.unidades.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "unit-option " + (unidad === u.id ? "selected" : ""), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "radio",
                  name: "unidad",
                  disabled: !u.libre,
                  checked: unidad === u.id,
                  onChange: () => setUnidad(u.id)
                }
              ),
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: u.codigo }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub", children: u.ubicacion })
            ] }),
            u.libre ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge badge-success", children: "Libre en el rango" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: u.estado })
          ] }, u.codigo)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "inline-note", children: [
            libres.length,
            " ",
            libres.length === 1 ? "unidad libre" : "unidades libres",
            " en todo el rango solicitado."
          ] })
        ] })
      ]
    }
  );
}
const MOTIVOS_RECHAZO = [
  "Penalidad pendiente",
  "Sin unidades libres en el rango solicitado",
  "Solicitante con deuda pendiente",
  "Motivo insuficiente para el curso",
  "Otro"
];
function RejectModal({ solicitud, onClose, onDone }) {
  const [motivo, setMotivo] = reactExports.useState("");
  const [detalle, setDetalle] = reactExports.useState("");
  const [errores, setErrores] = reactExports.useState({});
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  async function confirmar() {
    const e = {};
    if (!motivo) e.motivo = "Selecciona un motivo.";
    if (motivo === "Otro" && detalle.trim().length < 10) e.detalle = "Explica el motivo (mínimo 10 caracteres).";
    setErrores(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setError("");
    try {
      onDone(await rechazarSolicitud(solicitud.id, motivo, detalle));
    } catch (err) {
      setErrores(err.fields || {});
      setError(err.message);
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: "Rechazar solicitud · " + solicitud.id,
      onClose,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-danger", disabled: enviando, onClick: confirmar, children: enviando ? "Rechazando…" : "Rechazar solicitud" })
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-text", children: [
          solicitud.estudiante,
          " · ",
          solicitud.equipo
        ] }),
        error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MOTIVO DEL RECHAZO", error: errores.motivo, help: "El estudiante verá este motivo en «Mis solicitudes».", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: motivo, onChange: (e) => setMotivo(e.target.value), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", disabled: true, children: "Selecciona un motivo" }),
          MOTIVOS_RECHAZO.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: m }, m))
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "DETALLE", error: errores.detalle, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            rows: "3",
            maxLength: 250,
            value: detalle,
            onChange: (e) => setDetalle(e.target.value),
            placeholder: "Explica el motivo al estudiante"
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "modal-info-box", children: "Este texto será visible para el estudiante en su detalle de solicitud." })
      ]
    }
  );
}
function RejectionReasonModal({ solicitud, onClose }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Modal,
    {
      title: "Motivo del rechazo · " + solicitud.id,
      onClose,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cerrar" }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "details", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Solicitante" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: solicitud.estudiante }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Equipo" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: solicitud.equipo }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Fechas" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", children: solicitud.fechas }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Motivo" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: solicitud.motivoRechazo })
      ] })
    }
  );
}
const PAGE_SIZE = 10;
const normalizar = (texto) => String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function RequestsInboxPage() {
  const toast = useToast();
  const [bandeja, setBandeja] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  const [estado, setEstado] = reactExports.useState("enviada");
  const [categoria, setCategoria] = reactExports.useState("");
  const [fecha, setFecha] = reactExports.useState("");
  const [busqueda, setBusqueda] = reactExports.useState("");
  const [pagina, setPagina] = reactExports.useState(1);
  const [aprobar, setAprobar] = reactExports.useState(null);
  const [rechazar, setRechazar] = reactExports.useState(null);
  const [verMotivo, setVerMotivo] = reactExports.useState(null);
  const cargar = reactExports.useCallback(() => listarBandeja().then((lista) => {
    setBandeja(lista);
    setError("");
  }).catch((err) => {
    setBandeja([]);
    setError(err.message);
  }), []);
  reactExports.useEffect(() => {
    cargar();
  }, [cargar]);
  if (bandeja === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const contar = (e) => bandeja.filter((s) => s.estado === e).length;
  const term = normalizar(busqueda);
  const filtradas = bandeja.filter((s) => !estado || s.estado === estado).filter((s) => !categoria || s.categoria === categoria).filter((s) => !fecha || s.fechaInicio <= fecha && fecha <= s.fechaFin).filter((s) => !term || [s.estudiante, s.curso, s.equipo, s.id].some((v) => normalizar(v).includes(term)));
  const paginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE));
  const actual = Math.min(pagina, paginas);
  const visibles = filtradas.slice((actual - 1) * PAGE_SIZE, actual * PAGE_SIZE);
  const conDeuda = [...new Map(
    bandeja.filter((s) => s.estado === "enviada" && s.deudaMonto > 0).map((s) => [s.usuarioId, s.deudaMonto])
  ).values()];
  const deudaTotal = conDeuda.reduce((a, b) => a + b, 0);
  const cambiar = (fn) => (valor) => {
    fn(valor);
    setPagina(1);
  };
  function terminar(mensaje) {
    setAprobar(null);
    setRechazar(null);
    toast.success(mensaje);
    cargar();
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Bandeja de solicitudes" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          plural(bandeja.length, "solicitud", "solicitudes"),
          " · Almacén H-102"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "counter-tabs", children: [["enviada", "Enviadas"], ["aprobada", "Aprobadas"], ["rechazada", "Rechazadas"]].map(([e, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          className: "counter-tab" + (estado === e ? " active" : ""),
          onClick: () => cambiar(setEstado)(e),
          children: [
            label,
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: contar(e) })
          ]
        },
        e
      )) })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
      "No pudimos cargar la bandeja. ",
      error
    ] }),
    conDeuda.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Aviso de deuda pendiente." }),
      " ",
      plural(conDeuda.length, "solicitante", "solicitantes"),
      " de esta bandeja",
      " ",
      conDeuda.length === 1 ? "tiene" : "tienen",
      " penalidades sin regularizar por",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: money(deudaTotal) }),
      " en total. Sus filas están marcadas con el indicador de deuda."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar inbox-toolbar", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-box", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Estado:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: estado, onChange: (e) => cambiar(setEstado)(e.target.value), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todas" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "enviada", children: "enviadas" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "aprobada", children: "aprobadas" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rechazada", children: "rechazadas" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-box", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Categoría:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: categoria, onChange: (e) => cambiar(setCategoria)(e.target.value), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todas" }),
          CATEGORIAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: c }, c))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-box", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Fecha:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", value: fecha, onChange: (e) => cambiar(setFecha)(e.target.value) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar-search", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "⌕" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            placeholder: "Buscar por estudiante, curso o equipo",
            value: busqueda,
            onChange: (e) => cambiar(setBusqueda)(e.target.value)
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card card-flush", children: [
      visibles.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          title: "No hay solicitudes con estos filtros",
          text: "Cambia el estado, la categoría o la fecha para ver otras solicitudes."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table table-inbox", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "SOLICITANTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "FECHAS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "MOTIVO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ANTIGÜEDAD" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIONES" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: visibles.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: s.deuda ? "row-highlight" : "", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
            s.usuarioId ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/usuarios/" + s.usuarioId, className: "cell-title", children: s.estudiante }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "strong", children: s.estudiante }),
            s.deuda ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "debt-flag", children: [
              "Deuda ",
              s.deuda
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub", children: s.carrera })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: s.equipo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono nowrap", children: s.fechas }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "inbox-motivo", title: s.motivo, children: s.motivo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono nowrap", children: s.antiguedad }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestBadge, { estado: s.estado }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
            s.estado === "enviada" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-approve", onClick: () => setAprobar(s), children: "Aprobar" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-reject", onClick: () => setRechazar(s), children: "Rechazar" })
            ] }),
            s.estado === "aprobada" && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/solicitudes/" + s.id + "/entrega", children: "Registrar entrega" }),
            s.estado === "rechazada" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => setVerMotivo(s), children: "Ver motivo" })
          ] })
        ] }, s.id)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Pagination, { page: actual, pageSize: PAGE_SIZE, total: filtradas.length, noun: "solicitudes", onChange: setPagina })
    ] }),
    aprobar && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ApproveModal,
      {
        solicitud: aprobar,
        onClose: () => setAprobar(null),
        onDone: (s) => terminar("Solicitud " + s.id + " aprobada · unidad " + s.unidad + " asignada.")
      }
    ),
    rechazar && /* @__PURE__ */ jsxRuntimeExports.jsx(
      RejectModal,
      {
        solicitud: rechazar,
        onClose: () => setRechazar(null),
        onDone: (s) => terminar("Solicitud " + s.id + " rechazada. El estudiante verá el motivo.")
      }
    ),
    verMotivo && /* @__PURE__ */ jsxRuntimeExports.jsx(RejectionReasonModal, { solicitud: verMotivo, onClose: () => setVerMotivo(null) })
  ] });
}
function DeliveryPage() {
  const { codigo } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [solicitud, setSolicitud] = reactExports.useState(void 0);
  const [entregados, setEntregados] = reactExports.useState([]);
  const [fecha, setFecha] = reactExports.useState("");
  const [observaciones, setObservaciones] = reactExports.useState("");
  const [errores, setErrores] = reactExports.useState({});
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    buscarSolicitud(codigo).then((s) => {
      setSolicitud(s);
      setEntregados(s.accesorios);
      setFecha(s.fechaInicio + "T09:00");
    }).catch(() => setSolicitud(null));
  }, [codigo]);
  if (solicitud === void 0) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  if (!solicitud || solicitud.estado !== "aprobada") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Registrar entrega" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          title: "No hay una solicitud aprobada con este código",
          text: "Solo se registra la entrega de solicitudes aprobadas. Código: " + codigo + ".",
          action: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/solicitudes", className: "btn btn-primary", children: "Ir a la bandeja" })
        }
      ) })
    ] });
  }
  function cambiarAccesorio(nombre) {
    setEntregados((actuales) => actuales.includes(nombre) ? actuales.filter((a) => a !== nombre) : [...actuales, nombre]);
  }
  async function registrar(e) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    setErrores({});
    try {
      await registrarEntrega(codigo, { fechaEntrega: fecha, accesorios: entregados, observaciones });
      toast.success("Entrega registrada. La unidad " + solicitud.unidad + " quedó como prestada.");
      navigate("/manager/prestamos/" + codigo + "/constancia");
    } catch (err) {
      setErrores(err.fields || {});
      setError(err.message);
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/solicitudes", children: "Solicitudes" }),
      " / ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: codigo }),
      " / Registrar entrega"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Registrar entrega" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "card", onSubmit: registrar, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "details receipt-grid", style: { display: "grid" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "ESTUDIANTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: solicitud.estudiante })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "CÓDIGO DE PRÉSTAMO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", children: codigo })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "EQUIPO Y UNIDAD" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("dd", { children: [
            solicitud.equipo,
            " · ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: solicitud.unidad })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "DEVOLUCIÓN PACTADA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("dd", { className: "mono", children: [
            solicitud.hasta,
            " · 19:00"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ACCESORIOS ENTREGADOS" }),
      solicitud.accesorios.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "Este equipo no tiene accesorios registrados." }),
      solicitud.accesorios.map((nombre) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check-row", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: entregados.includes(nombre), onChange: () => cambiarAccesorio(nombre) }),
        " ",
        nombre
      ] }, nombre)),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "form-grid", style: { marginTop: 16 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "FECHA DE ENTREGA", error: errores.fechaEntrega, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "datetime-local", value: fecha, required: true, onChange: (e) => setFecha(e.target.value) }) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "OBSERVACIONES DEL ESTADO INICIAL", error: errores.observaciones, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "textarea",
        {
          rows: "3",
          maxLength: 300,
          value: observaciones,
          onChange: (e) => setObservaciones(e.target.value),
          placeholder: "Describe el estado en que se entrega la unidad (golpes, rayaduras, faltantes…)"
        }
      ) }),
      error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/solicitudes", className: "btn btn-secondary", children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "btn btn-primary", disabled: enviando, children: enviando ? "Registrando…" : "Registrar entrega y generar constancia" })
      ] })
    ] })
  ] });
}
const prestamo = (codigo) => "/api/v1/prestamos/" + seg(codigo);
const datosDevolucion = (codigo) => apiGet(prestamo(codigo) + "/devolucion");
const registrarDevolucion = (codigo, datos) => apiPost(prestamo(codigo) + "/devolucion", datos);
const infoRenovacion = (codigo) => apiGet(prestamo(codigo) + "/renovacion");
const renovarPrestamo = (codigo, nuevaFecha) => apiPost(prestamo(codigo) + "/renovacion", { nuevaFecha });
const registrarPago = (usuarioId) => apiPost("/api/v1/estudiantes/" + seg(usuarioId) + "/pago");
function RenewalModal({ prestamo: prestamo2, onClose, onDone }) {
  const [info, setInfo] = reactExports.useState(null);
  const [nuevaFecha, setNuevaFecha] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    infoRenovacion(prestamo2.codigo).then((i) => {
      setInfo(i);
      setNuevaFecha(i.sugerida);
    }).catch((err) => setError(err.message));
  }, [prestamo2.codigo]);
  const posible = info && info.admite && info.enEspera === 0 && !info.vencido;
  async function confirmar() {
    setEnviando(true);
    setError("");
    try {
      onDone(await renovarPrestamo(prestamo2.codigo, nuevaFecha));
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: "Renovar préstamo · " + prestamo2.codigo,
      onClose,
      footer: posible ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", disabled: enviando || !nuevaFecha, onClick: confirmar, children: enviando ? "Renovando…" : "Renovar" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cerrar" }),
        (info == null ? void 0 : info.enEspera) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/lista-espera", className: "btn btn-secondary", children: "Ver lista de espera" })
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-text", children: [
          prestamo2.estudiante,
          " · ",
          prestamo2.equipo,
          " · ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: prestamo2.unidad })
        ] }),
        error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
        !info && !error && /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}),
        posible && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "VENCIMIENTO ACTUAL", children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "text", value: dateOnly(info.vence), disabled: true }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "NUEVA FECHA", help: "Hasta el " + dateOnly(info.maxima) + ".", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "date",
                value: nuevaFecha,
                min: info.vence,
                max: info.maxima,
                onChange: (e) => setNuevaFecha(e.target.value)
              }
            ) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-success", children: [
            "Duración dentro del máximo permitido (",
            plural(info.duracionMaxima, "día", "días"),
            " más como máximo). No hay estudiantes en lista de espera por este equipo."
          ] })
        ] }),
        (info == null ? void 0 : info.enEspera) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
          "Hay ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
            plural(info.enEspera, "estudiante", "estudiantes"),
            " en espera"
          ] }),
          " por este equipo.",
          !info.admite && " Además, sus condiciones no admiten renovación."
        ] }),
        info && !info.admite && info.enEspera === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Renovación no disponible." }),
          " Las condiciones de este equipo no admiten renovación. El préstamo debe devolverse en la fecha pactada."
        ] }),
        (info == null ? void 0 : info.vencido) && info.admite && info.enEspera === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "El préstamo ya venció." }),
          " Registra primero la devolución."
        ] })
      ]
    }
  );
}
function LoanTable({ rows, lastHeader, onRenew, variant = "" }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `loans-card ${variant}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: `table ${variant.includes("border-danger") ? "table-vencidos" : ""}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "PRÉSTAMO" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "UNIDAD" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTUDIANTE" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "VENCIMIENTO" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: lastHeader }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIÓN" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "code-bold", children: p.codigo }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: p.unidad }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: p.estudiante }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: p.vence }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DueIndicator, { dias: p.dias }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/devoluciones/" + p.codigo, className: "link-action", children: p.dias > 0 ? "Devolución" : "Registrar devolución" }),
        p.dias > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "action-dot", children: "·" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link link-action", onClick: () => onRenew(p), children: "Renovar" })
        ] })
      ] })
    ] }, p.codigo)) })
  ] }) }) });
}
function ActiveLoansPage({ soloVencidos = false }) {
  const toast = useToast();
  const [renovar, setRenovar] = reactExports.useState(null);
  const [prestamos, setPrestamos] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  const [busqueda, setBusqueda] = reactExports.useState("");
  const cargar = reactExports.useCallback(() => listarPrestamosVigentes().then((lista) => {
    setPrestamos(lista);
    setError("");
  }).catch((err) => {
    setPrestamos([]);
    setError(err.message);
  }), []);
  reactExports.useEffect(() => {
    cargar();
  }, [cargar]);
  if (prestamos === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const term = busqueda.trim().toUpperCase();
  const PRESTAMOS = prestamos.filter((p) => !term || [p.codigo, p.unidad, p.estudiante].some((v) => String(v).toUpperCase().includes(term)));
  const vencidos = PRESTAMOS.filter((p) => p.dias < 0);
  const hoy = PRESTAMOS.filter((p) => p.dias === 0);
  const enCurso = PRESTAMOS.filter((p) => p.dias > 0);
  function renovado(r) {
    setRenovar(null);
    toast.success("Préstamo " + r.codigo + " renovado hasta el " + dateOnly(r.vence) + ".");
    cargar();
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: soloVencidos ? "Préstamos vencidos" : "Préstamos vigentes" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "page-subtitle", children: soloVencidos ? vencidos.length + " préstamos con retraso" : PRESTAMOS.length + " préstamos activos · " + hoy.length + " vence hoy · " + vencidos.length + " vencidos" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar-search", style: { marginLeft: "auto" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "⌕" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            placeholder: "Buscar por código de préstamo: PRE-2026-0318",
            value: busqueda,
            onChange: (e) => setBusqueda(e.target.value)
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
      "No pudimos cargar los préstamos. ",
      error
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "loan-section", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "loan-section-title danger", children: [
        "VENCIDOS · ",
        vencidos.length
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoanTable, { rows: vencidos, lastHeader: "RETRASO", onRenew: setRenovar, variant: "border-danger" })
    ] }),
    !soloVencidos && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "loan-section", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "loan-section-title warning", children: [
          "VENCEN HOY · ",
          hoy.length
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(LoanTable, { rows: hoy, lastHeader: "RETRASO", onRenew: setRenovar, variant: "border-warning bg-warning-light" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "loan-section", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "loan-section-title", children: [
          "EN CURSO · ",
          enCurso.length
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(LoanTable, { rows: enCurso, lastHeader: "DÍAS RESTANTES", onRenew: setRenovar, variant: "border-default" })
      ] })
    ] }),
    renovar && /* @__PURE__ */ jsxRuntimeExports.jsx(RenewalModal, { prestamo: renovar, onClose: () => setRenovar(null), onDone: renovado })
  ] });
}
function ReturnPage() {
  const { codigo = "" } = useParams();
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = reactExports.useState(codigo);
  const [datos, setDatos] = reactExports.useState(void 0);
  const [vigentes, setVigentes] = reactExports.useState(null);
  reactExports.useEffect(() => {
    setBusqueda(codigo);
    if (!codigo) {
      listarPrestamosVigentes().then(setVigentes).catch(() => setVigentes([]));
      return;
    }
    setDatos(void 0);
    datosDevolucion(codigo).then(setDatos).catch(() => setDatos(null));
  }, [codigo]);
  function buscar() {
    const valor = busqueda.trim().toUpperCase();
    if (valor) navigate("/manager/devoluciones/" + valor);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/prestamos", children: "Préstamos vigentes" }),
      " / Registrar devolución"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Registrar devolución" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", style: { marginBottom: 16 }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "return-search", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "BUSCAR PRÉSTAMO", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          className: "mono",
          value: busqueda,
          placeholder: "PRE-2026-0291",
          onChange: (e) => setBusqueda(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") buscar();
          }
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: buscar, children: "Buscar" })
    ] }) }),
    !codigo ? /* @__PURE__ */ jsxRuntimeExports.jsx(VigentesParaElegir, { vigentes }) : datos === void 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) : datos ? (
      // key: al buscar otro código el formulario empieza de nuevo
      /* @__PURE__ */ jsxRuntimeExports.jsx(ReturnForm, { datos }, datos.prestamo.codigo)
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: "No encontramos un préstamo vigente con ese código",
        text: "Revisa el código " + codigo + " en la lista de préstamos vigentes.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/prestamos", className: "btn btn-primary", children: "Ver préstamos vigentes" })
      }
    ) })
  ] });
}
function VigentesParaElegir({ vigentes }) {
  if (!vigentes) return /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {});
  if (vigentes.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "No hay préstamos vigentes", text: "Cuando se registre una entrega, el préstamo aparecerá aquí." }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "PRÉSTAMO" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTUDIANTE" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO Y UNIDAD" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "VENCIMIENTO" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("th", {})
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: vigentes.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: p.codigo }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: p.estudiante }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
        p.equipo,
        " · ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: p.unidad })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "mono", children: [
        p.vence,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(DueIndicator, { dias: p.dias })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "actions", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/devoluciones/" + p.codigo, children: "Registrar devolución" }) })
    ] }, p.codigo)) })
  ] }) }) });
}
const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta + "T00:00:00Z") - Date.parse(desde + "T00:00:00Z")) / 864e5);
function ReturnForm({ datos }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { prestamo: prestamo2, accesorios, penalidadDia, otrasLibres, reserva } = datos;
  const entrega = prestamo2.entrega.split(" ")[0].split("/").reverse().join("-");
  const [fecha, setFecha] = reactExports.useState(FECHA_CORTE >= entrega ? FECHA_CORTE : prestamo2.venceIso);
  const [estado, setEstado] = reactExports.useState("sin_novedades");
  const [devueltos, setDevueltos] = reactExports.useState(accesorios);
  const [descripcion, setDescripcion] = reactExports.useState("");
  const [mantenimiento, setMantenimiento] = reactExports.useState(true);
  const [errores, setErrores] = reactExports.useState({});
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  function cambiarAccesorio(nombre) {
    const quedan = devueltos.includes(nombre) ? devueltos.filter((a) => a !== nombre) : [...devueltos, nombre];
    setDevueltos(quedan);
    if (quedan.length < accesorios.length && estado === "sin_novedades") setEstado("faltantes");
  }
  const retraso = fecha ? Math.max(0, diasEntre(prestamo2.venceIso, fecha)) : 0;
  const penalidad = retraso * penalidadDia;
  const aMantenimiento = estado !== "sin_novedades" && mantenimiento;
  async function guardar(e) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    setErrores({});
    try {
      const r = await registrarDevolucion(prestamo2.codigo, { fecha, estado, devueltos, descripcion, mantenimiento });
      toast.success(
        "Devolución de " + r.codigo + " registrada" + (r.penalidad ? " · penalidad " + money(r.penalidad) : " sin penalidad") + " · la unidad quedó " + (r.unidadEstado === "mantenimiento" ? "en mantenimiento." : "disponible.")
      );
      navigate("/manager/prestamos");
    } catch (err) {
      setErrores(err.fields || {});
      setError(err.message);
      setEnviando(false);
    }
  }
  const acciones = (texto) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/prestamos", className: "btn btn-secondary", children: "Cancelar" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "btn btn-primary", disabled: enviando, children: enviando ? "Guardando…" : texto })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: guardar, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "receipt-grid", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "CÓDIGO DE PRÉSTAMO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", style: { margin: 0 }, children: prestamo2.codigo })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "ESTUDIANTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { style: { margin: 0 }, children: prestamo2.estudiante })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "EQUIPO Y UNIDAD" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("dd", { style: { margin: 0 }, children: [
            prestamo2.equipo,
            " · ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: prestamo2.unidad })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "DEVOLUCIÓN PACTADA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", style: { margin: 0 }, children: prestamo2.vence })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "section-label", children: "RETORNO REAL" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", style: { margin: 0 }, children: fecha ? dateOnly(fecha) : "—" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "VERIFICACIÓN DE ACCESORIOS" }),
      accesorios.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "No se entregaron accesorios con este préstamo." }),
      accesorios.map((nombre) => {
        const falta = !devueltos.includes(nombre);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "label",
          {
            className: "check-row",
            style: falta ? { border: "1px solid #B4322B", background: "#FCEDEC", color: "#B4322B" } : void 0,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: !falta, onChange: () => cambiarAccesorio(nombre) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: nombre }),
              falta && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "text-danger", style: { marginLeft: "auto" }, children: "faltante" })
            ]
          },
          nombre
        );
      }),
      errores.devueltos && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-danger", children: errores.devueltos }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ESTADO DE RETORNO" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "radio-group", children: [["sin_novedades", "Sin novedades"], ["danos", "Con daños"], ["faltantes", "Faltantes"]].map(([v, l]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "radio", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "radio", name: "estado", checked: estado === v, onChange: () => setEstado(v) }),
        " ",
        l
      ] }, v)) }),
      errores.estado && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-danger", children: errores.estado }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "form-grid", style: { marginTop: 16 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "FECHA DE RETORNO", error: errores.fecha, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", value: fecha, min: entrega, required: true, onChange: (e) => setFecha(e.target.value) }) }) }),
      retraso > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "penalty-box", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
          plural(retraso, "día", "días"),
          " de retraso."
        ] }),
        " Penalidad calculada:",
        " ",
        money(penalidad),
        " (",
        money(penalidadDia),
        " por día). Se suma a la deuda del estudiante, que no podrá solicitar equipos hasta regularizar."
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-success", style: { marginTop: 8 }, children: [
        "Devolución a tiempo · 0 días de retraso. Sin penalidad.",
        estado === "sin_novedades" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          " La unidad ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: prestamo2.unidad }),
          " vuelve al estado «Disponible»."
        ] })
      ] }),
      error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
      estado === "sin_novedades" && acciones("Registrar devolución")
    ] }),
    estado !== "sin_novedades" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Registrar daños o faltantes" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: estado === "danos" ? "DESCRIPCIÓN DEL DAÑO" : "DESCRIPCIÓN DE LO QUE FALTA", error: errores.descripcion, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "textarea",
        {
          rows: "3",
          maxLength: 300,
          value: descripcion,
          onChange: (e) => setDescripcion(e.target.value),
          placeholder: "Describe el daño o lo que falta (mínimo 10 caracteres)"
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ACCESORIOS FALTANTES" }),
      accesorios.filter((a) => !devueltos.includes(a)).length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "Todos los accesorios entregados volvieron." }) : accesorios.filter((a) => !devueltos.includes(a)).map((nombre) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check-row", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: true, readOnly: true }),
        " ",
        nombre
      ] }, nombre)),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "switch-row", style: { marginTop: 12 }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: mantenimiento, onChange: (e) => setMantenimiento(e.target.checked) }),
        " ",
        "Derivar la unidad a mantenimiento"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Efecto sobre el inventario." }),
        " La unidad ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: prestamo2.unidad }),
        " ",
        aMantenimiento ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          "pasará a «En mantenimiento» en lugar de volver a «Disponible»; el equipo seguirá con ",
          plural(otrasLibres, "unidad libre", "unidades libres"),
          "."
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "volverá a «Disponible»." }),
        aMantenimiento && reserva && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          " Hay una reserva del ",
          reserva.rango,
          " (",
          reserva.estudiante,
          ") que podría necesitar reasignarse."
        ] })
      ] }),
      acciones("Guardar y cerrar devolución")
    ] })
  ] });
}
function BlockModal({ usuario, desbloquear = false, onClose, onConfirm }) {
  const accion = desbloquear ? "Desbloquear cuenta" : "Bloquear cuenta";
  const motivos = desbloquear ? MOTIVOS_DESBLOQUEO : MOTIVOS_BLOQUEO;
  const [form, setForm] = reactExports.useState({ motivo: "", detalle: "" });
  const [errors, setErrors] = reactExports.useState({});
  const [serverError, setServerError] = reactExports.useState("");
  const [busy, setBusy] = reactExports.useState(false);
  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: void 0 });
    setServerError("");
  }
  async function submit() {
    const errs = validateBloqueo(form, motivos);
    setErrors(errs);
    if (hasErrors(errs)) return;
    if (!onConfirm) return onClose();
    setBusy(true);
    try {
      await onConfirm(form);
    } catch (err) {
      setErrors(err.fields || {});
      setServerError(err.message);
      setBusy(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: accion,
      onClose: busy ? () => {
      } : onClose,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, disabled: busy, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn " + (desbloquear ? "btn-primary" : "btn-danger"), onClick: submit, disabled: busy, children: busy ? "Procesando…" : accion })
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "modal-text", children: desbloquear ? "¿Desbloquear la cuenta de " + usuario + "? Podrá volver a solicitar equipos." : "¿Bloquear la cuenta de " + usuario + "? No podrá solicitar ni reservar equipos hasta que se desbloquee." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "danger", children: serverError }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MOTIVO", error: errors.motivo, help: "Queda registrado en el historial del estudiante.", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { name: "motivo", value: form.motivo, onChange, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", disabled: true, children: "Selecciona un motivo" }),
          motivos.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: m }, m))
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "DETALLE", error: errors.detalle, help: form.detalle.length + " / " + MAX_DETALLE_BLOQUEO, children: /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { name: "detalle", rows: "3", maxLength: MAX_DETALLE_BLOQUEO, placeholder: "Describe el motivo", value: form.detalle, onChange }) })
      ]
    }
  );
}
function devolucionTexto(h) {
  if (h.estado === "devuelta") return dateOnly(h.devolucion);
  return (h.vencido ? "vencido · " : "en curso · vence ") + dateOnly(h.vence);
}
function StudentHistoryPage() {
  const { id } = useParams();
  const { getEstudiante, bloquearCuenta, desbloquearCuenta, version } = useMetrics();
  const toast = useToast();
  const [e, setE] = reactExports.useState(null);
  const [noExiste, setNoExiste] = reactExports.useState(false);
  const [modal, setModal] = reactExports.useState(null);
  const [recargas, setRecargas] = reactExports.useState(0);
  reactExports.useEffect(() => {
    let vigente = true;
    setNoExiste(false);
    getEstudiante(id).then((d) => {
      if (vigente) setE(d);
    }).catch(() => {
      if (vigente) setNoExiste(true);
    });
    return () => {
      vigente = false;
    };
  }, [id, version, recargas, getEstudiante]);
  if (noExiste) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Historial del estudiante" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          title: "No encontramos a este estudiante",
          text: "Puede que el enlace sea incorrecto o que la cuenta ya no exista.",
          action: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/usuarios", className: "btn btn-primary", children: "Ir a usuarios" })
        }
      ) })
    ] });
  }
  if (!e || e.id !== id) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const bloqueado = e.estado === "bloqueado";
  async function onConfirm(datos) {
    if (modal === "desbloquear") {
      const r = await desbloquearCuenta(e.id, datos);
      toast.success("Cuenta desbloqueada. Su estado ahora es «" + r.estadoLabel + "».");
    } else {
      await bloquearCuenta(e.id, datos);
      toast.success("Cuenta bloqueada. El motivo quedó registrado en su historial.");
    }
    setModal(null);
  }
  async function pagar() {
    try {
      await registrarPago(e.id);
      toast.success("Pago registrado. " + e.nombre + " ya no tiene deuda pendiente.");
      setRecargas((n) => n + 1);
    } catch (err) {
      toast.error(err.message);
    }
    setModal(null);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/usuarios", children: "Usuarios" }),
      " / Estudiantes / ",
      e.nombre
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: e.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          e.carrera,
          " · ",
          e.ciclo,
          ".º ciclo · código ",
          e.codigo,
          " · ",
          e.correo
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header-actions", children: [
        e.deuda > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: () => setModal("pago"), children: "Registrar pago" }),
        bloqueado ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", onClick: () => setModal("desbloquear"), children: "Desbloquear cuenta" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-danger", onClick: () => setModal("bloquear"), children: "Bloquear cuenta" })
      ] })
    ] }),
    e.deuda > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Aviso de deuda pendiente." }),
      " ",
      money(e.deuda),
      e.prestamoDeuda && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        " ",
        "por ",
        e.diasRetraso ? plural(e.diasRetraso, "día", "días") + " de retraso en" : "el préstamo",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: e.prestamoDeuda })
      ] }),
      ". No puede solicitar equipos."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stat-grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "PRÉSTAMOS", value: e.prestamos, hint: e.prestamosVigentes ? plural(e.prestamosVigentes, "en curso", "en curso") : null }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "RETRASOS ACUMULADOS", value: e.retrasos, tone: e.retrasos ? "danger" : "" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "PENALIDADES", value: money(e.deuda), tone: e.deuda ? "warning" : "" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card stat-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ESTADO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: e.estado }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: e.historial.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: "Sin préstamos registrados",
        text: "Cuando el estudiante tenga préstamos, aparecerán aquí con sus retrasos y penalidades."
      }
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "PRÉSTAMO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO Y UNIDAD" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ENTREGA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "DEVOLUCIÓN" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "RETRASO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "PENALIDAD" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: e.historial.map((h) => {
        const penalidad = h.penalidad || (h.codigo === e.prestamoDeuda ? e.deuda : 0);
        const pagada = h.penalidad ? h.penalidadPagada : false;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: h.codigo }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
            h.equipo,
            " · ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: h.unidad })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: dateOnly(h.entrega) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono " + (h.vencido ? "text-danger" : ""), children: devolucionTexto(h) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: h.retraso ? "text-danger strong" : "text-muted", children: h.retraso ? h.retraso + " d" : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: penalidad ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            money(penalidad),
            " ",
            pagada ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge badge-success", children: "pagada" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge badge-danger", children: "pendiente" })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted", children: "—" }) })
        ] }, h.codigo);
      }) })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Bloqueos de la cuenta" }),
      e.bloqueos.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", style: { margin: 0 }, children: "La cuenta no tiene bloqueos registrados." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "block-log", children: e.bloqueos.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: dateTime(b.fecha) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge " + (b.accion === "bloqueo" ? "badge-danger" : "badge-success"), children: b.accion === "bloqueo" ? "Bloqueo" : "Desbloqueo" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
            b.motivo,
            "."
          ] }),
          " ",
          b.detalle,
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cell-sub", children: [
            " · ",
            b.encargado
          ] })
        ] })
      ] }, b.id)) })
    ] }),
    modal === "pago" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        title: "Registrar pago",
        message: "¿Confirmas que " + e.nombre + " pagó en caja " + money(e.deuda) + "? Su deuda quedará en S/ 0.00.",
        confirmLabel: "Registrar pago",
        onConfirm: pagar,
        onCancel: () => setModal(null)
      }
    ),
    (modal === "bloquear" || modal === "desbloquear") && /* @__PURE__ */ jsxRuntimeExports.jsx(
      BlockModal,
      {
        usuario: e.nombre,
        desbloquear: modal === "desbloquear",
        onClose: () => setModal(null),
        onConfirm
      }
    )
  ] });
}
function ManagerReservationsPage() {
  const [RESERVAS_ALMACEN, setReservas] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    listarReservasAlmacen().then(setReservas).catch((e) => {
      setReservas([]);
      setError(e.message);
    });
  }, []);
  if (RESERVAS_ALMACEN === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Reservas" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          RESERVAS_ALMACEN.filter((r) => r.estado === "confirmada").length,
          " reservas confirmadas ·",
          " ",
          RESERVAS_ALMACEN.filter((r) => r.estado === "en_espera").length,
          " en lista de espera ·",
          " ",
          RESERVAS_ALMACEN.filter((r) => r.estado === "cumplida").length,
          " convertida en préstamo"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/lista-espera", className: "btn btn-secondary", children: "Ver lista de espera" })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
      "No pudimos cargar las reservas. ",
      error
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card card-flush", children: [
      RESERVAS_ALMACEN.length === 0 && !error && /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "No hay reservas vigentes", text: "Las reservas de los estudiantes aparecerán aquí." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTUDIANTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "RANGO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIÓN" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: RESERVAS_ALMACEN.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "strong", children: r.estudiante }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: r.equipo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: r.rango }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestBadge, { estado: r.estado }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
            r.estado === "en_espera" && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/lista-espera", children: "Ver cola" }),
            r.estado === "confirmada" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted", children: "Confirmada" }),
            r.estado === "cumplida" && (r.esPrestamo ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/prestamos/" + r.prestamo + "/constancia", children: "Ver préstamo" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/manager/solicitudes", children: [
              "Ver solicitud ",
              r.prestamo
            ] }))
          ] })
        ] }, r.id)) })
      ] }) })
    ] })
  ] });
}
function EstadoCola({ estado, onAsignar }) {
  if (estado === "deuda") return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge badge-danger", children: "Con deuda" });
  if (estado === "pausa") return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "badge badge-muted", children: "En pausa" });
  return /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onAsignar, children: "Asignar" });
}
function WaitlistPage() {
  const toast = useToast();
  const [listaEspera, setListaEspera] = reactExports.useState(null);
  const cargar = reactExports.useCallback(() => listarListaEspera().then(setListaEspera).catch((e) => {
    setListaEspera([]);
    toast.error(e.message);
  }), [toast]);
  reactExports.useEffect(() => {
    cargar();
  }, [cargar]);
  if (listaEspera === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  async function asignar(p, equipo) {
    try {
      await asignarDeLista(p.id);
      toast.success(p.nombre + " ya tiene reserva confirmada de " + equipo + " (" + p.rango + ").");
    } catch (e) {
      toast.error(e.message || "No se pudo asignar.");
    }
    cargar();
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page-header", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Lista de espera" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
        listaEspera.length,
        " equipos con reservas en espera ·",
        " ",
        listaEspera.reduce((n, g) => n + g.cola.length, 0),
        " estudiantes en cola"
      ] })
    ] }) }),
    listaEspera.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "No hay estudiantes en lista de espera." }),
    listaEspera.map((grupo) => /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card card-flush", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-body", style: { paddingBottom: 8 }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "card-title", style: { margin: 0 }, children: [
        grupo.equipo,
        " · ",
        grupo.cola.length,
        " en espera"
      ] }) }),
      grupo.aviso && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-warning", style: { margin: "0 24px 12px" }, children: grupo.aviso }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "queue", children: grupo.cola.map((p, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "queue-pos", children: i + 1 }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "strong", children: p.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: p.rango }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(EstadoCola, { estado: p.estado, onAsignar: () => asignar(p, grupo.equipo) }) })
      ] }, p.id)) })
    ] }, grupo.equipoId))
  ] });
}
function DateRangeFilter() {
  const { rango, setRango } = useMetrics();
  const [form, setForm] = reactExports.useState(rango);
  const [errors, setErrors] = reactExports.useState({});
  reactExports.useEffect(() => {
    setForm(rango);
  }, [rango]);
  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: void 0 });
  }
  function onSubmit(e) {
    e.preventDefault();
    const errs = validateRango(form, FECHA_CORTE);
    setErrors(errs);
    if (!hasErrors(errs)) setRango(form);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "range-filter", onSubmit, noValidate: true, "aria-label": "Rango de fechas", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "DESDE", error: errors.desde, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", name: "desde", value: form.desde, max: FECHA_CORTE, onChange }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "HASTA", error: errors.hasta, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", name: "hasta", value: form.hasta, max: FECHA_CORTE, onChange }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "btn btn-secondary", children: "Aplicar" })
  ] });
}
function variacionTexto(v) {
  if (v === null) return "sin préstamos en el periodo anterior";
  return (v > 0 ? "+" : "") + v + " % frente al periodo anterior";
}
function descargar(nombre, contenido) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function MetricsDashboardPage() {
  const { rango, getTablero, exportarTablero } = useMetrics();
  const toast = useToast();
  const [data, setData] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  const [exportando, setExportando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    let vigente = true;
    setError("");
    getTablero(rango).then((d) => {
      if (vigente) setData(d);
    }).catch((err) => {
      if (vigente) setError(err.message);
    });
    return () => {
      vigente = false;
    };
  }, [rango, getTablero]);
  async function onExportar() {
    setExportando(true);
    try {
      const { nombre, contenido } = await exportarTablero(rango);
      descargar(nombre, contenido);
      toast.success("Se descargó el archivo " + nombre + ".");
    } catch (err) {
      toast.error("No se pudo exportar el tablero. " + err.message);
    } finally {
      setExportando(false);
    }
  }
  const k = data == null ? void 0 : data.kpis;
  const maxMes = data ? Math.max(1, ...data.porMes.map((m) => m.total)) : 1;
  const totalMes = data ? data.porMes.reduce((s, m) => s + m.total, 0) : 0;
  const totalInv = data ? data.estadoInventario.reduce((s, e) => s + e.total, 0) : 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Tablero del almacén" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          "Almacén H-102 · datos al ",
          data ? dateOnly(data.fechaCorte) : "…"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DateRangeFilter, {}),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/ranking", className: "btn btn-secondary", style: { marginTop: 21 }, children: "Ver ranking" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", style: { marginTop: 21 }, onClick: onExportar, disabled: !data || exportando, children: exportando ? "Exportando…" : "Exportar" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "danger", children: error }),
    !data ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, { text: "Calculando métricas…" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stat-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "PRÉSTAMOS DEL PERIODO", value: k.prestamosPeriodo, hint: variacionTexto(k.variacion) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "UNIDADES DISPONIBLES", value: k.disponibles, hint: "de " + k.totalUnidades + " registradas" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          StatCard,
          {
            label: "PRÉSTAMOS VENCIDOS",
            value: k.vencidos,
            hint: money(k.deudaTotal) + " en penalidades pendientes",
            tone: k.vencidos ? "danger" : ""
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          StatCard,
          {
            label: "EN MANTENIMIENTO",
            value: k.mantenimiento,
            hint: "unidades fuera de servicio",
            tone: k.mantenimiento ? "warning" : ""
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chart-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Préstamos por mes" }),
          totalMes === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            EmptyState,
            {
              title: "Sin préstamos en el periodo",
              text: "Prueba con un rango de fechas más amplio."
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bar-chart", role: "img", "aria-label": "Préstamos por mes", children: data.porMes.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bar-col", title: m.mes + " " + m.anio + ": " + m.total, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "bar-value", children: m.total }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bar" + (m.total ? "" : " empty"), style: { height: Math.max(2, m.total / maxMes * 85) + "%" } })
            ] }, m.clave)) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bar-labels", children: data.porMes.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: m.mes }, m.clave)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Estado del inventario" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "hbar-list", children: data.estadoInventario.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: e.label }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-fill " + e.tone, style: { width: (totalInv ? e.total / totalInv * 100 : 0) + "%" } }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: e.total })
          ] }, e.estado)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "inline-note chart-note", children: [
            data.resumen.promedioDias === null ? "Aún no hay devoluciones registradas en el periodo." : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              "Tiempo promedio de préstamo: ",
              data.resumen.promedioDias,
              " días · devoluciones a tiempo: ",
              data.resumen.aTiempo,
              " %"
            ] }),
            data.resumen.unidadMasSolicitada && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              " · unidad más solicitada: ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: data.resumen.unidadMasSolicitada })
            ] }),
            "."
          ] })
        ] })
      ] })
    ] })
  ] });
}
const COLORES_SERIE = ["var(--primary)", "var(--accent)"];
function RankingPage() {
  const { rango, getRanking } = useMetrics();
  const [categoria, setCategoria] = reactExports.useState("");
  const [data, setData] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    let vigente = true;
    setError("");
    getRanking({ ...rango, categoria }).then((d) => {
      if (vigente) setData(d);
    }).catch((err) => {
      if (vigente) setError(err.message);
    });
    return () => {
      vigente = false;
    };
  }, [rango, categoria, getRanking]);
  const maxCarrera = data ? Math.max(1, ...data.porCarrera.map((c) => c.total)) : 1;
  const maxMes = data ? Math.max(1, ...data.porMesCategoria.map((m) => m.valores.reduce((s, v) => s + v, 0))) : 1;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/tablero", children: "Tablero" }),
      " / Ranking"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Ranking de equipos" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          "Periodo del ",
          dateOnly(rango.desde),
          " al ",
          dateOnly(rango.hasta),
          data && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            " · ",
            data.totalPrestamos,
            " préstamos"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DateRangeFilter, {}),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", style: { marginTop: 21 }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Categoría:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: categoria, onChange: (e) => setCategoria(e.target.value), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todas" }),
            CATEGORIAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: c }, c))
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "danger", children: error }),
    !data ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, { text: "Calculando ranking…" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ranking-grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card card-flush", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-body", style: { paddingBottom: 0 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Más solicitados" }) }),
        data.masSolicitados.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "Sin préstamos en el periodo", text: "Ningún equipo de esta selección se prestó en el rango elegido." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "#" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "num", children: "PRÉSTAMOS" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "USO" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: data.masSolicitados.map((f, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: i + 1 }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario/" + f.id, className: "cell-title", children: f.nombre }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub", children: f.categoria })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "num mono", children: f.prestamos }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { style: { minWidth: 140 }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-fill", style: { width: f.uso + "%" } }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cell-sub mono", children: [
                f.uso,
                " %"
              ] })
            ] })
          ] }, f.id)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card card-flush", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-body", style: { paddingBottom: 0 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Sin movimiento" }) }),
        data.sinMovimiento.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "Todos los equipos tuvieron préstamos", text: "No hay equipos sin movimiento en el periodo." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "num", children: "UNIDADES" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ÚLTIMO PRÉSTAMO" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: data.sinMovimiento.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/inventario/" + f.id, className: "cell-title", children: f.nombre }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub", children: f.categoria })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "num mono", children: f.unidades }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono " + (f.ultimoPrestamo ? "" : "text-muted"), children: f.ultimoPrestamo ? dateOnly(f.ultimoPrestamo) : "sin registros" })
          ] }, f.id)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Préstamos por carrera" }),
        data.porCarrera.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "Sin préstamos en el periodo" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "hbar-list", children: data.porCarrera.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.carrera }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hbar-fill", style: { width: c.total / maxCarrera * 100 + "%" } }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: c.total })
        ] }, c.carrera)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Préstamos por mes y categoría" }),
        data.totalPrestamos === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { title: "Sin préstamos en el periodo" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "stacked-bars", role: "img", "aria-label": "Préstamos por mes y categoría", children: data.porMesCategoria.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "stacked-col",
              title: m.mes + ": " + data.series.map((s, i) => s + " " + m.valores[i]).join(" · "),
              children: [...m.valores].reverse().map((v, j, arr) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "bar",
                  style: {
                    height: v / maxMes * 90 + "%",
                    background: COLORES_SERIE[arr.length - 1 - j],
                    borderRadius: j === arr.findIndex((x) => x > 0) ? "var(--radius) var(--radius) 0 0" : 0
                  }
                },
                j
              ))
            },
            m.clave
          )) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bar-labels", children: data.porMesCategoria.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: m.mes }, m.clave)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chart-legend", children: data.series.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-dot", style: { background: COLORES_SERIE[i] } }),
            s
          ] }, s)) })
        ] })
      ] })
    ] })
  ] });
}
const ESTADOS_ESTUDIANTE = ["habilitado", "con_deuda", "bloqueado"];
function UsersPage() {
  const { listEstudiantes, bloquearCuenta, desbloquearCuenta, version } = useMetrics();
  const toast = useToast();
  const [filtros, setFiltros] = reactExports.useState({ carrera: "", estado: "", q: "" });
  const [page, setPage] = reactExports.useState(1);
  const [data, setData] = reactExports.useState(null);
  const [modal, setModal] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let vigente = true;
    listEstudiantes({ ...filtros, page }).then((d) => {
      if (vigente) setData(d);
    });
    return () => {
      vigente = false;
    };
  }, [filtros, page, version, listEstudiantes]);
  function setFiltro(name, value) {
    setFiltros((f) => ({ ...f, [name]: value }));
    setPage(1);
  }
  async function onConfirm(datos) {
    const { usuario, desbloquear } = modal;
    if (desbloquear) {
      const r2 = await desbloquearCuenta(usuario.id, datos);
      toast.success("Cuenta de " + usuario.nombre + " desbloqueada. Su estado ahora es «" + r2.estadoLabel + "».");
    } else {
      await bloquearCuenta(usuario.id, datos);
      toast.success("Cuenta de " + usuario.nombre + " bloqueada. El motivo quedó registrado en su historial.");
    }
    setModal(null);
  }
  const activos = [
    filtros.carrera && "Carrera: " + filtros.carrera,
    filtros.estado && "Estado: " + ESTADOS_USUARIO[filtros.estado],
    filtros.q && "Búsqueda: " + filtros.q
  ].filter(Boolean);
  function quitarFiltro(chip) {
    if (chip.startsWith("Carrera")) setFiltro("carrera", "");
    else if (chip.startsWith("Estado")) setFiltro("estado", "");
    else setFiltro("q", "");
  }
  const r = data == null ? void 0 : data.resumen;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page-header", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Gestión de usuarios" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "page-subtitle", children: r ? plural(r.total, "estudiante", "estudiantes") + " · " + r.conDeuda + " con deuda · " + plural(r.bloqueados, "bloqueado", "bloqueados") : "Cargando…" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Carrera:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: filtros.carrera, onChange: (e) => setFiltro("carrera", e.target.value), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todas" }),
          CARRERAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: c }, c))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Estado:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: filtros.estado, onChange: (e) => setFiltro("estado", e.target.value), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todos" }),
          ESTADOS_ESTUDIANTE.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: k, children: ESTADOS_USUARIO[k] }, k))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar-search", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "⌕" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            placeholder: "Buscar por nombre, código o correo",
            "aria-label": "Buscar por nombre, código o correo",
            value: filtros.q,
            onChange: (e) => setFiltro("q", e.target.value)
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ActiveFilters,
      {
        items: activos,
        onRemove: quitarFiltro,
        onClear: () => {
          setFiltros({ carrera: "", estado: "", q: "" });
          setPage(1);
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: !data ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) : data.total === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: "No encontramos estudiantes",
        text: "Ningún estudiante coincide con los filtros o la búsqueda.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: () => {
          setFiltros({ carrera: "", estado: "", q: "" });
          setPage(1);
        }, children: "Limpiar filtros" })
      }
    ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "USUARIO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "CARRERA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "num", children: "PRÉSTAMOS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "num", children: "RETRASOS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "DEUDA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIÓN" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: data.items.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/usuarios/" + u.id, className: "cell-title", children: u.nombre }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub mono", children: u.codigo })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: shortCarrera(u.carrera) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "num mono", children: u.prestamos }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "num mono " + (u.retrasos ? "text-danger" : ""), children: u.retrasos }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: u.deuda ? "strong" : "text-muted", children: u.deuda ? money(u.deuda) : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: u.estado }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
            u.estado === "habilitado" && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/manager/usuarios/" + u.id, children: "Ver historial" }),
            u.estado === "con_deuda" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link danger", onClick: () => setModal({ usuario: u }), children: "Bloquear cuenta" }),
            u.estado === "bloqueado" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => setModal({ usuario: u, desbloquear: true }), children: "Desbloquear" })
          ] })
        ] }, u.id)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Pagination, { page: data.page, pageSize: data.pageSize, total: data.total, noun: "usuarios", onChange: setPage })
    ] }) }),
    modal && /* @__PURE__ */ jsxRuntimeExports.jsx(
      BlockModal,
      {
        usuario: modal.usuario.nombre,
        desbloquear: modal.desbloquear,
        onClose: () => setModal(null),
        onConfirm
      }
    )
  ] });
}
function Shell() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(InventoryProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MetricsProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ManagerLayout, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}) }) }) });
}
function App() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Routes, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Route, { element: /* @__PURE__ */ jsxRuntimeExports.jsx(Shell, {}), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Navigate,
          {
            to: "/manager/inventario",
            replace: true
          }
        )
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager/cuenta",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(MyAccountPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager/inventario",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(InventoryPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager/inventario/nuevo",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentFormPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager/inventario/:id",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentDetailPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/manager/inventario/:id/editar",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentFormPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/solicitudes", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestsInboxPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/solicitudes/:codigo/entrega", element: /* @__PURE__ */ jsxRuntimeExports.jsx(DeliveryPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/prestamos", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ActiveLoansPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/prestamos/:codigo/constancia", element: /* @__PURE__ */ jsxRuntimeExports.jsx(DeliveryReceiptPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/vencidos", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ActiveLoansPage, { soloVencidos: true }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/devoluciones", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ReturnPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/devoluciones/:codigo", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ReturnPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/usuarios/:id", element: /* @__PURE__ */ jsxRuntimeExports.jsx(StudentHistoryPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/reservas", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ManagerReservationsPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/lista-espera", element: /* @__PURE__ */ jsxRuntimeExports.jsx(WaitlistPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/tablero", element: /* @__PURE__ */ jsxRuntimeExports.jsx(MetricsDashboardPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/ranking", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RankingPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/manager/usuarios", element: /* @__PURE__ */ jsxRuntimeExports.jsx(UsersPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "*",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {})
      }
    )
  ] }) });
}
const container = document.getElementById("root");
if (container) {
  client.createRoot(container).render(
    /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(BrowserRouter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ToastProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) }) }) })
  );
}
