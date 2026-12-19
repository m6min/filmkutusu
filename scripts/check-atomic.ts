import fs from 'node:fs'
import path from 'node:path'

interface Violation {
  file: string
  line: number
  rule: string
  snippet: string
}

type Layer = 'atoms' | 'molecules' | 'organisms' | 'layouts'

const ROOT_DIR = process.cwd()

const TARGET_DIRS: ReadonlyArray<{ dir: string; layer: Layer }> = [
  { dir: 'components/atoms', layer: 'atoms' },
  { dir: 'components/molecules', layer: 'molecules' },
  { dir: 'components/organisms', layer: 'organisms' },
  { dir: 'layouts', layer: 'layouts' }
]

const IMPORT_PATTERN = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g
const DYNAMIC_IMPORT_PATTERN = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g

function collectFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return []
  }

  const results: string[] = []
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath))
    } else if (entry.isFile() && /\.(vue|ts|tsx|js|mjs)$/.test(entry.name)) {
      results.push(fullPath)
    }
  }

  return results
}

function getLineNumber(content: string, index: number): number {
  let line = 1
  for (let i = 0; i < index; i += 1) {
    if (content.charCodeAt(i) === 10) {
      line += 1
    }
  }
  return line
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (match) => ' '.repeat(match.length))
}

function extractScriptContent(filePath: string, raw: string): string {
  if (!filePath.endsWith('.vue')) {
    return stripComments(raw)
  }

  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  let masked = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = scriptRegex.exec(raw)) !== null) {
    const before = raw.slice(lastIndex, match.index)
    masked += before.replace(/[^\n]/g, ' ')

    const openTagEnd = match[0].indexOf('>') + 1
    masked += match[0].slice(0, openTagEnd).replace(/[^\n]/g, ' ')
    masked += stripComments(match[1])
    masked += '</script>'.replace(/[^\n]/g, ' ')

    lastIndex = match.index + match[0].length
  }

  masked += raw.slice(lastIndex).replace(/[^\n]/g, ' ')
  return masked
}

function normalizeSpecifier(filePath: string, specifier: string): string {
  if (specifier.startsWith('~/') || specifier.startsWith('@/')) {
    return specifier.slice(2).replace(/\\/g, '/')
  }
  if (specifier.startsWith('~~/') || specifier.startsWith('@@/')) {
    return specifier.slice(3).replace(/\\/g, '/')
  }
  if (specifier.startsWith('.')) {
    const resolved = path.resolve(path.dirname(filePath), specifier)
    return path.relative(ROOT_DIR, resolved).replace(/\\/g, '/')
  }
  return specifier.replace(/\\/g, '/')
}

function isAllowedMoleculeImport(normalized: string): boolean {
  if (
    normalized.startsWith('components/atoms/') ||
    normalized === 'components/atoms' ||
    normalized.startsWith('types/') ||
    normalized === 'types'
  ) {
    return true
  }
  // Dis paket importlari (ornek: vue, lucide-vue-next vb.) Atomic katman ihlali degildir.
  const internalPrefixes = [
    'components/',
    'stores/',
    'composables/',
    'plugins/',
    'utils/',
    'layouts/',
    'pages/',
    'middleware/',
    'server/'
  ]
  return !internalPrefixes.some((prefix) => normalized.startsWith(prefix))
}

function extractImports(script: string): Array<{ specifier: string; index: number }> {
  const found: Array<{ specifier: string; index: number }> = []
  IMPORT_PATTERN.lastIndex = 0
  DYNAMIC_IMPORT_PATTERN.lastIndex = 0

  let match: RegExpExecArray | null
  while ((match = IMPORT_PATTERN.exec(script)) !== null) {
    if (match[1]) {
      found.push({ specifier: match[1], index: match.index })
    }
  }
  while ((match = DYNAMIC_IMPORT_PATTERN.exec(script)) !== null) {
    if (match[1]) {
      found.push({ specifier: match[1], index: match.index })
    }
  }

  return found
}

function checkForbiddenCalls(
  relFile: string,
  script: string,
  patterns: ReadonlyArray<{ regex: RegExp; rule: string }>,
  violations: Violation[]
): void {
  const lines = script.split('\n')

  for (const { regex, rule } of patterns) {
    regex.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = regex.exec(script)) !== null) {
      const line = getLineNumber(script, match.index)
      const snippet = (lines[line - 1] ?? '').trim()
      violations.push({ file: relFile, line, rule, snippet })
    }
  }
}

function checkFile(filePath: string, layer: Layer, violations: Violation[]): void {
  const raw = fs.readFileSync(filePath, 'utf8')
  const script = extractScriptContent(filePath, raw)
  const relFile = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/')
  const lines = script.split('\n')
  const imports = extractImports(script)

  if (layer === 'atoms') {
    for (const imp of imports) {
      const normalized = normalizeSpecifier(filePath, imp.specifier)
      if (
        normalized.startsWith('components/') ||
        normalized.startsWith('stores/') ||
        normalized.startsWith('composables/') ||
        normalized.startsWith('plugins/')
      ) {
        const line = getLineNumber(script, imp.index)
        violations.push({
          file: relFile,
          line,
          rule: `atoms katmani '${imp.specifier}' ice aktarimini yapamaz`,
          snippet: (lines[line - 1] ?? '').trim()
        })
      }
    }

    checkForbiddenCalls(
      relFile,
      script,
      [
        { regex: /\buseFetch\s*\(/g, rule: 'atoms katmani useFetch kullanamaz' },
        { regex: /\buseAsyncData\s*\(/g, rule: 'atoms katmani useAsyncData kullanamaz' },
        { regex: /\$fetch\s*[<(]/g, rule: 'atoms katmani $fetch kullanamaz' },
        { regex: /\bdefineStore\s*\(/g, rule: 'atoms katmani defineStore kullanamaz' }
      ],
      violations
    )
  }

  if (layer === 'molecules') {
    for (const imp of imports) {
      const normalized = normalizeSpecifier(filePath, imp.specifier)
      if (!isAllowedMoleculeImport(normalized)) {
        const line = getLineNumber(script, imp.index)
        violations.push({
          file: relFile,
          line,
          rule: `molecules katmani yalnizca atoms ve types ice aktarabilir ('${imp.specifier}')`,
          snippet: (lines[line - 1] ?? '').trim()
        })
      }
    }

    checkForbiddenCalls(
      relFile,
      script,
      [
        { regex: /\buseFetch\s*\(/g, rule: 'molecules katmani useFetch kullanamaz' },
        { regex: /\buseAsyncData\s*\(/g, rule: 'molecules katmani useAsyncData kullanamaz' },
        { regex: /\$fetch\s*[<(]/g, rule: 'molecules katmani $fetch kullanamaz' }
      ],
      violations
    )
  }

  if (layer === 'organisms') {
    checkForbiddenCalls(
      relFile,
      script,
      [{ regex: /\bdefinePageMeta\s*\(/g, rule: 'organisms katmani definePageMeta cagiramaz' }],
      violations
    )
  }

  if (layer === 'layouts') {
    checkForbiddenCalls(
      relFile,
      script,
      [
        { regex: /\buseFetch\s*\(/g, rule: 'layouts katmani useFetch kullanamaz' },
        { regex: /\buseAsyncData\s*\(/g, rule: 'layouts katmani useAsyncData kullanamaz' },
        { regex: /\$fetch\s*[<(]/g, rule: 'layouts katmani $fetch kullanamaz' }
      ],
      violations
    )
  }
}

function main(): void {
  const violations: Violation[] = []
  let fileCount = 0

  for (const target of TARGET_DIRS) {
    const absDir = path.join(ROOT_DIR, target.dir)
    const files = collectFiles(absDir)
    fileCount += files.length
    for (const file of files) {
      checkFile(file, target.layer, violations)
    }
  }

  if (violations.length === 0) {
    console.log(`Atomic Design denetimi basarili. ${fileCount} dosya incelendi, ihlal bulunamadi.`)
    process.exit(0)
  }

  console.error(`Atomic Design denetiminde ${violations.length} ihlal bulundu:`)
  for (const v of violations) {
    console.error(`- ${v.file}:${v.line} -> ${v.rule}`)
    if (v.snippet) {
      console.error(`  ${v.snippet}`)
    }
  }
  process.exit(1)
}

main()
