import * as DocumentPicker from 'expo-document-picker';

export type PickerResult = DocumentPicker.DocumentPickerAsset | {
  uri?: string;
  name?: string;
  file?: Blob;
  mimeType?: string;
  type?: string;
};

export type Selection = {
  text: string;
  type: 'word' | 'paragraph';
};
