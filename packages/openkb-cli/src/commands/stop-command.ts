import type { Command } from 'commander'
import { stopServer, isRunning } from '../utils/process-manager.js'
import { success, error, info } from '../utils/output-formatter.js'

export function registerStopCommand(program: Command): void {
  program
    .command('stop')
    .description('Stop OpenKB server')
    .action(() => {
      if (!isRunning()) {
        info('OpenKB server is not running')
        return
      }

      const stopped = stopServer()

      if (stopped) {
        success('OpenKB server stopped')
      } else {
        error('Failed to stop OpenKB server')
        process.exit(1)
      }
    })
}
