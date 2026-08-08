import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import config from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(config) : getApp();

// Handle custom database ID if specified in config
const dbId = config.firestoreDatabaseId;
export const db = (dbId && dbId !== '(default)')
  ? getFirestore(app, dbId)
  : getFirestore(app);

export const auth = getAuth(app);
export default app;
