import { User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";

export const UserService = {
  async upsertFromAuthUser(user: User) {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);

    const baseData = {
      uid: user.uid,
      email: user.email ?? null,
      displayName: user.displayName ?? null,
      photoURL: user.photoURL ?? null,
      lastLoginAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        ...baseData,
        createdAt: serverTimestamp(),
        provider: user.providerData?.[0]?.providerId ?? "google.com",
      });
      return { created: true };
    }

    await updateDoc(ref, baseData);
    return { created: false };
  },
};
