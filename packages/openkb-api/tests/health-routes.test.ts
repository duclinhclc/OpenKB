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
      const data = await response.json()

      expect(data).toHaveProperty('status')
      expect(data.status).toBe('ok')
    })

    it('should return uptime', async () => {
      const response = await app.request('/', { method: 'GET' })
      const data = await response.json()

      expect(data).toHaveProperty('uptime')
      expect(typeof data.uptime).toBe('number')
      expect(data.uptime).toBeGreaterThanOrEqual(0)
    })

    it('should return version', async () => {
      const response = await app.request('/', { method: 'GET' })
      const data = await response.json()

      expect(data).toHaveProperty('version')
      expect(data.version).toBe('1.0.0')
    })

    it('should have correct response structure', async () => {
      const response = await app.request('/', { method: 'GET' })
      const data = await response.json()

      expect(Object.keys(data).sort()).toEqual(
        ['status', 'uptime', 'version'].sort()
      )
    })

    it('should be idempotent', async () => {
      const response1 = await app.request('/', { method: 'GET' })
      const data1 = await response1.json()

      const response2 = await app.request('/', { method: 'GET' })
      const data2 = await response2.json()

      expect(data1.status).toBe(data2.status)
      expect(data1.version).toBe(data2.version)
      expect(data2.uptime).toBeGreaterThanOrEqual(data1.uptime)
    })

    it('should work regardless of database state', async () => {
      const db2 = createInMemoryDb()
      const app2 = createHealthRoutes(db2)

      const response1 = await app.request('/', { method: 'GET' })
      const response2 = await app2.request('/', { method: 'GET' })

      expect(response1.status).toBe(200)
      expect(response2.status).toBe(200)

      const data1 = await response1.json()
      const data2 = await response2.json()

      expect(data1.status).toBe('ok')
      expect(data2.status).toBe('ok')
    })

    it('should not require database initialization', async () => {
      const uninitializedDb = createInMemoryDb()
      const app2 = createHealthRoutes(uninitializedDb)

      const response = await app2.request('/', { method: 'GET' })

      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.status).toBe('ok')
    })
  })
})
