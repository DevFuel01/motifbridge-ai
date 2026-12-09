/**
 * MotifBridge AI — 6-Step Guided Judge Demonstration Experience (InnovArt 2027)
 * Designed for a crisp, memorable 5–6 minute live hackathon presentation.
 */

window.MotifDemoGuide = (() => {
  const STEPS = [
    {
      step: 1,
      title: 'Step 1 — Introduction & Vision',
      section: 'home',
      timing: '~45 sec',
      script: 'Welcome InnovArt 2027 judges! MotifBridge AI bridges African artistic heritage with artificial intelligence, procedural geometry, and inclusive design—built on clean PHP + MySQL + Canvas/SVG.',
      actionLabel: 'Explore Hero Composition',
      runAction: (app) => {
        app.navigate('home');
        app.cycleHeroPattern();
      },
    },
    {
      step: 2,
      title: 'Step 2 — AI Art Interpreter',
      section: 'interpreter',
      timing: '~1 min',
      script: 'Open our prepared Adire-inspired Indigo Compartment Study and run structured analysis. Notice how MotifBridge reports visual geometry, techniques, honest confidence ratings, and clearly separates observations from cultural hypotheses.',
      actionLabel: 'Run Sample Analysis Now',
      runAction: (app) => {
        app.navigate('interpreter');
        app.selectInterpreterSample('adire_grid', true);
      },
    },
    {
      step: 3,
      title: 'Step 3 — Generative Pattern Studio',
      section: 'studio',
      timing: '~1 min',
      script: 'Switch to the live Generative Pattern Engine. Every pattern uses deterministic seeds—adjust symmetry, density, or palettes in real time and export publication-grade PNG or crisp vector SVG without needing an AI key.',
      actionLabel: 'Generate Live Heritage Pattern',
      runAction: (app) => {
        app.navigate('studio');
        app.applyPatternPreset({
          patternType: 'grid_based',
          palette: 'indigo_cream',
          complexity: 'complex',
          symmetry: 'four_way',
          density: 6,
          shapeSize: 76,
          rotation: 0,
          repetition: 2,
          spacing: 8,
          seed: 'INNOVART-2027-LIVE',
        });
      },
    },
    {
      step: 4,
      title: 'Step 4 — Creative Remix Studio',
      section: 'remix',
      timing: '~1 min',
      script: 'Transfer our generated pattern directly into Remix Studio. Apply Terracotta-Gold color remapping, kaleidoscope radial symmetry, and drag the live Before/After split slider to reveal the transformation.',
      actionLabel: 'Transfer & Apply Remix',
      runAction: (app) => {
        app.sendCurrentPatternToRemix({
          colorMode: 'terracotta_gold',
          symmetryMode: 'kaleidoscope',
          geometricMode: 'diamond_tile',
          overlayMode: 'woven_grid',
          repeatCount: 2,
          rotation: 0,
          blendPatternType: 'none',
          blendOpacity: 20,
        });
      },
    },
    {
      step: 5,
      title: 'Step 5 — Accessibility & Tactile Relief',
      section: 'accessibility',
      timing: '~1 min',
      script: 'Art belongs to everyone. Activate high-contrast controls, play the live sentence-highlighted audio description, and inspect the Tactile-Ready Raised-Relief SVG blueprint + 3D heightmap export.',
      actionLabel: 'Open Tactile & Audio Studio',
      runAction: (app) => {
        app.sendCurrentPatternToAccessibility();
      },
    },
    {
      step: 6,
      title: 'Step 6 — Cultural Stories & Preservation',
      section: 'stories',
      timing: '~45 sec',
      script: 'Conclude in Cultural Stories: museum-referenced educational essays across West, East, Central, and Southern Africa—respecting cultural diversity, original artists, and transparent attribution.',
      actionLabel: 'Open Cultural Stories Archive',
      runAction: (app) => {
        app.navigate('stories');
      },
    },
  ];

  let currentStep = 0;
  let appRef = null;

  function init(app) {
    appRef = app;
    const launcher = document.getElementById('demo-guide-launcher');
    const drawer = document.getElementById('demo-guide-drawer');
    const closeBtn = document.getElementById('demo-guide-close');
    const prevBtn = document.getElementById('demo-guide-prev');
    const nextBtn = document.getElementById('demo-guide-next');
    const actionBtn = document.getElementById('demo-guide-action');
    const headerBtn = document.getElementById('btn-open-demo-guide');

    const openDrawer = () => {
      drawer?.classList.add('open');
      if (launcher) launcher.style.display = 'none';
      render();
    };
    const closeDrawer = () => {
      drawer?.classList.remove('open');
      if (launcher) launcher.style.display = '';
    };

    launcher?.addEventListener('click', openDrawer);
    headerBtn?.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', closeDrawer);

    prevBtn?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        render();
        STEPS[currentStep].runAction(appRef);
      }
    });

    nextBtn?.addEventListener('click', () => {
      if (currentStep < STEPS.length - 1) {
        currentStep++;
        render();
        STEPS[currentStep].runAction(appRef);
      } else {
        closeDrawer();
        window.MotifAPI.toast('InnovArt 2027 6-step demonstration complete!', 'success');
      }
    });

    actionBtn?.addEventListener('click', () => {
      STEPS[currentStep].runAction(appRef);
    });

    render();
  }

  function render() {
    const s = STEPS[currentStep];
    const titleEl = document.getElementById('demo-guide-title');
    const timingEl = document.getElementById('demo-guide-timing');
    const scriptEl = document.getElementById('demo-guide-script');
    const actionBtn = document.getElementById('demo-guide-action');
    const prevBtn = document.getElementById('demo-guide-prev');
    const nextBtn = document.getElementById('demo-guide-next');
    const dotsEl = document.getElementById('demo-step-dots');

    if (titleEl) titleEl.textContent = s.title;
    if (timingEl) timingEl.textContent = `${s.step} / ${STEPS.length} • ${s.timing}`;
    if (scriptEl) scriptEl.textContent = s.script;
    if (actionBtn) actionBtn.textContent = s.actionLabel;
    if (prevBtn) prevBtn.disabled = currentStep === 0;
    if (nextBtn) nextBtn.textContent = currentStep === STEPS.length - 1 ? 'Finish Demo' : 'Next Step →';

    if (dotsEl) {
      dotsEl.innerHTML = STEPS.map((st, idx) => `
        <button type="button" class="demo-step-dot ${idx === currentStep ? 'active' : idx < currentStep ? 'done' : ''}"
          aria-label="Go to ${st.title}" data-demo-idx="${idx}"></button>
      `).join('');
      dotsEl.querySelectorAll('[data-demo-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentStep = Number(btn.getAttribute('data-demo-idx'));
          render();
          if (appRef) STEPS[currentStep].runAction(appRef);
        });
      });
    }
  }

  return { init, STEPS };
})();
