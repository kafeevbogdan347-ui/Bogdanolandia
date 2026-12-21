import { test } from "node:test";
import { initializeApp, deleteApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signOut,
  signInWithEmailAndPassword,
} from "firebase/auth";
import assert from "node:assert/strict";
test("Firebase Auth emulator: synthetic account, logout, login, wrong password", async () => {
  const endpoint = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  assert.ok(endpoint, "Auth emulator required");
  const app = initializeApp(
    {
      apiKey: "demo-key",
      projectId: "demo-bogdanolandia",
      authDomain: "demo-bogdanolandia.firebaseapp.com",
    },
    "auth-test",
  );
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://" + endpoint, { disableWarnings: true });
  const email = crypto.randomUUID() + "@example.invalid",
    password = "Synthetic-test-2026!";
  try {
    const created = await createUserWithEmailAndPassword(auth, email, password);
    assert.ok(created.user.uid);
    await signOut(auth);
    await assert.rejects(
      signInWithEmailAndPassword(auth, email, "Wrong-password"),
    );
    const loggedIn = await signInWithEmailAndPassword(auth, email, password);
    assert.equal(loggedIn.user.uid, created.user.uid);
    await signOut(auth);
    assert.equal(auth.currentUser, null);
  } finally {
    await deleteApp(app);
  }
});
