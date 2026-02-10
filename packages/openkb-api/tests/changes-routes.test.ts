import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase, seedDemoKB } from '@openkb/core'
import type { DbInstance } from '@openkb/core'
import { createChangesRoutes } from '../src/routes/changes-routes.js'

describe('Changes Routes', () => {
  let db: DbInstance
  let app: ReturnType<typeof createChangesRoutes>

  beforeEach(async () => {
    db = createInMemoryDb()
    initDatabase(db)
    await seedDemoKB(db)
    app = createChangesRoutes(db)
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

    it('should return envelope with changes array', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data).toBeDefined()
      expect(envelope.meta).toBeDefined()
      expect(Array.isArray(envelope.data.changes)).toBe(true)
    })

    it('should use default KB when none specified', async () => {
      const response = await app.request('/', { method: 'GET' })
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
      expect(envelope.data.changes.length).toBeGreaterThan(0)
    })

    it('should return changes for specified KB', async () => {
      const { createKB, trackChange } = await import('@openkb/core')

      const testKbId = 'test-kb'
      createKB(db, testKbId, 'Test KB')
      trackChange(db, testKbId, 'test', null, 'Test change')

      const response = await app.request(`/?kb_id=${testKbId}`, {
        method: 'GET',
      })
      const envelope = await response.json()
      const data = envelope.data.changes

      expect(Array.isArray(data)).toBe(true)
      expect(data.every((c: any) => c.kbId === testKbId)).toBe(true)
    })

    it('should apply limit parameter', async () => {
      const response = await app.request('/?limit=5', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data.changes.length).toBeLessThanOrEqual(5)
    })

    it('should default to 50 limit', async () => {
      const { createKB, trackChange } = await import('@openkb/core')

      const testKbId = 'test-kb-large'
      createKB(db, testKbId, 'Test KB')

      for (let i = 0; i < 100; i++) {
        trackChange(db, testKbId, 'test', null, `Change ${i}`)
      }

      const response = await app.request(`/?kb_id=${testKbId}`, {
        method: 'GET',
      })
      const envelope = await response.json()

      expect(envelope.data.changes.length).toBeLessThanOrEqual(50)
    })

    it('should handle limit as string', async () => {
      const response = await app.request('/?limit=10', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data.changes.length).toBeLessThanOrEqual(10)
    })

    it('should handle invalid limit gracefully', async () => {
      const response = await app.request('/?limit=invalid', { method: 'GET' })
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
    })

    it('should return changes in reverse chronological order', async () => {
      const { createKB, trackChange } = await import('@openkb/core')

      const testKbId = 'test-kb-order'
      createKB(db, testKbId, 'Test KB')

      trackChange(db, testKbId, 'test', null, 'Change 1')
      trackChange(db, testKbId, 'test', null, 'Change 2')
      trackChange(db, testKbId, 'test', null, 'Change 3')

      const response = await app.request(`/?kb_id=${testKbId}`, {
        method: 'GET',
      })
      const envelope = await response.json()
      const data = envelope.data.changes

      const filtered = data.filter(
        (c: any) =>
          c.detail === 'Change 1' ||
          c.detail === 'Change 2' ||
          c.detail === 'Change 3'
      )

      expect(filtered[0].detail).toBe('Change 3')
      expect(filtered[1].detail).toBe('Change 2')
      expect(filtered[2].detail).toBe('Change 1')
    })
  })

  describe('Query parameters', () => {
    it('should support kb_id parameter', async () => {
      const response = await app.request('/?kb_id=default', { method: 'GET' })
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
    })

    it('should support limit parameter', async () => {
      const response = await app.request('/?limit=25', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data.changes.length).toBeLessThanOrEqual(25)
    })

    it('should support since parameter', async () => {
      const { createKB, trackChange } = await import('@openkb/core')

      const testKbId = 'test-kb-time'
      createKB(db, testKbId, 'Test KB')

      trackChange(db, testKbId, 'test', null, 'Change 1')

      // Wait a bit to ensure timestamp difference
      await new Promise((resolve) => setTimeout(resolve, 10))

      // Use milliseconds for precise filtering
      const since = Date.now()

      await new Promise((resolve) => setTimeout(resolve, 10))

      trackChange(db, testKbId, 'test', null, 'Change 2')

      const response = await app.request(`/?kb_id=${testKbId}&since=${since}`, {
        method: 'GET',
      })
      const envelope = await response.json()
      const data = envelope.data.changes

      const change2 = data.find((c: any) => c.detail === 'Change 2')
      expect(change2).toBeDefined()

      const change1 = data.find((c: any) => c.detail === 'Change 1')
      expect(change1).toBeUndefined()
    })

    it('should combine multiple parameters', async () => {
      const response = await app.request(
        '/?kb_id=default&limit=10&since=0',
        { method: 'GET' }
      )
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
      expect(envelope.data.changes.length).toBeLessThanOrEqual(10)
    })
  })

  describe('Change record structure', () => {
    it('should include required fields in changes', async () => {
      const response = await app.request('/?kb_id=default', { method: 'GET' })
      const envelope = await response.json()
      const data = envelope.data.changes

      expect(data.length).toBeGreaterThan(0)

      const change = data[0]
      expect(change).toHaveProperty('id')
      expect(change).toHaveProperty('kbId')
      expect(change).toHaveProperty('type')
      expect(change).toHaveProperty('section')
      expect(change).toHaveProperty('detail')
      expect(change).toHaveProperty('timestamp')
      expect(change).toHaveProperty('source')
    })

    it('should have correct field types', async () => {
      const response = await app.request('/?kb_id=default', { method: 'GET' })
      const envelope = await response.json()
      const data = envelope.data.changes

      const change = data[0]
      expect(typeof change.id).toBe('number')
      expect(typeof change.kbId).toBe('string')
      expect(typeof change.type).toBe('string')
      expect(typeof change.detail).toBe('string')
    })
  })

  describe('Empty results', () => {
    it('should return empty array for non-existent KB', async () => {
      const response = await app.request(
        '/?kb_id=nonexistent-kb-12345',
        { method: 'GET' }
      )
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
      expect(envelope.data.changes.length).toBe(0)
    })
  })

  describe('Limit edge cases', () => {
    it('should handle limit of 1', async () => {
      const response = await app.request('/?limit=1', { method: 'GET' })
      const envelope = await response.json()

      expect(envelope.data.changes.length).toBeLessThanOrEqual(1)
    })

    it('should handle very large limit', async () => {
      const response = await app.request('/?limit=99999', { method: 'GET' })
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
    })

    it('should handle zero limit gracefully', async () => {
      const response = await app.request('/?limit=0', { method: 'GET' })
      const envelope = await response.json()

      expect(Array.isArray(envelope.data.changes)).toBe(true)
    })
  })
})
