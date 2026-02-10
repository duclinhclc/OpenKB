import type { Command } from 'commander'
import { isRunning, getServerInfo } from '../utils/process-manager.js'
import { success, info, table } from '../utils/output-formatter.js'

export function registerStatusCommand(program: Command): void {
  program
    .command('status')
    .description('Check OpenKB server status')
    .action(async () => {
      if (!isRunning()) {
        info('OpenKB server is not running')
        return
      }

      const serverInfo = getServerInfo()

      if (!serverInfo) {
        info('OpenKB server is not running')
        return
      }

      success('OpenKB server is running')
      console.log()

      const rows = [
        ['PID', serverInfo.pid.toString()],
        ['UI Port', serverInfo.port.toString()],
        ['API Port', serverInfo.apiPort.toString()],
      ]

      // Try to fetch KB info
      try {
        const healthResponse = await fetch('http://localhost:4101/health')
        if (healthResponse.ok) {
          rows.push(['Health', 'OK'])
        }
      } catch (err) {
        rows.push(['Health', 'Unavailable'])
      }

      try {
        const kbResponse = await fetch('http://localhost:4101/kb/default')
        if (kbResponse.ok) {
          const kb = await kbResponse.json()
          rows.push(['Default KB', kb.name || 'default'])
        }
      } catch (err) {
        // KB endpoint not available
      }

      table(['Property', 'Value'], rows)

      console.log()
      info(`UI:  http://localhost:${serverInfo.port}`)
      info(`API: http://localhost:${serverInfo.apiPort}`)
    })
}
