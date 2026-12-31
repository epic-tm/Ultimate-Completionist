/* V5 visual and keyboard enhancement. Existing profile.js retains ownership of tab state and rendering. */
(() => {
  const tabs = document.querySelector('#profile #pTabs');
  const panel = document.querySelector('#profile #pContent');
  if (!tabs || !panel || tabs.classList.contains('v5Tabs')) return;
  const buttons = [...tabs.querySelectorAll(':scope > button')];
  if (buttons.length !== 3) return;
  const names = ['Main','Completionist','Activity'];
  const div = (cls, parent, tag='div') => {
    const node = document.createElement(tag);node.className=cls;parent.append(node);return node;
  };
  tabs.classList.add('v5Tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Profile sections');
  panel.setAttribute('role','tabpanel');
  const mechanism = div('v5Mechanism',tabs);mechanism.setAttribute('aria-hidden','true');
  div('v5Plate',div('v5PlateArea',mechanism));
  div('v5Separator',mechanism);div('v5Separator v5Second',mechanism);
  div('v5Indicator',div('v5Track',mechanism));
  // Absolute decorative child must not become a grid track.
  buttons.forEach((button,index) => {
    button.id='v5ProfileTab'+index;button.setAttribute('role','tab');button.setAttribute('aria-label',names[index]);
    button.setAttribute('aria-controls',panel.id);
    button.replaceChildren();
    div('v5Preview',button,'span').setAttribute('aria-hidden','true');
    const number=div('v5Number',button,'span');
    number.textContent=String(index+1).padStart(2,'0');number.setAttribute('aria-hidden','true');
    div('v5Label',button,'span').textContent=names[index];
  });
  const sync = () => {
    const index=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
    tabs.dataset.active=String(index);
    panel.setAttribute('aria-labelledby',buttons[index].id);
    buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});
  };
  // Native click handlers remain untouched; external Main/Activity links also update the state.
  new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  tabs.addEventListener('keydown',e=>{
    const i=buttons.indexOf(e.target);if(i<0)return;
    const target=({ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2})[e.key];
    if(target===undefined)return;
    e.preventDefault();buttons[target].click();buttons[target].focus({preventScroll:true});
  });
  sync();
})();
