import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import { isFirebaseConfigured, storage } from '@/services/firebase';

/**
 * Uploads a local ingredient photo URI to Firebase Storage under
 * users/{userId}/ingredients/{itemId}_{timestamp}.jpg and returns its download URL.
 * Falls back to the local URI if Firebase Storage is not configured yet.
 */
export async function uploadIngredientPhoto(
  userId: string,
  itemId: string,
  localUri: string
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    return localUri;
  }

  try {
    const response = await fetch(localUri);
    const blob = await response.blob();

    const fileRef = ref(
      storage,
      `users/${userId}/ingredients/${itemId}_${Date.now()}.jpg`
    );

    await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
    return await getDownloadURL(fileRef);
  } catch {
    // Graceful fallback to local URI when Firebase Storage bucket is not enabled (Spark plan)
    return localUri;
  }
}
