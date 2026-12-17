"use strict";

globalThis.EnglishFlowLookupWindow = (sheet,{titlebar,moveHandle,resizeStart,resizeHandle,reset}) => {
  const key="sx-visit.english-flow.dictionary-window.v1";
  const inset=8;
  const minimumWidth=244;
  const minimumHeight=184;
  const viewport=window.visualViewport;
  const fields=["x","y","width","height"];
  let preferred=null;

  try {
    const value=JSON.parse(localStorage.getItem(key));
    if(value&&fields.every(field=>Number.isFinite(value[field]))&&value.width>0&&value.height>0)preferred=value;
  } catch {
    // The window remains adjustable with storage unavailable.
  }

  function bounds() {
    const root=document.documentElement;
    const x=(viewport?.offsetLeft??0)+inset;
    const y=(viewport?.offsetTop??0)+inset;
    return {x,y,width:Math.max(1,(viewport?.width??root.clientWidth)-2*inset),
      height:Math.max(1,(viewport?.height??root.clientHeight)-2*inset)};
  }

  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

  function fit(rect,area) {
    const width=clamp(rect.width,minimumWidth,area.width);
    const height=clamp(rect.height,minimumHeight,area.height);
    return {x:clamp(rect.x,area.x,area.x+area.width-width),y:clamp(rect.y,area.y,area.y+area.height-height),width,height};
  }

  function paint(rect) {
    sheet.dataset.positioned="true";
    for (const [property,value] of Object.entries({left:rect.x,top:rect.y,width:rect.width,height:rect.height})) {
      sheet.style[property]=Math.round(value)+"px";
    }
  }

  function persist(rect) {
    preferred=rect;
    try {
      if(rect)localStorage.setItem(key,JSON.stringify(rect));
      else localStorage.removeItem(key);
    } catch {
      // Keep the preferred geometry until this page closes.
    }
  }

  function restore() {
    if(sheet.hidden||!preferred)return;
    paint(fit(preferred,bounds()));
  }

  function adjust(kind,start,dx,dy) {
    const area=bounds();
    const rect=fit(start,area);
    if(kind==="move"){
      rect.x+=dx;
      rect.y+=dy;
    }else if(kind==="size-start"){
      const right=rect.x+rect.width;
      const bottom=rect.y+rect.height;
      rect.x=clamp(rect.x+dx,area.x,right-Math.min(minimumWidth,area.width));
      rect.y=clamp(rect.y+dy,area.y,bottom-Math.min(minimumHeight,area.height));
      rect.width=right-rect.x;
      rect.height=bottom-rect.y;
    }else{
      rect.width=clamp(rect.width+dx,minimumWidth,area.x+area.width-rect.x);
      rect.height=clamp(rect.height+dy,minimumHeight,area.y+area.height-rect.y);
    }
    return fit(rect,area);
  }

  function bind(handle,keyHandle,kind) {
    let gesture;
    handle.addEventListener("pointerdown",event=>{
      if(event.button!==0||!event.isPrimary||gesture)return;
      if(kind==="move"){
        const control=event.target.closest("button");
        if(control&&control!==moveHandle)return;
      }
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      gesture={pointer:event.pointerId,x:event.clientX,y:event.clientY,rect:sheet.getBoundingClientRect()};
    });
    handle.addEventListener("pointermove",event=>{
      if(!gesture||gesture.pointer!==event.pointerId)return;
      const dx=event.clientX-gesture.x;
      const dy=event.clientY-gesture.y;
      if(!gesture.result&&Math.abs(dx)+Math.abs(dy)<3)return;
      gesture.result=adjust(kind,gesture.rect,dx,dy);
      paint(gesture.result);
    });
    function finish(event) {
      if(!gesture||gesture.pointer!==event.pointerId)return;
      if(gesture.result)persist(gesture.result);
      gesture=null;
    }
    handle.addEventListener("pointerup",finish);
    handle.addEventListener("pointercancel",finish);
    handle.addEventListener("lostpointercapture",finish);
    keyHandle.addEventListener("keydown",event=>{
      const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if(!direction)return;
      event.preventDefault();
      const amount=event.shiftKey?40:12;
      const rect=adjust(kind,sheet.getBoundingClientRect(),direction[0]*amount,direction[1]*amount);
      paint(rect);
      persist(rect);
    });
  }

  bind(titlebar,moveHandle,"move");
  bind(resizeStart,resizeStart,"size-start");
  bind(resizeHandle,resizeHandle,"size");
  reset.addEventListener("click",()=>{
    persist(null);
    delete sheet.dataset.positioned;
    for(const property of ["left","top","width","height"])sheet.style[property]="";
  });
  window.addEventListener("resize",restore);
  viewport?.addEventListener("resize",restore);
  viewport?.addEventListener("scroll",restore);
  return restore;
};
