import { Command } from 'commander'
import { registerDoctorCommand } from './commands/doctor-command.js'
import { registerStartCommand } from './commands/start-command.js'
import { registerStopCommand } from './commands/stop-command.js'
import { registerStatusCommand } from './commands/status-command.js'
import { registerExportCommand } from './commands/export-command.js'
import { registerIngestCommand } from './commands/ingest-command.js'

const program = new Command()

program
  .name('openkb')
  .description('OpenKB — Knowledge Base for Humans & AI')
  .version('1.0.0')

// Register all commands
registerDoctorCommand(program)
registerStartCommand(program)
registerStopCommand(program)
registerStatusCommand(program)
registerExportCommand(program)
registerIngestCommand(program)

program.parse()
