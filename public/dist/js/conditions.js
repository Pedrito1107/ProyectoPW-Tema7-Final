import { j as jsxRuntimeExports } from "./NotFoundPage.js";
const money = (n) => "S/ " + Number(n || 0).toFixed(2);
function CondicionesPreview({ c }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
    "Préstamo de hasta ",
    /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
      c.duracionMaxima,
      " ",
      c.duracionMaxima === 1 ? "día calendario" : "días calendario"
    ] }),
    ".",
    " ",
    c.requiereAutorizacion ? "Requiere la autorización del docente del curso asociado. " : "No requiere autorización adicional. ",
    c.admiteRenovacion ? "Admite una renovación. " : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "No admite renovación." }),
      " "
    ] }),
    "El retraso genera una penalidad de ",
    /* @__PURE__ */ jsxRuntimeExports.jsx("b", { className: "money", children: money(c.penalidadDia) }),
    " por día."
  ] });
}
function CondicionesFicha({ c }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
    "Hasta ",
    /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
      c.duracionMaxima,
      " ",
      c.duracionMaxima === 1 ? "día calendario" : "días calendario"
    ] }),
    " · ",
    c.requiereAutorizacion ? "requiere autorización del docente" : "no requiere autorización adicional",
    " · ",
    c.admiteRenovacion ? "admite una renovación" : "no admite renovación",
    " · ",
    "penalidad de ",
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "money", children: money(c.penalidadDia) }),
    " por día de retraso."
  ] });
}
export {
  CondicionesPreview as C,
  CondicionesFicha as a
};
