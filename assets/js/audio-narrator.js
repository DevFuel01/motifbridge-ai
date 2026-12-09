/**
 * MotifBridge AI — Web Speech API Accessibility Audio Narrator
 * Supports Play, Pause, Resume, Stop, Voice Selection, Adjustable Rate,
 * and live sentence-by-sentence visual highlighting.
 */

window.MotifAudioNarrator = (() => {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  let sentences = [];
  let currentIndex = 0;
  let isPlaying = false;
  let isPaused = false;
  let selectedVoiceURI = '';
  let rate = 1.0;
  let onSentenceChange = null;
  let onStateChange = null;

  function getVoices() {
    if (!supported) return [];
    return window.speechSynthesis.getVoices() || [];
  }

  function splitSentences(text) {
    const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    const parts = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
    return parts ? parts.map((s) => s.trim()).filter(Boolean) : [cleaned];
  }

  function notifyState(status) {
    if (typeof onStateChange === 'function') {
      onStateChange({ status, isPlaying, isPaused, index: currentIndex, total: sentences.length });
    }
  }

  function speakCurrent() {
    if (!supported || currentIndex >= sentences.length) {
      isPlaying = false;
      isPaused = false;
      if (typeof onSentenceChange === 'function') onSentenceChange(-1);
      notifyState('finished');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentences[currentIndex]);
    utterance.rate = rate;

    const voices = getVoices();
    const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI)
      || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
      || voices[0];
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => {
      if (typeof onSentenceChange === 'function') onSentenceChange(currentIndex);
      notifyState('speaking');
    };

    utterance.onend = () => {
      if (!isPlaying) return;
      currentIndex++;
      speakCurrent();
    };

    utterance.onerror = () => {
      isPlaying = false;
      isPaused = false;
      if (typeof onSentenceChange === 'function') onSentenceChange(-1);
      notifyState('stopped');
    };

    window.speechSynthesis.speak(utterance);
  }

  function play(text) {
    if (!supported) return false;
    stop();
    sentences = splitSentences(text);
    if (!sentences.length) return false;
    currentIndex = 0;
    isPlaying = true;
    isPaused = false;
    speakCurrent();
    return true;
  }

  function pause() {
    if (!supported || !isPlaying || isPaused) return;
    window.speechSynthesis.pause();
    isPaused = true;
    notifyState('paused');
  }

  function resume() {
    if (!supported || !isPlaying || !isPaused) return;
    window.speechSynthesis.resume();
    isPaused = false;
    notifyState('speaking');
  }

  function stop() {
    if (!supported) return;
    isPlaying = false;
    isPaused = false;
    window.speechSynthesis.cancel();
    if (typeof onSentenceChange === 'function') onSentenceChange(-1);
    notifyState('stopped');
  }

  function setRate(val) {
    rate = Math.max(0.6, Math.min(1.8, Number(val) || 1.0));
  }

  function setVoice(uri) {
    selectedVoiceURI = String(uri || '');
  }

  function setCallbacks({ onSentence, onState }) {
    onSentenceChange = onSentence || null;
    onStateChange = onState || null;
  }

  return {
    supported,
    getVoices,
    splitSentences,
    play,
    pause,
    resume,
    stop,
    setRate,
    setVoice,
    setCallbacks,
  };
})();
