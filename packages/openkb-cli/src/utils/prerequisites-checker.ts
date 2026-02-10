import { createServer } from 'node:net'

export interface PrerequisiteResult {
  name: string
  passed: boolean
  message: string
}

export function checkNodeVersion(): PrerequisiteResult {
  const version = process.version
  const major = parseInt(version.slice(1).split('.')[0], 10)

  if (major >= 20) {
    return {
      name: 'Node.js version',
      passed: true,
      message: `Node.js ${version} (>= 20 required)`,
    }
  }

  return {
    name: 'Node.js version',
    passed: false,
    message: `Node.js ${version} found, but >= 20 required`,
  }
}

export async function checkPort(port: number): Promise<PrerequisiteResult> {
  return new Promise((resolve) => {
    const server = createServer()

    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        resolve({
          name: `Port ${port}`,
          passed: false,
          message: `Port ${port} is already in use`,
        })
      } else {
        resolve({
          name: `Port ${port}`,
          passed: false,
          message: `Port ${port} check failed: ${err.message}`,
        })
      }
    })

    server.once('listening', () => {
      server.close()
      resolve({
        name: `Port ${port}`,
        passed: true,
        message: `Port ${port} is available`,
      })
    })

    server.listen(port)
  })
}

export async function checkAll(): Promise<PrerequisiteResult[]> {
  const results: PrerequisiteResult[] = []

  results.push(checkNodeVersion())
  results.push(await checkPort(4100))
  results.push(await checkPort(4101))

  return results
}
