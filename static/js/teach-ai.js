/* A transparent supervised decision stump; no network calls except local photos/data. */
(function (global) {
  'use strict';
  const FEATURES = ['pointed', 'short'];
  function majority(rows) {
    return rows.filter(r => r.label === 1).length > rows.length / 2 ? 1 : 0;
  }
  function fit(rows) {
    if (!rows.length || !rows.some(r => r.label === 1) || !rows.some(r => r.label === 0)) {
      throw new Error('A lesson needs both cat and not-a-cat examples.');
    }
    return FEATURES.map(feature => {
      const leaves = [0, 1].map(value => majority(rows.filter(r => r[feature] === value)));
      const errors = rows.filter(r => leaves[r[feature]] !== r.label).length;
      return { feature, leaves, errors, count: rows.length };
    }).sort((a, b) => a.errors - b.errors || FEATURES.indexOf(a.feature) - FEATURES.indexOf(b.feature))[0];
  }
  const predict = (model, row) => model.leaves[row[model.feature]];
  const api = { fit, predict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.TeachAI = api;
  if (typeof document === 'undefined') return;

  const root = document.getElementById('teach-ai');
  if (!root) return;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nameOf = label => label ? 'Cat' : 'Not a cat';
  let photos, initial, surprises, repair, fresh, model, firstModel;
  let labels = {}, step = 0, tested = false;

  const rowOf = p => ({ pointed: p.ears === 'pointed' ? 1 : 0,
    short: p.shortFace === undefined ? (p.species === 'cat' ? 1 : 0) : Number(p.shortFace),
    label: labels[p.id] });
  const truth = p => p.species === 'cat' ? 1 : 0;
  const accuracy = (m, set) => set.filter(p => predict(m, rowOf(p)) === truth(p)).length;
  const active = () => step === 0 ? initial : repair;
  function rule(m) {
    const clue = m.feature === 'pointed' ? 'pointed ears' : 'a short muzzle';
    return `<div class="teach-rule"><span class="teach-note">The rule your labels taught</span><strong>${esc(clue)}? ${nameOf(m.leaves[1])}. Otherwise: ${nameOf(m.leaves[0])}.</strong><span class="teach-note">${m.count - m.errors} / ${m.count} teaching labels matched. This is practice, not an exam.</span></div>`;
  }
  function card(p, mode, index, m = model) {
    const selected = labels[p.id];
    const pred = m ? predict(m, rowOf(p)) : 0;
    const details = `<details><summary>Photo &amp; clues</summary><p>${esc(p.name)}. Human annotations: ${p.ears === 'pointed' ? 'pointed ears' : 'no pointed ears'}, ${rowOf(p).short ? 'short muzzle' : 'longer muzzle'}.</p><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Original photo &amp; credit</a></details>`;
    return `<div class="teach-card"><img src="${esc(p.url)}" alt="${mode === 'label' ? `Animal photo ${index + 1} to label. Use Photo & clues for a text description.` : esc(p.alt)}" width="600" height="450" loading="${index < 4 ? 'eager' : 'lazy'}"><div class="teach-card-body"><h3>${mode === 'label' ? `Photo ${index + 1}` : esc(p.name)}</h3>${mode === 'label' ? `<div class="teach-picks" role="group" aria-label="Label photo ${index + 1}"><button type="button" data-label="1" data-photo="${esc(p.id)}" aria-pressed="${selected === 1}">Cat</button><button type="button" data-label="0" data-photo="${esc(p.id)}" aria-pressed="${selected === 0}">Not a cat</button></div>` : mode === 'blind' ? '<p class="teach-note">Prediction sealed until the test.</p>' : `<p class="teach-verdict" data-correct="${pred === truth(p)}">${pred === truth(p) ? '✓' : '✕'} Model says: <strong>${nameOf(pred)}</strong></p><p class="teach-truth">Actually: ${esc(p.species)}.</p>`}${details}</div></div>`;
  }
  const grid = (set, mode, m) => `<div class="teach-grid">${set.map((p, i) => card(p, mode, i, m)).join('')}</div>`;
  function controls() {
    const count = active().filter(p => labels[p.id] !== undefined).length;
    return `<div class="teach-progress"><progress value="${count}" max="${active().length}" aria-label="Photos labeled"></progress><span id="teach-count">${count} / ${active().length} labeled</span></div><div class="teach-actions"><button class="teach-primary" type="button" data-action="train" ${count < active().length ? 'disabled' : ''}>${step === 0 ? 'Train my tiny model →' : 'Retrain with the better lesson →'}</button></div>`;
  }
  function render(focusHeading = false) {
    const names = ['Teach', 'Surprise test', 'Better examples', 'Fresh exam'];
    let body;
    if (step === 0) body = `<h2 tabindex="-1">01 · You are the teacher</h2><p>Label all six photographs. Do not overthink it: cat, or not a cat? Your choices really change the fitted rule.</p>${grid(initial, 'label')}${controls()}<p class="teach-note">Two clues are available: ears and muzzle. Both explain this carefully chosen starter album; ears win a tie.</p>`;
    if (step === 1) body = `<h2 tabindex="-1">02 · Now change the question</h2>${rule(model)}<p>Practice can look perfect when the examples all share the same shortcut. What happens with these two new faces?</p>${grid(surprises, tested ? 'result' : 'blind')}${tested ? `<p><strong>${accuracy(model, surprises)} / ${surprises.length} correct.</strong> ${model.feature === 'pointed' ? 'The model learned your ear shortcut, not the idea of a cat.' : 'Your labels led to a different rule. Inspect its notebook: the result is calculated, not scripted.'}</p><div class="teach-actions"><button type="button" class="teach-primary" data-action="repair">Give it a better lesson →</button></div>` : '<button type="button" class="teach-primary" data-action="test">Unseal the predictions →</button>'}`;
    if (step === 2) body = `<h2 tabindex="-1">03 · Change the lesson, not the learner</h2><p>A different folded-ear cat. A different fox. Label these two, and the model will reconsider both clues using <strong>all eight</strong> teaching examples. These are not the surprise-test photos.</p>${grid(repair, 'label')}${controls()}<p class="teach-note">More copies of the original examples would not break the coincidence. Different examples can.</p>`;
    if (step === 3) {
      const before = accuracy(firstModel, surprises), after = accuracy(model, surprises);
      body = `<h2 tabindex="-1">04 · A fresh exam, not a victory lap</h2>${rule(model)}<div class="teach-recap"><div><span>Earlier surprise test · before</span><b>${before} / ${surprises.length}</b></div><div><span>Same test · after</span><b>${after} / ${surprises.length}</b></div></div><p>That is the old test. These last two photos were kept out of both lessons. The model has never trained on their labels.</p>${grid(fresh, 'result')}<p><strong>Fresh-photo score: ${accuracy(model, fresh)} / ${fresh.length}.</strong> ${model.feature === 'short' ? 'It now pays attention to the muzzle. A better clue for this little album — not a universal definition of a cat.' : 'It still uses ears. That is allowed: check the labels you gave it and try another lesson.'}</p><p class="teach-note">A short-faced dog, an unusual angle or a wrong annotation can still fool it. Two new photos are a sanity check, not scientific validation.</p><div class="teach-rule"><span class="teach-note">Take this away</span><strong>A model can ace the examples and still learn the wrong lesson.</strong></div><div class="teach-actions"><button type="button" class="teach-primary" data-action="reset">Teach it again ↺</button><a href="#teach-notebook">How was this trained?</a></div>`;
    }
    root.innerHTML = `<ol class="teach-steps" aria-label="Experiment progress">${names.map((n, i) => `<li ${i === step ? 'aria-current="step"' : ''}>${i + 1}. ${n}</li>`).join('')}</ol>${body}<p id="teach-status" class="teach-status" role="status" aria-live="polite"></p>${step > 0 && step < 3 ? '<button type="button" data-action="reset">Start over</button>' : ''}`;
    if (focusHeading) root.querySelector('h2').focus({preventScroll: true});
  }
  root.addEventListener('click', event => {
    const pick = event.target.closest('button[data-label]');
    if (pick) {
      labels[pick.dataset.photo] = Number(pick.dataset.label);
      pick.closest('.teach-picks').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === pick ? 'true' : 'false'));
      const count = active().filter(p => labels[p.id] !== undefined).length;
      root.querySelector('progress').value = count;
      root.querySelector('#teach-count').textContent = `${count} / ${active().length} labeled`;
      root.querySelector('[data-action="train"]').disabled = count !== active().length;
      root.querySelector('#teach-status').textContent = `Photo labeled ${nameOf(Number(pick.dataset.label)).toLowerCase()}. ${count} of ${active().length} ready.`;
      return;
    }
    const action = event.target.closest('button[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'train') {
      try {
        const set = step === 0 ? initial : [...initial, ...repair];
        model = fit(set.map(rowOf));
        if (step === 0) { firstModel = model; step = 1; } else step = 3;
      } catch (error) { root.querySelector('#teach-status').textContent = error.message; return; }
    }
    if (action === 'test') tested = true;
    if (action === 'repair') step = 2;
    if (action === 'reset') { labels = {}; step = 0; model = null; firstModel = null; tested = false; }
    render(true);
    root.scrollIntoView({behavior: 'instant', block: 'start'});
  });

  async function init() {
    try {
      const response = await fetch('/img/blog/teach-ai/photos.json');
      if (!response.ok) throw new Error('Could not open the photo album.');
      const data = await response.json();
      photos = Array.isArray(data) ? data : data.photos;
      const cats = photos.filter(p => p.species === 'cat' && p.ears === 'pointed');
      const folded = photos.filter(p => p.species === 'cat' && p.ears === 'folded');
      const dogs = photos.filter(p => p.species === 'dog' && p.ears === 'floppy');
      const foxes = photos.filter(p => p.species === 'fox');
      if (cats.length < 4 || dogs.length < 3 || folded.length < 2 || foxes.length < 3) throw new Error('The photo album is incomplete.');
      initial = [cats[0], dogs[0], cats[1], dogs[1], dogs[2], cats[2]];
      surprises = [folded[0], foxes[0]];
      repair = [folded[1], foxes[1]];
      fresh = [cats[3], foxes[2]];
      const credits = document.getElementById('teach-credits');
      credits.innerHTML = photos.map(p => `<p class="teach-credit"><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a> · ${esc(p.author)} · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.license)}</a>. Resized and JPEG-compressed; the original photo license also applies to this copy.</p>`).join('');
      document.querySelector('.teach-method').id = 'teach-notebook';
      root.setAttribute('aria-busy', 'false');
      render();
    } catch (error) {
      root.setAttribute('aria-busy', 'false');
      root.innerHTML = '<p role="alert">The photo album could not load. Please reload to try again. You can still read the explanation below.</p>';
      console.error(error);
    }
  }
  init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
