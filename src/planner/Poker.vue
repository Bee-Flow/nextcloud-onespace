<script setup>
import { t, n, language } from '../i18n.js'
import {computed,ref,watch} from 'vue'
import {Link2, Coffee, Play, RotateCcw, Eye, LockKeyhole, Flag, Check, GalleryHorizontalEnd, UsersRound, X, Search, ArrowRight, PartyPopper, ChevronRight} from '@lucide/vue'
import {usePlan,fmtPoints,isDone,unique} from './model'
import {pokerTotals} from './poker.js'
import {useBatches,vAutoLoad} from './batches'
import Mark from './Mark.vue'
import Markdown from './Markdown.vue'
import Avatar from './Avatar.vue'

const props=defineProps({path:String})
const p=usePlan()
const state=computed(()=>p.board.poker)
const voting=computed(()=>state.value?.status==='voting')
const playing=computed(()=>voting.value||state.value?.status==='revealed')
const moderator=computed(()=>p.edit&&(p.manage||state.value?.host===p.uid))
const votes=computed(()=>new Map(state.value?.votes.filter(v=>v.user).map(v=>[v.user,v.value])||[]))
const participants=computed(()=>{
  const ids=p.board.people.filter(person=>(person.role||p.roleOf(person.id))!=='viewer').map(person=>person.id)
  return unique([...ids,...votes.value.keys()])
})
const choices=['0','0.5','1','2','3','5','8','13','21','34','55','89','?','coffee']
const deck=ref('fibonacci')
const numbers=computed(()=>deck.value==='fibonacci'?choices:['0','0.5','1','2','3','5','8','13','20','40','100','?','coffee'])
const valueText=v=>v==='coffee'?t('Pauze'):v==='?'?t('Onzeker'):fmtPoints(Number(v))
const totals=computed(()=>pokerTotals(state.value?.votes))
const points=ref(''),search=ref(''),selected=ref(''),all=ref(false)
const requested=computed(()=>props.path.split('/')[2])
const card=computed(()=>p.cardById(playing.value?state.value.card:selected.value))
const order=c=>Number(isDone(c))*4+Number(c.points!==null)*2+Number(c.type!=='story')
const batch=useBatches(p)
watch([search,all,requested],batch.reset)
const queue=computed(()=>{
  const term=search.value.trim().toLocaleLowerCase(language)
  const target=requested.value
  return p.cards.filter(c=>{
    if(!all.value&&isDone(c)&&target!==c.id)return false
    return !term||(p.key(c)+' '+c.title).toLocaleLowerCase(language).includes(term)
  }).sort((a,b)=>Number(b.id===target)-Number(a.id===target)||order(a)-order(b))
})
const candidates=computed(()=>({id:'queue',cards:queue.value}))
watch([requested,playing],()=>{
  if(playing.value)return
  selected.value=(p.cards.find(c=>c.id===requested.value)||queue.value.find(c=>c.id!==state.value?.card)||queue.value[0])?.id||''
},{immediate:true})
watch(()=>[state.value?.id,state.value?.status].join('/'),()=>{
  if(state.value?.status!=='revealed'){points.value='';return}
  points.value=totals.value?.same?totals.value.low:''
},{immediate:true})
function act(action,patch={},message){
  return p.change('poker.'+action,{roundId:state.value.id,...patch},message)
}
async function start(){
  if(!card.value||playing.value||!p.edit)return
  if(await p.change('poker.start',{card:card.value.id})){
    if(requested.value)p.go('poker','',true)
    search.value=''
  }
}
function stop(){
  const roundId=state.value.id
  p.confirm(t('Ronde stoppen?'),t('De stemmen verdwijnen. Het aantal story points op de kaart blijft gelijk.'),t('Stoppen'),()=>p.change('poker.cancel',{roundId},t('Ronde gestopt')))
}
function restart(){
  const roundId=state.value.id
  p.confirm(t('Opnieuw stemmen?'),t('Je start voor deze kaart een nieuwe stemronde. Alle eerdere stemmen vervallen.'),t('Opnieuw stemmen'),()=>p.change('poker.restart',{roundId} ),false)
}
function finish(){
  if(points.value===''||points.value<0||points.value>10000)return
  return act('finish',{points:points.value},t('Story points opgeslagen'))
}
</script>
<template>
  <div class="pl-scroll">
    <div class="pl-poker">
      <div class="pl-section-heading">
        <h2><GalleryHorizontalEnd/>{{t('Planning Poker')}}</h2>
        <div class="pl-row">
          <button type="button" class="pl-alt" @click="p.copy(p.link('poker'))"><Link2/>{{t('Link naar de tafel')}}</button>
          <button type="button" class="pl-alt" @click="p.open('settings',{tab:'team'})"><UsersRound/>{{t('Team')}}</button>
        </div>
      </div>
      <template v-if="playing">
        <div class="pl-table">
          <div class="pl-topic">
            <div class="pl-line">
              <span class="pl-round">{{t('Ronde {round}',{round:state.round})}}</span>
              <span class="pl-muted">{{t('{name} leidt de ronde',{name:p.nameOf(state.host)})}}</span>
              <span class="pl-flex"></span>
              <button v-if="moderator" type="button" class="pl-icon" :title="t('Ronde stoppen')" :aria-label="t('Ronde stoppen')" @click="stop"><X/></button>
            </div>
            <button type="button" class="pl-subject" v-if="card" @click="p.openCard(card.id)">
              <Mark :type="card.type" text/><span>{{p.key(card)}}</span><strong>{{card.title}}</strong><ChevronRight/>
            </button>
            <details v-if="card?.description"><summary>{{t('Beschrijving lezen')}}</summary><Markdown :text="card.description"/></details>
          </div>
          <div class="pl-table-center">
            <div class="pl-voters">
              <div v-for="id in participants" :key="id" class="pl-voter" :title="p.nameOf(id)">
                <div class="pl-ballot" :class="{'pl-concealed':voting&&votes.has(id),'pl-revealed':!voting&&votes.has(id)}">
                  <template v-if="votes.has(id)">
                    <Check v-if="voting" :aria-label="t('Gestemd')"/>
                    <Coffee v-else-if="votes.get(id)==='coffee'" :aria-label="t('Pauze')"/>
                    <span v-else>{{votes.get(id)==='?'?'?':valueText(votes.get(id))}}</span>
                  </template>
                  <span v-else class="pl-wait">···</span>
                </div>
                <span class="pl-name"><Avatar :uid="id"/><span class="pl-truncate">{{id===p.uid?t('Jij'):p.nameOf(id)}}</span></span>
              </div>
            </div>
            <div v-if="voting" class="pl-table-actions">
              <span role="status"><LockKeyhole/>{{n('{count} stem binnen','{count} stemmen binnen',votes.size)}}</span>
              <button v-if="moderator" type="button" class="pl-primary" @click="act('reveal')" :disabled="!votes.size||p.busy"><Eye/>{{t('Stemmen onthullen')}}</button>
              <span v-else>{{t('De rondeleider kan de stemmen onthullen.')}}</span>
            </div>
            <div v-else class="pl-scores" role="status">
              <template v-if="totals">
                <strong v-if="totals.same&&totals.count>1"><PartyPopper/>{{n('Iedereen kiest {count} punt','Iedereen kiest {count} punten',totals.low)}}</strong>
                <span>{{t('Gemiddelde')}} <b>{{fmtPoints(totals.avg)}}</b></span>
                <span>{{t('Mediaan')}} <b>{{fmtPoints(totals.median)}}</b></span>
                <span>{{t('Spreiding')}} <b>{{fmtPoints(totals.low)}} – {{fmtPoints(totals.high)}}</b></span>
              </template>
              <span v-else>{{t('Nog geen punten gekozen. Bespreek de kaart of stem opnieuw.')}}</span>
            </div>
          </div>
        </div>
        <section class="pl-hand" v-if="voting&&p.edit">
          <div class="pl-line">
            <h3>{{state.mine!==null?t('Je stem is vastgelegd'):t('Kies je schatting')}}</h3>
            <select v-model="deck" :aria-label="t('Kaartenset')">
              <option value="fibonacci">{{t('Fibonacci')}}</option><option value="modified">{{t('Aangepaste reeks')}}</option>
            </select>
          </div>
          <p class="pl-muted">{{state.mine!==null?t('Je kunt je keuze nog wijzigen.'):t('Je keuze blijft verborgen tot de stemmen worden onthuld.')}}</p>
          <div class="pl-vote-deck">
            <button v-for="option in numbers" type="button" :key="option" class="pl-playing-card" :disabled="p.busy" :aria-pressed="state.mine===option" :aria-label="t('Stem {value}',{value:valueText(option)})" :title="valueText(option)" @click="act('vote',{value:option})">
              <Coffee v-if="option==='coffee'"/><template v-else>{{option==='?'?'?':valueText(option)}}</template>
              <Check v-if="state.mine===option" class="pl-vote-check"/>
            </button>
          </div>
          <p class="pl-muted" v-if="state.mine!==null">{{t('Jouw stem · {value}',{value:valueText(state.mine)})}}</p>
        </section>
        <section v-else-if="!voting&&moderator" class="pl-hand">
          <h3>{{t('Hoeveel punten spreken jullie af?')}}</h3>
          <div class="pl-row" v-if="totals">
            <button type="button" class="pl-alt" v-for="item in totals.distribution" :key="item.n" :aria-pressed="points===item.n" @click="points=item.n">{{n('{count} punt','{count} punten',item.n)}} <span class="pl-count">{{item.count}}×</span></button>
          </div>
          <form class="pl-row" @submit.prevent="finish">
            <input v-model.number="points" required type="number" step="any" min="0" max="10000" :placeholder="t('Punten')" :aria-label="t('Afgesproken story points')">
            <button type="submit" class="pl-primary" :disabled="p.busy||points===''"><Flag/>{{t('Op kaart zetten')}}</button>
            <button type="button" class="pl-alt" @click="restart" :disabled="p.busy"><RotateCcw/>{{t('Opnieuw stemmen')}}</button>
          </form>
        </section>
        <p v-else-if="!voting" class="pl-muted">{{t('De rondeleider kan de schatting opslaan of opnieuw laten stemmen.')}}</p>
      </template>
      <template v-else>
        <div v-if="state?.status==='finished'" class="pl-finished">
          <Check/><span>{{n('Laatste schatting · {count} punt','Laatste schatting · {count} punten',state.points)}}</span><button type="button" class="pl-link" @click="p.openCard(state.card)">{{p.cardById(state.card)?.title}}<ArrowRight/></button>
        </div>
        <div v-if="p.edit" class="pl-poker-start">
          <section>
            <h3>{{t('Kaart kiezen')}}</h3>
            <div class="pl-find"><Search/><input type="search" v-model="search" :aria-label="t('Kaart zoeken voor Poker')" :placeholder="t('Zoek op nummer of titel')"></div>
            <label class="pl-check"><input type="checkbox" v-model="all">{{t('Ook afgeronde kaarten')}}</label>
            <div class="pl-choices">
              <button v-for="c in batch.items(candidates)" type="button" :key="c.id" :aria-pressed="selected===c.id" @click="selected=c.id">
                <Mark :type="c.type"/><span>{{c.title}}</span><span class="pl-end pl-points" v-if="c.points!==null">{{fmtPoints(c.points)}}</span>
              </button>
              <button v-if="batch.next(candidates)" type="button" class="pl-link" v-auto-load="()=>batch.more(candidates)" @click="batch.more(candidates)">{{t('Meer kaarten ({count})',{count:batch.remaining(candidates)})}}</button>
              <p v-if="!queue.length" class="pl-muted">{{t('Geen kaarten gevonden.')}}</p>
            </div>
          </section>
          <section class="pl-setup">
            <div class="pl-sample" aria-hidden="true"><span>3</span><span>5</span><span>8</span></div>
            <h3>{{card?.title||t('Schat samen de omvang van het werk')}}</h3>
            <p>{{t('Elke bewerker kiest een verborgen kaart. Onthul de stemmen tegelijk, bespreek de verschillen en leg het afgesproken aantal story points vast.')}}</p>
            <button v-if="p.cards.length" type="button" class="pl-primary" :disabled="p.busy||!card" @click="start"><Play/>{{t('Ronde starten')}}</button>
            <button v-else type="button" class="pl-primary" @click="p.addCard()">{{t('Eerste kaart maken')}}</button>
          </section>
        </div>
        <p v-else class="pl-muted">{{t('Er loopt geen stemronde. Bewerkers kunnen een ronde starten.')}}</p>
      </template>
    </div>
  </div>
</template>
