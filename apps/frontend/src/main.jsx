/* global __EDITION__ */
import {useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import '@fontsource-variable/geist';
import './style.css';
import {seats,times,plan,readPlan,serviceState} from './plan.mjs';

gsap.registerPlugin(ScrollTrigger,useGSAP);
const edition=__EDITION__;
const storageKey='yuxiang-plan-v1';
const library=[
  {title:'午后的琴键',note:'原声钢琴 · 42 分钟',colour:'#eb7b4b',mark:'A'},
  {title:'森林的回声',note:'自然采录 · 36 分钟',colour:'#b5cc77',mark:'B'},
  {title:'蓝调夜行',note:'爵士三重奏 · 48 分钟',colour:'#91b3ca',mark:'C'}
];
function RecordPlayer(){
  return <div className="machine" role="img" aria-label="绿色唱机上转动的黑胶唱片">
    <div className="chassis">
      <div className="wheel">
        <div className="vinyl"></div>
        <div className="label"><span>余响</span><small>STEREO · 33⅓</small></div>
        <i className="pin"></i>
      </div>
      <div className="arm-base"><i></i><b></b></div>
      <div className="needle"></div><div className="knob"></div>
      <div className="power"></div><div className="print">YX &nbsp; / &nbsp; 01</div>
    </div>
  </div>;
}
function App(){
  const [state,setState]=useState('正在检查');
  const [chosen,setChosen]=useState(0);
  const [saved,setSaved]=useState(()=>readPlan(localStorage.getItem(storageKey)));
  const [seat,setSeat]=useState(saved?.seat||'B1');
  const [time,setTime]=useState(saved?.time||times[1]);
  const [storageFail,setStorageFail]=useState(false);
  const stage=useRef(null);
  const mode=import.meta.env.VITE_STATIC==='true';
  const check=async()=>{
    if(mode) {setState('静态预览');return;}
    setState('正在检查');
    try {
      const [h,a]=await Promise.all(['/health','/api/hello'].map(url=>fetch(url,{cache:'no-store',signal:AbortSignal.timeout(4500)})));
      if(!h.ok || !a.ok) throw new Error('status');
      setState(serviceState(await h.text(),await a.json(),edition.commit));
    } catch {setState('服务检查未通过');}
  };
  useEffect(()=>{check();},[]);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)',()=>{
      gsap.fromTo('.set-art',{scale:.92},{scale:1,scrollTrigger:{trigger:'.library',start:'top 95%',end:'top 26%',scrub:true}});
      ScrollTrigger.create({trigger:'.selection',start:'top 15%',end:'bottom 58%',pin:'.selection h2',pinSpacing:false});
    });
    return ()=>mm.revert();
  },{scope:stage});
  function save(){
    const next=plan(time,seat);
    try{localStorage.setItem(storageKey,JSON.stringify(next));setSaved(next);setStorageFail(false);}
    catch{setStorageFail(true);}
  }
  function clear(){
    localStorage.removeItem(storageKey);
    setSaved(null);
  }
  return <div ref={stage}>
    <header className="nav wrap" id="top">
      <a className="brand" href="#top"><img src="./icon.svg" alt="" width="37" height="37"/><span>余响唱片室<small>YUXIANG RECORDS</small></span></a>
      <nav><a href="#collection">本周选片</a><a href="#plan">试听计划</a></nav>
      <aside><button className={'status '+(state==='服务正常'?'good':'')} onClick={check} title="重新检查服务"><i></i>{state}</button>
      <span className="version">v{edition.version} · {edition.commit.slice(0,7)}</span></aside>
    </header>
    <main className="overflow-x-hidden w-full max-w-full">
      <section className="hero wrap">
        <div className="words">
          <div className="artist"><i></i>本周主打 &nbsp; / &nbsp; {edition.session}</div>
          <h1 className="max-w-5xl">给耳朵<span className="wave" aria-hidden="true"><svg viewBox="0 0 106 42"><path d="M0 21 Q8 5 16 21 T32 21 T48 21 T64 21 T80 21 T96 21 T112 21" fill="none" stroke="currentColor" strokeWidth="3.3"/></svg></span><br/>留一面时间</h1>
          <p>{edition.slogan}</p>
          <div className="links"><a className="cta" href="#plan">选个试听位 <b>↗</b></a><a className="text" href="#collection">查看选片 <b>↓</b></a></div>
        </div>
        <RecordPlayer/>
      </section>
      <div className="ribbon" aria-hidden="true"><div>{[0,1,2,3].map(i=><span key={i}>SIDE A&nbsp;/&nbsp;原声钢琴&nbsp;&nbsp; ✳ &nbsp;&nbsp;SIDE B&nbsp;/&nbsp;自然采录&nbsp;&nbsp; ✳ &nbsp;&nbsp;SIDE C&nbsp;/&nbsp;夜间爵士&nbsp;&nbsp; ✳&nbsp;&nbsp;</span>)}</div></div>
      <section className="library wrap" id="collection">
        <h2>本周选片</h2><p>选择一张唱片，查看试听内容。</p>
        <div className="albums">{library.map((a,i)=>
          <button key={a.mark} style={{'--sleeve':a.colour}} className={chosen===i?'open':''} aria-expanded={chosen===i} onClick={()=>setChosen(i)}>
            <div className="set-art"><em>{a.mark}</em></div><strong>{a.title}</strong>{chosen===i && <span>{a.note}</span>}
          </button>)}</div>
      </section>
      <section id="plan" className="selection wrap">
        <div><h2>试听计划</h2></div>
        <div className="composer">
          <h3>选择场次</h3>
          <div className="times">{times.map(t=><button key={t} aria-pressed={time===t} onClick={()=>setTime(t)}>{t}</button>)}</div>
          <h3>选择座位</h3><div className="stereo">左声道&nbsp;—————————&nbsp;右声道</div>
          <div className="seats grid-flow-dense">{seats.map(s=><button key={s} aria-pressed={seat===s} onClick={()=>setSeat(s)}>{s}</button>)}</div>
          <button className="cta" onClick={save}>保存试听计划 <b>↗</b></button>
          <p>仅保存在此浏览器，供实验演示，不会发起真实预约。</p>
          <div aria-live="polite">{saved&&<div className="saved">已保存&nbsp;{saved.time} · {saved.seat} <button onClick={clear}>清除</button></div>}
          {storageFail&&'浏览器未允许保存，请检查本地存储设置。'}</div>
        </div>
      </section>
    </main>
    <footer><div className="wrap"><strong>余响唱片室</strong><span>v{edition.version} / {edition.commit.slice(0,12)}</span><a href="#top">回到顶部 ↑</a></div></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
