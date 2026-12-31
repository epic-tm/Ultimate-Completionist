/* V4 universal player chassis. Decorative hardware never handles input. */
(() => {
  const scroll = document.querySelector('#profile #pScroll');
  if (!scroll || scroll.querySelector('.v4Chassis')) return;
  const content = [...scroll.children];
  const pageHeader = scroll.closest('section')?.querySelector(':scope > header');
  const el = (tag, cls, parent, text = '') => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  };
  const hardware = (cls, parent) => {
    const node = el('div', cls, parent);
    node.setAttribute('aria-hidden', 'true');
    return node;
  };
  const slots = (parent, count, cls) => {
    const row = el('span', cls, parent);
    for (let i = 0; i < count; i++) el('i', '', row);
    return row;
  };
  const shell = el('div', 'v4Chassis', scroll);
  hardware('v4RearVent', shell).append(...Array.from({ length: 10 }, () => document.createElement('i')));
  const top = el('div', 'v4CasingTop', shell);
  const plate = el('div', 'v4BrandPlate', top);
  const brand = el('span', 'v4BrandIdentity', plate);
  brand.setAttribute('aria-hidden', 'true');
  el('span', 'v4Wordmark', brand, 'UC');
  const label = el('span', 'v4BrandLabel', brand);
  el('span', '', label, 'ULTIMATE'); el('span', '', label, 'COMPLETIONIST');
  // Reuse the original controls and event targets: no duplicate Back/Members.
  if (pageHeader) {
    pageHeader.classList.add('v4PageControl');
    plate.append(pageHeader);
  }
  const sockets = el('span', 'v4TwinSockets', plate);
  sockets.setAttribute('aria-hidden', 'true');
  el('i', '', sockets); el('i', '', sockets);
  el('i', 'v4Screw', plate).setAttribute('aria-hidden', 'true');
  const console = hardware('v4UpperConsole', top);
  slots(console, 7, 'v4UpperSlots');
  const insertRow = el('div', 'v4UpperInsertRow', console);
  el('i', 'v4AccentInsert', insertRow);
  el('i', 'v4BrushedInsert', insertRow);
  const left = hardware('v4SideLeft', shell);
  const grip = el('div', 'v4LeftGrip', left);
  el('span', 'v4GripRecess', grip); el('i', 'v4AccentInsert', grip);
  slots(left, 9, 'v4SideSlots');
  const display = el('div', 'v4Display', shell);
  content.forEach(node => display.append(node));
  const right = hardware('v4SideRight', shell);
  const sidePlate = el('div', 'v4SidePlate', right);
  el('span', 'v4SidePlateLabel', sidePlate, 'HUMAN POTENTIAL SYSTEM');
  el('i', 'v4Screw', sidePlate);
  el('i', 'v4RubberGrip', right);
  const bottom = hardware('v4CasingBottom', shell);
  el('i', 'v4Screw', bottom);
  slots(bottom, 16, 'v4LowerSlots');
  el('i', 'v4LowerChannel', bottom);
  el('i', 'v4LowerSocket', bottom);
  el('i', 'v4Screw', bottom);
  hardware('v4LowerConnector', shell);
})();
