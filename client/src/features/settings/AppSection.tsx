import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/i18n/useT'
import { IS_MAC } from '@/lib/platform'

/**
 * 这里曾经还有一个「自动检测更新」开关。撤掉了：更新现在是必走的 ——
 * 后台静默下载，用户点左下角图标、或下次关闭应用时装上。
 * 底层设置项 autoCheckUpdate 仍然被读取（见 features/update/autoUpdate.ts），
 * 只是不再暴露给用户，留作更新链路自身出故障时的远程止血开关。
 *
 * 定制版新增两项：
 *  · 「托盘图标」开关：托盘菜单里选了「隐藏托盘图标」之后，只能在这里恢复。
 *  · 「退出 SayIt」按钮：托盘图标隐藏后菜单里的「退出」也没了，这是剩下的出口。
 */
export default function AppSection({
  autoLaunch,
  onToggleAutoLaunch,
  trayIconHidden,
  onToggleTrayIcon,
  onQuit,
  ready = true,
  animate = true,
}: {
  autoLaunch: boolean
  onToggleAutoLaunch: () => void
  /** 为 true 表示托盘图标当前被隐藏（Switch 显示的是「显示图标」，所以取反） */
  trayIconHidden: boolean
  onToggleTrayIcon: () => void
  onQuit: () => void
  ready?: boolean
  animate?: boolean
}) {
  const t = useT()
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="mb-4 text-lg font-semibold">{t('settings.app.title')}</h2>
        <div className="flex items-center justify-between">
          <div>
            {/* mac 上叫「登录时打开」，没有「开机」这个说法 */}
            <p className="text-sm font-medium">{t(IS_MAC ? 'settings.app.autoLaunchMac' : 'settings.app.autoLaunch')}</p>
            <p className="text-xs text-muted-foreground">{t(IS_MAC ? 'settings.app.autoLaunchDescMac' : 'settings.app.autoLaunchDesc')}</p>
          </div>
          <Switch checked={autoLaunch} onChange={onToggleAutoLaunch} noAnimation={!animate} hidden={!ready} />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div className="mr-4">
            <p className="text-sm font-medium">{t('settings.app.trayIcon')}</p>
            <p className="text-xs text-muted-foreground">{t('settings.app.trayIconDesc')}</p>
          </div>
          <Switch checked={!trayIconHidden} onChange={onToggleTrayIcon} noAnimation={!animate} hidden={!ready} className="shrink-0" />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium">{t('settings.app.quit')}</p>
            <p className="text-xs text-muted-foreground">{t('settings.app.quitDesc')}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onQuit}>
            {t('settings.app.quit')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
