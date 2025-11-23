export const buildEpubHtml = (base64: string, label: string): string => {
  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
    <title>${label}</title>
    <style>
      html, body { margin: 0; padding: 0; height: 100%; }
      #viewer { height: 100vh; width: 100vw; overflow: hidden; }

      /* Small overlay for swipe logging */
      #swipeLog {
        position: fixed;
        bottom: 10px;
        left: 10px;
        z-index: 9999;
        background: rgba(0, 0, 0, 0.7);
        color: #fff;
        padding: 6px 10px;
        border-radius: 4px;
        font-size: 12px;
        font-family: monospace;
        pointer-events: none; /* Let clicks pass through */
      }
    </style>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.1.5/jszip.min.js"></script>
    <script>
      if (window.JSZip) {
        // epub.js sometimes looks for window.JSZip
      }
    </script>
    <script src="https://cdn.jsdelivr.net/npm/epubjs@0.3/dist/epub.min.js"></script>
  </head>
  <body>
    <div id="viewer"></div>
    <div id="swipeLog">Gesture: none</div>
    <script>
      const bookBase64 = ${JSON.stringify(base64)};

      const send = (type, payload) => {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
        }
      };

      const swipeLogEl = document.getElementById("swipeLog");
      const logGesture = (msg) => {
        if (swipeLogEl) {
          swipeLogEl.textContent = "Gesture: " + msg;
        }
        console.log("[SWIPE]", msg);
      };

      const base64ToArrayBuffer = (base64) => {
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
      };

      try {
        const bookData = base64ToArrayBuffer(bookBase64);
        const book = ePub(bookData);
        
        const rendition = book.renderTo("viewer", { 
          width: "100%", 
          height: "100%", 
          flow: "paginated",
          // Important: Allow script access to the iframe content
          allowScriptedContent: true 
        });

        // --- CORE FIX: ALL EVENTS MUST BE INSIDE THIS HOOK ---
        rendition.hooks.content.register((contents) => {
          const doc = contents.document;
          const win = contents.window;
          
          // 1. SWIPE DETECTION VARIABLES
          let touchStartX = 0;
          let touchStartY = 0;
          let touchStartTime = 0;
          const minSwipeDistance = 50;
          const maxVerticalDeviation = 30; // Ensure user isn't scrolling up/down

          // 2. DOUBLE TAP VARIABLES
          let lastTapTime = 0;

          // --- TOUCH START ---
          doc.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
            touchStartTime = Date.now();
            // logGesture("Touch Start");
          }, { passive: true });

          // --- TOUCH END (Swipe & Double Tap Logic) ---
          doc.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            const timeDiff = Date.now() - touchStartTime;

            // --- A. SWIPE LOGIC ---
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            // Check horizontal distance and ensure vertical movement is small (not scrolling)
            if (Math.abs(diffX) > minSwipeDistance && Math.abs(diffY) < maxVerticalDeviation) {
              if (diffX < 0) {
                 logGesture("Swipe LEFT -> Next");
                 rendition.next();
              } else {
                 logGesture("Swipe RIGHT -> Prev");
                 rendition.prev();
              }
              return; // If we swiped, don't check for double tap
            }

            // --- B. DOUBLE TAP LOGIC ---
            // Only consider it a tap if movement was very small
            if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
              const now = Date.now();
              const tapGap = now - lastTapTime;
              
              if (tapGap < 300 && tapGap > 0) {
                // Double Tap Detected
                let target = e.target;
                
                // Traverse up to find the P tag
                while (target && target.tagName !== 'P' && target.tagName !== 'BODY') {
                    target = target.parentNode;
                }

                if (target && target.tagName === 'P') {
                    const text = target.innerText;
                    logGesture("Double Tap Paragraph");
                    send('selection', { text, type: 'paragraph' });
                    
                    // Prevent default zoom or native behaviors
                    e.preventDefault(); 
                }
              }
              lastTapTime = now;
            }
          }, { passive: false }); // Passive false allows e.preventDefault()

          // --- C. SELECTION / CONTEXT MENU LOGIC ---
          // (Kept your original logic mostly intact, just ensured variable scope)
          let selectionTimer;
          let currentSelectionCfi = null;

          doc.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
          });

          doc.addEventListener('selectionchange', () => {
              clearTimeout(selectionTimer);
              selectionTimer = setTimeout(() => {
                  const selection = doc.getSelection();
                  if (!selection.rangeCount) return;
                  
                  const text = selection.toString().trim();
                  
                  if (text.length > 0) {
                      const cleanText = text.replace(/[^a-zA-Z0-9'\-\s]/g, '').trim();
                      const words = cleanText.split(/\s+/).filter(Boolean);
                      const isWord = words.length === 1;

                      console.log('Selection:', cleanText);
                      send('selection', { text, type: isWord ? 'word' : 'paragraph' });
                      
                      // Highlight logic
                      const range = selection.getRangeAt(0);
                      const cfi = contents.cfiFromRange(range);
                      
                      if (currentSelectionCfi) {
                          rendition.annotations.remove(currentSelectionCfi, 'highlight');
                      }
                      rendition.annotations.add('highlight', cfi, {}, null, 'temp-highlight');
                      currentSelectionCfi = cfi;

                      selection.removeAllRanges();
                  }
              }, 100);
          });

          // Inject CSS for highlights
          const style = doc.createElement('style');
          style.innerHTML = \`
            body { -webkit-touch-callout: none; user-select: text; } 
            .temp-highlight { fill: #ffff00; fill-opacity: 0.3; mix-blend-mode: multiply; }
          \`;
          doc.head.appendChild(style);
        });
        // --- END HOOKS ---

        rendition.display();

        // Keep message listeners for React Native communication
        const handleMessage = (event) => {
           try {
              const data = JSON.parse(event.data);
              if (data.type === 'clearSelection') {
                  // Note: We can't easily access 'currentSelectionCfi' here because it's scoped inside the hook.
                  // Ideally, you manage state globally or clear all annotations.
                  // Simple fix: clear all highlights
                  rendition.annotations.remove(undefined, 'highlight');
              }
           } catch (e) {}
        };

        document.addEventListener("message", handleMessage);
        window.addEventListener("message", handleMessage);

        send('console', { level: 'log', args: ['EPUB rendered successfully'] });

        book.ready.then(() => {
           send('console', { level: 'log', args: ['Book is ready'] });
        }).catch(err => {
           send('error', { message: 'Book ready error: ' + err.message });
        });

      } catch (err) {
        send('error', { message: err.message, stack: err.stack });
      }
    </script>
  </body>
</html>
`;
return htmlContent
};

export const buildTextHtml = (textContent: string, label: string): string => {
  return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>${label}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 16px; }
            pre { white-space: pre-wrap; word-break: break-word; }
          </style>
        </head>
        <body>
          <h3>${label}</h3>
          <pre>${textContent.replace(/[<>]/g, (c) => ({ '<': '&lt;', '>': '&gt;'}[c] || c))}</pre>
        </body>
      </html>
    `
};
