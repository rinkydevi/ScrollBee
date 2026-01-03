// Scrollbee Content Script

let isEnabled = true;
let observer = null;
let currentVideo = null;
let scrollTimeout = null;

// Initialize
function init() {
  chrome.storage.local.get(['enabled'], (result) => {
    isEnabled = result.enabled !== false;
    if (isEnabled) {
      startObserving();
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) {
      isEnabled = changes.enabled.newValue;
      if (isEnabled) {
        startObserving();
      } else {
        stopObserving();
      }
    }
  });
}

function startObserving() {
  const host = window.location.hostname;
  if (host.includes('youtube.com')) {
    handleYouTube();
  } else if (host.includes('instagram.com')) {
    handleInstagram();
  }
}

function stopObserving() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (currentVideo) {
    removeVideoListeners(currentVideo);
    currentVideo = null;
  }
}

let lastTime = 0;

function removeVideoListeners(video) {
  video.removeEventListener('ended', onVideoEnded);
  video.removeEventListener('timeupdate', onTimeUpdate);
  lastTime = 0;
}

// --- YouTube Shorts Logic ---
function handleYouTube() {
  const checkVideo = () => {
    // Find the active reel video renderer
    const activeReel = document.querySelector('ytd-reel-video-renderer[is-active]');
    if (activeReel) {
      const video = activeReel.querySelector('video');
      if (video && video !== currentVideo) {
        if (currentVideo) removeVideoListeners(currentVideo);
        
        currentVideo = video;
        console.log('[Scrollbee] Found new active video (YouTube)');
        
        // Attach listeners
        video.addEventListener('ended', onVideoEnded);
        video.addEventListener('timeupdate', onTimeUpdate);
        lastTime = 0;
      }
    }
  };

  observer = new MutationObserver(checkVideo);
  observer.observe(document.body, { childList: true, subtree: true });
  setInterval(checkVideo, 1000); 
}

// --- Instagram Reels Logic ---
function handleInstagram() {
  const checkVideo = () => {
    // Find video closest to the center of the viewport
    const videos = Array.from(document.querySelectorAll('video'));
    if (videos.length === 0) return;

    let bestVideo = null;
    let minDistance = Infinity;
    const centerY = window.innerHeight / 2;

    for (const video of videos) {
      const rect = video.getBoundingClientRect();
      const videoCenterY = rect.top + (rect.height / 2);
      const distance = Math.abs(centerY - videoCenterY);
      
      // Must be roughly within the viewport (center +/- half height)
      if (distance < window.innerHeight / 2 && distance < minDistance) {
        minDistance = distance;
        bestVideo = video;
      }
    }

    if (bestVideo && bestVideo !== currentVideo) {
       if (currentVideo) removeVideoListeners(currentVideo);
       
       currentVideo = bestVideo;
       console.log('[Scrollbee] Found new active video (Instagram)');
       
       currentVideo.addEventListener('ended', onVideoEnded);
       currentVideo.addEventListener('timeupdate', onTimeUpdate);
       lastTime = 0;
    }
  };
  
  setInterval(checkVideo, 1000);
}

function onVideoEnded() {
  if (!isEnabled) return;
  console.log('[Scrollbee] Video ended (event), scrolling...');
  triggerScroll();
}

function onTimeUpdate(e) {
  if (!isEnabled) return;
  const video = e.target;
  const currentTime = video.currentTime;
  const duration = video.duration;

  // --- Ad Detection & Skipping ---
  if (currentTime < 2) {
      const host = window.location.hostname;
      
      // YouTube Logic
      if (host.includes('youtube.com')) {
          const activeReel = document.querySelector('ytd-reel-video-renderer[is-active]');
          if (activeReel) {
              const isAd = activeReel.querySelector('.ytd-ad-slot-renderer') || 
                           activeReel.querySelector('.ad-badge') ||
                           activeReel.hasAttribute('is-ad');
              
              if (isAd) {
                  console.log('[Scrollbee] YouTube Ad detected, skipping...');
                  triggerScroll();
                  return; 
              }
          }
      } 
      // Instagram Logic
      else if (host.includes('instagram.com')) {
          let container = currentVideo.closest('article');
          if (!container) {
             let p = currentVideo.parentElement;
             while (p && p !== document.body) {
                if (p.offsetHeight > window.innerHeight * 0.5) {
                    container = p;
                    break;
                }
                p = p.parentElement;
             }
          }
          
          if (container) {
              // Check for "Sponsored" text in spans or divs
              const potentialAds = container.querySelectorAll('span, div');
              for (const el of potentialAds) {
                  if (el.innerText === 'Sponsored') {
                      console.log('[Scrollbee] Instagram Ad detected (Sponsored label), skipping...');
                      triggerScroll();
                      return;
                  }
              }
          }
      }
  }

  // Detect Loop: If current time dropped significantly and was near end
  // Use percentage for better accuracy (e.g., dropped from > 85% to < 10%)
  const isLoop = (lastTime > (duration * 0.85)) && (currentTime < (duration * 0.1));
  
  if (lastTime > 0 && currentTime < lastTime && isLoop) {
     console.log('[Scrollbee] Video looped (percentage check), scrolling...');
     triggerScroll();
     lastTime = currentTime;
     return;
  }
  lastTime = currentTime;
  
  // Check if near end (within 0.5s)
  if (duration > 0 && (currentTime >= duration - 0.5)) {
    // Debounce scroll to avoid multiple triggers
    if (!scrollTimeout) {
      console.log('[Scrollbee] Video near end, scrolling...');
      triggerScroll();
      
      // Prevent double firing for 2 seconds
      scrollTimeout = setTimeout(() => {
        scrollTimeout = null;
      }, 2000);
    }
  }
}

function triggerScroll() {
  const host = window.location.hostname;
  if (host.includes('youtube.com')) {
    scrollToNextYouTube();
  } else if (host.includes('instagram.com')) {
    scrollToNextInstagram();
  }
}

function scrollToNextYouTube() {
  console.log('[Scrollbee] Attempting YouTube scroll...');
  
  // Strategy 1: Click the "Next" button specifically
  // YouTube Shorts usually has a button with aria-label="Next video" or "Down"
  const nextButton = document.querySelector('button[aria-label="Next video"]') || 
                     document.querySelector('button[aria-label="Next"]') ||
                     document.querySelector('#navigation-button-down button');
  
  if (nextButton) {
      console.log('[Scrollbee] Clicking Next button');
      nextButton.click();
      return;
  }

  // Strategy 2: Scroll current video into view (forces alignment)
  // Find the next sibling of the current active reel
  const activeReel = document.querySelector('ytd-reel-video-renderer[is-active]');
  if (activeReel && activeReel.nextElementSibling) {
      console.log('[Scrollbee] Scrolling next sibling into view');
      activeReel.nextElementSibling.scrollIntoView({ behavior: 'smooth' });
      return;
  }

  // Strategy 3: ArrowDown on the active player or body (Fallback)
  const target = activeReel || document.body;
  const event = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    code: 'ArrowDown',
    keyCode: 40,
    which: 40,
    bubbles: true,
    cancelable: true
  });
  target.dispatchEvent(event);
  console.log('[Scrollbee] Dispatched ArrowDown');
}

function getScrollParent(node) {
  if (!node) return null;
  
  if (node === document.body || node === document.documentElement) {
    return window;
  }

  const overflowY = window.getComputedStyle(node).overflowY;
  const isScrollable = overflowY !== 'visible' && overflowY !== 'hidden';

  if (isScrollable && node.scrollHeight > node.clientHeight) {
    return node;
  }

  return getScrollParent(node.parentNode);
}

function scrollToNextInstagram() {
  console.log('[Scrollbee] Attempting Instagram scroll...');
  
  // Strategy 0: Find specific "Next" or "Down" button (SVG often used in Insta)
  // Instagram often uses an SVG with aria-label="Next" or similar in the layout
  const nextButton = document.querySelector('svg[aria-label="Next"]')?.closest('div[role="button"]') ||
                     document.querySelector('svg[aria-label="Down chevron"]')?.closest('button');
  
  if (nextButton) {
      console.log('[Scrollbee] Found Instagram Next/Down button, clicking...');
      nextButton.click();
      return;
  }

  // Strategy 1: Find the container of the current video and scroll to its next sibling
  if (currentVideo) {
      // Look for closest article or parent with significant height
      let container = currentVideo.closest('article'); 
      if (!container) {
          let p = currentVideo.parentElement;
          while (p && p !== document.body) {
              if (p.offsetHeight > window.innerHeight * 0.5) {
                  container = p;
                  break;
              }
              p = p.parentElement;
          }
      }

      if (container) {
          console.log('[Scrollbee] Found current container:', container);
          if (container.nextElementSibling) {
               console.log('[Scrollbee] Scrolling next Instagram reel into view');
               container.nextElementSibling.scrollIntoView({ behavior: 'smooth', block: 'center' });
               return;
          } else {
             console.log('[Scrollbee] No next sibling found for container');
          }
      } else {
          console.log('[Scrollbee] Could not find reel container');
      }
  }

  // Strategy 2: Find the actual scrollable parent and scroll IT
  const scrollParent = getScrollParent(currentVideo);
  if (scrollParent && scrollParent !== window) {
      console.log('[Scrollbee] Found scrollable parent:', scrollParent);
      scrollParent.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
      return;
  }

  // Strategy 3: Use window.scrollBy
  console.log('[Scrollbee] Using window.scrollBy fallback');
  window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });

  // Strategy 4: ArrowDown (Deep Fallback)
  console.log('[Scrollbee] Dispatching ArrowDown');
  const event = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    code: 'ArrowDown',
    keyCode: 40,
    which: 40,
    bubbles: true,
    cancelable: true
  });
  document.body.dispatchEvent(event);
  
  // Strategy 5: Wheel Event Simulation (Last resort)
  console.log('[Scrollbee] Dispatching WheelEvent');
  const wheelEvent = new WheelEvent('wheel', {
      deltaY: 500,
      bubbles: true,
      cancelable: true,
      view: window
  });
  document.body.dispatchEvent(wheelEvent);
}

init();
