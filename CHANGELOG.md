# Changelog

All notable changes will be documented here following Keep a Changelog. Versions use Semantic Versioning.

## [Unreleased]

## [0.1.44] - 2026-12-18

- iOS 资源库分为音乐来源与文件管理，新增应用内回收站、恢复位置选择和目录分页。优化长歌单曲目与候选查询。

## [0.1.43] - 2026-11-21

- 修复 iPhone 播放队列下方黑色空白，队列填满播放器上方空间。
- 将移动端左上角导航图标在触摸区域内居中。
- Android Pad 和 iPad 的正在播放页保留左侧导航。

## [0.1.42] - 2026-11-18

- Android Pad 和 iPad 恢复独立播放队列抽屉。

## [0.1.41] - 2026-11-18

- 桌面播放队列恢复右侧栏，窄窗口使用右侧浮层。

## [0.1.40] - 2026-11-18

- 桌面正在播放把内容留在左侧常驻导航右侧。
- 推荐等高封面以最多四张真实封面组成矩阵，移动横幅使用可展开的正方形叠放封面，按数量铺满宽度。
- 推荐卡主按钮显示「播放」。

## [0.1.39] - 2026-11-18

## [0.1.38] - 2026-11-18

## [0.1.37] - 2026-11-18

## [0.1.36] - 2026-11-18

- 推荐卡按端型使用等高封面或横幅，真实封面拼图跳过缺失项。
- 修复 Android 队列歌曲文字挤压、三点按钮对齐和资料库列表缩进，紧凑排列手机筛选排序。
- 手机播放页和队列保留底部导航，播放页复用首页背景取色，收起按钮改为透明向下图标。

## [0.1.35] - 2026-11-18

- 正在播放和队列展开为完整内容区，移动播放页可收起封面。
- 队列歌曲可从更多菜单加入歌单，列表与队列菜单再次点击可关闭。
- 精简手机列表工具栏间距，补充资料库待扫描状态和统计空状态说明。

## [0.1.34] - 2026-11-18

- Android 播放按钮由 Media3 按当前队列状态处理暂停、续播和队列播完后的重播。
- 推荐候选按歌曲评分、艺术家播放偏好与近期播放在本机排序。
- 首页随播放封面做柔和色彩过渡，并尊重系统的减少动态效果设置。

## [0.1.33] - 2026-11-09

- 启用 Cloudflare 在线歌单推荐，后端接入 AICodeMirror 的 gpt-6-astra。

## [0.1.32] - 2026-11-09

- iOS 首页与 Android 统一卡片布局，移动列表压缩标题留白及行列间距。
- 首页左上角替换为含名称与一句话描述的推荐歌单卡片，最多 12 首，播放页可保存；设置中默认开启 Cloudflare AI 推荐、候选跨启动轮换、1/3/7 天后台生成并在下次启动采用。
- 独立 Worker 提供令牌认证、IP 限流、上下文边界及候选编号校验；云端部署与真实模型验收待另一台计算机完成。
- 修复 Windows 浏览器回归入口直接启动 pnpm.cmd 导致的 spawn EINVAL。

## [0.1.31] - 2026-11-02

- 首页最近专辑、播放最多与高评分统一最多12项，移动推荐行移除背景填色。
- 单曲与批量添加菜单遵循当前资料库歌单可见性，避免隐藏同名歌单制造重复目标。
- 设计 token 检查补充 iOS 样式，增加隐藏同名歌单回归。

## [0.1.30] - 2026-10-19

- 按已评审规范统一桌面、手机和 Pad 字号、间距、按钮热区与样式，保留平台导航和播放结构。
- 歌曲单项/批量添加菜单按歌单 ID 去重；同名独立歌单增加序号，避免添加到错误目标。
- 首页最近添加与推荐共用数量上限并支持横向滚动；播放最多/高评分移除播放标识，使封面与标题左对齐。

## [0.1.29] - 2026-10-19

- 按已评审方案重构 iOS 首页、推荐列表、迷你播放器、队列面板和设置入口，保留现有资料库及播放语义。
- iPhone 歌曲操作改为可滚动底部面板；列表菜单通过顶层渲染、可视区域避让和旋转重算修复移动端底部裁切。
- 首页取色跟随推荐封面，使用平均色、受控彩度和固定渐变；缺图回退中性色，Android 保留既有 16% 染色强度。
- 取消推荐歌曲行外框，最近添加封面在所有宽度限制为推荐封面的三分之二。

## [0.1.28] - 2026-10-18

- Improve Mac and Android home browsing with recently added album entry points and dedicated playback markers; album details respect the visible library.
- Group settings by appearance, playback, lyrics and storage, and add a persisted lyric-size control.
- Separate cover metadata from lyric reading on the expanded player; retain existing queue, navigation, frame sizing and artwork tint.

## [0.1.27] - 2026-10-16

- 修复桌面输出设备断开后，切歌/跳转等待失效音频回调导致界面无响应；设备变化或输出停滞后保留进度、暂停并重建默认输出。
- 桌面同步原生暂停状态，断开耳机后可手动继续播放；Android/iOS 已有耳机断开暂停处理。

## [0.1.26] - 2026-10-16

- 空或纯空白歌曲标题回退到完整文件名；已有资料库即时生效，无需重扫或重新引用。
- 新扫描与存量歌曲均统一处理缺失的艺术家、专辑文字；保留正常标签、歌曲 ID 与用户数据，不改写音频。

## [0.1.25] - 2026-10-16

- 移除 iOS 资源库的目录搜索，并在此页面隐藏全局歌曲搜索框。
- 修复歌曲列表遗漏一级目录参与状态，导致已勾选的只读引用歌曲被旧来源筛选错误置灰、无法点播。
- iOS 启动时先加载一级目录参与规则，再恢复筛选队列，避免旧来源 ID 提前移除当前歌曲。

## [0.1.24] - 2026-10-16

- iOS 资源库改为自有目录与外部只读来源，仅首页一级目录参与勾选，歌曲集合与原生队列同步。
- Files 引用与复制采用明确的独立入口和确认；取消系统打开可清理暂存，旧部分范围保留至用户确认。
- Wi-Fi 传输支持浏览器选目录上传、新建/改名/移动目录与可恢复回收站，新增配对会话、目录身份及并发检查。
- 本地准备版本；iOS SDK 27.1 编译与模拟器传输验证已恢复，安装包与设备边界见 iOS 状态文档。

## [0.1.23] - 2026-10-15

- Add the approved iOS three-source resource library with persistent source names, read-only references and partial indexing.
- Add managed folder creation/rename, empty-folder removal, copy destinations and recoverable moves that retain track identities and source audio bytes.
- Add destination selection for imports, foreground Wi-Fi receiving and audio opened through the system; expose the app's music directory in Files.

## [0.1.22] - 2026-10-14

- Restore iOS playback progress and transport controls by keeping desktop compact-player rules outside mobile layouts.
- Keep one mobile lyrics entry and repair iPhone landscape and narrow iPad now-playing layouts.
- Document the proposed iOS three-source library and managed-folder workflow for user review; file management is not implemented in this release.

## [0.1.21] - 2026-10-14

- Adopt the single-window UIKit scene lifecycle and official Tauri 2.12 / tao 0.37 fixes for iOS 27 launch.
- Preserve local Xcode signing settings and make Rust/Node paths and Git transport settings reproducible across project regeneration.

## [0.1.20] - 2026-10-14

- Start the iOS/iPadOS client with the approved Android visual design and native file/playback adapters.
- Add copied imports, read-only folder bookmarks and foreground Wi-Fi music receiving with browser pairing.
- Add repeatable iOS environment, project, simulator-test and local packaging commands; signing, device acceptance and public distribution remain pending.

## [0.1.19] - 2026-10-14

- Highlight saved song ratings and persist rating changes immediately to native state.
- Batch Android SAF directory queries and reuse unchanged audio metadata, artwork and lyrics during rescans.
- Wait for the native library snapshot before showing first-run onboarding.
- Skip unchanged persisted-state serialization during navigation and preserve statistics references during Android playback polling.

## [0.1.18] - 2026-10-13

- Fix device-confirmed Android ANRs during library selection: replace per-item controller moves with at most two bulk queue replacements while retaining the current source; parse queues and check URI permissions off the UI thread.

## [0.1.17] - 2026-10-13

- Replace empty artist initials with a local music illustration and full artist name.
- Cache Android queue track lookups and library selection membership; avoid filtering the music collection while viewing library/settings pages.

## [0.1.16] - 2026-10-13

- Fix lyric request error handling rejected by CI's newer Rust Clippy, restoring desktop build verification.
- Reject publishing recovery before dispatch when original verification or platform builds failed; source fixes require a new version instead of retrying publication.

## [0.1.15] - 2026-10-13

- Separate playing-row accents from artwork in all shared desktop/Android song lists; increase small text and unify 44px touch controls.
- Add Enhanced LRC word timing with progressive karaoke fill, per-song timing adjustment, persistent lyric font size, and shared drawer/now-playing rendering.
- Upgrade SQLite schemas transactionally with `user_version`, legacy adoption, rollback on failure and newer-schema rejection; version and validate lyric preferences in local/native state.
- Add Android service-owned sleep timers (15/30/60 minutes and custom 1–1440 minutes), immediate expiry or finish-current-song mode, cancellation and countdown restoration after reopening the UI.

## [0.1.14] - 2026-09-27

- Persist library selection across clients; filter songs, albums, artists, home collections and playlists, retaining excluded playlist rows in gray and skipping them during playback.
- Return native root IDs for Android document URIs and original library creation dates; show folder names with expandable details.
- Remove add-to-other-playlist items from desktop playlist song menus; align the online-lyrics switch and soften desktop header/background transitions.
- Reduce artwork tint contrast in light appearance. Keep Android appearance controls inline and use the selected light-transparency card treatment (16% panel tint, no blur).

## [0.1.13] - 2026-09-23

- Aligned Android appearance choices and made home cards more translucent.
- Extended cover-derived color behind the mobile header with a soft fade.
- Kept a compact icon-only Pad sidebar visible at narrow Pad widths.

## [0.1.12] - 2026-09-20

## [0.1.11] - 2026-09-19

## [0.1.10] - 2026-09-19

## [0.1.9] - 2026-09-18

## [0.1.8] - 2026-09-17

### Documentation

- Reconciled desktop v0.1.7 release, updater, icon, architecture and verification status on 2026-09-11; added mobile feasibility analysis only.

## [0.1.7] - 2026-09-08

- Release tooling validates arguments and recognizes successful recovery without duplicate deployment (included in tag).
- Published eight desktop packages plus updater signatures, manifest and checksums; GitHub publication timestamp is 2026-09-08 23:26 UTC (2026-09-09 in China).
- The local-push recovery fix was committed after this tag on main; it is tooling, not a v0.1.7 client binary change.

## [0.1.6] - 2026-09-08

- Added desktop automatic updates, signed updater manifests, folder multi-selection, responsive most-played tables, contextual home artwork/SVG fallback and simplified playlist subtitles.
- Artifact normalization and publishing recovery fixes landed after the tag on main.

> Version summaries 0.1.2–0.1.7 were reconstructed from Git tag differences on 2026-09-11. The older cumulative feature list under 0.1.1 is retained as historical documentation; current client behavior and qualification are indexed in `docs/clients/`.

## [0.1.5] - 2026-09-07

- Added release completion watching, explicit asset publishing and Vercel secret setup; improved artifact checksum/website manifest handling.

## [0.1.4] - 2026-09-06

- Added Chinese/English interface and native menu localization, artwork-derived ambient backgrounds and UI refinements.
- Changed play-count rules to natural completion, with pause/resume, skipped/seeked tracks and repeat regression coverage.
- Refreshed actual product screenshots and website introduction.

## [0.1.3] - 2026-09-04

- Added a Tauri build wrapper that handles empty optional Apple signing variables without attempting an invalid certificate import.
- Improved release branch synchronization and interrupted push handling.

## [0.1.2] - 2026-09-04

- Isolated browser tests behind a temporary HTTP server/port; pinned the macOS build runner and improved release version/network handling.

## [0.1.1] - 2026-09-04

### Added

- Persistent main-window size and position restoration using an app-managed placement file.
- Read-only multi-root library scanning with cancellation, startup differential scans, progress events, debounced filesystem reconciliation, scan history, and categorized issues.
- SQLite/WAL migrations, FTS5 trigram search, normalized track/album artist relationships, application-state persistence, playback sessions, caches, backup/restore, and privacy-safe diagnostics export.
- Native playback, seeking, persistent volume indication, independent sequence/shuffle and off/all/one repeat controls, queue and playlist drag ordering, unavailable-file fallback, output-device enumeration/switching, native menus, and keyboard shortcuts.
- Songs, albums, artists, recent/played-only most-played/high-rated views; sortable windowed tables with artist columns; batch and context actions; song details; app-local metadata overrides; multi-disc and flat artist detail pages; full playlist editing and automatic/custom cover collages.
- Embedded, sidecar, and opt-in LRCLIB lyrics with source priority, confidence, reversible caching, LRC offset/repeated timestamp parsing, synchronized scrolling, and click-to-seek.
- Editable online-lyrics search fields and an explicit candidate picker showing confidence, match reasons, duration differences, lyric type, and a short preview before anything is cached.
- A three-column home library summary for recent, most-played, and highly rated tracks, capped at 20 title-only entries per section.
- Refined the three home lists into balanced music-summary panels with distinct restrained accents, icon headers, independent scrolling, and clearer hover/play feedback.
- Replaced the home statistics cards with a warm, launch-stable rotating welcome message drawn from recent listening, most-played and highly rated tracks, favorite artists, or short music reflections; its action plays the related track.
- First-run flow, settings, responsive 720/900/desktop layouts, dark/light/system themes, generated platform icons, product website, packaging guidance, and layered Vitest/Rust/Playwright verification.

### Changed

- Reworked the application icon to retain only the flatter black rounded-square and red nanoPlayer mark, with true transparent outer pixels and no gray metallic bezel.
- On macOS, the red close button and `Command+W` now hide the window while playback continues; Dock reopen restores the window, while the application menu and `Command+Q` still quit.
- Restored the approved dark red/black visual baseline as the default while retaining explicit system and light theme choices.
- Removed the application icon from the sidebar wordmark and reserved a 64 px macOS title-bar safe area for traffic-light controls.
- Removed the Genre primary navigation page while retaining genre metadata in search and song details.
- Removed the Recent Played primary navigation entry and moved rating immediately after the title in every full song table.
- Changed LRCLIB lookup to normalized, multi-stage matching: exact metadata, title/artist, normalized keyword, and title-only fallbacks, with deduplication, throttling, scoring, and actionable error categories.
- Limited playback-progress subscriptions to playback-dependent views to reduce avoidable React work during audio playback.
- Removed the redundant “资料库” group label above the primary sidebar navigation.
- Added per-field metadata reset, Finder reveal, manual LRC/TXT selection, and consistent Escape/focus-return behavior for application dialogs.

### Fixed

- Explicitly configured Tauri bundle icons so macOS packages contain `CFBundleIconFile` and `Contents/Resources/icon.icns`.
- Formatted persisted Unix timestamps as local dates instead of displaying raw seconds.
- Kept restored playback stopped until an explicit play action, synchronized the UI with native playback position, and added visible progress fill.
- Added draggable title regions and prevented the right drawer from squeezing song tables into overflow.
- Reset album/artist detail state on primary navigation changes, filtered zero-play tracks, and replaced playlist prompts with application dialogs.
- Replaced the remaining native confirmation prompts and made playback failures link directly to audio-output recovery.
- Made title-bar dragging repeatable, exposed a dedicated playlist drag handle with persisted ordering, and rebuilt automatic playlist collages after membership changes using the four most frequent artist-album artworks with randomized tie-breaking.
- Granted the native window-drag capability explicitly, switched playlist sorting to pointer-based dragging for WebView reliability, made playlist navigation selection reactive, constrained collage images to their grid cells, and separated title-only details clicks from whole-row double-click playback.
- Simplified playlist reorder feedback to an insertion line shown only during dragging, added above/below drop placement, and introduced accessible per-row move-up and move-down controls.
- Fixed LRCLIB candidate decoding when responses contain both `name` and `trackName`; malformed individual results are now skipped instead of discarding the full response.
