import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  install: vi.fn(),
  download: vi.fn(),
  recorder: vi.fn(),
  check: vi.fn(),
}))
const pending = { version: '0.2.2', filePath: 'C:/Temp/SayIt-0.2.2.exe', sha512: 'verified' }

vi.mock('@tauri-apps/api/event', () => ({ listen: vi.fn().mockResolvedValue(() => {}) }))
vi.mock('@/services/recorder', () => ({ getState: mocks.recorder }))
vi.mock('@/services/debugLog', () => ({ addRuntimeEvent: vi.fn() }))
vi.mock('@/services/store', () => ({
  getSetting: vi.fn(async (key: string, fallback: unknown) => key === 'pendingUpdate' ? pending : fallback),
  setSetting: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('@/services/bridge', () => ({
  verifyUpdatePackage: vi.fn().mockResolvedValue(true),
  installDownloadedUpdate: mocks.install,
  downloadUpdate: mocks.download,
}))
vi.mock('@/services/runtimeConfig', () => ({
  getUpdateBaseUrl: () => 'https://updates.test',
  getOfficialUpdateBaseUrl: () => 'https://updates.test',
  isOfficialUpdateChannel: () => true,
}))
vi.mock('../updateChecker', () => ({
  checkVersionUpdate: mocks.check,
  compareVersions: () => 1,
}))

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  mocks.recorder.mockReset().mockReturnValue('idle')
  mocks.install.mockReset().mockResolvedValue(undefined)
  mocks.download.mockReset().mockResolvedValue('C:/Temp/SayIt-0.2.8.exe')
  mocks.check.mockReset().mockResolvedValue({ hasUpdate: false, latestVersion: '0.2.1', downloadUrl: null })
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

async function service() {
  const update = await import('../autoUpdate')
  await update.startUpdateService()
  return update
}

// 定制版：官方安装包不含定制功能，所以发现新版只提醒，不下载、不安装。
describe('custom build: notify only, never install official packages', () => {
  it('discards a package left behind by the official build and never launches the installer', async () => {
    const update = await service()
    expect(update.getAutoUpdateState().pending).toBeNull()
    await update.installPendingUpdate()
    expect(mocks.install).not.toHaveBeenCalled()
    const { setSetting } = await import('@/services/store')
    expect(setSetting).toHaveBeenCalledWith('pendingUpdate', null)
  })

  it('reports a new version without downloading it', async () => {
    mocks.check.mockResolvedValue({
      hasUpdate: true,
      latestVersion: '0.2.8',
      downloadUrl: 'https://updates.test/SayIt_0.2.8_x64-setup.exe',
      sha512: null,
    })
    const update = await service()
    expect(update.getAutoUpdateState()).toMatchObject({
      phase: 'idle',
      pending: null,
      versionInfo: { hasUpdate: true, latestVersion: '0.2.8' },
    })
    expect(mocks.download).not.toHaveBeenCalled()
  })
})
