import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase } from '@openkb/core'
import type { DbInstance } from '@openkb/core'
import { createHealthRoutes } from '../src/routes/health-routes.js'

describe('Health Routes', () => {
  let app: ReturnType<typeof createHealthRoutes>
  let db: DbInstance

  beforeEach(() => {
    db = createInMemoryDb()
    initDatabase(db)
    app = createHealthRoutes(db)
  })

  describe('GET /', () => {
    it('should return 200 status', async () => {
      const response = await app.request('/', { method: 'GET' })

      expect(response.status).toBe(200)
    })

    it('should return JSON response', async () => {
      const response = await app.request('/', { method: 'GET' })

      expect(response.headers.get('content-type')).toContain('application/json')
    })

    it('should return health status as ok', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data).toHaveProperty('status')
      expect(envelope.data.status).toBe('ok')
    })

    it('should return uptime', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data).toHaveProperty('uptime')
      expect(typeof envelope.data.uptime).toBe('number')
      expect(envelope.data.uptime).toBeGreaterThanOrEqual(0)
    })

    it('should return version', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data).toHaveProperty('version')
      expect(envelope.data.version).toBe('1.0.0')
    })

    it('should have correct response structure', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope).toHaveProperty('data')
      expect(envelope).toHaveProperty('meta')
      expect(Object.keys(envelope.data).sort()).toEqual(
        ['status', 'uptime', 'version'].sort()
      )
    })

    it('should be idempotent', async () => {
      const response1 = await app.request('/', { method: 'GET' })
      const env1 = await response1.json()

      const response2 = await app.request('/', { method: 'GET' })
      const env2 = await response2.json()

      expect(env1.data.status).toBe(env2.data.status)
      expect(env1.data.version).toBe(env2.data.version)
      expect(env2.data.uptime).toBeGreaterThanOrEqual(env1.data.uptime)
    })

    it('should work regardless of database state', async () => {
      const db2 = createInMemoryDb()
      const app2 = createHealthRoutes(db2)

      const response1 = await app.request('/', { method: 'GET' })
      const response2 = await app2.request('/', { method: 'GET' })

      expect(response1.status).toBe(200)
      expect(response2.status).toBe(200)

      const env1 = await response1.json()
      const env2 = await response2.json()

      expect(env1.data.status).toBe('ok')
      expect(env2.data.status).toBe('ok')
    })

    it('should not require database initialization', async () => {
      const uninitializedDb = createInMemoryDb()
      const app2 = createHealthRoutes(uninitializedDb)

      const response = await app2.request('/', { method: 'GET' })

      expect(response.status).toBe(200)
      const envelope = await response.json()
      expect(envelope.data.status).toBe('ok')
    })
  })
})
