import { after, before, beforeEach, test } from "node:test";
import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  doc,
  collection,
  query,
  limit,
  where,
  serverTimestamp,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
  Timestamp,
} from "firebase/firestore";
let env;
const profile = (role, faction = "") => ({
  username: "Player",
  role,
  faction,
  position: "",
  achievements: "",
  invite: "",
  createdAt: Timestamp.fromMillis(1),
  auditId: "",
});
const invite = "12345678-1234-1234-1234-123456789012";
const rec = (owner = "pres", extra = {}) => ({
  title: "Entry",
  body: "Text",
  category: "Открыто",
  x: 0,
  z: 0,
  amount: 0,
  unit: "",
  date: "",
  color: "#112233",
  owner,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  auditId: "",
  resolution: "",
  parent: "",
  ...extra,
});
const get = (uid) => env.authenticatedContext(uid).firestore();
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-bogdanolandia",
    firestore: { rules: await readFile("firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [uid, r, f] of [
      ["pres", "president", ""],
      ["leader", "factionLeader", "alpha"],
      ["other", "factionLeader", "beta"],
      ["cit", "citizen", "alpha"],
      ["mod", "moderator", ""],
    ])
      await setDoc(doc(db, "users", uid), profile(r, f));
    await setDoc(doc(db, "factions", "alpha"), rec());
    await setDoc(doc(db, "factions", "beta"), rec());
    await setDoc(doc(db, "meetings", "m1"), rec());
    await setDoc(doc(db, "invitations", invite), {
      role: "citizen",
      createdAt: Timestamp.fromMillis(1),
      usedBy: "",
      usedAt: null,
      auditId: "initial",
    });
    await setDoc(doc(db, "chats", "alpha", "messages", "original"), {
      text: "Private",
      owner: "leader",
      at: Timestamp.fromMillis(1),
      hidden: false,
      auditId: "",
    });
    await setDoc(
      doc(db, "courtCases", "case"),
      rec("cit", { category: "Подано" }),
    );
  });
});
after(async () => env?.cleanup());
test("visitor public limited query; no private data or unauthorized writes", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertSucceeds(getDocs(query(collection(db, "factions"), limit(25))));
  await assertFails(getDocs(collection(db, "factions")));
  await assertFails(getDoc(doc(db, "courtCases", "case")));
  await assertFails(getDoc(doc(db, "chats", "alpha", "messages", "original")));
  await assertFails(setDoc(doc(db, "news", "n"), rec()));
});
test("invitation atomic claim, no replay, no elevated role", async () => {
  const db = get("new");
  const user = doc(db, "users", "new"),
    inv = doc(db, "invitations", invite);
  await assertFails(
    setDoc(user, {
      ...profile("president"),
      createdAt: serverTimestamp(),
      invite,
    }),
  );
  await assertFails(
    setDoc(user, {
      ...profile("citizen"),
      createdAt: serverTimestamp(),
      invite,
    }),
  );
  const batch = writeBatch(db);
  batch.set(user, {
    ...profile("citizen"),
    createdAt: serverTimestamp(),
    invite,
  });
  batch.update(inv, { usedBy: "new", usedAt: serverTimestamp() });
  await assertSucceeds(batch.commit());
  const other = get("second"),
    replay = writeBatch(other);
  replay.set(doc(other, "users", "second"), {
    ...profile("citizen"),
    createdAt: serverTimestamp(),
    invite,
  });
  replay.update(doc(other, "invitations", invite), {
    usedBy: "second",
    usedAt: serverTimestamp(),
  });
  await assertFails(replay.commit());
});
test("role isolation, President protected, audit obligatory", async () => {
  const citizen = get("cit");
  await assertFails(
    updateDoc(doc(citizen, "users", "cit"), { role: "president" }),
  );
  await assertSucceeds(
    updateDoc(doc(citizen, "users", "cit"), { username: "Changed" }),
  );
  await assertFails(setDoc(doc(citizen, "news", "n"), rec("cit")));
  const p = get("pres");
  await assertFails(setDoc(doc(p, "news", "n"), rec()));
  const b = writeBatch(p);
  b.set(doc(p, "auditLogs", "audit"), {
    actor: "pres",
    target: "news/n",
    at: serverTimestamp(),
  });
  b.set(doc(p, "news", "n"), rec("pres", { auditId: "audit" }));
  await assertSucceeds(b.commit());
  const bad = writeBatch(p);
  bad.set(doc(p, "auditLogs", "audit2"), {
    actor: "pres",
    target: "users/pres",
    at: serverTimestamp(),
  });
  bad.update(doc(p, "users", "pres"), { role: "citizen", auditId: "audit2" });
  await assertFails(bad.commit());
});
test("votes unique per faction and only faction leader", async () => {
  const leading = get("leader"),
    citizen = get("cit");
  const data = { choice: "yes", actor: "leader", at: serverTimestamp() };
  await assertFails(
    setDoc(doc(leading, "meetings", "m1", "votes", "beta"), data),
  );
  await assertFails(
    setDoc(doc(citizen, "meetings", "m1", "votes", "alpha"), {
      ...data,
      actor: "cit",
    }),
  );
  await assertSucceeds(
    setDoc(doc(leading, "meetings", "m1", "votes", "alpha"), data),
  );
  await assertFails(
    setDoc(doc(leading, "meetings", "m1", "votes", "alpha"), {
      ...data,
      choice: "no",
    }),
  );
});
test("faction chat membership and length, moderation restrictions", async () => {
  const leader = get("leader"),
    other = get("other"),
    mod = get("mod");
  await assertSucceeds(
    getDoc(doc(leader, "chats", "alpha", "messages", "original")),
  );
  await assertFails(
    getDoc(doc(other, "chats", "alpha", "messages", "original")),
  );
  await assertFails(
    setDoc(doc(other, "chats", "alpha", "messages", "new"), {
      text: "x",
      owner: "other",
      at: serverTimestamp(),
      hidden: false,
      auditId: "",
    }),
  );
  await assertFails(
    setDoc(doc(leader, "chats", "alpha", "messages", "new"), {
      text: "x".repeat(1001),
      owner: "leader",
      at: serverTimestamp(),
      hidden: false,
      auditId: "",
    }),
  );
  await assertFails(
    updateDoc(doc(leader, "chats", "alpha", "messages", "original"), {
      hidden: true,
    }),
  );
  const b = writeBatch(mod);
  b.set(doc(mod, "auditLogs", "moderation"), {
    actor: "mod",
    target: "chats/alpha/messages/original",
    at: serverTimestamp(),
  });
  b.update(doc(mod, "chats", "alpha", "messages", "original"), {
    hidden: true,
    text: "[Скрыто модератором]",
    auditId: "moderation",
  });
  await assertSucceeds(b.commit());
});
test("map requires audited administration, validates coordinates", async () => {
  const p = get("pres"),
    cit = get("cit");
  await assertFails(setDoc(doc(cit, "territories", "t"), rec("cit")));
  const b = writeBatch(p);
  b.set(doc(p, "auditLogs", "a"), {
    actor: "pres",
    target: "territories/t",
    at: serverTimestamp(),
  });
  b.set(doc(p, "territories", "t"), rec("pres", { x: 30000001, auditId: "a" }));
  await assertFails(b.commit());
  const good = writeBatch(p);
  good.set(doc(p, "auditLogs", "a"), {
    actor: "pres",
    target: "territories/t",
    at: serverTimestamp(),
  });
  good.set(
    doc(p, "territories", "t"),
    rec("pres", { x: 12, z: -42, auditId: "a" }),
  );
  await assertSucceeds(good.commit());
});
test("private court records isolated, owner query works", async () => {
  const citizen = get("cit"),
    other = get("other");
  await assertSucceeds(getDoc(doc(citizen, "courtCases", "case")));
  await assertFails(getDoc(doc(other, "courtCases", "case")));
  await assertSucceeds(
    getDocs(
      query(
        collection(citizen, "courtCases"),
        where("owner", "==", "cit"),
        limit(25),
      ),
    ),
  );
  await assertFails(getDocs(query(collection(other, "courtCases"), limit(25))));
});
test("market record validates owner, types, timestamps and price", async () => {
  const db = get("cit");
  await assertFails(setDoc(doc(db, "listings", "a"), rec("other")));
  await assertFails(
    setDoc(doc(db, "listings", "a"), rec("cit", { amount: -1 })),
  );
  await assertFails(
    setDoc(
      doc(db, "listings", "a"),
      rec("cit", { createdAt: Timestamp.fromMillis(2) }),
    ),
  );
  await assertSucceeds(
    setDoc(doc(db, "listings", "a"), rec("cit", { amount: 5 })),
  );
  await assertFails(
    updateDoc(doc(db, "listings", "a"), {
      amount: -2,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    updateDoc(doc(db, "listings", "a"), {
      extra: true,
      updatedAt: serverTimestamp(),
    }),
  );
});
test("trade verifies listing snapshot, isolates participants and enforces state transitions", async () => {
  const seller = get("leader"),
    buyer = get("cit"),
    other = get("other");
  await assertSucceeds(
    setDoc(
      doc(seller, "listings", "shopitem"),
      rec("leader", { title: "Diamond", amount: 3, unit: "emeralds" }),
    ),
  );
  const data = {
    listing: "shopitem",
    buyer: "cit",
    seller: "leader",
    title: "Diamond",
    amount: 3,
    unit: "emeralds",
    note: "Trade",
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await assertFails(
    setDoc(doc(buyer, "tradeRequests", "trade"), { ...data, amount: 0 }),
  );
  await assertSucceeds(setDoc(doc(buyer, "tradeRequests", "trade"), data));
  await assertFails(getDoc(doc(other, "tradeRequests", "trade")));
  await assertSucceeds(getDoc(doc(seller, "tradeRequests", "trade")));
  await assertFails(
    updateDoc(doc(buyer, "tradeRequests", "trade"), {
      status: "accepted",
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(doc(seller, "tradeRequests", "trade"), {
      status: "accepted",
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    updateDoc(doc(buyer, "tradeRequests", "trade"), {
      status: "completed",
      updatedAt: serverTimestamp(),
    }),
  );
});
