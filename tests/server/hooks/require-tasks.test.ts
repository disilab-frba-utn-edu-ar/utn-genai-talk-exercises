import { spawnSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll, beforeAll, expect, it } from "vitest"

const root = mkdtempSync(join(tmpdir(), "spec kit-"))
const feature = join(root, "specs", "activa")
const config = join(root, ".specify", "feature.json")
const guard = "scripts/agent-logs/require-tasks.mjs"
const hooks = JSON.parse(readFileSync(".codex/hooks.json", "utf8")).hooks

beforeAll(() => {
  mkdirSync(join(root, ".specify"))
  mkdirSync(join(root, "scripts", "agent-logs"), { recursive: true })
  mkdirSync(feature, { recursive: true })
  writeFileSync(config, JSON.stringify({ feature_directory: "specs/activa" }))
  copyFileSync(guard, join(root, guard))
})
afterAll(() => rmSync(root, { recursive: true, force: true }))

function run(tool_name: string, tool_input: object, cwd = root) {
  return spawnSync(process.execPath, [guard], {
    cwd: root, encoding: "utf8",
    input: JSON.stringify({ hook_event_name: "PreToolUse", session_id: "fixture", cwd, tool_name, tool_input }),
    env: { ...process.env, AGENT_LOG_DIR: join(root, "logs") },
  })
}

it("conserva el observador antes del control preventivo", () => {
  const commands = hooks.PreToolUse[0].hooks
  expect(commands[0].commandWindows).toBe("node scripts/agent-logs/log-hook.mjs codex")
  expect(commands[1].commandWindows).toContain(guard)
  expect(commands[1].command).toContain(guard)
})

it.each([
  ["Read", { file_path: "server/app.ts" }],
  ["Bash", { command: "Get-Content .\\shared\\types.ts" }],
  ["Bash", { command: "git diff -- client/src/App.tsx" }],
  ["Bash", { command: "Get-Content server/copy.ts" }],
  ["Bash", { command: "git show HEAD:shared/types.ts" }],
  ["Bash", { command: "cat server/app.ts > informe.txt" }],
  ["Write", { file_path: "server-old/demo.ts" }],
  ["Edit", { file_path: "docs/server/app.ts" }],
  ["Write", { file_path: "specs/activa/tasks.md" }],
] as const)("permite %s %j sin tareas", (tool, input) => {
  expect(run(tool, input).status).toBe(0)
})

it.each([
  ["apply_patch", { command: "*** Begin Patch\n*** Update File: server/app.ts\n*** End Patch" }],
  ["apply_patch", { command: "*** Add File: docs/a\n*** Delete File: shared/types.ts" }],
  ["apply_patch", { command: "*** Update File: docs/a\n*** Move to: client/src/a.ts" }],
  ["Edit", { file_path: ".\\client\\src\\App.tsx" }],
  ["Write", { file_path: join(root, "shared", "a.ts") }],
  ["Bash", { command: 'Set-Content -LiteralPath "' + join(root, "server", "a file.ts") + '" x' }],
  ["Bash", { command: "echo x >> .\\shared\\a.ts" }],
  ["Bash", { command: "Get-Content a | Out-File client/src/b.ts" }],
  ["Bash", { command: "rm docs/../server/a.ts" }],
  ["Bash", { command: "git restore -- shared/types.ts" }],
  ["Bash", { command: "sed -i 's/a/b/' server/app.ts" }],
  ["Bash", { command: "Copy-Item docs/a .\\shared\\b.ts" }],
  ["Bash", { command: "python -c \"open('shared/a.ts','w')\"" }],
  ["Bash", { command: "node -e \"require('fs').writeFileSync('server/a.ts','x')\"" }],
  ["Bash", { command: "cd server; Set-Content app.ts x" }],
] as const)("deniega %s %j sin tareas", (tool, input) => {
  const result = run(tool, input)
  expect(result.status).toBe(2)
  expect(result.stderr).toContain("tasks.md")
  expect(result.stdout).toBe("")
  const log = readFileSync(join(root, "logs/codex/fixture.jsonl"), "utf8")
  expect(JSON.parse(log.trim().split("\n").at(-1) ?? "{}")).toMatchObject({ decision: "block", exitCode: 2 })
  expect(log).not.toContain("app.ts")
})

it("resuelve el directorio de trabajo del evento", () => {
  expect(run("Bash", { command: "touch a.ts" }, join(root, "server")).status).toBe(2)
})

it("solo permite escribir con un archivo de tareas de la funcionalidad activa", () => {
  const payload = { command: "Set-Content server/app.ts x" }
  writeFileSync(join(root, "specs", "tasks.md"), "")
  expect(run("Bash", payload).status).toBe(2)
  writeFileSync(join(feature, "tasks.md"), "")
  expect(run("Bash", payload).status).toBe(0)
  expect(run("Edit", { file_path: "shared/a.ts" }).status).toBe(0)
  writeFileSync(config, "{")
  expect(run("Bash", payload).status).toBe(2)
  expect(run("Bash", { command: "cat server/app.ts" }).status).toBe(0)
})
