/* V5 visual and keyboard enhancement. Profile.js retains ownership of tab state. */
(() => {
 const tabs=document.querySelector('#profile #pTabs'),panel=document.querySelector('#profile #pContent');if(!tabs||!panel||tabs.classList.contains('v5Tabs'))return;
 const div=(cls,parent,tag='div')=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e};
 tabs.classList.add('v5Tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Profile sections');panel.setAttribute('role','tabpanel');
 const mechanism=div('v5Mechanism',tabs);mechanism.setAttribute('aria-hidden','true');div('v5Plate',div('v5PlateArea',mechanism));div('v5Separator',mechanism);div('v5Separator v5Second',mechanism);const third=div('v5Separator v5Third',mechanism);div('v5Indicator',div('v5Track',mechanism));
 let buttons=[];
 const sync=()=>{const index=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));if(!buttons[index])return;tabs.dataset.active=String(index);panel.setAttribute('aria-labelledby',buttons[index].id);buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1})};
 const rebuild=()=>{buttons=[...tabs.querySelectorAll(':scope > button')];tabs.dataset.count=String(buttons.length);third.hidden=buttons.length!==4;buttons.forEach((b,i)=>{const name=b.dataset.sectionLabel||b.getAttribute('aria-label')||b.textContent;b.dataset.sectionLabel=name;b.id='v5ProfileTab'+i;b.setAttribute('role','tab');b.setAttribute('aria-label',name);b.setAttribute('aria-controls',panel.id);if(!b.querySelector('.v5Label')){b.replaceChildren();div('v5Preview',b,'span').setAttribute('aria-hidden','true');div('v5Number',b,'span').setAttribute('aria-hidden','true');div('v5Label',b,'span').textContent=name}b.querySelector('.v5Number').textContent=String(i+1).padStart(2,'0')});sync()};
 new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});tabs.addEventListener('uc:profile-tabs',rebuild);
 tabs.addEventListener('keydown',e=>{const i=buttons.indexOf(e.target),n=buttons.length;if(i<0||!n)return;const t=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key];if(t===undefined)return;e.preventDefault();buttons[t].click();buttons[t].focus({preventScroll:true})});rebuild();
})();
