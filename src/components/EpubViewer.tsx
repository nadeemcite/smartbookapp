import React, { forwardRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { Selection } from '../types';

interface EpubViewerProps {
  bookHtml: string | null;
  onSelection: (selection: Selection) => void;
  onError: (error: string) => void;
}

const EpubViewer = forwardRef<WebView, EpubViewerProps>(({ bookHtml, onSelection, onError }, ref) => {
  if (!bookHtml) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderTitle}>Upload an EPUB to get started</Text>
        <Text style={styles.placeholderHint}>Select a file to render it directly in the app.</Text>
      </View>
    );
  }

  return (
    <WebView
      ref={ref}
      originWhitelist={['*']}
      source={{ html: bookHtml }}
      style={styles.webview}
      onMessage={(event) => {
        try {
          const payload = JSON.parse(event.nativeEvent.data);
          if (payload?.type === 'error') {
            onError(payload.payload?.message || 'Viewer error');
          }
          if (payload?.type === 'selection') {
            onSelection(payload.payload);
          }
        } catch {
          // Ignore
        }
      }}
    />
  );
});

const styles = StyleSheet.create({
  webview: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0c1a3a',
  },
  placeholderHint: {
    marginTop: 6,
    color: '#4b5b7a',
    textAlign: 'center',
  },
});

export default EpubViewer;
