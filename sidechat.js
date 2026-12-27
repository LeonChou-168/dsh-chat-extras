import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const sidechat = '@deepseek-ai/dsh-client-ui-sidechat'

function runtimeVersion(profile) {
  const resolve = createRequire(profile.installAnchor).resolve
  const file = resolve('@deepseek-ai/dsh-app-boot/package.json')
  return JSON.parse(readFileSync(file, 'utf8')).version
}

function statusOf(bundle) {
  if (!bundle) return 'missing'
  if (bundle.error) return 'unavailable'
  if (bundle.enabled) return 'selected'
  if (bundle.installed || bundle.availability !== 'missing') return 'disabled'
  return bundle.installTarget ? 'missing' : 'unavailable'
}

async function install(manager, version, signal) {
  const requestId = randomUUID()
  const cancel = () => {
    manager.cancelInstall?.(requestId).catch(() => {})
  }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    const result = await manager.installBundle(sidechat + '@' + version, {
      requestId, enabled: true, saveExact: true, expected: { name: sidechat, version }
    })
    if (result.application === 'restart-required') return 'restart'
    if (result.application === 'applied') return 'selected'
    return result.application === 'cancelled' ? 'cancelled' : 'failed'
  } finally {
    signal.removeEventListener('abort', cancel)
  }
}

export async function provisionSidechat(manager, profile, signal) {
  const directory = join(profile.dir, 'chat-extras')
  const marker = join(directory, 'sidechat-seen')
  const records = await manager.listBundles({ names: [sidechat] })
  if (signal.aborted) return 'cancelled'
  const bundle = records.find(item => item.name === sidechat)
  let status = statusOf(bundle)
  if (existsSync(marker)) return status === 'missing' ? 'removed' : status
  if (status === 'unavailable') return status
  mkdirSync(directory, { recursive: true })
  if (status === 'missing') {
    const version = bundle?.installTarget?.version ?? runtimeVersion(profile)
    if (!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) return 'unavailable'
    status = await install(manager, version, signal)
  }
  if (status !== 'failed' && status !== 'cancelled') writeFileSync(marker, sidechat)
  return status
}

export function setupSidechat(ctx) {
  let status = 'unavailable'
  ctx.inject(['pluginManager', 'profileContext'], scope => {
    const abort = new AbortController()
    scope.effect(() => {
      status = 'installing'
      const task = setImmediate(async () => {
        try {
          const result = await provisionSidechat(scope.pluginManager, scope.profileContext, abort.signal)
          if (abort.signal.aborted) return
          status = result
          if (status === 'failed') scope.logger.warn('Side chat setup failed. Check the DSH installation log.')
        } catch (error) {
          if (abort.signal.aborted) return
          status = 'failed'
          scope.logger.warn('Side chat setup unavailable', error)
        }
      })
      return () => {
        clearImmediate(task)
        abort.abort()
        status = 'unavailable'
      }
    }, 'chat-extras: first side chat setup')
  })
  return () => status
}
