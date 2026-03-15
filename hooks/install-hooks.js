#!/usr/bin/env node
/**
 * ClaudeVision Hook Installer
 * Adds ClaudeVision hooks to ~/.claude/settings.json
 * Run: node hooks/install-hooks.js
 */
const fs   = require('fs')
const path = require('path')
const os   = require('os')

const hooksDir    = path.resolve(__dirname)
const settingsDir = path.join(os.homedir(), '.claude')
const settingsPath = path.join(settingsDir, 'settings.json')

const hookEntries = {
  PreToolUse:  `node "${path.join(hooksDir, 'pre-tool-use.js')}"`,
  PostToolUse: `node "${path.join(hooksDir, 'post-tool-use.js')}"`,
  Notification:`node "${path.join(hooksDir, 'notification.js')}"`,
}

// Load or create settings
let settings = {}
if (fs.existsSync(settingsPath)) {
  try {
    settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'))
    console.log('Found existing settings.json')
  } catch {
    console.warn('Could not parse settings.json — starting fresh')
  }
}

if (!settings.hooks) settings.hooks = {}

for (const [event, command] of Object.entries(hookEntries)) {
  if (!settings.hooks[event]) settings.hooks[event] = []

  // Check if already installed
  const alreadyInstalled = settings.hooks[event].some(entry =>
    entry?.hooks?.some?.((h) => h?.command?.includes('claudevision'))
  )

  if (alreadyInstalled) {
    console.log(`  ✓ ${event} hook already installed`)
    continue
  }

  settings.hooks[event].push({
    hooks: [{ type: 'command', command }]
  })
  console.log(`  + ${event} → ${command}`)
}

// Backup existing settings
if (fs.existsSync(settingsPath)) {
  fs.copyFileSync(settingsPath, settingsPath + '.bak')
  console.log(`\nBacked up original settings to settings.json.bak`)
}

fs.mkdirSync(settingsDir, { recursive: true })
fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2))
console.log(`\n✅ Hooks installed to ${settingsPath}`)
console.log('   Start ClaudeVision, then run Claude Code in any project.')
