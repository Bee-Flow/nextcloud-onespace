// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale, language } from '../i18n.js'
import {Layers, BookOpen, SquareCheckBig, ListTree, Bug, ChevronsUp, ArrowUp, Equal, ArrowDown, CircleDot, CircleCheckBig, Circle, Columns3, ListChecks, Goal, ChartGantt, ChartPie, GalleryHorizontalEnd} from '@lucide/vue'
import {inject} from 'vue'

export const usePlan=()=>inject('wp-planner')
export const types={
  epic:{label:t('Epic'),color:'#7941c5',icon:Layers,parents:[]},
  story:{label:t('User story'),color:'#068055',icon:BookOpen,parents:['epic']},
  task:{label:t('Taak'),color:'#1463c8',icon:SquareCheckBig,parents:['epic','story']},
  subtask:{label:t('Subtaak'),color:'#007f99',icon:ListTree,parents:['epic','story','task','bug']},
  bug:{label:t('Bug'),color:'#c43e49',icon:Bug,parents:['epic','story']},
}
export const priorities={
  urgent:{label:t('Urgent'),icon:ChevronsUp,color:'#c92b3a'},
  high:{label:t('Hoog'),icon:ArrowUp,color:'#c35906'},
  normal:{label:t('Normaal'),icon:Equal,color:'#426384'},
  low:{label:t('Laag'),icon:ArrowDown,color:'#4480b2'},
}
export const states={
  todo:{label:t('Te doen'),icon:Circle,color:'#788297'},
  busy:{label:t('Bezig'),icon:CircleDot,color:'#1163ca'},
  done:{label:t('Afgerond'),icon:CircleCheckBig,color:'#008363'},
}
export const views={
  bord:{name:t('Bord'),icon:Columns3},
  backlog:{name:t('Backlog'),icon:ListChecks},
  sprints:{name:t('Sprints'),icon:Goal},
  tijdlijn:{name:t('Tijdlijn'),icon:ChartGantt},
  inzicht:{name:t('Inzichten'),icon:ChartPie},
  poker:{name:t('Planning Poker'),icon:GalleryHorizontalEnd},
}
export const roles={owner:t('Eigenaar'),manager:t('Beheerder'),editor:t('Bewerker'),viewer:t('Lezer')}
export const palette=['#1565c4','#2380b9','#008477','#147952','#88901a','#d47d0c','#c14c29','#ca3753','#ad4589','#844dc3','#5645bd','#63748a']
const weekday=new Intl.DateTimeFormat(language,{weekday:'short'})
// The planner grid starts on Monday, as did 1 January 2024.
export const days=Array.from({length:7},(_,i)=>weekday.format(new Date(2024,0,1+i)).replace(/\.$/,''))
export function dateISO(d=new Date()) {
  const part=n=>String(n).padStart(2,'0')
  return [d.getFullYear(),part(d.getMonth()+1),part(d.getDate())].join('-')
}
export const noon=date=>new Date(date+'T12:00:00')
export function addDays(date, n) {
  const d=noon(date)
  d.setDate(d.getDate()+n)
  return dateISO(d)
}
export const daysBetween=(a,b)=>Math.round((noon(b)-noon(a))/86400000)
// The cards in one render share locale and formatting options. Calling
// toLocaleDateString with options builds a new formatter for every label.
const shortDay=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short'})
const longDay=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric'})
const names=new Intl.Collator(locale,{sensitivity:'base',numeric:true})
export function day(date,year=false) {
  if(!date) return ''
  const value=noon(date)
  if(Number.isNaN(value.getTime()))return ''
  const format=year||value.getFullYear()!==new Date().getFullYear()?longDay:shortDay
  const text=format.format(value)
  return locale.split('-')[0]==='nl'?text.replaceAll('.',''):text
}
export function time(ts) {
  return ts?new Date(ts*1000).toLocaleString(locale,{dateStyle:'medium',timeStyle:'short'}):''
}
export function dueText(date,today=dateISO()) {
  return date===today?t('Vandaag'):date===addDays(today,1)?t('Morgen'):date===addDays(today,-1)?t('Gisteren'):day(date)
}
export const letter=name=>String(name||'?').trim().split(/\s+/).filter((_,i,a)=>i===0||i===a.length-1).map(s=>s.slice(0,1)).join('').toLocaleUpperCase(language)
export const avatarColor=name=>palette[Array.from(name||'?').reduce((i,c)=>(i*31+c.codePointAt(0))%palette.length,0)]
export const active=o=>o&&!o.deleted&&!o.archived
export const isDone=c=>c.status==='done'
const pointsFormat=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
export const fmtPoints=n=>pointsFormat.format(n)
export const sum=cards=>cards.reduce((n,c)=>n+(c.points||0),0)
export const percent=(n,total)=>total?Math.round(n*100/total):0
export const unique=items=>Array.from(new Set(items))
export const none=()=>({})
export const clone=value=>JSON.parse(JSON.stringify(value))
export const diff=(a,b)=>Object.fromEntries(Object.entries(b).filter(([k,v])=>JSON.stringify(a[k])!==JSON.stringify(v)))
export const keyFor=(board,card)=> ((board.title.trim().replace(/^project\s+/i,'').normalize('NFD').replace(/[^a-z0-9]/gi,'').slice(0,3)||'WP').toUpperCase()+'-'+card.number)
export const doneChecks=card=>card.checks.filter(c=>c.done).length
export const nameSort=names.compare
export const allowedParent=(type,other)=>types[type]?.parents.includes(other.type)
export const categories={
  board:t('Bord'),
  team:t('Delen'),
  labels:t('Labels'),
  archief:t('Archief'),
  trash:t('Prullenbak'),
  events:t('Activiteit'),
}
export function firstDayOfWeek(iso) {
  const day=noon(iso).getDay()
  return addDays(iso,day===0?-6:1-day)
}
export function markdownLink(url) {
  try {
    const target=new URL(url,window.location.href)
    return ['https:','http:','mailto:'].includes(target.protocol)?target.href:''
  } catch { return '' }
}
