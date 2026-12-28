// 앱(index.html)이 쓰는 파이어베이스 기능만 모았다. 고친 뒤에는 `npm run build`로 firebase.js를 다시 만든다.
import {initializeApp} from 'firebase/app';
import {initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, connectAuthEmulator} from 'firebase/auth';
import {getFirestore, collection, getDocs, doc, writeBatch, connectFirestoreEmulator} from 'firebase/firestore/lite';

export function open(config, onUser) {
  const {emulator, ...rest} = config;
  const app = initializeApp(rest);
  const auth = initializeAuth(app, {persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver});
  const db = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth, emulator.auth, {disableWarnings: true});
    connectFirestoreEmulator(db, 'localhost', emulator.firestore);
  }
  onAuthStateChanged(auth, u => onUser(u && {id: u.uid, email: u.email || ''}));
  const items = uid => collection(db, 'users', uid, 'items');
  return {
    lang(l) { auth.languageCode = l; },
    login() {
      const google = new GoogleAuthProvider();
      google.setCustomParameters({prompt: 'select_account'});
      return signInWithPopup(auth, google);
    },
    logout: () => signOut(auth),
    load: async uid => (await getDocs(items(uid))).docs.map(d => ({id: d.id, data: d.data()})),
    save(uid, list) {
      const batch = writeBatch(db);
      for (const o of list) batch.set(doc(items(uid), o.id), o);
      return batch.commit();
    }
  };
}
