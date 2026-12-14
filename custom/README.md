# SayIt 定制版说明

基于 [crosswk/SayIt](https://github.com/crosswk/SayIt) 的个人定制版，`custom` 分支在原版基础上增加了下面几项，其余功能与原版一致。

## 定制内容

### 1. 永久隐藏托盘图标

- 右键托盘图标，菜单里多了一项「隐藏托盘图标」。点一下图标立刻消失，并且**永久记住**：重启软件、开机自启之后都不会再出现。
- 想恢复：双击 `sayit.exe` 打开主窗口，进入 设置 → 通用 → 应用，把「在系统托盘显示图标」打开。

### 2. 跟随作者更新（只提醒，不自动覆盖）

原版的自动更新会下载**官方**安装包并覆盖安装，那会把定制功能冲掉。定制版改为：

- 仍然定期检查作者的版本。作者发布新版后，左下角「关于」图标会亮起，关于页显示「发现新版本」。
- **不会**自动下载和安装，需要你自己同步代码并重新编译（见下文）。

### 3. 开机自启 + 双击 exe 打开主窗口

- 开机自启沿用原版机制（首次运行自动开启，设置页里也可以关）。
- 软件常驻后台时，再次双击 `sayit.exe` 不会开出第二个程序，而是直接把主窗口叫出来。托盘图标隐藏之后，这就是打开主窗口的方式。
- 因为托盘图标隐藏后就没有「退出」菜单了，设置页里加了一个「退出 SayIt」按钮。

## 如何编译出安装包

本机不需要安装任何开发工具，编译在 GitHub 上完成：

1. 把 `custom` 分支推送到你的 fork（第一次由定制时完成，之后用同步脚本）。
2. 打开你的仓库页面 → **Actions** → 左侧 **Build custom Windows installer** → 等待运行结束（约 30-60 分钟）。
3. 点进这次运行，在页面底部 **Artifacts** 里下载 `SayIt-custom-windows-x64`，解压得到 `SayIt_x.y.z_x64-setup.exe`。
4. 双击安装。它会直接覆盖掉原来安装的 SayIt，设置和历史记录都会保留。

也可以手动触发一次编译：Actions → Build custom Windows installer → **Run workflow**。

## 作者发布新版后怎么跟进

在仓库目录执行：

```bash
bash custom/sync-upstream.sh
```

这个脚本会把作者 `main` 分支的最新代码合并进 `custom` 分支并推送，随后 GitHub Actions 会自动编译出新版安装包。如果要合并指定的版本，例如 `v0.3.0`：

```bash
bash custom/sync-upstream.sh v0.3.0
```

合并时如果出现冲突，脚本会停下并提示处理方法。

## 定制代码的位置

方便以后排查或继续修改：

| 功能 | 文件 |
| --- | --- |
| 托盘菜单项、隐藏/恢复、退出命令 | `client/src-tauri/src/commands/tray.rs` |
| 启动时按设置决定是否创建托盘图标 | `client/src-tauri/src/main.rs` |
| 退出时不再安装官方更新包 | `client/src-tauri/src/commands/system.rs` |
| 设置页的「托盘图标」开关和「退出」按钮 | `client/src/features/settings/AppSection.tsx`、`GeneralSettingsPage.tsx` |
| 更新只提醒不下载 | `client/src/features/update/autoUpdate.ts` |
| 云端编译 | `.github/workflows/build-custom-windows.yml` |
