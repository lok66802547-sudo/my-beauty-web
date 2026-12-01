import assert from 'node:assert/strict'
import { createCipheriv, createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const [helper, blobs, deployId] = process.argv.slice(2)
const { getToken } = await import(pathToFileURL(helper).href)
const { getDeployStore } = await import(pathToFileURL(blobs).href)
const [token] = await getToken()
const { siteId } = JSON.parse(await readFile('../step-into-wonder/.netlify/state.json', 'utf8'))
const source = getDeployStore('body-balance-staff', { siteID: siteId, deployID: deployId, token, region:'us-east-2', consistency:'strong' })
const key = Buffer.from(process.env.BODY_BALANCE_VAULT_KEY ?? '', 'hex')
assert.equal(key.length, 32)
const output = new URL('../body-balance-vault/', import.meta.url)
await mkdir(output, { recursive: true })
async function seal(name, bytes) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(name))
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()])
  await writeFile(new URL(name + '.enc', output), Buffer.concat([iv, cipher.getAuthTag(), encrypted]))
}
const { pages, allowedStores } = await source.get('approved-curriculum', { type:'json' })
assert.equal(pages.length, 50)
assert.equal(allowedStores.length, 4)
const ids = new Set(pages.flatMap(p => (p.images ?? []).map(i => i.id)))
const images = {}
for (const id of ids) {
  assert.match(id, /^[a-f0-9]{16}$/)
  const record = await source.getWithMetadata('image/' + id, { type:'arrayBuffer' })
  const data = Buffer.from(record.data)
  assert.equal(createHash('sha256').update(data).digest('hex').slice(0,16), id)
  assert.match(record.metadata.contentType, /^image\/(png|jpeg|webp)$/)
  images[id] = record.metadata.contentType
  await seal(id, data)
}
await seal('curriculum', Buffer.from(JSON.stringify({ pages, allowedStores, images })))
console.log('Encrypted ' + pages.length + ' pages and ' + ids.size + ' images.')
