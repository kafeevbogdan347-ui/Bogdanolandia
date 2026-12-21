import {
  collection,
  doc,
  query,
  limit,
  orderBy,
  where,
  serverTimestamp,
  writeBatch,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  getDocs,
  startAfter,
  type DocumentSnapshot,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import type { Role } from "./catalog";
export type Profile = {
  username: string;
  role: Role;
  faction: string;
  position: string;
  achievements: string;
  invite: string;
  createdAt: unknown;
  auditId: string;
};
export type RecordData = {
  id: string;
  title: string;
  body: string;
  category: string;
  x: number;
  z: number;
  amount: number;
  unit: string;
  date: string;
  color: string;
  owner: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  auditId: string;
  resolution: string;
  parent: string;
};
export const defaultRecord = {
  title: "",
  body: "",
  category: "",
  x: 0,
  z: 0,
  amount: 0,
  unit: "",
  date: "",
  color: "#7569df",
  owner: "",
  auditId: "",
  resolution: "",
  parent: "",
};
export function database() {
  if (!db) throw Error("Firebase ещё не подключён");
  return db;
}
export async function registerInvite(
  uid: string,
  username: string,
  code: string,
) {
  const d = database();
  const ref = doc(d, "invitations", code);
  const invitation = await getDoc(ref);
  if (!invitation.exists()) throw Error("Приглашение недействительно");
  const batch = writeBatch(d);
  batch.set(doc(d, "users", uid), {
    username,
    role: invitation.data().role,
    faction: "",
    position: "",
    achievements: "",
    invite: code,
    createdAt: serverTimestamp(),
    auditId: "",
  });
  batch.update(ref, { usedBy: uid, usedAt: serverTimestamp() });
  await batch.commit();
}
export async function auditedWrite(
  path: string[],
  data: object,
  update = false,
) {
  const d = database();
  const target = doc(d, path[0], ...path.slice(1));
  const auditRef = doc(collection(d, "auditLogs"));
  const actor = auth?.currentUser?.uid;
  if (!actor) throw Error("Требуется вход");
  const batch = writeBatch(d);
  batch.set(auditRef, { actor, target: path.join("/"), at: serverTimestamp() });
  const values = { ...data, auditId: auditRef.id };
  if (update) batch.update(target, values);
  else batch.set(target, values);
  await batch.commit();
}
export async function createInvite(role: "citizen" | "independent") {
  const code = crypto.randomUUID();
  await auditedWrite(["invitations", code], {
    role,
    createdAt: serverTimestamp(),
    usedBy: "",
    usedAt: null,
  });
  return code;
}
export async function records(
  c: string,
  owner?: string,
  cursor?: DocumentSnapshot,
) {
  const d = database();
  const base = collection(d, c);
  const conditions = owner ? [where("owner", "==", owner)] : [];
  const q = query(
    base,
    ...conditions,
    orderBy("createdAt", "desc"),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(25),
  );
  const s = await getDocs(q);
  return {
    rows: s.docs.map((x) => ({ ...x.data(), id: x.id }) as RecordData),
    cursor: s.docs.at(-1),
    more: s.size === 25,
  };
}
export async function saveRecord(
  c: string,
  values: Omit<RecordData, "id">,
  uid: string,
  official: boolean,
  id?: string,
) {
  const d = database();
  const target = id ? doc(d, c, id) : doc(collection(d, c));
  const body = {
    ...values,
    owner: values.owner || uid,
    updatedAt: serverTimestamp(),
    ...(id ? {} : { createdAt: serverTimestamp() }),
  };
  if (official) await auditedWrite([c, target.id], body, Boolean(id));
  else if (id) await updateDoc(target, body);
  else await setDoc(target, body);
}
export async function vote(
  meeting: string,
  faction: string,
  uid: string,
  choice: string,
) {
  await setDoc(doc(database(), "meetings", meeting, "votes", faction), {
    choice,
    actor: uid,
    at: serverTimestamp(),
  });
}
export {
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
};
