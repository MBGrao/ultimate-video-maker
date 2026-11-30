import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, HEAD, BODY, MONO} from './brand';
import {DemoSlide} from './parts';

// GitHub social preview, 1280x640
export const Social: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 90% at 25% 20%, #6366f1 0%, ${C.indigo} 45%, #2e1f8f 100%)`}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.12) 2px, transparent 2px)', backgroundSize: '32px 32px', opacity: 0.45}} />
    <div style={{position: 'absolute', left: 72, top: 92, font: `700 132px/1 ${HEAD}`, letterSpacing: '-0.05em', color: '#fff'}}>/deck</div>
    <div style={{position: 'absolute', left: 76, top: 262, width: 520, font: `700 44px/1.15 ${HEAD}`, letterSpacing: '-0.02em', color: '#fff'}}>
      Website, repo or doc in. <span style={{color: C.amber}}>Editable PowerPoint out.</span>
    </div>
    <div style={{position: 'absolute', left: 76, top: 450, background: C.dark, borderRadius: 12, padding: '14px 20px', font: `400 19px ${MONO}`, color: '#fff', border: '1px solid rgba(255,255,255,.18)'}}>
      <span style={{color: C.amber}}>$ </span>npx skills add MBGrao/deck-skill --skill deck
    </div>
    <div style={{position: 'absolute', left: 78, top: 548, font: `400 22px ${BODY}`, color: 'rgba(255,255,255,.82)'}}>Free · MIT · Claude Code &amp; Codex · github.com/MBGrao/deck-skill</div>
    <div style={{position: 'absolute', left: 690, top: 178, width: 544, height: 306, transform: 'rotate(-3deg)', borderRadius: 14, overflow: 'hidden', boxShadow: '0 40px 80px -24px rgba(0,0,0,.55)', outline: '1px solid rgba(255,255,255,.4)'}}>
      <div style={{width: 1280, height: 720, transform: 'scale(0.425)', transformOrigin: '0 0'}}>
        <DemoSlide v2026={4} title={<>Revenue <span style={{color: C.indigo}}>quadrupled</span> since 2023</>} stat="4×" chartSel={1} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 905, top: 128, whiteSpace: 'nowrap', transform: 'rotate(-3deg)', background: C.ok, color: '#04241a', font: `700 24px ${HEAD}`, padding: '10px 18px', borderRadius: 999, boxShadow: '0 14px 30px -12px rgba(0,0,0,.5)'}}>✓ native, editable .pptx</div>
  </AbsoluteFill>
);
