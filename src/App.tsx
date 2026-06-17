"use client";

import React, { useState } from 'react';
import { 
  Database, SlidersHorizontal, Play, RotateCcw,
  ArrowDownCircle, GitMerge
} from 'lucide-react';

export default function SimulateurReseau() {
  // --- ÉTATS : SOURCE ---
  const [pressionSource, setPressionSource] = useState(8); // bars relatifs

  // --- ÉTATS : BRANCHE SILO (Casques) ---
  const [dSilo1, setDSilo1] = useState(25); // mm
  const [dSilo2, setDSilo2] = useState(16); // mm
  const [pressionRegSilo, setPressionRegSilo] = useState(6); // bars relatifs
  const [cuveSecSilo, setCuveSecSilo] = useState(50); // Litres
  const [alesageSilo, setAlesageSilo] = useState(125); // mm
  const [courseSilo, setCourseSilo] = useState(300); // mm

  // --- ÉTATS : BRANCHE NAVETTE ---
  const [dNav1, setDNav1] = useState(25); // mm
  const [dNav2, setDNav2] = useState(16); // mm
  const [alesageNav, setAlesageNav] = useState(100); // mm
  const [courseNav, setCourseNav] = useState(300); // mm

  // --- ÉTATS D'ANIMATION ---
  const [cycleSiloState, setCycleSiloState] = useState('idle');
  const [cycleNavState, setCycleNavState] = useState('idle');

  const pAbsSource = parseFloat(pressionSource) + 1;
  const pAbsRegSilo = parseFloat(pressionRegSilo) + 1;

  // Fonction générique de débit (L/s) à v=20m/s
  const calcDebitLs = (diam_mm, pAbs) => {
    const r_m = (diam_mm / 2) / 1000;
    return 20 * Math.PI * Math.pow(r_m, 2) * pAbs * 1000;
  };

  // --- CALCULS BRANCHE SILO ---
  const volSiloUnitaire = Math.PI * Math.pow((alesageSilo / 2) / 100, 2) * (courseSilo / 100);
  const volSiloPhysTotal = volSiloUnitaire * 2; // 2 vérins
  const volSiloNL = volSiloPhysTotal * pAbsRegSilo;
  
  // Chute de pression dans la 50L
  const nlInitiauxSilo = cuveSecSilo * pAbsRegSilo;
  const chutePressionSilo = volSiloNL / cuveSecSilo; 
  
  // Débits et Temps de recharge SILO
  const qSilo1 = calcDebitLs(dSilo1, pAbsSource);
  const qSilo2 = calcDebitLs(dSilo2, pAbsSource);
  const qSiloMin = Math.min(qSilo1, qSilo2);
  const tempsRechargeSilo = volSiloNL / (qSiloMin || 1); // Eviter division par zéro

  // --- CALCULS BRANCHE NAVETTE ---
  const volNavUnitaire = Math.PI * Math.pow((alesageNav / 2) / 100, 2) * (courseNav / 100);
  const volNavPhysTotal = volNavUnitaire * 2; // 2 vérins navette
  const volNavNL = volNavPhysTotal * pAbsSource; 
  
  // Débits et Temps d'action Navette
  const qNav1 = calcDebitLs(dNav1, pAbsSource);
  const qNav2 = calcDebitLs(dNav2, pAbsSource);
  const qNavMin = Math.min(qNav1, qNav2);
  const tempsActionNavette = volNavNL / (qNavMin || 1);

  const triggerSilo = () => {
    if (cycleSiloState !== 'idle') return;
    setCycleSiloState('action');
    setTimeout(() => {
      setCycleSiloState('recharge');
      setTimeout(() => setCycleSiloState('idle'), Math.max(tempsRechargeSilo * 1000, 1500));
    }, 1000); 
  };

  const triggerNavette = () => {
    if (cycleNavState !== 'idle') return;
    setCycleNavState('action');
    setTimeout(() => {
      setCycleNavState('idle');
    }, Math.max(tempsActionNavette * 1000, 1000));
  };

  const formatNb = (num) => Number(num).toFixed(2);

  // Visuel Jauges
  const siloLevel = cycleSiloState === 'action' ? Math.max(0, 100 - ((volSiloNL / nlInitiauxSilo) * 100)) : 100;
  const siloVerinExt = cycleSiloState === 'action' ? 100 : 0;
  const navVerinExt = cycleNavState === 'action' ? 100 : 0;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans p-4 md:p-6">
      <header className="bg-gradient-to-r from-slate-900 to-indigo-900 text-white rounded-2xl p-6 mb-6 shadow-xl flex flex-col md:flex-row justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
            <GitMerge className="w-8 h-8 text-indigo-400" />
            Architecture Pneumatique Globale
          </h1>
          <p className="text-slate-300 mt-2">Modélisation des sous-réseaux séparés : Silo (avec régulation) & Navette (prise directe).</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLONNE GAUCHE : PARAMÈTRES */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SOURCE */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 border-t-4 border-t-slate-800">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-800 uppercase tracking-wider">
              <Database className="w-5 h-5 text-slate-500" /> Source Principale
            </h2>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Pression Réseau</label>
                <span className="text-sm font-bold text-slate-800">{pressionSource} bars</span>
              </div>
              <input type="range" min="4" max="10" step="0.5" value={pressionSource} onChange={(e) => setPressionSource(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800" />
            </div>
          </div>

          {/* BRANCHE SILO */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 border-t-4 border-t-blue-500">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-blue-800 uppercase tracking-wider">
              <SlidersHorizontal className="w-5 h-5 text-blue-500" /> Branche Silo
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Tuyau 1 (mm)</label>
                  <input type="number" value={dSilo1} onChange={(e) => setDSilo1(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-blue-600" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Tuyau 2 (mm)</label>
                  <input type="number" value={dSilo2} onChange={(e) => setDSilo2(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-blue-600" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Régulateur Pression Silo</label>
                  <span className="text-sm font-bold text-blue-600">{pressionRegSilo} bars</span>
                </div>
                <input type="range" min="2" max="10" step="0.5" value={pressionRegSilo} onChange={(e) => setPressionRegSilo(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Alésage (2x Vérins)</label>
                  <span className="text-sm font-bold text-blue-600">{alesageSilo} mm</span>
                </div>
                <input type="range" min="50" max="200" step="5" value={alesageSilo} onChange={(e) => setAlesageSilo(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500" />
              </div>
            </div>
            <button onClick={triggerSilo} disabled={cycleSiloState !== 'idle' || chutePressionSilo > pressionRegSilo} className="mt-6 w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 bg-blue-100 text-blue-700 hover:bg-blue-200 transition-all disabled:opacity-50">
              {cycleSiloState === 'idle' ? <><Play className="w-4 h-4" /> TESTER SILO</> : <><RotateCcw className="w-4 h-4 animate-spin" /> CYCLE EN COURS</>}
            </button>
          </div>

          {/* BRANCHE NAVETTE */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 border-t-4 border-t-purple-500">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-purple-800 uppercase tracking-wider">
              <ArrowDownCircle className="w-5 h-5 text-purple-500" /> Branche Navette
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Tuyau A (mm)</label>
                  <input type="number" value={dNav1} onChange={(e) => setDNav1(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-purple-600" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Tuyau B (mm)</label>
                  <input type="number" value={dNav2} onChange={(e) => setDNav2(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-purple-600" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Alésage (2x Vérins)</label>
                  <span className="text-sm font-bold text-purple-600">{alesageNav} mm</span>
                </div>
                <input type="range" min="50" max="200" step="5" value={alesageNav} onChange={(e) => setAlesageNav(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500" />
              </div>
            </div>
            <button onClick={triggerNavette} disabled={cycleNavState !== 'idle'} className="mt-6 w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 bg-purple-100 text-purple-700 hover:bg-purple-200 transition-all disabled:opacity-50">
              {cycleNavState === 'idle' ? <><Play className="w-4 h-4" /> TESTER NAVETTE</> : <><RotateCcw className="w-4 h-4 animate-spin" /> CYCLE EN COURS</>}
            </button>
          </div>

        </div>

        {/* COLONNE DROITE : SYNOPTIQUE & RÉSULTATS */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* SYNOPTIQUE VISUEL AVANCÉ */}
          <div className="bg-slate-900 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col items-center">
            
            {/* SOURCE (Haut Centre) */}
            <div className="relative z-10 flex flex-col items-center gap-2 mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-800 px-3 py-1 rounded-full">Source 500L - {pressionSource} bars</span>
              <div className="w-32 h-16 border-4 border-slate-600 rounded-xl bg-slate-700 flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                <Database className="w-6 h-6 text-slate-400" />
              </div>
              {/* Le "Y" de séparation */}
              <div className="w-1 h-6 bg-slate-600"></div>
              <div className="w-full max-w-lg h-1 bg-slate-600 relative">
                 <div className="absolute left-0 w-1 h-6 bg-slate-600 top-1"></div>
                 <div className="absolute right-0 w-1 h-6 bg-slate-600 top-1"></div>
              </div>
            </div>

            <div className="w-full max-w-3xl grid grid-cols-2 gap-8 relative z-10 mt-2">
              
              {/* --- BRANCHE GAUCHE : SILO --- */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-blue-400 uppercase mb-2">Circuit Silo</span>
                
                {/* Tuyaux SILO */}
                <div className="flex flex-col items-center gap-1 w-full">
                  <div className="w-2 h-8 bg-blue-900 rounded-full relative"><span className="absolute -left-12 top-1 text-[10px] text-blue-300">Ø{dSilo1}</span></div>
                  <div className="w-1.5 h-8 bg-blue-800 rounded-full relative"><span className="absolute -left-12 top-1 text-[10px] text-blue-300">Ø{dSilo2}</span></div>
                </div>

                {/* Régulateur */}
                <div className="my-2 px-3 py-1 bg-slate-800 border border-blue-500/30 rounded text-[10px] text-blue-300 font-mono">
                  Régul: {pressionRegSilo}b
                </div>

                {/* Cuve 50L SILO */}
                <div className="w-16 h-20 border-2 border-blue-700 rounded-lg bg-slate-800 flex items-end justify-center overflow-hidden relative my-2">
                  <div className="w-full bg-blue-500 transition-all ease-out duration-700" style={{ height: `${siloLevel}%` }}></div>
                  <span className="absolute top-2 text-[10px] font-bold text-white">50L</span>
                </div>

                {/* Actionneur SILO */}
                <div className="w-24 h-12 border-2 border-blue-600 rounded-r-full bg-slate-800 mt-2 flex items-center p-1">
                   <div className="h-full bg-slate-400 rounded-l-sm transition-all ease-out duration-500" style={{ width: `${siloVerinExt}%`, minWidth: '10%' }}></div>
                </div>
                <span className="text-[10px] text-slate-500 mt-2">2x Vérins Silo</span>
              </div>

              {/* --- BRANCHE DROITE : NAVETTE --- */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-purple-400 uppercase mb-2">Circuit Navette</span>
                
                {/* Tuyaux Navette */}
                <div className="flex flex-col items-center gap-1 w-full">
                  <div className="w-2 h-12 bg-purple-900 rounded-full relative"><span className="absolute left-4 top-2 text-[10px] text-purple-300">Ø{dNav1}</span></div>
                  <div className="w-1.5 h-12 bg-purple-800 rounded-full relative"><span className="absolute left-4 top-2 text-[10px] text-purple-300">Ø{dNav2}</span></div>
                </div>

                {/* Info Prise directe */}
                <div className="my-2 px-3 py-1 bg-slate-800 border border-purple-500/30 rounded text-[10px] text-purple-300 font-mono">
                  Prise Directe
                </div>

                {/* Actionneur Navette */}
                <div className="w-24 h-12 border-2 border-purple-600 rounded-r-full bg-slate-800 mt-[5.5rem] flex items-center p-1">
                   <div className="h-full bg-slate-400 rounded-l-sm transition-all ease-out duration-500" style={{ width: `${navVerinExt}%`, minWidth: '10%' }}></div>
                </div>
                <span className="text-[10px] text-slate-500 mt-2">2x Vérins Navette</span>
              </div>

            </div>
          </div>

          {/* CARTES DE RÉSULTATS DÉTAILLÉS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* RÉSULTATS SILO */}
            <div className="bg-white p-5 rounded-2xl border-2 border-blue-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-full z-0"></div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-800 mb-4 relative z-10">Analyse Silo (Avec 50L)</h3>
              
              <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500">Demande d'air instantanée</span>
                  <span className="text-lg font-bold text-slate-800">{formatNb(volSiloNL)} <span className="text-xs text-slate-500">NL</span></span>
                </div>
                <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500">Chute Pression (Cuve 50L)</span>
                  <span className={`text-lg font-bold ${chutePressionSilo > 1 ? 'text-red-500' : 'text-slate-800'}`}>-{formatNb(chutePressionSilo)} <span className="text-xs text-slate-500">bars</span></span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-500">Tps remplissage (Goulot)</span>
                  <span className="text-lg font-bold text-slate-800">{formatNb(tempsRechargeSilo)} <span className="text-xs text-slate-500">s</span></span>
                </div>
              </div>
            </div>

            {/* RÉSULTATS NAVETTE */}
            <div className="bg-white p-5 rounded-2xl border-2 border-purple-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-purple-50 rounded-bl-full z-0"></div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-800 mb-4 relative z-10">Analyse Navette (Prise Directe)</h3>
              
              <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500">Demande d'air instantanée</span>
                  <span className="text-lg font-bold text-slate-800">{formatNb(volNavNL)} <span className="text-xs text-slate-500">NL</span></span>
                </div>
                <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                  <span className="text-xs text-slate-500">Débit Max (Goulot)</span>
                  <span className="text-lg font-bold text-slate-800">{formatNb(qNavMin)} <span className="text-xs text-slate-500">L/s</span></span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-500">Tps mécanique min. théorique</span>
                  <span className="text-lg font-bold text-slate-800">{formatNb(tempsActionNavette)} <span className="text-xs text-slate-500">s</span></span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}