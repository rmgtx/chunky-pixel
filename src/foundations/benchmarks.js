(() => {
  const get = id => document.getElementById('bm-' + id);
  const days = ['Thu', 'Fri', 'Sat', 'Sun'];
  const fullDay = {Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday'};
  const hours = ['5 PM', '6 PM', '7 PM'];
  const showId = (day, time) => venueShows.find(s => s.day === day && s.time === time).id;
  const percent = rate => rate.toFixed(1) + '%';
  const counts = row => row.arrived.toLocaleString('en-US') + ' of ' + row.eligible.toLocaleString('en-US');
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = t => t * t * (3 - 2 * t);
  const trace = tokens['chart.inactive'];
  const ivory = tokens['night.ink'];
  const light = tokens['chart.highlight'];

  function dot(plot, x, y, radius, color) {
    const node = svg('circle', {cx: x, cy: y, r: radius, fill: color});
    plot.append(node);
    return node;
  }

  // Defer each reveal until its card is visible. Settle offscreen scenes
  // and reduced motion on the same final geometry.
  function scene(card, draw, duration) {
    let visible = false;
    let pending = false;
    let frame = 0;
    let start;
    function finish() {
      cancelAnimationFrame(frame);
      frame = 0;
      pending = false;
      draw(1);
    }
    function tick(now) {
      start ??= now;
      const t = clamp((now - start) / duration);
      draw(t);
      frame = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    function startIfVisible() {
      if (motionPref.matches) return finish();
      if (!visible || document.hidden) {
        if (frame) finish();
        return;
      }
      if (pending) {
        pending = false;
        start = null;
        frame = requestAnimationFrame(tick);
      }
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      startIfVisible();
    }).observe(card);
    motionPref.addEventListener('change', startIfVisible);
    document.addEventListener('visibilitychange', startIfVisible);
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      pending = true;
      if (!motionPref.matches) draw(0);
      startIfVisible();
    };
  }

  // The ink column is the pooled rate. A horizontal step equals one point.
  const field = [];
  for (let x = -25; x <= 25; x++) {
    for (let y = -6; y <= 6; y++) {
      const node = dot(get('arrow'), 255 + x * 10, 65 + y * 10, 1.55, trace);
      if (x === 0) {
        node.setAttribute('r', 4.2 - Math.max(0, Math.abs(y) - 4) * .85);
        node.setAttribute('fill', ink);
      } else {
        field.push({node, x, y: Math.abs(y), amount: 0, fill: trace});
      }
    }
  }
  let gapEnd = 0;
  let gapStart = 0;
  let currentGap = 0;
  function drawGap(t) {
    // Reverse direction through zero. Only the moving tip and the distance
    // between the previous and new endpoints need to change.
    const end = t === 1 ? gapEnd : gapStart + (gapEnd - gapStart) * ease(t);
    currentGap = end;
    const head = Math.min(4, Math.max(1, Math.floor(Math.abs(end) / 2)));
    for (const slot of field) {
      const {node, x, y} = slot;
      const behind = Math.abs(end) - Math.abs(x);
      const shaft = y === 0 || (y === 1 && behind >= .5);
      const tip = y <= head && behind >= y - .5 && behind <= head + .5;
      const across = shaft || tip;
      const amount = x * end > 0 && across ? clamp(behind + 1) : 0;
      const color = t < 1 && behind < 1 ? light : orange;
      const fill = amount > 0 ? color : trace;
      if (amount === slot.amount && fill === slot.fill) continue;
      slot.amount = amount;
      slot.fill = fill;
      node.setAttribute('fill', fill);
      node.setAttribute('r', 1.55 + amount * 2.75);
    }
  }
  const moveGap = scene(get('gap'), drawGap, 1100);

  // Each lane gets a continuous observation. Leave a clear space around
  // its largest radius, including when the phone grid has fewer columns.
  let report;
  let previous;
  let dayIndex = 1;
  let timeIndex = 2;
  const lanes = days.map((day, index) => {
    const button = document.createElement('button');
    const label = document.createElement('span');
    label.textContent = day;
    const plot = svg('svg', {class: 'graph', 'aria-hidden': true});
    const value = document.createElement('span');
    button.append(label, plot, value);
    button.onclick = () => {
      choose(get('days'), index);
      select(index, timeIndex);
    };
    get('lanes').append(button);
    return {button, plot, value, day};
  });
  // The entire fixture fits this fixed window, including the two closest peers.
  const rangeMin = 45;
  const rangeMax = 85;
  let laneWidth = 0;
  let rangeProgress = 0;
  function buildLanes() {
    laneWidth = Math.round(lanes[0].plot.getBoundingClientRect().width);
    if (!laneWidth) return;
    const steps = Math.max(2, Math.floor((laneWidth - 24) / 10));
    const position = rate => 12 + (rate - rangeMin) / (rangeMax - rangeMin) * (laneWidth - 24);
    const half = Math.max(1, (report.high.rate - report.low.rate) / 2);
    for (const lane of lanes) {
      const {plot, day} = lane;
      const row = [report.selected, ...report.peers].find(item => item.day === day);
      lane.active = day === report.selected.day;
      const x = position(row.rate);
      plot.replaceChildren();
      plot.setAttribute('viewBox', '0 0 ' + laneWidth + ' 50');
      lane.dots = [];
      for (let i = 0; i <= steps; i++) {
        const rate = rangeMin + (rangeMax - rangeMin) * i / steps;
        const cx = position(rate);
        const before = previous && rate >= previous.low.rate && rate <= previous.high.rate;
        const after = rate >= report.low.rate && rate <= report.high.rate;
        const edge = Math.min(Math.abs(rate - report.low.rate), Math.abs(rate - report.high.rate));
        const delay = .42 * Math.min(1, edge / half);
        for (const cy of [5, 15, 25, 35, 45]) {
          if (Math.hypot(x - cx, 25 - cy) < (lane.active ? 16 : 12)) continue;
          const node = dot(plot, cx, cy, 1.7, tokens['night.grid']);
          if (before || after) lane.dots.push({node, before: Boolean(before), after, delay});
        }
      }
      lane.mark = dot(plot, x, 25, 6.5, lane.active ? orange : ivory);
      if (lane.active) dot(plot, x, 25, 3.5, tokens['night.paper']);
    }
  }
  function drawRange(t) {
    rangeProgress = t;
    for (const lane of lanes) {
      if (!lane.mark) continue;
      for (const slot of lane.dots) {
        const {node, before, after, delay} = slot;
        const phase = ease(clamp((t - delay) / .32));
        const amount = Number(before) + (Number(after) - Number(before)) * phase;
        if (slot.amount === amount) continue;
        slot.amount = amount;
        node.setAttribute('r', 1.7 + 2.65 * amount);
        node.setAttribute('fill', amount > 0 ? tokens['night.sub'] : tokens['night.grid']);
        node.setAttribute('opacity', amount > 0 ? .22 + .28 * amount : 1);
      }
      const focus = ease(clamp((t - .65) / .35));
      lane.mark.setAttribute('r', lane.active ? 6.5 + 4 * focus : 6.5);
    }
  }
  const moveRange = scene(get('range'), drawRange, 1150);
  new ResizeObserver(() => {
    if (laneWidth === Math.round(lanes[0].plot.getBoundingClientRect().width)) return;
    buildLanes();
    drawRange(rangeProgress);
  }).observe(lanes[0].button);

  function select(day, hour) {
    if (report && day === dayIndex && hour === timeIndex) return;
    dayIndex = day;
    timeIndex = hour;
    previous = report;
    const id = showId(days[day], hours[hour]);
    report = benchmarkReport(venueShows, id, id);
    const {selected, reference, gap, low, high, peers} = report;
    const night = fullDay[selected.day];
    const sign = gap === 0 ? '' : gap < 0 ? '−' : '+';
    get('delta').textContent = sign + Math.abs(gap).toFixed(1);
    get('claim').textContent = night + ' at ' + selected.time + ' vs. the other three nights combined.';
    get('selected').textContent = night + ' · ' + selected.time;
    get('rate').textContent = percent(selected.rate);
    get('count').textContent = counts(selected);
    get('peer-rate').textContent = percent(reference.rate);
    get('peer-count').textContent = counts(reference);
    get('span').textContent = percent(low.rate) + '–' + percent(high.rate);
    const position = selected.rate > high.rate ? 'above' : selected.rate < low.rate ? 'below' : 'inside';
    get('position').textContent = night + ' falls ' + position + ' the ' + selected.time + ' range.';
    for (const lane of lanes) {
      const row = [selected, ...peers].find(item => item.day === lane.day);
      lane.value.textContent = percent(row.rate);
      lane.button.setAttribute('aria-pressed', String(selected.id === row.id));
      lane.button.setAttribute('aria-label', fullDay[row.day] + ' ' + row.time + ', ' + percent(row.rate) + ', ' + counts(row));
    }
    gapStart = currentGap;
    gapEnd = Math.round(gap);
    buildLanes();
    moveGap();
    moveRange();
  }
  wire(get('days'), index => select(index, timeIndex));
  wire(get('times'), index => select(dayIndex, index));
  select(dayIndex, timeIndex);

  // Each fan has exactly 50 positions, traversed by angle across the tiers.
  // Matching seats resolve together, then the unmatched seats turn orange.
  const shows = [...get('pair').querySelectorAll('.bm-show')].map((container, index) => {
    const picker = container.querySelector('select');
    for (const show of venueShows) picker.add(new Option(show.day + ' · ' + show.time, show.id));
    picker.value = showId('Sat', index ? '7 PM' : '6 PM');
    picker.onchange = compare;
    const plot = container.querySelector('svg');
    const seats = [];
    for (const [tier, size] of [12, 16, 22].entries()) {
      const radius = 58 + tier * 25;
      for (let i = 0; i < size; i++) {
        const angle = Math.PI * (i + .5) / size;
        const x = 120 - radius * Math.cos(angle);
        const y = 121 - radius * Math.sin(angle);
        seats.push({angle, node: dot(plot, x, y, 3, trace)});
      }
    }
    seats.sort((a, b) => a.angle - b.angle);
    return {container, picker, seats, total: 0};
  });
  let common = 0;

  function drawPair(t) {
    for (const show of shows) {
      const {seats, total, before, digits} = show;
      seats.forEach(({node}, i) => {
        const entering = i >= before && i < total;
        const leaving = i >= total && i < before;
        const order = entering ? i - before : before - i - 1;
        const travel = order / Math.max(1, Math.abs(total - before));
        const phase = ease(clamp((t - .64 * travel) / .22));
        const fill = entering ? phase : leaving ? 1 - phase : Number(i < total);
        const distinct = i >= common;
        const color = distinct ? orange : ink;
        node.setAttribute('fill', fill === 0 ? trace : fill < 1 ? light : color);
        node.setAttribute('r', 3 + fill * 3.6);
      });
      const same = shows[0].total === shows[1].total;
      const emphasis = Math.sin(Math.PI * clamp((t - .66) / .34));
      digits.style.backgroundColor = same && t < 1
        ? 'color-mix(in srgb, var(--cp-chart-echo) ' + (100 * emphasis) + '%, transparent)' : '';
    }
  }
  const moveSeats = scene(get('pair'), drawPair, 1420);
  function compare() {
    const pair = benchmarkReport(venueShows, shows[0].picker.value, shows[1].picker.value);
    const rows = [pair.selected, pair.other];
    const winner = pair.difference > 0 ? rows[0] : rows[1];
    get('distance').textContent = Math.abs(pair.difference).toFixed(2);
    get('verdict').textContent = pair.difference === 0
      ? 'Both shows had the same turnout rate.'
      : fullDay[winner.day] + ' at ' + winner.time + ' had higher turnout.';
    for (const [index, show] of shows.entries()) {
      const {container, picker} = show;
      const row = rows[index];
      for (const option of picker.options) option.disabled = option.value === rows[1 - index].id;
      picker.dispatchEvent(new Event('cp-sync'));
      const [whole, decimal] = row.rate.toFixed(2).split('.');
      show.digits = document.createElement('span');
      show.digits.textContent = decimal;
      container.querySelector('strong').replaceChildren(whole + '.', show.digits, '%');
      container.querySelector('small').textContent = counts(row);
      show.before = show.total;
      show.total = Math.round(row.rate / 2);
    }
    common = Math.min(shows[0].total, shows[1].total);
    const difference = Math.abs(shows[0].total - shows[1].total);
    if (difference) {
      get('rounding').textContent = 'Each dot represents two percentage points. Orange marks the difference after rounding.';
    } else {
      get('rounding').textContent = 'Both round to ' + common + ' of 50 dots.'
        + (pair.difference ? ' The decimals show the difference.' : '');
    }
    moveSeats();
  }
  compare();
})();
