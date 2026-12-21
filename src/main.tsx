import { LanguageContext, translate, useI18n } from "./i18n";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Flag,
  Globe2,
  Home,
  Landmark,
  LogIn,
  LogOut,
  Map,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
  Music2,
  MessageCircle,
  Store,
  Scale,
  Newspaper,
  Settings,
  Vote,
  ChartNoAxesCombined,
  FileText,
} from "lucide-react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  onSnapshot,
  deleteDoc,
  type DocumentSnapshot,
} from "firebase/firestore";
import { auth, authReady, configured, db, emulator } from "./firebase";
import { modules, roles, roleNames, type Module, type Role } from "./catalog";
import {
  database,
  registerInvite,
  createInvite,
  auditedWrite,
  records,
  saveRecord,
  vote,
  defaultRecord,
  collection,
  doc,
  query,
  limit,
  orderBy,
  where,
  serverTimestamp,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  getDocs,
  type Profile,
  type RecordData,
} from "./data";
import { anthem, constitution } from "./branding";
import "./style.css";
const icons: Record<string, React.ElementType> = {
  home: Home,
  news: Newspaper,
  laws: BookOpen,
  factions: Flag,
  users: Users,
  passports: ShieldCheck,
  meetings: Vote,
  proposals: FileText,
  territories: Map,
  diplomaticEvents: Globe2,
  chat: MessageCircle,
  calendarEvents: CalendarDays,
  shops: Store,
  listings: Store,
  tradeRequests: Store,
  courtCases: Scale,
  statistics: ChartNoAxesCombined,
  ministries: Landmark,
  wiki: BookOpen,
  admin: Settings,
};
const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Не удалось выполнить действие";
const initialPage = () => location.hash.replace(/^#\/?/, "") || "home";
function Banner({ small = false }: { small?: boolean }) {
  const tr = useI18n();
  return (
    <div
      className={small ? "flag small" : "flag"}
      role="img"
      aria-label={tr("Сине-фиолетовый флаг с золотой каймой")}
    >
      <div />
    </div>
  );
}
function App() {
  const [page, setPage] = useState(initialPage),
    [en, setEn] = useState(localStorage.getItem("language") === "en"),
    [light, setLight] = useState(localStorage.getItem("theme") === "light"),
    [drawer, setDrawer] = useState(false),
    [login, setLogin] = useState(false),
    [user, setUser] = useState<User | null>(null),
    [profile, setProfile] = useState<Profile | null>(null),
    [notification, setNotification] = useState(""),
    [update, setUpdate] = useState(false);
  const t = (ru: string, english: string) => (en ? english : ru);
  const tr = (value: string) => translate(value, en);
  useEffect(() => {
    const change = () => {
      setPage(initialPage());
      setDrawer(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
    localStorage.setItem("theme", light ? "light" : "dark");
  }, [light]);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "ru";
    localStorage.setItem("language", en ? "en" : "ru");
  }, [en]);
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setProfile(null);
    });
  }, []);
  useEffect(() => {
    if (!user || !db) return;
    return onSnapshot(
      doc(db, "users", user.uid),
      (s) => setProfile(s.exists() ? (s.data() as Profile) : null),
      (e) => setNotification(errorText(e)),
    );
  }, [user]);
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      if (reg.waiting) setUpdate(true);
      reg.addEventListener("updatefound", () =>
        reg.installing?.addEventListener("statechange", () => {
          if (reg.waiting && navigator.serviceWorker.controller)
            setUpdate(true);
        }),
      );
    });
  }, []);
  const navigate = (id: string) => {
    location.hash = "/" + id;
    setDrawer(false);
  };
  const current = modules.find((m) => m.id === page);
  const admin = profile?.role === "president";
  return (
    <LanguageContext.Provider value={en}>
      <div className="shell">
        <aside className={drawer ? "sidebar open" : "sidebar"}>
          <a href="#/home" className="brand">
            <Banner small />
            <div>
              <strong>БОГДАНОЛАНДИЯ</strong>
              <small>BOGDANOLANDIA · MC</small>
            </div>
          </a>
          <div className="nav-caption">{t("ГОСУДАРСТВО", "GOVERNMENT")}</div>
          <nav>
            {[{ id: "home", ru: "Главная", en: "Home" }, ...modules]
              .filter((m) => m.id !== "admin" || admin)
              .map((m) => {
                const Icon = icons[m.id] || FileText;
                return (
                  <a
                    key={m.id}
                    href={"#/" + m.id}
                    className={page === m.id ? "active" : ""}
                  >
                    <Icon size={18} />
                    <span>{en ? m.en : m.ru}</span>
                    {page === m.id && <i />}
                  </a>
                );
              })}
          </nav>
          <div className="sidebar-bottom">
            <span className="status-dot" /> Minecraft Bedrock{" "}
            <small>Gent Inc. © 2026</small>
          </div>
        </aside>
        <main>
          <header>
            <button
              className="icon mobile"
              aria-label={tr("Меню")}
              onClick={() => setDrawer(!drawer)}
            >
              {drawer ? <X /> : <Menu />}
            </button>
            <div className="crumb">
              <span>{t("Портал", "Portal")}</span>
              <ChevronRight size={14} />
              <b>
                {current
                  ? en
                    ? current.en
                    : current.ru
                  : t("Главная", "Home")}
              </b>
            </div>
            <div className="top-actions">
              <button
                className="icon"
                title="Language"
                onClick={() => setEn(!en)}
              >
                <Globe2 size={18} />
                <span>{en ? "EN" : "RU"}</span>
              </button>
              <button
                className="icon"
                aria-label={tr("Тема")}
                onClick={() => setLight(!light)}
              >
                {light ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              {user ? (
                <button
                  className="primary compact"
                  onClick={() => signOut(auth!)}
                >
                  <LogOut size={16} />
                  {profile?.username || t("Выйти", "Sign out")}
                </button>
              ) : (
                <button
                  className="primary compact"
                  onClick={() => setLogin(true)}
                >
                  <LogIn size={17} />
                  {t("Войти", "Sign in")}
                </button>
              )}
            </div>
          </header>
          <div className="content">
            {emulator && (
              <div className="notice">
                {tr("Локальная тестовая среда Firebase")}
              </div>
            )}
            {!configured && (
              <div className="notice">
                <span className="status-dot amber" />
                {t(
                  "Публичный портал · база данных ещё не подключена",
                  "Public portal · database not connected yet",
                )}
              </div>
            )}
            {update && (
              <div className="notice">
                {tr("Доступно обновление.")}{" "}
                <button
                  onClick={() =>
                    navigator.serviceWorker.getRegistration().then((r) => {
                      r?.waiting?.postMessage("SKIP_WAITING");
                      navigator.serviceWorker.addEventListener(
                        "controllerchange",
                        () => location.reload(),
                        { once: true },
                      );
                    })
                  }
                >
                  {tr("Обновить")}
                </button>
              </div>
            )}
            {notification && (
              <div className="notice">
                {notification}
                <button onClick={() => setNotification("")}>×</button>
              </div>
            )}
            {user && !profile && (
              <div className="notice">
                {tr("Для доступа к сообществу активируйте приглашение.")}{" "}
                <button onClick={() => setLogin(true)}>
                  {tr("Активировать")}
                </button>
              </div>
            )}
            {page === "home" ? (
              <HomePage en={en} navigate={navigate} />
            ) : current ? (
              <>
                <div className="section-head">
                  <div className="eyebrow">
                    {t("ЦИФРОВАЯ БОГДАНОЛАНДИЯ", "DIGITAL BOGDANOLANDIA")}
                  </div>
                  <h1>{en ? current.en : current.ru}</h1>
                  <p>{tr(current.description)}</p>
                </div>
                {current.access !== "public" && !profile ? (
                  <Empty
                    title={tr("Требуется приглашение")}
                    body={tr(
                      "Войдите в аккаунт и активируйте приглашение для доступа.",
                    )}
                    action={() => setLogin(true)}
                  />
                ) : current.id === "admin" ? (
                  admin ? (
                    <Administration />
                  ) : (
                    <Empty
                      title={tr("Доступ запрещён")}
                      body={tr("Раздел доступен президенту.")}
                    />
                  )
                ) : current.id === "chat" ? (
                  <Chat uid={user!.uid} profile={profile!} />
                ) : current.id === "tradeRequests" ? (
                  <TradePage uid={user!.uid} />
                ) : current.id === "users" ? (
                  <Players profile={profile} uid={user?.uid} />
                ) : (
                  <ModulePage
                    key={current.id}
                    module={current}
                    uid={user?.uid}
                    profile={profile}
                  />
                )}
              </>
            ) : page === "anthem" ? (
              <Anthem />
            ) : (
              <Empty
                title={tr("Страница не найдена")}
                body={tr("Вернитесь на главную.")}
                action={() => navigate("home")}
              />
            )}
            <footer>
              <span>© 2026 Bogdanolandia · Gent Inc.</span>
              <span>
                {t(
                  "Вымышленное государство в Minecraft",
                  "Fictional Minecraft nation",
                )}
              </span>
            </footer>
          </div>
        </main>
        {login && <Login user={user} onClose={() => setLogin(false)} />}
      </div>
    </LanguageContext.Provider>
  );
}
function HomePage({
  en,
  navigate,
}: {
  en: boolean;
  navigate: (id: string) => void;
}) {
  const tr = useI18n();
  const [news, setNews] = useState<RecordData[]>([]);
  useEffect(() => {
    if (db)
      records("news")
        .then((r) => setNews(r.rows.slice(0, 3)))
        .catch(() => {});
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" />{" "}
            {en
              ? "OFFICIAL GOVERNMENT PORTAL"
              : "ОФИЦИАЛЬНЫЙ ПОРТАЛ ГОСУДАРСТВА"}
          </div>
          <h1>
            {en ? "Bogdanolandia" : "Богданоландия"}
            <span>
              {en
                ? "One land. One community."
                : "Единая земля. Единое сообщество."}
            </span>
          </h1>
          <p>
            {en
              ? "A fictional nation in a private Minecraft Bedrock survival world. Explore our history, citizens and digital government."
              : "Вымышленное государство в приватном мире Minecraft Bedrock. История, граждане и цифровое правительство в одном месте."}
          </p>
          <div className="hero-actions">
            <button className="primary" onClick={() => navigate("laws")}>
              {en ? "Constitution" : "Конституция"} <ArrowRight size={17} />
            </button>
            <button className="secondary" onClick={() => navigate("anthem")}>
              <Music2 size={17} />
              {en ? "National anthem" : "Государственный гимн"}
            </button>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit o1" />
          <div className="orbit o2" />
          <div className="flag-pole">
            <Banner />
          </div>
          <div className="flag-caption">21 · 12 · 2026</div>
        </div>
      </section>
      <div className="stat-grid">
        {[
          [CalendarDays, en ? "Founded" : "Основано", "21.12.2026"],
          [Landmark, en ? "President" : "Президент", "Богдан"],
          [
            Users,
            en ? "Initial community" : "Участников при основании",
            "≈ 8–9",
          ],
          [Globe2, en ? "Game world" : "Игровой мир", "Bedrock"],
        ].map(([I, l, v]) => {
          const Icon = I as React.ElementType;
          return (
            <div className="stat" key={String(l)}>
              <Icon size={22} />
              <div>
                <small>{String(l)}</small>
                <strong>{String(v)}</strong>
              </div>
            </div>
          );
        })}
      </div>
      <div className="section-row">
        <div>
          <div className="eyebrow">
            {en ? "SERVICES" : "ГОСУДАРСТВЕННЫЕ СЕРВИСЫ"}
          </div>
          <h2>{en ? "Explore the portal" : "Возможности портала"}</h2>
        </div>
      </div>
      <div className="service-grid">
        {[
          "factions",
          "territories",
          "meetings",
          "passports",
          "listings",
          "courtCases",
        ].map((id) => {
          const m = modules.find((x) => x.id === id)!;
          const Icon = icons[id];
          return (
            <button
              key={id}
              className="service-card"
              onClick={() => navigate(id)}
            >
              <div className="tile-icon">
                <Icon size={24} />
              </div>
              <h3>{en ? m.en : m.ru}</h3>
              <p>{tr(m.description)}</p>
              <ArrowRight className="card-arrow" size={18} />
            </button>
          );
        })}
      </div>
      <div className="section-row">
        <h2>{en ? "Latest news" : "Последние новости"}</h2>
        <button className="text-button" onClick={() => navigate("news")}>
          {en ? "All news" : "Все новости"} <ArrowRight size={16} />
        </button>
      </div>
      {news.length ? (
        news.map((n) => (
          <article className="record" key={n.id}>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
          </article>
        ))
      ) : (
        <div className="glass empty">
          <Newspaper size={28} />
          <h3>{en ? "No announcements yet" : "Пока нет публикаций"}</h3>
          <p>
            {en
              ? "Official news will appear here."
              : "Здесь появятся официальные новости после подключения и публикации."}
          </p>
        </div>
      )}
    </>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: () => void;
}) {
  const tr = useI18n();
  return (
    <div className="glass empty">
      <ShieldCheck size={30} />
      <h3>{title}</h3>
      <p>{body}</p>
      {action && (
        <button className="primary" onClick={action}>
          {tr("Продолжить")}
        </button>
      )}
    </div>
  );
}
function Anthem() {
  const tr = useI18n();
  return (
    <>
      <div className="section-head">
        <div className="eyebrow">{tr("НАЦИОНАЛЬНЫЕ СИМВОЛЫ")}</div>
        <h1>Единая земля</h1>
        <p>{tr("Государственный гимн Богданоландии")}</p>
      </div>
      <section className="glass anthem">
        <Banner />
        <div>
          <h2>Единая земля</h2>
          <p>
            {tr(
              "Симфонический оркестр, медные духовые, струнные, литавры и смешанный хор.",
            )}
          </p>
          {anthem.audio ? (
            <audio
              controls
              preload="none"
              src={anthem.audio}
              aria-label={tr("Гимн Богданоландии")}
            />
          ) : (
            <p>{tr("Утверждённая запись Suno ожидается.")}</p>
          )}
          <h3>{tr("Текст гимна")}</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>
            {anthem.lyrics ||
              tr("Будет опубликован вместе с утверждённой записью.")}
          </p>
        </div>
      </section>
      <section className="glass">
        <h2>{tr("Государственное знамя")}</h2>
        <p>
          {tr(
            "Синее знамя, фиолетовая правая половина (Per Pale Inverted), жёлтая кайма (Bordure). Выберите последовательно эти узоры на ткацком станке. Обычная кайма и зубчатая кайма — разные ванильные узоры.",
          )}
        </p>
        <a
          href="https://minecraft.wiki/w/Banner/Banner_pattern_crafting_recipes"
          target="_blank"
          rel="noreferrer"
        >
          {tr("Таблица узоров Minecraft Wiki ↗")}
        </a>
      </section>
    </>
  );
}
function Login({ user, onClose }: { user: User | null; onClose: () => void }) {
  const tr = useI18n();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [register, setRegister] = useState(false),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      if (!auth) throw Error("Firebase ещё не подключён");
      await authReady;
      const u =
        user ||
        (register
          ? (await createUserWithEmailAndPassword(auth, email, password)).user
          : (await signInWithEmailAndPassword(auth, email, password)).user);
      if (user || register) await registerInvite(u.uid, name, code.trim());
      onClose();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="modal glass" onClick={(e) => e.stopPropagation()}>
        <button
          className="icon close"
          onClick={onClose}
          aria-label={tr("Закрыть")}
        >
          <X />
        </button>
        <Banner small />
        <h2>
          {user
            ? tr("Активировать приглашение")
            : register
              ? tr("Создать аккаунт")
              : tr("Вход в портал")}
        </h2>
        <p>{tr("Для участия требуется приглашение администрации.")}</p>
        <form onSubmit={submit}>
          {!user && (
            <>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                {tr("Пароль")}
                <input
                  type="password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            </>
          )}
          {(user || register) && (
            <>
              <label>
                {tr("Игровой ник")}
                <input
                  required
                  maxLength={32}
                  pattern="[A-Za-z0-9 _-]{1,32}"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                {tr("Код приглашения")}
                <input
                  required
                  maxLength={64}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            </>
          )}
          {err && <p className="error">{err}</p>}
          <button className="primary" disabled={busy || !configured}>
            {busy ? tr("Подождите…") : tr("Продолжить")}
          </button>
        </form>
        {!user && (
          <>
            <button
              className="text-button"
              onClick={() => setRegister(!register)}
            >
              {register
                ? tr("Уже есть аккаунт")
                : tr("Регистрация по приглашению")}
            </button>
          </>
        )}
        <small>
          {tr(
            "Никнейм и Gent ID требуют доверенного сервера аутентификации. Email хранится в Firebase Auth.",
          )}
        </small>
      </section>
    </div>
  );
}
function ModulePage({
  module: m,
  uid,
  profile,
}: {
  module: Module;
  uid?: string;
  profile: Profile | null;
}) {
  const tr = useI18n();
  const [background, setBackground] = useState(""),
    [zoom, setZoom] = useState(100),
    [rows, setRows] = useState<RecordData[]>([]),
    [cursor, setCursor] = useState<DocumentSnapshot>(),
    [more, setMore] = useState(false),
    [error, setError] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [form, setForm] = useState({ ...defaultRecord }),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  const admin = profile?.role === "president",
    moderator = admin || profile?.role === "moderator",
    canWrite =
      !!profile &&
      (m.writer === "admin"
        ? admin
        : m.id !== "proposals" || profile.role !== "independent");
  const getOwner = () =>
    m.access === "member" && !moderator ? uid : undefined;
  async function load(next = false) {
    if (!db) return;
    try {
      const result = await records(m.id, getOwner(), next ? cursor : undefined);
      setRows((old) => (next ? [...old, ...result.rows] : result.rows));
      setCursor(result.cursor);
      setMore(result.more);
      setError("");
    } catch (e) {
      setError(errorText(e));
    }
  }
  useEffect(() => {
    void load();
  }, [uid, profile?.role]);
  useEffect(() => {
    if (m.id === "territories" && db)
      return onSnapshot(doc(db, "mapSettings", "background"), (snap) =>
        setBackground(snap.data()?.image || ""),
      );
  }, [m.id]);
  function start(row?: RecordData) {
    setEditing(row?.id || null);
    setForm(
      row
        ? {
            title: row.title,
            body: row.body,
            category: row.category,
            x: row.x,
            z: row.z,
            amount: row.amount,
            unit: row.unit,
            date: row.date,
            color: row.color,
            owner: row.owner,
            auditId: row.auditId,
            resolution: row.resolution || "",
            parent: row.parent || "",
          }
        : { ...defaultRecord },
    );
    setShow(true);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (m.id === "courtCases" && editing) {
        await auditedWrite(
          ["courtCases", editing],
          {
            category: form.category,
            resolution: form.resolution,
            updatedAt: serverTimestamp(),
          },
          true,
        );
      } else {
        await saveRecord(
          m.id,
          form,
          uid!,
          m.writer === "admin",
          editing || undefined,
        );
      }
      setShow(false);
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  const field = (key: keyof typeof form, label: string, type = "text") => (
    <label>
      {tr(label)}
      <input
        type={type}
        required={key === "title"}
        value={form[key]}
        onChange={(e) =>
          setForm({
            ...form,
            [key]: type === "number" ? Number(e.target.value) : e.target.value,
          })
        }
      />
    </label>
  );
  return (
    <>
      <div className="toolbar">
        <span>
          {rows.length} {tr("записей на странице")}
        </span>
        {canWrite && (
          <button className="primary" onClick={() => start()}>
            {tr("+ Добавить запись")}
          </button>
        )}
      </div>
      {m.id === "laws" &&
        (constitution ? (
          <article className="glass">
            <div className="constitution">
              {constitution
                .trim()
                .split("\n\n")
                .map((paragraph, index) =>
                  index === 0 || paragraph.startsWith("Глава ") ? (
                    <h2 key={index}>{paragraph}</h2>
                  ) : (
                    <p key={index}>{paragraph}</p>
                  ),
                )}
            </div>
          </article>
        ) : (
          <div className="notice">
            {tr(
              "Утверждённые 46 статей ожидаются. Публикации содержат версии и изменения.",
            )}
          </div>
        ))}
      {m.id === "diplomaticEvents" && (
        <div className="notice">
          {tr(
            "Независимость допустима. Запрещены офлайн-рейды, полное уничтожение поселений и разграбление. Проверки раз в 30 игровых дней.",
          )}
        </div>
      )}
      {m.id === "territories" && (
        <>
          <div className="toolbar">
            <label>
              {tr("Масштаб (блоков на 1%)")}
              <input
                type="range"
                min="10"
                max="1000"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>
            {admin && (
              <label>
                {tr("Загрузить фон карты")}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      if (file.size > 10000000)
                        throw Error("Файл больше 10 МБ");
                      const bitmap = await createImageBitmap(file);
                      const canvas = document.createElement("canvas"),
                        ratio = Math.min(
                          1,
                          768 / Math.max(bitmap.width, bitmap.height),
                        );
                      canvas.width = Math.round(bitmap.width * ratio);
                      canvas.height = Math.round(bitmap.height * ratio);
                      canvas
                        .getContext("2d")!
                        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                      bitmap.close();
                      const image = canvas.toDataURL("image/jpeg", 0.6);
                      if (image.length > 300000)
                        throw Error("Изображение слишком большое после сжатия");
                      const exists = (
                        await getDoc(
                          doc(database(), "mapSettings", "background"),
                        )
                      ).exists();
                      await auditedWrite(
                        ["mapSettings", "background"],
                        { image, updatedAt: serverTimestamp() },
                        exists,
                      );
                    } catch (e) {
                      setError(errorText(e));
                    }
                  }}
                />
              </label>
            )}
          </div>
          <div
            className="map"
            aria-label={tr("Карта Minecraft X/Z")}
            style={
              background
                ? {
                    backgroundImage: "url(" + background + ")",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            <div className="map-axis">Z ↑</div>
            {rows
              .filter(
                (r) => Math.abs(r.x / zoom) <= 45 && Math.abs(r.z / zoom) <= 45,
              )
              .map((r) => (
                <div
                  key={r.id}
                  className="marker"
                  title={r.title + " X=" + r.x + " Z=" + r.z}
                  style={{
                    left: 50 + Math.max(-45, Math.min(45, r.x / zoom)) + "%",
                    top: 50 + Math.max(-45, Math.min(45, r.z / zoom)) + "%",
                    background: r.color,
                  }}
                >
                  <span>{r.title}</span>
                </div>
              ))}
            <small>
              {tr("Ручная карта · центр X: 0 Z: 0 ·")} {zoom}{" "}
              {tr("блоков / 1%")}
            </small>
          </div>
        </>
      )}
      {m.id === "passports" && (
        <div className="notice">
          {tr(
            "Документы Minecraft Roleplay. Не удостоверяют реальную личность.",
          )}
        </div>
      )}
      {m.id === "meetings" && (
        <div className="notice">
          {tr(
            "Первое заседание — через 7 дней после основания (28.12.2026). Время встречи назначает администрация.",
          )}
        </div>
      )}
      {error && (
        <div role="alert" className="notice error">
          {error}
        </div>
      )}
      {show && (
        <form className="glass record-form" onSubmit={submit}>
          <h3>{editing ? tr("Редактирование") : tr("Новая запись")}</h3>
          {m.id === "courtCases" && editing ? (
            <label>
              {tr("Решение")}
              <textarea
                required
                maxLength={6000}
                value={form.resolution}
                onChange={(e) =>
                  setForm({ ...form, resolution: e.target.value })
                }
              />
            </label>
          ) : (
            <>
              {field("title", "Название")}
              <label>
                {tr("Описание")}
                <textarea
                  maxLength={12000}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                />
              </label>
            </>
          )}
          <div className="form-grid">
            {m.category ? (
              <label>
                {tr("Категория")}
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  required
                >
                  <option value="">{tr("Выбрать")}</option>
                  {m.category
                    .filter(
                      (x) =>
                        m.id !== "courtCases" ||
                        (editing
                          ? ["Рассмотрение", "Решение", "Отклонено"]
                          : ["Подано", "Апелляция"]
                        ).includes(x),
                    )
                    .map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                </select>
              </label>
            ) : (
              field("category", "Категория / статус")
            )}
            {field("date", "Дата / срок")}
            {m.id === "courtCases" &&
              !editing &&
              form.category === "Апелляция" &&
              field("parent", "ID исходного дела")}
            {m.id === "territories" && (
              <>
                {field("x", "Координата X", "number")}
                {field("z", "Координата Z", "number")}
                {field("color", "Цвет", "color")}
              </>
            )}
            {["listings", "statistics", "tradeRequests"].includes(m.id) && (
              <>
                {field("amount", "Количество / цена", "number")}
                {field("unit", "Ресурс / единица")}
              </>
            )}
            {m.id === "passports" && field("owner", "UID гражданина")}
          </div>
          <div className="hero-actions">
            <button className="primary" disabled={busy}>
              {tr("Сохранить")}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => setShow(false)}
            >
              {tr("Отмена")}
            </button>
          </div>
        </form>
      )}
      {rows.length === 0 && !show && (
        <Empty
          title={
            configured ? tr("Записей пока нет") : tr("Подключение ожидается")
          }
          body={
            configured
              ? tr("Данные появятся после первой публикации.")
              : tr("Для просмотра и изменения записей требуется Firebase.")
          }
        />
      )}
      <div className="record-grid">
        {rows.map((r) => (
          <article className="record glass" key={r.id}>
            <div className="record-meta">
              <span>{tr(r.category || "Запись")}</span>
              <small>
                {r.date ||
                  (r.createdAt &&
                  typeof r.createdAt === "object" &&
                  "toDate" in r.createdAt
                    ? (r.createdAt as { toDate: () => Date })
                        .toDate()
                        .toLocaleDateString("ru-RU")
                    : "")}
              </small>
            </div>
            <h3>{r.title}</h3>
            <p>{r.body}</p>
            <small>
              {tr("Автор / владелец:")} {r.owner.slice(0, 8)}
            </small>
            {m.id === "courtCases" && (
              <>
                <small>
                  {tr("Дело:")} {r.id}
                </small>
                {r.resolution && (
                  <p>
                    {tr("Решение:")} {r.resolution}
                  </p>
                )}
              </>
            )}
            {m.id === "listings" && profile && uid !== r.owner && (
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    const note =
                      prompt("Комментарий к предложению обмена") ?? "";
                    await addDoc(collection(database(), "tradeRequests"), {
                      listing: r.id,
                      buyer: uid,
                      seller: r.owner,
                      title: r.title,
                      amount: r.amount,
                      unit: r.unit,
                      note,
                      status: "pending",
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp(),
                    });
                    location.hash = "/tradeRequests";
                  } catch (e) {
                    setError(errorText(e));
                  }
                }}
              >
                {tr("Запросить обмен")}
              </button>
            )}
            {m.id === "territories" && (
              <p>
                X: {r.x} · Z: {r.z}
              </p>
            )}
            {m.id === "factions" && (
              <small>
                {tr("Код фракции:")} {r.id}
              </small>
            )}
            {["listings", "statistics", "tradeRequests"].includes(m.id) && (
              <strong>
                {r.amount} {r.unit}
              </strong>
            )}
            {m.id === "passports" && (
              <>
                <strong>BL-{r.id}</strong>
                <p>{tr("Minecraft RP · вымышленный паспорт")}</p>
              </>
            )}
            {m.id === "meetings" && (
              <Meeting meeting={r} profile={profile} uid={uid} />
            )}
            {((admin && m.writer === "admin" && m.id !== "laws") ||
              (canWrite &&
                ["shops", "listings", "wiki"].includes(m.id) &&
                (m.id === "wiki" || r.owner === uid)) ||
              (moderator && m.id === "courtCases")) && (
              <button className="text-button" onClick={() => start(r)}>
                {tr("Редактировать")}
              </button>
            )}
          </article>
        ))}
      </div>
      {more && (
        <button className="secondary" onClick={() => load(true)}>
          {tr("Загрузить ещё")}
        </button>
      )}
    </>
  );
}
function Meeting({
  meeting,
  profile,
  uid,
}: {
  meeting: RecordData;
  profile: Profile | null;
  uid?: string;
}) {
  const tr = useI18n();
  const [result, setResult] = useState(""),
    [counts, setCounts] = useState({ yes: 0, no: 0, abstain: 0 });
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      query(collection(db, "meetings", meeting.id, "votes"), limit(50)),
      (s) => {
        const n = { yes: 0, no: 0, abstain: 0 };
        s.docs.forEach((d) => {
          const k = d.data().choice as keyof typeof n;
          if (k in n) n[k]++;
        });
        setCounts(n);
      },
    );
  }, [meeting.id]);
  return (
    <div className="votes">
      <p>
        {tr("За:")} {counts.yes} · Против: {counts.no} · Воздержались:{" "}
        {counts.abstain}
      </p>
      {profile?.role === "factionLeader" && meeting.category === "Открыто" && (
        <div className="hero-actions">
          {[
            ["yes", "За"],
            ["no", "Против"],
            ["abstain", "Воздержаться"],
          ].map(([c, label]) => (
            <button
              className="secondary"
              key={c}
              onClick={async () => {
                try {
                  await vote(meeting.id, profile.faction, uid!, c);
                  setResult("Голос учтён");
                } catch (e) {
                  setResult(errorText(e));
                }
              }}
            >
              {tr(label)}
            </button>
          ))}
        </div>
      )}
      {result && <p>{result}</p>}
    </div>
  );
}
function Players({ profile, uid }: { profile: Profile | null; uid?: string }) {
  const tr = useI18n();
  const [people, setPeople] = useState<{ id: string; data: Profile }[]>([]),
    [error, setError] = useState(""),
    [draft, setDraft] = useState<Record<string, Partial<Profile>>>({});
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      query(collection(db, "users"), limit(50)),
      (s) =>
        setPeople(s.docs.map((d) => ({ id: d.id, data: d.data() as Profile }))),
      (e) => setError(errorText(e)),
    );
  }, []);
  return (
    <>
      {error && <p className="error">{error}</p>}
      {!people.length && (
        <Empty
          title={tr("Нет профилей")}
          body={tr("Игроки появятся после активации приглашений.")}
        />
      )}
      <div className="record-grid">
        {people.map((p) => (
          <article className="glass record" key={p.id}>
            <div className="avatar">
              {p.data.username.slice(0, 2).toUpperCase()}
            </div>
            <h3>{p.data.username}</h3>
            <p>{tr(roleNames[p.data.role])}</p>
            <p>
              {p.data.position} {p.data.faction}
            </p>
            <p>{p.data.achievements}</p>
            {profile?.role === "president" && p.data.role !== "president" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await auditedWrite(
                      ["users", p.id],
                      draft[p.id] || {},
                      true,
                    );
                    setError("Сохранено");
                  } catch (e) {
                    setError(errorText(e));
                  }
                }}
              >
                <label>
                  {tr("Роль")}
                  <select
                    value={draft[p.id]?.role || p.data.role}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [p.id]: {
                          ...draft[p.id],
                          role: e.target.value as Role,
                        },
                      })
                    }
                  >
                    {roles
                      .filter((r) => r !== "president")
                      .map((r) => (
                        <option key={r} value={r}>
                          {tr(roleNames[r])}
                        </option>
                      ))}
                  </select>
                </label>
                {(["faction", "position", "achievements"] as const).map((k) => (
                  <label key={k}>
                    {k === "faction"
                      ? tr("ID фракции")
                      : k === "position"
                        ? tr("Должность")
                        : tr("Достижения")}
                    <input
                      value={draft[p.id]?.[k] ?? p.data[k]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          [p.id]: { ...draft[p.id], [k]: e.target.value },
                        })
                      }
                    />
                  </label>
                ))}
                <small>UID: {p.id}</small>
                <button className="primary">{tr("Сохранить")}</button>
              </form>
            )}
            {p.id === uid && (
              <button
                className="text-button"
                onClick={async () => {
                  const name = prompt("Новый ник", p.data.username);
                  if (name)
                    try {
                      await updateDoc(doc(database(), "users", p.id), {
                        username: name,
                      });
                    } catch (e) {
                      setError(errorText(e));
                    }
                }}
              >
                {tr("Изменить ник")}
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
function Administration() {
  const tr = useI18n();
  const [code, setCode] = useState(""),
    [role, setRole] = useState<"citizen" | "independent">("citizen"),
    [error, setError] = useState(""),
    [logs, setLogs] = useState<{ id: string; target: string; actor: string }[]>(
      [],
    );
  async function refresh() {
    try {
      const s = await getDocs(
        query(
          collection(database(), "auditLogs"),
          orderBy("at", "desc"),
          limit(25),
        ),
      );
      setLogs(
        s.docs.map((d) => ({
          id: d.id,
          target: d.data().target,
          actor: d.data().actor,
        })),
      );
    } catch (e) {
      setError(errorText(e));
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  return (
    <>
      <div className="glass">
        <h2>{tr("Приглашения")}</h2>
        <p>{tr("Создайте одноразовый код для нового игрока.")}</p>
        <label>
          {tr("Роль")}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
          >
            <option value="citizen">{tr("Гражданин")}</option>
            <option value="independent">{tr("Независимый игрок")}</option>
          </select>
        </label>
        <button
          className="primary"
          onClick={async () => {
            try {
              setCode(await createInvite(role));
              await refresh();
            } catch (e) {
              setError(errorText(e));
            }
          }}
        >
          {tr("Создать приглашение")}
        </button>
        {code && (
          <div className="notice">
            <code>{code}</code>
            <button onClick={() => navigator.clipboard.writeText(code)}>
              {tr("Копировать")}
            </button>
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </div>
      <div className="service-grid">
        {[
          "users",
          "news",
          "laws",
          "ministries",
          "factions",
          "territories",
          "meetings",
          "passports",
        ].map((id) => (
          <a className="glass admin-link" key={id} href={"#/" + id}>
            {tr(modules.find((m) => m.id === id)?.ru || id)}
            <ArrowRight size={18} />
          </a>
        ))}
      </div>
      <div className="glass">
        <h2>{tr("Журнал действий")}</h2>
        {logs.map((l) => (
          <p key={l.id}>
            {l.target} · {l.actor}
          </p>
        ))}
        <button className="secondary" onClick={refresh}>
          {tr("Обновить")}
        </button>
      </div>
    </>
  );
}
function Chat({ uid, profile }: { uid: string; profile: Profile }) {
  const tr = useI18n();
  const [channel, setChannel] = useState("global"),
    [messages, setMessages] = useState<
      { id: string; text: string; owner: string; hidden: boolean }[]
    >([]),
    [text, setText] = useState(""),
    [err, setErr] = useState(""),
    [blocked, setBlocked] = useState<string[]>([]);
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      query(
        collection(db, "chats", channel, "messages"),
        orderBy("at", "desc"),
        limit(50),
      ),
      (s) =>
        setMessages(
          s.docs
            .map(
              (d) => ({ id: d.id, ...d.data() }) as (typeof messages)[number],
            )
            .reverse(),
        ),
      (e) => setErr(errorText(e)),
    );
  }, [channel]);
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      query(collection(db, "users", uid, "blocks"), limit(50)),
      (s) => setBlocked(s.docs.map((d) => d.id)),
    );
  }, [uid]);
  const mod = ["president", "moderator"].includes(profile.role);
  return (
    <div className="glass chat">
      <div className="hero-actions">
        <button
          className={channel === "global" ? "primary" : "secondary"}
          onClick={() => setChannel("global")}
        >
          {tr("Общий чат")}
        </button>
        {profile.faction && (
          <button
            className={channel === profile.faction ? "primary" : "secondary"}
            onClick={() => setChannel(profile.faction)}
          >
            {tr("Моя фракция")}
          </button>
        )}
      </div>
      {mod && <Moderation />}
      <div className="chat-messages">
        {messages
          .filter((m) => !blocked.includes(m.owner) && !m.hidden)
          .map((m) => (
            <div
              className={"message " + (m.owner === uid ? "own" : "")}
              key={m.id}
            >
              <small>
                {m.owner === uid ? profile.username : m.owner.slice(0, 8)}
              </small>
              <p>{m.text}</p>
              <div className="message-actions">
                {m.owner !== uid && (
                  <>
                    <button
                      onClick={async () => {
                        try {
                          await setDoc(
                            doc(database(), "users", uid, "blocks", m.owner),
                            { at: serverTimestamp() },
                          );
                        } catch (e) {
                          setErr(errorText(e));
                        }
                      }}
                    >
                      {tr("Блок")}
                    </button>
                    <button
                      onClick={async () => {
                        const reason = prompt("Причина жалобы");
                        if (reason)
                          try {
                            await addDoc(collection(database(), "reports"), {
                              actor: uid,
                              channel,
                              message: m.id,
                              reason,
                              at: serverTimestamp(),
                            });
                            setErr("Жалоба отправлена");
                          } catch (e) {
                            setErr(errorText(e));
                          }
                      }}
                    >
                      {tr("Жалоба")}
                    </button>
                  </>
                )}
                {mod && (
                  <button
                    onClick={() =>
                      auditedWrite(
                        ["chats", channel, "messages", m.id],
                        { hidden: true, text: "[Скрыто модератором]" },
                        true,
                      ).catch((e) => setErr(errorText(e)))
                    }
                  >
                    {tr("Скрыть")}
                  </button>
                )}
              </div>
            </div>
          ))}
        {!messages.length && <p>{tr("Пока нет сообщений.")}</p>}
      </div>
      {err && <p className="error">{err}</p>}
      <form
        className="chat-input"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          try {
            await addDoc(collection(database(), "chats", channel, "messages"), {
              text: text.trim(),
              owner: uid,
              at: serverTimestamp(),
              hidden: false,
              auditId: "",
            });
            setText("");
          } catch (e) {
            setErr(errorText(e));
          }
        }}
      >
        <input
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={tr("Сообщение…")}
        />
        <button className="primary">{tr("Отправить")}</button>
      </form>
      {blocked.map((id) => (
        <button
          className="text-button"
          key={id}
          onClick={() => deleteDoc(doc(database(), "users", uid, "blocks", id))}
        >
          {tr("Разблокировать")} {id.slice(0, 8)}
        </button>
      ))}
    </div>
  );
}
type Trade = {
  id: string;
  buyer: string;
  seller: string;
  title: string;
  amount: number;
  unit: string;
  note: string;
  status: string;
};
function TradePage({ uid }: { uid: string }) {
  const tr = useI18n();
  const [trades, setTrades] = useState<Trade[]>([]),
    [error, setError] = useState("");
  const [buyer, setBuyer] = useState<Trade[]>([]),
    [seller, setSeller] = useState<Trade[]>([]);
  useEffect(() => {
    if (!db) return;
    const ref = collection(db, "tradeRequests");
    const unsub1 = onSnapshot(
      query(
        ref,
        where("buyer", "==", uid),
        orderBy("createdAt", "desc"),
        limit(25),
      ),
      (s) => setBuyer(s.docs.map((d) => ({ ...d.data(), id: d.id }) as Trade)),
      (e) => setError(errorText(e)),
    );
    const unsub2 = onSnapshot(
      query(
        ref,
        where("seller", "==", uid),
        orderBy("createdAt", "desc"),
        limit(25),
      ),
      (s) => setSeller(s.docs.map((d) => ({ ...d.data(), id: d.id }) as Trade)),
      (e) => setError(errorText(e)),
    );
    return () => {
      unsub1();
      unsub2();
    };
  }, [uid]);
  useEffect(() => setTrades([...buyer, ...seller]), [buyer, seller]);
  const names: Record<string, string> = {
    pending: "Ожидает ответа",
    accepted: "Принято",
    declined: "Отклонено",
    cancelled: "Отменено",
    completed: "Завершено",
  };
  async function change(id: string, status: string) {
    try {
      await updateDoc(doc(database(), "tradeRequests", id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      setError(errorText(e));
    }
  }
  return (
    <>
      {error && <p className="error">{error}</p>}
      <a className="secondary" href="#/listings">
        {tr("Перейти на рынок")}
      </a>
      {!trades.length && (
        <Empty
          title={tr("Нет сделок")}
          body={tr("Создайте запрос обмена из карточки товара.")}
        />
      )}
      <div className="record-grid">
        {trades.map((r) => (
          <article className="glass record" key={r.id}>
            <small>
              {r.buyer === uid ? tr("Покупка") : tr("Продажа")} ·{" "}
              {tr(names[r.status])}
            </small>
            <h3>{r.title}</h3>
            <strong>
              {r.amount} {r.unit}
            </strong>
            <p>{r.note}</p>
            <small>
              {tr("Сделка")} {r.id}
            </small>
            <div className="hero-actions">
              {r.status === "pending" &&
                (r.buyer === uid ? (
                  <button
                    className="secondary"
                    onClick={() => change(r.id, "cancelled")}
                  >
                    {tr("Отменить")}
                  </button>
                ) : (
                  <>
                    <button
                      className="primary"
                      onClick={() => change(r.id, "accepted")}
                    >
                      {tr("Принять")}
                    </button>
                    <button
                      className="secondary"
                      onClick={() => change(r.id, "declined")}
                    >
                      {tr("Отклонить")}
                    </button>
                  </>
                ))}
              {r.status === "accepted" && r.buyer === uid && (
                <button
                  className="primary"
                  onClick={() => change(r.id, "completed")}
                >
                  {tr("Подтвердить получение")}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
function Moderation() {
  const tr = useI18n();
  const [reports, setReports] = useState<
      { id: string; channel: string; message: string; reason: string }[]
    >([]),
    [error, setError] = useState("");
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      query(collection(db, "reports"), orderBy("at", "desc"), limit(25)),
      (s) =>
        setReports(
          s.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as (typeof reports)[number],
          ),
        ),
      (e) => setError(errorText(e)),
    );
  }, []);
  return (
    <details>
      <summary>
        {tr("Жалобы (")}
        {reports.length})
      </summary>
      {error && <p>{error}</p>}
      {reports.map((r) => (
        <div key={r.id} className="notice">
          <span>
            {r.channel}: {r.reason}
          </span>
          <button
            onClick={() =>
              auditedWrite(
                ["chats", r.channel, "messages", r.message],
                { text: "[Скрыто модератором]", hidden: true },
                true,
              ).catch((e) => setError(errorText(e)))
            }
          >
            {tr("Скрыть сообщение")}
          </button>
        </div>
      ))}
    </details>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
