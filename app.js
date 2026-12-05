document.addEventListener('DOMContentLoaded', async () => {
  const viewport = document.getElementById('timeline-viewport');
  const nodesContainer = document.getElementById('nodes-container');
  const arrowsSvg = document.getElementById('arrows-svg');
  const slider = document.getElementById('timeline-slider');
  const searchInput = document.getElementById('search-input');

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  const COL_SPACING = 540;
  const START_X = 70;
  const LANE_Y = [40, 360, 680];
  const NODE_WIDTH = 310;

  const fallbackTheories = [
    {
      id: 'humoral',
      title: 'Humoral Theory',
      theorist: 'Hippocrates',
      era: '400 B.C.',
      column: 0,
      lane: 1,
      status: 'Origin',
      summary:
        'Hippocrates proposed that health depends on a balance of four vital bodily fluids rather than supernatural curses. Illness occurs when one fluid becomes too high or too low.',
      medicalTerms: [
        { term: 'Four Humors', definition: 'Blood, phlegm, yellow bile, and black bile—the four liquids ancient physicians believed governed health.' },
        { term: 'Homeostasis', definition: 'The internal balance of bodily systems required to stay healthy.' }
      ],
      nextIds: ['galen-anatomy', 'miasma', 'astrological']
    },
    {
      id: 'galen-anatomy',
      title: 'Anatomical Dogma',
      theorist: 'Galen',
      era: '160 A.D.',
      column: 1,
      lane: 0,
      status: 'Split',
      summary:
        'Galen mapped human organs by dissecting animals and taught that blood was constantly produced by the liver and consumed like fuel. His writings dominated Western medicine for over 1,300 years.',
      medicalTerms: [
        { term: 'Pneuma', definition: 'Vital spirits Galen believed were carried through arteries to give the body life and heat.' }
      ],
      nextIds: ['pulmonary', 'vesalius']
    },
    {
      id: 'miasma',
      title: '"Bad Air" Theory',
      theorist: 'Hippocrates & Roman Scholars',
      era: '400 B.C. – 1800s',
      column: 1,
      lane: 1,
      status: 'Split',
      summary:
        'Physicians believed diseases like cholera and the plague were caused by breathing in poisonous, foul-smelling mist ("miasma") rising from rotting waste and swamps.',
      medicalTerms: [
        { term: 'Miasma', definition: 'A noxious form of "bad air" or foul vapor thought to carry infectious illness.' }
      ],
      nextIds: ['seeds-of-disease']
    },
    {
      id: 'astrological',
      title: 'Astrological Medicine',
      theorist: 'Paracelsus & Medieval Scholars',
      era: '1200 – 1530 A.D.',
      column: 1,
      lane: 2,
      status: 'Split',
      summary:
        'Medieval doctors linked star alignments to organs, until Paracelsus challenged tradition by arguing the body works like a chemical laboratory treated with targeted minerals.',
      medicalTerms: [
        { term: 'Iatrochemistry', definition: 'An early branch of medicine combining chemistry and alchemy to treat disease with chemical compounds.' }
      ],
      nextIds: ['cellular-pathology']
    },
    {
      id: 'pulmonary',
      title: 'Pulmonary Circulation',
      theorist: 'Ibn al-Nafis',
      era: '1242 A.D.',
      column: 2,
      lane: 0,
      status: 'Evolved',
      summary:
        'Ibn al-Nafis disproved Galen’s claim that blood passed through invisible pores in the heart, showing blood travels from the right heart to the lungs to mix with air before returning to the left.',
      medicalTerms: [
        { term: 'Pulmonary Transit', definition: 'The movement of blood from the heart to the lungs to pick up oxygen and back to the heart.' }
      ],
      nextIds: ['harvey']
    },
    {
      id: 'vesalius',
      title: 'Empirical Human Anatomy',
      theorist: 'Andreas Vesalius',
      era: '1543 A.D.',
      column: 2,
      lane: 1,
      status: 'Evolved',
      summary:
        'By performing direct human dissections rather than relying on animal texts, Vesalius corrected over 200 errors in Galen’s anatomy and established observational anatomy.',
      medicalTerms: [
        { term: 'Dissection', definition: 'Careful anatomical examination of body structures to understand how organs connect and function.' }
      ],
      nextIds: ['harvey', 'cellular-pathology']
    },
    {
      id: 'seeds-of-disease',
      title: '"Seeds of Disease"',
      theorist: 'Girolamo Fracastoro',
      era: '1546 A.D.',
      column: 2,
      lane: 2,
      status: 'Evolved',
      summary:
        'Long before microscopes existed, Fracastoro proposed that epidemic diseases spread through tiny, invisible self-multiplying "seeds" passed by touch, objects, or air.',
      medicalTerms: [
        { term: 'Contagion', definition: 'The transmission of disease from one person to another through physical contact or particles.' }
      ],
      nextIds: ['germ-theory']
    },
    {
      id: 'harvey',
      title: 'Systemic Circulation',
      theorist: 'William Harvey',
      era: '1628 A.D.',
      column: 3,
      lane: 0,
      status: 'Merged',
      summary:
        'Combining Ibn al-Nafis’s lung pathway with Vesalius’s heart anatomy, Harvey proved the heart acts as a pump circulating blood in a continuous closed loop.',
      medicalTerms: [
        { term: 'Systemic Circulation', definition: 'The continuous loop carrying oxygenated blood from the heart to the body and returning deoxygenated blood.' }
      ],
      nextIds: ['modern-medicine']
    },
    {
      id: 'cellular-pathology',
      title: 'Cellular Pathology',
      theorist: 'Rudolf Virchow',
      era: '1858 A.D.',
      column: 3,
      lane: 1,
      status: 'Merged',
      summary:
        'Merging anatomy with microscopic science, Virchow showed that diseases arise from malfunction inside individual living cells rather than unbalanced fluids.',
      medicalTerms: [
        { term: 'Pathology', definition: 'The medical study of the structural and functional changes caused by disease.' }
      ],
      nextIds: ['modern-medicine']
    },
    {
      id: 'germ-theory',
      title: 'Germ Theory of Disease',
      theorist: 'Louis Pasteur & Robert Koch',
      era: '1860s – 1880s',
      column: 3,
      lane: 2,
      status: 'Evolved',
      summary:
        'Replacing Miasma theory and confirming Fracastoro’s "seeds," Pasteur and Koch proved under the microscope that specific bacteria and viruses cause specific infections.',
      medicalTerms: [
        { term: 'Pathogen', definition: 'A bacterium, virus, or other microorganism capable of causing disease.' }
      ],
      nextIds: ['modern-medicine']
    },
    {
      id: 'modern-medicine',
      title: 'Modern Evidence-Based Medicine',
      theorist: 'Modern Medical Community',
      era: 'Modern Era',
      column: 4,
      lane: 1,
      status: 'Modern',
      summary:
        'Today’s medical theory merges circulation, cellular pathology, germ theory, genetics, and clinical trials to diagnose and treat patients using rigorous scientific evidence.',
      medicalTerms: [
        { term: 'Evidence-Based Medicine', definition: 'Integrating the best clinical research with medical expertise and patient values.' }
      ],
      nextIds: []
    }
  ];

  let theories = fallbackTheories;

  try {
    const res = await fetch('/api/theories');
    const json = await res.json();
    if (Array.isArray(json.data) && json.data.length > 0) {
      theories = json.data;
    }
  } catch (err) {
    console.warn('Using built-in timeline dataset:', err.message);
  }

  renderTimeline(theories);

  function renderTimeline(list) {
    if (!nodesContainer || !arrowsSvg) return;

    nodesContainer.innerHTML = '';
    arrowsSvg.innerHTML = `
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#0f3d5e" />
        </marker>
      </defs>
    `;

    const coords = {};

    list.forEach((item) => {
      const col = Number(item.column) || 0;
      const lane = Number(item.lane) || 1;
      const x = START_X + col * COL_SPACING;
      const y = LANE_Y[lane] ?? LANE_Y[1];

      const el = document.createElement('div');
      el.className = 'node';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.dataset.id = item.id;

      el.innerHTML = `
        <div class="node-header">
          <span>${item.era}</span>
          <span>${item.status}</span>
        </div>
        <div class="node-title">${item.title}</div>
        <div class="node-theorist">— ${item.theorist}</div>
        <div class="node-text">${item.summary}</div>
        <div class="node-hint">Click for key medical terms →</div>
      `;

      el.addEventListener('click', () => openModal(item));
      nodesContainer.appendChild(el);

      const h = el.offsetHeight || 160;
      coords[item.id] = {
        leftX: x,
        rightX: x + NODE_WIDTH,
        centerY: y + h / 2
      };
    });

    list.forEach((item) => {
      const from = coords[item.id];
      if (!from || !Array.isArray(item.nextIds)) return;

      item.nextIds.forEach((nextId) => {
        const to = coords[nextId];
        if (!to) return;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const midX = (from.rightX + to.leftX) / 2;
        const d = `M ${from.rightX} ${from.centerY} C ${midX} ${from.centerY}, ${midX} ${to.centerY}, ${to.leftX - 5} ${to.centerY}`;

        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#0f3d5e');
        path.setAttribute('stroke-width', '2.5');
        path.setAttribute('marker-end', 'url(#arrow)');
        arrowsSvg.appendChild(path);
      });
    });
  }

  if (slider && viewport) {
    function syncSliderToScroll() {
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      viewport.scrollLeft = (slider.value / 100) * maxScroll;
    }

    slider.addEventListener('input', syncSliderToScroll);

    // Allow horizontal wheel / trackpad scroll to update the slider too
    viewport.addEventListener(
      'wheel',
      (e) => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (delta !== 0) {
          e.preventDefault();
          viewport.scrollLeft += delta;
          const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
          if (maxScroll > 0) {
            slider.value = Math.round((viewport.scrollLeft / maxScroll) * 100);
          }
        }
      },
      { passive: false }
    );
  }

  if (searchInput) {
    let searchLogTimer = null;
    let lastLoggedQuery = '';

    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim();
      const lowerQ = q.toLowerCase();
      const allNodes = document.querySelectorAll('.node');

      clearTimeout(searchLogTimer);

      if (!lowerQ) {
        allNodes.forEach((n) => n.classList.remove('dimmed', 'highlighted'));
        return;
      }

      let firstMatch = null;
      const matchedIds = [];

      theories.forEach((item) => {
        const el = document.querySelector(`.node[data-id="${item.id}"]`);
        if (!el) return;

        const match =
          (item.title || '').toLowerCase().includes(lowerQ) ||
          (item.theorist || '').toLowerCase().includes(lowerQ) ||
          (item.summary || '').toLowerCase().includes(lowerQ);

        if (match) {
          matchedIds.push(item.id);
          el.classList.remove('dimmed');
          el.classList.add('highlighted');
          if (!firstMatch) firstMatch = el;
        } else {
          el.classList.add('dimmed');
          el.classList.remove('highlighted');
        }
      });

      if (firstMatch) {
        firstMatch.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }

      // Log completed query to MongoDB after user pauses typing
      if (q.length >= 2) {
        searchLogTimer = setTimeout(async () => {
          const normalizedKey = `${lowerQ}::${matchedIds.join(',')}`;
          if (normalizedKey === lastLoggedQuery) return;
          lastLoggedQuery = normalizedKey;

          try {
            await fetch('/api/searches', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: q,
                matchCount: matchedIds.length,
                matchedIds
              })
            });
          } catch (err) {
            console.warn('Could not log search:', err.message);
          }
        }, 600);
      }
    });
  }

  function openModal(item) {
    if (!modalBackdrop || !modalBody) return;

    const termsHtml = (item.medicalTerms || [])
      .map((t) => `<p><strong>${t.term}:</strong> ${t.definition}</p>`)
      .join('');

    modalBody.innerHTML = `
      <h2>${item.title}</h2>
      <div class="modal-meta">${item.theorist} (${item.era})</div>
      <p class="modal-desc">${item.summary}</p>
      ${
        termsHtml
          ? `<div class="terms-box">
              <h3>Medical Terms Explained</h3>
              ${termsHtml}
            </div>`
          : ''
      }
    `;
    modalBackdrop.classList.add('open');
  }

  if (modalClose && modalBackdrop) {
    modalClose.addEventListener('click', () => modalBackdrop.classList.remove('open'));
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove('open');
    });
  }
});