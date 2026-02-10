import type { ProjectConfig } from './prompts.js'

export function getPackageJson(config: ProjectConfig): string {
  return JSON.stringify(
    {
      name: config.name,
      version: '1.0.0',
      private: true,
      type: 'module',
      scripts: {
        start: 'openkb start',
        stop: 'openkb stop',
        status: 'openkb status',
        doctor: 'openkb doctor',
        ingest: 'openkb ingest',
        export: 'openkb export'
      },
      dependencies: {
        '@openkb/cli': '^1.0.0',
        '@openkb/api': '^1.0.0',
        '@openkb/core': '^1.0.0'
      }
    },
    null,
    2
  )
}

export function getEnvFile(config: ProjectConfig): string {
  return `# OpenKB Configuration
OPENKB_API_PORT=4101
OPENKB_UI_PORT=4100
OPENKB_DB_PATH=./data/openkb.db
`
}

export function getReadme(config: ProjectConfig): string {
  return `# ${config.name}

OpenKB knowledge base project.

## Getting Started

Start the OpenKB server:

\`\`\`bash
npm start
\`\`\`

The web UI will be available at http://localhost:4100

The API will be available at http://localhost:4101

## Available Commands

- \`npm start\` - Start the OpenKB server
- \`npm stop\` - Stop the OpenKB server
- \`npm run status\` - Check server status
- \`npm run doctor\` - Run diagnostics
- \`npm run ingest\` - Ingest documents into the knowledge base
- \`npm run export\` - Export knowledge base data

## Knowledge Links

Your knowledge base API endpoint: http://localhost:4101/kb/default

## Documentation

For more information, visit https://github.com/yourusername/OpenKB
`
}

export function getGitignore(): string {
  return `# Dependencies
node_modules/

# Environment
.env
.env.local

# Data
data/

# Logs
*.log
npm-debug.log*
pnpm-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo
`
}
