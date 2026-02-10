import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const PID_FILE = '.openkb.pid'

export interface ServerInfo {
  pid: number
  port: number
  apiPort: number
}

export function startServer(entryPath: string): ChildProcess {
  const child = spawn('node', [entryPath], {
    detached: false,
    stdio: 'inherit',
  })

  const pidPath = resolve(process.cwd(), PID_FILE)
  writeFileSync(pidPath, child.pid!.toString(), 'utf-8')

  return child
}

export function stopServer(): boolean {
  const pidPath = resolve(process.cwd(), PID_FILE)

  if (!existsSync(pidPath)) {
    return false
  }

  try {
    const pid = parseInt(readFileSync(pidPath, 'utf-8').trim(), 10)

    if (!isNaN(pid)) {
      try {
        process.kill(pid, 'SIGTERM')
      } catch (err) {
        // Process might already be dead
      }
    }

    unlinkSync(pidPath)
    return true
  } catch (err) {
    return false
  }
}

export function isRunning(): boolean {
  const pidPath = resolve(process.cwd(), PID_FILE)

  if (!existsSync(pidPath)) {
    return false
  }

  try {
    const pid = parseInt(readFileSync(pidPath, 'utf-8').trim(), 10)

    if (isNaN(pid)) {
      return false
    }

    // Check if process exists using signal 0
    process.kill(pid, 0)
    return true
  } catch (err) {
    // Process doesn't exist
    return false
  }
}

export function getServerInfo(): ServerInfo | null {
  const pidPath = resolve(process.cwd(), PID_FILE)

  if (!existsSync(pidPath)) {
    return null
  }

  try {
    const pid = parseInt(readFileSync(pidPath, 'utf-8').trim(), 10)

    if (isNaN(pid)) {
      return null
    }

    return {
      pid,
      port: 4100,
      apiPort: 4101,
    }
  } catch (err) {
    return null
  }
}
