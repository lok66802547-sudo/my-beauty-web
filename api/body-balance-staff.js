import { createDecipheriv } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { clearStaffSession, requireStaff, setStaffSession } from './_staff-session.js'
import { json } from './_campaign-test-db.js'

const directory = new URL('../body-balance-vault/', import.meta.url)
const mediaTypes = new Set(['image/png', 'image/jpeg', 'image/webp'])
const scope = { cookie: '__Secure-ec_body_balance', path: '/api/body-balance/staff', age: 3600, secretEnv: 'BODY_BALANCE_VAULT_KEY' }

async function verifyCompanyStore(storeId, password) {
  const response = await fetch('https://ec-beauty-new.vercel.app/api/staff/login', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId, password }),
  })
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Company staff login unavailable')
  const { ok, store } = await response.json()
  if (ok !== true || store?.storeId !== storeId || typeof store.storeName !== 'string') {
    throw new Error('Invalid company staff identity')
  }
  return { storeId, storeName: store.storeName }
}

async function readProtected(name) {
  const key = Buffer.from(process.env.BODY_BALANCE_VAULT_KEY ?? '', 'hex')
  if (key.length !== 32) throw new Error('Missing vault key')
  const bytes = await readFile(new URL(name + '.enc', directory))
  const cipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12))
  cipher.setAAD(Buffer.from(name))
  cipher.setAuthTag(bytes.subarray(12,28))
  return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()])
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const url = new URL(req.url, 'https://' + req.headers.host)
  const action = req.query?.action ?? url.searchParams.get('action') ?? url.pathname.split('/').at(-1)
  try {
    if (req.method !== 'GET' && req.headers.origin !== url.origin) return json(res, 403, { error: 'ORIGIN_REQUIRED' })
    if (action === 'login' && req.method === 'POST') {
      const { storeId, password } = req.body ?? {}
      if (typeof storeId !== 'string' || typeof password !== 'string' || password.length > 100) return json(res, 400, { error: 'INVALID_LOGIN' })
      const store = await verifyCompanyStore(storeId, password)
      if (!store) return json(res, 401, { error: 'INVALID_STORE_PASSWORD' })
      const { allowedStores } = JSON.parse(await readProtected('curriculum'))
      if (!allowedStores.includes(storeId)) return json(res, 403, { error: 'STORE_NOT_AUTHORIZED' })
      setStaffSession(res, store, scope)
      return json(res, 200, { store })
    }
    if (action === 'session' && req.method === 'DELETE') {
      clearStaffSession(res, scope)
      return json(res, 200, { ok: true })
    }
    if (req.method !== 'GET' || !['session', 'curriculum', 'image'].includes(action)) return json(res, 405, { error: 'METHOD_NOT_ALLOWED' })
    const session = requireStaff(req, res, scope)
    if (!session) return
    if (action === 'session') return json(res, 200, { store: { storeId: session.storeId, storeName: session.storeName }, expiresAt: session.exp })
    const { allowedStores, pages, images } = JSON.parse(await readProtected('curriculum'))
    if (!allowedStores.includes(session.storeId)) return json(res, 403, { error: 'STORE_NOT_AUTHORIZED' })
    if (action === 'curriculum') return json(res, 200, { pages })
    const id = url.searchParams.get('id')
    if (!/^[a-f0-9]{16}$/.test(id ?? '') || !mediaTypes.has(images[id])) return json(res, 404, { error: 'IMAGE_NOT_FOUND' })
    const body = await readProtected(id)
    res.setHeader('Content-Type', images[id])
    return res.status(200).send(body)
  } catch {
    return json(res, 503, { error: 'STAFF_SERVICE_UNAVAILABLE' })
  }
}
