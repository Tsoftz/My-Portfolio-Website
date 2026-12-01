import {useEffect,useState} from 'react';
import {useScrollProgress} from '../hooks/useMotion';
export default function Header(){
  const {scrolled,active}=useScrollProgress();
  const [clock,setClock]=useState('');
  useEffect(()=>{const tick=()=>setClock(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',hour:'2-digit',minute:'2-digit'}).format(new Date())+' WAT');tick();const timer=setInterval(tick,60000);return()=>clearInterval(timer);},[]);
  return <><div className="scroll-progress" aria-hidden="true"/><a className="skip" href="#main">Skip to content</a><header className="container topline"><a className="identity" href="#home" aria-label="Anthony Chiaka home"><span className="monogram" aria-hidden="true">ac.</span><strong>Anthony Chiaka</strong></a><span className="local-time">Nigeria <span className="time">{clock}</span></span></header><nav className={`nav ${scrolled?'is-scrolled':''}`} aria-label="Main navigation"><div className="nav-inner"><a href="#work" className={active==='work'?'active':''} aria-current={active==='work'?'location':undefined}>Work</a><a href="#about" className={active==='about'?'active':''} aria-current={active==='about'?'location':undefined}>About</a><a href="Anthony-Chiaka-Resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a><a href="#contact" className={`contact-link ${active==='contact'?'active':''}`} aria-current={active==='contact'?'location':undefined}>Let’s talk</a></div></nav></>;
}
