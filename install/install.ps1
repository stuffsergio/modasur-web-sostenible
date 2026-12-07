param(
  [string]$Target = ".",
  [ValidateSet("copy", "link")]
  [string]$Mode = "copy"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$SkillSrc = Join-Path $RepoRoot "modasur-web-sostenible"
$SkillName = "modasur-web-sostenible"

if (-not (Test-Path (Join-Path $SkillSrc "SKILL.md"))) {
  throw "No se encuentra el skill en $SkillSrc"
}

$Destinations = @(
  (Join-Path $Target ".cursor\skills\$SkillName"),
  (Join-Path $Target ".claude\skills\$SkillName"),
  (Join-Path $Target ".github\skills\$SkillName"),
  (Join-Path $Target ".agents\skills\$SkillName")
)

foreach ($dest in $Destinations) {
  $parent = Split-Path -Parent $dest
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
  if (Test-Path $dest) {
    Write-Host "Ya existe $dest — omitiendo"
    continue
  }
  if ($Mode -eq "link") {
    New-Item -ItemType SymbolicLink -Path $dest -Target $SkillSrc | Out-Null
    Write-Host "Enlace: $dest"
  } else {
    Copy-Item -Path $SkillSrc -Destination $dest -Recurse
    Write-Host "Copiado: $dest"
  }
}

$AgentsPath = Join-Path $Target "AGENTS.md"
$AgentsTemplate = Join-Path $RepoRoot "adapters\AGENTS.md"
if (-not (Test-Path $AgentsPath) -and (Test-Path $AgentsTemplate)) {
  Copy-Item $AgentsTemplate $AgentsPath
  Write-Host "Creado AGENTS.md"
}

$CopilotPath = Join-Path $Target ".github\copilot-instructions.md"
$CopilotTemplate = Join-Path $RepoRoot "adapters\copilot-instructions.md"
if (-not (Test-Path $CopilotPath) -and (Test-Path $CopilotTemplate)) {
  New-Item -ItemType Directory -Path (Join-Path $Target ".github") -Force | Out-Null
  Copy-Item $CopilotTemplate $CopilotPath
  Write-Host "Creado copilot-instructions.md"
}

Write-Host "Instalación completada en $Target"