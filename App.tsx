import { StatusBar } from 'expo-status-bar';
import * as DocumentPicker from 'expo-document-picker';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { PickerResult, Selection } from './src/types';
import { readBase64FromSelection, readTextFromSelection } from './src/utils/fileUtils';
import { buildEpubHtml, buildTextHtml } from './src/utils/htmlTemplates';
import SelectionMenu from './src/components/SelectionMenu';
import EpubViewer from './src/components/EpubViewer';

export default function App() {
  const [bookHtml, setBookHtml] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string>('No file selected');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const webViewRef = useRef<WebView>(null);

  const handleAction = (action: string) => {
    if (!selection) return;
    Alert.alert(action, `Performing ${action} on:\n\n"${selection.text.substring(0, 50)}${selection.text.length > 50 ? '...' : ''}"`);
    // In a real app, call an API here.
  };

  const handleCloseMenu = () => {
    setSelection(null);
    webViewRef.current?.postMessage(JSON.stringify({ type: 'clearSelection' }));
  };

  const pickEpub = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/epub+zip', 'application/octet-stream', 'text/plain'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const asset: PickerResult | undefined =
        'assets' in result ? result.assets?.[0] : (result as PickerResult);

      const uri = asset?.uri;
      const name = asset?.name || 'Selected EPUB';
      const mimeType = (asset as any)?.mimeType || (asset as any)?.type || '';

      if (!uri) {
        throw new Error('Could not read selected file path.');
      }

      const isText = mimeType.includes('text/plain') || name.toLowerCase().endsWith('.txt');

      if (isText) {
        const textContent = await readTextFromSelection(asset);
        setSelectedName(name);
        setBookHtml(buildTextHtml(textContent, name));
      } else {
        const base64 = await readBase64FromSelection(asset);
        setSelectedName(name);
        setBookHtml(buildEpubHtml(base64, name));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load EPUB.');
      setBookHtml(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSelection = useCallback(() => {
    setBookHtml(null);
    setSelectedName('No file selected');
    setError(null);
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>EPUB Viewer</Text>
        <Text style={styles.subtitle}>Upload an .epub file and read it right away.</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={pickEpub}
          disabled={loading}
        >
          <Text style={styles.primaryLabel}>{loading ? 'Loading…' : 'Upload EPUB'}</Text>
        </TouchableOpacity>
        {bookHtml ? (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, styles.secondaryButtonSpacing]}
            onPress={clearSelection}
          >
            <Text style={styles.secondaryLabel}>Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Selected:</Text>
        <Text style={styles.metaValue} numberOfLines={1}>
          {selectedName}
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}


      {loading ? <ActivityIndicator style={styles.spinner} /> : null}

      <View style={styles.viewerContainer}>
        <EpubViewer 
          ref={webViewRef}
          bookHtml={bookHtml}
          onSelection={setSelection}
          onError={setError}
        />
      </View>
      
      <SelectionMenu 
        selection={selection}
        onClose={handleCloseMenu}
        onAction={handleAction}
      />
      
      <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0c1a3a',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#4b5b7a',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#2b6be4',
  },
  primaryLabel: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: '#e7ecf5',
  },
  secondaryButtonSpacing: {
    marginLeft: 12,
  },
  secondaryLabel: {
    color: '#1f3f73',
    fontWeight: '600',
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  metaLabel: {
    fontWeight: '700',
    color: '#0c1a3a',
    marginRight: 8,
  },
  metaValue: {
    flex: 1,
    color: '#4b5b7a',
  },
  errorBox: {
    marginHorizontal: 20,
    padding: 12,
    backgroundColor: '#ffe9e8',
    borderRadius: 10,
  },
  errorText: {
    color: '#b00020',
  },

  spinner: {
    marginTop: 4,
  },
  viewerContainer: {
    flex: 1,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#d3d8e4',
    backgroundColor: '#ffffff',
  },
});