import {
  onlineEnabled,
  toggleOnline,
  useRecommendations,
  recommendationCopy,
} from "../recommendations/RecommendationLifecycle";
import { HomeArtworkTint } from "./HomeArtworkTint";
import { LyricText } from "../lyrics/LyricText";
import { SleepTimer } from "../player/SleepTimer";
import { shortcut } from "../platform/shortcuts";
import { isMobile, isIOS, mobileCommand } from "../platform/mobile";
import { recentAlbums } from "./recentAlbums";
import { collectionTracks } from "./collectionTracks";
import { t } from "../i18n";
import {
  Album as AlbumIcon,
  Archive,
  AudioLines,
  ChevronDown,
  Disc3,
  Eraser,
  FileJson,
  Filter,
  FolderPlus,
  Headphones,
  ImagePlus,
  Keyboard,
  Mic2,
  Music2,
  Play,
  Plus,
  RotateCcw,
  SearchX,
  Settings2,
  ShieldCheck,
  Star,
  SunMoon,
  Trash2,
  X,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { useShallow } from "zustand/react/shallow";
import { ConfirmDialog } from "../ConfirmDialog";
import { useModalBehavior } from "../useModalBehavior";
import { open } from "@tauri-apps/plugin-dialog";
import { useNanoStore } from "../store";
import type { Track } from "../domain";
import { formatBytes, formatDuration } from "../domain";
import { trackIsSelected } from "./folderFilter";
import { UpdateSettings } from "../updates/UpdateSettings";
import { TrackTable } from "./TrackTable";
import { Artwork } from "./Artwork";
import { AutoPlaylistCover, DiscoveryArtwork } from "./PlaylistArtwork";
import {
  clearArtworkCache,
  clearOnlineLyricsCache,
  clearPlaylistCover,
  createDatabaseBackup,
  exportDiagnostics,
  getAudioOutputs,
  getLibrarySnapshot,
  getPlaylistCover,
  getStorageInfo,
  isTauri,
  refreshAudioOutput,
  restoreLatestBackup,
  searchLibrary,
  setPlaylistCover,
} from "../tauriBridge";
import { activeLyricIndex, parseLyrics } from "../lyrics/lrc";

const labels: Record<string, { eyebrow: string; title: string }> = {
  songs: { eyebrow: "全部曲目", title: "歌曲" },
  recent: { eyebrow: "按入库时间", title: "最近添加" },
  played: { eyebrow: "按最后播放时间", title: "最近播放" },
  popular: { eyebrow: "本地播放统计", title: "播放最多" },
  rated: { eyebrow: "4–5 星", title: "高评分" },
  albums: { eyebrow: "按专辑艺术家聚合", title: "专辑" },
  artists: { eyebrow: "本地音乐人", title: "艺术家" },
};

export function ContentPage() {
  const state = useNanoStore(
    useShallow((store) => ({
      query: store.query,
      page: store.page,
      tracks: store.tracks,
      roots: store.roots,
      selectedRootIds: store.selectedRootIds,
      libraryScopes: store.libraryScopes,
      setSelectedRootIds: store.setSelectedRootIds,
      lastPlayedAt: store.lastPlayedAt,
      playCounts: store.playCounts,
      ratings: store.ratings,
    })),
  );
  const { selectedRootIds, setSelectedRootIds } = state;
  const selectedRoots = state.roots.filter((root) => selectedRootIds?.includes(root.id));
  const [nativeSearchIds, setNativeSearchIds] = useState<number[] | null>(null);
  useEffect(() => {
    const query = state.query.trim();
    if (!isTauri() || query.length < 3) {
      setNativeSearchIds(null);
      return;
    }
    let active = true;
    const timer = window.setTimeout(
      () =>
        searchLibrary(query)
          .then((ids) => {
            if (active) setNativeSearchIds(ids);
          })
          .catch(() => {
            if (active) setNativeSearchIds(null);
          }),
      80,
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [state.query]);
  const filtered = useMemo(() => {
    if (["library", "issues", "settings", "now-playing", "playlist"].includes(state.page))
      return [];
    const query = state.query.trim().toLocaleLowerCase();
    const nativeMatches = nativeSearchIds ? new Set(nativeSearchIds) : null;
    let tracks = state.tracks.filter(
      (track) =>
        !query ||
        (nativeMatches
          ? nativeMatches.has(track.id)
          : [track.title, track.artist, track.album, track.genre, track.path].some((field) =>
              field?.toLocaleLowerCase().includes(query),
            )),
    );
    tracks = tracks.filter((track) => trackIsSelected(track, state));
    if (state.page === "recent" || state.page === "popular" || state.page === "rated")
      tracks = collectionTracks(tracks, state.page, state);
    if (state.page === "played")
      tracks = tracks
        .filter((track) => state.lastPlayedAt[track.id])
        .sort((a, b) => state.lastPlayedAt[b.id].localeCompare(state.lastPlayedAt[a.id]));
    return tracks;
  }, [
    nativeSearchIds,
    selectedRootIds,
    state.roots,
    state.libraryScopes,
    state.lastPlayedAt,
    state.page,
    state.playCounts,
    state.query,
    state.ratings,
    state.tracks,
  ]);

  if (state.page === "home") return <HomePage tracks={filtered} />;
  if (state.page === "settings") return <SettingsPage />;
  if (state.page === "playlist") return <PlaylistPage />;
  if (state.page === "now-playing") return <NowPlayingPage />;
  if (state.page === "albums")
    return <CollectionGrid key="albums" kind="album" tracks={filtered} />;
  if (state.page === "artists")
    return <CollectionGrid key="artists" kind="artist" tracks={filtered} />;

  const copy = labels[state.page] ?? labels.songs;
  return (
    <section>
      <PageHeader eyebrow={t(copy.eyebrow)} title={t(copy.title)} count={filtered.length} />
      {state.query && !filtered.length && state.page !== "songs" ? (
        <NoResults />
      ) : (
        <TrackTable
          key={state.page}
          tracks={filtered}
          popular={state.page === "popular"}
          recentlyPlayed={state.page === "played"}
          rated={state.page === "rated"}
          toolbar={
            state.page === "songs" && !isIOS() ? (
              <details
                className="folder-filter"
                onKeyDown={(event) => {
                  if (event.key === "Escape") event.currentTarget.open = false;
                }}
              >
                <summary
                  className="text-button"
                  aria-label={t("按文件夹筛选")}
                  title={t("按文件夹筛选")}
                >
                  <Filter size={16} />
                  <span>{selectedRootIds === null ? t("筛选") : t("{0} 个文件夹", selectedRoots.length)}</span>
                </summary>
                <div className="folder-filter-panel">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedRootIds === null}
                      onChange={(event) => setSelectedRootIds(event.target.checked ? null : [])}
                    />
                    {t("所有文件夹")}
                  </label>
                  {state.roots.map((root) => (
                    <label key={root.id}>
                      <input
                        type="checkbox"
                        checked={selectedRootIds === null || selectedRootIds.includes(root.id)}
                        onChange={(event) => {
                          const ids = selectedRootIds ?? state.roots.map((item) => item.id);
                          setSelectedRootIds(
                            event.target.checked
                              ? [...ids, root.id]
                              : ids.filter((id) => id !== root.id),
                          );
                        }}
                      />
                      <span>{root.name}</span>
                    </label>
                  ))}
                  {!state.roots.length && <p>{t("尚未添加文件夹")}</p>}
                </div>
              </details>
            ) : undefined
          }
        />
      )}
    </section>
  );
}

function PageHeader({ eyebrow, title, count }: { eyebrow: string; title: string; count?: number }) {
  return (
    <header className="page-header content-heading">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
      </div>
      {count !== undefined ? <span className="count-label">{t("{0} 首", count)}</span> : null}
    </header>
  );
}

function HomePage({ tracks }: { tracks: Track[] }) {
  const { playTrack, ratings, playCounts, lastPlayedAt } = useNanoStore(
    useShallow((state) => ({
      playTrack: state.playTrack,
      ratings: state.ratings,
      playCounts: state.playCounts,
      lastPlayedAt: state.lastPlayedAt,
    })),
  );
  const featured = tracks[0];
  const playingTrack = useNanoStore((state) => state.tracks.find((track) => track.id === state.currentTrackId));
  const stats = { ratings, playCounts, lastPlayedAt };
  const unknownAlbum = t("未知专辑");
  const homeLimit = 12;
  const albums = useMemo(
    () => recentAlbums(tracks, unknownAlbum, homeLimit),
    [tracks, unknownAlbum, homeLimit],
  );
  const openCollection = useNanoStore((state) => state.openCollection);
  const setPage = useNanoStore((state) => state.setPage);
  const popular = collectionTracks(tracks, "popular", stats).slice(0, homeLimit);
  const rated = collectionTracks(tracks, "rated", stats).slice(0, homeLimit);
  const recommended = useRecommendations(tracks, stats);
  const copy = recommendationCopy();
  const name = copy.title || t("收藏新发现");
  const description = copy.description || t("从最近听过的旋律出发，发现收藏里较少播放的好歌。");
  if (!featured) return <EmptyLibrary />;
  return (
    <section className="home-page">
      <HomeArtworkTint track={playingTrack ?? recommended[0] ?? featured} />
      <div className="hero home-discovery" aria-label={t("为你推荐")}>
        <DiscoveryArtwork items={recommended} name={name} />
        <div className="home-discovery-copy">
          <p className="eyebrow">
            {t("为你推荐")} · {t("{0} 首", recommended.length)}
          </p>
          <h1>{name}</h1>
          <p className="hero-copy">{description}</p>
          <button
            className="primary-button hero-play"
            aria-label={t("播放推荐歌单")}
            type="button"
            disabled={!recommended.length}
            onClick={() => {
              const trackIds = recommended.map((track) => track.id);
              playTrack(trackIds[0], trackIds);
              useNanoStore.setState({ recommendationSession: { name, description, trackIds } });
            }}
          >
            <Play size={17} fill="currentColor" />
            {t("播放")}
          </button>
        </div>
      </div>
      <section className="home-recent-albums" aria-label={t("最近添加的专辑")}>
        <header className="home-album-heading">
          <h2>{t("最近添加")}</h2>
          <button className="text-button" onClick={() => setPage("recent")} type="button">
            {t("查看全部 ›")}
          </button>
        </header>
        <div className="home-album-grid">
          {albums.map(({ name, track, count }) => (
            <button
              className="home-album-card"
              onClick={() => openCollection("album", name)}
              key={name}
              type="button"
              aria-label={t("打开专辑 {0}", name)}
            >
              <Artwork
                track={track}
                className="home-album-art"
                fallback={<AlbumIcon size={40} />}
              />
              <strong title={name}>{name}</strong>
              <small title={track.albumArtist || track.artist}>
                {track.albumArtist || track.artist} · {t("{0} 首", count)}
              </small>
            </button>
          ))}
        </div>
      </section>
      <div className="home-track-columns" aria-label={t("首页歌曲推荐")}>
        <HomeTrackList
          icon={<Headphones />}
          kicker={t("常听")}
          title={t("播放最多")}
          page="popular"
          tracks={popular}
          tone="popular"
        />
        <HomeTrackList
          icon={<Star />}
          kicker={t("收藏精选")}
          title={t("高评分")}
          page="rated"
          tracks={rated}
          tone="rated"
        />
      </div>
    </section>
  );
}

function HomeTrackList({
  title,
  icon,
  kicker,
  page,
  tracks,
  tone,
}: {
  title: string;
  icon: ReactNode;
  kicker: string;
  page: "recent" | "popular" | "rated";
  tracks: Track[];
  tone: "recent" | "popular" | "rated";
}) {
  const { playTrack, setPage } = useNanoStore(
    useShallow((state) => ({
      playTrack: state.playTrack,
      setPage: state.setPage,
    })),
  );
  const queue = tracks.map((track) => track.id);
  return (
    <section className={`home-track-list home-track-list-${tone}`} aria-label={title}>
      <button className="home-track-list-heading" onClick={() => setPage(page)} type="button">
        <span className="home-track-heading-icon">{icon}</span>
        <span className="home-track-heading-copy">
          <small>{kicker}</small>
          <strong>{title}</strong>
        </span>
        <span className="home-track-heading-link">{t("查看全部 ›")}</span>
      </button>
      <div className="home-track-list-body">
        {tracks.length ? (
          <ol style={{ "--recommendation-rows": Math.min(3, tracks.length) } as CSSProperties}>
            {tracks.map((track) => (
              <li key={track.id}>
                <button onClick={() => playTrack(track.id, queue)} type="button">
                  <Artwork
                    className="recommendation-art"
                    track={track}
                    fallback={<Music2 size={20} />}
                  />
                  <span className="recommendation-copy">
                    <strong>{track.title}</strong>
                    <small>
                      {track.artist} · {track.album}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="home-track-empty">{t("暂无歌曲")}</p>
        )}
      </div>
    </section>
  );
}

function EmptyLibrary() {
  const setPage = useNanoStore((state) => state.setPage);
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <FolderPlus size={28} />
      </span>
      <h2>{t("资料库还是空的")}</h2>
      <p>{t("添加一个本地音乐目录即可开始。")}</p>
      <button className="primary-button" onClick={() => setPage("library")} type="button">
        {t("前往本地资料库")}
      </button>
    </div>
  );
}

function NoResults() {
  return (
    <div className="empty-state compact">
      <span className="empty-icon">
        <SearchX size={27} />
      </span>
      <h2>{t("没有匹配结果")}</h2>
      <p>{t("试试曲名、艺术家、专辑或流派。")}</p>
    </div>
  );
}

function NowPlayingPage() {
  const state = useNanoStore();
  const [showCover, setShowCover] = useState(true);
  const track = state.tracks.find((item) => item.id === state.currentTrackId);
  const parsed = useMemo(() => parseLyrics(track?.lyrics), [track?.lyrics]);
  if (!track)
    return (
      <div className="empty-state">
        <button className="icon-button collapse-player" onClick={state.collapsePlayer} aria-label={t("收起正在播放")}>
          <ChevronDown size={18} />
        </button>
        <span className="empty-icon">
          <Headphones size={28} />
        </span>
        <h2>{t("尚未播放")}</h2>
        <p>{t("从资料库选择一首歌，封面和歌词会在这里展示。")}</p>
        <button className="primary-button" onClick={() => state.setPage("songs")}>
          {t("浏览歌曲")}
        </button>
      </div>
    );
  const recommendation = state.recommendationSession;
  const canSaveRecommendation =
    recommendation &&
    state.queue.length > 0 &&
    state.queue.every((id) => recommendation.trackIds.includes(id)) &&
    recommendation.trackIds.includes(track.id);
  const offset = state.lyricOffsets[track.id] ?? 0;
  const active = activeLyricIndex(parsed.lines, state.progressMs + offset);
  const start = Math.max(0, active - 2);
  const lyrics = parsed.lines.slice(start, Math.max(8, active + 6));
  return (
    <section className="now-playing-page">
      <HomeArtworkTint track={track} />
      <button
        className="icon-button collapse-player"
        onClick={() => state.collapsePlayer()}
        aria-label={t("收起正在播放")}
      >
        <ChevronDown size={18} />
      </button>
      <div className="now-playing-release" data-cover-hidden={!showCover || undefined}>
        <button className="text-button now-playing-cover-toggle" type="button"
          aria-expanded={showCover} onClick={() => setShowCover(!showCover)}>
          {showCover ? t("隐藏封面") : t("显示封面")}
        </button>
        <Artwork
          className="now-playing-art"
          track={track}
          fallback={<img src="/nanoplayer-app-icon.png" alt="" />}
        />
        <div className="now-playing-copy">
          <p className="eyebrow">
            {t("正在播放 ·")}
            {track.format}
          </p>
          <h1>{track.title}</h1>
          {canSaveRecommendation && (
            <div className="recommendation-save">
              <p>{recommendation.name}</p>
              <button
                className="secondary-button"
                type="button"
                disabled={Boolean(recommendation.savedPlaylistId)}
                onClick={() => {
                  const current = useNanoStore.getState();
                  if (current.recommendationSession?.savedPlaylistId) return;
                  const existing = new Set(current.tracks.map((item) => item.id));
                  const trackIds = recommendation.trackIds.filter((id) => existing.has(id));
                  if (!trackIds.length) return;
                  const id = crypto.randomUUID();
                  useNanoStore.setState({
                    playlists: [
                      ...current.playlists,
                      {
                        id,
                        name: recommendation.name,
                        description: recommendation.description,
                        trackIds,
                      },
                    ],
                    recommendationSession: { ...recommendation, savedPlaylistId: id },
                    notice: t("已保存推荐歌单"),
                  });
                }}
              >
                {recommendation.savedPlaylistId ? t("已保存") : t("保存歌单")}
              </button>
            </div>
          )}
          <h2>
            {track.artist} · {track.album}
          </h2>
        </div>
      </div>
      <div className="now-playing-reading">
        <h2 className="now-playing-reading-title">{t("歌词")}</h2>
        <div
          className="immersive-lyrics"
          style={{ "--font-lyric": `${state.lyricFontSize}px` } as CSSProperties}
        >
          {lyrics.length ? (
            lyrics.map((line, index) => {
              const originalIndex = start + index;
              return (
                <button
                  className={active >= 0 && line.at === parsed.lines[active].at ? "active" : ""}
                  disabled={line.at === null}
                  onClick={() => {
                    if (line.at !== null) {
                      state.seekPlayback(Math.max(0, line.at - offset));
                      if (isMobile())
                        void mobileCommand("seek", { positionMs: Math.max(0, line.at - offset) });
                    }
                  }}
                  key={`${line.at}-${index}`}
                >
                  <LyricText
                    line={line}
                    progressMs={state.progressMs + offset}
                    endMs={parsed.lines[originalIndex + 1]?.at}
                  />
                </button>
              );
            })
          ) : (
            <p>{t("暂无歌词，可在右侧歌词抽屉查找本地或在线匹配。")}</p>
          )}
        </div>
        {isMobile() && <SleepTimer />}
        {!isMobile() && (
          <button className="secondary-button" onClick={() => state.toggleDrawer("lyrics")}>
            <Mic2 size={15} />
            {t("打开歌词抽屉")}
          </button>
        )}
      </div>
    </section>
  );
}

function CollectionGrid({ kind, tracks }: { kind: "album" | "artist"; tracks: Track[] }) {
  const collectionState = useNanoStore(
    useShallow((state) => ({
      selectedCollection: state.selectedCollection,
      clearSelectedCollection: state.clearSelectedCollection,
    })),
  );
  const [localSelected, setLocalSelected] = useState<string>();
  const selected =
    collectionState.selectedCollection?.kind === kind
      ? collectionState.selectedCollection.value
      : localSelected;
  const fields = { album: "album", artist: "artist" } as const;
  const fallback = kind === "album" ? t("未知专辑") : t("未知艺术家");
  const groups = useMemo(() => {
    const result = new Map<string, Track[]>();
    for (const track of tracks) {
      const key = track[kind] || fallback;
      const group = result.get(key);
      if (group) group.push(track);
      else result.set(key, [track]);
    }
    return [...result.entries()];
  }, [tracks, kind, fallback]);
  const gridRef = useRef<HTMLDivElement>(null);
  const scrollPosition = useRef(0);
  const gridWindow = useCollectionWindow(gridRef, groups.length, selected, scrollPosition);
  const openCollection = (value: string) => {
    const scroller = gridRef.current?.closest<HTMLElement>(".page-scroll");
    scrollPosition.current = scroller?.scrollTop ?? 0;
    setLocalSelected(value);
    if (scroller) scroller.scrollTop = 0;
  };

  const title = { album: t("专辑"), artist: t("艺术家") }[kind];
  if (selected) {
    const items = tracks
      .filter((track) => (track[fields[kind]] || fallback) === selected)
      .sort((a, b) =>
        kind === "artist"
          ? a.album.localeCompare(b.album, "zh-CN") ||
            (a.discNumber ?? 1) - (b.discNumber ?? 1) ||
            (a.trackNumber ?? 0) - (b.trackNumber ?? 0)
          : (a.discNumber ?? 1) - (b.discNumber ?? 1) ||
            (a.trackNumber ?? 0) - (b.trackNumber ?? 0),
      );
    const discs = [...new Set(items.map((track) => track.discNumber ?? 1))];
    return (
      <section>
        <button
          className="text-button collection-back"
          onClick={() => {
            setLocalSelected(undefined);
            collectionState.clearSelectedCollection();
          }}
        >
          {t("← 返回")}
          {title}
        </button>
        <header className={`collection-detail-hero ${kind === "artist" ? "artist-detail" : ""}`}>
          <CollectionPortrait kind={kind} items={items} label={selected} />
          <div>
            <p className="eyebrow">
              {kind === "album"
                ? `${items[0]?.albumArtist || items[0]?.artist} · ${items[0]?.year ?? t("未知年份")}`
                : t(
                    "{0} 张专辑 · {1} 首歌曲",
                    new Set(items.map((track) => track.album)).size,
                    items.length,
                  )}
            </p>
            <h1>{selected}</h1>
            <p>{formatDuration(items.reduce((sum, track) => sum + track.durationMs, 0))}</p>
          </div>
        </header>
        <div className="collection-tracks">
          {kind === "artist" ? (
            <TrackTable tracks={items} />
          ) : discs.length > 1 ? (
            discs.map((disc) => (
              <div className="disc-group" key={disc}>
                <h2>
                  {t("碟")}
                  {disc}
                </h2>
                <TrackTable tracks={items.filter((track) => (track.discNumber ?? 1) === disc)} />
              </div>
            ))
          ) : (
            <TrackTable tracks={items} />
          )}
        </div>
      </section>
    );
  }
  return (
    <section>
      <PageHeader
        eyebrow={labels[`${kind}s`]?.eyebrow ?? t("资料库浏览")}
        title={title}
        count={tracks.length}
      />
      <div className="collection-grid" ref={gridRef}>
        {gridWindow.before > 0 && (
          <div
            aria-hidden="true"
            style={{
              gridColumn: "1 / -1",
              height: Math.max(0, gridWindow.before - gridWindow.gap),
            }}
          />
        )}
        {groups.slice(gridWindow.start, gridWindow.end).map(([value, items]) => {
          return (
            <button className="collection-card" onClick={() => openCollection(value)} key={value}>
              {kind === "artist" ? (
                <CollectionPortrait kind="artist" items={items} label={value} grid />
              ) : (
                <Artwork
                  className="collection-art"
                  track={items[0]}
                  fallback={<AlbumIcon size={36} />}
                />
              )}
              <strong>{value}</strong>
              <span>
                {kind === "album"
                  ? `${items[0].albumArtist || items[0].artist} · ${items[0].year ?? t("未知年份")}`
                  : t("{0} 首歌曲", items.length)}
              </span>
            </button>
          );
        })}
        {gridWindow.after > 0 && (
          <div
            aria-hidden="true"
            style={{ gridColumn: "1 / -1", height: Math.max(0, gridWindow.after - gridWindow.gap) }}
          />
        )}
      </div>
    </section>
  );
}

function useCollectionWindow(
  ref: React.RefObject<HTMLDivElement | null>,
  count: number,
  selected: string | undefined,
  scrollPosition: React.RefObject<number>,
) {
  const [window, setWindow] = useState({ start: 0, end: 30, before: 0, after: 0, gap: 24 });
  useLayoutEffect(() => {
    const grid = ref.current;
    const scroller = grid?.closest<HTMLElement>(".page-scroll");
    if (!grid || !scroller) return;
    scroller.scrollTop = scrollPosition.current;
    const update = () => {
      const style = getComputedStyle(grid);
      const columns = Math.max(1, style.gridTemplateColumns.split(" ").length);
      const gap = parseFloat(style.rowGap) || 0;
      const card = grid.querySelector<HTMLElement>(".collection-card");
      const rowHeight = (card?.getBoundingClientRect().height ?? 200) + gap;
      const top = Math.max(
        0,
        scroller.getBoundingClientRect().top - grid.getBoundingClientRect().top,
      );
      const rows = Math.ceil(count / columns);
      const first = Math.min(Math.max(0, rows - 1), Math.max(0, Math.floor(top / rowHeight) - 2));
      const last = Math.min(rows, Math.ceil((top + scroller.clientHeight) / rowHeight) + 2);
      const next = {
        start: first * columns,
        end: last * columns,
        before: first * rowHeight,
        after: (rows - last) * rowHeight,
        gap,
      };
      setWindow((current) =>
        Object.keys(next).every(
          (key) => current[key as keyof typeof next] === next[key as keyof typeof next],
        )
          ? current
          : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    scroller.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", update);
    };
  }, [ref, count, selected, scrollPosition]);
  return window;
}

function CollectionPortrait({
  kind,
  items,
  label,
  grid = false,
}: {
  kind: "album" | "artist";
  items: Track[];
  label: string;
  grid?: boolean;
}) {
  const unique: Track[] = [];
  const albums = new Set<string>();
  for (const track of items) {
    if (!track.hasArtwork || albums.has(track.album)) continue;
    albums.add(track.album);
    unique.push(track);
    if (unique.length === 4) break;
  }
  const className = grid ? "collection-art artist-collage" : "collection-detail-art artist-collage";
  if (kind === "album")
    return (
      <Artwork
        className="collection-detail-art"
        track={items[0]}
        fallback={<AlbumIcon size={44} />}
      />
    );
  return (
    <div className={className}>
      {unique.length ? (
        unique.map((track) => (
          <Artwork track={track} key={`${track.id}-${track.album}`} fallback={label.slice(0, 1)} />
        ))
      ) : (
        <div className="artist-generated-cover" role="img" aria-label={t("{0}封面", label)}>
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <rect width="240" height="240" fill="currentColor" />
            <path d="M0 170 240 40v200H0Z" fill="#ffffff" opacity=".08" />
            <circle cx="146" cy="98" r="69" fill="#101820" />
            <g fill="none" stroke="#ffffff" opacity=".18">
              <circle cx="146" cy="98" r="57" />
              <circle cx="146" cy="98" r="46" />
              <circle cx="146" cy="98" r="35" />
            </g>
            <circle cx="146" cy="98" r="21" fill="#e6bc91" />
            <circle cx="146" cy="98" r="5" fill="#101820" />
            <path d="M38 35v94m0-71 32-9v67" stroke="#e6bc91" strokeWidth="7" fill="none" />
            <ellipse cx="28" cy="129" rx="14" ry="9" fill="#e6bc91" />
            <ellipse cx="60" cy="116" rx="14" ry="9" fill="#e6bc91" />
          </svg>
          <strong>{label}</strong>
        </div>
      )}
    </div>
  );
}

function PlaylistPage() {
  const roots = useNanoStore((state) => state.roots);
  const selectedRootIds = useNanoStore((state) => state.selectedRootIds);
  const libraryScopes = useNanoStore((state) => state.libraryScopes);
  const {
    playlists,
    selectedPlaylistId,
    tracks,
    renamePlaylist,
    deletePlaylist,
    playTrack,
    addManyToPlaylist,
    setNotice,
  } = useNanoStore(
    useShallow((state) => ({
      playlists: state.playlists,
      selectedPlaylistId: state.selectedPlaylistId,
      tracks: state.tracks,
      renamePlaylist: state.renamePlaylist,
      deletePlaylist: state.deletePlaylist,
      playTrack: state.playTrack,
      addManyToPlaylist: state.addManyToPlaylist,
      setNotice: state.setNotice,
    })),
  );
  const [renaming, setRenaming] = useState(false);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [customCover, setCustomCover] = useState<string>();
  const [deleting, setDeleting] = useState(false);
  const modalRef = useModalBehavior(adding, () => setAdding(false));
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  useEffect(() => {
    setCustomCover(undefined);
    if (playlist?.id && isTauri())
      getPlaylistCover(playlist.id)
        .then((value) => setCustomCover(value ?? undefined))
        .catch(() => undefined);
  }, [playlist?.id]);
  if (!playlist) return <NoResults />;
  const tracksById = new Map(tracks.map((track) => [track.id, track]));
  const playlistTrackIds = new Set(playlist.trackIds);
  const items = playlist.trackIds
    .map((id) => tracksById.get(id))
    .filter(Boolean) as Track[];
  const playableItems = items.filter((track) =>
    trackIsSelected(track, { roots, selectedRootIds, libraryScopes }),
  );
  const chooseCover = async () => {
    if (!isTauri()) return setNotice(t("自定义歌单图片可在 Tauri 桌面版中选择。"));
    const chosen = isMobile()
      ? (await mobileCommand<{ path?: string }>("pickFile", { kind: "cover" })).path
      : await open({
          multiple: false,
          filters: [{ name: t("图片"), extensions: ["jpg", "jpeg", "png", "webp", "gif"] }],
        });
    if (typeof chosen !== "string") return;
    try {
      setCustomCover(await setPlaylistCover(playlist.id, chosen));
      setNotice(t("歌单图片已复制到应用数据目录。"));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const resetCover = async () => {
    if (isTauri())
      await clearPlaylistCover(playlist.id).catch((error) => setNotice(t(String(error))));
    setCustomCover(undefined);
  };
  const available = tracks.filter(
    (track) =>
      trackIsSelected(track, { roots, selectedRootIds, libraryScopes }) &&
      !playlistTrackIds.has(track.id) &&
      (!query ||
        [track.title, track.artist, track.album].some((value) =>
          value.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        )),
  );
  return (
    <section className="playlist-page">
      <button
        className="text-button playlist-back"
        onClick={() => useNanoStore.getState().setPage("playlists")}
      >
        {t("返回歌单")}
      </button>
      <div className="playlist-hero">
        <div className="playlist-cover-wrap">
          <div className="playlist-art">
            {customCover ? (
              <img src={customCover} alt={t("自定义歌单封面")} />
            ) : (
              <AutoPlaylistCover
                key={`${playlist.id}:${playlist.trackIds.join(",")}`}
                items={items}
                name={playlist.name}
                seed={`${playlist.id}:${playlist.trackIds.join(",")}`}
              />
            )}
          </div>
          <div className="cover-actions">
            <button
              className="icon-button"
              onClick={chooseCover}
              aria-label={t("修改歌单图片")}
              title={t("修改歌单图片")}
            >
              <ImagePlus size={16} />
            </button>
            {customCover ? (
              <button
                className="icon-button"
                onClick={resetCover}
                aria-label={t("恢复自动封面")}
                title={t("恢复自动封面")}
              >
                <RotateCcw size={15} />
              </button>
            ) : null}
          </div>
        </div>
        <div>
          <p className="eyebrow">{t("歌单 · {0} 首", items.length)}</p>
          <h1>{playlist.name}</h1>
          {playlist.description && <p>{playlist.description}</p>}
          <p>{formatDuration(items.reduce((sum, track) => sum + track.durationMs, 0))}</p>
          <div className="inline-actions">
            <button
              className={items.length ? "primary-button" : "secondary-button"}
              disabled={!playableItems.length}
              onClick={() =>
                playTrack(
                  playableItems[0].id,
                  playableItems.map((track) => track.id),
                )
              }
            >
              <Play size={16} fill="currentColor" />
              {t("播放")}
            </button>
            <button className={items.length ? "secondary-button" : "primary-button"} onClick={() => setAdding(true)}>
              <Plus size={15} />
              {t("添加歌曲")}
            </button>
            <button className="secondary-button" onClick={() => setRenaming(true)}>
              {t("重命名")}
            </button>
            <button
              className="icon-button danger"
              onClick={() => setDeleting(true)}
              aria-label={t("删除歌单")}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      </div>
      <TrackTable key={playlist.id} tracks={items} playlistId={playlist.id} />
      {renaming ? (
        <NameDialog
          title={t("重命名歌单")}
          initial={playlist.name}
          onClose={() => setRenaming(false)}
          onSave={(name) => {
            renamePlaylist(playlist.id, name);
            setRenaming(false);
          }}
        />
      ) : null}
      {adding ? (
        <div className="modal-backdrop" role="presentation">
          <section
            className="app-dialog song-picker"
            ref={(node) => {
              modalRef.current = node;
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-songs-title"
          >
            <header>
              <h2 id="add-songs-title">
                {t("添加歌曲到“")}
                {playlist.name}”
              </h2>
              <button
                className="icon-button"
                onClick={() => setAdding(false)}
                aria-label={t("关闭")}
              >
                <X size={17} />
              </button>
            </header>
            <input
              autoFocus
              className="dialog-search"
              placeholder={t("搜索歌曲、艺术家或专辑")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="song-picker-list">
              {available.map((track) => (
                <label key={track.id}>
                  <input
                    type="checkbox"
                    checked={selected.has(track.id)}
                    onChange={() =>
                      setSelected((current) => {
                        const next = new Set(current);
                        if (next.has(track.id)) next.delete(track.id);
                        else next.add(track.id);
                        return next;
                      })
                    }
                  />
                  <span>
                    <strong>{track.title}</strong>
                    <small>
                      {track.artist} · {track.album}
                    </small>
                  </span>
                </label>
              ))}
              {!available.length ? <p>{t("没有可添加的歌曲")}</p> : null}
            </div>
            <footer>
              <button className="secondary-button" onClick={() => setAdding(false)}>
                {t("取消")}
              </button>
              <button
                className="primary-button"
                disabled={!selected.size}
                onClick={() => {
                  addManyToPlaylist(playlist.id, [...selected]);
                  setSelected(new Set());
                  setAdding(false);
                }}
              >
                {t("添加 {0} 首", selected.size)}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
      <ConfirmDialog
        open={deleting}
        title={t("删除歌单")}
        message={t("删除“{0}”？只会删除歌单记录，音乐文件不会受影响。", playlist.name)}
        confirmLabel={t("删除歌单")}
        danger
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          setDeleting(false);
          deletePlaylist(playlist.id);
        }}
      />
    </section>
  );
}

function NameDialog({
  title,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  initial: string;
  onClose: () => void;
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState(initial);
  const modalRef = useModalBehavior(true, onClose);
  return (
    <div className="modal-backdrop" role="presentation">
      <form
        className="app-dialog compact-dialog"
        ref={(node) => {
          modalRef.current = node;
        }}
        role="dialog"
        aria-label={title}
        aria-modal="true"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) onSave(name.trim());
        }}
      >
        <header>
          <h2>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label={t("关闭")}>
            <X size={17} />
          </button>
        </header>
        <label>
          {t("歌单名称")}
          <input autoFocus value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <footer>
          <button className="secondary-button" type="button" onClick={onClose}>
            {t("取消")}
          </button>
          <button className="primary-button" type="submit" disabled={!name.trim()}>
            {t("保存")}
          </button>
        </footer>
      </form>
    </div>
  );
}

function SettingsPage() {
  const [recommendationsEnabled, setRecommendationsEnabled] = useState(onlineEnabled);
  const lyricFontSize = useNanoStore((state) => state.lyricFontSize);
  const setLyricFontSize = useNanoStore((state) => state.setLyricFontSize);
  const language = useNanoStore((state) => state.language);
  const setLanguage = useNanoStore((state) => state.setLanguage);
  const {
    onlineLyrics,
    setOnlineLyrics,
    theme,
    setTheme,
    outputDevice,
    setOutputDevice,
    roots,
    currentTrackId,
    progressMs,
    volume,
    muted,
    playing,
    replaceLibrary,
    setNotice,
  } = useNanoStore(
    useShallow((state) => ({
      onlineLyrics: state.onlineLyrics,
      setOnlineLyrics: state.setOnlineLyrics,
      theme: state.theme,
      setTheme: state.setTheme,
      outputDevice: state.outputDevice,
      setOutputDevice: state.setOutputDevice,
      roots: state.roots,
      currentTrackId: state.currentTrackId,
      progressMs: state.progressMs,
      volume: state.volume,
      muted: state.muted,
      playing: state.playing,
      replaceLibrary: state.replaceLibrary,
      setNotice: state.setNotice,
    })),
  );
  const [storage, setStorage] = useState<{ path: string; sizeBytes: number }>();
  const [outputs, setOutputs] = useState<{ name: string; isDefault: boolean }[]>([]);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  useEffect(() => {
    if (isTauri())
      getStorageInfo()
        .then(setStorage)
        .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (isTauri() && !isMobile())
      getAudioOutputs()
        .then(setOutputs)
        .catch(() => undefined);
  }, []);
  const backup = async () => {
    if (!isTauri()) return setNotice(t("数据库备份仅在桌面版可用。"));
    try {
      const result = await createDatabaseBackup();
      setNotice(t("备份已保存：{0}", result.path));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const restore = async () => {
    if (!isTauri()) return setNotice(t("数据库恢复仅在桌面版可用。"));
    try {
      const result = await restoreLatestBackup();
      replaceLibrary(result.roots, result.tracks, result.issues);
      setNotice(t("数据库已从最新备份恢复。"));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const clearCache = async () => {
    if (!isTauri()) return setNotice(t("缓存管理仅在桌面版可用。"));
    try {
      const count = await clearOnlineLyricsCache();
      const result = await getLibrarySnapshot();
      replaceLibrary(result.roots, result.tracks, result.issues);
      setNotice(t("已清除 {0} 条网络歌词缓存，手动与本地歌词未受影响。", count));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const clearCovers = async () => {
    if (!isTauri()) return setNotice(t("缓存管理仅在桌面版可用。"));
    try {
      const count = await clearArtworkCache();
      const result = await getLibrarySnapshot();
      replaceLibrary(result.roots, result.tracks, result.issues);
      setNotice(t("已清除 {0} 张内嵌封面缓存；下次重新扫描会再次提取。", count));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const reconnectAudio = async () => {
    if (!isTauri()) return setNotice(t("音频输出重连仅在桌面版可用。"));
    try {
      await refreshAudioOutput(
        currentTrackId,
        progressMs,
        muted ? 0 : volume,
        playing,
        outputDevice,
      );
      setNotice(t("已连接{0}音频输出。", outputDevice || t("系统默认")));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  const chooseOutput = async (name: string) => {
    const output = name || undefined;
    setOutputDevice(output);
    if (!isTauri()) return;
    try {
      await refreshAudioOutput(currentTrackId, progressMs, muted ? 0 : volume, playing, output);
      setNotice(t("已切换到{0}。", output || t("系统默认")));
    } catch (error) {
      setOutputDevice(outputDevice);
      setNotice(t(String(error)));
    }
  };
  const diagnostics = async () => {
    if (!isTauri()) return setNotice(t("诊断导出仅在桌面版可用。"));
    try {
      const result = await exportDiagnostics();
      setNotice(t("脱敏诊断已导出：{0}", result.path));
    } catch (error) {
      setNotice(t(String(error)));
    }
  };
  return (
    <section>
      <PageHeader eyebrow={t("本地优先")} title={t("设置")} />
      <div className="settings-list">
        <section className="settings-group" aria-labelledby="settings-group-0">
          <h2 id="settings-group-0">{t("外观与操作")}</h2>
          <article>
            <span className="settings-icon">
              <Settings2 />
            </span>
            <div>
              <strong>{t("界面语言")}</strong>
              <p>{t("选择中文或英文，立即应用并自动保存。")}</p>
            </div>
            <select
              aria-label={t("界面语言")}
              value={language}
              onChange={(event) => setLanguage(event.target.value as "zh-CN" | "en")}
            >
              <option value="zh-CN">简体中文</option>
              <option value="en">English</option>
            </select>
          </article>
          <article className="appearance-setting">
            <span className="settings-icon">
              <SunMoon />
            </span>
            <div>
              <strong>{t("外观")}</strong>
              <p>{t("可跟随系统，或固定使用浅色/深色主题。")}</p>
            </div>
            <div className="segmented" aria-label={t("外观主题")}>
              {(
                [
                  ["system", t(isMobile() ? "系统" : "跟随系统")],
                  ["light", t("浅色")],
                  ["dark", t("深色")],
                ] as const
              ).map(([value, label]) => (
                <button
                  className={theme === value ? "active" : ""}
                  aria-pressed={theme === value}
                  onClick={() => setTheme(value)}
                  key={value}
                >
                  {label}
                </button>
              ))}
            </div>
          </article>
          <article hidden={isMobile()}>
            <span className="settings-icon">
              <Keyboard />
            </span>
            <div>
              <strong>{t("快捷键")}</strong>
              <p>
                {t("⌘K 搜索 · Space 播放/暂停 · ⌘L 歌词")
                  .replace("⌘K", shortcut("K"))
                  .replace("⌘L", shortcut("L"))}
              </p>
            </div>
            <span className="setting-status">{t("已启用")}</span>
          </article>
        </section>
        <section className="settings-group" aria-labelledby="settings-group-1">
          <h2 id="settings-group-1">{t("播放")}</h2>
          <article>
            <span className="settings-icon">
              <Disc3 />
            </span>
            <div>
              <strong>{t("播放计数")}</strong>
              <p>{t("完整自然播放结束后计为一次；跳过或拖动进度不计次。")}</p>
            </div>
          </article>
          <article>
            <span className="settings-icon">
              <Disc3 />
            </span>
            <div>
              <strong>{t("播放恢复")}</strong>
              <p>{t("队列、位置、评分和歌单同步到 SQLite；重启后恢复但不自动发声。")}</p>
            </div>
            <span className="setting-status">{t("默认")}</span>
          </article>
          <article>
            <span className="settings-icon">
              <AudioLines />
            </span>
            <div>
              <strong>{t("音频输出")}</strong>
              <p>{t("切换设备时保留当前曲目、进度、音量和暂停状态。")}</p>
            </div>
            {isMobile() ? (
              <button
                className="secondary-button"
                onClick={() =>
                  void mobileCommand("audioSettings").catch((error) => setNotice(String(error)))
                }
              >
                {t("系统音频设置")}
              </button>
            ) : (
              <div className="output-picker">
                <select
                  aria-label={t("音频输出设备")}
                  value={outputDevice ?? ""}
                  onChange={(event) => chooseOutput(event.target.value)}
                >
                  <option value="">{t("系统默认")}</option>
                  {outputs.map((output) => (
                    <option value={output.name} key={output.name}>
                      {output.name}
                      {output.isDefault ? t("（默认）") : ""}
                    </option>
                  ))}
                </select>
                <button className="secondary-button" onClick={reconnectAudio} type="button">
                  {t("重新连接")}
                </button>
              </div>
            )}
          </article>
        </section>
        <section className="settings-group" aria-labelledby="settings-recommendations">
          <h2 id="settings-recommendations">{t("为你推荐")}</h2>
          <article>
            <span className="settings-icon">
              <Headphones />
            </span>
            <div>
              <strong>{t("开启推荐")}</strong>
              <p>
                {t(
                  "将部分歌名和艺术家发送给 Cloudflare AI，从本地资料库推荐较少播放的歌曲。不发送音频或路径；后台生成，下次启动更新。关闭后仍可使用本地推荐。",
                )}
              </p>
            </div>
            <button
              type="button"
              className={`switch ${recommendationsEnabled ? "on" : ""}`}
              role="switch"
              aria-label={t("开启推荐")}
              aria-checked={recommendationsEnabled}
              onClick={() => {
                toggleOnline();
                setRecommendationsEnabled(onlineEnabled());
              }}
            >
              <span />
            </button>
          </article>
        </section>
        <section className="settings-group" aria-labelledby="settings-group-2">
          <h2 id="settings-group-2">{t("歌词")}</h2>

          <article className="online-lyrics-setting">
            <span className="settings-icon">
              <Settings2 />
            </span>
            <div>
              <strong>{t("在线歌词")}</strong>
              <p>
                {t(
                  "开启后，匹配时会向 LRCLIB 发送标题、艺术家、专辑与时长。结果仅缓存到应用数据库。",
                )}
              </p>
            </div>
            <button
              className={`switch ${onlineLyrics ? "on" : ""}`}
              role="switch"
              aria-label={t("在线歌词")}
              aria-checked={onlineLyrics}
              onClick={() => setOnlineLyrics(!onlineLyrics)}
            >
              <span />
            </button>
          </article>
          <article className="lyric-font-setting">
            <span className="settings-icon">
              <Mic2 />
            </span>
            <div>
              <strong>{t("歌词字号")}</strong>
              <p>{t("调整歌词阅读字号，自动保存。")}</p>
            </div>
            <label className="lyric-size-picker">
              <input
                type="range"
                min="16"
                max="40"
                step="1"
                aria-label={t("歌词字号")}
                value={lyricFontSize}
                onChange={(event) => setLyricFontSize(Number(event.target.value))}
              />
              <span className="lyric-size-value">{lyricFontSize} px</span>
            </label>
          </article>
        </section>
        <section className="settings-group" aria-labelledby="settings-group-3">
          <h2 id="settings-group-3">{t("资料与存储")}</h2>
          <article>
            <span className="settings-icon">
              <ShieldCheck />
            </span>
            <div>
              <strong>{t("源文件只读")}</strong>
              <p>
                {t("nanoPlayer 没有修改标签、移动或删除音乐的命令。")}{" "}
                {t("已授权目录：{0}", roots.length)}
              </p>
            </div>
            <span className="setting-status">{t("已启用")}</span>
          </article>
          <article>
            <span className="settings-icon">
              <Archive />
            </span>
            <div>
              <strong>{t("数据库备份")}</strong>
              <p>
                {storage
                  ? `${formatBytes(storage.sizeBytes)} · ${storage.path}`
                  : t("创建一份一致性 SQLite 备份，仅保存到应用数据目录。")}
              </p>
            </div>
            <button className="secondary-button" onClick={backup} type="button">
              {t("立即备份")}
            </button>
          </article>
          <article>
            <span className="settings-icon">
              <RotateCcw />
            </span>
            <div>
              <strong>{t("从最新备份恢复")}</strong>
              <p>{t("恢复前验证 SQLite 完整性；此操作不会访问或修改音乐目录。")}</p>
            </div>
            <button
              className="secondary-button"
              onClick={() => setRestoreConfirm(true)}
              type="button"
            >
              {t("恢复")}
            </button>
          </article>
          <article>
            <span className="settings-icon">
              <Eraser />
            </span>
            <div>
              <strong>{t("清除网络歌词缓存")}</strong>
              <p>{t("仅清除 LRCLIB 结果，不会删除手动歌词、同目录 LRC 或任何音乐文件。")}</p>
            </div>
            <button className="secondary-button" onClick={clearCache} type="button">
              {t("清除缓存")}
            </button>
          </article>
          <article>
            <span className="settings-icon">
              <Eraser />
            </span>
            <div>
              <strong>{t("清除封面缓存")}</strong>
              <p>{t("仅删除应用数据库中的封面副本，不会修改音乐文件。")}</p>
            </div>
            <button className="secondary-button" onClick={clearCovers} type="button">
              {t("清除封面")}
            </button>
          </article>
          <article>
            <span className="settings-icon">
              <FileJson />
            </span>
            <div>
              <strong>{t("导出脱敏诊断")}</strong>
              <p>
                {t(
                  "仅包含版本、平台、计数、问题分类和 SQLite 完整性；不包含路径、文件名、曲名或歌词。",
                )}
              </p>
            </div>
            <button className="secondary-button" onClick={diagnostics} type="button">
              {t("导出诊断")}
            </button>
          </article>
        </section>
        <section className="settings-group" aria-label={t("应用更新")}>
          <h2>{t("应用更新")}</h2>
          <UpdateSettings />
        </section>
      </div>
      <ConfirmDialog
        open={restoreConfirm}
        title={t("从最新备份恢复")}
        message={t("将用最新备份覆盖当前应用数据。音乐源文件不会受影响。")}
        confirmLabel={t("确认恢复")}
        onClose={() => setRestoreConfirm(false)}
        onConfirm={async () => {
          setRestoreConfirm(false);
          await restore();
        }}
      />
    </section>
  );
}
