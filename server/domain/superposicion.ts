import type { Sesion } from "@shared/types"
import { aMinutos } from "./fechas"
import { ocupaRango } from "./horarios"

type Reserva = Pick<Sesion, "mentoraId" | "fecha" | "horaInicio" | "horaFin">

export function haySuperposicion(
  sesiones: ReadonlyArray<Reserva & Pick<Sesion, "estado">>,
  nueva: Reserva,
): boolean {
  const inicio = aMinutos(nueva.horaInicio)
  const fin = aMinutos(nueva.horaFin)
  return sesiones.some(
    (s) =>
      s.estado === "confirmada" &&
      s.mentoraId === nueva.mentoraId &&
      s.fecha === nueva.fecha &&
      ocupaRango(s, inicio, fin),
  )
}
