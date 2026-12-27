import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { provisionSidechat } from '../sidechat.js'

const name = '@deepseek-ai/dsh-client-ui-sidechat'
const version = '0.3.0-rc.4'

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'chat-extras-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const abort = new AbortController()
  const manager = {
    async listBundles({ names }) {
      assert.deepEqual(names, [name])
      return [{ name, installed:false, enabled:false, availability:'missing', installTarget:{version} }]
    },
    installBundle: t.mock.fn(async () => ({application:'applied'}))
  }
  return { manager, abort, start: () => provisionSidechat(manager, { dir }, abort.signal) }
}

test('Missing side chat installs exactly the host selection, once per profile', async t => {
  const { manager, start } = fixture(t)
  assert.equal(await start(), 'selected')
  const [spec, options] = manager.installBundle.mock.calls[0].arguments
  assert.equal(spec, name + '@' + version)
  assert.deepEqual(options.expected, { name, version })
  assert.ok(options.enabled && options.saveExact)
  assert.equal(await start(), 'removed')
  assert.equal(manager.installBundle.mock.callCount(), 1)
})

test('Existing, disabled and manually removed copies are left under user control', async t => {
  const { manager, start } = fixture(t)
  const bundle = {name, installed:true, enabled:true, availability:'profile', version:'0.2.3-alpha.3'}
  manager.listBundles = async () => [bundle]
  assert.equal(await start(), 'selected')
  bundle.enabled = false
  assert.equal(await start(), 'disabled')
  manager.listBundles = async () => []
  assert.equal(await start(), 'removed')
  assert.equal(manager.installBundle.mock.callCount(), 0)
})

test('A disabled first install, a shipped copy or an inventory error never triggers installation', async t => {
  for (const row of [
    { installed:true, enabled:false, availability:'profile' },
    { installed:false, enabled:false, availability:'installation' },
    { error:{code:'operation-error'}, availability:'missing' }
  ]) {
    const { manager, start } = fixture(t)
    manager.listBundles = async () => [{name,...row}]
    assert.equal(await start(), row.error ? 'unavailable' : 'disabled')
    assert.equal(manager.installBundle.mock.callCount(), 0)
  }
})

test('A failed download can retry, a pending restart cannot reinstall', async t => {
  const { manager, start } = fixture(t)
  manager.installBundle.mock.mockImplementationOnce(async () => ({application:'failed'}))
  assert.equal(await start(), 'failed')
  manager.installBundle.mock.mockImplementationOnce(async () => ({application:'restart-required'}))
  assert.equal(await start(), 'restart')
  assert.equal(await start(), 'removed')
  assert.equal(manager.installBundle.mock.callCount(), 2)
})

test('Unloading during installation cancels only our own DSH request', async t => {
  const { manager, start, abort } = fixture(t)
  manager.cancelInstall = t.mock.fn(async () => 'cancelled')
  manager.installBundle.mock.mockImplementationOnce(async () => {
    abort.abort()
    return {application:'cancelled'}
  })
  assert.equal(await start(), 'cancelled')
  const requestId = manager.installBundle.mock.calls[0].arguments[1].requestId
  assert.ok(requestId)
  assert.deepEqual(manager.cancelInstall.mock.calls[0].arguments, [requestId])
})
