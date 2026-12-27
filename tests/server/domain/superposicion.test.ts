import { haySuperposicion } from "../../../server/domain/superposicion"

const reserva = { mentoraId: "m1", fecha: "2026-10-19", horaInicio: "10:00", horaFin: "11:00" }
const confirmada = { ...reserva, estado: "confirmada" as const }

describe("haySuperposicion", () => {
  it.each([
    ["09:30", "10:15", true],
    ["10:30", "11:15", true],
    ["10:00", "11:00", true],
    ["10:15", "10:45", true],
    ["09:30", "11:30", true],
    ["09:30", "10:00", false],
    ["11:00", "11:30", false],
  ] as const)("compara %s–%s con 10:00–11:00", (horaInicio, horaFin, esperado) => {
    expect(haySuperposicion([confirmada], { ...reserva, horaInicio, horaFin })).toBe(esperado)
  })

  it("ignora canceladas, otras mentoras y otras fechas", () => {
    expect(haySuperposicion([
      { ...confirmada, estado: "cancelada" },
      { ...confirmada, mentoraId: "m2" },
      { ...confirmada, fecha: "2026-10-20" },
    ], reserva)).toBe(false)
  })
})
