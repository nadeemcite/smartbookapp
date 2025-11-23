import { File as ExpoFile } from 'expo-file-system';
import { PickerResult } from '../types';

export const readBase64FromSelection = async (asset: PickerResult): Promise<string> => {
  // Web: expo-document-picker returns a File object on asset.file
  // Native: read from URI on disk.
  const uri = asset?.uri;
  const file: Blob | undefined = (asset as any)?.file;

  if (file) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.onload = () => {
        const result = reader.result as string;
        const comma = result.indexOf(',');
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.readAsDataURL(file);
    });
  }

  if (uri?.startsWith('data:')) {
    const commaIndex = uri.indexOf(',');
    return uri.slice(commaIndex + 1);
  }

  if (!uri) {
    throw new Error('No URI available for selected file.');
  }

  const fileRef = new ExpoFile(uri);
  return fileRef.base64();
};

export const readTextFromSelection = async (asset: PickerResult): Promise<string> => {
  const uri = asset?.uri;
  const file: Blob | undefined = (asset as any)?.file;

  if (file) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read selected text file.'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsText(file);
    });
  }

  if (!uri) {
    throw new Error('No URI available for selected file.');
  }

  const fileRef = new ExpoFile(uri);
  return fileRef.text();
};
