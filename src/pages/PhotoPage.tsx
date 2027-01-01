import { useEffect, useState } from "react";
import { Award, Camera, Check, EyeOff, Image, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon } from "../components/common/Icons";
import { PHOTO_CHALLENGES, PHOTO_FRAMES, PHOTO_STICKERS } from "../game/data/worldFeatures";
import { loadAllPhotoBlobs } from "../services/photoDb";
import { removePhoto, saveCapturedPhoto } from "../services/storyPhotoServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function PhotoPage() {
  const close = useUIStore((s) => s.closeModal);
  const captureFn = useUIStore((s) => s.gardenCaptureFn);
  const setHideHud = useUIStore((s) => s.setHideHud);
  const hideHud = useUIStore((s) => s.hideHud);
  const photos = useFeatureStore((s) => s.photos);
  const completedChallenges = useGameStore((s) => s.progress.completedPhotoChallenges);

  const [tab, setTab] = useState<"studio" | "scrapbook" | "challenges">("studio");
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [frameId, setFrameId] = useState(PHOTO_FRAMES[0].id);
  const [stickers, setStickers] = useState<{ emoji: string; x: number; y: number }[]>([]);
  const [blobs, setBlobs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!photos.length) return;
    loadAllPhotoBlobs(photos.map((p) => p.id)).then(setBlobs);
  }, [photos]);

  const snap = () => {
    if (!captureFn) {
      useUIStore.getState().toast("Open your garden to capture a photo!", "warn");
      return;
    }
    const url = captureFn({ zoom, panX, panY });
    if (url) setPreview(url);
  };

  const frame = PHOTO_FRAMES.find((f) => f.id === frameId) ?? PHOTO_FRAMES[0];

  const handleSave = async () => {
    if (!preview) return;
    const saved = await saveCapturedPhoto(preview, caption, frameId, stickers);
    if (saved) {
      setBlobs((b) => ({ ...b, [saved.id]: preview }));
      setPreview(null);
      setCaption("");
      setStickers([]);
      setTab("scrapbook");
    }
  };

  return (
    <Modal title="Photo Studio & Scrapbook" icon={<Camera size={22} />} onClose={() => { setHideHud(false); close(); }} wide>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "studio", label: "Camera", icon: <Camera size={16} /> },
          { id: "scrapbook", label: `Scrapbook (${photos.length})`, icon: <Image size={16} /> },
          { id: "challenges", label: `Challenges (${completedChallenges.length}/${PHOTO_CHALLENGES.length})`, icon: <Award size={16} /> },
        ]}
      />

      {tab === "studio" && (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <section className="paper-soft flex flex-col items-center gap-3 p-4">
            {preview ? (
              <div
                className="relative w-full max-w-md rounded-xl p-3 pb-10 shadow-lg"
                style={{ background: frame.border, border: `3px solid ${frame.accent}` }}
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img src={preview} alt="Captured garden preview" className="block w-full" />
                  {stickers.map((st, idx) => (
                    <span
                      key={idx}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow"
                      style={{ left: `${st.x}%`, top: `${st.y}%` }}
                    >
                      {st.emoji}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-center font-hand text-xl font-bold" style={{ color: frame.accent }}>
                  {caption || "A sunny day in Petal Paradise"}
                </p>
              </div>
            ) : (
              <div className="flex w-full flex-col items-center justify-center rounded-3xl border-[3px] border-dashed border-forest bg-warm p-8 text-center">
                <Camera size={46} className="mb-2 text-forest opacity-60" />
                <p className="font-display text-xl font-extrabold text-forest">Ready to Capture Your Garden</p>
                <p className="mt-1 text-xs font-semibold opacity-80">Adjust zoom &amp; pan below, then press the shutter to paint a keepsake photo!</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button className="btn btn-sage btn-lg" onClick={snap}><Camera size={20} /> Take Snapshot</button>
                  <button className="btn btn-warm" onClick={() => setHideHud(!hideHud)}>
                    <EyeOff size={16} /> {hideHud ? "Show UI" : "Hide UI"}
                  </button>
                </div>
              </div>
            )}

            {/* Camera framing controls */}
            <div className="grid w-full max-w-md grid-cols-3 gap-2 text-xs font-extrabold">
              <label className="flex flex-col gap-1">
                <span className="flex items-center gap-1"><ZoomIn size={13} /> Zoom {zoom.toFixed(1)}×</span>
                <input type="range" min={1} max={2.2} step={0.1} value={zoom} onChange={(e) => setZoom(+e.target.value)} />
              </label>
              <label className="flex flex-col gap-1">
                <span>Pan X</span>
                <input type="range" min={-160} max={160} step={10} value={panX} onChange={(e) => setPanX(+e.target.value)} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="flex items-center gap-1"><ZoomOut size={13} /> Pan Y</span>
                <input type="range" min={-120} max={120} step={10} value={panY} onChange={(e) => setPanY(+e.target.value)} />
              </label>
            </div>
          </section>

          <section className="paper-soft flex flex-col gap-3 p-4">
            <h3 className="font-display text-lg font-extrabold text-forest">Decorate Keepsake</h3>
            <label className="text-xs font-extrabold text-forest">
              Caption
              <input
                type="text"
                maxLength={120}
                placeholder="Write a memory..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="mt-1"
              />
            </label>

            <div>
              <p className="mb-1 text-xs font-extrabold text-forest">Frame</p>
              <div className="flex flex-wrap gap-2">
                {PHOTO_FRAMES.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFrameId(f.id)}
                    className={`rounded-xl border-2 px-2.5 py-1 text-xs font-bold ${frameId === f.id ? "border-forest ring-2 ring-[#F2C14E]" : "border-forest/40"}`}
                    style={{ background: f.border }}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-extrabold text-forest">Stickers (tap to add)</p>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_STICKERS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setStickers((s) => [...s.slice(-11), { emoji, x: 18 + Math.random() * 64, y: 18 + Math.random() * 64 }])}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-forest/50 bg-warm text-xl hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
                {stickers.length > 0 && (
                  <button className="btn btn-sm btn-warm" onClick={() => setStickers([])}>Clear</button>
                )}
              </div>
            </div>

            {preview && (
              <div className="mt-auto flex gap-2">
                <button className="btn btn-sage flex-1" onClick={handleSave}>Save to Scrapbook</button>
                <button className="btn btn-warm" onClick={() => setPreview(null)}>Retake</button>
              </div>
            )}
            <p className="text-[0.68rem] font-semibold opacity-70">Full-size photographs are stored in IndexedDB so your save stays fast and tiny.</p>
          </section>
        </div>
      )}

      {tab === "scrapbook" && (
        photos.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => {
              const f = PHOTO_FRAMES.find((x) => x.id === p.frameId) ?? PHOTO_FRAMES[0];
              return (
                <article
                  key={p.id}
                  className="relative rounded-2xl p-3 pb-4 shadow-md"
                  style={{ background: f.border, border: `3px solid ${f.accent}` }}
                >
                  <div className="relative overflow-hidden rounded-lg bg-[#e9e2cf]">
                    {blobs[p.id] ? (
                      <img src={blobs[p.id]} alt={p.caption} className="block w-full" />
                    ) : (
                      <div className="grid h-36 place-items-center text-xs font-bold opacity-60">Loading memory...</div>
                    )}
                    {p.stickers.map((st, idx) => (
                      <span key={idx} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-2xl" style={{ left: `${st.x}%`, top: `${st.y}%` }}>
                        {st.emoji}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-center font-hand text-xl font-bold" style={{ color: f.accent }}>{p.caption}</p>
                  <div className="mt-1 flex items-center justify-between text-[0.65rem] font-bold opacity-70">
                    <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                    <button onClick={() => removePhoto(p.id)} className="text-[#a8423a] hover:underline flex items-center gap-0.5">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="paper-soft p-8 text-center font-bold opacity-75">
            Your scrapbook is waiting for its first memory — snap a picture from the Camera tab!
          </p>
        )
      )}

      {tab === "challenges" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {PHOTO_CHALLENGES.map((ch) => {
            const done = completedChallenges.includes(ch.id);
            return (
              <article key={ch.id} className="paper-soft flex items-start gap-3 p-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-forest ${done ? "bg-[#F2C14E]" : "bg-cream"}`}>
                  {done ? <Check size={20} /> : <Camera size={20} className="opacity-60" />}
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-forest">{ch.title}</h3>
                  <p className="text-xs font-semibold opacity-85">{ch.desc}</p>
                  <div className="mt-1.5 flex gap-2 text-xs">
                    <span className="chip !py-0.5"><CoinIcon size={13} /> {ch.rewardCoins}</span>
                    <span className="chip !py-0.5"><PetalIcon size={13} /> {ch.rewardPetals}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
