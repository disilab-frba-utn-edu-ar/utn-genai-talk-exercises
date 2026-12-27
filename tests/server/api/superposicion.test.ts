import { crearAppDePrueba, sesionDePrueba } from "./helpers"

it("POST /api/sesiones rechaza una superposición parcial sin guardar la reserva", async () => {
  const existente = sesionDePrueba({ horaFin: "19:00" })
  const { api } = crearAppDePrueba([existente])
  const { mentoraId, tipoAsesoriaId, colectivoId, proyecto, contactoNombre, contactoEmail, fecha } = existente
  const res = await api.post("/api/sesiones").send({
    mentoraId, tipoAsesoriaId, colectivoId, proyecto, contactoNombre, contactoEmail, fecha, horaInicio: "18:30",
  })
  expect(res.status).toBe(409)
  expect(res.body).toEqual({ error: "El horario se superpone con otra sesión de la mentora" })
  expect((await api.get("/api/sesiones")).body).toHaveLength(1)
})
