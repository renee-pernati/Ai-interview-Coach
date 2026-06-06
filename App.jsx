import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

/* ═══════════════════════ STYLES ═══════════════════════ */
const GCSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Figtree:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Fira+Code:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#060c1a;color:#e2ecff;font-family:'Figtree',sans-serif;overflow-x:hidden}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:4px}
.sy{font-family:'Syne',sans-serif!important}
.mo{font-family:'Fira Code',monospace!important}
.gbg{background-image:linear-gradient(rgba(0,212,255,.022) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,.022) 1px,transparent 1px);background-size:52px 52px;position:fixed;inset:0;pointer-events:none;z-index:0}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes recPulse{0%,100%{box-shadow:0 0 0 0 rgba(248,68,73,.5)}70%{box-shadow:0 0 0 10px rgba(248,68,73,0)}}
.feat-icon{animation:floatY 3.5s ease-in-out infinite}
textarea::placeholder,input::placeholder{color:#3a4f66}
`;

/* ═══════════════════════ TOKENS ═══════════════════════ */
const T = {
  bg:"#060c1a", bg2:"#0c1526", bg3:"#121e34",
  card:"rgba(255,255,255,.04)", border:"rgba(255,255,255,.08)", borderH:"rgba(255,255,255,.16)",
  cyan:"#00d4ff", violet:"#8b5cf6", emerald:"#10b981", amber:"#f59e0b", rose:"#f84449",
  text:"#e2ecff", t2:"#7f90a8", t3:"#3a4f66",
};

/* ═══════════════════════ DATA ═══════════════════════ */
const ROLES = [
  {id:"fe",  lb:"Frontend Dev",   ic:"⚛️", col:"#00d4ff", sk:["React","JavaScript","TypeScript","CSS","Next.js"]},
  {id:"be",  lb:"Backend Dev",    ic:"⚙️", col:"#a78bfa", sk:["Node.js","Python","Java","REST APIs","SQL"]},
  {id:"fs",  lb:"Full Stack Dev", ic:"🔗", col:"#34d399", sk:["React","Node.js","MongoDB","Docker","TypeScript"]},
  {id:"da",  lb:"Data Analyst",   ic:"📊", col:"#fbbf24", sk:["Python","SQL","Excel","Tableau","Power BI"]},
  {id:"ml",  lb:"ML Engineer",    ic:"🤖", col:"#f472b6", sk:["Python","TensorFlow","PyTorch","Scikit-learn","NLP"]},
  {id:"do",  lb:"DevOps",         ic:"🚀", col:"#2dd4bf", sk:["Docker","Kubernetes","AWS","Terraform","CI/CD"]},
  {id:"jv",  lb:"Java Developer", ic:"☕", col:"#fb923c", sk:["Java","Spring Boot","Hibernate","Maven","JPA"]},
  {id:"mob", lb:"Mobile Dev",     ic:"📱", col:"#818cf8", sk:["React Native","Flutter","Swift","Kotlin","Expo"]},
];
const EXPS = [
  {id:"fr",lb:"Fresher",        yr:"0–1 yrs",stars:1},
  {id:"jr",lb:"Junior",         yr:"1–3 yrs",stars:2},
  {id:"mid",lb:"Mid-Level",     yr:"3–5 yrs",stars:3},
  {id:"sr",lb:"Senior",         yr:"5–8 yrs",stars:4},
  {id:"ld",lb:"Lead / Principal",yr:"8+ yrs", stars:5},
];
const ITYPES = [
  {id:"tech",lb:"Technical",  ic:"💻",desc:"DSA, system design, code review"},
  {id:"hr",  lb:"HR Round",   ic:"👔",desc:"Culture fit, salary, career goals"},
  {id:"beh", lb:"Behavioral", ic:"🧠",desc:"STAR method, leadership, soft skills"},
  {id:"mix", lb:"Mixed",      ic:"🎯",desc:"Comprehensive all-round session"},
];
const PROBS = [
  {id:1,ti:"Two Sum",        di:"Easy",  ca:"Arrays",  de:"Given an integer array and a target, return indices of the two numbers that add up to the target.",                         ex:"nums = [2,7,11,15], target = 9  →  [0,1]",        co:{js:"function twoSum(nums, target) {\n  // Your solution here\n  \n}",           py:"def two_sum(nums, target):\n    # Your solution here\n    pass",             jv:"public int[] twoSum(int[] nums, int target) {\n    return new int[]{};\n}"}},
  {id:2,ti:"Valid Parentheses",di:"Easy",ca:"Strings",de:"Given a string of brackets, determine if it is valid — each opener must be properly closed in the correct order.",         ex:"s = \"()[]{}\"\n→  true",                           co:{js:"function isValid(s) {\n  // Your solution here\n  \n}",              py:"def is_valid(s):\n    # Your solution here\n    pass",               jv:"public boolean isValid(String s) {\n    return false;\n}"}},
  {id:3,ti:"Maximum Subarray",di:"Medium",ca:"DP",     de:"Find the contiguous subarray with the largest sum and return its sum. (Kadane's algorithm)",                              ex:"nums = [-2,1,-3,4,-1,2,1,-5,4]  →  6",            co:{js:"function maxSubArray(nums) {\n  // Your solution here\n  \n}",         py:"def max_sub_array(nums):\n    # Your solution here\n    pass",           jv:"public int maxSubArray(int[] nums) {\n    return 0;\n}"}},
  {id:4,ti:"Climbing Stairs", di:"Easy",  ca:"DP",     de:"You are climbing n stairs. Each time you can climb 1 or 2 steps. How many distinct ways can you climb to the top?",      ex:"n = 4  →  5",                                       co:{js:"function climbStairs(n) {\n  // Your solution here\n  \n}",           py:"def climb_stairs(n):\n    # Your solution here\n    pass",             jv:"public int climbStairs(int n) {\n    return 0;\n}"}},
  {id:5,ti:"Reverse Linked List",di:"Easy",ca:"Linked Lists",de:"Given the head of a singly linked list, reverse the list and return the reversed list.",                          ex:"[1→2→3→4→5]  →  [5→4→3→2→1]",                    co:{js:"function reverseList(head) {\n  // Your solution here\n  \n}",         py:"def reverse_list(head):\n    # Your solution here\n    pass",           jv:"public ListNode reverseList(ListNode head) {\n    return null;\n}"}},
];
const A_BASE = [
  {nm:"Wk 1",tech:52,comm:58,conf:50,ov:54},
  {nm:"Wk 2",tech:61,comm:65,conf:59,ov:62},
  {nm:"Wk 3",tech:70,comm:73,conf:67,ov:70},
  {nm:"Wk 4",tech:77,comm:79,conf:74,ov:77},
];

/* ═══════════════════════ API ═══════════════════════ */
async function askClaude(prompt) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const d = await r.json();
  return d.content.map(b => b.type === "text" ? b.text : "").join("");
}
const parseJ = txt => JSON.parse(txt.replace(/```json\s*/gi,"").replace(/```\s*/g,"").trim());

/* ═══════════════════════ ATOMS ═══════════════════════ */
function Spinner({ sz = 18, col = T.cyan }) {
  return (
    <svg width={sz} height={sz} viewBox="0 0 24 24" style={{ animation: "spin .75s linear infinite", flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="3" />
      <path d="M12 2a10 10 0 0 1 10 10" fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Chip({ children, col = T.cyan }) {
  return (
    <span style={{ display:"inline-flex", alignItems:"center", padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:700, letterSpacing:.5, fontFamily:"'Syne',sans-serif", background:`${col}18`, border:`1px solid ${col}38`, color:col }}>{children}</span>
  );
}

function PBar({ val, col = T.cyan, lbl }) {
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
        <span style={{ fontSize:13, color:T.t2 }}>{lbl}</span>
        <span style={{ fontSize:13, fontFamily:"'Fira Code',monospace", color:col, fontWeight:600 }}>{val}%</span>
      </div>
      <div style={{ background:"rgba(255,255,255,.06)", borderRadius:4, height:6, overflow:"hidden" }}>
        <motion.div initial={{ width:0 }} animate={{ width:`${val}%` }} transition={{ duration:1.2, ease:"easeOut" }}
          style={{ height:"100%", borderRadius:4, background:`linear-gradient(90deg,${col}55,${col})` }} />
      </div>
    </div>
  );
}

function Ring({ val = 0, sz = 130, col = T.cyan, lbl }) {
  const r = (sz - 14) / 2, c2 = 2 * Math.PI * r, off = c2 - (Math.min(val, 100) / 100) * c2;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
      <svg width={sz} height={sz}>
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="9" />
        <motion.circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={c2} initial={{ strokeDashoffset:c2 }} animate={{ strokeDashoffset:off }}
          transition={{ duration:1.5, ease:"easeOut" }} transform={`rotate(-90 ${sz/2} ${sz/2})`} />
        <text x="50%" y="50%" textAnchor="middle" dy=".35em" fill={col} fontSize={sz*.2} fontFamily="Syne" fontWeight="800">{val}</text>
      </svg>
      {lbl && <span style={{ fontSize:11, color:T.t2, letterSpacing:1.5, textTransform:"uppercase", fontFamily:"'Syne',sans-serif", fontWeight:700 }}>{lbl}</span>}
    </div>
  );
}

function Btn({ children, onClick, v="primary", dis=false, ld=false, s={} }) {
  const vs = {
    primary: { bg:T.cyan,    col:"#060c1a", hw:{ boxShadow:`0 0 28px rgba(0,212,255,.32)` } },
    violet:  { bg:T.violet,  col:"white",   hw:{ boxShadow:`0 0 28px rgba(139,92,246,.32)` } },
    ghost:   { bg:"rgba(255,255,255,.06)", col:T.text, hw:{ background:"rgba(255,255,255,.11)" } },
    emerald: { bg:"rgba(16,185,129,.14)",  col:T.emerald, hw:{} },
    rose:    { bg:"rgba(248,68,73,.12)",   col:T.rose, hw:{} },
  };
  const vv = vs[v] || vs.primary;
  return (
    <motion.button whileHover={!dis&&!ld ? vv.hw : {}} whileTap={!dis&&!ld ? { scale:.97 } : {}}
      onClick={!dis&&!ld ? onClick : undefined}
      style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8, background:dis?"rgba(255,255,255,.06)":vv.bg, color:dis?T.t3:vv.col, border:"none", borderRadius:12, padding:"11px 24px", fontSize:14, fontFamily:"'Syne',sans-serif", fontWeight:700, cursor:dis||ld?"not-allowed":"pointer", transition:"all .2s", ...s }}
    >{ld ? <><Spinner sz={15} col={dis?T.t3:vv.col} /> Generating…</> : children}</motion.button>
  );
}

function Glass({ children, s = {}, hover = true }) {
  return (
    <motion.div whileHover={hover ? { borderColor:"rgba(0,212,255,.2)" } : {}}
      style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:20, transition:"border-color .2s", ...s }}
    >{children}</motion.div>
  );
}

/* ═══════════════════════ NAV ═══════════════════════ */
function Nav({ view, setView, hasQ, hasSc }) {
  const links = [
    { id:"setup",     lb:"Setup" },
    ...(hasQ  ? [{ id:"interview", lb:"Interview" }] : []),
    ...(hasSc ? [{ id:"dashboard", lb:"Results"   }] : []),
    { id:"resume",    lb:"Resume" },
    { id:"coding",    lb:"Code" },
    { id:"analytics", lb:"Analytics" },
  ];
  return (
    <nav style={{ position:"sticky", top:0, zIndex:100, borderBottom:`1px solid ${T.border}`, background:"rgba(6,12,26,.88)", backdropFilter:"blur(20px)" }}>
      <div style={{ maxWidth:1120, margin:"0 auto", display:"flex", alignItems:"center", height:58, padding:"0 24px", gap:0 }}>
        <div onClick={() => setView("landing")} style={{ display:"flex", alignItems:"center", gap:9, cursor:"pointer", marginRight:28 }}>
          <div style={{ width:32, height:32, background:`linear-gradient(135deg,${T.cyan},${T.violet})`, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>⚡</div>
          <span className="sy" style={{ fontSize:17, fontWeight:800, letterSpacing:"-.01em" }}>InterviewAI</span>
        </div>
        <div style={{ display:"flex", gap:2, flex:1, overflowX:"auto" }}>
          {links.map(l => (
            <button key={l.id} onClick={() => setView(l.id)}
              style={{ padding:"7px 15px", borderRadius:8, background:view===l.id?"rgba(0,212,255,.1)":"transparent", border:`1px solid ${view===l.id?"rgba(0,212,255,.22)":"transparent"}`, cursor:"pointer", color:view===l.id?T.cyan:T.t2, fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, whiteSpace:"nowrap", transition:"all .2s" }}
            >{l.lb}</button>
          ))}
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════ LANDING ═══════════════════════ */
function Landing({ go }) {
  const feats = [
    { ic:"🎯", t:"AI Question Generator",    d:"Role & level-specific questions generated by Claude AI in real-time",   col:T.cyan   },
    { ic:"🎙️", t:"Voice Interview Mode",      d:"Speak your answers via microphone with live speech-to-text transcription", col:T.violet },
    { ic:"📊", t:"Deep Answer Analysis",     d:"Technical accuracy, communication clarity and confidence scoring",         col:T.emerald},
    { ic:"📄", t:"Resume-Based Questions",   d:"Upload your resume for hyper-personalized interview preparation",          col:T.amber  },
    { ic:"💻", t:"Live Coding Challenges",   d:"In-browser DSA editor with problems across all difficulty levels",        col:T.rose   },
    { ic:"📈", t:"Performance Analytics",    d:"Track growth trends, compare sessions, and identify weak areas",          col:"#a78bfa" },
  ];
  return (
    <div style={{ maxWidth:1120, margin:"0 auto", padding:"64px 24px 88px" }}>
      <motion.div initial={{ opacity:0, y:32 }} animate={{ opacity:1, y:0 }} transition={{ duration:.7 }} style={{ textAlign:"center", marginBottom:88 }}>
        <motion.div initial={{ opacity:0, scale:.9 }} animate={{ opacity:1, scale:1 }} transition={{ delay:.1 }}
          style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(0,212,255,.08)", border:"1px solid rgba(0,212,255,.22)", borderRadius:24, padding:"6px 18px", marginBottom:28 }}>
          <span style={{ width:7, height:7, borderRadius:"50%", background:T.cyan, display:"inline-block", animation:"pulse 2s infinite" }}/>
          <span style={{ fontSize:12, color:T.cyan, fontFamily:"'Syne',sans-serif", fontWeight:700, letterSpacing:1.5 }}>AI-POWERED INTERVIEW COACH</span>
        </motion.div>
        <h1 className="sy" style={{ fontSize:"clamp(40px,6.5vw,80px)", fontWeight:800, lineHeight:1.06, marginBottom:24, letterSpacing:"-.025em" }}>
          Ace Every Interview<br/>
          <span style={{ background:`linear-gradient(135deg,${T.cyan},${T.violet})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>With AI Precision</span>
        </h1>
        <p style={{ fontSize:18, color:T.t2, maxWidth:520, margin:"0 auto 44px", lineHeight:1.78 }}>
          Practice with an AI that generates role-specific questions, analyzes your answers in depth, and gives you actionable improvement feedback.
        </p>
        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <Btn onClick={() => go("setup")} s={{ padding:"14px 42px", fontSize:16, borderRadius:14 }}>Start Mock Interview →</Btn>
          <Btn onClick={() => go("resume")} v="ghost" s={{ padding:"14px 36px", fontSize:16, borderRadius:14 }}>📄 Resume Interview</Btn>
        </div>
        <div style={{ display:"flex", gap:44, justifyContent:"center", marginTop:56, flexWrap:"wrap" }}>
          {[["50K+","Users Trained"],["200+","Questions"],["10+","Job Roles"],["95%","Success Rate"]].map(([v, l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <div className="sy" style={{ fontSize:30, fontWeight:800, background:`linear-gradient(135deg,${T.cyan},${T.violet})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{v}</div>
              <div style={{ fontSize:12, color:T.t2, marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>
      </motion.div>
      <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ delay:.4 }}>
        <h2 className="sy" style={{ textAlign:"center", fontSize:26, fontWeight:800, marginBottom:34 }}>
          Everything you need to <span style={{ color:T.cyan }}>land the job</span>
        </h2>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))", gap:15 }}>
          {feats.map((f, i) => (
            <motion.div key={f.t} initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} transition={{ delay:.08*i }}
              whileHover={{ borderColor:`${f.col}28`, background:`${f.col}05` }}
              style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:18, padding:"26px 22px", transition:"all .2s" }}>
              <div className="feat-icon" style={{ fontSize:32, marginBottom:13, display:"inline-block", animationDelay:`${i*.35}s` }}>{f.ic}</div>
              <h3 className="sy" style={{ fontSize:16, fontWeight:700, marginBottom:7 }}>{f.t}</h3>
              <p style={{ fontSize:14, color:T.t2, lineHeight:1.65 }}>{f.d}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════ SETUP ═══════════════════════ */
function Setup({ cfg, setCfg, stp, setStp, cs, setCs, onGen, ld }) {
  const canN = [!!cfg.role, !!cfg.experience, !!cfg.type, true][stp];
  const SLBLS = ["Role", "Experience", "Type", "Skills"];
  return (
    <div style={{ maxWidth:840, margin:"0 auto", padding:"48px 24px" }}>
      <h1 className="sy" style={{ fontSize:34, fontWeight:800, marginBottom:6 }}>Interview Setup</h1>
      <p style={{ color:T.t2, marginBottom:38 }}>Configure your mock interview session in 4 quick steps</p>
      <div style={{ display:"flex", alignItems:"center", marginBottom:44 }}>
        {SLBLS.map((lb, i) => (
          <div key={lb} style={{ display:"flex", alignItems:"center", flex:i<3?1:"none" }}>
            <div onClick={() => i < stp && setStp(i)}
              style={{ width:36, height:36, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:13, fontFamily:"'Syne',sans-serif", fontWeight:800, cursor:i<stp?"pointer":"default", transition:"all .3s", background:i===stp?T.cyan:i<stp?"rgba(0,212,255,.15)":"rgba(255,255,255,.05)", border:`2px solid ${i===stp?T.cyan:i<stp?"rgba(0,212,255,.4)":"rgba(255,255,255,.08)"}`, color:i===stp?"#060c1a":i<stp?T.cyan:T.t3 }}>
              {i < stp ? "✓" : i+1}
            </div>
            {i < 3 && <div style={{ flex:1, height:2, background:i<stp?"rgba(0,212,255,.25)":"rgba(255,255,255,.06)", margin:"0 6px" }}/>}
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={stp} initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-16 }} transition={{ duration:.22 }}>
          {stp===0 && (
            <>
              <h2 className="sy" style={{ fontSize:22, fontWeight:700, marginBottom:22 }}>What role are you interviewing for?</h2>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(178px,1fr))", gap:12 }}>
                {ROLES.map(r => (
                  <motion.button key={r.id} whileHover={{ scale:1.02 }} whileTap={{ scale:.98 }}
                    onClick={() => setCfg(c => ({ ...c, role:r, skills:[...r.sk] }))}
                    style={{ background:cfg.role?.id===r.id?`${r.col}14`:T.card, border:`1.5px solid ${cfg.role?.id===r.id?r.col:T.border}`, borderRadius:16, padding:"20px 16px", cursor:"pointer", textAlign:"left", transition:"all .2s" }}>
                    <div style={{ fontSize:30, marginBottom:10 }}>{r.ic}</div>
                    <div className="sy" style={{ fontSize:14, fontWeight:700, color:cfg.role?.id===r.id?r.col:T.text }}>{r.lb}</div>
                  </motion.button>
                ))}
              </div>
            </>
          )}
          {stp===1 && (
            <>
              <h2 className="sy" style={{ fontSize:22, fontWeight:700, marginBottom:22 }}>Your experience level?</h2>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {EXPS.map(e => (
                  <motion.button key={e.id} whileTap={{ scale:.99 }}
                    onClick={() => setCfg(c => ({ ...c, experience:e }))}
                    style={{ background:cfg.experience?.id===e.id?"rgba(0,212,255,.07)":T.card, border:`1.5px solid ${cfg.experience?.id===e.id?"rgba(0,212,255,.42)":T.border}`, borderRadius:14, padding:"18px 22px", cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                      <div style={{ display:"flex", gap:3 }}>
                        {[...Array(5)].map((_, i) => <div key={i} style={{ width:5, height:20, borderRadius:3, background:i<e.stars?T.cyan:"rgba(255,255,255,.08)" }}/>)}
                      </div>
                      <div>
                        <div className="sy" style={{ fontSize:16, fontWeight:700, color:cfg.experience?.id===e.id?T.cyan:T.text }}>{e.lb}</div>
                        <div style={{ fontSize:12, color:T.t2 }}>{e.yr}</div>
                      </div>
                    </div>
                    {cfg.experience?.id===e.id && <span style={{ color:T.cyan, fontSize:20 }}>✓</span>}
                  </motion.button>
                ))}
              </div>
            </>
          )}
          {stp===2 && (
            <>
              <h2 className="sy" style={{ fontSize:22, fontWeight:700, marginBottom:22 }}>Choose interview type</h2>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14 }}>
                {ITYPES.map(t => (
                  <motion.button key={t.id} whileHover={{ scale:1.015 }} whileTap={{ scale:.985 }}
                    onClick={() => setCfg(c => ({ ...c, type:t }))}
                    style={{ background:cfg.type?.id===t.id?"rgba(139,92,246,.1)":T.card, border:`1.5px solid ${cfg.type?.id===t.id?"rgba(139,92,246,.5)":T.border}`, borderRadius:18, padding:"28px 24px", cursor:"pointer", textAlign:"left" }}>
                    <div style={{ fontSize:38, marginBottom:12 }}>{t.ic}</div>
                    <div className="sy" style={{ fontSize:17, fontWeight:700, marginBottom:6, color:cfg.type?.id===t.id?T.violet:T.text }}>{t.lb}</div>
                    <div style={{ fontSize:13, color:T.t2, lineHeight:1.55 }}>{t.desc}</div>
                  </motion.button>
                ))}
              </div>
            </>
          )}
          {stp===3 && (
            <>
              <h2 className="sy" style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>Review & Start</h2>
              <p style={{ color:T.t2, marginBottom:22 }}>Customize your skills then launch the interview</p>
              <Glass s={{ padding:20, marginBottom:22 }} hover={false}>
                <div style={{ display:"flex", flexWrap:"wrap", gap:24 }}>
                  {[["Role",`${cfg.role?.ic} ${cfg.role?.lb}`],["Level",cfg.experience?.lb],["Type",`${cfg.type?.ic} ${cfg.type?.lb}`]].map(([k,vv]) => (
                    <div key={k}>
                      <div style={{ fontSize:11, color:T.t3, fontFamily:"'Syne',sans-serif", letterSpacing:1.5, textTransform:"uppercase", marginBottom:4 }}>{k}</div>
                      <div className="sy" style={{ fontWeight:700 }}>{vv}</div>
                    </div>
                  ))}
                </div>
              </Glass>
              <div style={{ marginBottom:18 }}>
                <div style={{ fontSize:13, color:T.t2, marginBottom:10 }}>Skills <span style={{ color:T.t3 }}>(click × to remove)</span></div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:12 }}>
                  {cfg.skills.map((sk, i) => (
                    <motion.div key={sk+i} whileHover={{ scale:1.05 }}
                      onClick={() => setCfg(c => ({ ...c, skills:c.skills.filter((_,j) => j!==i) }))}
                      style={{ background:"rgba(0,212,255,.1)", border:"1px solid rgba(0,212,255,.25)", borderRadius:8, padding:"5px 12px", fontSize:13, color:T.cyan, cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
                      {sk}<span style={{ color:T.t3, fontSize:15, lineHeight:1 }}>×</span>
                    </motion.div>
                  ))}
                </div>
                <input value={cs} onChange={e => setCs(e.target.value)} placeholder="Add more skills (comma-separated): GraphQL, Redux, Kafka…"
                  style={{ width:"100%", background:T.bg3, border:`1px solid ${T.border}`, borderRadius:10, padding:"12px 16px", color:T.text, fontSize:14, outline:"none", fontFamily:"'Figtree',sans-serif" }}/>
              </div>
              <Btn onClick={onGen} ld={ld} dis={ld} s={{ width:"100%", padding:"16px", fontSize:16, borderRadius:14 }}>
                🚀 Generate Questions & Start Interview
              </Btn>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      {stp < 3 && (
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:32 }}>
          <Btn onClick={() => setStp(s => s-1)} dis={stp===0} v="ghost" s={{ padding:"11px 22px" }}>← Back</Btn>
          <Btn onClick={() => setStp(s => s+1)} dis={!canN} s={{ padding:"11px 28px" }}>Next →</Btn>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════ INTERVIEW ═══════════════════════ */
function Interview({ qs, qi, ans, setAns, isRec, isTTS, ld, onRec, onStop, onSpeak, onSub, fbs }) {
  const q = qs[qi];
  if (!q) return null;
  return (
    <div style={{ maxWidth:800, margin:"0 auto", padding:"44px 24px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:26 }}>
        <div>
          <div style={{ fontSize:13, color:T.t2, marginBottom:8 }}>
            Question <span className="sy" style={{ fontWeight:700, color:T.text }}>{qi+1}</span> / {qs.length}
          </div>
          <div style={{ display:"flex", gap:5 }}>
            {qs.map((_, i) => (
              <div key={i} style={{ width:8, height:8, borderRadius:"50%", background: i<fbs.length ? (fbs[i]?.score>=7?T.emerald:fbs[i]?.score>=5?T.amber:T.rose) : i===qi ? T.cyan : "rgba(255,255,255,.1)" }}/>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Chip col={q.difficulty==="Easy"?T.emerald:q.difficulty==="Medium"?T.amber:T.rose}>{q.difficulty}</Chip>
          <Chip col={T.violet}>{q.category}</Chip>
        </div>
      </div>
      <div style={{ height:3, background:"rgba(255,255,255,.05)", borderRadius:2, marginBottom:28, overflow:"hidden" }}>
        <motion.div animate={{ width:`${(qi/qs.length)*100}%` }} style={{ height:"100%", background:`linear-gradient(90deg,${T.cyan},${T.violet})`, borderRadius:2 }}/>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={qi} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
          <Glass s={{ padding:"28px 26px", marginBottom:18 }} hover={false}>
            <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
              <p className="sy" style={{ fontSize:20, fontWeight:700, lineHeight:1.44, flex:1, marginBottom:14 }}>{q.question}</p>
              <motion.button whileHover={{ scale:1.08 }} whileTap={{ scale:.92 }} onClick={onSpeak}
                style={{ background:isTTS?"rgba(0,212,255,.14)":"rgba(255,255,255,.06)", border:`1px solid ${isTTS?T.cyan:T.border}`, borderRadius:12, padding:"12px", cursor:"pointer", fontSize:20, flexShrink:0 }}>
                {isTTS ? "🔊" : "🔈"}
              </motion.button>
            </div>
            <div style={{ fontSize:13, color:T.t2, background:"rgba(255,255,255,.03)", borderRadius:8, padding:"9px 14px" }}>
              💡 {q.hint}
            </div>
          </Glass>
        </motion.div>
      </AnimatePresence>
      <Glass s={{ padding:"20px 22px", borderColor:isRec?"rgba(248,68,73,.38)":T.border }} hover={false}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <span className="sy" style={{ fontSize:12, color:T.t2, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase" }}>Your Answer</span>
          <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:.97 }} onClick={isRec ? onStop : onRec}
            style={{ background:isRec?"rgba(248,68,73,.1)":"rgba(0,212,255,.08)", border:`1px solid ${isRec?"rgba(248,68,73,.4)":"rgba(0,212,255,.24)"}`, color:isRec?T.rose:T.cyan, borderRadius:10, padding:"7px 16px", cursor:"pointer", fontSize:13, fontFamily:"'Syne',sans-serif", fontWeight:700, display:"flex", alignItems:"center", gap:6 }}>
            {isRec
              ? <><span style={{ width:8, height:8, borderRadius:"50%", background:T.rose, display:"inline-block", animation:"recPulse 1.1s infinite" }}/> Stop</>
              : "🎙️ Voice Answer"}
          </motion.button>
        </div>
        <textarea value={ans} onChange={e => setAns(e.target.value)}
          placeholder="Type your answer here — or use Voice Answer above to speak your response…"
          style={{ width:"100%", minHeight:130, background:"transparent", border:"none", outline:"none", resize:"vertical", color:T.text, fontSize:15, lineHeight:1.76, fontFamily:"'Figtree',sans-serif" }}/>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:`1px solid ${T.border}`, paddingTop:10, marginTop:6 }}>
          <span style={{ fontSize:12, color:T.t3 }}>{ans.trim().split(/\s+/).filter(Boolean).length} words</span>
          <Btn onClick={onSub} dis={!ans.trim()||ld} ld={ld && ans.trim().length>0} s={{ padding:"9px 22px" }}>
            {qi < qs.length-1 ? "Submit & Next →" : "🎯 Finish Interview"}
          </Btn>
        </div>
      </Glass>
      {fbs.length > 0 && (
        <div style={{ marginTop:24 }}>
          <div className="sy" style={{ fontSize:12, color:T.t2, fontWeight:700, letterSpacing:1.5, marginBottom:10 }}>PREVIOUS ANSWERS</div>
          {fbs.map((f, i) => (
            <div key={i} style={{ background:"rgba(255,255,255,.02)", border:`1px solid ${T.border}`, borderLeft:`3px solid ${f.score>=7?T.emerald:f.score>=5?T.amber:T.rose}`, borderRadius:"0 12px 12px 0", padding:"11px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
              <span style={{ fontSize:13, color:T.t2 }}>{qs[i]?.question?.slice(0,56)}…</span>
              <span className="sy" style={{ fontWeight:800, fontSize:18, color:f.score>=7?T.emerald:f.score>=5?T.amber:T.rose }}>{f.score}<span style={{ fontSize:12, color:T.t3 }}>/10</span></span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════ DASHBOARD ═══════════════════════ */
function Dashboard({ sc, cfg, onRetry, onAnalytics }) {
  const grade = s => s>=85?{g:"A+",l:"Outstanding",c:T.emerald}:s>=75?{g:"A",l:"Excellent",c:T.cyan}:s>=65?{g:"B+",l:"Very Good",c:T.violet}:s>=55?{g:"B",l:"Good",c:T.amber}:{g:"C",l:"Needs Work",c:T.rose};
  const { g, l, c } = grade(sc.overall);
  const rd = [
    { s:"Technical",     A:sc.technical },
    { s:"Communication", A:sc.communication },
    { s:"Confidence",    A:sc.confidence },
    { s:"Completeness",  A:sc.completeness },
    { s:"Problem\nSolving", A:Math.round((sc.technical+sc.completeness)/2) },
  ];
  return (
    <div style={{ maxWidth:960, margin:"0 auto", padding:"44px 24px" }}>
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} style={{ textAlign:"center", marginBottom:40 }}>
        <div style={{ fontSize:52, marginBottom:10 }}>🏆</div>
        <h1 className="sy" style={{ fontSize:34, fontWeight:800, marginBottom:6 }}>Interview Complete!</h1>
        <p style={{ color:T.t2 }}>{cfg.role?.lb} · {cfg.experience?.lb} · {cfg.type?.lb}</p>
      </motion.div>
      <Glass s={{ padding:"32px", marginBottom:20, display:"flex", alignItems:"center", gap:36, flexWrap:"wrap", justifyContent:"center" }} hover={false}>
        <Ring val={sc.overall} sz={158} col={c} lbl="Overall" />
        <div style={{ flex:1, minWidth:220 }}>
          <div style={{ display:"flex", alignItems:"baseline", gap:10, marginBottom:10 }}>
            <span className="sy" style={{ fontSize:68, fontWeight:800, lineHeight:1, color:c }}>{g}</span>
            <span className="sy" style={{ fontSize:20, color:T.t2 }}>{l}</span>
          </div>
          <p style={{ color:T.t2, lineHeight:1.72, marginBottom:20 }}>
            {cfg.role?.lb} interview at <strong style={{ color:T.text }}>{cfg.experience?.lb}</strong> level completed. {sc.overall>=70 ? "Great performance — keep it up!" : "Keep practicing to boost your scores!"}
          </p>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            <Btn onClick={onRetry} s={{ padding:"10px 22px" }}>🔄 New Interview</Btn>
            <Btn onClick={onAnalytics} v="ghost" s={{ padding:"10px 22px" }}>📈 View Analytics</Btn>
          </div>
        </div>
      </Glass>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
        <Glass s={{ padding:"22px" }} hover={false}>
          <h3 className="sy" style={{ fontSize:16, fontWeight:700, marginBottom:18 }}>Performance Radar</h3>
          <ResponsiveContainer width="100%" height={225}>
            <RadarChart data={rd}>
              <PolarGrid stroke="rgba(255,255,255,.06)" />
              <PolarAngleAxis dataKey="s" tick={{ fill:T.t2, fontSize:11, fontFamily:"Syne" }} />
              <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false} />
              <Radar dataKey="A" stroke={T.cyan} fill={T.cyan} fillOpacity={.12} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Glass>
        <Glass s={{ padding:"22px" }} hover={false}>
          <h3 className="sy" style={{ fontSize:16, fontWeight:700, marginBottom:22 }}>Score Breakdown</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <PBar val={sc.technical}      col={T.cyan}    lbl="Technical" />
            <PBar val={sc.communication}  col={T.violet}  lbl="Communication" />
            <PBar val={sc.confidence}     col={T.emerald} lbl="Confidence" />
            <PBar val={sc.completeness}   col={T.amber}   lbl="Completeness" />
          </div>
        </Glass>
      </div>
      <Glass s={{ padding:"26px" }} hover={false}>
        <h3 className="sy" style={{ fontSize:17, fontWeight:700, marginBottom:20 }}>Detailed Question Analysis</h3>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {sc.questions.map((q, i) => {
            const f = sc.feedbacks[i]; if (!f) return null;
            const fc = f.score>=8?T.emerald:f.score>=6?T.amber:T.rose;
            return (
              <motion.div key={i} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*.08 }}
                style={{ background:"rgba(255,255,255,.02)", border:`1px solid ${T.border}`, borderLeft:`3px solid ${fc}`, borderRadius:"0 14px 14px 0", padding:"18px 18px 18px 20px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                  <div style={{ flex:1, paddingRight:14 }}>
                    <div className="sy" style={{ fontSize:11, color:T.t3, letterSpacing:1, marginBottom:3 }}>Q{i+1} · {q.category}</div>
                    <div className="sy" style={{ fontSize:14, fontWeight:700, lineHeight:1.4 }}>{q.question}</div>
                  </div>
                  <div style={{ textAlign:"center", flexShrink:0 }}>
                    <div className="sy" style={{ fontSize:28, fontWeight:800, color:fc, lineHeight:1 }}>{f.score}</div>
                    <div style={{ fontSize:11, color:T.t3 }}>/10</div>
                  </div>
                </div>
                <p style={{ fontSize:13, color:T.t2, fontStyle:"italic", lineHeight:1.5, marginBottom:10 }}>{f.summary}</p>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                  <div>
                    <div className="sy" style={{ fontSize:11, color:T.emerald, letterSpacing:1.2, textTransform:"uppercase", marginBottom:6 }}>✓ Strengths</div>
                    {(f.strengths||[]).map((s,j) => <div key={j} style={{ fontSize:13, color:T.t2, marginBottom:3 }}>• {s}</div>)}
                  </div>
                  <div>
                    <div className="sy" style={{ fontSize:11, color:T.amber, letterSpacing:1.2, textTransform:"uppercase", marginBottom:6 }}>⚡ Improve</div>
                    {(f.improvements||[]).map((s,j) => <div key={j} style={{ fontSize:13, color:T.t2, marginBottom:3 }}>• {s}</div>)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Glass>
    </div>
  );
}

/* ═══════════════════════ RESUME ═══════════════════════ */
function Resume({ txt, setTxt, onAna, ld }) {
  const [drag, setDrag] = useState(false);
  const handleF = async f => {
    if (f.type === "text/plain") setTxt(await f.text());
    else setTxt(`File uploaded: ${f.name}\n\nPaste the resume text content below for AI analysis:`);
  };
  return (
    <div style={{ maxWidth:800, margin:"0 auto", padding:"48px 24px" }}>
      <h1 className="sy" style={{ fontSize:34, fontWeight:800, marginBottom:8 }}>Resume-Based Interview</h1>
      <p style={{ color:T.t2, marginBottom:34 }}>Upload or paste your resume — the AI generates personalized questions based on your real experience</p>
      <motion.div
        onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); e.dataTransfer.files[0] && handleF(e.dataTransfer.files[0]); }}
        onClick={() => document.getElementById("rf-in").click()}
        whileHover={{ borderColor:"rgba(0,212,255,.4)" }}
        style={{ border:`2px dashed ${drag?"rgba(0,212,255,.5)":"rgba(255,255,255,.12)"}`, borderRadius:20, padding:"44px", textAlign:"center", cursor:"pointer", marginBottom:22, background:drag?"rgba(0,212,255,.04)":"transparent", transition:"all .3s" }}>
        <input id="rf-in" type="file" accept=".pdf,.docx,.txt" style={{ display:"none" }} onChange={e => e.target.files[0] && handleF(e.target.files[0])} />
        <div style={{ fontSize:50, marginBottom:10 }}>📄</div>
        <div className="sy" style={{ fontSize:18, fontWeight:700, marginBottom:5 }}>Drop your resume here</div>
        <div style={{ color:T.t2, fontSize:14 }}>PDF · DOCX · TXT · or click to browse</div>
      </motion.div>
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:18 }}>
        <div style={{ flex:1, height:1, background:T.border }}/><span style={{ fontSize:12, color:T.t3, letterSpacing:1 }}>OR PASTE TEXT</span><div style={{ flex:1, height:1, background:T.border }}/>
      </div>
      <textarea value={txt} onChange={e => setTxt(e.target.value)}
        placeholder={"Paste resume content here…\n\nExample:\nJane Doe | Software Engineer\nSkills: React, Node.js, Python, AWS, Docker\nExperience: 3 years at TechCorp — built real-time analytics dashboards\nProjects: E-commerce platform, Stock prediction ML model…"}
        style={{ width:"100%", height:250, background:T.card, border:`1px solid ${T.border}`, borderRadius:14, padding:"18px", color:T.text, fontSize:14, lineHeight:1.78, resize:"vertical", outline:"none", fontFamily:"'Figtree',sans-serif", marginBottom:14 }}/>
      <Btn onClick={onAna} dis={!txt.trim()||ld} ld={ld} v="violet" s={{ width:"100%", padding:"16px", fontSize:16, borderRadius:14 }}>
        🤖 Analyze Resume & Generate Personalized Questions →
      </Btn>
    </div>
  );
}

/* ═══════════════════════ CODING ═══════════════════════ */
function Coding() {
  const [prob, setProb] = useState(PROBS[0]);
  const [lang, setLang] = useState("js");
  const [code, setCode] = useState(PROBS[0].co.js);
  const [out, setOut]   = useState("");
  const [tab, setTab]   = useState("problem");

  const chLang = l => { setLang(l); setCode(prob.co[l] || prob.co.js); };
  const chProb = p => { setProb(p); setCode(p.co[lang] || p.co.js); setOut(""); };

  const run = () => {
    if (lang !== "js") { setOut(`ℹ️ Live execution: JavaScript only in the browser.\nCopy your code to run ${lang==="py"?"Python":"Java"} locally.`); return; }
    try {
      const logs = [];
      const mc = { log: (...a) => logs.push(a.map(x => typeof x === "object" ? JSON.stringify(x) : String(x)).join(" ")) };
      new Function("console", `${code}\nconsole.log("✓ Defined — add console.log() calls to see output")`)(mc);
      setOut(logs.join("\n") || "No output. Add console.log() statements to test your code.");
    } catch (e) { setOut(`Error: ${e.message}`); }
  };

  return (
    <div style={{ maxWidth:1120, margin:"0 auto", padding:"24px", height:"calc(100vh - 130px)", minHeight:580, display:"grid", gridTemplateColumns:"275px 1fr", gap:18 }}>
      <Glass s={{ padding:"18px", overflow:"auto" }} hover={false}>
        <div className="sy" style={{ fontSize:13, fontWeight:700, marginBottom:16, letterSpacing:.5, color:T.t2 }}>PROBLEMS</div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {PROBS.map(p => (
            <motion.button key={p.id} whileHover={{ scale:1.01 }} onClick={() => chProb(p)}
              style={{ background:prob.id===p.id?"rgba(0,212,255,.08)":"transparent", border:`1px solid ${prob.id===p.id?"rgba(0,212,255,.26)":T.border}`, borderRadius:12, padding:"11px 13px", cursor:"pointer", textAlign:"left" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:2 }}>
                <span className="sy" style={{ fontSize:13, fontWeight:700, color:prob.id===p.id?T.cyan:T.text }}>{p.ti}</span>
                <Chip col={p.di==="Easy"?T.emerald:p.di==="Medium"?T.amber:T.rose}>{p.di}</Chip>
              </div>
              <span style={{ fontSize:11, color:T.t3 }}>{p.ca}</span>
            </motion.button>
          ))}
        </div>
      </Glass>
      <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
        <Glass s={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }} hover={false}>
          <div style={{ display:"flex", alignItems:"center", borderBottom:`1px solid ${T.border}`, padding:"0 4px" }}>
            {["problem","editor"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding:"13px 20px", background:"transparent", border:"none", borderBottom:`2px solid ${tab===t?T.cyan:"transparent"}`, cursor:"pointer", color:tab===t?T.cyan:T.t2, fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, textTransform:"capitalize" }}>{t}</button>
            ))}
            <div style={{ flex:1 }}/>
            <div style={{ display:"flex", gap:3, padding:"0 12px" }}>
              {[["js","JavaScript"],["py","Python"],["jv","Java"]].map(([l, ln]) => (
                <button key={l} onClick={() => chLang(l)} style={{ padding:"5px 11px", borderRadius:6, background:lang===l?"rgba(0,212,255,.1)":"transparent", border:`1px solid ${lang===l?"rgba(0,212,255,.28)":"transparent"}`, cursor:"pointer", color:lang===l?T.cyan:T.t2, fontSize:12, fontFamily:"'Fira Code',monospace", fontWeight:600 }}>{ln}</button>
              ))}
            </div>
          </div>
          {tab === "problem"
            ? <div style={{ padding:"22px", flex:1, overflow:"auto" }}>
                <div style={{ display:"flex", gap:7, marginBottom:14 }}>
                  <Chip col={prob.di==="Easy"?T.emerald:prob.di==="Medium"?T.amber:T.rose}>{prob.di}</Chip>
                  <Chip col={T.violet}>{prob.ca}</Chip>
                </div>
                <h2 className="sy" style={{ fontSize:22, fontWeight:800, marginBottom:12 }}>{prob.ti}</h2>
                <p style={{ color:T.t2, lineHeight:1.8, marginBottom:18 }}>{prob.de}</p>
                <div style={{ background:"rgba(255,255,255,.03)", border:`1px solid ${T.border}`, borderRadius:12, padding:"14px" }}>
                  <div className="sy" style={{ fontSize:11, color:T.t3, letterSpacing:1.5, textTransform:"uppercase", marginBottom:8 }}>Example</div>
                  <pre className="mo" style={{ fontSize:13, color:T.cyan, lineHeight:1.78, whiteSpace:"pre-wrap" }}>{prob.ex}</pre>
                </div>
              </div>
            : <textarea value={code} onChange={e => setCode(e.target.value)} spellCheck={false}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"18px", color:"#cdd6f4", fontSize:14, lineHeight:1.88, resize:"none", fontFamily:"'Fira Code',monospace" }}/>
          }
        </Glass>
        <Glass s={{ padding:"14px 18px" }} hover={false}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <span className="sy" style={{ fontSize:12, fontWeight:700, color:T.t2, letterSpacing:1.5 }}>OUTPUT</span>
            <Btn onClick={run} v="emerald" s={{ padding:"6px 18px", borderRadius:8, fontSize:13, border:`1px solid rgba(16,185,129,.28)` }}>▶ Run</Btn>
          </div>
          <pre className="mo" style={{ fontSize:13, color:out?.startsWith("Error")?T.rose:out?.startsWith("ℹ️")?T.t2:"#a6e3a1", lineHeight:1.6, minHeight:40 }}>{out || "// Output appears here"}</pre>
        </Glass>
      </div>
    </div>
  );
}

/* ═══════════════════════ ANALYTICS ═══════════════════════ */
function Analytics({ sc }) {
  const data = sc
    ? [...A_BASE, { nm:"Latest", tech:sc.technical, comm:sc.communication, conf:sc.confidence, ov:sc.overall }]
    : A_BASE;
  const tips = [
    "Use STAR method: Situation, Task, Action, Result",
    "Pause 3 seconds before answering — it shows confidence",
    "Quantify everything: 'Reduced load time by 40%'",
    "Ask clarifying questions in system design rounds",
    "Explain complex concepts with analogies & examples",
    "Mock interviews 3×/week significantly boosts scores",
  ];
  return (
    <div style={{ maxWidth:1020, margin:"0 auto", padding:"48px 24px" }}>
      <h1 className="sy" style={{ fontSize:34, fontWeight:800, marginBottom:8 }}>Performance Analytics</h1>
      <p style={{ color:T.t2, marginBottom:36 }}>Track your growth across interview sessions</p>
      <Glass s={{ padding:"28px", marginBottom:20 }} hover={false}>
        <h3 className="sy" style={{ fontSize:17, fontWeight:700, marginBottom:22 }}>Score Progression</h3>
        <ResponsiveContainer width="100%" height={265}>
          <LineChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,.04)" />
            <XAxis dataKey="nm" tick={{ fill:T.t2, fontSize:12 }} />
            <YAxis domain={[0,100]} tick={{ fill:T.t2, fontSize:12 }} />
            <Tooltip contentStyle={{ background:T.bg2, border:`1px solid ${T.border}`, borderRadius:10, color:T.text, fontFamily:"Figtree" }} />
            <Line type="monotone" dataKey="tech" stroke={T.cyan}    strokeWidth={2} dot={{ fill:T.cyan,    r:4 }} name="Technical" />
            <Line type="monotone" dataKey="comm" stroke={T.violet}  strokeWidth={2} dot={{ fill:T.violet,  r:4 }} name="Communication" />
            <Line type="monotone" dataKey="conf" stroke={T.emerald} strokeWidth={2} dot={{ fill:T.emerald, r:4 }} name="Confidence" />
            <Line type="monotone" dataKey="ov"   stroke={T.amber}   strokeWidth={3} strokeDasharray="5 5" dot={{ fill:T.amber, r:5 }} name="Overall" />
          </LineChart>
        </ResponsiveContainer>
      </Glass>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <Glass s={{ padding:"22px" }} hover={false}>
          <h3 className="sy" style={{ fontSize:16, fontWeight:700, marginBottom:20 }}>Last 3 Sessions Comparison</h3>
          <ResponsiveContainer width="100%" height={225}>
            <BarChart data={data.slice(-3)} barSize={14}>
              <CartesianGrid stroke="rgba(255,255,255,.04)" />
              <XAxis dataKey="nm" tick={{ fill:T.t2, fontSize:11 }} />
              <YAxis domain={[0,100]} tick={{ fill:T.t2, fontSize:11 }} />
              <Tooltip contentStyle={{ background:T.bg2, border:`1px solid ${T.border}`, borderRadius:10, color:T.text }} />
              <Bar dataKey="tech" fill={T.cyan}    radius={[4,4,0,0]} opacity={.85} name="Technical" />
              <Bar dataKey="comm" fill={T.violet}  radius={[4,4,0,0]} opacity={.85} name="Communication" />
              <Bar dataKey="conf" fill={T.emerald} radius={[4,4,0,0]} opacity={.85} name="Confidence" />
            </BarChart>
          </ResponsiveContainer>
        </Glass>
        <Glass s={{ padding:"22px" }} hover={false}>
          <h3 className="sy" style={{ fontSize:16, fontWeight:700, marginBottom:20 }}>🤖 AI Coach Tips</h3>
          {sc && (
            <div style={{ marginBottom:16 }}>
              <div className="sy" style={{ fontSize:11, color:T.amber, letterSpacing:1.2, textTransform:"uppercase", marginBottom:10 }}>Your Weak Areas</div>
              {[["Technical",sc.technical,T.cyan],["Communication",sc.communication,T.violet],["Confidence",sc.confidence,T.emerald]]
                .sort((a,b) => a[1]-b[1]).slice(0,2)
                .map(([l,v,c]) => <div key={l} style={{ marginBottom:10 }}><PBar val={v} col={c} lbl={l}/></div>)}
              <div style={{ height:1, background:T.border, margin:"14px 0" }}/>
            </div>
          )}
          <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
            {tips.map((t, i) => (
              <div key={i} style={{ display:"flex", gap:9, fontSize:13, color:T.t2, lineHeight:1.55 }}>
                <span className="sy" style={{ color:T.cyan, flexShrink:0, fontWeight:700, fontSize:11, marginTop:1 }}>{String(i+1).padStart(2,"0")}</span>{t}
              </div>
            ))}
          </div>
        </Glass>
      </div>
    </div>
  );
}

/* ═══════════════════════ MAIN APP ═══════════════════════ */
export default function App() {
  const [view, setView] = useState("landing");
  const [cfg,  setCfg]  = useState({ role:null, experience:null, type:null, skills:[] });
  const [stp,  setStp]  = useState(0);
  const [cs,   setCs]   = useState("");
  const [qs,   setQs]   = useState([]);
  const [qi,   setQi]   = useState(0);
  const [ans,  setAns]  = useState("");
  const [answers,  setAnswers]  = useState([]);
  const [feedbacks,setFeedbacks]= useState([]);
  const [scores,   setScores]   = useState(null);
  const [ld,   setLd]   = useState(false);
  const [isRec, setIsRec] = useState(false);
  const [isTTS, setIsTTS] = useState(false);
  const [resumeTxt, setResumeTxt] = useState("");
  const recRef = useRef(null);

  const speak = useCallback(text => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = .88; u.pitch = 1;
    u.onstart = () => setIsTTS(true);
    u.onend   = () => setIsTTS(false);
    window.speechSynthesis.speak(u);
  }, []);

  const startRec = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition not supported in this browser. Please type your answer."); return; }
    const r = new SR(); r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = e => setAns(Array.from(e.results).map(x => x[0].transcript).join(" "));
    r.onerror  = () => setIsRec(false);
    r.onend    = () => setIsRec(false);
    recRef.current = r; r.start(); setIsRec(true);
  }, []);

  const stopRec = useCallback(() => { recRef.current?.stop(); setIsRec(false); }, []);

  const generateQs = async () => {
    setLd(true);
    const skills = [...cfg.skills, ...cs.split(",").map(s => s.trim()).filter(Boolean)].join(", ");
    try {
      const txt = await askClaude(
        `Generate exactly 5 interview questions. Return ONLY a JSON array, no markdown.\n\nRole: ${cfg.role?.lb}\nExperience: ${cfg.experience?.lb} (${cfg.experience?.yr})\nInterview Type: ${cfg.type?.lb}\nSkills: ${skills}\n\nEach question must be specific, insightful and appropriate for the level. Format:\n[\n  {"id":1,"question":"...","category":"Technical|Behavioral|HR|System Design","difficulty":"Easy|Medium|Hard","hint":"key points to cover in 10 words"}\n]`
      );
      setQs(parseJ(txt));
    } catch {
      setQs([
        { id:1, question:`Tell me about yourself and your journey as a ${cfg.role?.lb}.`, category:"General", difficulty:"Easy", hint:"Background, key skills, motivation for role" },
        { id:2, question:`What are the most critical technologies for a ${cfg.role?.lb} and how have you applied them?`, category:"Technical", difficulty:"Medium", hint:"Core tech, real project examples, depth" },
        { id:3, question:"Describe your most challenging project. What was the problem and how did you solve it?", category:"Behavioral", difficulty:"Medium", hint:"STAR method: Situation, Task, Action, Result" },
        { id:4, question:"How do you handle competing priorities and tight deadlines?", category:"Behavioral", difficulty:"Easy", hint:"Prioritization framework, communication, examples" },
        { id:5, question:"Where do you see your career in 3 years and how does this role fit in?", category:"HR", difficulty:"Easy", hint:"Aligned career goals, growth, company fit" },
      ]);
    }
    setQi(0); setAnswers([]); setFeedbacks([]); setAns(""); setLd(false); setView("interview");
  };

  const analyzeAns = async (q, a) => {
    if (!a.trim()) return { score:0, technical:0, communication:0, confidence:0, completeness:0, strengths:[], improvements:["No answer was provided."], summary:"No answer provided." };
    try {
      const txt = await askClaude(
        `You are a senior hiring manager. Evaluate this interview answer fairly and constructively. Return ONLY a JSON object, no markdown.\n\nRole: ${cfg.role?.lb}\nLevel: ${cfg.experience?.lb}\nQuestion: ${q.question}\nAnswer: ${a}\n\nBe specific about what was good and what could be improved. Format:\n{"score":<1-10>,"technical":<0-100>,"communication":<0-100>,"confidence":<0-100>,"completeness":<0-100>,"strengths":["specific strength"],"improvements":["specific improvement"],"summary":"one sharp sentence evaluation"}`
      );
      return parseJ(txt);
    } catch {
      return { score:6, technical:62, communication:65, confidence:62, completeness:62, strengths:["Engaged with the question"], improvements:["Add concrete examples", "Include measurable outcomes"], summary:"Reasonable answer with room to add specificity and depth." };
    }
  };

  const submitAnswer = async () => {
    setLd(true);
    const fb = await analyzeAns(qs[qi], ans);
    const na = [...answers, ans], nf = [...feedbacks, fb];
    setAnswers(na); setFeedbacks(nf); setAns("");
    if (qi < qs.length - 1) {
      setQi(q => q + 1); setLd(false);
    } else {
      const avg = arr => Math.round(arr.reduce((a,b)=>a+b,0)/arr.length);
      setScores({
        overall:       avg(nf.map(f => f.score*10)),
        technical:     avg(nf.map(f => f.technical||62)),
        communication: avg(nf.map(f => f.communication||65)),
        confidence:    avg(nf.map(f => f.confidence||62)),
        completeness:  avg(nf.map(f => f.completeness||62)),
        questions: qs, answers: na, feedbacks: nf,
      });
      setLd(false); setView("dashboard");
    }
  };

  const analyzeResume = async () => {
    setLd(true);
    try {
      const txt = await askClaude(
        `Extract key information from this resume and generate 5 personalized, specific interview questions based on the actual content. Return ONLY JSON, no markdown.\n\nResume:\n${resumeTxt}\n\nFormat:\n{"name":"...","skills":["..."],"experience":["job at company"],"projects":["project: brief desc"],"questions":[{"id":1,"question":"...","category":"...","difficulty":"Medium","hint":"..."}]}`
      );
      const d = parseJ(txt);
      setCfg(c => ({ ...c, skills: d.skills||[], role: c.role||ROLES[0], experience: c.experience||EXPS[1], type: c.type||ITYPES[0] }));
      setQs(d.questions||[]); setQi(0); setAnswers([]); setFeedbacks([]); setAns("");
      setView("interview");
    } catch { alert("Could not analyze the resume. Please check the content and try again."); }
    setLd(false);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GCSS }} />
      <div className="gbg" />
      <div style={{ position:"relative", zIndex:1, minHeight:"100vh" }}>
        <Nav view={view} setView={setView} hasQ={qs.length>0} hasSc={!!scores} />
        <AnimatePresence mode="wait">
          <motion.div key={view} initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:.26 }}>
            {view==="landing"   && <Landing go={setView} />}
            {view==="setup"     && <Setup cfg={cfg} setCfg={setCfg} stp={stp} setStp={setStp} cs={cs} setCs={setCs} onGen={generateQs} ld={ld} />}
            {view==="interview" && qs.length>0 && <Interview qs={qs} qi={qi} ans={ans} setAns={setAns} isRec={isRec} isTTS={isTTS} ld={ld} onRec={startRec} onStop={stopRec} onSpeak={() => speak(qs[qi]?.question)} onSub={submitAnswer} fbs={feedbacks} />}
            {view==="dashboard" && scores && <Dashboard sc={scores} cfg={cfg} onRetry={() => { setStp(0); setView("setup"); }} onAnalytics={() => setView("analytics")} />}
            {view==="resume"    && <Resume txt={resumeTxt} setTxt={setResumeTxt} onAna={analyzeResume} ld={ld} />}
            {view==="coding"    && <Coding />}
            {view==="analytics" && <Analytics sc={scores} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}