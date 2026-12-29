// PreToolUse de Codex
import { appendFileSync, mkdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const clean = path => path.replaceAll("\\", "/")
const targets = ["server", "client/src", "shared"].map(path => resolve(root, path))

function hasTasks() {
  try {
    const { feature_directory } = JSON.parse(readFileSync(join(root, ".specify/feature.json"), "utf8"))
    const dir = resolve(root, clean(feature_directory))
    const local = clean(relative(root, dir))
    return /^specs\/[^/]+$/.test(local) && statSync(join(dir, "tasks.md")).isFile()
  } catch {
    return false
  }
}

function protectedPath(path, cwd) {
  const full = resolve(cwd, clean(path))
  return targets.some(dir => {
    const rel = clean(relative(dir, full))
    return rel === "" || (!rel.startsWith("../") && rel !== ".." && !/^(?:[a-z]:|\/)/i.test(rel))
  })
}

// Reconocimiento léxico de operaciones comunes. Nunca ejecutar el comando recibido.
const writes = /(?<![\\/])\b(?:set-content|add-content|clear-content|out-file|tee-object|(?:new|clear|remove|move|copy|rename|set)-item|export-csv|rm|rmdir|rd|del|erase|mv|move|ren|rename|cp|copy|mkdir|md|touch|tee|install|chmod|chown|truncate|patch|apply_patch|sc|ac|ni|ri|mi|ci|writefile(?:sync)?|appendfile(?:sync)?|writealltext|appendalltext|unlink(?:sync)?|write_text|write_bytes)\b|\bgit\s+(?:restore|checkout|rm|mv|apply|clean|reset)\b|\b(?:sed|perl)\s+-\w*i|--(?:write|fix)\b|\bopen\s*\([^)]*,\s*["'][wax+]/i
const argument = /"([^"]*)"|'([^']*)'|[^\s"'(),;|<>]+/g

function shellWrites(command, cwd) {
  const wrapped = command.match(/^(?:.*[\\/])?(?:powershell|pwsh|bash|sh)(?:\.exe)?\s+.*?-(?:command|c|lc)\s+(.+)$/i)
  if (wrapped) command = wrapped[1].replace(/^(["'])(.*)\1$/, "$2")
  for (const part of command.split(/[;\n|&]+/)) {
    const args = [...part.matchAll(argument)].map(m => m[1] ?? m[2] ?? m[0])
    const cd = args.findIndex(x => /^(cd|chdir|set-location|pushd|push-location)$/i.test(x))
    if (cd >= 0 && args[cd + 1]) cwd = resolve(cwd, clean(args[cd + 1]))
    for (const match of part.matchAll(/>{1,2}\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)) {
      if (protectedPath(match[1] ?? match[2] ?? match[3], cwd)) return true
    }
    if (!writes.test(part)) continue
    // Las rutas pueden estar dentro de una expresión de Node, Python o PowerShell.
    const literals = [...part.matchAll(/'([^']+)'/g), ...part.matchAll(/"([^"]+)"/g)].map(m => m[1])
    if ([...args.slice(1), ...literals].some(x => protectedPath(x.replace(/^--?[\w-]+=/, ""), cwd))) return true
  }
  return false
}

function editsSource(event) {
  const input = event.tool_input ?? {}
  const tool = event.tool_name ?? ""
  const cwd = resolve(root, clean(event.cwd ?? "."), clean(input.workdir ?? "."))
  const command = input.command ?? input.cmd ?? input.patch ?? input.input ?? ""
  const text = Array.isArray(command) ? command.join(" ") : String(command)
  if (/apply_patch/i.test(tool) || text.includes("*** Begin Patch")) {
    for (const match of text.matchAll(/^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm)) {
      if (protectedPath(match[1].trim(), cwd)) return true
    }
    if (/apply_patch/i.test(tool)) return false
  }
  if (/^(bash|shell|shell_command|exec_command|powershell|terminal)$/i.test(tool)) return shellWrites(text, cwd)
  if (!/(edit|write|delete|move|rename|create|append|replace)/i.test(tool)) return false
  return [input.file_path, input.filePath, input.path, input.source, input.destination]
    .some(path => typeof path === "string" && protectedPath(path, cwd))
}

function block(event) {
  process.exitCode = 2
  process.stderr.write("Edición bloqueada por Spec Kit. Verificá .specify/feature.json y generá tasks.md para la funcionalidad activa antes de modificar server/, client/src/ o shared/.\n")
  try {
    const dir = join(process.env.AGENT_LOG_DIR ?? join(root, "logs"), "codex")
    const session = String(event.session_id ?? "").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120) || "sin-sesion"
    mkdirSync(dir, { recursive: true })
    const entry = { ts: new Date().toISOString(), agent: "codex", event: "PreToolUseBlocked",
      session, toolUseId: event.tool_use_id, decision: "block", exitCode: 2, reason: "tasks.md" }
    appendFileSync(join(dir, session + ".jsonl"), JSON.stringify(entry) + "\n")
  } catch {
    process.stderr.write("No se pudo registrar el bloqueo.\n")
  }
}

if (!hasTasks()) {
  let event
  try {
    event = JSON.parse(readFileSync(0, "utf8"))
    if (editsSource(event)) block(event)
  } catch {
    block(event ?? {})
  }
}
