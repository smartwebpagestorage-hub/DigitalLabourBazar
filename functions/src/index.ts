import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

/**
 * Trigger on new user registration:
 * Sets up basic claims and initial audit record
 */
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  const { uid, email, phoneNumber, displayName, photoURL } = user;

  try {
    // Write an immutable audit log
    await db.collection('auditLogs').add({
      eventType: 'USER_REGISTERED',
      userId: uid,
      displayName: displayName || null,
      photoURL: photoURL || null,
      email: email || null,
      phoneNumber: phoneNumber || null,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      ipAddress: 'auth_hook'
    });

    functions.logger.info(`User created successfully: ${uid}`);
  } catch (error) {
    functions.logger.error(`Error processing onUserCreated for ${uid}:`, error);
  }
});

/**
 * Trigger on user deletion:
 * Cleans up worker profile and archives ledger
 */
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  const { uid } = user;

  try {
    await db.collection('users').doc(uid).update({
      isDeleted: true,
      deletedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await db.collection('auditLogs').add({
      eventType: 'USER_DELETED',
      userId: uid,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    functions.logger.info(`User marked deleted: ${uid}`);
  } catch (error) {
    functions.logger.error(`Error processing onUserDeleted for ${uid}:`, error);
  }
});

/**
 * Callable function to assign custom claims (Worker, Customer, Admin)
 */
export const setUserCustomClaims = functions.https.onCall(async (data, context) => {
  // Ensure caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'Caller must be authenticated.'
    );
  }

  const { targetUid, isWorker, isCustomer, isAdmin } = data;

  // Only existing admins can assign the admin claim
  const callerClaims = context.auth.token;
  if (isAdmin && !callerClaims.admin) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only admins can assign administrator privileges.'
    );
  }

  await admin.auth().setCustomUserClaims(targetUid, {
    worker: Boolean(isWorker),
    customer: Boolean(isCustomer),
    admin: Boolean(isAdmin)
  });

  return { success: true, message: `Claims updated for user ${targetUid}` };
});

/**
 * Callable function to verify Admin Secret Code and grant Admin privileges
 * Uses SHA-256 server check; secret code is never exposed in client JS
 */
export const verifyAndPromoteAdmin = functions.https.onCall(async (data, context) => {
  const { secretCode, targetUid } = data;
  const ADMIN_SECRET_HASH = '056172126c0e5fa9f2d3a4b502bc7d3936868ad353945049d4e4f928f7393683';

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const crypto = require('crypto');
  const computedHash = crypto.createHash('sha256').update(String(secretCode).trim()).digest('hex');

  if (computedHash !== ADMIN_SECRET_HASH) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Invalid Admin Secret Code.'
    );
  }

  const uid = targetUid || (context.auth ? context.auth.uid : null);
  if (uid) {
    await admin.auth().setCustomUserClaims(uid, {
      admin: true,
      worker: true,
      customer: true
    });
    await db.collection('users').doc(uid).set({
      userType: 'ADMIN',
      isAdmin: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  }

  return { success: true, message: 'Super Admin privileges granted successfully.' };
});
