// @__NO_SIDE_EFFECTS__
function Rl(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Ne = {}, wo = [], gn = () => {
}, Tu = () => !1, zi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Si = (e) => e.startsWith("onUpdate:"), pt = Object.assign, Nl = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, w0 = Object.prototype.hasOwnProperty, Re = (e, t) => w0.call(e, t), Me = Array.isArray, oo = (e) => ds(e) === "[object Map]", zo = (e) => ds(e) === "[object Set]", s1 = (e) => ds(e) === "[object Date]", Se = (e) => typeof e == "function", nt = (e) => typeof e == "string", Ut = (e) => typeof e == "symbol", He = (e) => e !== null && typeof e == "object", Pu = (e) => (He(e) || Se(e)) && Se(e.then) && Se(e.catch), Iu = Object.prototype.toString, ds = (e) => Iu.call(e), k0 = (e) => ds(e).slice(8, -1), Du = (e) => ds(e) === "[object Object]", Ei = (e) => nt(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ls = /* @__PURE__ */ Rl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), x0 = 1e4, Oi = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > x0 && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, $0 = /-\w/g, St = /* @__PURE__ */ Oi((e) => e.replace($0, (t) => t.slice(1).toUpperCase())), M0 = /\B([A-Z])/g, Wn = /* @__PURE__ */ Oi(
  (e) => e.replace(M0, "-$1").toLowerCase()
), ji = /* @__PURE__ */ Oi((e) => e.charAt(0).toUpperCase() + e.slice(1)), fr = /* @__PURE__ */ Oi((e) => e ? `on${ji(e)}` : ""), kt = (e, t) => !Object.is(e, t), Ba = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Ru = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, ca = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let a1;
const Ai = () => a1 || (a1 = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Te(e) {
  if (Me(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = nt(o) ? S0(o) : Te(o);
      if (s)
        for (const a in s)
          t[a] = s[a];
    }
    return t;
  } else if (nt(e) || He(e))
    return e;
}
const _0 = /;(?![^(]*\))/g, C0 = /:([^]+)/, z0 = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function S0(e) {
  const t = {};
  return e.replace(z0, (n) => n.startsWith("/*") ? "" : n).split(_0).forEach((n) => {
    if (n) {
      const o = n.split(C0);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Qe(e) {
  let t = "";
  if (nt(e))
    t = e;
  else if (Me(e))
    for (let n = 0; n < e.length; n++) {
      const o = Qe(e[n]);
      o && (t += o + " ");
    }
  else if (He(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const E0 = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", O0 = /* @__PURE__ */ Rl(E0);
function Nu(e) {
  return !!e || e === "";
}
function j0(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = io(e[s], t[s], n);
  return o;
}
function i1(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const a of e) {
    let i = -1;
    for (let r = 0; r < o.length; r++)
      if (!s[r] && io(a, o[r], n)) {
        i = r;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function A0(e, t, n) {
  let o = oo(e), s = oo(t);
  if (o || s || (o = zo(e), s = zo(t), o || s))
    return o && s ? i1(e, t, n) : !1;
  const a = Object.keys(e).length, i = Object.keys(t).length;
  if (a !== i)
    return !1;
  for (const r in e) {
    const c = Re(e, r), f = Re(t, r);
    if (c && !f || !c && f || !io(e[r], t[r], n))
      return !1;
  }
  return l1(e) === l1(t);
}
function r1(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, a] = n;
  if (s.has(e) || a.has(t))
    return s.get(e) === t && a.get(t) === e;
  s.set(e, t), a.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), a.delete(t), i;
}
function io(e, t, n) {
  if (e === t) return !0;
  let o = s1(e), s = s1(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = Ut(e), s = Ut(t), o || s ? e === t : (o = Me(e), s = Me(t), o || s ? o && s ? r1(e, t, n, j0) : !1 : (o = He(e), s = He(t), o || s ? !o || !s ? !1 : r1(e, t, n, A0) : String(e) === String(t))));
}
function L0(e, t) {
  return e.findIndex((n) => io(n, t));
}
function l1(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ds(e) : String(e);
}
const Bu = (e) => !!(e && e.__v_isRef === !0), M = (e) => nt(e) ? e : e == null ? "" : Me(e) || He(e) && (e.toString === Iu || !Se(e.toString)) ? Bu(e) ? M(e.value) : JSON.stringify(e, Vu, 2) : String(e), Vu = (e, t) => Bu(t) ? Vu(e, t.value) : oo(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], a) => (n[hr(o, a) + " =>"] = s, n),
    {}
  )
} : zo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => hr(n))
} : Ut(t) ? hr(t) : He(t) && !Me(t) && !Du(t) ? String(t) : t, hr = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ut(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
let rt;
class Fu {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && rt && (rt.active ? (this.parent = rt, this.index = (rt.scopes || (rt.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes) {
        const o = this.scopes.slice();
        for (t = 0, n = o.length; t < n; t++)
          o[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].resume();
      }
      const o = this.effects.slice();
      for (t = 0, n = o.length; t < n; t++)
        o[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = rt;
      try {
        return rt = this, t();
      } finally {
        rt = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = rt, rt = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (rt === this)
        rt = this.prevScope;
      else {
        let t = rt;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let n, o;
      for (n = 0, o = this.effects.length; n < o; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, o = this.cleanups.length; n < o; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const s = this.scopes.slice();
        for (n = 0, o = s.length; n < o; n++)
          s[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const s = this.parent.scopes.pop();
        s && s !== this && (this.parent.scopes[this.index] = s, s.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function qu() {
  return rt;
}
function T0(e, t = !1) {
  rt && (rt.active ? rt.cleanups.push(e) : e());
}
let Ge;
const pr = /* @__PURE__ */ new WeakSet();
class Hu {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, rt && (rt.active ? rt.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, pr.has(this) && (pr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Wu(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, c1(this), Ku(this);
    const t = Ge, n = nn;
    Ge = this, nn = !0;
    try {
      return this.fn();
    } finally {
      Gu(this), Ge = t, nn = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Fl(t);
      this.deps = this.depsTail = void 0, c1(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? pr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Gr(this) && this.run();
  }
  get dirty() {
    return Gr(this);
  }
}
let Uu = 0, Ts, Ps;
function Wu(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Ps, Ps = e;
    return;
  }
  e.next = Ts, Ts = e;
}
function Bl() {
  Uu++;
}
function Vl() {
  if (--Uu > 0)
    return;
  if (Ps) {
    let t = Ps;
    for (Ps = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Ts; ) {
    let t = Ts;
    for (Ts = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (o) {
          e || (e = o);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function Ku(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Gu(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), Fl(o), P0(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function Gr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Xu(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Xu(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Hs) || (e.globalVersion = Hs, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Gr(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Ge, o = nn;
  Ge = e, nn = !0;
  try {
    Ku(e);
    const s = e.fn(e._value);
    (t.version === 0 || kt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    Ge = n, nn = o, Gu(e), e.flags &= -3;
  }
}
function Fl(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let a = n.computed.deps; a; a = a.nextDep)
      Fl(a, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function P0(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let nn = !0;
const Zu = [];
function wn() {
  Zu.push(nn), nn = !1;
}
function kn() {
  const e = Zu.pop();
  nn = e === void 0 ? !0 : e;
}
function c1(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Ge;
    Ge = void 0;
    try {
      t();
    } finally {
      Ge = n;
    }
  }
}
let Hs = 0, I0 = class {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
};
class Li {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Ge || !nn || Ge === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ge)
      n = this.activeLink = new I0(Ge, this), Ge.deps ? (n.prevDep = Ge.depsTail, Ge.depsTail.nextDep = n, Ge.depsTail = n) : Ge.deps = Ge.depsTail = n, Yu(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = Ge.depsTail, n.nextDep = void 0, Ge.depsTail.nextDep = n, Ge.depsTail = n, Ge.deps === n && (Ge.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Hs++, this.notify(t);
  }
  notify(t) {
    Bl();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Vl();
    }
  }
}
function Yu(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Yu(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Ha = /* @__PURE__ */ new WeakMap(), Mo = /* @__PURE__ */ Symbol(
  ""
), Xr = /* @__PURE__ */ Symbol(
  ""
), ns = /* @__PURE__ */ Symbol(
  ""
);
function xt(e, t, n) {
  if (nn && Ge) {
    let o = Ha.get(e);
    o || Ha.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Li()), s.map = o, s.key = n), s.track();
  }
}
function Pn(e, t, n, o, s, a) {
  const i = Ha.get(e);
  if (!i) {
    Hs++;
    return;
  }
  const r = (c) => {
    c && c.trigger();
  };
  if (Bl(), t === "clear")
    i.forEach(r);
  else {
    const c = Me(e), f = c && Ei(n);
    if (c && n === "length") {
      const u = Number(o);
      i.forEach((h, p) => {
        (p === "length" || p === ns || !Ut(p) && p >= u) && r(h);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && r(i.get(n)), f && r(i.get(ns)), t) {
        case "add":
          c ? f && r(i.get("length")) : (r(i.get(Mo)), oo(e) && r(i.get(Xr)));
          break;
        case "delete":
          c || (r(i.get(Mo)), oo(e) && r(i.get(Xr)));
          break;
        case "set":
          oo(e) && r(i.get(Mo));
          break;
      }
  }
  Vl();
}
function D0(e, t) {
  const n = Ha.get(e);
  return n && n.get(t);
}
function Bo(e) {
  const t = /* @__PURE__ */ De(e);
  return t === e || (xt(t, "iterate", ns), /* @__PURE__ */ Bt(e)) ? t : /* @__PURE__ */ an(e) ? /* @__PURE__ */ Nn(e) ? t.map((n) => lo(Wt(n))) : t.map(lo) : t.map(Wt);
}
function Ti(e) {
  return xt(e = /* @__PURE__ */ De(e), "iterate", ns), e;
}
const R0 = (e) => lo(Wt(e));
function Ln(e) {
  return /* @__PURE__ */ an(e) ? /* @__PURE__ */ Nn(e) ? R0 : lo : Wt;
}
const N0 = {
  __proto__: null,
  [Symbol.iterator]() {
    return vr(this, Symbol.iterator, Ln(this));
  },
  concat(...e) {
    return Bo(this).concat(
      ...e.map((t) => Me(t) ? Bo(t) : t)
    );
  },
  entries() {
    const e = Ln(this);
    return vr(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return On(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return On(
      this,
      "filter",
      e,
      t,
      (n) => n.map(Ln(this)),
      arguments
    );
  },
  find(e, t) {
    return On(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => Ln(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return On(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return On(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => Ln(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return On(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return On(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return mr(this, "includes", e);
  },
  indexOf(...e) {
    return mr(this, "indexOf", e);
  },
  join(e) {
    return Bo(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return mr(this, "lastIndexOf", e);
  },
  map(e, t) {
    return On(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return ks(this, "pop");
  },
  push(...e) {
    return ks(this, "push", e);
  },
  reduce(e, ...t) {
    return d1(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return d1(this, "reduceRight", e, t);
  },
  shift() {
    return ks(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return On(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return ks(this, "splice", e);
  },
  toReversed() {
    return Bo(this).toReversed();
  },
  toSorted(e) {
    return Bo(this).toSorted(e);
  },
  toSpliced(...e) {
    return Bo(this).toSpliced(...e);
  },
  unshift(...e) {
    return ks(this, "unshift", e);
  },
  values() {
    return vr(this, "values", Ln(this));
  }
};
function vr(e, t, n) {
  const o = Ti(e), s = o[t], a = s.call(o);
  if (o !== e && !/* @__PURE__ */ Bt(e)) {
    if (a[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(a));
      return i.next = () => u1(a.next(), n), s !== Ju[t] && Object.defineProperties(i, {
        return: {
          get() {
            const r = a.return;
            return typeof r == "function" ? r.bind(a) : r;
          }
        },
        throw: {
          get() {
            const r = a.throw;
            return typeof r == "function" ? r.bind(a) : r;
          }
        }
      }), i;
    }
    a._next = a.next, a.next = () => u1(a._next(), n);
  }
  return a;
}
function u1(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Ju = Array.prototype;
function On(e, t, n, o, s, a) {
  const i = Ti(e), r = i !== e && !/* @__PURE__ */ Bt(e), c = i[t];
  if (c !== Ju[t]) {
    const h = c.apply(e, a);
    return r ? Wt(h) : h;
  }
  let f = n;
  if (i !== e)
    if (r) {
      const h = Ln(e);
      f = function(p, v) {
        return n.call(this, h(p), v, e);
      };
    } else n.length > 2 && (f = function(h, p) {
      return n.call(this, h, p, e);
    });
  const u = c.call(i, f, o);
  return r && s ? s(u) : u;
}
function d1(e, t, n, o) {
  const s = Ti(e), a = s !== e && !/* @__PURE__ */ Bt(e);
  let i = n, r = !1;
  if (s !== e)
    if (a) {
      const f = Ln(e);
      r = o.length === 0, i = function(u, h, p) {
        return r && (r = !1, u = f(u)), n.call(this, u, f(h), p, e);
      };
    } else n.length > 3 && (i = function(f, u, h) {
      return n.call(this, f, u, h, e);
    });
  const c = s[t](i, ...o);
  return r ? Ln(e)(c) : c;
}
function mr(e, t, n) {
  const o = /* @__PURE__ */ De(e);
  xt(o, "iterate", ns);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Pi(n[0]) ? (n[0] = /* @__PURE__ */ De(n[0]), o[t](...n)) : s;
}
function ks(e, t, n = []) {
  wn(), Bl();
  const o = (/* @__PURE__ */ De(e))[t].apply(e, n);
  return Vl(), kn(), o;
}
const B0 = /* @__PURE__ */ Rl("__proto__,__v_isRef,__isVue"), Qu = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ut)
);
function V0(e) {
  Ut(e) || (e = String(e));
  const t = /* @__PURE__ */ De(this);
  return xt(t, "has", e), t.hasOwnProperty(e);
}
class e2 {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, o) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, a = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return a;
    if (n === "__v_raw")
      return o === (s ? a ? Y0 : s2 : a ? o2 : n2).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = Me(t);
    if (!s) {
      let c;
      if (i && (c = N0[n]))
        return c;
      if (n === "hasOwnProperty")
        return V0;
    }
    const r = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ st(t) ? t : o
    );
    if ((Ut(n) ? Qu.has(n) : B0(n)) || (s || xt(t, "get", n), a))
      return r;
    if (/* @__PURE__ */ st(r)) {
      const c = i && Ei(n) ? r : r.value;
      return s && He(c) ? /* @__PURE__ */ Yr(c) : c;
    }
    return He(r) ? s ? /* @__PURE__ */ Yr(r) : /* @__PURE__ */ ro(r) : r;
  }
}
class t2 extends e2 {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let a = t[n];
    const i = Me(t) && Ei(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ an(a);
      if (!/* @__PURE__ */ Bt(o) && !/* @__PURE__ */ an(o) && (a = /* @__PURE__ */ De(a), o = /* @__PURE__ */ De(o)), !i && /* @__PURE__ */ st(a) && !/* @__PURE__ */ st(o))
        return f || (a.value = o), !0;
    }
    const r = i ? Number(n) < t.length : Re(t, n), c = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ st(t) ? t : s
    );
    return t === /* @__PURE__ */ De(s) && c && (r ? kt(o, a) && Pn(t, "set", n, o) : Pn(t, "add", n, o)), c;
  }
  deleteProperty(t, n) {
    const o = Re(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && Pn(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!Ut(n) || !Qu.has(n)) && xt(t, "has", n), o;
  }
  ownKeys(t) {
    return xt(
      t,
      "iterate",
      Me(t) ? "length" : Mo
    ), Reflect.ownKeys(t);
  }
}
class F0 extends e2 {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const q0 = /* @__PURE__ */ new t2(), H0 = /* @__PURE__ */ new F0(), U0 = /* @__PURE__ */ new t2(!0);
const Zr = (e) => e, Ca = (e) => Reflect.getPrototypeOf(e);
function W0(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, a = /* @__PURE__ */ De(s), i = oo(a), r = e === "entries" || e === Symbol.iterator && i, c = e === "keys" && i, f = s[e](...o), u = n ? Zr : t ? lo : Wt;
    return !t && xt(
      a,
      "iterate",
      c ? Xr : Mo
    ), pt(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: h, done: p } = f.next();
          return p ? { value: h, done: p } : {
            value: r ? [u(h[0]), u(h[1])] : u(h),
            done: p
          };
        }
      }
    );
  };
}
function za(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function K0(e, t) {
  const n = {
    get(s) {
      const a = this.__v_raw, i = /* @__PURE__ */ De(a), r = /* @__PURE__ */ De(s);
      e || (kt(s, r) && xt(i, "get", s), xt(i, "get", r));
      const { has: c } = Ca(i), f = t ? Zr : e ? lo : Wt;
      if (c.call(i, s))
        return f(a.get(s));
      if (c.call(i, r))
        return f(a.get(r));
      a !== i && a.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && xt(/* @__PURE__ */ De(s), "iterate", Mo), s.size;
    },
    has(s) {
      const a = this.__v_raw, i = /* @__PURE__ */ De(a), r = /* @__PURE__ */ De(s);
      return e || (kt(s, r) && xt(i, "has", s), xt(i, "has", r)), s === r ? a.has(s) : a.has(s) || a.has(r);
    },
    forEach(s, a) {
      const i = this, r = i.__v_raw, c = /* @__PURE__ */ De(r), f = t ? Zr : e ? lo : Wt;
      return !e && xt(c, "iterate", Mo), r.forEach((u, h) => s.call(a, f(u), f(h), i));
    }
  };
  return pt(
    n,
    e ? {
      add: za("add"),
      set: za("set"),
      delete: za("delete"),
      clear: za("clear")
    } : {
      add(s) {
        const a = /* @__PURE__ */ De(this), i = Ca(a), r = /* @__PURE__ */ De(s), c = !t && !/* @__PURE__ */ Bt(s) && !/* @__PURE__ */ an(s) ? r : s;
        return i.has.call(a, c) || kt(s, c) && i.has.call(a, s) || kt(r, c) && i.has.call(a, r) || (a.add(c), Pn(a, "add", c, c)), this;
      },
      set(s, a) {
        !t && !/* @__PURE__ */ Bt(a) && !/* @__PURE__ */ an(a) && (a = /* @__PURE__ */ De(a));
        const i = /* @__PURE__ */ De(this), { has: r, get: c } = Ca(i);
        let f = r.call(i, s);
        f || (s = /* @__PURE__ */ De(s), f = r.call(i, s));
        const u = c.call(i, s);
        return i.set(s, a), f ? kt(a, u) && Pn(i, "set", s, a) : Pn(i, "add", s, a), this;
      },
      delete(s) {
        const a = /* @__PURE__ */ De(this), { has: i, get: r } = Ca(a);
        let c = i.call(a, s);
        c || (s = /* @__PURE__ */ De(s), c = i.call(a, s)), r && r.call(a, s);
        const f = a.delete(s);
        return c && Pn(a, "delete", s, void 0), f;
      },
      clear() {
        const s = /* @__PURE__ */ De(this), a = s.size !== 0, i = s.clear();
        return a && Pn(
          s,
          "clear",
          void 0,
          void 0
        ), i;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    n[s] = W0(s, e, t);
  }), n;
}
function ql(e, t) {
  const n = K0(e, t);
  return (o, s, a) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    Re(n, s) && s in o ? n : o,
    s,
    a
  );
}
const G0 = {
  get: /* @__PURE__ */ ql(!1, !1)
}, X0 = {
  get: /* @__PURE__ */ ql(!1, !0)
}, Z0 = {
  get: /* @__PURE__ */ ql(!0, !1)
};
const n2 = /* @__PURE__ */ new WeakMap(), o2 = /* @__PURE__ */ new WeakMap(), s2 = /* @__PURE__ */ new WeakMap(), Y0 = /* @__PURE__ */ new WeakMap();
function J0(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function ro(e) {
  return /* @__PURE__ */ an(e) ? e : Hl(
    e,
    !1,
    q0,
    G0,
    n2
  );
}
// @__NO_SIDE_EFFECTS__
function a2(e) {
  return Hl(
    e,
    !1,
    U0,
    X0,
    o2
  );
}
// @__NO_SIDE_EFFECTS__
function Yr(e) {
  return Hl(
    e,
    !0,
    H0,
    Z0,
    s2
  );
}
function Hl(e, t, n, o, s) {
  if (!He(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const a = s.get(e);
  if (a)
    return a;
  const i = J0(k0(e));
  if (i === 0)
    return e;
  const r = new Proxy(
    e,
    i === 2 ? o : n
  );
  return s.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function Nn(e) {
  return /* @__PURE__ */ an(e) ? /* @__PURE__ */ Nn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function an(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Pi(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function De(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ De(t) : e;
}
function Q0(e) {
  return !Re(e, "__v_skip") && Object.isExtensible(e) && Ru(e, "__v_skip", !0), e;
}
const Wt = (e) => He(e) ? /* @__PURE__ */ ro(e) : e, lo = (e) => He(e) ? /* @__PURE__ */ Yr(e) : e;
// @__NO_SIDE_EFFECTS__
function st(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function H(e) {
  return i2(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Pe(e) {
  return i2(e, !0);
}
function i2(e, t) {
  return /* @__PURE__ */ st(e) ? e : new eh(e, t);
}
class eh {
  constructor(t, n) {
    this.dep = new Li(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ De(t), this._value = n ? t : Wt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Bt(t) || /* @__PURE__ */ an(t);
    t = o ? t : /* @__PURE__ */ De(t), kt(t, n) && (this._rawValue = t, this._value = o ? t : Wt(t), this.dep.trigger());
  }
}
function l(e) {
  return /* @__PURE__ */ st(e) ? e.value : e;
}
const th = {
  get: (e, t, n) => t === "__v_raw" ? e : l(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ st(s) && !/* @__PURE__ */ st(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Ul(e) {
  return /* @__PURE__ */ Nn(e) ? e : new Proxy(e, th);
}
class nh {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Li(), { get: o, set: s } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = o, this._set = s;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function oh(e) {
  return new nh(e);
}
class sh {
  constructor(t, n, o) {
    this._object = t, this._defaultValue = o, this.__v_isRef = !0, this._value = void 0, this._key = Ut(n) ? n : String(n), this._raw = /* @__PURE__ */ De(t);
    let s = !0, a = t;
    if (!Me(t) || Ut(this._key) || !Ei(this._key))
      do
        s = !/* @__PURE__ */ Pi(a) || /* @__PURE__ */ Bt(a);
      while (s && (a = a.__v_raw));
    this._shallow = s;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = l(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ st(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ st(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return D0(this._raw, this._key);
  }
}
class ah {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function ih(e, t, n) {
  return /* @__PURE__ */ st(e) ? e : Se(e) ? new ah(e) : He(e) && arguments.length > 1 ? rh(e, t, n) : /* @__PURE__ */ H(e);
}
function rh(e, t, n) {
  return new sh(e, t, n);
}
class lh {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Li(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Hs - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Ge !== this)
      return Wu(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Xu(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function ch(e, t, n = !1) {
  let o, s;
  return Se(e) ? o = e : (o = e.get, s = e.set), new lh(o, s, n);
}
const Sa = {}, Ua = /* @__PURE__ */ new WeakMap();
let go;
function uh(e, t = !1, n = go) {
  if (n) {
    let o = Ua.get(n);
    o || Ua.set(n, o = []), o.push(e);
  }
}
function dh(e, t, n = Ne) {
  const { immediate: o, deep: s, once: a, scheduler: i, augmentJob: r, call: c, onStop: f } = n, u = (E) => s ? E : /* @__PURE__ */ Bt(E) || s === !1 || s === 0 ? hn(E, 1) : hn(E);
  let h, p, v, m, g = !1, w = !1;
  if (/* @__PURE__ */ st(e) ? (p = () => e.value, g = /* @__PURE__ */ Bt(e)) : /* @__PURE__ */ Nn(e) ? (p = () => u(e), g = !0) : Me(e) ? (w = !0, g = e.some((E) => /* @__PURE__ */ Nn(E) || /* @__PURE__ */ Bt(E)), p = () => e.map((E) => {
    if (/* @__PURE__ */ st(E))
      return E.value;
    if (/* @__PURE__ */ Nn(E))
      return u(E);
    if (Se(E))
      return c ? c(E, 2) : E();
  })) : Se(e) ? t ? p = c ? () => c(e, 2) : e : p = () => {
    if (v) {
      wn();
      try {
        v();
      } finally {
        kn();
      }
    }
    const E = go;
    go = h;
    try {
      return c ? c(e, 3, [m]) : e(m);
    } finally {
      go = E;
    }
  } : p = gn, t && s) {
    const E = p, O = s === !0 ? 1 / 0 : s;
    p = () => hn(E(), w ? O + 1 : O);
  }
  const k = qu(), x = () => {
    h.stop(), k && k.active && Nl(k.effects, h);
  };
  let _ = !1;
  if (a && t) {
    const E = t;
    t = (...O) => {
      _ = !0;
      try {
        return E(...O);
      } finally {
        x();
      }
    };
  }
  let z = w ? new Array(e.length).fill(Sa) : Sa;
  const S = (E) => {
    if (!(_ || !(h.flags & 1) || !h.dirty && !E))
      if (t) {
        const O = h.run();
        if (E || s || g || (w ? O.some((R, P) => kt(R, z[P])) : kt(O, z))) {
          const R = go;
          wn();
          try {
            v && v(), go = h;
            const P = [
              O,
              // pass undefined as the old value when it's changed for the first time
              z === Sa ? void 0 : w && z[0] === Sa ? [] : z,
              m
            ];
            z = O, c ? c(t, 3, P) : (
              // @ts-expect-error
              t(...P)
            );
          } finally {
            go = R, kn();
          }
        }
      } else
        h.run();
  };
  return r && r(S), h = new Hu(p), h.scheduler = i ? () => i(S, !1) : S, m = (E) => uh(E, !1, h), v = h.onStop = () => {
    const E = Ua.get(h);
    if (E) {
      if (c)
        c(E, 4);
      else
        for (const O of E) O();
      Ua.delete(h);
    }
  }, f && (h.onStop = () => {
    v(), f();
  }), t ? o ? S(!0) : z = h.run() : i ? i(S.bind(null, !0), !0) : h.run(), x.pause = h.pause.bind(h), x.resume = h.resume.bind(h), x.stop = x, x;
}
function hn(e, t = 1 / 0, n) {
  if (t <= 0 || !He(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ st(e))
    hn(e.value, t, n);
  else if (Me(e))
    if (/* @__PURE__ */ Nn(e) && !/* @__PURE__ */ an(e) && !/* @__PURE__ */ Bt(e)) {
      const o = /* @__PURE__ */ De(e);
      xt(o, "iterate", ns);
      for (let s = 0; s < o.length; s++) {
        const a = o[s];
        hn(/* @__PURE__ */ st(a) ? a : Wt(a), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        hn(e[o], t, n);
  else if (zo(e) || oo(e))
    e.forEach((o) => {
      hn(o, t, n);
    });
  else if (Du(e)) {
    for (const s in e)
      hn(e[s], t, n);
    const o = /* @__PURE__ */ De(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && hn(e[s], t, n);
  }
  return e;
}
function ua(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Ii(s, t, n);
  }
}
function rn(e, t, n, o) {
  if (Se(e)) {
    const s = ua(e, t, n, o);
    return s && Pu(s) && s.catch((a) => {
      Ii(a, t, n, void 0, !0);
    }), s;
  }
  if (Me(e)) {
    const s = [];
    for (let a = 0; a < e.length; a++)
      s.push(rn(e[a], t, n, o));
    return s;
  }
}
function Ii(e, t, n, o = !0, s = !1) {
  const a = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: r } = t && t.appContext.config || Ne;
  if (t) {
    let c = t.parent;
    const f = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const h = c.ec;
      if (h && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let p = 0; p < h.length; p++)
          if (h[p](e, f, u) === !1)
            return;
      }
      c = c.parent;
    }
    if (i) {
      wn(), ua(i, null, 10, [
        e,
        f,
        u
      ]), kn();
      return;
    }
  }
  fh(e, n, a, o, r);
}
function fh(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Lt = [];
let Qt = -1;
const pn = [];
let Yn = null, Fo = 0;
const r2 = /* @__PURE__ */ Promise.resolve();
let Wa = null;
function yt(e) {
  const t = Wa || r2;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function hh(e) {
  let t = Qt + 1, n = Lt.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Lt[o], a = Us(s);
    a < e || a === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Wl(e) {
  if (!(e.flags & 1)) {
    const t = Us(e), n = Lt[Lt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Us(n) ? Lt.push(e) : Lt.splice(hh(t), 0, e), e.flags |= 1, l2();
  }
}
function l2() {
  Wa || (Wa = r2.then(d2));
}
function ph(e) {
  if (!Me(e))
    Yn && e.id === -1 ? Yn.splice(Fo + 1, 0, e) : e.flags & 1 || (pn.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      pn.push(e[t]);
  l2();
}
function c2(e, t, n, o = Qt + 1) {
  for (; o < Lt.length; o++) {
    const s = Lt[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Lt.splice(o, 1), o = e ? o - 1 : Qt, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function u2(e, t, n = 0) {
  if (pn.length) {
    let o = pn, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < pn.length; i++) {
        const r = pn[i];
        (r.i !== void 0 ? !r.i || r.i.uid < n : t.has(r)) ? pn[s++] = r : o.push(r);
      }
    }
    const a = [...new Set(o)].sort((i, r) => Us(i) - Us(r));
    if (pn.length = s, Yn) {
      for (let i = 0; i < a.length; i++)
        Yn.push(a[i]);
      return;
    }
    for (Yn = a, Fo = 0; Fo < Yn.length; Fo++) {
      const i = Yn[Fo];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Yn = null, Fo = 0;
  }
}
let gr = !1;
function vh(e, t) {
  if (gr) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(pn);
  e(), gr = !0;
  try {
    c2(void 0, t), u2(void 0, n, t);
  } finally {
    gr = !1;
  }
}
const Us = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function d2(e) {
  try {
    for (Qt = 0; Qt < Lt.length; Qt++) {
      const t = Lt[Qt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ua(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Qt < Lt.length; Qt++) {
      const t = Lt[Qt];
      t && (t.flags &= -2);
    }
    Qt = -1, Lt.length = 0, u2(), Wa = null, (Lt.length || pn.length) && d2();
  }
}
let Mt = null, f2 = null;
function Ka(e) {
  const t = Mt;
  return Mt = e, f2 = e && e.type.__scopeId || null, t;
}
function Ae(e, t = Mt, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && Ya(-1);
    const a = Ka(t), i = Bn.length;
    let r;
    try {
      r = e(...s);
    } finally {
      for (let c = Bn.length; c > i; c--) Yl();
      Ka(a), o._d && Ya(1);
    }
    return r;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function Pt(e, t) {
  if (Mt === null)
    return e;
  const n = Bi(Mt), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [a, i, r, c = Ne] = t[s];
    a && (Se(a) && (a = {
      mounted: a,
      updated: a
    }), a.deep && hn(i), o.push({
      dir: a,
      instance: n,
      value: i,
      oldValue: void 0,
      arg: r,
      modifiers: c
    }));
  }
  return e;
}
function vo(e, t, n, o) {
  let s = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (o === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (s = r, r._mount = void 0);
  }
  const a = s.dirs, i = t && t.dirs;
  for (let r = 0; r < a.length; r++) {
    let c = a[r];
    i ? c.oldValue = i[r].value : o === "mounted" && c.oldValue !== void 0 && (c = pt({}, c, { oldValue: void 0 }));
    let f = c.dir[o];
    f && (wn(), rn(f, n, 8, [
      e.el,
      c,
      s,
      t
    ]), kn());
  }
}
function mh(e, t) {
  if (zt) {
    let n = zt.provides;
    const o = zt.parent && zt.parent.provides;
    o === n && (n = zt.provides = Object.create(o)), n[e] = t;
  }
}
function _o(e, t, n = !1) {
  const o = Jl();
  if (o || Go) {
    let s = Go ? Go._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && Se(t) ? t.call(o && o.proxy) : t;
  }
}
const gh = /* @__PURE__ */ Symbol.for("v-scx"), yh = () => _o(gh);
function bh(e, t) {
  return Kl(
    e,
    null,
    { flush: "sync" }
  );
}
function $e(e, t, n) {
  return Kl(e, t, n);
}
function Kl(e, t, n = Ne) {
  const { immediate: o, deep: s, flush: a, once: i } = n, r = pt({}, n), c = t && o || !t && a !== "post";
  let f;
  if (Xs) {
    if (a === "sync") {
      const m = yh();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!c) {
      const m = () => {
      };
      return m.stop = gn, m.resume = gn, m.pause = gn, m;
    }
  }
  let u = zt, h;
  if (u && qu() !== u.scope)
    if (u.scope.active) {
      const m = u.scope.run(() => new Fu());
      m.run(
        () => T0(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              u = null, h && (h.i = null);
            })
          )
        )
      ), r.onStop = () => m.stop();
    } else
      u = null;
  r.call = (m, g, w) => rn(m, u, g, w);
  let p = !1;
  a === "post" ? r.scheduler = (m) => {
    m.i = u, At(m, u && u.suspense);
  } : a !== "sync" && (p = !0, r.scheduler = (m, g) => {
    g ? m() : Wl(m);
  }), r.augmentJob = (m) => {
    h = m, t && (m.flags |= 4), p && (m.flags |= 2, u && (m.id = u.uid, m.i = u));
  };
  const v = dh(e, t, r);
  return Xs && (f ? f.push(v) : c && v()), v;
}
function wh(e, t, n) {
  const o = this.proxy, s = nt(e) ? e.includes(".") ? h2(o, e) : () => o[e] : e.bind(o, o);
  let a;
  Se(t) ? a = t : (a = t.handler, n = t);
  const i = da(this), r = Kl(s, a.bind(o), n);
  return i(), r;
}
function h2(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const kh = /* @__PURE__ */ Symbol("_vte"), Di = (e) => e.__isTeleport, yr = /* @__PURE__ */ Symbol("_leaveCb");
function xh(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Zt) {
        t = n;
        break;
      }
  }
  return t;
}
function p2(e) {
  if (!Gl(e))
    return Di(e.type) && e.children ? xh(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Se(n.default))
      return n.default();
  }
}
function Is(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Is(
      Di(n.type) && p2(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && Is(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === Z && Me(e.children)) {
    const n = _2(e.children, !1);
    n && Is(n, t);
  }
}
function Jr(e) {
  if (e.component)
    return Jr(e.component.subTree);
  if (e.type === Z) {
    const t = Me(e.children) && _2(e.children, !1);
    return t ? Jr(t) : void 0;
  }
  if (e.type !== Zt)
    return e;
}
function $h() {
  const e = Jl();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function v2(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function f1(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Ga = /* @__PURE__ */ new WeakMap();
function Ds(e, t, n, o, s = !1) {
  if (Me(e)) {
    e.forEach(
      (g, w) => Ds(
        g,
        t && (Me(t) ? t[w] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (Ko(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Ds(e, t, n, o.component.subTree);
    return;
  }
  const a = o.shapeFlag & 4 ? Bi(o.component) : o.el, i = s ? null : a, { i: r, r: c } = e, f = t && t.r, u = r.refs === Ne ? r.refs = {} : r.refs, h = r.setupState, p = /* @__PURE__ */ De(h), v = h === Ne ? Tu : (g) => f1(u, g) ? !1 : Re(p, g), m = (g, w) => !(w && f1(u, w));
  if (f != null && f !== c) {
    if (h1(t), nt(f))
      u[f] = null, v(f) && (h[f] = null);
    else if (/* @__PURE__ */ st(f)) {
      const g = t;
      m(f, g.k) && (f.value = null), g.k && (u[g.k] = null);
    }
  }
  if (Se(c))
    ua(c, r, 12, [i, u]);
  else {
    const g = nt(c), w = /* @__PURE__ */ st(c);
    if (g || w) {
      const k = () => {
        if (e.f) {
          const x = g ? v(c) ? h[c] : u[c] : m() || !e.k ? c.value : u[e.k];
          if (s)
            Me(x) && Nl(x, a);
          else if (Me(x))
            x.includes(a) || x.push(a);
          else if (g)
            u[c] = [a], v(c) && (h[c] = u[c]);
          else {
            const _ = [a];
            m(c, e.k) && (c.value = _), e.k && (u[e.k] = _);
          }
        } else g ? (u[c] = i, v(c) && (h[c] = i)) : w && (m(c, e.k) && (c.value = i), e.k && (u[e.k] = i));
      };
      if (i) {
        const x = () => {
          k(), Ga.delete(e);
        };
        x.id = -1, Ga.set(e, x), At(x, n);
      } else
        h1(e), k();
    }
  }
}
function h1(e) {
  const t = Ga.get(e);
  t && (t.flags |= 8, Ga.delete(e));
}
Ai().requestIdleCallback;
Ai().cancelIdleCallback;
const Ko = (e) => !!e.type.__asyncLoader, Gl = (e) => e.type.__isKeepAlive;
function Mh(e, t) {
  m2(e, "a", t);
}
function _h(e, t) {
  m2(e, "da", t);
}
function m2(e, t, n = zt) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Ws(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Gl(s.parent.vnode) && Ch(o, t, n, s), s = s.parent;
  }
}
function Ch(e, t, n, o) {
  const s = Ws(
    t,
    e,
    o,
    !0
    /* prepend */
  ), a = Ws(
    "um",
    () => Nl(o[t], s),
    n
  );
  a.flags = 16;
}
function Ws(e, t, n = zt, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), a = t.__weh || (t.__weh = (...i) => {
      wn();
      const r = da(n), c = rn(t, n, e, i);
      return r(), kn(), c;
    });
    return o ? s.unshift(a) : s.push(a), a;
  }
}
const Kn = (e) => (t, n = zt) => {
  (!Xs || e === "sp") && Ws(e, (...o) => t(...o), n);
}, zh = Kn("bm"), at = Kn("m"), Sh = Kn(
  "bu"
), Eh = Kn("u"), ot = Kn(
  "bum"
), Oh = Kn("um"), jh = Kn(
  "sp"
), Ah = Kn("rtg"), Lh = Kn("rtc");
function Th(e, t = zt) {
  Ws("ec", e, t);
}
const Ph = "components", g2 = /* @__PURE__ */ Symbol.for("v-ndc");
function Et(e) {
  return nt(e) ? Ih(Ph, e, !1) || e : e || g2;
}
function Ih(e, t, n = !0, o = !1) {
  const s = Mt || zt;
  if (s) {
    const a = s.type;
    {
      const r = k4(
        a,
        !1
      );
      if (r && (r === t || r === St(t) || r === ji(St(t))))
        return a;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      p1(s[e] || a[e], t) || // global registration
      p1(s.appContext[e], t)
    );
    return !i && o ? a : i;
  }
}
function p1(e, t) {
  return e && (e[t] || e[St(t)] || e[ji(St(t))]);
}
function ge(e, t, n, o) {
  let s;
  const a = n, i = Me(e);
  if (i || nt(e)) {
    const r = i && /* @__PURE__ */ Nn(e);
    let c = !1, f = !1;
    r && (c = !/* @__PURE__ */ Bt(e), f = /* @__PURE__ */ an(e), e = Ti(e)), s = new Array(e.length);
    for (let u = 0, h = e.length; u < h; u++)
      s[u] = t(
        c ? f ? lo(Wt(e[u])) : Wt(e[u]) : e[u],
        u,
        void 0,
        a
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let r = 0; r < e; r++)
        s[r] = t(r + 1, r, void 0, a);
    }
  else if (He(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (r, c) => t(r, c, void 0, a)
      );
    else {
      const r = Object.keys(e);
      s = new Array(r.length);
      for (let c = 0, f = r.length; c < f; c++) {
        const u = r[c];
        s[c] = t(e[u], u, c, a);
      }
    }
  else
    s = [];
  return s;
}
function y2(e, t, n, o, s, a) {
  if (n == null && (n = {}), Mt.ce || Mt.parent && Ko(Mt.parent) && Mt.parent.ce) {
    const f = n, u = Object.keys(f).length > 0;
    return y(), se(
      Z,
      null,
      [D("slot", f, o)],
      u ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const r = Bn.length;
  y();
  let c;
  try {
    const f = i && b2(i(n)), u = n.key || a || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    f && f.key;
    c = se(
      Z,
      {
        key: (u && !Ut(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!f && o ? "_fb" : "")
      },
      f || (o ? o() : []),
      f && e._ === 1 ? 64 : -2
    );
  } catch (f) {
    for (let u = Bn.length; u > r; u--) Yl();
    throw f;
  } finally {
    i && i._c && (i._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function b2(e) {
  return e.some((t) => os(t) ? !(t.type === Zt || t.type === Z && !b2(t.children)) : !0) ? e : null;
}
const Qr = (e) => e ? V2(e) ? Bi(e) : Qr(e.parent) : null, Rs = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ pt(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Qr(e.parent),
    $root: (e) => Qr(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => k2(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Wl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = yt.bind(e.proxy)),
    $watch: (e) => wh.bind(e)
  })
), br = (e, t) => e !== Ne && !e.__isScriptSetup && Re(e, t), Dh = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: a, accessCache: i, type: r, appContext: c } = e;
    if (t[0] !== "$") {
      const p = i[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return o[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return a[t];
        }
      else {
        if (br(o, t))
          return i[t] = 1, o[t];
        if (s !== Ne && Re(s, t))
          return i[t] = 2, s[t];
        if (Re(a, t))
          return i[t] = 3, a[t];
        if (n !== Ne && Re(n, t))
          return i[t] = 4, n[t];
        el && (i[t] = 0);
      }
    }
    const f = Rs[t];
    let u, h;
    if (f)
      return t === "$attrs" && xt(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (u = r.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== Ne && Re(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      h = c.config.globalProperties, Re(h, t)
    )
      return h[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: a } = e;
    return br(s, t) ? (s[t] = n, !0) : o !== Ne && Re(o, t) ? (o[t] = n, !0) : Re(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: a, type: i }
  }, r) {
    let c;
    return !!(n[r] || e !== Ne && r[0] !== "$" && Re(e, r) || br(t, r) || Re(a, r) || Re(o, r) || Re(Rs, r) || Re(s.config.globalProperties, r) || (c = i.__cssModules) && c[r]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Re(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Xa(e) {
  return Me(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function Rh(e, t) {
  return !e || !t ? e || t : Me(e) && Me(t) ? e.concat(t) : pt({}, Xa(e), Xa(t));
}
let el = !0;
function Nh(e) {
  const t = k2(e), n = e.proxy, o = e.ctx;
  el = !1, t.beforeCreate && v1(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: a,
    methods: i,
    watch: r,
    provide: c,
    inject: f,
    // lifecycle
    created: u,
    beforeMount: h,
    mounted: p,
    beforeUpdate: v,
    updated: m,
    activated: g,
    deactivated: w,
    beforeDestroy: k,
    beforeUnmount: x,
    destroyed: _,
    unmounted: z,
    render: S,
    renderTracked: E,
    renderTriggered: O,
    errorCaptured: R,
    serverPrefetch: P,
    // public API
    expose: N,
    inheritAttrs: V,
    // assets
    components: L,
    directives: W,
    filters: B
  } = t;
  if (f && Bh(f, o, null), i)
    for (const I in i) {
      const G = i[I];
      Se(G) && (o[I] = G.bind(n));
    }
  if (s) {
    const I = s.call(n, n);
    He(I) && (e.data = /* @__PURE__ */ ro(I));
  }
  if (el = !0, a)
    for (const I in a) {
      const G = a[I], oe = Se(G) ? G.bind(n, n) : Se(G.get) ? G.get.bind(n, n) : gn, ie = !Se(G) && Se(G.set) ? G.set.bind(n) : gn, ne = F({
        get: oe,
        set: ie
      });
      Object.defineProperty(o, I, {
        enumerable: !0,
        configurable: !0,
        get: () => ne.value,
        set: (ve) => ne.value = ve
      });
    }
  if (r)
    for (const I in r)
      w2(r[I], o, n, I);
  if (c) {
    const I = Se(c) ? c.call(n) : c;
    Reflect.ownKeys(I).forEach((G) => {
      mh(G, I[G]);
    });
  }
  u && v1(u, e, "c");
  function T(I, G) {
    Me(G) ? G.forEach((oe) => I(oe.bind(n))) : G && I(G.bind(n));
  }
  if (T(zh, h), T(at, p), T(Sh, v), T(Eh, m), T(Mh, g), T(_h, w), T(Th, R), T(Lh, E), T(Ah, O), T(ot, x), T(Oh, z), T(jh, P), Me(N))
    if (N.length) {
      const I = e.exposed || (e.exposed = {});
      N.forEach((G) => {
        Object.defineProperty(I, G, {
          get: () => n[G],
          set: (oe) => n[G] = oe,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  S && e.render === gn && (e.render = S), V != null && (e.inheritAttrs = V), L && (e.components = L), W && (e.directives = W), P && v2(e);
}
function Bh(e, t, n = gn) {
  Me(e) && (e = tl(e));
  for (const o in e) {
    const s = e[o];
    let a;
    He(s) ? "default" in s ? a = _o(
      s.from || o,
      s.default,
      !0
    ) : a = _o(s.from || o) : a = _o(s), /* @__PURE__ */ st(a) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => a.value,
      set: (i) => a.value = i
    }) : t[o] = a;
  }
}
function v1(e, t, n) {
  rn(
    Me(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function w2(e, t, n, o) {
  let s = o.includes(".") ? h2(n, o) : () => n[o];
  if (nt(e)) {
    const a = t[e];
    Se(a) && $e(s, a);
  } else if (Se(e))
    $e(s, e.bind(n));
  else if (He(e))
    if (Me(e))
      e.forEach((a) => w2(a, t, n, o));
    else {
      const a = Se(e.handler) ? e.handler.bind(n) : t[e.handler];
      Se(a) && $e(s, a, e);
    }
}
function k2(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: a,
    config: { optionMergeStrategies: i }
  } = e.appContext, r = a.get(t);
  let c;
  return r ? c = r : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (f) => Za(c, f, i, !0)
  ), Za(c, t, i)), He(t) && a.set(t, c), c;
}
function Za(e, t, n, o = !1) {
  const { mixins: s, extends: a } = t;
  a && Za(e, a, n, !0), s && s.forEach(
    (i) => Za(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const r = Vh[i] || n && n[i];
      e[i] = r ? r(e[i], t[i]) : t[i];
    }
  return e;
}
const Vh = {
  data: m1,
  props: g1,
  emits: g1,
  // objects
  methods: Ss,
  computed: Ss,
  // lifecycle
  beforeCreate: jt,
  created: jt,
  beforeMount: jt,
  mounted: jt,
  beforeUpdate: jt,
  updated: jt,
  beforeDestroy: jt,
  beforeUnmount: jt,
  destroyed: jt,
  unmounted: jt,
  activated: jt,
  deactivated: jt,
  errorCaptured: jt,
  serverPrefetch: jt,
  // assets
  components: Ss,
  directives: Ss,
  // watch
  watch: qh,
  // provide / inject
  provide: m1,
  inject: Fh
};
function m1(e, t) {
  return t ? e ? function() {
    return pt(
      Se(e) ? e.call(this, this) : e,
      Se(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Fh(e, t) {
  return Ss(tl(e), tl(t));
}
function tl(e) {
  if (Me(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function jt(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Ss(e, t) {
  return e ? pt(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function g1(e, t) {
  return e ? Me(e) && Me(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : pt(
    /* @__PURE__ */ Object.create(null),
    Xa(e),
    Xa(t ?? {})
  ) : t;
}
function qh(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = pt(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = jt(e[o], t[o]);
  return n;
}
function x2() {
  return {
    app: null,
    config: {
      isNativeTag: Tu,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Hh = 0;
function Uh(e, t) {
  return function(o, s = null) {
    Se(o) || (o = pt({}, o)), s != null && !He(s) && (s = null);
    const a = x2(), i = /* @__PURE__ */ new WeakSet(), r = [];
    let c = !1;
    const f = a.app = {
      _uid: Hh++,
      _component: o,
      _props: s,
      _container: null,
      _context: a,
      _instance: null,
      version: $4,
      get config() {
        return a.config;
      },
      set config(u) {
      },
      use(u, ...h) {
        return i.has(u) || (u && Se(u.install) ? (i.add(u), u.install(f, ...h)) : Se(u) && (i.add(u), u(f, ...h))), f;
      },
      mixin(u) {
        return a.mixins.includes(u) || a.mixins.push(u), f;
      },
      component(u, h) {
        return h ? (a.components[u] = h, f) : a.components[u];
      },
      directive(u, h) {
        return h ? (a.directives[u] = h, f) : a.directives[u];
      },
      mount(u, h, p) {
        if (!c) {
          const v = f._ceVNode || D(o, s);
          return v.appContext = a, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(v, u, p), c = !0, f._container = u, u.__vue_app__ = f, Bi(v.component);
        }
      },
      onUnmount(u) {
        r.push(u);
      },
      unmount() {
        c && (rn(
          r,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(u, h) {
        return a.provides[u] = h, f;
      },
      runWithContext(u) {
        const h = Go;
        Go = f;
        try {
          return u();
        } finally {
          Go = h;
        }
      }
    };
    return f;
  };
}
let Go = null;
function Wh(e, t, n = Ne) {
  const o = Jl(), s = St(t), a = Wn(t), i = $2(e, s), r = oh((c, f) => {
    let u, h = Ne, p;
    return bh(() => {
      const v = e[s];
      kt(u, v) && (u = v, f());
    }), {
      get() {
        return c(), n.get ? n.get(u) : u;
      },
      set(v) {
        const m = n.set ? n.set(v) : v;
        if (!kt(m, u) && !(h !== Ne && kt(v, h)))
          return;
        const g = o.vnode.props, w = !!(g && // check if parent has passed v-model
        (t in g || s in g || a in g) && (`onUpdate:${t}` in g || `onUpdate:${s}` in g || `onUpdate:${a}` in g));
        w || (u = v, f()), o.emit(`update:${t}`, m), kt(v, h) && (kt(v, m) && !kt(m, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        w && h !== Ne && !kt(m, u)) && f(), h = v, p = m;
      }
    };
  });
  return r[Symbol.iterator] = () => {
    let c = 0;
    return {
      next() {
        return c < 2 ? { value: c++ ? i || Ne : r, done: !1 } : { done: !0 };
      }
    };
  }, r;
}
const $2 = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${St(t)}Modifiers`] || e[`${Wn(t)}Modifiers`];
function Kh(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || Ne;
  let s = n;
  const a = t.startsWith("update:"), i = a && $2(o, t.slice(7));
  i && (i.trim && (s = n.map((u) => nt(u) ? u.trim() : u)), i.number && (s = s.map(ca)));
  let r, c = o[r = fr(t)] || // also try camelCase event handler (#2249)
  o[r = fr(St(t))];
  !c && a && (c = o[r = fr(Wn(t))]), c && rn(
    c,
    e,
    6,
    s
  );
  const f = o[r + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, rn(
      f,
      e,
      6,
      s
    );
  }
}
const Gh = /* @__PURE__ */ new WeakMap();
function M2(e, t, n = !1) {
  const o = n ? Gh : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const a = e.emits;
  let i = {}, r = !1;
  if (!Se(e)) {
    const c = (f) => {
      const u = M2(f, t, !0);
      u && (r = !0, pt(i, u));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !a && !r ? (He(e) && o.set(e, null), null) : (Me(a) ? a.forEach((c) => i[c] = null) : pt(i, a), He(e) && o.set(e, i), i);
}
function Ri(e, t) {
  return !e || !zi(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Re(e, t[0].toLowerCase() + t.slice(1)) || Re(e, Wn(t)) || Re(e, t));
}
function y1(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [a],
    slots: i,
    attrs: r,
    emit: c,
    render: f,
    renderCache: u,
    props: h,
    data: p,
    setupState: v,
    ctx: m,
    inheritAttrs: g
  } = e, w = Ka(e);
  let k, x;
  try {
    if (n.shapeFlag & 4) {
      const z = s || o, S = z;
      k = vn(
        f.call(
          S,
          z,
          u,
          h,
          v,
          p,
          m
        )
      ), x = r;
    } else {
      const z = t;
      k = vn(
        z.length > 1 ? z(
          h,
          { attrs: r, slots: i, emit: c }
        ) : z(
          h,
          null
        )
      ), x = t.props ? r : Xh(r);
    }
  } catch (z) {
    Bn.length = 0, Ii(z, e, 1), k = D(Zt);
  }
  let _ = k;
  if (x && g !== !1) {
    const z = Object.keys(x), { shapeFlag: S } = _;
    z.length && S & 7 && (a && z.some(Si) && (x = Zh(
      x,
      a
    )), _ = ss(_, x, !1, !0));
  }
  if (n.dirs && (_ = ss(_, null, !1, !0), _.dirs = _.dirs ? _.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const z = Di(_.type) && p2(_) || _;
    Is(z, n.transition);
  }
  return k = _, Ka(w), k;
}
function _2(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (os(s)) {
      if (s.type !== Zt || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Xh = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || zi(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Zh = (e, t) => {
  const n = {};
  for (const o in e)
    (!Si(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function Yh(e, t, n) {
  const { props: o, children: s, component: a } = e, { props: i, children: r, patchFlag: c } = t, f = a.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? b1(o, i, f) : !!i;
    if (c & 8) {
      const u = t.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        const p = u[h];
        if (C2(i, o, p) && !Ri(f, p))
          return !0;
      }
    }
  } else
    return (s || r) && (!r || !r.$stable) ? !0 : o === i ? !1 : o ? i ? b1(o, i, f) : !0 : !!i;
  return !1;
}
function b1(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const a = o[s];
    if (!Re(e, a) || C2(t, e, a) && !Ri(n, a))
      return !0;
  }
  return !1;
}
function C2(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && He(o) && He(s) ? !io(o, s) : o !== s;
}
function Jh({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const z2 = {}, S2 = () => Object.create(z2), E2 = (e) => Object.getPrototypeOf(e) === z2;
function Qh(e, t, n, o = !1) {
  const s = {}, a = S2();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), O2(e, t, s, a);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ a2(s) : e.type.props ? e.props = s : e.props = a, e.attrs = a;
}
function e4(e, t, n, o) {
  const {
    props: s,
    attrs: a,
    vnode: { patchFlag: i }
  } = e, r = /* @__PURE__ */ De(s), [c] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (o || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const u = e.vnode.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        let p = u[h];
        if (Ri(e.emitsOptions, p))
          continue;
        const v = t[p];
        if (c)
          if (Re(a, p))
            v !== a[p] && (a[p] = v, f = !0);
          else {
            const m = St(p);
            s[m] = nl(
              c,
              r,
              m,
              v,
              e,
              !1
            );
          }
        else
          v !== a[p] && (a[p] = v, f = !0);
      }
    }
  } else {
    O2(e, t, s, a) && (f = !0);
    let u;
    for (const h in r)
      (!t || // for camelCase
      !Re(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = Wn(h)) === h || !Re(t, u))) && (c ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[u] !== void 0) && (s[h] = nl(
        c,
        r,
        h,
        void 0,
        e,
        !0
      )) : delete s[h]);
    if (a !== r)
      for (const h in a)
        (!t || !Re(t, h)) && (delete a[h], f = !0);
  }
  f && Pn(e.attrs, "set", "");
}
function O2(e, t, n, o) {
  const [s, a] = e.propsOptions;
  let i = !1, r;
  if (t)
    for (let c in t) {
      if (Ls(c))
        continue;
      const f = t[c];
      let u;
      s && Re(s, u = St(c)) ? !a || !a.includes(u) ? n[u] = f : (r || (r = {}))[u] = f : Ri(e.emitsOptions, c) || (!(c in o) || f !== o[c]) && (o[c] = f, i = !0);
    }
  if (a) {
    const c = /* @__PURE__ */ De(n), f = r || Ne;
    for (let u = 0; u < a.length; u++) {
      const h = a[u];
      n[h] = nl(
        s,
        c,
        h,
        f[h],
        e,
        !Re(f, h)
      );
    }
  }
  return i;
}
function nl(e, t, n, o, s, a) {
  const i = e[n];
  if (i != null) {
    const r = Re(i, "default");
    if (r && o === void 0) {
      const c = i.default;
      if (i.type !== Function && !i.skipFactory && Se(c)) {
        const { propsDefaults: f } = s;
        if (n in f)
          o = f[n];
        else {
          const u = da(s);
          o = f[n] = c.call(
            null,
            t
          ), u();
        }
      } else
        o = c;
      s.ce && s.ce._setProp(n, o);
    }
    i[
      0
      /* shouldCast */
    ] && (a && !r ? o = !1 : i[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === Wn(n)) && (o = !0));
  }
  return o;
}
const t4 = /* @__PURE__ */ new WeakMap();
function j2(e, t, n = !1) {
  const o = n ? t4 : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const a = e.props, i = {}, r = [];
  let c = !1;
  if (!Se(e)) {
    const u = (h) => {
      c = !0;
      const [p, v] = j2(h, t, !0);
      pt(i, p), v && r.push(...v);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!a && !c)
    return He(e) && o.set(e, wo), wo;
  if (Me(a))
    for (let u = 0; u < a.length; u++) {
      const h = St(a[u]);
      w1(h) && (i[h] = Ne);
    }
  else if (a)
    for (const u in a) {
      const h = St(u);
      if (w1(h)) {
        const p = a[u], v = i[h] = Me(p) || Se(p) ? { type: p } : pt({}, p), m = v.type;
        let g = !1, w = !0;
        if (Me(m))
          for (let k = 0; k < m.length; ++k) {
            const x = m[k], _ = Se(x) && x.name;
            if (_ === "Boolean") {
              g = !0;
              break;
            } else _ === "String" && (w = !1);
          }
        else
          g = Se(m) && m.name === "Boolean";
        v[
          0
          /* shouldCast */
        ] = g, v[
          1
          /* shouldCastTrue */
        ] = w, (g || Re(v, "default")) && r.push(h);
      }
    }
  const f = [i, r];
  return He(e) && o.set(e, f), f;
}
function w1(e) {
  return e[0] !== "$" && !Ls(e);
}
const Xl = (e) => e === "_" || e === "_ctx" || e === "$stable", Zl = (e) => Me(e) ? e.map(vn) : [vn(e)], n4 = (e, t, n) => {
  if (t._n)
    return t;
  const o = Ae((...s) => Zl(t(...s)), n);
  return o._c = !1, o;
}, A2 = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (Xl(s)) continue;
    const a = e[s];
    if (Se(a))
      t[s] = n4(s, a, o);
    else if (a != null) {
      const i = Zl(a);
      t[s] = () => i;
    }
  }
}, L2 = (e, t) => {
  const n = Zl(t);
  e.slots.default = () => n;
}, T2 = (e, t, n) => {
  for (const o in t)
    (n || !Xl(o)) && (e[o] = t[o]);
}, o4 = (e, t, n) => {
  const o = e.slots = S2();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (T2(o, t, n), n && Ru(o, "_", s, !0)) : A2(t, o);
  } else t && L2(e, t);
}, s4 = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let a = !0, i = Ne;
  if (o.shapeFlag & 32) {
    const r = t._;
    r ? n && r === 1 ? a = !1 : T2(s, t, n) : (a = !t.$stable, A2(t, s)), i = t;
  } else t && (L2(e, t), i = { default: 1 });
  if (a)
    for (const r in s)
      !Xl(r) && i[r] == null && delete s[r];
}, At = u4;
function a4(e) {
  return i4(e);
}
function i4(e, t) {
  const n = Ai();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: a,
    createElement: i,
    createText: r,
    createComment: c,
    setText: f,
    setElementText: u,
    parentNode: h,
    nextSibling: p,
    setScopeId: v = gn,
    insertStaticContent: m
  } = e, g = (C, j, X, te = null, U = null, ee = null, Q = void 0, ue = null, he = !!j.dynamicChildren) => {
    if (C === j)
      return;
    C && !xs(C, j) && (te = le(C), ve(C, U, ee, !0), C = null), j.patchFlag === -2 && (he = !1, j.dynamicChildren = null), j.dynamicChildren && C && C.dynamicChildren && C.dynamicChildren.hasOnce && (j.dynamicChildren === wo && (j.dynamicChildren = []), j.dynamicChildren.hasOnce = !0);
    const { type: ae, ref: ke, shapeFlag: me } = j;
    switch (ae) {
      case Ni:
        w(C, j, X, te);
        break;
      case Zt:
        k(C, j, X, te);
        break;
      case Va:
        C == null && x(j, X, te, Q);
        break;
      case Z:
        L(
          C,
          j,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he
        );
        break;
      default:
        me & 1 ? S(
          C,
          j,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he
        ) : me & 6 ? W(
          C,
          j,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he
        ) : (me & 64 || me & 128) && ae.process(
          C,
          j,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he,
          de
        );
    }
    ke != null && U ? Ds(ke, C && C.ref, ee, j || C, !j) : ke == null && C && C.ref != null && Ds(C.ref, null, ee, C, !0);
  }, w = (C, j, X, te) => {
    if (C == null)
      o(
        j.el = r(j.children),
        X,
        te
      );
    else {
      const U = j.el = C.el;
      j.children !== C.children && f(U, j.children);
    }
  }, k = (C, j, X, te) => {
    C == null ? o(
      j.el = c(j.children || ""),
      X,
      te
    ) : j.el = C.el;
  }, x = (C, j, X, te) => {
    [C.el, C.anchor] = m(
      C.children,
      j,
      X,
      te,
      C.el,
      C.anchor
    );
  }, _ = ({ el: C, anchor: j }, X, te) => {
    let U;
    for (; C && C !== j; )
      U = p(C), o(C, X, te), C = U;
    o(j, X, te);
  }, z = ({ el: C, anchor: j }) => {
    let X;
    for (; C && C !== j; )
      X = p(C), s(C), C = X;
    s(j);
  }, S = (C, j, X, te, U, ee, Q, ue, he) => {
    if (j.type === "svg" ? Q = "svg" : j.type === "math" && (Q = "mathml"), C == null)
      E(
        j,
        X,
        te,
        U,
        ee,
        Q,
        ue,
        he
      );
    else {
      const ae = C.el && C.el._isVueCE ? C.el : null;
      try {
        ae && ae._beginPatch(), P(
          C,
          j,
          U,
          ee,
          Q,
          ue,
          he
        );
      } finally {
        ae && ae._endPatch();
      }
    }
  }, E = (C, j, X, te, U, ee, Q, ue) => {
    let he, ae;
    const { props: ke, shapeFlag: me, transition: xe, dirs: Ce } = C;
    if (he = C.el = i(
      C.type,
      ee,
      ke && ke.is,
      ke
    ), me & 8 ? u(he, C.children) : me & 16 && R(
      C.children,
      he,
      null,
      te,
      U,
      wr(C, ee),
      Q,
      ue
    ), Ce && vo(C, null, te, "created"), O(he, C, C.scopeId, Q, te), ke) {
      for (const Fe in ke)
        Fe !== "value" && !Ls(Fe) && a(he, Fe, null, ke[Fe], ee, te);
      "value" in ke && a(he, "value", null, ke.value, ee), (ae = ke.onVnodeBeforeMount) && fn(ae, te, C);
    }
    Ce && vo(C, null, te, "beforeMount");
    const Ie = r4(U, xe);
    Ie ? xe.beforeEnter(he) : xe && !xe.persisted && (he[c4] = !0), o(he, j, X), ((ae = ke && ke.onVnodeMounted) || Ie || Ce) && At(() => {
      ae && fn(ae, te, C), Ie && xe.enter(he), Ce && vo(C, null, te, "mounted");
    }, U);
  }, O = (C, j, X, te, U) => {
    if (X && v(C, X), te)
      for (let ee = 0; ee < te.length; ee++)
        v(C, te[ee]);
    if (U) {
      let ee = U.subTree;
      if (j === ee || D2(ee.type) && (ee.ssContent === j || ee.ssFallback === j)) {
        const Q = U.vnode;
        O(
          C,
          Q,
          Q.scopeId,
          Q.slotScopeIds,
          U.parent
        );
      }
    }
  }, R = (C, j, X, te, U, ee, Q, ue, he = 0) => {
    for (let ae = he; ae < C.length; ae++) {
      const ke = C[ae] = ue ? Tn(C[ae]) : vn(C[ae]);
      g(
        null,
        ke,
        j,
        X,
        te,
        U,
        ee,
        Q,
        ue
      );
    }
  }, P = (C, j, X, te, U, ee, Q) => {
    const ue = j.el = C.el;
    let { patchFlag: he, dynamicChildren: ae, dirs: ke } = j;
    he |= C.patchFlag & 16;
    const me = C.props || Ne, xe = j.props || Ne;
    let Ce;
    if (X && mo(X, !1), (Ce = xe.onVnodeBeforeUpdate) && fn(Ce, X, j, C), ke && vo(j, C, X, "beforeUpdate"), X && mo(X, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    ae && (!C.dynamicChildren || C.dynamicChildren.length !== ae.length) && (he = 0, Q = !1, ae = null), (me.innerHTML && xe.innerHTML == null || me.textContent && xe.textContent == null) && u(ue, ""), ae ? N(
      C.dynamicChildren,
      ae,
      ue,
      X,
      te,
      wr(j, U),
      ee
    ) : Q || G(
      C,
      j,
      ue,
      null,
      X,
      te,
      wr(j, U),
      ee,
      !1
    ), he > 0) {
      if (he & 16)
        V(ue, me, xe, X, U);
      else if (he & 2 && me.class !== xe.class && a(ue, "class", null, xe.class, U), he & 4 && a(ue, "style", me.style, xe.style, U), he & 8) {
        const Ie = j.dynamicProps;
        for (let Fe = 0; Fe < Ie.length; Fe++) {
          const Ee = Ie[Fe], et = me[Ee], it = xe[Ee];
          (it !== et || Ee === "value") && a(ue, Ee, et, it, U, X);
        }
      }
      he & 1 && C.children !== j.children && u(ue, j.children);
    } else !Q && ae == null && V(ue, me, xe, X, U);
    ((Ce = xe.onVnodeUpdated) || ke) && At(() => {
      Ce && fn(Ce, X, j, C), ke && vo(j, C, X, "updated");
    }, te);
  }, N = (C, j, X, te, U, ee, Q) => {
    for (let ue = 0; ue < j.length; ue++) {
      const he = C[ue], ae = j[ue], ke = he.el || Ns(he), me = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ke && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (he.type === Z || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !xs(he, ae) || // - In the case of a component, it could contain anything.
        he.shapeFlag & 198) ? h(ke) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          X
        )
      );
      g(
        he,
        ae,
        me,
        null,
        te,
        U,
        ee,
        Q,
        !0
      );
    }
  }, V = (C, j, X, te, U) => {
    if (j !== X) {
      if (j !== Ne)
        for (const ee in j)
          !Ls(ee) && !(ee in X) && a(
            C,
            ee,
            j[ee],
            null,
            U,
            te
          );
      for (const ee in X) {
        if (Ls(ee)) continue;
        const Q = X[ee], ue = j[ee];
        Q !== ue && ee !== "value" && a(C, ee, ue, Q, U, te);
      }
      "value" in X && a(C, "value", j.value, X.value, U);
    }
  }, L = (C, j, X, te, U, ee, Q, ue, he) => {
    const ae = j.el = C ? C.el : r(""), ke = j.anchor = C ? C.anchor : r("");
    let { patchFlag: me, dynamicChildren: xe, slotScopeIds: Ce } = j;
    Ce && (ue = ue ? ue.concat(Ce) : Ce), C == null ? (o(ae, X, te), o(ke, X, te), R(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      j.children || [],
      X,
      ke,
      U,
      ee,
      Q,
      ue,
      he
    )) : me > 0 && me & 64 && xe && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    C.dynamicChildren && C.dynamicChildren.length === xe.length ? (N(
      C.dynamicChildren,
      xe,
      X,
      U,
      ee,
      Q,
      ue
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (j.key != null || U && j === U.subTree) && P2(
      C,
      j,
      !0
      /* shallow */
    )) : G(
      C,
      j,
      X,
      ke,
      U,
      ee,
      Q,
      ue,
      he
    );
  }, W = (C, j, X, te, U, ee, Q, ue, he) => {
    j.slotScopeIds = ue, C == null ? j.shapeFlag & 512 ? U.ctx.activate(
      j,
      X,
      te,
      Q,
      he
    ) : B(
      j,
      X,
      te,
      U,
      ee,
      Q,
      he
    ) : K(C, j, he);
  }, B = (C, j, X, te, U, ee, Q) => {
    const ue = C.component = m4(
      C,
      te,
      U
    );
    if (Gl(C) && (ue.ctx.renderer = de), g4(ue, !1, Q), ue.asyncDep) {
      if (U && U.registerDep(
        ue,
        T,
        Q,
        ee
      ), !C.el) {
        const he = ue.subTree = D(Zt);
        k(null, he, j, X), C.placeholder = he.el;
      }
    } else
      T(
        ue,
        C,
        j,
        X,
        U,
        ee,
        Q
      );
  }, K = (C, j, X) => {
    const te = j.component = C.component;
    if (Yh(C, j, X))
      if (te.asyncDep && !te.asyncResolved) {
        j.el = C.el, j.placeholder = C.placeholder, I(te, j, X);
        return;
      } else
        te.next = j, te.update();
    else
      j.el = C.el, j.placeholder = C.placeholder, te.vnode = j;
  }, T = (C, j, X, te, U, ee, Q) => {
    const ue = () => {
      if (C.isMounted) {
        let { next: me, bu: xe, u: Ce, parent: Ie, vnode: Fe } = C;
        {
          const un = I2(C);
          if (un) {
            me && (me.el = Fe.el, I(C, me, Q)), un.asyncDep.then(() => {
              const En = () => {
                C.job.flags & 8 || (U && U.pendingBranch ? At(En, U) : ae());
              };
              En.flags = 48, At(En, U);
            });
            return;
          }
        }
        let Ee = me, et;
        mo(C, !1), me ? (me.el = Fe.el, I(C, me, Q)) : me = Fe, xe && Ba(xe), (et = me.props && me.props.onVnodeBeforeUpdate) && fn(et, Ie, me, Fe), mo(C, !0);
        const it = y1(C), Yt = C.subTree;
        C.subTree = it, g(
          Yt,
          it,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            Yt.el || Ns(Yt)
          ),
          // anchor may have changed if it's in a fragment
          le(Yt),
          C,
          U,
          ee
        ), me.el = it.el, Ee === null && Jh(C, it.el), Ce && At(Ce, U), (et = me.props && me.props.onVnodeUpdated) && At(
          () => fn(et, Ie, me, Fe),
          U
        );
      } else {
        let me;
        const { el: xe, props: Ce } = j, { bm: Ie, m: Fe, parent: Ee, root: et, type: it } = C, Yt = Ko(j);
        mo(C, !1), Ie && Ba(Ie), !Yt && (me = Ce && Ce.onVnodeBeforeMount) && fn(me, Ee, j), mo(C, !0);
        {
          et.ce && et.ce._hasShadowRoot() && et.ce._injectChildStyle(
            it,
            C.parent ? C.parent.type : void 0
          );
          const un = C.subTree = y1(C);
          g(
            null,
            un,
            X,
            te,
            C,
            U,
            ee
          ), j.el = un.el;
        }
        if (Fe && At(Fe, U), !Yt && (me = Ce && Ce.onVnodeMounted)) {
          const un = j;
          At(
            () => fn(me, Ee, un),
            U
          );
        }
        (j.shapeFlag & 256 || Ee && Ko(Ee.vnode) && Ee.vnode.shapeFlag & 256) && C.a && At(C.a, U), C.isMounted = !0, j = X = te = null;
      }
    };
    C.scope.on();
    const he = C.effect = new Hu(ue);
    C.scope.off();
    const ae = C.update = he.run.bind(he), ke = C.job = he.runIfDirty.bind(he);
    ke.i = C, ke.id = C.uid, he.scheduler = () => Wl(ke), mo(C, !0), ae();
  }, I = (C, j, X) => {
    j.component = C;
    const te = C.vnode.props;
    C.vnode = j, C.next = null, e4(C, j.props, te, X), s4(C, j.children, X), wn(), c2(C), kn();
  }, G = (C, j, X, te, U, ee, Q, ue, he = !1) => {
    const ae = C && C.children, ke = C ? C.shapeFlag : 0, me = j.children, { patchFlag: xe, shapeFlag: Ce } = j;
    if (xe > 0) {
      if (xe & 128) {
        ie(
          ae,
          me,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he
        );
        return;
      } else if (xe & 256) {
        oe(
          ae,
          me,
          X,
          te,
          U,
          ee,
          Q,
          ue,
          he
        );
        return;
      }
    }
    Ce & 8 ? (ke & 16 && J(ae, U, ee), me !== ae && u(X, me)) : ke & 16 ? Ce & 16 ? ie(
      ae,
      me,
      X,
      te,
      U,
      ee,
      Q,
      ue,
      he
    ) : J(ae, U, ee, !0) : (ke & 8 && u(X, ""), Ce & 16 && R(
      me,
      X,
      te,
      U,
      ee,
      Q,
      ue,
      he
    ));
  }, oe = (C, j, X, te, U, ee, Q, ue, he) => {
    C = C || wo, j = j || wo;
    const ae = C.length, ke = j.length, me = Math.min(ae, ke);
    let xe;
    for (xe = 0; xe < me; xe++) {
      const Ce = j[xe] = he ? Tn(j[xe]) : vn(j[xe]);
      g(
        C[xe],
        Ce,
        X,
        null,
        U,
        ee,
        Q,
        ue,
        he
      );
    }
    ae > ke ? J(
      C,
      U,
      ee,
      !0,
      !1,
      me
    ) : R(
      j,
      X,
      te,
      U,
      ee,
      Q,
      ue,
      he,
      me
    );
  }, ie = (C, j, X, te, U, ee, Q, ue, he) => {
    let ae = 0;
    const ke = j.length;
    let me = C.length - 1, xe = ke - 1;
    for (; ae <= me && ae <= xe; ) {
      const Ce = C[ae], Ie = j[ae] = he ? Tn(j[ae]) : vn(j[ae]);
      if (xs(Ce, Ie))
        g(
          Ce,
          Ie,
          X,
          null,
          U,
          ee,
          Q,
          ue,
          he
        );
      else
        break;
      ae++;
    }
    for (; ae <= me && ae <= xe; ) {
      const Ce = C[me], Ie = j[xe] = he ? Tn(j[xe]) : vn(j[xe]);
      if (xs(Ce, Ie))
        g(
          Ce,
          Ie,
          X,
          null,
          U,
          ee,
          Q,
          ue,
          he
        );
      else
        break;
      me--, xe--;
    }
    if (ae > me) {
      if (ae <= xe) {
        const Ce = xe + 1, Ie = Ce < ke ? j[Ce].el : te;
        for (; ae <= xe; )
          g(
            null,
            j[ae] = he ? Tn(j[ae]) : vn(j[ae]),
            X,
            Ie,
            U,
            ee,
            Q,
            ue,
            he
          ), ae++;
      }
    } else if (ae > xe)
      for (; ae <= me; )
        ve(C[ae], U, ee, !0), ae++;
    else {
      const Ce = ae, Ie = ae, Fe = /* @__PURE__ */ new Map();
      for (ae = Ie; ae <= xe; ae++) {
        const Vt = j[ae] = he ? Tn(j[ae]) : vn(j[ae]);
        Vt.key != null && Fe.set(Vt.key, ae);
      }
      let Ee, et = 0;
      const it = xe - Ie + 1;
      let Yt = !1, un = 0;
      const En = new Array(it);
      for (ae = 0; ae < it; ae++) En[ae] = 0;
      for (ae = Ce; ae <= me; ae++) {
        const Vt = C[ae];
        if (et >= it) {
          ve(Vt, U, ee, !0);
          continue;
        }
        let dn;
        if (Vt.key != null)
          dn = Fe.get(Vt.key);
        else
          for (Ee = Ie; Ee <= xe; Ee++)
            if (En[Ee - Ie] === 0 && xs(Vt, j[Ee])) {
              dn = Ee;
              break;
            }
        dn === void 0 ? ve(Vt, U, ee, !0) : (En[dn - Ie] = ae + 1, dn >= un ? un = dn : Yt = !0, g(
          Vt,
          j[dn],
          X,
          null,
          U,
          ee,
          Q,
          ue,
          he
        ), et++);
      }
      const t1 = Yt ? l4(En) : wo;
      for (Ee = t1.length - 1, ae = it - 1; ae >= 0; ae--) {
        const Vt = Ie + ae, dn = j[Vt], n1 = j[Vt + 1], o1 = Vt + 1 < ke ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          n1.el || Ns(n1)
        ) : te;
        En[ae] === 0 ? g(
          null,
          dn,
          X,
          o1,
          U,
          ee,
          Q,
          ue,
          he
        ) : Yt && (Ee < 0 || ae !== t1[Ee] ? ne(dn, X, o1, 2) : Ee--);
      }
    }
  }, ne = (C, j, X, te, U = null) => {
    const { el: ee, type: Q, transition: ue, children: he, shapeFlag: ae } = C;
    if (ae & 6) {
      ne(C.component.subTree, j, X, te);
      return;
    }
    if (ae & 128) {
      C.suspense.move(j, X, te);
      return;
    }
    if (ae & 64) {
      Q.move(C, j, X, de);
      return;
    }
    if (Q === Z) {
      o(ee, j, X);
      for (let me = 0; me < he.length; me++)
        ne(he[me], j, X, te);
      o(C.anchor, j, X);
      return;
    }
    if (Q === Va) {
      _(C, j, X);
      return;
    }
    if (te !== 2 && ae & 1 && ue)
      if (te === 0)
        ue.persisted && !ee[yr] ? o(ee, j, X) : (ue.beforeEnter(ee), o(ee, j, X), At(() => ue.enter(ee), U));
      else {
        const { leave: me, delayLeave: xe, afterLeave: Ce } = ue, Ie = () => {
          C.ctx.isUnmounted ? s(ee) : o(ee, j, X);
        }, Fe = () => {
          const Ee = ee._isLeaving || !!ee[yr];
          ee._isLeaving && ee[yr](
            !0
            /* cancelled */
          ), ue.persisted && !Ee ? Ie() : me(ee, () => {
            Ie(), Ce && Ce();
          });
        };
        xe ? xe(ee, Ie, Fe) : Fe();
      }
    else
      o(ee, j, X);
  }, ve = (C, j, X, te = !1, U = !1) => {
    const {
      type: ee,
      props: Q,
      ref: ue,
      children: he,
      dynamicChildren: ae,
      shapeFlag: ke,
      patchFlag: me,
      dirs: xe,
      cacheIndex: Ce,
      memo: Ie
    } = C;
    if ((me === -2 || ae && ae.hasOnce) && (U = !1), ue != null && (wn(), Ds(ue, null, X, C, !0), kn()), Ce != null && (!C.ctx || C.ctx === j) && (j.renderCache[Ce] = void 0), ke & 256 && j.ctx.deactivate(C))
      return;
    const Fe = ke & 1 && xe, Ee = !Ko(C);
    let et;
    if (Ee && (et = Q && Q.onVnodeBeforeUnmount) && fn(et, j, C), ke & 6)
      fe(C.component, X, te);
    else {
      if (ke & 128) {
        C.suspense.unmount(X, te);
        return;
      }
      Fe && vo(C, null, j, "beforeUnmount"), ke & 64 ? C.type.remove(
        C,
        j,
        X,
        de,
        te
      ) : ae && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !ae.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (ee !== Z || me > 0 && me & 64) ? J(
        ae,
        j,
        X,
        !1,
        !0
      ) : (ee === Z && me & 384 || !U && ke & 16) && J(he, j, X), te && we(C);
    }
    const it = Ie != null && Ce == null;
    (Ee && (et = Q && Q.onVnodeUnmounted) || Fe || it) && At(() => {
      et && fn(et, j, C), Fe && vo(C, null, j, "unmounted"), it && (C.el = null);
    }, X);
  }, we = (C) => {
    const { type: j, el: X, anchor: te, transition: U } = C, ee = j === Z;
    if (ee && !U) {
      re(X, te);
      return;
    }
    if (j === Va) {
      z(C), U && !U.persisted && U.afterLeave && U.afterLeave();
      return;
    }
    const Q = ee ? Jr(C) : C, ue = () => {
      ee ? h(X) && re(X, te) : s(X), U && !U.persisted && U.afterLeave && U.afterLeave();
    };
    if (Q && Q.shapeFlag & 1 && U && !U.persisted) {
      const { leave: he, delayLeave: ae } = U, ke = Q.el, me = () => he(ke, ue);
      ae ? ae(ke, ue, me) : me();
    } else
      ue();
  }, re = (C, j) => {
    let X;
    for (; C !== j; )
      X = p(C), s(C), C = X;
    s(j);
  }, fe = (C, j, X) => {
    const { bum: te, scope: U, job: ee, subTree: Q, um: ue, m: he, a: ae } = C;
    k1(he), k1(ae), te && Ba(te), U.stop(), ee ? (ee.flags |= 8, ve(Q, C, j, X)) : Q && (Q.transition = C.vnode.transition, ve(Q, C, j, X)), ue && At(ue, j);
    const ke = () => {
      C.isUnmounted = !0;
    };
    ke.flags = 16, At(ke, j);
  }, J = (C, j, X, te = !1, U = !1, ee = 0) => {
    for (let Q = ee; Q < C.length; Q++)
      ve(C[Q], j, X, te, U);
  }, le = (C) => {
    if (C.shapeFlag & 6)
      return le(C.component.subTree);
    if (C.shapeFlag & 128)
      return C.suspense.next();
    const j = p(C.anchor || C.el), X = j && j[kh];
    return X ? p(X) : j;
  }, q = (C, j, X) => {
    const te = C && j._vnode ? void 0 : C && C.component ? C.component.uid : v4();
    vh(() => {
      C == null ? j._vnode && ve(j._vnode, null, null, !0) : g(
        j._vnode || null,
        C,
        j,
        null,
        null,
        null,
        X
      ), j._vnode = C;
    }, te);
  }, de = {
    p: g,
    um: ve,
    m: ne,
    r: we,
    mt: B,
    mc: R,
    pc: G,
    pbc: N,
    n: le,
    o: e
  };
  return {
    render: q,
    hydrate: void 0,
    createApp: Uh(q)
  };
}
function wr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function mo({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function r4(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function P2(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (Me(o) && Me(s))
    for (let a = 0; a < o.length; a++) {
      const i = o[a];
      let r = s[a];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = s[a] = Tn(s[a]), r.el = i.el), !n && r.patchFlag !== -2 && P2(i, r)), r.type === Ni && (r.patchFlag === -1 && (r = s[a] = Tn(r)), r.el = i.el), r.type === Zt && !r.el && (r.el = i.el);
    }
}
function l4(e) {
  const t = e.slice(), n = [0];
  let o, s, a, i, r;
  const c = e.length;
  for (o = 0; o < c; o++) {
    const f = e[o];
    if (f !== 0) {
      if (s = n[n.length - 1], e[s] < f) {
        t[o] = s, n.push(o);
        continue;
      }
      for (a = 0, i = n.length - 1; a < i; )
        r = a + i >> 1, e[n[r]] < f ? a = r + 1 : i = r;
      f < e[n[a]] && (a > 0 && (t[o] = n[a - 1]), n[a] = o);
    }
  }
  for (a = n.length, i = n[a - 1]; a-- > 0; )
    n[a] = i, i = t[i];
  return n;
}
function I2(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : I2(t);
}
function k1(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Ns(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Ns(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Ns(n.activeBranch) : null;
}
const D2 = (e) => e.__isSuspense, c4 = /* @__PURE__ */ Symbol("_deferredEnter");
function u4(e, t) {
  t && t.pendingBranch ? Me(e) ? t.effects.push(...e) : t.effects.push(e) : ph(e);
}
const Z = /* @__PURE__ */ Symbol.for("v-fgt"), Ni = /* @__PURE__ */ Symbol.for("v-txt"), Zt = /* @__PURE__ */ Symbol.for("v-cmt"), Va = /* @__PURE__ */ Symbol.for("v-stc"), Bn = [];
let Ft = null;
function y(e = !1) {
  Bn.push(Ft = e ? null : []);
}
function Yl() {
  Bn.pop(), Ft = Bn[Bn.length - 1] || null;
}
let Ks = 1;
function Ya(e, t = !1) {
  Ks += e, e < 0 && Ft && t && (Ft.hasOnce = !0);
}
function R2(e) {
  return e.dynamicChildren = Ks > 0 ? Ft || wo : null, Yl(), Ks > 0 && Ft && Ft.push(e), e;
}
function $(e, t, n, o, s, a) {
  return R2(
    b(
      e,
      t,
      n,
      o,
      s,
      a,
      !0
    )
  );
}
function se(e, t, n, o, s) {
  return R2(
    D(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function os(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function xs(e, t) {
  return e.type === t.type && e.key === t.key;
}
const N2 = ({ key: e }) => e ?? null, Fa = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? nt(e) || /* @__PURE__ */ st(e) || Se(e) ? { i: Mt, r: e, k: t, f: !!n } : e : null);
function b(e, t = null, n = null, o = 0, s = null, a = e === Z ? 0 : 1, i = !1, r = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && N2(t),
    ref: t && Fa(t),
    scopeId: f2,
    slotScopeIds: null,
    children: n,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: a,
    patchFlag: o,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: Mt
  };
  return r ? (Ja(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= nt(n) ? 8 : 16), Ks > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ft && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || a & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Ft.push(c), c;
}
const D = d4;
function d4(e, t = null, n = null, o = 0, s = null, a = !1) {
  if ((!e || e === g2) && (e = Zt), os(e)) {
    const r = ss(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Ja(r, n), Ks > 0 && !a && Ft && (r.shapeFlag & 6 ? Ft[Ft.indexOf(e)] = r : Ft.push(r)), r.patchFlag = -2, r;
  }
  if (x4(e) && (e = e.__vccOpts), t) {
    t = f4(t);
    let { class: r, style: c } = t;
    r && !nt(r) && (t.class = Qe(r)), He(c) && (/* @__PURE__ */ Pi(c) && !Me(c) && (c = pt({}, c)), t.style = Te(c));
  }
  const i = nt(e) ? 1 : D2(e) ? 128 : Di(e) ? 64 : He(e) ? 4 : Se(e) ? 2 : 0;
  return b(
    e,
    t,
    n,
    o,
    s,
    i,
    a,
    !0
  );
}
function f4(e) {
  return e ? /* @__PURE__ */ Pi(e) ? pt({}, e) : E2(e) ? pt({}, e[q2] || e) : e : null;
}
function ss(e, t, n = !1, o = !1) {
  const { props: s, ref: a, patchFlag: i, children: r, transition: c } = e, f = t ? Xo(s || {}, t) : s, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && N2(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && a ? Me(a) ? a.concat(Fa(t)) : [a, Fa(t)] : Fa(t)
    ) : a,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: r,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== Z ? i === -1 ? 16 : i | 16 : i,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: c,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && ss(e.ssContent),
    ssFallback: e.ssFallback && ss(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && o && Is(
    u,
    c.clone(u)
  ), u;
}
function ce(e = " ", t = 0) {
  return D(Ni, null, e, t);
}
function h4(e, t) {
  const n = D(Va, null, e);
  return n.staticCount = t, n;
}
function A(e = "", t = !1) {
  return t ? (y(), se(Zt, null, e)) : D(Zt, null, e);
}
function vn(e) {
  return e == null || typeof e == "boolean" ? D(Zt) : Me(e) ? D(
    Z,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : os(e) ? Tn(e) : D(Ni, null, String(e));
}
function Tn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : ss(e);
}
function Ja(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (Me(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Ja(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !E2(t) ? t._ctx = Mt : s === 3 && Mt && (Mt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Se(t)) {
    if (o & 65) {
      Ja(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Mt }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [ce(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Xo(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Qe([t.class, o.class]));
      else if (s === "style")
        t.style = Te([t.style, o.style]);
      else if (zi(s)) {
        const a = t[s], i = o[s];
        i && a !== i && !(Me(a) && a.includes(i)) ? t[s] = a ? [].concat(a, i) : i : i == null && a == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Si(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function fn(e, t, n, o = null) {
  rn(e, t, 7, [
    n,
    o
  ]);
}
const p4 = /* @__PURE__ */ x2();
let B2 = 0;
function v4() {
  return B2;
}
function m4(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || p4, a = {
    uid: B2++,
    vnode: e,
    type: o,
    parent: t,
    appContext: s,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Fu(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(s.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: j2(o, s),
    emitsOptions: M2(o, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Ne,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: Ne,
    data: Ne,
    props: Ne,
    attrs: Ne,
    slots: Ne,
    refs: Ne,
    setupState: Ne,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = Kh.bind(null, a), e.ce && e.ce(a), a;
}
let zt = null;
const Jl = () => zt || Mt;
let Qa, Gs;
{
  const e = Ai(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (a) => {
      s.length > 1 ? s.forEach((i) => i(a)) : s[0](a);
    };
  };
  Qa = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => zt = n
  ), Gs = t(
    "__VUE_SSR_SETTERS__",
    (n) => Xs = n
  );
}
const da = (e) => {
  const t = zt;
  return Qa(e), e.scope.on(), () => {
    e.scope.off(), Qa(t);
  };
}, x1 = () => {
  zt && zt.scope.off(), Qa(null);
};
function V2(e) {
  return e.vnode.shapeFlag & 4;
}
let Xs = !1;
function g4(e, t = !1, n = !1) {
  t && Gs(t);
  const { props: o, children: s } = e.vnode, a = V2(e);
  Qh(e, o, a, t), o4(e, s, n || t);
  const i = a ? y4(e, t) : void 0;
  return t && Gs(!1), i;
}
function y4(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Dh);
  const { setup: o } = n;
  if (o) {
    wn();
    const s = e.setupContext = o.length > 1 ? w4(e) : null, a = da(e), i = ua(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), r = Pu(i);
    if (kn(), a(), (r || e.sp) && !Ko(e) && v2(e), r) {
      if (i.then(x1, x1), t)
        return i.then((c) => {
          Gs(!0);
          try {
            $1(e, c, t);
          } finally {
            Gs(!1);
          }
        }).catch((c) => {
          Ii(c, e, 0, void 0, !0), e.ssrRender = (f, u) => u("<!---->");
        });
      e.asyncDep = i;
    } else
      $1(e, i);
  } else
    F2(e);
}
function $1(e, t, n) {
  Se(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : He(t) && (e.setupState = Ul(t)), F2(e);
}
function F2(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || gn);
  {
    const s = da(e);
    wn();
    try {
      Nh(e);
    } finally {
      kn(), s();
    }
  }
}
const q2 = /* @__PURE__ */ Symbol(), b4 = {
  get(e, t) {
    return xt(e, "get", ""), t === q2 ? e : e[t];
  }
};
function w4(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, b4),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Bi(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ul(Q0(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Rs)
        return Rs[n](e);
    },
    has(t, n) {
      return n in t || n in Rs;
    }
  })) : e.proxy;
}
function k4(e, t = !0) {
  return Se(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function x4(e) {
  return Se(e) && "__vccOpts" in e;
}
const F = (e, t) => /* @__PURE__ */ ch(e, t, Xs);
function Xt(e, t, n) {
  try {
    Ya(-1);
    const o = arguments.length;
    return o === 2 ? He(t) && !Me(t) ? os(t) ? D(e, null, [t]) : D(e, t) : D(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && os(n) && (n = [n]), D(e, t, n));
  } finally {
    Ya(1);
  }
}
const $4 = "3.5.47";
let ol;
const M1 = typeof window < "u" && window.trustedTypes;
if (M1)
  try {
    ol = /* @__PURE__ */ M1.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const H2 = ol ? (e) => ol.createHTML(e) : (e) => e, M4 = "http://www.w3.org/2000/svg", _4 = "http://www.w3.org/1998/Math/MathML", An = typeof document < "u" ? document : null, _1 = An && /* @__PURE__ */ An.createElement("template"), C4 = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? An.createElementNS(M4, e) : t === "mathml" ? An.createElementNS(_4, e) : n ? An.createElement(e, { is: n }) : An.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => An.createTextNode(e),
  createComment: (e) => An.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => An.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, o, s, a) {
    const i = n ? n.previousSibling : t.lastChild;
    if (s && (s === a || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === a || !(s = s.nextSibling)); )
        ;
    else {
      _1.innerHTML = H2(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const r = _1.content;
      if (o === "svg" || o === "mathml") {
        const c = r.firstChild;
        for (; c.firstChild; )
          r.appendChild(c.firstChild);
        r.removeChild(c);
      }
      t.insertBefore(r, n);
    }
    return [
      // first
      i ? i.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, z4 = /* @__PURE__ */ Symbol("_vtc");
function S4(e, t, n) {
  const o = e[z4];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const ei = /* @__PURE__ */ Symbol("_vod"), U2 = /* @__PURE__ */ Symbol("_vsh"), Ql = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[ei] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : $s(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), $s(e, !0), o.enter(e)) : o.leave(e, () => {
      $s(e, !1);
    }) : $s(e, t));
  },
  beforeUnmount(e, { value: t }) {
    $s(e, t);
  }
};
function $s(e, t) {
  e.style.display = t ? e[ei] : "none", e[U2] = !t;
}
const E4 = /* @__PURE__ */ Symbol(""), O4 = /(?:^|;)\s*display\s*:/;
function j4(e, t, n) {
  const o = e.style, s = nt(n);
  let a = !1;
  if (n && !s) {
    if (t)
      if (nt(t))
        for (const i of t.split(";")) {
          const r = i.slice(0, i.indexOf(":")).trim();
          n[r] == null && Es(o, r, "");
        }
      else
        for (const i in t)
          n[i] == null && Es(o, i, "");
    for (const i in n) {
      i === "display" && (a = !0);
      const r = n[i];
      r != null ? L4(
        e,
        i,
        !nt(t) && t ? t[i] : void 0,
        r
      ) || Es(o, i, r) : Es(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[E4];
      i && (n += ";" + i), o.cssText = n, a = O4.test(n);
    }
  } else t && e.removeAttribute("style");
  ei in e && ((!s || t !== n) && (e[ei] = a ? o.display : ""), e[U2] && (o.display = "none"));
}
const Ea = /\s*!important$/;
function Es(e, t, n) {
  if (Me(n))
    n.forEach((o) => Es(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Ea.test(n) ? e.setProperty(t, n.replace(Ea, ""), "important") : e.setProperty(t, n);
  else {
    const o = A4(e, t);
    Ea.test(n) ? e.setProperty(
      Wn(o),
      n.replace(Ea, ""),
      "important"
    ) : e[o] = n;
  }
}
const C1 = ["Webkit", "Moz", "ms"], kr = {};
function A4(e, t) {
  const n = kr[t];
  if (n)
    return n;
  let o = St(t);
  if (o !== "filter" && o in e)
    return kr[t] = o;
  o = ji(o);
  for (let s = 0; s < C1.length; s++) {
    const a = C1[s] + o;
    if (a in e)
      return kr[t] = a;
  }
  return t;
}
function L4(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && nt(o) && n === o;
}
const z1 = "http://www.w3.org/1999/xlink";
function S1(e, t, n, o, s, a = O0(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(z1, t.slice(6, t.length)) : e.setAttributeNS(z1, t, n) : n == null || a && !Nu(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    a ? "" : Ut(n) ? String(n) : n
  );
}
function E1(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? H2(n) : n);
    return;
  }
  const a = e.tagName;
  if (t === "value" && a !== "PROGRESS" && // custom elements may use _value internally
  !a.includes("-")) {
    const r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (r !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const r = typeof e[t];
    r === "boolean" ? n = Nu(n) : n == null && r === "string" ? (n = "", i = !0) : r === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function yo(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function T4(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const O1 = /* @__PURE__ */ Symbol("_vei");
function P4(e, t, n, o, s = null) {
  const a = e[O1] || (e[O1] = {}), i = a[t];
  if (o && i)
    i.value = o;
  else {
    const [r, c] = R4(t);
    if (o) {
      const f = a[t] = V4(
        o,
        s
      );
      yo(e, r, f, c);
    } else i && (T4(e, r, i, c), a[t] = void 0);
  }
}
const I4 = /(Once|Passive|Capture)$/, D4 = /^on:?(?:Once|Passive|Capture)$/;
function R4(e) {
  let t, n;
  for (; (n = e.match(I4)) && !D4.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Wn(e.slice(2)), t];
}
let xr = 0;
const N4 = /* @__PURE__ */ Promise.resolve(), B4 = () => xr || (N4.then(() => xr = 0), xr = Date.now());
function V4(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const s = n.value;
    if (Me(s)) {
      const a = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        a.call(o), o._stopped = !0;
      };
      const i = s.slice(), r = [o];
      for (let c = 0; c < i.length && !o._stopped; c++) {
        const f = i[c];
        f && rn(
          f,
          t,
          5,
          r
        );
      }
    } else
      rn(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = B4(), n;
}
const j1 = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, F4 = (e, t, n, o, s, a) => {
  const i = s === "svg";
  t === "class" ? S4(e, o, i) : t === "style" ? j4(e, n, o) : zi(t) ? Si(t) || P4(e, t, n, o, a) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : q4(e, t, o, i)) ? (E1(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && S1(e, t, o, i, a, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (H4(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !nt(o))) ? E1(e, St(t), o, a, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), S1(e, t, o, i));
};
function q4(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && j1(t) && Se(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return j1(t) && nt(n) ? !1 : t in e;
}
function H4(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = St(t);
  return Array.isArray(n) ? n.some((s) => St(s) === o) : Object.keys(n).some((s) => St(s) === o);
}
const ti = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return Me(t) ? (n) => Ba(t, n) : t;
};
function U4(e) {
  e.target.composing = !0;
}
function A1(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const ko = /* @__PURE__ */ Symbol("_assign"), Oa = /* @__PURE__ */ Symbol("_initialValue");
function $r(e, t, n) {
  return t && (e = e.trim()), n && (e = ca(e)), e;
}
const xn = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Oa] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Oa] = e.defaultValue.replace(/\r\n?/g, `
`))), e[ko] = ti(s);
    const a = o || s.props && s.props.type === "number";
    yo(e, t ? "change" : "input", (i) => {
      i.target.composing || e[ko]($r(e.value, n, a));
    }), (n || a) && yo(e, "change", () => {
      e.value = $r(e.value, n, a);
    }), t || (yo(e, "compositionstart", U4), yo(e, "compositionend", A1), yo(e, "change", A1));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", a = e[Oa];
    delete e[Oa], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[ko]($r(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: a } }, i) {
    if (e[ko] = ti(i), e.composing) return;
    const r = (a || e.type === "number") && !/^0\d/.test(e.value) ? ca(e.value) : e.value, c = t ?? "";
    if (r === c)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, W2 = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, o) {
    e._modelValue = t, yo(e, "change", () => {
      const s = Array.prototype.filter.call(e.options, (c) => c.selected).map(
        (c) => n ? ca(ni(c)) : ni(c)
      ), a = e.multiple, i = a ? zo(e._modelValue) ? new Set(s) : s : s[0], r = e._pendingValue = [
        a,
        a ? Me(i) ? s.slice() : s : i
      ];
      try {
        e[ko](i);
      } finally {
        yt(() => {
          e._pendingValue === r && (e._pendingValue = void 0);
        });
      }
    }), e[ko] = ti(o);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    L1(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[ko] = ti(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const o = e._pendingValue;
    e._pendingValue = void 0, (!o || o[0] !== e.multiple || !W4(t, o[1], o[0])) && L1(e, t, n);
  }
};
function W4(e, t, n) {
  if (!n || Me(e)) return io(e, t);
  if (zo(e)) {
    if (e.size !== t.length) return !1;
    for (const o of t)
      if (!e.has(o)) return !1;
    return !0;
  }
  return !1;
}
function L1(e, t, n = !1) {
  const o = e.multiple, s = Me(t);
  if (!(o && !s && !zo(t))) {
    for (let a = 0, i = e.options.length; a < i; a++) {
      const r = e.options[a], c = ni(r);
      if (o)
        if (s) {
          const f = typeof c;
          f === "string" || f === "number" ? r.selected = t.some((u) => String(u) === String(c)) : r.selected = L0(t, c) > -1;
        } else
          r.selected = t.has(c) || n && typeof c == "string" && t.has(ca(c));
      else if (io(ni(r), t)) {
        e.selectedIndex !== a && (e.selectedIndex = a);
        return;
      }
    }
    !o && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function ni(e) {
  return "_value" in e ? e._value : e.value;
}
const K4 = ["ctrl", "shift", "alt", "meta"], G4 = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => K4.some((n) => e[`${n}Key`] && !t.includes(n))
}, Ve = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), o = t.join(".");
  return n[o] || (n[o] = ((s, ...a) => {
    for (let i = 0; i < t.length; i++) {
      const r = G4[t[i]];
      if (r && r(s, t)) return;
    }
    return e(s, ...a);
  }));
}, X4 = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, It = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), o = t.join("."), s = n[o];
  if (s) return s;
  const a = t.some((i) => i === "left" || i === "right");
  return n[o] = ((i) => {
    if (!("key" in i))
      return a ? e(i) : void 0;
    const r = Wn(i.key);
    if (t.some(
      (c) => c === r || X4[c] === r
    ))
      return e(i);
  });
}, Z4 = /* @__PURE__ */ pt({ patchProp: F4 }, C4);
let T1;
function K2() {
  return T1 || (T1 = a4(Z4));
}
const oi = ((...e) => {
  K2().render(...e);
}), Y4 = ((...e) => {
  const t = K2().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = Q4(o);
    if (!s) return;
    const a = t._component;
    !Se(a) && !a.render && !a.template && (a.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, J4(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function J4(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Q4(e) {
  return nt(e) ? document.querySelector(e) : e;
}
function ep(e, t, n) {
  const o = `#initial-state-${e}-${t}`;
  if (window._nc_initial_state?.has(o))
    return window._nc_initial_state.get(o);
  window._nc_initial_state || (window._nc_initial_state = /* @__PURE__ */ new Map());
  const s = document.querySelector(o);
  if (s === null) {
    if (n !== void 0)
      return n;
    throw new Error(`Could not find initial state ${t} of ${e}`);
  }
  try {
    const a = JSON.parse(atob(s.value));
    return window._nc_initial_state.set(o, a), a;
  } catch (a) {
    if (console.error("[@nextcloud/initial-state] Could not parse initial state", { key: t, app: e, error: a }), n !== void 0)
      return n;
    throw new Error(`Could not parse initial state ${t} of ${e}`, { cause: a });
  }
}
const G2 = "onespace";
function ec(e, ...t) {
  return ep(G2, e, ...t);
}
const tp = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
function P1(e, t) {
  return t ? e.replace(tp, (n, o) => Object.hasOwn(t, o) ? String(t[o] ?? "") : n) : e;
}
function I1(e, t) {
  if (!e || typeof e != "string") return t;
  try {
    return Intl.getCanonicalLocales(e.replaceAll("_", "-"))[0] || t;
  } catch {
    return t;
  }
}
function np(e = {}, t) {
  const n = I1(e?.language, "nl"), o = I1(t, n === "nl" ? "nl-NL" : n), s = e?.messages || {}, a = (u) => Object.hasOwn(s, u) ? s[u] : void 0, i = new Intl.PluralRules(n), r = new Intl.NumberFormat(o);
  return { language: n, locale: o, t: (u, h) => {
    const p = a(u);
    return P1(typeof p == "string" && p ? p : u, h);
  }, n: (u, h, p, v) => {
    const m = i.select(p), g = a(u), w = a(h), k = w && typeof w == "object" ? w : {}, x = k[m] || (m === "one" ? g : k.other || w), _ = Number(p) === 1 ? u : h;
    return P1(typeof x == "string" && x ? x : _, { ...v, count: r.format(p) });
  } };
}
const op = typeof document > "u" ? {} : ec("i18n", {}), sp = typeof document > "u" ? void 0 : document.documentElement.dataset.locale, { t: d, n: X2, locale: as } = np(op, sp), Z2 = [
  { type: "process", name: d("Proces"), style: "rounded=1;arcSize=20;osType=process" },
  { type: "terminator", name: d("Start / einde"), style: "rounded=1;arcSize=100" },
  { type: "decision", name: d("Beslissing"), style: "rhombus", w: 160, h: 110 },
  { type: "data", name: d("Invoer / uitvoer"), style: "shape=parallelogram", w: 180 },
  { type: "database", name: d("Database"), style: "shape=cylinder3", w: 120, h: 100 },
  { type: "document", name: d("Document"), style: "shape=document" },
  { type: "subprocess", name: d("Subproces"), style: "shape=process" },
  { type: "preparation", name: d("Voorbereiding"), style: "shape=hexagon" },
  { type: "delay", name: d("Vertraging"), style: "shape=mxgraph.flowchart.delay" },
  { type: "ellipse", name: d("Ellips"), style: "ellipse" },
  { type: "cloud", name: d("Cloud"), style: "ellipse;shape=cloud", w: 170, h: 100 },
  { type: "server", name: d("Server"), style: "shape=mxgraph.networks.server", w: 120, h: 100 },
  { type: "screen", name: d("Werkstation"), style: "shape=mxgraph.networks.pc", w: 130, h: 100 },
  { type: "actor", name: d("Actor"), style: "shape=umlActor;verticalLabelPosition=bottom", w: 100, h: 120 },
  { type: "note", name: d("Notitie"), style: "shape=note", w: 160, h: 120 },
  { type: "text", name: d("Tekst"), style: "text" },
  {
    type: "system",
    name: d("Systeem"),
    style: "shape=label;rounded=1;arcSize=28;osType=system;align=left",
    w: 220,
    h: 90
  },
  {
    type: "symbol",
    name: d("Los icoon"),
    style: "shape=image;osType=symbol;verticalLabelPosition=bottom;align=center",
    w: 120,
    h: 112
  },
  { type: "heading", name: d("Titel"), style: "text;osType=heading;align=left", w: 420, h: 70 },
  {
    type: "zone",
    name: d("Systeemgroep"),
    style: "rounded=1;arcSize=8;osType=zone;align=left;verticalAlign=top;spacing=16",
    w: 460,
    h: 320
  },
  { type: "lane", name: d("Zwembaan"), style: "swimlane;startSize=32", w: 600, h: 220 }
], co = (e) => ["system", "symbol", "zone"].includes(e), fs = (e) => ["system", "heading"].includes(e), Kt = new Map(Z2.map((e) => [e.type, e])), Y2 = [
  ["#eef5ff", "#7aa8e8", "#173b6d"],
  ["#e2f8f2", "#51b39e", "#104d45"],
  ["#fff4d8", "#dfaa45", "#754110"],
  ["#ffedf1", "#da8196", "#8c3049"],
  ["#f3efff", "#a48ae0", "#4d307c"],
  ["#eff3f7", "#657789", "#2a394a"],
  ["#1c3859", "#1c3859", "#ffffff"],
  ["#ffffff", "#647182", "#1f2c42"]
];
function qo(e) {
  const [t, n, o] = Y2[e];
  return { fill: t, stroke: n, color: o };
}
const J2 = [
  { name: d("Cloudarchitectuur"), id: "architecture" },
  { name: d("Stroomschema"), id: "flowchart" },
  { name: d("Netwerk"), id: "network" },
  { name: d("Softwarelevering"), id: "delivery" },
  { name: d("Zwembanen"), id: "swimlane" },
  { name: d("Organigram"), id: "organization" }
], si = { bendX: null, bendY: null };
function tc(e, t, n) {
  return {
    bendX: Math.max(0, Math.min(e.width, Math.round(t))),
    bendY: Math.max(0, Math.min(e.height, Math.round(n)))
  };
}
function Vi(e, t, n, o) {
  return e.bendX == null ? e : { ...e, ...tc(t, e.bendX + n, e.bendY + o) };
}
function nc(e, t) {
  if (e == null || e === "" || t == null || t === "") return si;
  const n = Math.round(Number(e)), o = Math.round(Number(t));
  return !Number.isSafeInteger(n) || !Number.isSafeInteger(o) ? si : { bendX: n, bendY: o };
}
var ap = {
  icon: [512, 512, [], "f3aa", "M339 314.9L175.4 32 336.6 32 500.2 314.9 339 314.9zM201.5 338.5l-80.6 141.5 310.5 0 80.6-141.5-310.5 0zM154.1 67.4L0 338.5 80.6 480 237 208.8 154.1 67.4z"]
}, ip = {
  icon: [640, 512, [], "e07d", "M407.9 319.9L177.1 317c-.7 0-1.4-.2-2-.5s-1.2-.8-1.6-1.4c-.4-.6-.7-1.3-.7-2s0-1.4 .2-2.1c.4-1.1 1.1-2.1 2.1-2.8s2.1-1.2 3.3-1.2l232.9-2.9c27.6-1.3 57.5-23.6 68-50.8l13.3-34.5c.4-.9 .5-1.9 .5-2.9 0-.5-.1-1.1-.2-1.6-7.4-32.2-25-61.1-50.3-82.3s-56.7-33.7-89.7-35.5-65.6 7.3-93 25.7-48 45.3-58.8 76.5c-11.3-8.5-24.9-13.3-39-13.7s-28 3.5-39.8 11.4-20.8 19.1-25.9 32.3-5.9 27.6-2.4 41.3c-52.3 1.5-94.2 44.1-94.2 96.5 0 4.7 .3 9.3 1 14 .2 1.1 .7 2.1 1.5 2.8s1.9 1.1 2.9 1.1l426.1 .1c0 0 .1 0 .1 0 1.2 0 2.3-.4 3.3-1.1s1.6-1.7 2-2.9l3.3-11.3c3.9-13.4 2.4-25.8-4.1-34.9-6-8.4-16.1-13.3-28.2-13.9zm105.9-98.8c-2.1 0-4.3 .1-6.4 .2-.8 .1-1.5 .3-2.1 .8s-1 1.1-1.3 1.8l-9.1 31.2c-3.9 13.4-2.4 25.8 4.1 34.9 6 8.4 16.1 13.3 28.2 13.9l49.2 2.9c.7 0 1.4 .2 2 .5s1.1 .8 1.5 1.4c.4 .6 .7 1.3 .8 2s0 1.5-.2 2.1c-.4 1.1-1.1 2.1-2.1 2.8s-2.1 1.2-3.3 1.2l-51.1 2.9c-27.8 1.3-57.7 23.6-68.1 50.8l-3.7 9.6c-.2 .4-.2 .8-.2 1.3s.2 .8 .4 1.2 .6 .7 .9 .9 .8 .3 1.2 .3c0 0 .1 0 .1 0l175.9 0c1 0 2-.3 2.8-.9s1.4-1.5 1.7-2.4c3.1-11.1 4.7-22.5 4.7-34 0-69.3-56.5-125.5-126.1-125.5z"]
}, rp = {
  icon: [576, 512, [], "f7df", "M469.2 75c0-20.1-8-39.3-22.2-53.5s-33.4-22.2-53.5-22.2-39.3 8-53.5 22.2-22.2 33.4-22.2 53.5c0 20.1 8 39.3 22.1 53.5s33.4 22.1 53.5 22.1 39.3-8 53.5-22.1 22.1-33.4 22.1-53.5l.1 0zm-315 165.7a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM57 346c18.6 46.9 51 87 93 115.1s91.5 42.6 142 41.7c-14.7-18.6-22.9-41.5-23.2-65.2-6.8-.9-13.3-2.1-19.5-3.4-26.8-5.7-51.9-17.3-73.6-34s-39.3-38.1-51.7-62.5c-20.9 9.9-44.5 12.8-67.1 8.2l.1 .1zm395.1 89.8a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM444 351.6c18.5 14.8 31.6 35.2 37.2 58.2 33.3-41.3 52.6-92.2 54.8-145.2s-12.5-105.4-42.2-149.4c-8.6 21.5-24 39.6-43.8 51.6 15.4 28.6 22.9 60.8 21.9 93.2s-10.7 64-28 91.6l.1 0zM101.1 135.4c12.4 2.7 24.3 7.5 35.1 14.3 16.6-24.2 38.9-44.1 64.8-58S255.8 70.4 285.2 70c.2-5.9 .9-11.9 2-17.7 3.6-16.7 11.1-32.3 21.8-45.5-47.7-3.8-95.4 6-137.6 28.5S94.3 91.7 70.8 133.4c2.7-.2 5.3-.3 8-.3 7.5 0 15 .8 22.4 2.3l-.1 0z"]
}, lp = {
  icon: [512, 512, [], "e7cf", "M196.4 185.8l0-48.6c0-4.1 1.5-7.2 5.1-9.2l97.8-56.3c13.3-7.7 29.2-11.3 45.6-11.3 61.4 0 100.4 47.6 100.4 98.3 0 3.6 0 7.7-.5 11.8L343.3 111.1c-6.1-3.6-12.3-3.6-18.4 0L196.4 185.8zM424.7 375.2l0-116.2c0-7.2-3.1-12.3-9.2-15.9L287 168.4 329 144.3c3.6-2 6.7-2 10.2 0L437 200.7c28.2 16.4 47.1 51.2 47.1 85 0 38.9-23 74.8-59.4 89.6l0 0zM166.2 272.8l-42-24.6c-3.6-2-5.1-5.1-5.1-9.2l0-112.6c0-54.8 42-96.3 98.8-96.3 21.5 0 41.5 7.2 58.4 20L175.4 108.5c-6.1 3.6-9.2 8.7-9.2 15.9l0 148.5 0 0zm90.4 52.2l-60.2-33.8 0-71.7 60.2-33.8 60.2 33.8 0 71.7-60.2 33.8zm38.7 155.7c-21.5 0-41.5-7.2-58.4-20l100.9-58.4c6.1-3.6 9.2-8.7 9.2-15.9l0-148.5 42.5 24.6c3.6 2 5.1 5.1 5.1 9.2l0 112.6c0 54.8-42.5 96.3-99.3 96.3l0 0zM173.8 366.5L76.1 310.2c-28.2-16.4-47.1-51.2-47.1-85 0-39.4 23.6-74.8 59.9-89.6l0 116.7c0 7.2 3.1 12.3 9.2 15.9l128 74.2-42 24.1c-3.6 2-6.7 2-10.2 0zm-5.6 84c-57.9 0-100.4-43.5-100.4-97.3 0-4.1 .5-8.2 1-12.3l100.9 58.4c6.1 3.6 12.3 3.6 18.4 0l128.5-74.2 0 48.6c0 4.1-1.5 7.2-5.1 9.2l-97.8 56.3c-13.3 7.7-29.2 11.3-45.6 11.3l0 0zm127 60.9c62 0 113.7-44 125.4-102.4 57.3-14.9 94.2-68.6 94.2-123.4 0-35.8-15.4-70.7-43-95.7 2.6-10.8 4.1-21.5 4.1-32.3 0-73.2-59.4-128-128-128-13.8 0-27.1 2-40.4 6.7-23-22.5-54.8-36.9-89.6-36.9-62 0-113.7 44-125.4 102.4-57.3 14.8-94.2 68.6-94.2 123.4 0 35.8 15.4 70.7 43 95.7-2.6 10.8-4.1 21.5-4.1 32.3 0 73.2 59.4 128 128 128 13.8 0 27.1-2 40.4-6.7 23 22.5 54.8 36.9 89.6 36.9z"]
}, cp = {
  icon: [512, 512, [], "f7b1", "M498.5 241.7c-72.9-72.7-169.4-169.9-241.5-241.7-165.5 164.9-242.5 241.7-242.5 241.7-7.9 7.9-7.9 20.7 0 28.7 132.8 132.3 61.8 61.5 242.5 241.6 379.4-378 15.7-16.7 241.5-241.7 8-7.9 8-20.7 0-28.6zM257 331.7l-76-75.7 76-75.7 76 75.7-76 75.7z"]
}, up = {
  icon: [448, 512, [], "f17a", "M0 93.7l183.6-25.3 0 177.4-183.6 0 0-152.1zM0 418.3l183.6 25.3 0-175.2-183.6 0 0 149.9zm203.8 28l244.2 33.7 0-211.6-244.2 0 0 177.9zm0-380.6l0 180.1 244.2 0 0-213.8-244.2 33.7z"]
}, dp = {
  icon: [512, 512, [], "f1a0", "M500 261.8C500 403.3 403.1 504 260 504 122.8 504 12 393.2 12 256S122.8 8 260 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9c-88.3-85.2-252.5-21.2-252.5 118.2 0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9l-140.8 0 0-85.3 236.1 0c2.3 12.7 3.9 24.9 3.9 41.4z"]
}, fp = {
  icon: [512, 512, [], "f78d", "M2.8 412.2c-4.5 7.6-2.1 17.5 5.5 22.2l105.9 65.2c7.7 4.7 17.7 2.4 22.4-5.3 0-.1 .1-.2 .1-.2 67.1-112.2 80.5-95.9 280.9-.7 8.1 3.9 17.8 .4 21.7-7.7 .1-.1 .1-.3 .2-.4l50.4-114.1c3.6-8.1-.1-17.6-8.1-21.3-22.2-10.4-66.2-31.2-105.9-50.3-247.9-120.6-330.8 45.7-373.1 112.6zM510.2 100.1c4.5-7.6 2.1-17.5-5.5-22.2L398.9 12.8c-7.5-5-17.6-3.1-22.6 4.4-.2 .3-.4 .6-.6 1-67.3 112.6-81.1 95.6-280.6 .9-8.1-3.9-17.8-.4-21.7 7.7-.1 .1-.1 .3-.2 .4L22.7 141.3c-3.6 8.1 .1 17.6 8.1 21.3 22.2 10.4 66.3 31.2 106 50.4 248 120 330.8-45.4 373.4-112.9z"]
}, hp = {
  icon: [512, 512, [], "e857", "M256 316.1c3.5-.1 7.2 2 8.9 5.1L293 371.7c-3.6 1.2-7.3 2.3-11.2 3.1-21.4 4.9-42.7 3.4-62-3.2l27.9-50.4c1.7-3.1 4.9-5 8.2-5.1zm50.5-23.4l57.2 9.7c-8.4 23.5-24.4 43.9-45.8 57.5l-22.2-53.6c-2-4.7 .1-10.4 4.8-12.6 1.9-.9 4.1-1.3 6-.9zm-89.1 7.7c.5 2.1 .3 4.2-.5 6l-21.8 53.3c-20.5-13.2-36.9-32.9-45.7-57.1l56.7-9.6c5.1-.9 10.1 2.4 11.3 7.5zm58.8-41l-3.9 17.1-15.8 7.6-15.9-7.7-4-17.1 11-13.7 17.7 0 11 13.7zm-73.7-16.7c3.9 3.4 4.4 9.5 1.2 13.6-1.3 1.7-3.1 2.8-5 3.3l-55.3 16.2c-2.8-25.7 3.3-50.7 16.1-71.6l43.1 38.6zm150.7-38.5c6.4 10.4 11.2 22 14.1 34.6 2.9 12.4 3.6 24.8 2.4 36.8l-55.6-16c-5-1.4-8.1-6.7-6.9-11.7 .5-2.1 1.6-3.8 3.1-5.1l42.9-38.5zm-113.8 4.4c-.2 5.2-4.7 9.4-9.9 9.4-2.1 0-4.1-.7-5.7-1.8l-47.3-33.4c14.5-14.3 33.1-24.8 54.5-29.7 3.9-.9 7.8-1.6 11.7-2l-3.3 57.6zm30.8-57.6c25 3.1 48.1 14.4 65.8 31.7l-47.1 33.2c-4.2 3-10 2.3-13.3-1.8-1.3-1.7-2-3.6-2.1-5.6l-3.3-57.5zM254.5-1.3c5.9-.3 11.7 .9 17 3.4L455 89.7c4.7 2.3 8.9 5.6 12.2 9.7s5.6 8.8 6.8 13.9l45.3 196.9c1.2 5.1 1.2 10.4 0 15.5s-3.5 9.9-6.8 13.9L385.6 497.6c-3.3 4.1-7.5 7.4-12.2 9.6s-10 3.4-15.2 3.4l-203.6 0c-5.3 0-10.5-1.2-15.2-3.4s-8.9-5.5-12.2-9.6L.2 339.7c-.7-.9-1.4-1.8-2-2.8-2.6-3.9-4.3-8.3-5.1-12.9s-.7-9.3 .3-13.8L38.7 113.4c1.2-5.1 3.5-9.9 6.8-13.9s7.5-7.4 12.2-9.7L241.1 2.1c4.2-2 8.8-3.2 13.4-3.4zm1.8 67c-6.1 0-11 5.5-11 12.2 0 .1 0 .2 0 .3 0 .9-.1 2 0 2.8 .1 3.9 1 6.9 1.5 10.4 .9 7.7 1.7 14 1.2 19.9-.5 2.2-2.1 4.3-3.6 5.7l-.2 4.6c-6.6 .5-13.2 1.6-19.8 3.1-28.5 6.5-53.1 21.1-71.8 41-1.2-.8-3.3-2.3-4-2.8-2 .3-4 .9-6.5-.6-4.9-3.3-9.4-7.9-14.8-13.4-2.5-2.6-4.3-5.1-7.2-7.7-.7-.6-1.7-1.4-2.4-2-2.3-1.8-5-2.8-7.7-2.9-3.4-.1-6.6 1.2-8.8 3.9-3.8 4.7-2.5 12 2.7 16.2 .1 0 .1 .1 .2 .1 .7 .6 1.6 1.3 2.3 1.8 3.1 2.3 6 3.5 9.1 5.3 6.6 4.1 12 7.4 16.3 11.5 1.7 1.8 2 4.9 2.2 6.3l3.5 3.2c-18.8 28.4-27.6 63.4-22.4 99.1l-4.6 1.3c-1.2 1.6-2.9 4-4.7 4.7-5.6 1.8-12 2.4-19.7 3.3-3.6 .3-6.7 .1-10.5 .8-.8 .2-2 .4-2.9 .7l-.1 0-.2 .1c-6.5 1.6-10.7 7.5-9.3 13.4 1.3 5.9 7.7 9.4 14.2 8l.2 0c.1 0 .1-.1 .2-.1 .9-.2 2.1-.4 2.8-.6 3.8-1 6.5-2.5 9.8-3.8 7.3-2.6 13.3-4.8 19.2-5.6 2.4-.2 5 1.5 6.3 2.2l4.8-.8c11 34.1 34.1 61.7 63.3 79.1l-2 4.8c.7 1.9 1.5 4.4 1 6.2-2.1 5.5-5.8 11.4-9.9 17.9-2 3-4.1 5.3-5.9 8.8-.4 .8-1 2.1-1.4 3-2.8 6-.8 13 4.7 15.6 5.5 2.6 12.2-.1 15.2-6.2l0 0c.4-.9 1-2 1.4-2.8 1.6-3.6 2.1-6.6 3.2-10.1 2.9-7.3 4.5-14.9 8.5-19.7 1.1-1.3 2.9-1.8 4.8-2.3l2.5-4.5c25.5 9.8 54 12.4 82.5 5.9 6.5-1.5 12.8-3.4 18.8-5.7 .7 1.2 2 3.6 2.3 4.2 1.9 .6 3.9 .9 5.6 3.4 3 5.1 5 11.2 7.5 18.5 1.1 3.4 1.6 6.5 3.2 10.1 .4 .8 1 2 1.4 2.8 2.9 6.1 9.7 8.8 15.2 6.2 5.4-2.6 7.5-9.6 4.7-15.6-.4-.9-1-2.1-1.4-3-1.8-3.4-3.9-5.7-5.9-8.7-4.2-6.5-7.6-11.9-9.8-17.4-.9-2.8 .2-4.6 .8-6.5-.4-.5-1.3-3.2-1.8-4.4 30.4-17.9 52.8-46.6 63.3-79.6 1.4 .2 3.9 .7 4.7 .8 1.7-1.1 3.2-2.5 6.2-2.3 5.9 .8 11.9 3 19.2 5.6 3.4 1.3 6.1 2.8 9.8 3.8 .8 .2 1.9 .4 2.8 .6 .1 0 .1 0 .2 .1l.2 0c6.5 1.4 12.8-2.2 14.2-8s-2.8-11.8-9.3-13.4c-.9-.2-2.3-.6-3.2-.7-3.8-.7-6.9-.5-10.5-.8-7.7-.8-14-1.4-19.7-3.2-2.3-.9-4-3.7-4.8-4.8l-4.4-1.3c2.3-16.6 1.7-33.9-2.3-51.3-4-17.5-11.1-33.5-20.6-47.6 1.1-1 3.3-2.9 3.9-3.5 .2-2 0-4 2.1-6.2 4.3-4.1 9.8-7.4 16.3-11.5 3.1-1.8 6-3 9.1-5.3 .7-.5 1.7-1.3 2.4-1.9 5.3-4.2 6.5-11.4 2.7-16.2s-11.1-5.2-16.4-1c-.7 .6-1.8 1.4-2.4 2-2.9 2.5-4.8 5-7.2 7.7-5.4 5.5-9.9 10.1-14.8 13.4-2.1 1.2-5.3 .8-6.7 .7l-4.2 3c-23.8-25-56.2-41-91.2-44.1-.1-1.5-.2-4.1-.2-4.9-1.4-1.4-3.2-2.5-3.6-5.5-.5-5.9 .3-12.3 1.3-19.9 .5-3.6 1.4-6.6 1.5-10.4 0-.9 0-2.2 0-3.1 0-6.7-4.9-12.2-11-12.2z"]
}, pp = {
  icon: [640, 512, [], "e8b5", "M327.8 404.7c10 0 16.4 4.2 19.3 6.6 1.3 1.1 1.6 2.4 .2 4l-.8 1.3c-1.1 1.6-2.4 1.6-4 .5-2.6-1.9-7.7-5.3-14.5-5.3-12.7 0-22.7 9.5-22.7 23.5 0 13.7 10 23.2 22.7 23.3 8.2 0 13.7-3.7 16.4-6.1 1.6-1.1 2.7-.8 3.7 .8l.8 1.1c.8 1.6 .5 2.6-.8 4-2.9 2.4-10.1 7.4-20.6 7.4-17.2 0-30.4-12.4-30.4-30.4 .3-18 13.5-30.7 30.7-30.7zm-164.2 0c15.6 0 24.3 11.1 24.3 27.8 0 1.6-1.3 2.9-2.9 2.9l-42 0c.3 14.8 10.6 23.2 22.5 23.3 7.4 0 12.7-3.2 15.3-5.3 1.6-1.1 2.9-.8 3.7 .8l.8 1.3c.8 1.3 .5 2.6-.8 3.7-3.2 2.4-10 6.3-19.3 6.3-17.2 0-30.4-12.4-30.4-30.4 .3-19 13-30.4 28.8-30.4zm253.6 0c16.9 0 30.7 13 30.7 30.1 0 17.4-13.7 30.6-30.7 30.7s-30.7-13.2-30.7-30.7c0-17.2 13.8-30.1 30.7-30.1zm48.3 1.3c1.8 0 2.9 1.1 2.9 2.9l0 32c0 9 6.1 17.2 17.2 17.2 11.4 0 17.2-8.2 17.2-17.2l0-32c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.9 1.1 2.6 2.9l0 34.1c0 15.1-11.1 22.5-24.8 22.5s-24.8-7.4-24.8-22.5l0-34.1c0-1.9 .8-2.9 2.7-2.9l2.1 0zm105.8-23.2c1.8 0 4.7 1.1 4.7 2.9l0 75.3c0 1.8-.8 2.9-2.6 2.9l-1.9 0c-1.8 0-2.9-.8-2.9-2.6l0-4.5c0-2.1 .5-3.7 .5-3.7l-.3 0s-5 12.2-20.1 12.2c-15.6 0-25.4-12.4-25.4-30.4-.5-18 10.3-30.1 25.6-30.1 14 0 19 11.6 19 11.6l.3 0s-.3-1.9-.3-4.5l0-26.2c0-1.8-.8-2.9 1.1-2.9l2.1 0zM365.9 383c1.8 0 4.7 1.1 4.7 2.9l0 63.2c0 7.4 3.4 8.2 6.1 8.4 1.3 0 2.4 .8 2.4 2.7l0 1.8c0 1.8-.8 2.9-2.9 2.9-4.8 0-13.2-1.6-13.2-14.3l0-64.7c0-1.4-.6-2.3-.1-2.7l.9-.2 2.1 0zM246.2 405.6c.6-.1 1.3 .1 2 .7l1.6 1.3c1.4 1.2 1.5 2.7 .3 4.1l-6.6 7.8 0 0-13 15.5c5.6 6.7 12.1 14.5 19.6 23.3 1.2 1.4 1.3 2.7-.2 3.9l-1.6 1.3c-1.4 1.2-2.9 1.1-4.1-.3l-6.6-7.8 0 0-12.1-14.5c-4.9 5.8-11.1 13.3-18.7 22.3-1.2 1.4-2.5 1.7-3.9 .5l-1.6-1.3c-1.4-1.2-1.5-2.7-.3-4.1l6.6-7.8 0 0 13-15.5-8.8-10.6-10.7-12.7c-1.2-1.4-1.3-2.7 .2-3.9l1.6-1.4c.7-.6 1.4-.8 2.1-.8 .7 .1 1.4 .4 2 1.2 3.5 4.1 9.7 11.6 18.7 22.3 4.9-5.8 11.1-13.2 18.7-22.3 .6-.7 1.2-1.1 1.9-1.2zM271 389.9c1.9 0 2.7 1.1 2.7 2.9l0 13.8 11.9 0c1.8 0 2.9 1.1 2.9 2.9l0 .8c0 1.8-1.1 2.7-2.9 2.7l-11.9 0 0 29.1c0 13.5 8.2 15.1 12.7 15.3 2.4 .3 3.2 .8 3.2 2.9l0 1.6c0 1.8-.8 2.6-3.2 2.6-12.7 0-20.3-7.7-20.3-21.4l0-50.2c0-1.8 1.1-2.9 2.9-2.9l2.1 0zM68.8 381.7c1.1 0 1.9 .4 2.3 1.1 .2 .2 .3 .3 .5 .5l41.8 64.9 0-63.7c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.6 1.1 2.6 2.9l0 76.7c0 1.8-.8 2.9-2.6 2.9l-2.1 0c-.4 0-.6-.1-.9-.2-.1 0-.2 0-.3 0-.1 0-.2-.1-.3-.2-.2-.1-.4-.2-.6-.3-.1-.1-.1-.1-.2-.2-.2-.2-.4-.4-.6-.7l-41.8-64.9 0 63.7c0 1.8-1 2.9-2.9 2.9l-2.1 0c-1.8 0-2.7-1-2.7-2.9l0-76.7c0-1.8 .8-2.9 2.7-2.9l2.1 0zm348.4 30.1c-12.4 0-22.7 10-22.7 23 .3 13.5 10.3 23.8 22.7 23.8s22.5-10 22.5-23.8c0-13.2-10.1-23-22.5-23zm132.4 0c-10.3 0-18.7 8.5-18.7 23.2 .3 14.3 7.7 23.5 18.5 23.5 9.8 0 18.8-6.9 18.8-23.5 0-11.9-6.1-23.2-18.5-23.2zm-386.2-.5c-9.8 0-18.2 6.4-20.1 18.2l36.5 0c-.5-12.2-7.9-18.2-16.4-18.2zM320.5 46.4c65.8 0 121.8 44.3 139.7 104.5 15.4-31.6 47.8-53.6 85.1-53.6 52 0 94.7 42.7 94.7 94.7s-42.8 94.7-94.7 94.7c-37.3 0-69.7-22-85.1-53.6-17.9 60.2-73.8 104.6-139.7 104.6-66.3 0-122.6-45-140-105.9-15.1 32.3-48 55-85.8 55-52 0-94.7-42.8-94.7-94.7S42.7 97.3 94.7 97.3c37.8 0 70.6 22.6 85.8 55 17.4-60.9 73.7-105.9 140-105.9zm0 55.6a90.1 90.1 0 1 0 0 180.2 90.1 90.1 0 1 0 0-180.2zM94.7 153a39.1 39.1 0 1 0 .1 78.3 39.1 39.1 0 1 0 -.1-78.3zm450.5 0a39.1 39.1 0 1 0 0 78.3 39.1 39.1 0 1 0 0-78.3z"]
}, vp = {
  icon: [448, 512, [], "f3ca", "M0 32l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6zM0 265.4l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6z"]
}, mp = {
  icon: [448, 512, [], "f41f", "M356.9 64.3l-76.9 0-56 88.6-48-88.6-176 0 224 383.7 224-383.7-91.1 0zM55.7 96.3l53.8 0 114.5 198.2 114.4-198.2 53.8 0-168.2 288.2-168.3-288.2z"]
}, gp = {
  icon: [512, 512, [61810], "f171", "M22.2 32c-2.1 0-4.2 .4-6.1 1.1s-3.7 1.9-5.2 3.4-2.7 3.2-3.5 5.1-1.3 4-1.3 6.1c0 .9 .1 1.9 .2 2.8L74.1 462.7c.8 5.1 3.4 9.7 7.3 13s8.8 5.2 14 5.2l325.7 0c3.8 .1 7.5-1.3 10.5-3.7s4.9-5.9 5.5-9.7L505 50.7c.7-4.2-.3-8.4-2.8-11.9s-6.2-5.7-10.4-6.4c-.9-.1-1.9-.2-2.8-.2L22.2 32zM308.1 329.8l-104 0-28.1-147 157.3 0-25.2 147z"]
}, yp = {
  icon: [512, 512, [], "f09b", "M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"]
}, bp = {
  icon: [448, 512, [], "f7bb", "M392.5 232.5l-3.7-6.5c.1-46.4-21.4-65.3-46.5-79.7 7.6-2 15.4-3.6 17.6-13.2 13.1-3.3 15.8-9.4 17.1-15.8 3.4-2.3 14.8-8.7 13.6-19.7 6.4-4.4 10-10.1 8.1-18.1 6.9-7.5 8.7-13.7 5.8-19.4 8.3-10.3 4.6-15.6 1.1-20.9 6.2-11.2 .7-23.2-16.6-21.2-6.9-10.1-21.9-7.8-24.2-7.8-2.6-3.2-6-6-16.5-4.7-6.8-6.1-14.4-5-22.3-2.1-9.3-7.3-15.5-1.4-22.6 .8-11.3-3.6-13.9 1.3-19.4 3.4-12.3-2.6-16.1 3-22 8.9l-6.9-.1c-18.6 10.8-27.8 32.8-31.1 44.1-3.3-11.3-12.5-33.3-31.1-44.1l-6.9 .1c-5.9-5.9-9.7-11.5-22-8.9-5.6-2-8.1-7-19.4-3.4-4.6-1.4-8.9-4.4-13.9-4.3-2.6 .1-5.5 1-8.7 3.5-7.9-3-15.5-4-22.3 2.1-10.5-1.3-14 1.4-16.5 4.7-2.3 0-17.3-2.3-24.2 7.8-17.3-2-22.7 10-16.5 21.2-3.5 5.4-7.2 10.7 1.1 20.9-2.9 5.7-1.1 11.9 5.8 19.4-1.8 8 1.8 13.7 8.1 18.1-1.2 11 10.2 17.4 13.6 19.7 1.3 6.4 4 12.4 17.1 15.8 2.2 9.5 10 11.2 17.6 13.2-25.1 14.4-46.6 33.3-46.5 79.7l-3.7 6.5c-28.8 17.2-54.7 72.7-14.2 117.7 2.6 14.1 7.1 24.2 11 35.4 5.9 45.2 44.5 66.3 54.6 68.8 14.9 11.2 30.8 21.8 52.2 29.2 20.3 20.6 42.3 28.4 64.3 28.4l1 0c22.1 0 44-7.8 64.2-28.4 21.5-7.4 37.3-18 52.2-29.2 10.2-2.5 48.7-23.6 54.6-68.8 3.9-11.2 8.4-21.3 11-35.4 40.6-45.1 14.7-100.5-14-117.7zm-22.2-8c-1.5 18.7-98.9-65.1-82.1-67.9 45.7-7.5 83.6 19.2 82.1 67.9zm-43 93.1c-24.5 15.8-59.8 5.6-78.8-22.8s-14.6-64.2 9.9-80 59.8-5.6 78.8 22.8 14.6 64.2-9.9 80zM259.4 29.3c.8 4.2 1.8 6.8 2.9 7.6 5.4-5.8 9.8-11.7 16.8-17.3 0 3.3-1.7 6.8 2.5 9.4 3.7-5 8.8-9.5 15.5-13.3-3.2 5.6-.6 7.3 1.2 9.6 5.1-4.4 10-8.8 19.4-12.3-2.6 3.1-6.2 6.2-2.4 9.8 5.3-3.3 10.6-6.6 23.1-8.9-2.8 3.1-8.7 6.3-5.1 9.4 6.6-2.5 14-4.4 22.1-5.4-3.9 3.2-7.1 6.3-3.9 8.8 7.1-2.2 16.9-5.1 26.4-2.6l-6 6.1c-.7 .8 14.1 .6 23.9 .8-3.6 5-7.2 9.7-9.3 18.2 1 1 5.8 .4 10.4 0-4.7 9.9-12.8 12.3-14.7 16.6 2.9 2.2 6.8 1.6 11.2 .1-3.4 6.9-10.4 11.7-16 17.3 1.4 1 3.9 1.6 9.7 .9-5.2 5.5-11.4 10.5-18.8 15 1.3 1.5 5.8 1.5 10 1.6-6.7 6.5-15.3 9.9-23.4 14.2 4 2.7 6.9 2.1 10 2.1-5.7 4.7-15.4 7.1-24.4 10 1.7 2.7 3.4 3.4 7.1 4.1-9.5 5.3-23.2 2.9-27 5.6 .9 2.7 3.6 4.4 6.7 5.8-15.4 .9-57.3-.6-65.4-32.3 15.7-17.3 44.4-37.5 93.7-62.6-38.4 12.8-73 30-102 53.5-34.3-15.9-10.8-55.9 5.8-71.8zM225 143.9c24.2-.3 54.1 17.8 54 34.7-.1 15-21 27.1-53.8 26.9-32.1-.4-53.7-15.2-53.6-29.8 0-11.9 26.2-32.5 53.4-31.8zM102 131.1c3.7-.7 5.4-1.5 7.1-4.1-9-2.8-18.7-5.3-24.4-10 3.1 0 6 .7 10-2.1-8.1-4.3-16.7-7.7-23.4-14.2 4.2-.1 8.7 0 10-1.6-7.4-4.5-13.6-9.5-18.8-15 5.8 .7 8.3 .1 9.7-.9-5.6-5.6-12.7-10.4-16-17.3 4.3 1.5 8.3 2 11.2-.1-1.9-4.2-10-6.7-14.7-16.6 4.6 .4 9.4 1 10.4 0-2.1-8.5-5.8-13.3-9.3-18.2 9.8-.1 24.6 0 23.9-.8l-6-6.1c9.5-2.5 19.3 .4 26.4 2.6 3.2-2.5-.1-5.6-3.9-8.8 8.1 1.1 15.4 2.9 22.1 5.4 3.5-3.1-2.3-6.3-5.1-9.4 12.5 2.3 17.8 5.6 23.1 8.9 3.8-3.6 .2-6.7-2.4-9.8 9.4 3.4 14.3 7.9 19.4 12.3 1.7-2.3 4.4-4 1.2-9.6 6.7 3.8 11.8 8.3 15.5 13.3 4.1-2.6 2.5-6.2 2.5-9.4 7 5.6 11.4 11.5 16.8 17.3 1.1-.8 2-3.4 2.9-7.6 16.6 15.9 40.1 55.9 6 71.8-29-23.5-63.6-40.7-102-53.5 49.3 25 78 45.3 93.7 62.6-8 31.8-50 33.2-65.4 32.3 3.1-1.4 5.8-3.2 6.7-5.8-4-2.8-17.6-.4-27.2-5.6zm60.1 24.1c16.8 2.8-80.6 86.5-82.1 67.9-1.5-48.7 36.5-75.5 82.1-67.9zM58.7 342c-23.7-18.8-31.3-73.7 12.6-98.3 26.5-7 9 107.8-12.6 98.3zm91 98.2c-13.3 7.9-45.8 4.7-68.8-27.9-15.5-27.4-13.5-55.2-2.6-63.4 16.3-9.8 41.5 3.4 60.9 25.6 16.9 20 24.6 55.3 10.5 65.7zM123.3 320.5c-24.5-15.8-28.9-51.6-9.9-80s54.3-38.6 78.8-22.8 28.9 51.6 9.9 80c-19.1 28.4-54.4 38.6-78.8 22.8zM225.5 496c-29.4 1.2-58.2-23.7-57.8-32.3-.4-12.7 35.8-22.6 59.3-22 23.7-1 55.6 7.5 55.7 18.9 .5 11-28.8 35.9-57.2 35.4zm58.9-124.9c.2 29.7-26.2 53.8-58.8 54s-59.2-23.8-59.4-53.4l0-.6c-.2-29.7 26.2-53.8 58.8-54s59.2 23.8 59.4 53.4l0 .6zm82.2 42.7c-25.3 34.6-59.6 35.9-72.3 26.3-13.3-12.4-3.2-50.9 15.1-72 20.9-23.3 43.3-38.5 58.9-26.6 10.5 10.3 16.7 49.1-1.7 72.3zm22.9-73.2c-21.5 9.4-39-105.3-12.6-98.3 43.9 24.7 36.3 79.6 12.6 98.3z"]
}, wp = {
  icon: [512, 512, [], "f296", "M504 204.6l-.7-1.8-69.7-181.8c-1.4-3.6-3.9-6.6-7.2-8.6-2.4-1.6-5.1-2.5-8-2.8s-5.7 .1-8.4 1.1-5.1 2.7-7.1 4.8c-1.9 2.1-3.3 4.7-4.1 7.4l-47 144-190.5 0-47.1-144c-.8-2.8-2.2-5.3-4.1-7.4-2-2.1-4.4-3.7-7.1-4.8-2.6-1-5.5-1.4-8.4-1.1s-5.6 1.2-8 2.8c-3.2 2-5.8 5.1-7.2 8.6L9.8 202.8 9 204.6c-10 26.2-11.3 55-3.5 82 7.7 26.9 24 50.7 46.4 67.6l.3 .2 .6 .4 106 79.5c38.5 29.1 66.7 50.3 84.6 63.9 3.7 1.9 8.3 4.3 13 4.3s9.3-2.4 13-4.3c17.9-13.5 46.1-34.9 84.6-63.9l106.7-79.9 .3-.3c22.4-16.9 38.7-40.6 45.6-67.5 8.6-27 7.4-55.8-2.6-82z"]
}, kp = {
  icon: [640, 512, [], "f429", "M165 144.7l-43.3 9.2-.2 142.4c0 26.3 19.8 43.3 46.1 43.3 14.6 0 25.3-2.7 31.2-5.9l0-33.8c-5.7 2.3-33.7 10.5-33.7-15.7l0-63.2 33.7 0 0-37.8-33.7 0-.1-38.5zm89.1 51.6l-2.7-13.1-38.4 0 0 153.2 44.3 0 0-103.1c10.5-13.8 28.2-11.1 33.9-9.3l0-40.8c-6-2.1-26.7-6-37.1 13.1zM346.4 124l-44.6 9.5 0 36.2 44.6-9.5 0-36.2zM44.9 228.3c0-6.9 5.8-9.6 15.1-9.7 13.5 0 30.7 4.1 44.2 11.4l0-41.8c-14.7-5.8-29.4-8.1-44.1-8.1-36 0-60 18.8-60 50.2 0 49.2 67.5 41.2 67.5 62.4 0 8.2-7.1 10.9-17 10.9-14.7 0-33.7-6.1-48.6-14.2l0 40c16.5 7.1 33.2 10.1 48.5 10.1 36.9 0 62.3-15.8 62.3-47.8 0-52.9-67.9-43.4-67.9-63.4zM640 261.6c0-45.5-22-81.4-64.2-81.4s-67.9 35.9-67.9 81.1c0 53.5 30.3 78.2 73.5 78.2 21.2 0 37.1-4.8 49.2-11.5l0-33.4c-12.1 6.1-26 9.8-43.6 9.8-17.3 0-32.5-6.1-34.5-26.9l86.9 0c.2-2.3 .6-11.6 .6-15.9zm-87.9-16.8c0-20 12.3-28.4 23.4-28.4 10.9 0 22.5 8.4 22.5 28.4l-45.9 0zM439.2 180.2c-17.4 0-28.6 8.2-34.8 13.9l-2.3-11-39.1 0 0 204.8 44.4-9.4 .1-50.2c6.4 4.7 15.9 11.2 31.4 11.2 31.8 0 60.8-23.2 60.8-79.6 .1-51.6-29.3-79.7-60.5-79.7zM428.6 302.7c-10.4 0-16.6-3.8-20.9-8.4l-.3-66c4.6-5.1 11-8.8 21.2-8.8 16.2 0 27.4 18.2 27.4 41.4 .1 23.9-10.9 41.8-27.4 41.8zM301.9 336.4l44.6 0 0-153.2-44.6 0 0 153.2z"]
}, xp = {
  icon: [448, 512, [], "f3b6", "M455.4 425c-1.4-11.2-19-23.1-28.2-31.9-5.1-5-29-23.1-30.4-29.9-1.4-6.6 9.7-21.5 13.3-28.9 5.1-10.7 8.8-23.7 11.3-32.6 18.8-66.1 20.7-156.9-6.2-211.2-10.2-20.6-38.6-49-56.4-62.5-42-31.7-119.6-35.3-170.1-16.6-14.1 5.2-27.8 9.8-40.1 17.1-33.1 19.4-68.3 32.5-78.1 71.6-24.2 10.8-31.5 41.8-30.3 77.8 .2 7 4.1 15.8 2.7 22.4-.7 3.3-5.2 7.6-6.1 9.8-11.6 27.7-2.3 64 11.1 83.7 8.1 11.9 21.5 22.4 39.2 25.2 .7 10.6 3.3 19.7 8.2 30.4 3.1 6.8 14.7 19 10.4 27.7-2.2 4.4-21 13.8-27.3 17.6-21.1 12.5-36.4 20.3-55.9 34.3-12.6 9-32.3 10.2-29.2 31.1 2.1 14.1 10.1 31.6 14.7 45.8 .7 2 1.4 4.1 2.1 6l422 0c4.9-15.3 9.7-30.9 14.6-47.2 3.4-11.4 10.2-27.8 8.7-39.7zM174.2 33.7c1.8-.5 3.4 .7 4.9 2.4-.2 5.2-5.4 5.1-8.9 6.8-5.4 6.7-13.4 9.8-20 17.2-6.8 7.5-14.4 27.7-23.4 30-4.5 1.1-9.7-.8-13.6-.5-10.4 .7-17.7 6-28.3 7.5 13.6-29.9 56.1-54 89.3-63.4zM69.4 127.3c13.5-14.9 32.1-24.1 54.8-25.9 11.7 29.7-8.4 65-.9 97.6 2.3 9.9 10.2 25.4-2.4 25.7 .3-28.3-34.8-46.3-61.3-29.6-1.8-21.5-4.9-51.7 9.8-67.8zm36.7 200.2c-1-4.1-2.7-12.9-2.3-15.1 1.6-8.7 17.1-12.5 11-24.7-11.3-.1-13.8 10.2-24.1 11.3-26.7 2.6-45.6-35.4-44.4-58.4 1-19.5 17.6-38.2 40.1-35.8 16 1.8 21.4 19.2 24.5 34.7 9.2 .5 22.5-.4 26.9-7.6-.6-17.5-8.8-31.6-8.2-47.7 1-30.3 17.5-57.6 4.8-87.4 13.6-30.9 53.5-55.3 83.1-70 36.6-18.3 94.9-3.7 129.3 15.8 19.7 11.1 34.4 32.7 48.3 50.7-19.5-5.8-36.1 4.2-33.1 20.3 16.3-14.9 44.2-.2 52.5 16.4 7.9 15.8 7.8 39.3 9 62.8 2.9 57-10.4 115.9-39.1 157.1-7.7 11-14.1 23-24.9 30.6-26 18.2-65.4 34.7-99.2 23.4-44.7-15-65-44.8-89.5-78.8 .7 18.7 13.8 34.1 26.8 48.4 11.3 12.5 25 26.6 39.7 32.4-12.3-2.9-31.1-3.8-36.2 7.2-28.6-1.9-55.1-4.8-68.7-24.2-10.6-15.4-21.4-41.4-26.3-61.4zm222 124.1c4.1-3 11.1-2.9 17.4-3.6-5.4-2.7-13-3.7-19.3-2.2-.1-4.2-2-6.8-3.2-10.2 10.6-3.8 35.5-28.5 49.6-20.3 6.7 3.9 9.5 26.2 10.1 37 .4 9-.8 18-4.5 22.8-18.8-.6-35.8-2.8-50.7-7 .9-6.1-1-12.1 .6-16.5zm-17.2-20c-16.8 .8-26-1.2-38.3-10.8 .2-.8 1.4-.5 1.5-1.4 18 8 40.8-3.3 59-4.9-7.9 5.1-14.6 11.6-22.2 17.1zm-12.1 33.2c-1.6-9.4-3.5-12-2.8-20.2 25-16.6 29.7 28.6 2.8 20.2zM194.3 438.6c-11.6-.7-48.1-14-38.5-23.7 9.4 6.5 27.5 4.9 41.3 7.3 .8 4.4-2.8 10.2-2.8 16.4zM26 497.1c-4.3-12.7-9.2-25.1-14.8-36.9 30.8-23.8 65.3-48.9 102.2-63.5 2.8-1.1 23.2 25.4 26.2 27.6 16.5 11.7 37 21 56.2 30.2 1.2 8.8 3.9 20.2 8.7 35.5 .7 2.3 1.4 4.7 2.2 7.2l-180.7 0 0-.1zm240.6 5.7l-.8 0c.3-.2 .5-.4 .8-.5l0 .5zm7.5-5.7c2.1-1.4 4.3-2.8 6.4-4.3 1.1 1.4 2.2 2.8 3.2 4.3l-9.6 0zm15.1-24.7c-10.8 7.3-20.6 18.3-33.3 25.2-6 3.3-27 11.7-33.4 10.2-3.6-.8-3.9-5.3-5.4-9.5-3.1-9-10.1-23.4-10.8-37-.8-17.2-2.5-46 16-42.4 14.9 2.9 32.3 9.7 43.9 16.1 7.1 3.9 11.1 8.6 21.9 9.5-.1 1.4-.1 2.8-.2 4.3-5.9 3.9-15.3 3.8-21.8 7.1 9.5 .4 17 2.7 23.5 5.9-.1 3.4-.3 7-.4 10.6zm53.4 24.7l-14 0c-.1-3.2-2.8-5.8-6.1-5.8s-5.9 2.6-6.1 5.8l-17.4 0c-2.8-4.4-5.7-8.6-8.9-12.5 2.1-2.2 4-4.7 6-6.9 9 3.7 14.8-4.9 21.7-4.2 7.9 .8 14.2 11.7 25.4 11l-.6 12.6zm8.7 0c.2-4 .4-7.8 .6-11.5 15.6-7.3 29 1.3 35.7 11.5l-36.3 0zm83.4-37c-2.3 11.2-5.8 24-9.9 37.1-.2-.1-.4-.1-.6-.1l-27.9 0c.6-1.1 1.2-2.2 1.9-3.3-2.6-6.1-9-8.7-10.9-15.5 12.1-22.7 6.5-93.4-24.2-78.5 4.3-6.3 15.6-11.5 20.8-19.3 13 10.4 20.8 20.3 33.2 31.4 6.8 6 20 13.3 21.4 23.1 .8 5.5-2.6 18.9-3.8 25.1zM190.5 130.5c5.4-14.9 27.2-34.7 45-32 7.7 1.2 18 8.2 12.2 17.7-30.2-7-45.2 12.6-54.4 33.1-8.1-2-4.9-13.1-2.8-18.8zm184.1 63.1c8.2-3.6 22.4-.7 29.6-5.3-4.2-11.5-10.3-21.4-9.3-37.7 .5 0 1 0 1.4 .1 6.8 14.2 12.7 29.2 21.4 41.7-5.7 13.5-43.6 25.4-43.1 1.2zm-96.8 2.7c-6.8-10.9-19-32.5-14.5-45.3 6.5 11.9 8.6 24.4 17.8 33.3 4.1 4 12.2 9 8.2 20.2-.9 2.7-7.8 8.6-11.7 9.7-14.4 4.3-47.9 .9-36.6-17.1 11.9 .7 27.9 7.8 36.8-.8zm27.3 70c3.8 6.6 1.4 18.7 12.1 20.6 20.2 3.4 43.6-12.3 58.1-17.8 9-15.2-.8-20.7-8.9-30.5-16.6-20-38.8-44.8-38-74.7 6.7-4.9 7.3 7.4 8.2 9.7 8.7 20.3 30.4 46.2 46.3 63.5 3.9 4.3 10.3 8.4 11 11.2 2.1 8.2-5.4 18-4.5 23.5-21.7 13.9-45.8 29.1-81.4 25.6-7.4-6.7-10.3-21.4-2.9-31.1zm-201.3-9.2c-6.8-3.9-8.4-21-16.4-21.4-11.4-.7-9.3 22.2-9.3 35.5-7.8-7.1-9.2-29.1-3.5-40.3-6.6-3.2-9.5 3.6-13.1 5.9 4.7-34.1 49.8-15.8 42.3 20.3zm299.6 28.8c-10.1 19.2-24.4 40.4-54 41-.6-6.2-1.1-15.6 0-19.4 22.7-2.2 36.6-13.7 54-21.6zM261.5 298.3c18.9 9.9 53.6 11 79.3 10.2 1.4 5.6 1.3 12.6 1.4 19.4-33 1.8-72-6.4-80.7-29.6zM353.7 345c-1.7 4.3-5.3 9.3-9.8 11.1-12.1 4.9-45.6 8.7-62.4-.3-10.7-5.7-17.5-18.5-23.4-26-2.8-3.6-16.9-12.9-.2-12.9 13.1 32.7 58 29 95.8 28.1z"]
}, $p = {
  icon: [512, 512, [], "f391", "M87 481.8l73.7 0 0-73.6-73.7 0 0 73.6zM25.4 346.6l0 61.6 61.6 0 0-61.6-61.6 0zM491.6 176.9C468.6 102.7 409.2 43.6 335 20.3 164.9-32.8 8 93.7 8 255.9l95.8 0c0-101.8 101-180.5 208.1-141.7 39.7 14.3 71.5 46.1 85.8 85.7 39.1 107-39.7 207.8-141.4 208l0 .3-.3 0 0 95.8c162.6 0 288.8-156.8 235.6-327.1zm-235.3 231l0-95.3-95.6 0 0 95.6 95.3 0 0-.3 .3 0z"]
}, Mp = {
  icon: [512, 512, [], "f268", "M0 256c0-46.6 12.5-90.4 34.3-128.9L144.1 318.3c21.9 39.2 63.8 65.7 111.9 65.7 14.3 0 27.1-2.3 40.8-6.6L220.5 509.6C95.9 492.3 0 385.3 0 256zm365.1 65.6c12.3-19.2 18.9-42.5 18.9-65.6 0-38.2-16.8-72.5-43.3-96l152.7 0c12 29.6 18.6 62.1 18.6 96 0 141.4-114.6 255.1-256 256L365.1 321.6zM477.8 128L256 128c-62.9 0-113.7 44.1-125.5 102.7L54.2 98.5C101 38.5 174 0 256 0 350.8 0 433.5 51.5 477.8 128zM344 256a88 88 0 1 1 -176 0 88 88 0 1 1 176 0z"]
}, _p = {
  icon: [384, 512, [], "f179", "M319.1 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7-55.8 .9-115.1 44.5-115.1 133.2 0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zM262.5 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"]
}, Cp = {
  icon: [448, 512, [], "e60b", "M380.4 245.6c3-7.6 5.5-14 5.2-24.4l-4.3 9c4.4-13.2 4-27.1 3.6-40.4-.2-6-.3-11.8 0-17.4l-1.8-.5c-1.5-45.2-40.6-93.1-75.3-109.4-30-13.8-76.1-16.2-97.3-5.8 1.3-1.1 4.2-2 6.8-2.7l.3-.1c3.3-1 6-1.7 4-2.9-19.2 1.9-24.9 5.5-31.1 9.4l-.1 0c-4.6 2.9-9.5 6-20.3 8.7-3.5 3.4 1.7 2 5.8 .9s7.2-1.9-.1 2.4c-3.5 1-6.6 1.3-9.6 1.6l-.1 0c-8.3 .8-15.8 1.6-30.7 17 .8 1.3 3.4-.2 5.3-1.3l.1-.1c2.3-1.4 3.4-2-1.7 4.4-19.1-2.4-60.3 43.7-69.1 59l4.6 .8c-3.2 8-6.8 14.8-10 20.8-4.3 8.1-7.9 14.9-8.7 21.3-.3 5.1-1 11-1.7 17.3-.1 1-.2 2-.3 3l-.1 .6c-3 27.3-6.7 60.8 3.9 73l-1.3 13c.6 1.2 1.1 2.3 1.6 3.5 .2 .4 .4 .8 .5 1.1 1 2.1 2 4.2 3.3 6.2l-3 .2c7 22.1 10.8 22.5 15.1 22.9 4.4 .4 9.3 .9 18.7 24.2-2.7-.9-5.5-1.9-9.4-7.2-.5 4.1 5.8 16.3 13.1 25.8l-3.1 3.6c2.1 3.7 4.8 6.2 7.6 8.8 1 .9 2.1 1.9 3.1 2.9-11.9-6.5 3.2 13.7 11.9 25.2 .8 1.1 1.5 2 2.2 2.9 1.4 1.9 2.5 3.4 2.9 4.1l2.4-4.2c-.3 6.1 4.3 13.9 13.1 24.7l7.3-.3c3 6 14 16.7 20.7 17.2l-4.4 5.8c8.1 2.6 10.3 4.3 12.7 6.2 2.6 2.1 5.4 4.3 16.1 8.1l-4.2-7.4c3.5 3 6.2 5.9 8.8 8.7l.1 .1c5.2 5.6 9.9 10.6 19.7 15.3 10.7 3.7 16.6 4.7 22.7 5.8 .3 0 .6 .1 .9 .1 5.4 .8 11.2 1.8 20.8 4.5-1.1-.1-2.2-.1-3.3-.1-2.3-.1-4.7-.1-7-.1-14.4-.2-29.2-.4-42.7-5.2-96.6-25.7-184.9-139-178.4-255.6-.6-9.9-.3-20.9 0-30.7 .4-13.5 .7-24.8-1.6-28.3l1-3.1c5.3-17.4 11.7-38.2 23.8-62.8l-.1-.2 0-.1c.4 .4 3.4 3.4 8.8-5.8 .8-1.8 1.6-3.7 2.4-5.6 .5-1.1 .9-2.2 1.4-3.2 2.5-6.1 5.1-12.3 8.4-17.9l2.6-.6c1.7-10.1 17-23.8 29.8-35.2l1.1-1c5.7-5.1 10.7-9.7 13.6-13.1l.7 4.4c17-15.9 44.6-27.5 65.6-36.4l.5-.2c4.8-2 9.3-3.9 13.3-5.7-3.4 3.8 2.2 2.7 10 1 4.8-1 10.4-2.1 15.3-2.4l-3.9 2.1c-2.7 1.4-5.4 2.8-8 4.6 8.1-2 11.7-1.4 15.7-.8l.3 0c3.5 .6 7.3 1.2 14.6 .2-5.6 .8-12.3 3-11.2 3.8 7.9 .9 12.8-.1 17.2-1l.2 0c5.5-1.1 10.3-2 19.3 .9l-1-4.8c7.3 2.6 12.7 4.3 17.5 5.8l.5 .1c10 3 17.6 5.3 34.2 14.1 3.2 .2 5.3-.5 7.4-1.2l.1 0c3.6-1.1 7-2.1 15.2 1.2 .3 .5 .5 1 .7 1.4 .1 .2 .2 .5 .3 .7l0 .1c1 2.6 1.8 4.6 14.6 12.1 1.7-.7-2.7-4.7-6.4-8.2l-.1-.1c-.2-.1-.3-.3-.5-.4 32.2 17.3 67.3 54.1 78 93.5-6-11.1-5.2-5.5-4.3 .5 .6 4 1.2 8.1-.2 7.5 4.5 12.1 8.1 24.5 10.4 37.4l-.8-2.9-.1-.3c-3.3-11.9-9.6-34.3-19.9-49.3-.4 4.3-2.8 3.9-5.2 3.5l-.1 0c-3.3-.6-6.2-1.1-1.9 12.6 2.6 3.8 3.1 2.4 3.5 1.1 .5-1.5 .9-2.7 4.7 5.2 .1 4.1 1 8.2 2.1 12.7l.1 .6c.1 .3 .1 .5 .2 .8l.1 .6c.6 2.6 1.3 5.4 1.8 8.4-1.1-.2-2.3-2.2-3.4-4.2-1.4-2.4-2.8-4.7-3.7-3.2 2.4 11.5 6.5 17.4 8 18.3-.3 .6-.6 .7-1.1 .7-.8 0-1.8 .1-1.9 5.3 .7 13.7 3.3 12.5 5.3 11.6 .6-.3 1.2-.6 1.7-.4-.6 2.5-1.6 5.1-2.7 7.9-2.8 7.1-6 15.4-3.4 26.1-.8-3-2-6-3.1-8.9l-.1-.4c-.2-.5-.4-1-.6-1.5-.3-.8-.6-1.6-.9-2.3-.6 4.4-.3 7.7-.1 10.6l0 .7c.4 5.3 .7 10-3 19.9 4.3-14.2 3.8-26.9-.2-20.8 1 10.9-3.7 20.4-8 28.9l-.1 .2c-3.6 7.1-6.8 13.5-5.9 19.3l-5.2-7.1c-7.5 10.9-7 13.3-6.5 15.5l0 .1c.5 1.9 1 3.8-3.4 10.8 1.7-2.9 1.3-3.6 1-4.2-.4-.8-.7-1.5 1.7-5.1-1.6 .1-5.5 3.9-10.1 8.5-3.9 3.9-8.5 8.4-12.8 11.8-37.5 30.1-82.3 34-125.6 17.8 .2-1-.2-2.1-3.1-4.1-36.8-28.2-58.5-52.1-50.9-107.5 2.1-1.6 3.6-5.8 5.3-10.8l.2-.4 .1-.3 0-.1c2.9-8.4 6.5-18.8 14.3-23.8 7.8-17.3 31.3-33.3 56.4-33.7 25.6-1.4 47.2 13.7 58.1 27.9-19.8-18.4-52.1-24-79.7-10.4-28.2 12.7-45 43.8-42.5 74.7 .3-.4 .6-.6 .9-.8l.2-.2c.6-.5 1.1-.9 1.4-3.3-.9 60.2 64.8 104.3 112.1 82l.6 1.3c12.7-3.5 15.9-6.5 20.3-10.7l.1-.1c2.2-2.1 4.7-4.5 8.9-7.3-.3 .7-1.3 1.7-2.4 2.7-2.2 2.1-4.6 4.5-1.6 4.6 5-1.3 18.5-13.4 28.5-22.3 .6-.5 1.2-1 1.7-1.5 1.5-1.3 2.8-2.5 4-3.6l.3-.3c1.9-4.2 1.6-5.6 1.3-7l0-.1c-.4-1.6-.8-3.3 2.4-9.6l7.3-3.7c.8-2.1 1.5-4.1 2.2-6 .2-.6 .5-1.2 .7-1.8l-.4-.2-.1-.1zM248 334.1c-6-3-13.7-8.9-14.8-11.4l-.4 .3c-.3 .6-.5 1.3-.2 2.2-12.2-5.7-23.4-14.3-32.6-24.9 4.9 7.1 10.1 14.1 17 19.5-6.9-2.3-15.1-11.8-21.6-19.3l-.1-.1c-4.3-5-7.9-9.1-9.7-9.5 19.8 35.5 80.5 62.3 112.3 49-14.7 .5-33.4 .3-49.9-5.8zm79.3-119.7l-.1-.2c-.5-1.5-1.1-3.1-1.7-3.4 1.4-5.8 5.4-10.7 4.4 4.6-1 3.8-1.8 1.5-2.6-1zm-4.2 22.2c-1.3 7.9-5 15.5-10.1 22.5 .2-2-1.2-2.4-2.6-2.8-2.9-.8-5.9-1.6 5.6-16.1-.5 1.9-2.1 4.6-3.7 7.3l-.3 .4c-3.6 5.9-6.7 11 4 4.3l1-1.8c2.6-4.5 5-8.8 6-13.8l.1 0zm-55.6 33.9c7.1 .6 14.1 .6 21-1.1-2.5 2.4-5.2 4.8-8.3 7.2-11.1-1.7-21.2-6-12.7-6.1zm-92.6 11.6c3.6 7.1 6.4 11.5 9 15.7l.1 .2c2.3 3.7 4.4 7.1 6.8 11.7-5.1-4.2-8.7-9.5-12.5-15l-.3-.5c-1.4-2.1-2.8-4.2-4.4-6.2l1.2-5.9 .1 0zm7.5-9.6c1.6 3.3 3.2 6.4 5.7 9.1l2.6 7.7-1.3-2.1c-3.2-5.3-6.3-10.6-8-16.7l1 2zm238.9-41.6c-2.3 17.4-7.7 34.6-16 50.3 7.6-14.9 12.5-30.9 14.8-47.2l1.2-3.1zM35.8 110.6c.4 .8 1.4 .5 2.3 .3 1.9-.5 3.6-.9-.1 7.6-.5 .3-1 .7-1.5 1-1.4 .9-2.8 1.9-3.9 3 1.9-3.8 3.5-7.4 3.2-11.9zM25.5 152.3c-.7 3.7-1.5 7.9-3.4 13.9 .2-1.9 0-3.5-.2-4.9l0-.1c-.4-3.4-.7-6.3 4.3-12.8-.3 1.2-.5 2.5-.7 3.8l0 .1z"]
}, zp = {
  icon: [576, 512, [], "f16b", "M288.4 116.3l-132 84.3 132 84.3-132 84.3-132.4-85.1 132.3-84.3-132.3-83.5 132.3-84.3 132.1 84.3zM155.6 395.7l132-84.3 132 84.3-132 84.3-132-84.3zM288.4 284.1l132-84.3-132-83.6 131.3-84.2 132.3 84.3-132.3 84.3 132.3 84.2-132.3 84.3-131.3-85z"]
}, Sp = {
  icon: [384, 512, [], "f4e4", "M277.8 312.9c9.8-6.7 23.4-12.5 23.4-12.5s-38.7 7-77.2 10.2c-47.1 3.9-97.7 4.7-123.1 1.3-60.1-8 33-30.1 33-30.1s-36.1-2.4-80.6 19c-52.5 25.4 130 37 224.5 12.1zm-85.4-32.1c-19-42.7-83.1-80.2 0-145.8 103.7-81.8 50.5-135 50.5-135 21.5 84.5-75.6 110.1-110.7 162.6-23.9 35.9 11.7 74.4 60.2 118.2zM307 104.6c.1 0-175.2 43.8-91.5 140.2 24.7 28.4-6.5 54-6.5 54s62.7-32.4 33.9-72.9C216 188.1 195.4 169.3 307 104.6zm-6.1 270.5c-.5 1-1.2 1.8-2 2.6 128.3-33.7 81.1-118.9 19.8-97.3-3.3 1.2-6.2 3.4-8.2 6.3 3.6-1.3 7.3-2.3 11-3 31-6.5 75.5 41.5-20.6 91.4zM348 437.4s14.5 11.9-15.9 21.2c-57.9 17.5-240.8 22.8-291.6 .7-18.3-7.9 16-19 26.8-21.3 11.2-2.4 17.7-2 17.7-2-20.3-14.3-131.3 28.1-56.4 40.2 204.2 33.2 372.4-14.9 319.4-38.8zM124.5 396c-78.7 22 47.9 67.4 148.1 24.5-9.8-3.8-19.2-8.4-28.2-13.8-44.7 8.5-65.4 9.1-106 4.5-33.5-3.8-13.9-15.2-13.9-15.2zm179.8 97.2c-78.7 14.8-175.8 13.1-233.3 3.6 0-.1 11.8 9.7 72.4 13.6 92.2 5.9 233.8-3.3 237.1-46.9 0 0-6.4 16.5-76.2 29.7zM260.7 353c-59.2 11.4-93.5 11.1-136.8 6.6-33.5-3.5-11.6-19.7-11.6-19.7-86.8 28.8 48.2 61.4 169.5 25.9-7.8-2.8-15-7.1-21.1-12.8z"]
}, Ep = {
  icon: [576, 512, [], "f3d4", "M288 288l-32 0 0-64 32 0 0 64zM576 160l0 192-288 0 0 32-128 0 0-32-160 0 0-192 576 0zM160 192l-128 0 0 128 64 0 0-96 32 0 0 96 32 0 0-128zm160 0l-128 0 0 160 64 0 0-32 64 0 0-128zm224 0l-192 0 0 128 64 0 0-96 32 0 0 96 32 0 0-96 32 0 0 96 32 0 0-128z"]
}, Op = {
  icon: [640, 512, [], "f375", "M180.4 203c-.7 22.6 10.6 32.7 10.9 39-.1 1.3-.6 2.5-1.3 3.6s-1.7 2-2.8 2.6l-12.8 9c-1.7 1.2-3.6 1.8-5.6 1.9-.4 0-8.2 1.8-20.5-25.6-7.5 9.4-17 16.9-27.9 22s-22.7 7.7-34.7 7.5c-16.3 .9-60.4-9.2-58.1-56.2-1.6-38.3 34.1-62.1 70.9-60 7.1 0 21.6 .4 47 6.3l0-15.6c2.7-26.5-14.7-47-44.8-43.9-2.4 0-19.4-.5-45.8 10.1-7.4 3.4-8.3 2.8-10.8 2.8-7.4 0-4.4-21.5-2.9-24.2 5.2-6.4 35.9-18.4 65.9-18.2 20.1-1.8 40.1 4.4 55.7 17.3 6.3 7.1 11.2 15.4 14.2 24.4s4.2 18.5 3.5 28l0 69.3zM94 235.4c32.4-.5 46.2-20 49.3-30.5 2.5-10.1 2.1-16.4 2.1-27.4-9.7-2.3-23.6-4.9-39.6-4.9-15.2-1.1-42.8 5.6-41.7 32.3-1.2 16.8 11.1 31.4 30 30.5zm170.9 23.1c-7.9 .7-11.5-4.9-12.7-10.4L202.4 83.4c-1-2.8-1.6-5.6-1.9-8.6-.2-1.2 .1-2.4 .8-3.4s1.8-1.6 3-1.8c.2 0-2.1 0 22.2 0 8.8-.9 11.6 6 12.6 10.4L274.9 220.8 308.1 80c.5-3.2 2.9-11.1 12.8-10.2l17.2 0c2.2-.2 11.1-.5 12.7 10.4L384.1 222.7 421 80.1c.5-2.2 2.7-11.4 12.7-10.4l19.7 0c.9-.1 6.2-.8 5.3 8.6-.4 1.8 3.4-10.7-52.8 169.9-1.1 5.5-4.8 11.1-12.7 10.4l-18.7 0c-10.9 1.2-12.5-9.7-12.7-10.7l-33.2-137.1-32.8 137c-.2 1.1-1.7 11.9-12.7 10.7l-18.3 0 0 0zm273.5 5.6c-5.9 0-33.9-.3-57.4-12.3-2.3-1-4.3-2.6-5.7-4.8s-2.1-4.6-2.1-7.1l0-10.7c0-8.5 6.2-6.9 8.8-5.9 10 4.1 16.5 7.1 28.8 9.6 36.7 7.5 52.8-2.3 56.7-4.5 13.2-7.8 14.2-25.7 5.3-34.9-10.5-8.8-15.5-9.1-53.1-21-4.6-1.3-43.7-13.6-43.8-52.4-.6-28.2 25-56.2 69.5-56 12.7 0 46.4 4.1 55.6 15.6 1.4 2.1 2 4.6 1.9 7l0 10.1c0 4.4-1.6 6.7-4.9 6.7-7.7-.9-21.4-11.2-49.2-10.8-6.9-.4-39.9 .9-38.4 25-.4 19 26.6 26.1 29.7 26.9 36.5 11 48.6 12.8 63.1 29.6 17.1 22.2 7.9 48.3 4.3 55.4-19.1 37.5-68.4 34.4-69.3 34.4zm40.2 104.9c-70 51.7-171.7 79.2-258.5 79.2-117.1 .8-230.3-42.3-317.3-120.7-6.5-5.9-.8-14 7.2-9.5 96.5 55.2 205.7 84.2 316.9 84.1 83-.4 165.1-17.3 241.6-49.5 11.8-5 21.8 7.8 10.1 16.4zm29.2-33.3c-9-11.5-59.3-5.4-81.8-2.7-6.8 .8-7.9-5.1-1.8-9.5 40.1-28.2 105.9-20.1 113.4-10.6 7.5 9.5-2.1 75.4-39.6 106.9-5.8 4.9-11.3 2.3-8.7-4.1 8.4-21.3 27.4-68.5 18.4-80z"]
}, jp = {
  icon: [512, 512, [], "e858", "M219.8 171.3c3.9 .5 13.1 2.7 12.3 8.5-.8 5.9-9.2 9.1-14.2 8.4-4.7-.7-13.2-6.1-12.3-12.1l.3-2.1c4.2 0 8.3-3.5 13.9-2.7zm168.1-3.4c10.8 2.6-1.1 13.5-6.8 14.3-4.3 .6-12.1-2.2-12.8-7.4-1-7.4 15.7-7.9 19.7-6.9zm-22-140.8c35.7-.3 81.3 9.4 114.3 51.7 7.2 9.2 10 24 9.7 40.9-.8 49.6-26 129.4-70.7 197.4 4.5 2.9 17.6 7.4 51.1 .5 5.6-1.2 12.7-2.2 17.6 1.6 18.2 13.9-19.6 35.1-28.4 39.2-13.2 6.2-34.8 9.5-51.2 8.7-2.1-.2-4.3-.2-6.3-.6-5.1-1.1-7.4-1-8.3-.7-1.1 .3-1.4 2.9-1.6 3.8-2.8 24.9-7.7 64.7-10.7 82-2.8 16.3-7.7 29.3-17.2 39.2-9.5 9.9-22.8 15.7-40.6 19.5-22.3 4.8-37.9-.1-48.7-9.1-10.3-8.7-15.2-20.4-18-27.4-1.8-4.5-3-11.5-4-19.8-2.3-19.8-3.3-50.4-3-83.3-24.6 22.1-55 17.2-68.2 13.9-10.5-2.6-33-16.1-17.5-28.7 11.9-9.7 30.3-5.5 42.2-15 2.4-1.9 11.4-10.6 11.4-13.5-10-.3-19.6-2.9-28.1-7.5-13.5 14.5-26.4 29.5-39.3 44.6-8.3 9.9-17.4 15.8-27.4 16.2-9.9 .4-18.7-4.6-26.1-11.8-7.3-7.1-14.1-17.2-20.4-29-19-35.5-33.2-86.1-42.3-126.4-6-26.7-9.6-49.1-10.1-59-2.2-44.3 8-74.1 26-93.2 17.9-19 42.4-26 66.1-27.4 35.6-2 71 8.5 86.6 13.8l5 1.8c15.9-10.8 36.1-17.4 61.7-17 13.2 .2 25.5 2.2 36.7 4.2 18.6-7.1 39.8-9.5 59.4-9.7zm-96 20.5c-24.7-.4-42.9 6.5-56.6 16.8-.8 .6-1.8 1-2.8 1.2-14.4 11.8-23.9 28-30.3 44.8-7.2 19.1-10 38.5-11.1 51.5 7.6-4.3 17.9-8.7 28.7-11.2 10.5-2.4 22.4-3.2 32.7 .8 10.9 4.2 19 13.3 22.2 28.1 7.5 34.7 6.7 58.2 2.7 75.9-4.8 21-16.8 39.5-21.9 60.4 3.5-.9 7.1-.6 9.8 .1l7.2 2.9c7.7 4.4 12.8 13 14 21.7 2 6 .1 14.3 0 20.6 6.7 16.3 7.2 36.1 6.7 53.3-.7 25-1 40.2 3.2 51.7 2.9 7.9 4.7 16.4 10.4 22.8 2.6 3 6.1 5.5 10.9 6.8 18.5 5.1 44-4.7 56.6-18.2 7.7-8.2 12.3-19.3 13.4-33.9 1.1-13.6 4.2-27.6 6.3-41.1l2.9-8.8c1.7-14.8 3.4-29.6 5-44.4-.4-9.1 .9-16.1 3.9-21.5 3.1-5.7 7.6-8.9 11.8-10.8 1.8-.8 3.9-1.2 5.6-2-1.6-2.4-3.6-4.6-5.3-6.8-8.2-10.4-13.3-22.3-19.7-33.8-8.5-15.2-23.8-42.2-30.1-67.5-4.1-16.4-4.9-34.5 6-47 9.8-11.2 26.9-15.5 51.9-13-3.4-10-11.4-27.5-24.8-44.7-18-23-45.7-45.9-85.7-53.1-7.3-.9-15.2-1.5-23.6-1.7zm-32.2 282c-8 .7-15.5 18.2-21.7 23.1-6.2 4.9-14.5 7.6-30 10.7-4.5 .9-7.7 1.9-9.7 2.8 22.3 15.8 58.3 3.2 72.6-16.8 1.7-2.4 2.1-6 .5-10.2-1.7-4.5-6.4-10.1-11.9-9.6zM117.6 49.2c-21.6 1.2-42 7.5-56.4 22.8-14.4 15.2-24.2 40.6-22.1 82.5 .4 8.5 3.8 30 9.8 56.6 8.9 39.8 23.7 90.3 40.6 122.2 6 11.1 17.4 33 32.8 32.3 4.4-.2 10.1-2.8 17-11 12.6-14.8 25.2-29.5 38.5-43.7-17.9-15.4-28.5-40.3-24.8-67.2 3.4-24.3 .5-48.2 1.2-72.5 .4-11.9 2.3-38.7 12.6-65.8 5.9-15.5 14.5-31.3 27.4-44.2-16.4-5.4-47.1-13.5-76.6-11.9zM405.1 328.9c-3.8 1.1-6.7 2.2-8.7 5.8-1.3 2.4-2.5 6.7-2.2 14.2 4.8 3.9 14.1 3.3 19.8 3.2 13.9-.2 29.9-3.1 39.3-7.5 7.9-3.7 14.7-8.3 19-12.2-38.2 7.7-55.4 2.1-63.2-4.8-1.3 .4-2.9 .9-3.9 1.2zM225.3 164.9c-15.4-5.9-35.4 1.8-48.9 9.4-3.6 2-6.5 4-7.9 5.2 .4 8.8 2.8 36.1-1.4 66.3-5.1 36.6 21.7 66.6 52.5 66.7 5.1-20.8 17-39.2 21.8-60.1 3.5-15.3 4.5-36.6-2.7-69.7-2.3-10.5-7.4-15.4-13.4-17.7zM370.1 42.2c-15.2-.2-28.8 1.7-39.2 3.8 26 11.8 45.6 29.7 59.6 47.6 17.4 22.2 26.3 44.1 29 55 .7 2.7 1.3 5.7 .5 8.4 .6 18.9-4 31.3-4.6 49.2-.4 12.9 2.9 28.1 3.7 44.7 .8 15.7-1 32.5-11.2 49.5 .8 1 1.6 2.1 2.4 3.1 26.8-42.2 46-88.6 56.3-128.5 5.5-21.4 8.4-40.7 8.7-56.1 .2-15.2-2-25.4-5.8-30.4-28.3-36.1-66.8-45.8-99.3-46.2zm35.6 119.5c-25.3-3.2-37.3 1.5-42.8 7.7-6 6.8-6.8 18.5-2.9 34.1 5.7 22.6 20.1 48.6 28.7 64 3.6 6.4 6.4 13.1 10 19.4 5.5-11.7 6.6-23.5 6-35.5-.7-15-4.2-30.3-3.7-45.8l.4-7.4c1.2-14.3 4.1-24.6 4.2-36.5z"]
}, Ap = {
  icon: [640, 512, [], "f395", "M349.9 236.3l-66.1 0 0-59.4 66.1 0 0 59.4zm0-204.3l-66.1 0 0 60.7 66.1 0 0-60.7zm78.2 144.8l-66.1 0 0 59.4 66.1 0 0-59.4zM271.8 104.7l-66.1 0 0 60.1 66.1 0 0-60.1zm78.1 0l-66.1 0 0 60.1 66.1 0 0-60.1zm276.8 100c-14.4-9.7-47.6-13.2-73.1-8.4-3.3-24-16.7-44.9-41.1-63.7l-14-9.3-9.3 14c-18.4 27.8-23.4 73.6-3.7 103.8-8.7 4.7-25.8 11.1-48.4 10.7l-434.7 0c-8.7 50.8 5.8 116.8 44 162.1 37.1 43.9 92.7 66.2 165.4 66.2 157.4 0 273.9-72.5 328.4-204.2 21.4 .4 67.6 .1 91.3-45.2 1.5-2.5 6.6-13.2 8.5-17.1l-13.3-8.9zM115.6 176.8l-66 0 0 59.4 66.1 0 0-59.4-.1 0zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm-78.1-72.1l-66.1 0 0 60.1 66.1 0 0-60.1z"]
}, Lp = {
  icon: [448, 512, [], "f841", "M439.6 236.1L244 40.5C238.6 35 231.2 32 223.6 32s-15 3-20.4 8.4l-40.7 40.6 51.5 51.5c27.1-9.1 52.7 16.8 43.4 43.7l49.7 49.7c34.2-11.8 61.2 31 35.5 56.7-26.5 26.5-70.2-2.9-56-37.3l-46.3-46.3 0 121.9c25.3 12.5 22.3 41.8 9.1 55-6.4 6.4-15.2 10.1-24.3 10.1s-17.8-3.6-24.3-10.1c-17.6-17.6-11.1-46.9 11.2-56l0-123c-20.8-8.5-24.6-30.7-18.6-45L142.6 101 8.5 235.1C3 240.6 0 247.9 0 255.5s3 15 8.5 20.4L204.1 471.6c5.4 5.4 12.7 8.4 20.4 8.4s15-3 20.4-8.4L439.6 276.9c5.4-5.4 8.4-12.8 8.4-20.4s-3-15-8.4-20.4z"]
}, Tp = {
  icon: [448, 512, [62447, "slack-hash"], "f198", "M94.1 315.1c0 25.9-21.2 47.1-47.1 47.1S0 341 0 315.1 21.2 268 47.1 268l47.1 0 0 47.1zm23.7 0c0-25.9 21.2-47.1 47.1-47.1S212 289.2 212 315.1l0 117.8c0 25.9-21.2 47.1-47.1 47.1s-47.1-21.2-47.1-47.1l0-117.8zm47.1-189c-25.9 0-47.1-21.2-47.1-47.1S139 32 164.9 32 212 53.2 212 79.1l0 47.1-47.1 0zm0 23.7c25.9 0 47.1 21.2 47.1 47.1S190.8 244 164.9 244L47.1 244C21.2 244 0 222.8 0 196.9s21.2-47.1 47.1-47.1l117.8 0zm189 47.1c0-25.9 21.2-47.1 47.1-47.1S448 171 448 196.9 426.8 244 400.9 244l-47.1 0 0-47.1zm-23.7 0c0 25.9-21.2 47.1-47.1 47.1S236 222.8 236 196.9l0-117.8C236 53.2 257.2 32 283.1 32s47.1 21.2 47.1 47.1l0 117.8zm-47.1 189c25.9 0 47.1 21.2 47.1 47.1S309 480 283.1 480 236 458.8 236 432.9l0-47.1 47.1 0zm0-23.7c-25.9 0-47.1-21.2-47.1-47.1S257.2 268 283.1 268l117.8 0c25.9 0 47.1 21.2 47.1 47.1s-21.2 47.1-47.1 47.1l-117.8 0z"]
}, Pp = {
  icon: [640, 512, [], "f17b", "M131.2 61.9c5.3-.5 10.6 .6 15.3 3s8.6 6.2 11.3 10.8c17 29.5 34.2 58.9 51.2 88.4 3.5-1.4 7-2.7 10.5-3.9 31.3-10.9 64.2-16.6 97.4-16.9 1 0 2.1 0 3.2 0 38.1 0 76.2 7 111.6 21.1L483 75.7c1.8-3.2 4.3-6 7.2-8.2s6.2-3.9 9.8-4.8c3.1-.8 6.4-1.1 9.6-.8 4.2 .4 8.3 1.7 11.9 3.8 4 2.4 7.3 5.7 9.7 9.7 2 3.4 3.3 7.2 3.8 11.2s.1 8-1.2 11.7c-.6 1.9-1.4 3.7-2.4 5.5l-49.7 85.8c19.5 12.2 37.6 26.5 53.9 42.8 12.3 12.2 23.5 25.4 33.5 39.5 8.2 11.5 15.6 23.6 22.2 36.2 17.5 33.6 28.6 70.5 32.7 108.1l-608 0c4.1-37.7 15.2-74.5 32.7-108.1 14.5-27.9 33.4-53.5 55.7-75.7 16.5-16.4 34.7-30.9 54.5-43.1l-49.5-85.4c-3.7-6.4-4.7-14.1-2.8-21.2 1.9-7.1 6.4-13.1 12.7-16.8 3.6-2.2 7.7-3.5 11.9-3.8zm67.3 215.8c-12.2-8.1-30.1-2.5-40.1 12.5s-8.2 33.8 3.9 41.9 30.1 2.5 40.1-12.5 8.2-33.8-3.9-41.9zm283.6 12.5c-10-15-27.9-20.6-40.1-12.5s-13.9 26.9-3.9 41.9c10 15 27.9 20.6 40.1 12.5s13.9-26.9 3.9-41.9z"]
}, Ip = {
  icon: [512, 512, [], "f41b", "M418.2 177.2c-5.4-1.8-10.8-3.5-16.2-5.1 .9-3.7 1.7-7.4 2.5-11.1 12.3-59.6 4.2-107.5-23.1-123.3-26.3-15.1-69.2 .6-112.6 38.4-4.3 3.7-8.5 7.6-12.5 11.5-2.7-2.6-5.5-5.2-8.3-7.7-45.5-40.4-91.1-57.4-118.4-41.5-26.2 15.2-34 60.3-23 116.7 1.1 5.6 2.3 11.1 3.7 16.7-6.4 1.8-12.7 3.8-18.6 5.9-53.4 18.5-91.7 47.7-91.7 77.9 0 31.2 40.8 62.5 96.3 81.5 4.5 1.5 9 3 13.6 4.3-1.5 6-2.8 11.9-4 18-10.5 55.5-2.3 99.5 23.9 114.6 27 15.6 72.4-.4 116.6-39.1 3.5-3.1 7-6.3 10.5-9.7 4.4 4.3 9 8.4 13.6 12.4 42.8 36.8 85.1 51.7 111.2 36.6 27-15.6 35.8-62.9 24.4-120.5-.9-4.4-1.9-8.9-3-13.5 3.2-.9 6.3-1.9 9.4-2.9 57.7-19.1 99.5-50 99.5-81.7 0-30.3-39.4-59.7-93.8-78.4zM282.9 92.3c37.2-32.4 71.9-45.1 87.7-36 16.9 9.7 23.4 48.9 12.8 100.4-.7 3.4-1.4 6.7-2.3 10-22.2-5-44.7-8.6-67.3-10.6-13-18.6-27.2-36.4-42.6-53.1 3.9-3.7 7.7-7.2 11.7-10.7zM167.2 307.5c5.1 8.7 10.3 17.4 15.8 25.9-15.6-1.7-31.1-4.2-46.4-7.5 4.4-14.4 9.9-29.3 16.3-44.5 4.6 8.8 9.3 17.5 14.3 26.1zM136.9 187.2c14.4-3.2 29.7-5.8 45.6-7.8-5.3 8.3-10.5 16.8-15.4 25.4-4.9 8.5-9.7 17.2-14.2 26-6.3-14.9-11.6-29.5-16-43.6zm27.4 68.9c6.6-13.8 13.8-27.3 21.4-40.6s15.8-26.2 24.4-38.9c15-1.1 30.3-1.7 45.9-1.7s31 .6 45.9 1.7c8.5 12.6 16.6 25.5 24.3 38.7s14.9 26.7 21.7 40.4c-6.7 13.8-13.9 27.4-21.6 40.8-7.6 13.3-15.7 26.2-24.2 39-14.9 1.1-30.4 1.6-46.1 1.6s-30.9-.5-45.6-1.4c-8.7-12.7-16.9-25.7-24.6-39s-14.8-26.8-21.5-40.6zm180.6 51.2c5.1-8.8 9.9-17.7 14.6-26.7 6.4 14.5 12 29.2 16.9 44.3-15.5 3.5-31.2 6.2-47 8 5.4-8.4 10.5-17 15.5-25.6zm14.4-76.5c-4.7-8.8-9.5-17.6-14.5-26.2-4.9-8.5-10-16.9-15.3-25.2 16.1 2 31.5 4.7 45.9 8-4.6 14.8-10 29.2-16.1 43.4zM256.2 118.3c10.5 11.4 20.4 23.4 29.6 35.8-19.8-.9-39.7-.9-59.5 0 9.8-12.9 19.9-24.9 29.9-35.8zM140.2 57c16.8-9.8 54.1 4.2 93.4 39 2.5 2.2 5 4.6 7.6 7-15.5 16.7-29.8 34.5-42.9 53.1-22.6 2-45 5.5-67.2 10.4-1.3-5.1-2.4-10.3-3.5-15.5-9.4-48.4-3.2-84.9 12.6-94zM115.7 320.6c-4.2-1.2-8.3-2.5-12.4-3.9-21.3-6.7-45.5-17.3-63-31.2-10.1-7-16.9-17.8-18.8-29.9 0-18.3 31.6-41.7 77.2-57.6 5.7-2 11.5-3.8 17.3-5.5 6.8 21.7 15 43 24.5 63.6-9.6 20.9-17.9 42.5-24.8 64.5zm116.6 98c-16.5 15.1-35.6 27.1-56.4 35.3-11.1 5.3-23.9 5.8-35.3 1.3-15.9-9.2-22.5-44.5-13.5-92 1.1-5.6 2.3-11.2 3.7-16.7 22.4 4.8 45 8.1 67.9 9.8 13.2 18.7 27.7 36.6 43.2 53.4-3.2 3.1-6.4 6.1-9.6 8.9zm24.5-24.3c-10.2-11-20.4-23.2-30.3-36.3 9.6 .4 19.5 .6 29.5 .6 10.3 0 20.4-.2 30.4-.7-9.2 12.7-19.1 24.8-29.6 36.4zm130.7 30c-.9 12.2-6.9 23.6-16.5 31.3-15.9 9.2-49.8-2.8-86.4-34.2-4.2-3.6-8.4-7.5-12.7-11.5 15.3-16.9 29.4-34.8 42.2-53.6 22.9-1.9 45.7-5.4 68.2-10.5 1 4.1 1.9 8.2 2.7 12.2 4.9 21.6 5.7 44.1 2.5 66.3zm18.2-107.5c-2.8 .9-5.6 1.8-8.5 2.6-7-21.8-15.6-43.1-25.5-63.8 9.6-20.4 17.7-41.4 24.5-62.9 5.2 1.5 10.2 3.1 15 4.7 46.6 16 79.3 39.8 79.3 58 0 19.6-34.9 44.9-84.8 61.4zM256 301.8a45.8 45.8 0 1 0 0-91.6 45.8 45.8 0 1 0 0 91.6z"]
}, Dp = {
  icon: [512, 512, [], "f19a", "M61.7 169.4l101.5 278c-71-34.4-119.9-107.2-119.9-191.4 0-30.9 6.6-60.1 18.4-86.6zm337.9 75.9c0-26.3-9.4-44.5-17.5-58.7-10.8-17.5-20.9-32.4-20.9-49.9 0-19.6 14.8-37.8 35.7-37.8 .9 0 1.8 .1 2.8 .2-37.9-34.7-88.3-55.9-143.7-55.9-74.3 0-139.7 38.1-177.8 95.9 5 .2 9.7 .3 13.7 .3 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l77.5 230.4 46.6-139.6-33.1-90.8c-11.5-.7-22.3-2-22.3-2-11.5-.7-10.1-18.2 1.3-17.5 0 0 35.1 2.7 56 2.7 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l76.9 228.7 21.2-70.9c9-29.4 16-50.5 16-68.7zM259.7 274.6L195.9 460.1c19.1 5.6 39.2 8.7 60.1 8.7 24.8 0 48.5-4.3 70.6-12.1-.6-.9-1.1-1.9-1.5-2.9L259.7 274.6zm183-120.7c.9 6.8 1.4 14 1.4 21.9 0 21.6-4 45.8-16.2 76.2l-65 187.9c63.3-36.9 105.8-105.4 105.8-183.9 0-37-9.4-71.8-26-102.1zM8 256a248 248 0 1 1 496 0 248 248 0 1 1 -496 0zm484.6 0a236.6 236.6 0 1 0 -473.2 0 236.6 236.6 0 1 0 473.2 0z"]
}, Rp = {
  icon: [448, 512, [], "f17c", "M220.9 123.3c1 .5 1.8 1.7 3 1.7 1.1 0 2.8-.4 2.9-1.5 .2-1.4-1.9-2.3-3.2-2.9-1.7-.7-3.9-1-5.5-.1-.4 .2-.8 .7-.6 1.1 .3 1.3 2.3 1.1 3.4 1.7zM199 125c1.2 0 2-1.2 3-1.7 1.1-.6 3.1-.4 3.5-1.6 .2-.4-.2-.9-.6-1.1-1.6-.9-3.8-.6-5.5 .1-1.3 .6-3.4 1.5-3.2 2.9 .1 1 1.8 1.5 2.8 1.4zM420 403.8c-3.6-4-5.3-11.6-7.2-19.7-1.8-8.1-3.9-16.8-10.5-22.4-1.3-1.1-2.6-2.1-4-2.9-1.3-.8-2.7-1.5-4.1-2 9.2-27.3 5.6-54.5-3.7-79.1-11.4-30.1-31.3-56.4-46.5-74.4-17.1-21.5-33.7-41.9-33.4-72 .5-45.9 5.1-131.2-75.8-131.3-102.4-.2-76.8 103.4-77.9 135.2-1.7 23.4-6.4 41.8-22.5 64.7-18.9 22.5-45.5 58.8-58.1 96.7-6 17.9-8.8 36.1-6.2 53.3-6.5 5.8-11.4 14.7-16.6 20.2-4.2 4.3-10.3 5.9-17 8.3s-14 6-18.5 14.5c-2.1 3.9-2.8 8.1-2.8 12.4 0 3.9 .6 7.9 1.2 11.8 1.2 8.1 2.5 15.7 .8 20.8-5.2 14.4-5.9 24.4-2.2 31.7 3.8 7.3 11.4 10.5 20.1 12.3 17.3 3.6 40.8 2.7 59.3 12.5 19.8 10.4 39.9 14.1 55.9 10.4 11.6-2.6 21.1-9.6 25.9-20.2 12.5-.1 26.3-5.4 48.3-6.6 14.9-1.2 33.6 5.3 55.1 4.1 .6 2.3 1.4 4.6 2.5 6.7l0 .1c8.3 16.7 23.8 24.3 40.3 23 16.6-1.3 34.1-11 48.3-27.9 13.6-16.4 36-23.2 50.9-32.2 7.4-4.5 13.4-10.1 13.9-18.3 .4-8.2-4.4-17.3-15.5-29.7zM223.8 87.3c9.8-22.2 34.2-21.8 44-.4 6.5 14.2 3.6 30.9-4.3 40.4-1.6-.8-5.9-2.6-12.6-4.9 1.1-1.2 3.1-2.7 3.9-4.6 4.8-11.8-.2-27-9.1-27.3-7.3-.5-13.9 10.8-11.8 23-4.1-2-9.4-3.5-13-4.4-1-6.9-.3-14.6 2.9-21.8zM183.1 75.8c10.1 0 20.8 14.2 19.1 33.5-3.5 1-7.1 2.5-10.2 4.6 1.2-8.9-3.3-20.1-9.6-19.6-8.4 .7-9.8 21.2-1.8 28.1 1 .8 1.9-.2-5.9 5.5-15.6-14.6-10.5-52.1 8.4-52.1zm-13.6 60.7c6.2-4.6 13.6-10 14.1-10.5 4.7-4.4 13.5-14.2 27.9-14.2 7.1 0 15.6 2.3 25.9 8.9 6.3 4.1 11.3 4.4 22.6 9.3 8.4 3.5 13.7 9.7 10.5 18.2-2.6 7.1-11 14.4-22.7 18.1-11.1 3.6-19.8 16-38.2 14.9-3.9-.2-7-1-9.6-2.1-8-3.5-12.2-10.4-20-15-8.6-4.8-13.2-10.4-14.7-15.3-1.4-4.9 0-9 4.2-12.3zm3.3 334c-2.7 35.1-43.9 34.4-75.3 18-29.9-15.8-68.6-6.5-76.5-21.9-2.4-4.7-2.4-12.7 2.6-26.4l0-.2c2.4-7.6 .6-16-.6-23.9-1.2-7.8-1.8-15 .9-20 3.5-6.7 8.5-9.1 14.8-11.3 10.3-3.7 11.8-3.4 19.6-9.9 5.5-5.7 9.5-12.9 14.3-18 5.1-5.5 10-8.1 17.7-6.9 8.1 1.2 15.1 6.8 21.9 16l19.6 35.6c9.5 19.9 43.1 48.4 41 68.9zm-1.4-25.9c-4.1-6.6-9.6-13.6-14.4-19.6 7.1 0 14.2-2.2 16.7-8.9 2.3-6.2 0-14.9-7.4-24.9-13.5-18.2-38.3-32.5-38.3-32.5-13.5-8.4-21.1-18.7-24.6-29.9s-3-23.3-.3-35.2c5.2-22.9 18.6-45.2 27.2-59.2 2.3-1.7 .8 3.2-8.7 20.8-8.5 16.1-24.4 53.3-2.6 82.4 .6-20.7 5.5-41.8 13.8-61.5 12-27.4 37.3-74.9 39.3-112.7 1.1 .8 4.6 3.2 6.2 4.1 4.6 2.7 8.1 6.7 12.6 10.3 12.4 10 28.5 9.2 42.4 1.2 6.2-3.5 11.2-7.5 15.9-9 9.9-3.1 17.8-8.6 22.3-15 7.7 30.4 25.7 74.3 37.2 95.7 6.1 11.4 18.3 35.5 23.6 64.6 3.3-.1 7 .4 10.9 1.4 13.8-35.7-11.7-74.2-23.3-84.9-4.7-4.6-4.9-6.6-2.6-6.5 12.6 11.2 29.2 33.7 35.2 59 2.8 11.6 3.3 23.7 .4 35.7 16.4 6.8 35.9 17.9 30.7 34.8-2.2-.1-3.2 0-4.2 0 3.2-10.1-3.9-17.6-22.8-26.1-19.6-8.6-36-8.6-38.3 12.5-12.1 4.2-18.3 14.7-21.4 27.3-2.8 11.2-3.6 24.7-4.4 39.9-.5 7.7-3.6 18-6.8 29-32.1 22.9-76.7 32.9-114.3 7.2zm257.4-11.5c-.9 16.8-41.2 19.9-63.2 46.5-13.2 15.7-29.4 24.4-43.6 25.5s-26.5-4.8-33.7-19.3c-4.7-11.1-2.4-23.1 1.1-36.3 3.7-14.2 9.2-28.8 9.9-40.6 .8-15.2 1.7-28.5 4.2-38.7 2.6-10.3 6.6-17.2 13.7-21.1 .3-.2 .7-.3 1-.5 .8 13.2 7.3 26.6 18.8 29.5 12.6 3.3 30.7-7.5 38.4-16.3 9-.3 15.7-.9 22.6 5.1 9.9 8.5 7.1 30.3 17.1 41.6 10.6 11.6 14 19.5 13.7 24.6zM173.4 148.7c2 1.9 4.7 4.5 8 7.1 6.6 5.2 15.8 10.6 27.3 10.6 11.6 0 22.5-5.9 31.8-10.8 4.9-2.6 10.9-7 14.8-10.4s5.9-6.3 3.1-6.6-2.6 2.6-6 5.1c-4.4 3.2-9.7 7.4-13.9 9.8-7.4 4.2-19.5 10.2-29.9 10.2s-18.7-4.8-24.9-9.7c-3.1-2.5-5.7-5-7.7-6.9-1.5-1.4-1.9-4.6-4.3-4.9-1.4-.1-1.8 3.7 1.7 6.5z"]
}, Np = {
  icon: [384, 512, [], "f799", "M14 95.8C14 42.9 56.9 0 109.8 0L274.2 0c52.9 0 95.8 42.9 95.8 95.8 0 33.5-17.2 63-43.2 80.1 26 17.1 43.2 46.6 43.2 80.1 0 52.9-42.9 95.8-95.8 95.8l-2.1 0c-24.8 0-47.4-9.4-64.4-24.9l0 88.3c0 53.6-44 96.8-97.4 96.8-52.8 0-96.3-42.8-96.3-95.8 0-33.5 17.2-63 43.2-80.1-26-17.1-43.2-46.6-43.2-80.1s17.2-63 43.2-80.1C31.2 158.8 14 129.3 14 95.8zm162.3 95.8l-66.5 0c-35.6 0-64.4 28.8-64.4 64.4 0 35.4 28.6 64.2 64 64.4l66.9 0 0-128.8zM207.7 256c0 35.6 28.8 64.4 64.4 64.4l2.1 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-2.1 0c-35.6 0-64.4 28.8-64.4 64.4zm-97.9 95.8l-.4 0c-35.4 .2-64 29-64 64.4s29.2 64.4 64.9 64.4c36.3 0 66-29.4 66-65.5l0-63.4-66.5 0zm0-320.4c-35.6 0-64.4 28.8-64.4 64.4s28.8 64.4 64.4 64.4l66.5 0 0-128.8-66.5 0zm97.9 128.8l66.5 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-66.5 0 0 128.8z"]
}, Bp = {
  icon: [512, 512, [], "f7bc", "M341.5 285.6c33.7 0 82.3-6.9 82.3-47 .2-6.7 .9-1.8-20.9-96.2-4.6-19.1-8.7-27.8-42.3-44.6-26.1-13.3-82.9-35.4-99.7-35.4-15.7 0-20.2 20.2-38.9 20.2-18 0-31.3-15.1-48.1-15.1-16.1 0-26.7 11-34.8 33.6-27.5 77.6-26.3 74.3-26.1 78.3 0 24.8 97.6 106.1 228.5 106.1zM429 254.8c4.7 22 4.7 24.3 4.7 27.2 0 37.7-42.3 58.6-98 58.6-125.7 .1-235.9-73.6-235.9-122.3 0-6.8 1.4-13.5 4.1-19.7-45.2 2.3-103.8 10.3-103.8 62 0 84.7 200.6 189 359.5 189 121.8 0 152.5-55.1 152.5-98.6 0-34.2-29.6-73-82.9-96.2z"]
}, Vp = {
  icon: [448, 512, [], "f3e2", "M439.8 200.5c-7.7-30.9-22.3-54.2-53.4-54.2l-40.1 0 0 47.4c0 36.8-31.2 67.8-66.8 67.8l-106.8 0c-29.2 0-53.4 25-53.4 54.3l0 101.8c0 29 25.2 46 53.4 54.3 33.8 9.9 66.3 11.7 106.8 0 26.9-7.8 53.4-23.5 53.4-54.3l0-40.7-106.7 0 0-13.6 160.2 0c31.1 0 42.6-21.7 53.4-54.2 11.2-33.5 10.7-65.7 0-108.6zM286.2 444.7a20.4 20.4 0 1 1 0-40.7 20.4 20.4 0 1 1 0 40.7zM167.8 248.1l106.8 0c29.7 0 53.4-24.5 53.4-54.3l0-101.9c0-29-24.4-50.7-53.4-55.6-35.8-5.9-74.7-5.6-106.8 .1-45.2 8-53.4 24.7-53.4 55.6l0 40.7 106.9 0 0 13.6-147 0c-31.1 0-58.3 18.7-66.8 54.2-9.8 40.7-10.2 66.1 0 108.6 7.6 31.6 25.7 54.2 56.8 54.2l36.7 0 0-48.8c0-35.3 30.5-66.4 66.8-66.4zM161.2 64.7a20.4 20.4 0 1 1 0 40.8 20.4 20.4 0 1 1 0-40.8z"]
}, Fp = {
  icon: [512, 512, [], "e7d9", "M94.9 100.2c14.9 12.1 20.5 11.2 48.6 9.3L407.8 93.6c5.6 0 .9-5.6-.9-6.5L362.9 55.4c-8.4-6.5-19.6-14-41.1-12.1L65.9 61.9c-9.3 .9-11.2 5.6-7.5 9.3l36.4 28.9zm15.9 61.6l0 278.1c0 14.9 7.5 20.5 24.3 19.6l290.5-16.8c16.8-.9 18.7-11.2 18.7-23.3l0-276.2c0-12.1-4.7-18.7-15-17.7L125.7 143.1c-11.2 .9-14.9 6.5-14.9 18.7zm286.7 14.9c1.9 8.4 0 16.8-8.4 17.8l-14 2.8 0 205.3c-12.2 6.5-23.4 10.3-32.7 10.3-15 0-18.7-4.7-29.9-18.7l-91.5-143.7 0 139 29 6.5s0 16.8-23.4 16.8l-64.4 3.7c-1.9-3.7 0-13.1 6.5-14.9l16.8-4.7 0-183.8-23.3-1.9c-1.9-8.4 2.8-20.5 15.9-21.5l69.1-4.7 95.3 145.6 0-128.8-24.3-2.8c-1.9-10.3 5.6-17.7 14.9-18.7l64.5-3.8zM44.4 36.7L310.6 17.1c32.7-2.8 41.1-.9 61.6 14l85 59.7c14 10.3 18.7 13.1 18.7 24.3l0 327.6c0 20.5-7.5 32.7-33.6 34.5L133.2 495.8c-19.6 .9-29-1.9-39.2-14.9L31.4 399.7c-11.2-14.9-15.9-26.1-15.9-39.2l0-291.2c0-16.8 7.5-30.8 28.9-32.7z"]
}, qp = {
  icon: [640, 512, [], "f83b", "M249.4 245.6l-26.4 0c.7-5.2 3.3-14.1 13.6-14.1 6.8 0 12 3.8 12.7 14.1zM386 231.8c-.5 0-14.1-1.8-14.1 20s13.6 20 14.1 20c13 0 14.1-13.5 14.1-20 0-21.8-13.7-20-14.1-20zM142.8 255.5c-1.1 .9-2 2-2.5 3.2s-.8 2.7-.7 4c0 4.8 2.1 6.1 3.3 7 4.7 3.7 15.1 2.1 20.9 1l0-16.9c-5.3-1.1-16.7-2-20.9 1.6zM640.5 232c0 87.6-80 154.4-165.4 136.4-18.4 33-70.7 70.8-132.2 41.6-41.2 96-177.9 92.2-213.8-5.2-119.7 23.9-178.8-138.4-75.3-199.3-34.8-79.4 22.6-173.6 114.3-173.6 19.1 0 37.9 4.4 55 12.9s32 20.7 43.6 35.8c20.7-21.4 49.4-34.8 81.1-34.8 42.3 0 79 23.5 98.8 58.6 92.8-40.7 193.8 28.2 193.8 127.5zM120.9 263.8c0-11.8-11.7-15.2-17.9-17.2-5.3-2.1-13.4-3.5-13.4-8.9 0-9.5 17-6.7 25.2-2.1 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-12.3-7.6-40.7-8.5-40.7 12.7 0 12.5 11.5 15.4 17.9 17.2 4.7 1.6 13.2 3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.3-.5-.2-1.4-.7-1.6 .7l-2.4 7.5c-.5 .9 .2 1.2 .2 1.4 1.8 1.4 10.3 6.6 22.8 6.6 13.2 0 21.4-7.1 21.4-18.1l0 0zm32-42.6c-10.1 0-18.7 3.2-21.4 5.2-.1 .1-.2 .2-.3 .3s-.1 .2-.1 .4 0 .3 0 .4 .1 .3 .2 .4l2.6 7.1c.1 .2 .2 .5 .5 .6s.5 .2 .7 .1c.6 0 6.8-4 16.9-4 4 0 7.1 .7 9.2 2.4 3.6 2.8 3.1 8.3 3.1 10.6-4.8-.3-19.1-3.4-29.4 3.8-2.3 1.6-4.3 3.8-5.5 6.3s-1.9 5.4-1.8 8.2c0 5.9 1.5 10.4 6.6 14.4 12.2 8.2 36.3 2 38.1 1.4 1.6-.3 3.5-.7 3.5-1.9l0-33.9c0-4.6 .3-21.6-22.8-21.6l0 .1zm46.6-21c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.8 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 79c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.9 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l-.1-79zm55.7 28.9c-2.1-2.3-6.8-7.5-17.6-7.5-3.5 0-14.2 .2-20.7 8.9-6.4 7.6-6.6 18.1-6.6 21.4 0 3.1 .2 14.3 7.1 21.2 2.6 2.9 9.1 8.2 22.8 8.2 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.3-6.8c-.1-.3-.3-.5-.6-.6s-.5-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.8-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.3 0 2.1-14.7-6.1-24.2l0 0zm36.7 52.7c13.2 0 21.4-7.1 21.4-18.1 0-11.8-11.7-15.2-17.9-17.2-4.1-1.7-13.4-3.4-13.4-8.9 0-3.8 3.3-6.4 8.5-6.4 5.8 .1 11.5 1.6 16.7 4.2 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-7.9-4.9-16.7-4.9-20.2-4.9-12 0-20.5 7.3-20.5 17.6 0 12.5 11.5 15.4 17.9 17.2 6.1 2 13.2 3.3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.4-.1-.1-.3-.2-.5-.2s-.4 0-.5 .1-.3 .2-.4 .3-.2 .3-.2 .5l-2.3 7.5c-.5 .9 .2 1.2 .2 1.4 1.7 1.4 10.3 6.6 22.8 6.6l0 0zM357.6 224c0-.7-.2-1.2-1.2-1.2l-11.8 0c0-.1 .9-8.9 4.5-12.5 4.2-4.2 11.8-1.6 12-1.6 1.2 .5 1.4 0 1.6-.5l2.8-7.8c.7-.9 0-1.2-.2-1.4-5.1-2-17.4-2.9-24.5 4.2-5.5 5.5-7 13.9-8 19.5l-8.5 0c-.3 0-.6 .2-.8 .4s-.3 .5-.4 .8l-1.4 7.8c0 .7 .2 1.2 1.2 1.2l8.2 0c-8.5 47.9-8.7 50.2-10.3 55.5-1.1 3.6-3.3 6.9-5.9 7.8-.1 0-3.9 1.7-9.6-.2 0 0-.9-.5-1.4 .7-.2 .7-2.6 6.8-2.8 7.5s0 1.4 .5 1.4c5.1 2 13 1.8 17.9 0 6.3-2.3 9.7-7.9 11.5-12.9 2.8-7.7 2.8-9.8 11.8-59.7l12.2 0c.3 0 .6-.2 .8-.4s.3-.5 .4-.8l1.4-7.8zM411 240c-.6-1.7-5.1-18.1-25.2-18.1-15.2 0-23 10-25.2 18.1-1 3-3.2 14 0 23.5 .1 .3 4.4 18.1 25.2 18.1 15 0 22.9-9.6 25.2-18.1 3.2-9.6 1-20.5 0-23.5zm45.4-16.7c-5-1.7-16.6-1.9-22.1 5.4l0-4.5c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.4 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 55.3c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.6 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l0-27.8c0-2.9 .1-11.4 4.5-15.1 4.9-4.9 12-3.4 13.4-3.1 .3 0 .6-.1 .8-.3s.4-.4 .6-.7c1.2-2.6 2.2-5.3 3.1-8 .1-.3 .1-.5 0-.8s-.3-.5-.5-.6l0 0zm46.8 54.1l-2.1-7.3c-.5-1.2-1.4-.7-1.4-.7-4.2 1.8-10.1 1.9-11.3 1.9-4.6 0-17.2-1.1-17.2-19.8 0-6.2 1.8-19.8 16.5-19.8 3.9-.1 7.8 .5 11.5 1.6 0 0 .9 .5 1.2-.7 .9-2.6 1.6-4.5 2.6-7.5 .2-.9-.5-1.2-.7-1.2-11.6-3.9-22.3-2.5-27.8 0-1.6 .7-16.2 6.5-16.2 27.5 0 2.9-.6 30.1 28.9 30.1 5.3 0 10.6-1 15.5-2.8 .2-.2 .4-.4 .5-.6s.1-.5 0-.8l0 0zm53.9-39.5c-.8-3-5.4-16.2-22.3-16.2-16 0-23.5 10.1-25.6 18.6-1.2 3.8-1.7 7.8-1.7 11.8 0 25.9 18.8 29.4 29.9 29.4 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.4-6.8c-.1-.3-.3-.5-.6-.6s-.6-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.9-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.2 0 .9-7.1-1.4-15.5l0 0zm-23.3-6.4c-10.3 0-13 9-13.6 14.1l26.4 0c-.9-11.9-7.6-14.1-12.7-14.1l0 0z"]
}, Hp = {
  icon: [512, 512, [], "e07a", "M508.5 249.8l-21.8-13.5c-.2-2-.3-3.9-.5-5.9l18.7-17.5c.9-.9 1.6-1.9 2-3.1s.5-2.5 .2-3.7-.8-2.4-1.6-3.3-1.8-1.7-3-2.1l-24-9c-.5-1.9-1.1-3.8-1.7-5.6l15-20.8c.7-1 1.2-2.2 1.3-3.4s0-2.5-.5-3.7-1.2-2.2-2.2-2.9-2.1-1.3-3.4-1.5l-25.4-4.2c-.9-1.7-1.8-3.4-2.7-5.2l10.7-23.4c.5-1.1 .7-2.4 .6-3.6s-.5-2.4-1.2-3.5-1.6-1.9-2.8-2.5-2.4-.8-3.6-.8l-25.8 .9c-1.2-1.5-2.4-2.9-3.6-4.4L439 81.8c.3-1.2 .3-2.5-.1-3.7s-1-2.3-1.9-3.2-2-1.5-3.2-1.9-2.5-.4-3.7-.1L405 78.9c-1.4-1.2-2.9-2.4-4.4-3.6l.9-25.8c.1-1.3-.2-2.5-.8-3.6s-1.4-2.1-2.5-2.8-2.2-1.1-3.5-1.2-2.5 .1-3.7 .6L367.7 53.2c-1.7-.9-3.4-1.8-5.1-2.7l-4.2-25.4c-.2-1.2-.7-2.4-1.5-3.4s-1.8-1.7-2.9-2.2-2.4-.7-3.7-.5-2.4 .6-3.4 1.3L326 35.3c-1.9-.6-3.8-1.1-5.6-1.7l-9-24c-.4-1.2-1.2-2.2-2.1-3s-2.1-1.4-3.3-1.6-2.5-.2-3.7 .2-2.3 1.1-3.1 2L281.6 25.9c-2-.2-3.9-.4-5.9-.5L262.3 3.5c-.7-1.1-1.6-1.9-2.7-2.6s-2.3-.9-3.6-.9-2.5 .3-3.6 .9-2 1.5-2.7 2.6L236.2 25.3c-2 .2-3.9 .3-5.9 .6L212.9 7.1c-.9-.9-1.9-1.6-3.1-2s-2.5-.5-3.7-.2-2.4 .8-3.3 1.6-1.7 1.8-2.1 3l-9 24c-1.9 .6-3.8 1.1-5.7 1.7l-20.8-15c-1-.7-2.2-1.2-3.4-1.3s-2.5 0-3.7 .5-2.2 1.2-2.9 2.2-1.3 2.1-1.5 3.4l-4.2 25.4c-1.7 .9-3.4 1.8-5.2 2.7L120.9 42.6c-1.1-.5-2.4-.7-3.7-.6s-2.5 .5-3.5 1.2-1.9 1.7-2.5 2.8-.8 2.4-.8 3.6l.9 25.8c-1.5 1.2-3 2.4-4.4 3.6L81.8 73c-1.2-.3-2.5-.3-3.7 .1s-2.3 1-3.2 1.9-1.5 2-1.9 3.2-.4 2.5-.1 3.7L78.9 107c-1.2 1.4-2.4 2.9-3.6 4.4l-25.8-.9c-1.3 0-2.5 .2-3.6 .8s-2.1 1.4-2.8 2.4-1.1 2.2-1.2 3.5 .1 2.5 .6 3.6l10.7 23.4c-.9 1.7-1.8 3.4-2.7 5.2l-25.4 4.1c-1.2 .2-2.4 .7-3.4 1.5s-1.7 1.8-2.2 2.9-.7 2.4-.5 3.7 .6 2.4 1.3 3.4l15 20.8c-.6 1.9-1.1 3.8-1.7 5.7l-24 9c-1.2 .4-2.2 1.2-3 2.1s-1.4 2.1-1.6 3.3-.2 2.5 .2 3.7 1.1 2.3 2 3.1l18.7 17.5c-.2 2-.4 3.9-.6 5.9L3.5 249.8c-1.1 .7-1.9 1.6-2.6 2.7s-.9 2.3-.9 3.6 .3 2.5 .9 3.6 1.5 2 2.6 2.7l21.8 13.5c.2 2 .3 3.9 .6 5.9L7.1 299.1c-.9 .9-1.6 1.9-2 3.1s-.5 2.5-.2 3.7 .8 2.4 1.6 3.3 1.8 1.7 3 2.1l24 9c.6 1.9 1.1 3.8 1.7 5.6l-15 20.8c-.7 1-1.2 2.2-1.3 3.4s0 2.5 .5 3.7 1.2 2.2 2.2 2.9 2.1 1.3 3.4 1.5l25.4 4.2c.9 1.7 1.8 3.4 2.7 5.1L42.6 391.1c-.5 1.1-.7 2.4-.6 3.6s.5 2.5 1.2 3.5c.7 1.1 1.6 1.9 2.7 2.5s2.4 .8 3.6 .8l25.8-.9c1.2 1.5 2.4 2.9 3.6 4.4L73 430.2c-.3 1.2-.3 2.5 .1 3.7s1 2.3 1.9 3.2 2 1.5 3.2 1.9 2.5 .4 3.7 .1l25.2-5.9c1.5 1.2 2.9 2.4 4.4 3.6l-.9 25.8c0 1.3 .2 2.5 .8 3.6s1.4 2.1 2.5 2.8 2.2 1.1 3.5 1.2 2.5-.1 3.6-.6l23.4-10.7c1.7 .9 3.4 1.8 5.1 2.7l4.2 25.4c.2 1.2 .7 2.4 1.5 3.4s1.8 1.8 2.9 2.2 2.4 .7 3.7 .5 2.4-.6 3.4-1.3l20.8-15c1.9 .6 3.8 1.1 5.6 1.7l9 24c.4 1.2 1.2 2.2 2.1 3s2.1 1.4 3.3 1.6 2.5 .2 3.7-.2 2.3-1.1 3.1-2l17.5-18.7c2 .2 3.9 .4 5.9 .6l13.5 21.8c.7 1.1 1.6 1.9 2.7 2.6s2.3 .9 3.6 .9 2.5-.3 3.6-.9 2-1.5 2.7-2.6l13.5-21.8c2-.2 3.9-.3 5.9-.6l17.5 18.7c.9 .9 1.9 1.6 3.1 2s2.5 .5 3.7 .2 2.4-.8 3.3-1.6 1.7-1.8 2.1-3l9-24c1.9-.6 3.8-1.1 5.6-1.7l20.8 15c1 .7 2.2 1.2 3.4 1.3s2.5 0 3.7-.5 2.2-1.2 2.9-2.2 1.3-2.1 1.5-3.4l4.2-25.4c1.7-.9 3.4-1.8 5.1-2.7l23.4 10.7c1.1 .5 2.4 .7 3.6 .6s2.4-.5 3.5-1.2 1.9-1.6 2.5-2.8 .8-2.4 .8-3.6l-.9-25.8c1.5-1.2 2.9-2.4 4.4-3.6l25.2 5.9c1.2 .3 2.5 .3 3.7-.1s2.3-1 3.2-1.9 1.5-2 1.9-3.2 .4-2.5 .1-3.7L433.1 405c1.2-1.4 2.4-2.9 3.6-4.4l25.8 .9c1.3 .1 2.5-.2 3.6-.8s2.1-1.4 2.8-2.5c.7-1 1.1-2.2 1.2-3.5s-.1-2.5-.6-3.6l-10.7-23.4c.9-1.7 1.8-3.4 2.7-5.1l25.4-4.2c1.2-.2 2.4-.7 3.4-1.5s1.8-1.8 2.2-2.9 .7-2.4 .5-3.7-.6-2.4-1.3-3.4l-15-20.8c.6-1.9 1.1-3.8 1.7-5.6l24-9c1.2-.4 2.2-1.2 3-2.1s1.4-2.1 1.6-3.3 .2-2.5-.2-3.7-1.1-2.3-2-3.1l-18.7-17.5c.2-1.9 .4-3.9 .6-5.9l21.8-13.5c1.1-.7 1.9-1.6 2.6-2.7s.9-2.3 .9-3.6-.3-2.5-.9-3.6-1.5-2-2.6-2.7l0 0zm-151 129.1c-3.6-.8-7.4-.1-10.5 1.9s-5.3 5.2-6 8.8l-7.6 35.7c-24.6 11.1-51.3 16.8-78.3 16.7s-53.6-6.1-78.1-17.4l-7.6-35.7c-.4-1.8-1.1-3.5-2.1-5s-2.4-2.8-3.9-3.8-3.2-1.7-5-2-3.6-.3-5.4 .1l-31.5 6.8c-5.8-6-11.3-12.5-16.3-19.2l153.2 0c1.7 0 2.9-.3 2.9-1.9l0-54.2c0-1.6-1.2-1.9-2.9-1.9l-44.8 0 0-34.4 48.5 0c4.4 0 23.7 1.3 29.8 25.9 1.9 7.5 6.2 32.1 9.1 40 2.9 8.8 14.6 26.5 27.1 26.5l79 0c-5.3 7.1-11.1 13.8-17.3 20.1l-32.1-6.9zm25.8 34.5c0 3-.9 6-2.6 8.5s-4 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .8-8.8 3.1-5.2 5.6-6.9 5.4-2.6 8.5-2.6l.4 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zm-225.6-.7c0 3-.9 6-2.6 8.5s-4.1 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .9-8.8 3.1-5.2 5.6-6.8 5.4-2.6 8.5-2.6l.5 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zM69.6 234.2l32.8-14.6c1.7-.7 3.2-1.8 4.4-3.1s2.2-2.9 2.9-4.6 1-3.5 .9-5.3-.5-3.6-1.2-5.3l-6.8-15.2 26.6 0 0 119.7-53.6 0c-6.6-23.2-8.7-47.6-6.1-71.6zM58.3 198.1c0-2 .4-4 1.2-5.8s1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.5 0c3 .1 5.9 1 8.3 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4.1-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4l0 0zm155.2 24.5l0-35.3 63.3 0c3.3 0 23.1 3.8 23.1 18.6 0 12.3-15.2 16.7-27.7 16.7l-58.7 0zM399 306.7c-9.8 1.1-20.6-4.1-22-10.1-5.8-32.5-15.4-39.4-30.6-51.4 18.9-12 38.5-29.6 38.5-53.3 0-25.5-17.5-41.6-29.4-49.5-16.8-11-35.3-13.2-40.3-13.2l-198.9 0c27.5-30.7 64.4-51.5 104.9-59.2l23.5 24.6c1.3 1.3 2.8 2.4 4.4 3.1s3.5 1.1 5.3 1.2 3.6-.3 5.3-.9 3.2-1.7 4.6-2.9l26.3-25c26.8 5 52.1 15.8 74.3 31.6s40.6 36.2 54.1 59.9l-18 40.6c-1.5 3.4-1.5 7.2-.2 10.6s3.9 6.2 7.3 7.7l34.6 15.3c1.1 10.8 1.2 21.7 .4 32.5l-19.3 0c-1.9 0-2.7 1.3-2.7 3.1l0 8.8c0 20.8-11.7 25.3-22 26.5zM240 60.2c0-4 1.6-7.9 4.5-10.7s6.7-4.5 10.7-4.5l.4 0c3 .1 5.9 1 8.4 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4zM436.8 214c-2 0-4-.4-5.8-1.2s-3.5-1.9-4.9-3.3-2.5-3.1-3.3-4.9-1.2-3.8-1.2-5.8 .4-4 1.2-5.8 1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.4 0c4 .1 7.9 1.7 10.7 4.6s4.4 6.8 4.3 10.8-1.7 7.9-4.6 10.7-6.8 4.4-10.8 4.3z"]
}, Up = {
  icon: [640, 512, [], "f457", "M320 104.5c171.4 0 303.2 72.2 303.2 151.5S491.3 407.5 320 407.5C148.6 407.5 16.8 335.3 16.8 256S148.7 104.5 320 104.5zm0-16.8C143.3 87.7 0 163 0 256S143.3 424.3 320 424.3 640 349 640 256 496.7 87.7 320 87.7zM218.2 242.5c-7.9 40.5-35.8 36.3-70.1 36.3l13.7-70.6c38 0 63.8-4.1 56.4 34.3zM97.4 350.3l36.7 0 8.7-44.8c41.1 0 66.6 3 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.7 168.7zM283.1 136.7l36.5 0-8.7 44.8c31.5 0 60.7-2.3 74.8 10.7 14.8 13.6 7.7 31-8.3 113.1l-37 0c15.4-79.4 18.3-86 12.7-92-5.4-5.8-17.7-4.6-47.4-4.6l-18.8 96.6-36.5 0 32.7-168.6zM505 242.5c-8 41.1-36.7 36.3-70.1 36.3l13.7-70.6c38.2 0 63.8-4.1 56.4 34.3zM384.2 350.3l36.8 0 8.7-44.8c43.2 0 67.1 2.5 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.8 168.7z"]
}, Wp = {
  icon: [448, 512, [], "f3d3", "M224.5 508c-6.7 0-13.5-1.8-19.4-5.2l-61.7-36.5c-9.2-5.2-4.7-7-1.7-8 12.3-4.3 14.8-5.2 27.9-12.7 1.4-.8 3.2-.5 4.6 .4l47.4 28.1c1.7 1 4.1 1 5.7 0L412 367.5c1.7-1 2.8-3 2.8-5l0-213.2c0-2.1-1.1-4-2.9-5.1L227.3 37.7c-1.7-1-4-1-5.7 0L37.1 144.3c-1.8 1-2.9 3-2.9 5.1l0 213.1c0 2 1.1 4 2.9 4.9l50.6 29.2c27.5 13.7 44.3-2.4 44.3-18.7l0-210.4c0-3 2.4-5.3 5.4-5.3l23.4 0c2.9 0 5.4 2.3 5.4 5.3l0 210.5c0 36.6-20 57.6-54.7 57.6-10.7 0-19.1 0-42.5-11.6L20.6 396.1c-12-6.9-19.4-19.8-19.4-33.7l0-213.1c0-13.8 7.4-26.8 19.4-33.7L205.1 9c11.7-6.6 27.2-6.6 38.8 0L428.6 115.7c12 6.9 19.4 19.8 19.4 33.7l0 213.1c0 13.8-7.4 26.7-19.4 33.7L243.9 502.8c-5.9 3.4-12.6 5.2-19.4 5.2zM373.6 297.9c0-39.9-27-50.5-83.7-58-57.4-7.6-63.2-11.5-63.2-24.9 0-11.1 4.9-25.9 47.4-25.9 37.9 0 51.9 8.2 57.7 33.8 .5 2.4 2.7 4.2 5.2 4.2l24 0c1.5 0 2.9-.6 3.9-1.7s1.5-2.6 1.4-4.1c-3.7-44.1-33-64.6-92.2-64.6-52.7 0-84.1 22.2-84.1 59.5 0 40.4 31.3 51.6 81.8 56.6 60.5 5.9 65.2 14.8 65.2 26.7 0 20.6-16.6 29.4-55.5 29.4-48.9 0-59.6-12.3-63.2-36.6-.4-2.6-2.6-4.5-5.3-4.5l-23.9 0c-3 0-5.3 2.4-5.3 5.3 0 31.1 16.9 68.2 97.8 68.2 58.4-.1 92-23.2 92-63.4z"]
}, Kp = {
  icon: [640, 512, [], "e40f", "M400.1 194.8c-10.9 2.8-19.9 4.3-29.1 7.6-7.3 1.9-14.7 3.9-23.2 6.1l-.6 .1c-4.2 1.2-4.6 1.3-8.5-3.2-4.7-5.3-8.1-8.7-14.6-11.9-19.7-9.6-38.7-6.8-56.4 4.7-21.2 13.7-32.1 34-31.8 59.2 .3 25 17.4 45.5 41.2 48.9 22 2.8 39.8-4.6 53.8-20.5 2.1-2.6 4-5.3 6.1-8.3 .8-1 1.5-2.1 2.3-3.3l-60.1 0c-6.5 0-8.1-4-5.9-9.3 4-9.7 11.5-25.9 15.9-34 .9-1.8 3.1-5.8 6.9-5.8l101.1 0c4.5-13.4 11.8-26.9 21.6-39.7 22.7-29.9 49.3-45.5 87.2-52 31.8-5.6 61.7-2.5 88.9 15.9 24.6 16.8 39.8 39.6 43.9 69.5 5.3 42.1-6.9 76.3-36.7 105.6-19.7 20.9-44.9 34-73.9 39.9-5.6 1-11.1 1.5-16.5 2-2.9 .2-5.7 .5-8.5 .8-28.3-.6-54.2-8.7-76-27.4-15.3-13.3-25.9-29.6-31.1-48.5-3.7 7.3-8 14.4-14 21.1-21.6 29.6-50.9 48-87.9 52.9-30.6 4.1-58.9-1.8-83.9-20.5-23-17.5-36.1-40.5-39.5-69.2-4.1-34 5.9-65.4 26.4-91.3 22.2-29 51.5-47.4 87.3-53.9 29.3-6.2 57.3-1.9 82.6 15.3 16.5 10.9 28.3 25.8 36.1 43.9 1.9 2.8 .6 4.4-3.1 5.3zM48.3 200.4c-1.3 0-1.6-.6-.9-1.6l6.6-8.4c.6-.9 2.2-1.5 3.4-1.5l111.3 0c1.2 0 1.5 .9 .9 1.8l-5.3 8.1c-.6 1-2.2 1.9-3.1 1.9l-112.8-.3zM1.2 229.1c-1.2 0-1.6-.7-.9-1.6l6.5-8.4c.6-.9 2.2-1.6 3.4-1.6l142.1 0c1.2 0 1.8 1 1.5 1.9l-2.5 7.5c-.3 1.2-1.5 1.9-2.8 1.9L1.2 229.1zm74.5 26.8c-.6 .9-.3 1.8 .9 1.8l68 .3c.9 0 2.2-.9 2.2-2.1l.6-7.5c0-1.3-.6-2.2-1.9-2.2l-62.3 0c-1.2 0-2.5 .9-3.1 1.9l-4.4 7.8zm501.5-18c-.2-2.6-.3-4.8-.7-7-5.6-30.8-34-48.3-63.6-41.4-29 6.5-47.7 24.9-54.5 54.2-5.6 24.3 6.2 48.9 28.6 58.9 17.2 7.5 34.3 6.6 50.8-1.9 24.6-13.6 38-32.7 39.6-59.5-.1-1.2-.1-2.3-.2-3.3z"]
};
const oc = "Font Awesome Free 7.3.1 by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Brand glyphs scaled and colored for identification.";
function Oe(e, t, n, o, s = "") {
  const [a, i, , , r] = o.icon;
  return { id: e, name: t, ink: n, path: r, width: a, height: i, aliases: s, brand: !0 };
}
const Gp = [
  Oe("kubernetes", "Kubernetes", "#326ce5", hp, "k8s pods cluster container"),
  Oe("docker", "Docker", "#086dd7", Ap, "container registry"),
  Oe("postgresql", "PostgreSQL", "#336791", jp, "postgres db sql database"),
  Oe("github", "GitHub", "#24292f", yp, "git repository"),
  Oe("linux", "Linux", "#22272f", Rp, "os kernel"),
  Oe("aws", "AWS", "#263651", Op, "amazon cloud s3 ec2 lambda"),
  Oe("nextcloud", "Nextcloud", "#0082c9", pp, "files storage cloud"),
  Oe("cloudflare", "Cloudflare", "#ec7625", ip, "cdn firewall edge"),
  Oe("gitlab", "GitLab", "#e24329", wp, "git repository"),
  Oe("digitalocean", "DigitalOcean", "#0069ff", $p, "droplet cloud"),
  Oe("windows", "Windows", "#0078d4", up, "microsoft os"),
  Oe("ubuntu", "Ubuntu", "#e95420", rp, "linux os"),
  Oe("debian", "Debian", "#a80030", Cp, "linux os"),
  Oe("redhat", "Red Hat", "#ee0000", Bp, "linux os rhel"),
  Oe("android", "Android", "#238358", Pp, "mobile os"),
  Oe("apple", "Apple", "#303844", _p, "mac ios os"),
  Oe("raspberry", "Raspberry Pi", "#bd164b", bp, "iot device"),
  Oe("chrome", "Chrome", "#246cd1", Mp, "google browser")
], Xp = [
  Oe("git", "Git", "#e34c2d", Lp, "repository"),
  Oe("bitbucket", "Bitbucket", "#0052cc", gp, "git repository"),
  Oe("jenkins", "Jenkins", "#b83934", xp, "pipeline CI CD"),
  Oe("nodejs", "Node.js", "#337f39", Wp, "javascript api runtime"),
  Oe("python", "Python", "#2f6d9d", Vp, "api worker"),
  Oe("react", "React", "#087ca8", Ip, "frontend web application"),
  Oe("vue", "Vue.js", "#248462", mp, "frontend web application"),
  Oe("php", "PHP", "#626aa0", Up, "server"),
  Oe("java", "Java", "#dc4b26", Sp, "jvm server"),
  Oe("go", "Go", "#0087a2", Kp, "golang server"),
  Oe("rust", "Rust", "#3b3634", Hp, "systems"),
  Oe("npm", "npm", "#cb3837", Ep, "registry javascript")
], Zp = [
  Oe("microsoft", "Microsoft", "#176cc8", vp, "azure office 365"),
  Oe("google", "Google", "#2876d6", dp, "gcp cloud"),
  Oe("slack", "Slack", "#501949", Tp, "chat"),
  Oe("google-drive", "Google Drive", "#218958", ap, "files"),
  Oe("dropbox", "Dropbox", "#0061ff", zp, "files"),
  Oe("jira", "Jira", "#0052cc", cp, "atlassian tickets"),
  Oe("confluence", "Confluence", "#0052cc", fp, "wiki"),
  Oe("notion", "Notion", "#25272b", Fp, "notes"),
  Oe("figma", "Figma", "#833cce", Np, "design"),
  Oe("salesforce", "Salesforce", "#0074a9", qp, "crm"),
  Oe("stripe", "Stripe", "#635bff", kp, "payment"),
  Oe("wordpress", "WordPress", "#21759b", Dp, "cms"),
  Oe("openai", "OpenAI", "#121619", lp, "llm ai")
], D1 = [
  { name: d("Platforms en infrastructuur"), items: Gp },
  { name: d("Ontwikkeltools"), items: Xp },
  { name: d("Apps en diensten"), items: Zp }
], tn = "#1768db", ai = "#087ea7", Vn = "#087d74", Qn = "#7344d1", Q2 = "#bf3670", ed = "#ca4541", Zo = "#b75a10", ii = "#334f74", td = "#24804d";
function ze(e, t, n, o, s = "") {
  return { id: e, name: t, ink: n, path: o, width: 24, height: 24, aliases: s, brand: !1 };
}
const Yp = [
  ze(
    "cloud",
    d("Cloud"),
    tn,
    "M6 19a4.5 4.5 0 0 1-.7-8.94A6.8 6.8 0 0 1 18.5 9 5 5 0 1 1 18 19Z",
    "saas public private"
  ),
  ze("api", d("API"), Qn, "M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16", "rest graphql endpoint application service"),
  ze(
    "server",
    d("Server"),
    tn,
    "M4 3h16q1 0 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h1m-1 11h1M14 6.5h4m-4 11h4",
    "host rack compute"
  ),
  ze("gateway", d("Gateway"), tn, "M8 3H4v18h4m8-18h4v18h-4M2 12h14m-4-4 4 4-4 4", "ingress api proxy"),
  ze(
    "cluster",
    d("Cluster"),
    tn,
    "M9 3h6v6H9ZM2 15h7v6H2Zm13 0h7v6h-7ZM12 9v3m-6.5 3v-3h13v3",
    "compute pods orchestration"
  ),
  ze(
    "container",
    d("Container"),
    ai,
    "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-5-17 9 5",
    "docker image vm"
  ),
  ze("function", d("Functie"), Qn, "M17 4q-6-4-7 4L8 17q-.8 6-6 3M5 10h10m0 4 6 6m0-6-6 6", "lambda serverless"),
  ze("app", d("Applicatie"), Vn, "M3 4h18v16H3ZM3 9h18M6 6.5h.2M9 6.5h.2M8 13h8m-8 3h5", "web browser client"),
  ze(
    "worker",
    d("Achtergrondtaak"),
    Qn,
    "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M5.5 12a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "job worker service process"
  ),
  ze(
    "cpu",
    d("Processor"),
    ii,
    "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
    "cpu gpu compute chip"
  ),
  ze(
    "ai",
    d("AI-model"),
    Qn,
    "M10 3q0 7 8 8-8 1-8 9-1-7-8-9 7-1 8-8Zm8 0v5m-2.5-2.5h5m-1.5 10v5m-2.5-2.5h5",
    "model machine learning llm"
  ),
  ze(
    "balance",
    d("Loadbalancer"),
    Vn,
    "M3 9h6v6H3Zm12-7h6v6h-6Zm0 14h6v6h-6ZM9 12h3m3-7h-3v14h3",
    "load balancer reverse proxy"
  )
], Jp = [
  ze(
    "database",
    d("Database"),
    tn,
    "M4 6a8 3.5 0 1 1 16 0A8 3.5 0 1 1 4 6ZM4 6v12a8 3.5 0 1 0 16 0V6M4 12a8 3.5 0 1 0 16 0",
    "sql mysql oracle"
  ),
  ze(
    "storage",
    d("Objectopslag"),
    Vn,
    "M3 5q9-4 18 0l-2 14q-7 4-14 0ZM3 5q9 5 18 0M5 14q7 6 14 0",
    "storage bucket blob s3"
  ),
  ze(
    "redis",
    "Redis",
    ed,
    "M2 6.5 12 2l10 4.5L12 11ZM2 11.5 12 16l10-4.5M2 16.5 12 21l10-4.5",
    "cache memory key-value data"
  ),
  ze("cache", d("Cache"), Zo, "M4 4h16v16H4Zm9 3-4 6h5l-3 4", "memory key-value"),
  ze(
    "queue",
    d("Wachtrij"),
    Zo,
    "M3 5h18M3 19h18M3 9h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4Z",
    "jobs events rabbitmq queue"
  ),
  ze(
    "events",
    d("Gebeurtenissen"),
    Q2,
    "M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7.5 7.5q-5 4.5 0 9M16.5 7.5q5 4.5 0 9M4.6 4.5q-7 7.5 0 15M19.4 4.5q7 7.5 0 15",
    "kafka streaming topic pubsub events"
  ),
  ze(
    "warehouse",
    d("Datawarehouse"),
    ai,
    "M3 21V8l9-5 9 5v13ZM7 21V11h10v10M7 15h10m-10 3h10",
    "analytics warehouse"
  ),
  ze("table", d("Tabel"), td, "M3 4h18v16H3ZM3 9h18M3 15h18M10 9v11", "table entity relation sql"),
  ze("folder", d("Map"), Zo, "M3 5h7l2 3h9v12H3ZM3 11h18", "folder files"),
  ze("backup", d("Back-up"), Vn, "M4 7a9 9 0 1 1-1 8m1-12v5h5m3-1v6l4 2", "restore history archive"),
  ze("search", d("Zoeken"), tn, "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6", "elasticsearch index search"),
  ze("metrics", d("Monitoring"), Vn, "M2 12h5l3-8 4 16 3-8h5", "observability logs prometheus grafana telemetry")
], Qp = [
  ze(
    "internet",
    d("Internet"),
    tn,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 2q-9 10 0 20 9-10 0-20ZM2 12h20",
    "web public world dns"
  ),
  ze(
    "firewall",
    d("Firewall"),
    ed,
    "M2 5h20v14H2ZM2 10h20M2 14h20M7 5v5m9-5v5m-4 0v4M7 14v5m9-5v5",
    "waf network security"
  ),
  ze(
    "identity",
    d("Identiteit"),
    Qn,
    "M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM8 12l3 3 5-6",
    "identity login user authentication oidc sso oauth"
  ),
  ze("key", d("Sleutel"), Zo, "M14 11a5 5 0 1 0-1-1L3 20v1h4v-3h3v-3Zm3-4h.3", "key encryption secret vault"),
  ze("lock", d("Beveiliging"), Vn, "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3", "lock vpn tls secure"),
  ze("router", d("Router"), ai, "M3 13h18v7H3ZM6 16.5h1m3 0h1m3 0h4M5 13V4m14 9V4", "router network lan wan"),
  ze("wifi", d("Wifi"), tn, "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0m-4 4h.2", "wireless access point"),
  ze("switch", d("Switch"), Qn, "M3 6h18v12H3ZM6 10h2m2 0h2m2 0h2m-10 4h2m2 0h2m2 0h2", "network lan hub"),
  ze(
    "desktop",
    d("Werkstation"),
    ii,
    "M2 4h20v13H2ZM12 17v4M8 21h8M2 14h20",
    "desktop windows computer pc display"
  ),
  ze("laptop", d("Laptop"), ai, "M5 5h14v11H5ZM5 16l-3 3h20l-3-3", "notebook computer"),
  ze(
    "phone",
    d("Telefoon"),
    Vn,
    "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM10 5h4m-3 14h2",
    "mobile smartphone device app"
  ),
  ze(
    "building",
    d("Kantoor"),
    ii,
    "M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-6h4v6",
    "office company datacenter"
  )
], e3 = [
  ze("person", d("Persoon"), tn, "M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21q0-7 8-7t8 7", "user customer actor role"),
  ze(
    "team",
    d("Team"),
    Qn,
    "M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM2 20q0-6 6-6t6 6M15 4q5 3 0 6m2 4q5 0 5 6",
    "users people department group"
  ),
  ze("inbox", d("Postvak IN"), tn, "M3 13 6 4h12l3 9v7H3ZM3 13h6q3 6 6 0h6", "request ticket inbox"),
  ze("review", d("Beoordeling"), Qn, "M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4", "checklist review approval"),
  ze(
    "check",
    d("Goedgekeurd"),
    td,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm5 0 3 3 7-7",
    "approved done success"
  ),
  ze("alert", d("Waarschuwing"), Zo, "M12 3 2 21h20ZM12 9v5m0 3h.1", "warning issue error"),
  ze("message", d("Bericht"), Q2, "M3 4h18v13H10l-5 4v-4H3ZM7 9h10m-10 4h6", "comment chat feedback"),
  ze("email", d("E-mail"), tn, "M3 5h18v14H3ZM3 6l9 7 9-7", "email notification message smtp"),
  ze("calendar", d("Agenda"), Zo, "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m5 0h1m-7 3h1", "calendar schedule"),
  ze("payment", d("Betaling"), Vn, "M2 5h20v14H2ZM2 10h20M6 15h3", "credit card finance payment"),
  ze(
    "order",
    d("Bestelling"),
    Vn,
    "M3 3h3l3 12h10l3-8H7M11 19a1 1 0 1 0 0 .1m7-.1a1 1 0 1 0 0 .1",
    "cart checkout order shop"
  ),
  ze(
    "delivery",
    d("Levering"),
    ii,
    "M2 5h12v12H2Zm12 4h5l3 4v4h-8M5 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm11 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "shipping delivery"
  )
], t3 = [
  { name: d("Cloud en rekenkracht"), items: Yp },
  { name: d("Data en berichten"), items: Jp },
  { name: d("Netwerk en beveiliging"), items: Qp },
  { name: d("Mensen en werkstromen"), items: e3 }
], ri = [D1[0], ...t3, ...D1.slice(1)], vt = new Map(ri.flatMap((e) => e.items.map((t) => [t.id, t]))), nd = (e) => e.shapes.some((t) => vt.get(t.icon)?.brand);
function n3(e, t = 0.1) {
  return "#" + e.slice(1).match(/../g).map((o) => Math.round(255 + (parseInt(o, 16) - 255) * t)).map((o) => o.toString(16).padStart(2, "0")).join("");
}
function od(e, t = !1) {
  const n = vt.get(e);
  if (!n) return null;
  const s = (t ? 44 : n.brand ? 32 : 27) / Math.max(n.width, n.height), a = `translate(${24 - n.width * s / 2} ${24 - n.height * s / 2}) scale(${s})`;
  return {
    path: n.path,
    transform: a,
    fill: n.brand ? n.ink : "none",
    stroke: n.brand ? "none" : n.ink,
    background: n3(n.ink, n.brand ? 0.07 : 0.105)
  };
}
function sd(e, t = !1, n = 48) {
  const o = od(e, t);
  if (!o) return "";
  const s = vt.get(e).brand ? "<metadata>" + oc + "</metadata>" : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '" viewBox="0 0 48 48">' + s + (t ? "" : `<rect width="48" height="48" rx="12" fill="${o.background}"/>`) + `<path d="${o.path}" transform="${o.transform}" fill="${o.fill}" stroke="${o.stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const Mr = /* @__PURE__ */ new Map();
function ad(e) {
  if (Mr.has(e)) return Mr.get(e);
  const t = sd(e);
  if (!t) return "";
  const n = "data:image/svg+xml," + btoa(t);
  return Mr.set(e, n), n;
}
const je = {
  source: 12 * 1024 * 1024,
  expanded: 24 * 1024 * 1024,
  pages: 24,
  perPage: 1200,
  total: 4e3,
  side: 12e3,
  label: 1024
}, Dn = 24, We = (e, t, n) => Math.min(n, Math.max(t, e)), $n = (e, t = !0) => Math.round(e / (t ? 10 : 1)) * (t ? 10 : 1), Mn = /^#[a-f\d]{6}$/i, yn = (e) => typeof e == "string" && /^[a-zA-Z0-9._:-]{1,80}$/.test(e);
function hs(e) {
  return String(e).replace(/\r\n?/g, `
`).replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").toWellFormed();
}
const on = (e) => e.shapes.concat(e.connectors), sl = (e) => e.shapes.length + e.connectors.length;
function is(e) {
  if (!e.length || e.length > je.pages || e.some((t) => sl(t) > je.perPage) || e.reduce((t, n) => t + sl(n), 0) > je.total || // Leave room for escaped text and markup when reopening our own XML.
  e.reduce(
    (t, n) => on(n).reduce(
      (o, s) => o + 6 * (s.label.length + (s.detail?.length || 0)) + ad(s.icon).length,
      t
    ),
    0
  ) > 9e6)
    throw Error(d("Dit diagram heeft te veel pagina’s, vormen of verbindingen."));
}
function qn(e = "p1", t = d("Pagina {number}", { number: 1 })) {
  return { id: e, name: t, width: 1200, height: 800, shapes: [], connectors: [] };
}
function id(e) {
  return e === "symbol" ? { fill: "none", stroke: "none", color: "#173653", fontSize: 16, bold: !0, icon: "server" } : e === "system" ? {
    fill: "#ffffff",
    stroke: "#ccd8e7",
    color: "#172c48",
    fontSize: 18,
    bold: !0,
    strokeWidth: 1,
    icon: "server"
  } : e === "heading" ? { fill: "none", stroke: "none", color: "#152b46", fontSize: 31, bold: !0 } : e === "zone" ? {
    fill: "#f5f9ff",
    stroke: "#9cbce6",
    color: "#24558e",
    fontSize: 19,
    bold: !0,
    strokeWidth: 1,
    dashed: !0
  } : e === "text" ? { fill: "none", stroke: "none", color: "#1e354f" } : e === "lane" ? { ...qo(5), fill: "#f6f8fb", stroke: "#c2d0e0", bold: !0 } : qo(e === "note" || e === "decision" ? 2 : e === "terminator" ? 1 : e === "database" || e === "server" ? 4 : 0);
}
function ps(e, t, n = {}) {
  const o = Kt.get(t);
  return {
    id: e,
    type: t,
    label: o.name,
    icon: "",
    detail: "",
    x: 40,
    y: 40,
    w: o.w || 150,
    h: o.h || 70,
    strokeWidth: 2,
    fontSize: 15,
    bold: !1,
    dashed: !1,
    ...id(t),
    ...n
  };
}
function fa(e, t, n, o = {}) {
  return {
    id: e,
    from: t,
    to: n,
    label: "",
    stroke: "#617997",
    strokeWidth: 2,
    dashed: !1,
    route: "orthogonal",
    arrows: "end",
    ...si,
    ...o
  };
}
function xo(e, t) {
  const n = new Set(e.map(({ id: s }) => s));
  let o = n.size + 1;
  for (; n.has(t + o); ) o++;
  return t + o;
}
function Yo(e, t) {
  const n = We(Math.round(e.w), Dn, t.width), o = We(Math.round(e.h), Dn, t.height);
  return {
    ...e,
    w: n,
    h: o,
    x: We(Math.round(e.x), 0, t.width - n),
    y: We(Math.round(e.y), 0, t.height - o)
  };
}
function o3(e, t, n = {}, o) {
  const s = ps(xo(on(e), "s"), t, n);
  if (n.x != null || n.y != null) return Yo(s, e);
  const a = $n((o?.x || e.width / 2) - s.w / 2), i = $n((o?.y || e.height / 2) - s.h / 2), r = e.shapes.filter((u) => u.type !== "lane" && u.type !== "zone");
  let c;
  for (let u = 0; u < 80; u++) {
    const h = Math.round(Math.sqrt(u)), p = u - h * h, v = p < 0 ? -p : p - h, m = p < 0 ? h + p : -p;
    if (c = Yo({ ...s, x: a + v * (s.w + 30), y: i + m * (s.h + 30) }, e), !r.some((g) => Zs(c, g))) return c;
  }
  const f = sl(e) % 12 * 20;
  return Yo({ ...s, x: a + f, y: i + f }, e);
}
function Zs(e, t) {
  return e.x < t.x + t.w && e.x + e.w > t.x && e.y < t.y + t.h && e.y + e.h > t.y;
}
function s3(e, t) {
  const n = new Set(t);
  return {
    ...e,
    shapes: e.shapes.filter((o) => !n.has(o.id)),
    connectors: e.connectors.filter(
      (o) => !n.has(o.id) && !n.has(o.from) && !n.has(o.to)
    )
  };
}
function al(e, t, n) {
  const o = new Set(t), s = (a) => {
    if (!o.has(a.id)) return a;
    const i = typeof n == "function" ? n(a) : n, r = { ...a, ...i };
    return a.type ? Yo(r, e) : r;
  };
  return { ...e, shapes: e.shapes.map(s), connectors: e.connectors.map(s) };
}
function R1(e, t) {
  const n = new Set(t), o = e.shapes.filter((a) => n.has(a.id)), s = e.connectors.filter((a) => n.has(a.from) && n.has(a.to));
  return { shapes: o, connectors: s };
}
function a3(e, { shapes: t, connectors: n }, o = 30) {
  const s = { ...e, shapes: [...e.shapes], connectors: [...e.connectors] }, a = /* @__PURE__ */ new Map();
  for (const i of t) {
    const r = xo(on(s), "s");
    a.set(i.id, r), s.shapes.push(Yo({ ...i, id: r, x: i.x + o, y: i.y + o }, e));
  }
  for (const i of n) {
    const r = a.get(i.from), c = a.get(i.to);
    r && c && s.connectors.push({
      ...Vi(i, e, o, o),
      id: xo(on(s), "c"),
      from: r,
      to: c
    });
  }
  return { page: s, selection: [...a.values()] };
}
const So = { fill: "#f2f7ff", stroke: "#9ebce9", color: "#24558e" }, Fi = { fill: "#f8fafc", stroke: "#b9c9dc", color: "#405875" }, ha = { fill: "#f0faf7", stroke: "#8dcabf", color: "#14665d" }, i3 = { fill: "#f7f5ff", stroke: "#b8a8ed", color: "#5d4297" }, rd = { fill: "#e5f8ee", stroke: "#7fc3a5", color: "#146241" }, r3 = { fill: "#fff1ef", stroke: "#e9a29e", color: "#8a3633" }, sc = { stroke: "#7990aa", dashed: !0 };
function l3({ title: e, zone: t, system: n, link: o }) {
  e(d("Architectuur van de webwinkel")), t("edge", d("Toegang"), "internet", 24, 108, 264, 584, Fi), t("apps", d("Kubernetes-cluster"), "kubernetes", 316, 108, 568, 584, So), t("managed", d("Beheerde diensten"), "cloud", 912, 108, 264, 584, ha), n("web", "app", d("Webwinkel"), d("Browser"), 49, 190), n("front", "cloudflare", "Cloudflare", d("Firewall en TLS"), 49, 372), n("mobile", "phone", d("Mobiele app"), "iOS / Android", 49, 554), n("auth", "identity", d("Identiteit"), "OpenID Connect", 341, 190), n("gateway", "gateway", d("API-gateway"), d("Verkeer regelen"), 341, 372), n("metrics", "metrics", d("Monitoring"), d("Logs en metingen"), 341, 554), n("catalog", "nodejs", d("Catalogus-API"), "Node.js", 645, 190), n("orders", "order", d("Bestel-API"), d("Winkelwagen"), 645, 372), n("queue", "queue", d("Wachtrij"), d("Bestelberichten"), 645, 554), n("cache", "redis", "Redis", d("Productcache"), 937, 190), n("db", "postgresql", "PostgreSQL", d("Bestellingen"), 937, 372), n("mail", "email", d("E-maildienst"), d("Ontvangstbewijzen"), 937, 554), o("web", "front", "HTTPS"), o("mobile", "front", "HTTPS"), o("front", "gateway", "TLS"), o("gateway", "auth", "OIDC", "both"), o("gateway", "metrics", d("Loggen"), "end", sc), o("gateway", "orders", "POST"), o("orders", "catalog", "GET"), o("catalog", "cache", d("Lezen")), o("orders", "db", "SQL"), o("orders", "queue", d("Publiceren")), o("queue", "mail", d("Taak"));
}
function c3({ title: e, system: t, add: n, link: o }) {
  e(d("Aanvragen goedkeuren")), t("a", "inbox", d("Nieuw verzoek"), d("Webformulier"), 36, 190, 224, So), t("b", "review", d("Controleer gegevens"), d("Servicedesk"), 328, 190, 248), n("c", "decision", d("Compleet?"), 650, 157, 184, 154, { fontSize: 20, bold: !0 }), t("d", "worker", d("Verwerk verzoek"), d("Operaties"), 924, 190, 236, ha), t("e", "message", d("Vraag aanvulling"), d("Aanvrager"), 328, 492, 248, r3), t("f", "check", d("Afgerond"), d("Bevestiging verstuurd"), 924, 492, 236, rd), o("a", "b"), o("b", "c"), o("c", "d", d("Ja"), "end", { stroke: "#17856b" }), o("c", "e", d("Nee"), "end", { stroke: "#c44c5a" }), o("e", "b", d("Opnieuw indienen"), "end", sc), o("d", "f", d("Bevestigen"));
}
function u3({ title: e, zone: t, system: n, link: o }) {
  e(d("Bedrijfsnetwerk")), t("private", d("Privénetwerk"), "lock", 310, 112, 868, 572, So), t("servers", d("Datacenter"), "building", 623, 168, 534, 454, Fi), n("internet", "internet", d("Internet"), d("Openbaar netwerk"), 42, 182), n("branch", "building", d("Vestiging"), "VPN", 42, 378), n("work", "laptop", d("Thuiswerkplek"), d("Medewerkers"), 42, 564), n("wall", "firewall", d("Firewall"), "WAN", 338, 182), n("switch", "switch", d("Switch"), "LAN", 338, 378), n("remote", "lock", d("VPN-gateway"), "IPsec", 338, 564), n("a", "linux", d("Webserver"), "Linux", 648, 255), n("b", "server", d("Bestandsserver"), "SMB", 648, 462), n("c", "postgresql", "PostgreSQL", d("Database"), 922, 255), n("d", "backup", d("Back-up"), d("Nachtelijke kopie"), 922, 462), o("internet", "wall", "TLS", "both"), o("wall", "switch", "", "both"), o("branch", "switch", "VPN", "both"), o("work", "remote", "", "both"), o("remote", "switch", "", "both"), o("switch", "a", "", "both"), o("switch", "b", "", "both"), o("a", "c", "SQL", "both"), o("b", "d"), o("c", "d", "", "end", sc);
}
function d3({ title: e, zone: t, system: n, add: o, link: s }) {
  e(d("Van broncode naar productie")), t("build", d("Bouwen en testen"), "git", 24, 108, 1152, 230, Fi), t("deploy", d("Uitrollen"), "cloud", 24, 394, 1152, 284, So), n("code", "github", "GitHub", d("Wijzigingsvoorstel"), 54, 194), n("ci", "jenkins", "Jenkins", d("Unit-tests"), 346, 194), n("image", "docker", "Docker", d("Container bouwen"), 638, 194), n("repo", "container", d("Register"), d("Versie opslaan"), 908, 194), n("stage", "kubernetes", d("Testomgeving"), "Kubernetes", 908, 492), o("qa", "decision", d("Test geslaagd?"), 657, 465, 176, 142, { fontSize: 18, bold: !0 }), n("prod", "kubernetes", d("Productie"), d("Gefaseerde uitrol"), 346, 492, 214, ha), n("observe", "metrics", d("Monitoring"), d("Fouten en snelheid"), 54, 492), s("code", "ci"), s("ci", "image"), s("image", "repo"), s("repo", "stage"), s("stage", "qa"), s("qa", "prod", d("Ja"), "end", { stroke: "#17856b" }), s("qa", "image", d("Nee"), "end", { stroke: "#c44c5a", dashed: !0 }), s("prod", "observe");
}
function f3({ title: e, system: t, link: n }) {
  e(d("Productorganisatie")), t("a", "team", "Maya Chen", d("Directie"), 480, 106, 240, So), [
    ["Alex Kim", d("Product"), "Omar Ali", d("Ontwerp"), "Eva Vos", d("Onderzoek"), i3],
    ["Noah Santos", d("Techniek"), "Lin Yu", d("Platform"), "Iris Bakker", d("Data"), So],
    ["Sara Park", d("Operaties"), "Elio Diaz", d("Planning"), "Sam Lewis", d("Service"), ha]
  ].forEach(([s, a, i, r, c, f, u], h) => {
    const p = 216 + 384 * h, v = "manager" + h;
    t(v, "team", s, a, p - 108, 322, 216, u), t(v + "a", "person", i, r, p - 184, 538, 180), t(v + "b", "person", c, f, p + 4, 538, 180), n("a", v, "", "none"), n(v, v + "a", "", "none"), n(v, v + "b", "", "none");
  });
}
function h3({ title: e, zone: t, system: n, link: o }) {
  e(d("Incidenten oplossen")), t("requester", d("Aanvrager"), "person", 24, 106, 1152, 180, Fi), t("support", d("Servicedesk"), "team", 24, 302, 1152, 180, So), t("ops", d("Technisch team"), "worker", 24, 498, 1152, 180, ha), n("a", "inbox", d("Melden"), d("Nieuw incident"), 119, 174, 208), n("b", "review", d("Beoordelen"), d("Prioriteit kiezen"), 240, 370, 208), n("c", "search", d("Onderzoeken"), d("Oorzaak vinden"), 441, 566, 208), n("d", "worker", d("Oplossen"), d("Herstel testen"), 738, 566, 208), n("e", "email", d("Terugkoppelen"), d("Oplossing delen"), 738, 370, 208), n("f", "check", d("Bevestigen"), d("Incident sluiten"), 894, 174, 208, rd), o("a", "b"), o("b", "c"), o("c", "d"), o("d", "e"), o("e", "f");
}
const N1 = new Map(Object.entries({ architecture: l3, flowchart: c3, network: u3, delivery: d3, organization: f3, swimlane: h3 }));
function ac(e, t) {
  if (!N1.has(t) || e.shapes.length || e.connectors.length)
    throw Error(d("Kies een sjabloon voor een lege pagina."));
  const n = [], o = [];
  function s(f, u, h, p, v, m, g, w = {}) {
    n.push(ps(f, u, { x: p, y: v, w: m, h: g, label: h, ...w }));
  }
  function a(f) {
    s("title", "heading", f, 36, 21, 1060, 61);
  }
  function i(f, u, h, p, v, m, g = 214, w = {}) {
    s(f, "system", h, v, m, g, 88, { ...w, icon: u, detail: p });
  }
  function r(f, u, h, p, v, m, g, w) {
    s(f, "zone", u, p, v, m, g, { ...w, icon: h });
  }
  function c(f, u, h = "", p = "end", v = {}) {
    o.push(fa("link" + o.length, f, u, { label: h, arrows: p, ...v }));
  }
  return N1.get(t)({ title: a, system: i, zone: r, add: s, link: c }), { ...e, width: 1200, height: 740, shapes: n, connectors: o };
}
const p3 = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], ft = (e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
function B1(e, t) {
  return {
    x: t.includes("w") ? e.x : t.includes("e") ? e.x + e.w : ft(e).x,
    y: t.includes("n") ? e.y : t.includes("s") ? e.y + e.h : ft(e).y
  };
}
function Do(e) {
  if (!e.length) return null;
  const t = Math.min(...e.map((o) => o.x)), n = Math.min(...e.map((o) => o.y));
  return {
    x: t,
    y: n,
    w: Math.max(...e.map((o) => o.x + o.w)) - t,
    h: Math.max(...e.map((o) => o.y + o.h)) - n
  };
}
function v3(e, t, n, o, s) {
  let { x: a, y: i, w: r, h: c } = e;
  const f = $n(n.x, s), u = $n(n.y, s);
  if (t.includes("e") && (r = We(f - a, Dn, o.width - a)), t.includes("s") && (c = We(u - i, Dn, o.height - i)), t.includes("w")) {
    const h = a + r;
    a = We(f, 0, h - Dn), r = h - a;
  }
  if (t.includes("n")) {
    const h = i + c;
    i = We(u, 0, h - Dn), c = h - i;
  }
  return { x: a, y: i, w: r, h: c };
}
function V1(e, t, n, o, s) {
  let a = 4, i = null;
  for (const r of n)
    for (const c of [0, 0.5, 1]) {
      const f = r[o] + c * r[s], u = f - (e + c * t);
      Math.abs(u) < Math.abs(a) && (a = u, i = f);
    }
  return { value: i == null ? e : Math.round(e + a), guide: i };
}
function ld(e, t, n, o) {
  const s = Do(e.shapes.filter((m) => t.has(m.id))), a = e.shapes.filter((m) => !t.has(m.id)), i = $n(s.x + n.x, o), r = $n(s.y + n.y, o), c = V1(i, s.w, o ? a : [], "x", "w"), f = V1(r, s.h, o ? a : [], "y", "h"), u = We(c.value, 0, e.width - s.w) - s.x, h = We(f.value, 0, e.height - s.h) - s.y, p = e.shapes.map((m) => t.has(m.id) ? { ...m, x: m.x + u, y: m.y + h } : m), v = e.connectors.map(
    (m) => t.has(m.from) && t.has(m.to) ? Vi(m, e, u, h) : m
  );
  return { page: { ...e, shapes: p, connectors: v }, guides: { x: c.guide, y: f.guide } };
}
function F1(e, t, n, o) {
  const s = e.toSorted((c, f) => c[n] - f[n]), a = (t[o] - e.reduce((c, f) => c + f[o], 0)) / (s.length - 1);
  let i = t[n];
  const r = /* @__PURE__ */ new Map();
  for (const c of s)
    r.set(c.id, Math.round(i)), i += c[o] + a;
  return (c) => ({
    ...c,
    [n]: We(r.get(c.id), t[n], t[n] + t[o] - c[o])
  });
}
function m3(e, t, n) {
  const o = new Set(t), s = e.shapes.filter(({ id: h }) => o.has(h)), a = Do(s);
  if (!a) return e;
  if (["back", "front"].includes(n)) {
    const h = e.shapes.filter(({ id: p }) => !o.has(p));
    return { ...e, shapes: n === "back" ? [...s, ...h] : [...h, ...s] };
  }
  const { x: i, y: r, w: c, h: f } = a, u = {
    left: (h) => ({ ...h, x: i }),
    center: (h) => ({ ...h, x: i + Math.round((c - h.w) / 2) }),
    right: (h) => ({ ...h, x: i + c - h.w }),
    top: (h) => ({ ...h, y: r }),
    middle: (h) => ({ ...h, y: r + Math.round((f - h.h) / 2) }),
    bottom: (h) => ({ ...h, y: r + f - h.h })
  };
  return s.length >= 3 && (u.horizontal = F1(s, a, "x", "w"), u.vertical = F1(s, a, "y", "h")), Object.hasOwn(u, n) ? { ...e, shapes: e.shapes.map((h) => o.has(h.id) ? u[n](h) : h) } : e;
}
const ln = (e) => e.type === "zone" || e.type === "lane", li = (e) => e.w * e.h, qi = (e, t) => e.id !== t.id && t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h && (!ln(t) || li(e) > li(t));
function q1(e, t) {
  return e.shapes.filter((n) => qi(t, n)).map((n) => n.id);
}
function cd(e, t) {
  const n = new Set(t), o = e.shapes.filter((s) => n.has(s.id) && ln(s));
  if (o.length)
    for (const s of e.shapes)
      o.some((a) => qi(a, s)) && n.add(s.id);
  return n;
}
function ud(e) {
  const t = e.filter(ln).sort((s, a) => li(s) - li(a)), n = new Map(t.map((s) => [s.id, []])), o = [];
  for (const s of e) {
    const a = t.find((i) => qi(i, s));
    a ? n.get(a.id).push(s) : o.push(s);
  }
  return { children: n, roots: o };
}
const Hi = '"Source Sans 3", "Segoe UI", Arial, sans-serif';
let _r;
function g3(e, t) {
  return typeof document > "u" ? (n) => [...n].length * e * 0.55 : (_r ||= document.createElement("canvas").getContext("2d"), _r.font = (t ? "bold " : "") + e + "px " + Hi, (n) => _r.measureText(n).width);
}
function y3(e, t, n, o) {
  const s = [];
  for (const a of e.split(`
`)) {
    let i = "";
    for (const r of a.split(/\s+/)) {
      let c = i ? i + " " + r : r;
      if (i && n(c) > t && (s.push(i), c = r), s.length > o) return s;
      if (n(c) <= t) {
        i = c;
        continue;
      }
      i = "";
      for (const f of r) {
        if (i && n(i + f) > t && (s.push(i), i = ""), s.length > o) return s;
        i += f;
      }
    }
    if (s.push(i), s.length > o) break;
  }
  return s;
}
function ci(e, t, n, o) {
  const s = g3(n, o), a = n * 1.18, i = Math.max(1, Math.floor(t.h / a)), r = y3(e, t.w, s, i);
  if (r.length > i) {
    r.length = i;
    const c = [...r.at(-1)];
    for (; c.length && s(c.join("") + "…") > t.w; ) c.pop();
    r[i - 1] = c.join("") + "…";
  }
  return {
    lines: r,
    step: a,
    x: t.x,
    y: t.y - (r.length - 1) * a / 2,
    width: Math.max(...r.map(s)),
    height: r.length * a
  };
}
function b3(e) {
  return e.slice(1).map((t, n) => {
    const o = e[n], s = t.x - o.x, a = t.y - o.y;
    return { x: o.x + s / 2, y: o.y + a / 2, dx: s, dy: a, length: Math.hypot(s, a) };
  }).sort((t, n) => n.length - t.length);
}
function* w3(e, t, n) {
  const o = b3(e).slice(0, 4);
  for (const { x: s, y: a, dx: i, dy: r } of o)
    yield { x: s, y: a }, yield { x: s + i / 4, y: a + r / 4 }, yield { x: s - i / 4, y: a - r / 4 };
  for (const { x: s, y: a, dx: i, dy: r } of o) {
    const c = Math.abs(i) >= Math.abs(r);
    for (const f of [-1, 1])
      c ? yield { x: s, y: a + f * (n / 2 + 5) } : yield { x: s + f * (t / 2 + 5), y: a };
  }
}
function k3(e, t, n) {
  const o = (r) => ci(e, { ...n, w: r, h: 55 }, 15, !1), s = o(200);
  if (t.some((r) => r.y !== n.y)) return s;
  const a = Math.abs(t.at(-1).x - t[0].x) - 30;
  if (a < 30 || a >= s.width) return s;
  const i = o(a);
  return i.lines.at(-1).endsWith("…") ? s : i;
}
function x3(e, t, n, o) {
  if (!e) return { label: n };
  const s = k3(e, t, n), a = s.width + 16, i = s.height + 10, r = ({ x: u, y: h }) => ({ x: u - a / 2, y: h - i / 2, w: a, h: i }), c = (u) => {
    const h = r(u);
    return h.x >= 0 && h.y >= 0 && h.x + a <= o.width && h.y + i <= o.height && !o.occupied.some((p) => Zs(h, p));
  };
  let f = n;
  if (!c(n)) {
    for (const u of w3(t, a, i))
      if (c(u)) {
        f = u;
        break;
      }
  }
  return o.occupied.push(r(f)), { label: f, caption: { ...s, x: f.x, y: s.y + f.y - n.y } };
}
const eo = 20, ja = 7, H1 = 30, U1 = (e, t) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
function ic(e, t, n) {
  return Math.min(e.x, t.x) < n.x + n.w + ja && Math.max(e.x, t.x) > n.x - ja && Math.min(e.y, t.y) < n.y + n.h + ja && Math.max(e.y, t.y) > n.y - ja;
}
function $3(e, t) {
  for (let n = 1; n < e.length; n++)
    if (ic(e[n - 1], e[n], t)) return !0;
  return !1;
}
function W1(e, t, n) {
  const o = ft(e);
  return [
    { x: o.x, y: e.y - eo, axis: "y" },
    { x: e.x + e.w + eo, y: o.y, axis: "x" },
    { x: o.x, y: e.y + e.h + eo, axis: "y" },
    { x: e.x - eo, y: o.y, axis: "x" }
  ].filter(
    (a) => a.x >= 4 && a.y >= 4 && a.x <= n.width - 4 && a.y <= n.height - 4 && !t.some((i) => i !== e && ic(o, a, i))
  );
}
function K1(e, t, n, o, s, a) {
  const i = /* @__PURE__ */ new Set([4, a - 4, t[o], n[o]]);
  for (const r of e)
    i.add(Math.max(4, Math.floor(r[o]) - eo)), i.add(Math.min(a - 4, Math.ceil(r[o] + r[s]) + eo));
  return [...i].sort((r, c) => r - c);
}
function M3(e, t) {
  let n = 0, o = e.length;
  for (; n < o; ) {
    const s = n + o >> 1;
    e[s].score <= t.score ? o = s : n = s + 1;
  }
  e.splice(n, 0, t);
}
function _3(e, t) {
  const n = [t];
  for (; e; ) {
    const { x: o, y: s } = e, a = n.at(-1), i = n.at(-2);
    i && (o === a.x && o === i.x || s === a.y && s === i.y) && n.pop(), n.push({ x: o, y: s }), e = e.previous;
  }
  return n.reverse();
}
function C3(e, t, n, o, s, a) {
  const i = K1(s, e, t, "x", "w", a.width), r = K1(s, e, t, "y", "h", a.height), c = /* @__PURE__ */ new Map(), f = [];
  function u(v, m, g, w) {
    const k = i[v], x = r[m];
    if (k == null || x == null) return;
    const _ = { x: k, y: x, i: v, j: m, axis: g, previous: w }, z = w.cost + U1(w, _) + (w.axis !== g ? H1 : 0), S = (m * i.length + v) * 2 + +(g === "y");
    c.get(S) <= z || w.previous && s.some((E) => ic(w, _, E)) || (c.set(S, z), M3(f, { ..._, cost: z, id: S, score: z + U1(_, t) }));
  }
  for (const v of n)
    u(i.indexOf(v.x), r.indexOf(v.y), v.axis, { ...e, axis: v.axis, cost: 0 });
  let h, p = 1 / 0;
  for (let v = 0; f.length && v < 400 && a.remaining > 0; v++) {
    a.remaining--;
    const m = f.pop();
    if (m.score >= p) break;
    if (c.get(m.id) < m.cost) continue;
    const g = o.find((w) => w.x === m.x && w.y === m.y);
    if (g) {
      const w = m.score + (g.axis !== m.axis ? H1 : 0);
      w < p && (h = m, p = w);
    }
    u(m.i + 1, m.j, "x", m), u(m.i - 1, m.j, "x", m), u(m.i, m.j + 1, "y", m), u(m.i, m.j - 1, "y", m);
  }
  return h && _3(h, t);
}
function z3(e, t, n, o, s) {
  const a = ft(e), i = ft(t);
  if (a.x !== i.x && a.y !== i.y) return;
  const r = a.y === i.y ? "y" : "x", c = Do([e, t, ...n]), f = r === "y" ? "h" : "w", u = r === "y" ? o.height : o.width, h = Math.floor(c[r]) - eo, p = Math.ceil(c[r] + c[f]) + eo, v = a[r] - h > p - a[r] ? [p, h] : [h, p];
  for (const m of v) {
    if (m < 4 || m > u - 4) continue;
    const g = [a, { ...a, [r]: m }, { ...i, [r]: m }, i];
    if (s(g)) return g;
  }
}
function G1(e, t, n, o, s) {
  if (!o.remaining) return;
  const a = (x, _) => _ !== e && _ !== t && $3(x, _), i = s.filter((x) => a(n, x));
  if (!i.length) return n;
  const r = (x) => !s.some((_) => a(x, _)), c = z3(e, t, i, o, r);
  if (c) return c;
  const f = W1(e, s, o), u = W1(t, s, o);
  if (!f.length || !u.length) return;
  const { x: h, y: p, w: v, h: m } = Do([e, t]), g = { x: h - 140, y: p - 140, w: v + 280, h: m + 280 }, w = /* @__PURE__ */ new Set([e, t, ...i.slice(0, 18)]);
  for (const x of s) {
    if (w.size >= 20) break;
    Zs(x, g) && w.add(x);
  }
  const k = C3(ft(e), ft(t), f, u, [...w], o);
  if (k && r(k)) return k;
}
function S3(e, t, n, o) {
  const s = G1(e, t, n, o, o.occupied);
  return s || o.occupied.length === o.shapes.length ? s : G1(e, t, n, o, o.shapes);
}
function Ct(e, t) {
  const { x: n, y: o } = ft(e), s = t.x - n, a = t.y - o, i = Math.abs(s) * 2 / e.w, r = Math.abs(a) * 2 / e.h;
  let c = Math.max(i, r);
  return e.type === "decision" && (c = i + r), e.type === "ellipse" && (c = Math.hypot(i, r)), e.type === "data" && (c = Math.max(r, i / 0.86)), e.type === "document" && a > 0 && (c = Math.max(i, r / 0.72)), { x: n + s / (c || 1), y: o + a / (c || 1) };
}
function E3(e, t, n) {
  const o = ft(e), s = ft(t), a = Math.abs(s.x - o.x) - (e.w + t.w) / 2, i = Math.abs(s.y - o.y) - (e.h + t.h) / 2;
  if (a > 35 && i > 35 && e.type === "decision") {
    const u = { x: o.x, y: s.y };
    return [Ct(e, u), u, Ct(t, u)];
  }
  if (a < 10 && i < 10) {
    const u = Math.max(e.x + e.w, t.x + t.w) + 22, h = u <= n - 4 ? u : Math.max(4, Math.min(e.x, t.x) - 22), p = { x: h, y: o.y }, v = { x: h, y: s.y };
    return [Ct(e, p), p, v, Ct(t, v)];
  }
  if (i >= 10 && (a < 10 || i > 50)) {
    const u = (s.y > o.y ? e.y + e.h + t.y : t.y + t.h + e.y) / 2, h = { x: o.x, y: u }, p = { x: s.x, y: u };
    return [Ct(e, h), h, p, Ct(t, p)];
  }
  const r = (s.x > o.x ? e.x + e.w + t.x : t.x + t.w + e.x) / 2, c = { x: r, y: o.y }, f = { x: r, y: s.y };
  return [Ct(e, c), c, f, Ct(t, f)];
}
function O3(e, t, n, o) {
  if (o) return [Ct(e, n), n, Ct(t, n)];
  const s = ft(e), a = ft(t), i = (g, w, k) => g >= Math.min(w, k) && g <= Math.max(w, k), r = (g) => Math.abs(n.y - ft(g).y) >= g.h / 2, c = i(n.x, s.x, a.x) && r(e) && r(t), f = !c && i(n.y, s.y, a.y), u = c || !f && r(e), h = c || !f && !u, p = (g, w) => w ? { x: g.x, y: n.y } : { x: n.x, y: g.y }, v = p(s, u), m = p(a, h);
  return [Ct(e, v), v, n, m, Ct(t, m)];
}
function j3(e) {
  const t = e.slice(1).map((o, s) => Math.hypot(o.x - e[s].x, o.y - e[s].y));
  let n = t.reduce((o, s) => o + s, 0) / 2;
  for (const [o, s] of t.entries()) {
    if (n <= s && s > 0) {
      const a = n / s;
      return {
        x: e[o].x + a * (e[o + 1].x - e[o].x),
        y: e[o].y + a * (e[o + 1].y - e[o].y)
      };
    }
    n -= s;
  }
  return e[0];
}
function X1(e, t, n) {
  if (!t) return "";
  const o = Math.atan2(e.y - t.y, e.x - t.x), s = n + 7, a = Math.cos(o) * s, i = Math.sin(o) * s;
  return `M${e.x} ${e.y}l${-a - i * 0.45} ${-i + a * 0.45}l${i * 0.9} ${-a * 0.9}Z`;
}
function A3(e) {
  const t = (o) => o.x + " " + o.y;
  let n = "M" + t(e[0]);
  for (let o = 1; o < e.length; o++) {
    const s = e[o], a = e[o - 1], i = e[o + 1];
    if (!i || a.x === i.x || a.y === i.y) {
      n += "L" + t(s);
      continue;
    }
    const r = (u) => Math.hypot(s.x - u.x, s.y - u.y), c = Math.min(13, r(a) / 2, r(i) / 2), f = (u) => t({
      x: s.x + (u.x - s.x) * c / r(u),
      y: s.y + (u.y - s.y) * c / r(u)
    });
    n += "L" + f(a) + "Q" + t(s) + " " + f(i);
  }
  return n;
}
function dd(e, t = 12e3, n = 12e3) {
  const o = [...e.values()].filter((s) => !ln(s));
  return { shapes: o, occupied: [...o], width: t, height: n, remaining: 12e3 };
}
function L3(e, t, n) {
  const o = E3(e, t, n.width), s = S3(e, t, o, n);
  return !s || s === o ? o : (s[0] = Ct(e, s[1]), s[s.length - 1] = Ct(t, s.at(-2)), s);
}
function T3(e, t, n = dd(t)) {
  const o = t.get(e.from), s = t.get(e.to), a = e.bendX != null ? { x: e.bendX, y: e.bendY } : null, i = e.route === "straight", r = a ? O3(o, s, a, i) : i ? [Ct(o, ft(s)), Ct(s, ft(o))] : L3(o, s, n), c = r.filter((u, h) => h === 0 || u.x !== r[h - 1].x || u.y !== r[h - 1].y), f = j3(c);
  return {
    path: A3(c),
    points: c,
    arrows: (e.arrows === "both" ? X1(c[0], c[1], e.strokeWidth) : "") + (e.arrows !== "none" ? X1(c.at(-1), c.at(-2), e.strokeWidth) : ""),
    ...x3(e.label, c, f, n),
    bend: a || f
  };
}
const Cr = /* @__PURE__ */ new WeakMap();
function Ys(e) {
  if (Cr.has(e)) return Cr.get(e);
  const t = new Map(e.shapes.map((s) => [s.id, s])), n = dd(t, e.width, e.height), o = new Map(e.connectors.map((s) => [s.id, T3(s, t, n)]));
  return Cr.set(e, o), o;
}
const P3 = ["width", "height"], I3 = ["fill"], D3 = ["d", "transform", "fill", "stroke"], Ui = {
  __name: "SystemGlyph",
  props: {
    name: { type: String, required: !0 },
    size: { type: Number, default: 40 },
    plain: Boolean
  },
  setup(e) {
    const t = e, n = F(() => od(t.name, t.plain));
    return (o, s) => n.value ? (y(), $("svg", {
      key: 0,
      width: e.size,
      height: e.size,
      viewBox: "0 0 48 48",
      "aria-hidden": "true"
    }, [
      e.plain ? A("", !0) : (y(), $("rect", {
        key: 0,
        width: "48",
        height: "48",
        rx: "12",
        fill: n.value.background
      }, null, 8, I3)),
      b("path", {
        d: n.value.path,
        transform: n.value.transform,
        fill: n.value.fill,
        stroke: n.value.stroke,
        "stroke-width": "1.8",
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }, null, 8, D3)
    ], 8, P3)) : A("", !0);
  }
}, R3 = ["font-family", "fill", "text-anchor"], N3 = ["font-size", "font-weight"], B3 = ["x", "y"], V3 = ["font-size", "x", "y"], F3 = {
  __name: "NodeCaption",
  props: { item: { type: Object, required: !0 } },
  setup(e) {
    const t = e;
    function n(s, a, i) {
      const { w: r, h: c, fontSize: f, type: u, icon: h } = s;
      return vt.has(h) ? u === "symbol" ? Math.max(1, Math.min(80, r - 8, c - f - 10)) : Math.max(1, Math.min(u === "zone" ? 30 : 46, r - 2 * a, c * (i ? 0.42 : 0.64))) : 0;
    }
    const o = F(() => {
      const { w: s, h: a, type: i, icon: r, label: c, detail: f, fontSize: u, bold: h } = t.item, p = i === "heading", v = i === "zone", m = vt.has(r), g = p ? 0 : v ? 17 : Math.min(15, Math.round(s * 0.07)), w = i === "symbol", k = m && (s < 126 || w), x = n(t.item, g, k), z = g + (m && !k ? x + (v ? 9 : 13) : 0), S = Math.max(12, s - g - z), E = Math.max(10, Math.round(u * 0.83)), O = !!(f && !v && !k && a >= u * 1.95), R = v ? Math.min(32, a / 2) : a / 2, P = k ? R + x / 2 + 4 : R, N = u * 1.18, V = v ? N : a - (k ? x + 6 : 0) - (O ? E + 8 : 0) - 6, L = ci(c, { x: z, y: P, w: S, h: Math.max(N, V) }, u, h), W = O ? (E + 6) / 2 : 0, B = O ? ci(f, { x: z, y: P + L.height / 2 + 3, w: S, h: E * 1.2 }, E, !1) : null;
      return {
        x: k ? s / 2 : z,
        y: L.y - W,
        title: L,
        extra: B,
        detailSize: E,
        glyphX: k ? (s - x) / 2 : g,
        glyphY: k ? Math.max(1, (a - x - u - 5) / 2) : R - x / 2,
        size: x,
        stacked: k,
        plain: v || p || w
      };
    });
    return (s, a) => (y(), $("g", {
      "font-family": l(Hi),
      fill: e.item.color,
      "text-anchor": o.value.stacked ? "middle" : "start",
      "dominant-baseline": "central"
    }, [
      o.value.size ? (y(), se(Ui, {
        key: 0,
        name: e.item.icon,
        size: o.value.size,
        x: o.value.glyphX,
        y: o.value.glyphY,
        plain: o.value.plain
      }, null, 8, ["name", "size", "x", "y", "plain"])) : A("", !0),
      b("text", {
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 470
      }, [
        (y(!0), $(Z, null, ge(o.value.title.lines, (i, r) => (y(), $("tspan", {
          key: r,
          x: o.value.x,
          y: o.value.y + r * o.value.title.step
        }, M(i), 9, B3))), 128))
      ], 8, N3),
      o.value.extra ? (y(), $("text", {
        key: 1,
        "font-size": o.value.detailSize,
        x: o.value.x,
        y: o.value.extra.y,
        "fill-opacity": ".72",
        "font-weight": "440"
      }, M(o.value.extra.lines[0]), 9, V3)) : A("", !0)
    ], 8, R3));
  }
};
function rc(e, t, n) {
  const o = t / 2, s = n / 2, a = Math.min(t * 0.14, n * 0.33), i = Math.min(n * 0.14, t * 0.24), r = `M0 0 H${t} V${n} H0Z`;
  switch (e) {
    case "process":
    case "system":
    case "zone":
    case "heading": {
      const c = Math.min(e === "zone" ? 19 : 13, t / 4, n / 4);
      return [
        `M${c} 0H${t - c}Q${t} 0 ${t} ${c}V${n - c}Q${t} ${n} ${t - c} ${n}H${c}Q0 ${n} 0 ${n - c}V${c}Q0 0 ${c} 0Z`
      ];
    }
    case "terminator": {
      const c = Math.min(o, s);
      return [
        `M${c} 0H${t - c}A${c} ${c} 0 0 1 ${t} ${c}V${n - c}A${c} ${c} 0 0 1 ${t - c} ${n}H${c}A${c} ${c} 0 0 1 0 ${n - c}V${c}A${c} ${c} 0 0 1 ${c} 0Z`
      ];
    }
    case "ellipse":
      return [`M0 ${s}a${o} ${s} 0 1 0 ${t} 0a${o} ${s} 0 1 0 -${t} 0Z`];
    case "decision":
      return [`M${o} 0L${t} ${s} ${o} ${n} 0 ${s}Z`];
    case "document":
      return [`M0 0H${t}V${n - i}C${t * 0.65} ${n - 3 * i} ${t * 0.35} ${n + i} 0 ${n - i}Z`];
    case "data":
      return [`M${a} 0H${t}L${t - a} ${n}H0Z`];
    case "database":
      return [
        `M0 ${i}A${o} ${i} 0 0 1 ${t} ${i}V${n - i}A${o} ${i} 0 0 1 0 ${n - i}Z`,
        `M0 ${i}A${o} ${i} 0 0 0 ${t} ${i}`
      ];
    case "preparation":
      return [`M${a} 0H${t - a}L${t} ${s} ${t - a} ${n}H${a}L0 ${s}Z`];
    case "subprocess":
      return [r, `M${a * 0.66} 0V${n}M${t - a * 0.66} 0V${n}`];
    case "delay": {
      const c = Math.min(t * 0.5, s);
      return [`M0 0H${t - c}A${c} ${s} 0 0 1 ${t - c} ${n}H0Z`];
    }
    case "cloud":
      return [q3(t, n)];
    case "server":
      return [
        r,
        `M0 ${n * 0.24}H${t}M0 ${n * 0.76}H${t} M${a * 0.5} ${n * 0.12}h${a * 0.4}m${a * 0.3} 0h${a * 0.4} M${a * 0.5} ${n * 0.88}h${a * 0.4}m${a * 0.3} 0h${a * 0.4}`
      ];
    case "screen":
      return [
        `M0 0H${t}V${n * 0.78}H0Z M${t * 0.44} ${n * 0.78}V${n}H${t * 0.56}V${n * 0.78}Z`,
        `M${t * 0.22} ${n}H${t * 0.78}`
      ];
    case "actor": {
      const c = Math.min(t * 0.15, n * 0.13);
      return [
        `M${o - c} ${c}a${c} ${c} 0 1 0 ${c * 2} 0a${c} ${c} 0 1 0 ${-c * 2} 0Z`,
        `M${o} ${c * 2}V${s}L${t * 0.26} ${n * 0.72}M${o} ${s}L${t * 0.74} ${n * 0.72}M${t * 0.18} ${n * 0.34}H${t * 0.82}`
      ];
    }
    case "note":
      return [`M0 0H${t - a}L${t} ${a}V${n}H0Z`, `M${t - a} 0V${a}H${t}`];
    case "lane":
      return [r, `M0 ${Math.min(32, n / 2)}H${t}`];
    default:
      return [r];
  }
}
function q3(e, t) {
  const n = (o, s) => e * o + " " + t * s;
  return `M${n(0.24, 0.92)} C${n(-0.06, 0.96)} ${n(-0.07, 0.42)} ${n(0.14, 0.36)}
    C${n(0.11, 0.12)} ${n(0.34, 0.02)} ${n(0.43, 0.14)}
    C${n(0.56, -0.1)} ${n(0.8, 0.02)} ${n(0.8, 0.29)}
    C${n(1.09, 0.29)} ${n(1.04, 0.89)} ${n(0.82, 0.86)}
    C${n(0.76, 1.05)} ${n(0.58, 1.01)} ${n(0.51, 0.91)}
    C${n(0.46, 1.01)} ${n(0.32, 1.04)} ${n(0.24, 0.92)}Z`;
}
function fd({ type: e, w: t, h: n }) {
  const o = {
    decision: [0.62, 0.52, 0.5],
    document: [0.9, 0.74, 0.43],
    data: [0.76, 0.88, 0.5],
    preparation: [0.74, 0.88, 0.5],
    database: [0.88, 0.52, 0.57],
    cloud: [0.74, 0.53, 0.55],
    screen: [0.88, 0.72, 0.39],
    actor: [0.99, 0.24, 0.87],
    server: [0.88, 0.48, 0.5],
    subprocess: [0.74, 0.88, 0.5],
    ellipse: [0.8, 0.65, 0.5],
    note: [0.86, 0.7, 0.54]
  };
  if (e === "lane") {
    const r = Math.min(n / 2, 32);
    return { x: t / 2, y: r / 2, w: t - 12, h: r };
  }
  const [s, a, i] = o[e] || [0.9, 0.86, 0.5];
  return { x: t / 2, y: n * i, w: t * s, h: n * a };
}
const H3 = ["transform", "data-item"], U3 = ["d"], W3 = ["width", "height"], K3 = ["d", "stroke", "fill", "pointer-events", "stroke-width", "stroke-dasharray"], G3 = ["d", "stroke", "stroke-width"], X3 = ["fill", "font-size", "font-weight", "font-family"], Z3 = ["x", "y"], Z1 = {
  __name: "ShapeNode",
  props: { item: { type: Object, required: !0 }, interactive: Boolean },
  setup(e) {
    const t = e, n = F(() => rc(t.item.type, t.item.w, t.item.h)), o = F(
      () => ["system", "zone", "heading"].includes(t.item.type) || t.item.icon || t.item.detail
    ), s = F(() => ci(t.item.label, fd(t.item), t.item.fontSize, t.item.bold));
    return (a, i) => (y(), $("g", {
      transform: "translate(" + e.item.x + " " + e.item.y + ")",
      "data-item": e.interactive ? e.item.id : null
    }, [
      b("title", null, M(e.item.detail ? e.item.label + " · " + e.item.detail : e.item.label), 1),
      e.item.type === "system" && e.item.fill !== "none" ? (y(), $("path", {
        key: 0,
        d: n.value[0],
        transform: "translate(0 3)",
        fill: "#233f69",
        "fill-opacity": ".07"
      }, null, 8, U3)) : A("", !0),
      e.interactive ? (y(), $("rect", {
        key: 1,
        width: e.item.w,
        height: l(ln)(e.item) ? Math.min(48, e.item.h) : e.item.h,
        fill: "transparent"
      }, null, 8, W3)) : A("", !0),
      b("path", {
        d: n.value[0],
        stroke: e.item.stroke,
        fill: e.item.fill,
        "pointer-events": l(ln)(e.item) ? "stroke" : null,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, K3),
      n.value[1] ? (y(), $("path", {
        key: 2,
        d: n.value[1],
        stroke: e.item.stroke,
        fill: "none",
        "stroke-width": e.item.strokeWidth
      }, null, 8, G3)) : A("", !0),
      o.value ? (y(), se(F3, {
        key: 3,
        item: e.item
      }, null, 8, ["item"])) : e.item.label ? (y(), $("text", {
        key: 4,
        fill: e.item.color,
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 510,
        "font-family": l(Hi),
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, [
        (y(!0), $(Z, null, ge(s.value.lines, (r, c) => (y(), $("tspan", {
          key: c,
          x: s.value.x,
          y: s.value.y + c * s.value.step
        }, M(r), 9, Z3))), 128))
      ], 8, X3)) : A("", !0)
    ], 8, H3));
  }
}, Y3 = ["data-item"], J3 = { key: 0 }, Q3 = ["d", "stroke", "stroke-width"], e5 = ["d", "stroke", "stroke-width", "stroke-dasharray"], t5 = ["d", "fill"], n5 = { key: 3 }, o5 = ["x", "y", "width", "height"], s5 = ["font-family"], a5 = ["x", "y"], i5 = {
  __name: "ConnectorNode",
  props: {
    item: { type: Object, required: !0 },
    line: { type: Object, required: !0 },
    interactive: Boolean,
    selected: Boolean
  },
  setup(e) {
    const t = e, n = F(() => t.line.caption);
    return (o, s) => (y(), $("g", {
      "data-item": e.interactive ? e.item.id : null,
      fill: "none"
    }, [
      e.item.label ? (y(), $("title", J3, M(e.item.label), 1)) : A("", !0),
      e.interactive ? (y(), $("path", {
        key: 1,
        d: e.line.path,
        stroke: e.selected ? "#9cc7ff" : "transparent",
        "stroke-width": e.selected ? e.item.strokeWidth + 6 : 16
      }, null, 8, Q3)) : A("", !0),
      b("path", {
        d: e.line.path,
        stroke: e.item.stroke,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, e5),
      e.line.arrows ? (y(), $("path", {
        key: 2,
        d: e.line.arrows,
        fill: e.item.stroke
      }, null, 8, t5)) : A("", !0),
      e.item.label ? (y(), $("g", n5, [
        b("rect", {
          x: e.line.label.x - n.value.width / 2 - 5,
          y: e.line.label.y - n.value.height / 2 - 2,
          width: n.value.width + 10,
          height: n.value.height + 4,
          fill: "#ffffff",
          rx: "4"
        }, null, 8, o5),
        b("text", {
          fill: "#445c78",
          "font-size": "15",
          "font-weight": "540",
          "font-family": l(Hi),
          "text-anchor": "middle",
          "dominant-baseline": "central"
        }, [
          (y(!0), $(Z, null, ge(n.value.lines, (a, i) => (y(), $("tspan", {
            key: i,
            x: n.value.x,
            y: n.value.y + i * n.value.step
          }, M(a), 9, a5))), 128))
        ], 8, s5)
      ])) : A("", !0)
    ], 8, Y3));
  }
}, r5 = {
  "stroke-linejoin": "round",
  "stroke-linecap": "round"
}, Wi = {
  __name: "DiagramScene",
  props: {
    page: { type: Object, required: !0 },
    interactive: Boolean,
    selection: { type: Array, default: () => [] }
  },
  setup(e) {
    const t = e, n = F(() => Ys(t.page)), o = F(() => new Set(t.selection)), s = F(() => t.page.shapes.filter((i) => i.type === "lane" || i.type === "zone")), a = F(() => t.page.shapes.filter((i) => i.type !== "lane" && i.type !== "zone"));
    return (i, r) => (y(), $("g", r5, [
      (y(!0), $(Z, null, ge(s.value, (c) => (y(), se(Z1, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128)),
      (y(!0), $(Z, null, ge(e.page.connectors, (c) => (y(), se(i5, {
        key: c.id,
        item: c,
        line: n.value.get(c.id),
        interactive: e.interactive,
        selected: o.value.has(c.id)
      }, null, 8, ["item", "line", "interactive", "selected"]))), 128)),
      (y(!0), $(Z, null, ge(a.value, (c) => (y(), se(Z1, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128))
    ]));
  }
}, Ki = 4 * 1024 * 1024, uo = 2e3, lc = 4096, Js = 4e3, dt = 1e6, Ho = ["#ffe589", "#ffc8dc", "#deceff", "#c6e6ff", "#bcf1d7", "#ffcfad", "#fffefb"], Co = ["#273650", "#0b64ca", "#ad3164", "#7451c5", "#117457", "#b75020", "#ffffff"], cc = {
  note: [184, 176, Ho[0], 21],
  text: [260, 56, Co[0], 26],
  rectangle: [200, 104, Ho[3], 20],
  ellipse: [180, 122, Ho[4], 20],
  diamond: [192, 154, Ho[2], 19],
  frame: [580, 400, "#7391b7", 22],
  pen: [1, 1, Co[0], 20],
  comment: [24, 24, "#194fd1", 16],
  arrow: [154, 1, Co[0], 20]
}, hd = Object.keys(cc), l5 = (e) => cc[e][2];
function vs() {
  return crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join("");
}
const c5 = ["id", "type", "x", "y", "w", "h", "color", "text", "fontSize", "bold", "locked", "votes", "z"], u5 = {
  pen: ["points"],
  arrow: ["flipX", "flipY", "from", "to"],
  comment: ["author", "by", "at", "parent", "resolved"]
};
function pd() {
  throw Error(d("Ongeldige whiteboardgegevens. Controleer het bestand of de invoer."));
}
function _e(e) {
  e || pd();
}
const pa = (e) => !!e && typeof e == "object" && !Array.isArray(e), _n = (e) => typeof e == "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(e) && !["__proto__", "constructor", "prototype"].includes(e), Gi = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), bo = (e, t, n) => Number.isFinite(e) && e >= t && e <= n, Os = (e) => (_e(typeof e == "boolean"), e), d5 = (e) => (_e(Array.isArray(e) && e.length >= 2 && e.length <= lc), e.map((t) => (_e(Array.isArray(t) && t.length === 2 && t.every((n) => bo(n, 0, 1))), [...t])));
function f5(e) {
  _e(pa(e) && Object.keys(e).length <= 1e3);
  const t = {};
  for (const n of Object.keys(e).sort())
    _e(_n(n) && e[n] === !0), t[n] = !0;
  return t;
}
function h5(e) {
  const { author: t, by: n, at: o, parent: s, resolved: a } = e;
  return _e(typeof t == "string" && t.length <= 100 && !new RegExp("\\p{Cs}", "u").test(t) && _n(n)), _e(Number.isSafeInteger(o) && bo(o, 0, 864e13)), _e(s === null || _n(s) && s !== e.id), { author: t, by: n, at: o, parent: s, resolved: Os(a) };
}
function uc(e) {
  _e(pa(e) && _n(e.id) && hd.includes(e.type));
  const { id: t, type: n, x: o, y: s, w: a, h: i, color: r, text: c, fontSize: f, bold: u, locked: h, votes: p, z: v } = e;
  _e(Object.keys(e).every((g) => c5.includes(g) || u5[n]?.includes(g))), _e(bo(o, -dt, dt) && bo(s, -dt, dt)), _e(bo(a, 1, 2e4) && bo(i, 1, 2e4)), _e(Gi(r) && bo(f, 10, 96) && Number.isSafeInteger(v)), _e(typeof c == "string" && c.length <= Js && !new RegExp("\\p{Cs}", "u").test(c));
  const m = {
    id: t,
    type: n,
    x: o,
    y: s,
    w: a,
    h: i,
    color: r,
    text: c,
    fontSize: f,
    bold: Os(u),
    locked: Os(h),
    votes: f5(p),
    z: v
  };
  if (n === "arrow") {
    m.flipX = Os(e.flipX), m.flipY = Os(e.flipY);
    for (const g of ["from", "to"])
      Object.hasOwn(e, g) && (_e(_n(e[g]) && e[g] !== t), m[g] = e[g]);
  }
  return n === "comment" && Object.assign(m, h5(e)), n === "pen" && (m.points = d5(e.points)), m;
}
function fo(e, t = {}) {
  _e(hd.includes(e));
  const [n, o, s, a] = cc[e];
  return uc({
    id: vs(),
    x: 0,
    y: 0,
    w: n,
    h: o,
    color: s,
    fontSize: a,
    text: "",
    bold: e === "frame",
    locked: !1,
    votes: {},
    z: 0,
    ...e === "arrow" ? { flipX: !1, flipY: !1 } : {},
    ...t,
    type: e
  });
}
function ui(e) {
  const t = new Blob([JSON.stringify({ version: 1, items: e })], { type: "application/json" });
  if (t.size > Ki || e.length > uo)
    throw Error(d("Het whiteboard is te groot. Verwijder enkele objecten."));
  return t;
}
function Xi(e) {
  _e(pa(e) && e.version === 1 && Array.isArray(e.items)), _e(Object.keys(e).every((n) => ["version", "items"].includes(n))), _e(e.items.length <= uo);
  const t = e.items.map(uc);
  return _e(new Set(t.map((n) => n.id)).size === t.length), ui(t), { version: 1, items: t };
}
async function vd(e) {
  if (e == null || e.size === 0) return { version: 1, items: [] };
  _e(e.size <= Ki);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    pd();
  }
  return Xi(t);
}
const tt = (e, t, n) => Math.min(n, Math.max(t, e)), qt = (e) => Math.round(e * 100) / 100, Tt = (e) => tt(qt(e), -dt, dt), qa = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Gt = ({ x: e, y: t, w: n, h: o }) => ({ x: e + n / 2, y: t + o / 2 }), di = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y, fi = (e, t) => t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h;
function Ot(e, t = 0) {
  if (!e.length) return null;
  let n = 1 / 0, o = 1 / 0, s = -1 / 0, a = -1 / 0;
  for (const { x: i, y: r, w: c = 0, h: f = 0 } of e)
    n = Math.min(n, i), o = Math.min(o, r), s = Math.max(s, i + c), a = Math.max(a, r + f);
  return { x: n - t, y: o - t, w: s - n + t * 2, h: a - o + t * 2 };
}
function Cn(e, t, n) {
  return { ...e, x: Tt(e.x + t), y: Tt(e.y + n) };
}
function dc(e, t) {
  const n = Gt(e);
  return Cn(e, t.x - n.x, t.y - n.y);
}
function fc(e, t) {
  const n = (o) => o.type === "frame" ? 0 : o.type === "arrow" ? 1 : 2;
  return n(e) - n(t) || e.z - t.z || (e.id < t.id ? -1 : 1);
}
function Bs(e, t) {
  const n = e.filter((s) => s.type === "frame");
  if (!n.length) return e;
  const o = new Set(e.map((s) => s.id));
  return t.filter((s) => o.has(s.id) || n.some((a) => fi(a, s)));
}
function p5(e, t) {
  return {
    x: Tt(e.x),
    y: Tt(e.y),
    w: tt(qt(e.w), t, 2e4),
    h: tt(qt(e.h), t, 2e4)
  };
}
function hc(e, t, n, o, s = [], a = !1) {
  const i = o ? { color: o } : {};
  if (n !== "pen" && a) return dc(fo(n, i), e);
  const r = n === "arrow", c = p5(Ot(n === "pen" ? s : [e, t]), r || n === "pen" ? 1 : 44);
  if (r && Object.assign(i, { flipX: t.x < e.x, flipY: t.y < e.y }), n === "pen") {
    const f = (u) => tt(Math.round(u * 1e4) / 1e4, 0, 1);
    i.points = s.map((u) => [f((u.x - c.x) / c.w), f((u.y - c.y) / c.h)]), i.points.length === 1 && i.points.push([1, 1]);
  }
  return fo(n, { ...c, ...i });
}
function v5(e, t, n, o) {
  const s = ["pen", "arrow"].includes(e.type) ? 1 : 40, a = t.includes("w"), i = t.includes("n"), r = tt(qt(e.w + (a ? -n : n)), s, 2e4), c = tt(qt(e.h + (i ? -o : o)), s, 2e4), f = Tt(e.x + (a ? e.w - r : 0)), u = Tt(e.y + (i ? e.h - c : 0));
  return { ...e, x: f, y: u, w: r, h: c };
}
function m5(e, t) {
  const n = Ot(e), o = Gt(n);
  if (t === "center") return e.map((r) => ({ ...r, x: Tt(o.x - r.w / 2) }));
  if (t === "left") return e.map((r) => ({ ...r, x: n.x }));
  if (t === "top") return e.map((r) => ({ ...r, y: n.y }));
  const s = e.toSorted((r, c) => r.x - c.x), a = (n.w - s.reduce((r, c) => r + c.w, 0)) / (s.length - 1);
  let i = n.x;
  return s.map((r) => {
    const c = { ...r, x: Tt(i) };
    return i += r.w + a, c;
  });
}
const mn = (e) => e && ["note", "text", "rectangle", "ellipse", "diamond"].includes(e.type), va = (e) => e.type === "arrow" && !!(e.from || e.to);
function Y1(e, t, n = "") {
  return e.findLast(
    (o) => mn(o) && o.id !== n && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h
  );
}
function J1(e, t) {
  const n = Gt(e), o = t.x - n.x, s = t.y - n.y, a = Math.abs(o) / (e.w / 2), i = Math.abs(s) / (e.h / 2), r = e.type === "ellipse" ? Math.hypot(a, i) : e.type === "diamond" ? a + i : Math.max(a, i), c = Math.min(1, 1 / r + 7 / Math.max(1, qa(n, t)));
  return { x: n.x + o * c, y: n.y + s * c };
}
function g5(e) {
  const { x: t, y: n, w: o, h: s, flipX: a, flipY: i } = e;
  return [
    { x: t + (a ? o : 0), y: n + (i ? s : 0) },
    { x: t + (a ? 0 : o), y: n + (i ? 0 : s) }
  ];
}
function so(e, t) {
  if (!va(e)) return e;
  const n = t.get(e.from), o = t.get(e.to), [s, a] = g5(e), i = mn(n) ? J1(n, mn(o) ? Gt(o) : a) : s, r = mn(o) ? J1(o, mn(n) ? Gt(n) : s) : a;
  return {
    ...e,
    x: qt(Math.min(i.x, r.x)),
    y: qt(Math.min(i.y, r.y)),
    w: Math.max(1, qt(Math.abs(r.x - i.x))),
    h: Math.max(1, qt(Math.abs(r.y - i.y))),
    flipX: r.x < i.x,
    flipY: r.y < i.y
  };
}
function pc(e) {
  return {
    ...e,
    x: Tt(e.x),
    y: Tt(e.y),
    w: tt(e.w, 1, 2e4),
    h: tt(e.h, 1, 2e4)
  };
}
function md(e, t, n) {
  const o = /* @__PURE__ */ new Map(), s = { ...e };
  return mn(t) && (s.from = t.id, o.set(t.id, t)), mn(n) && (s.to = n.id, o.set(n.id, n)), pc(so(s, o));
}
function vc(e, t, n = "#617295") {
  return md(hc(Gt(e), Gt(t), "arrow", n), e, t);
}
function gd(e, t) {
  const n = pc(so(e, t));
  return delete n.from, delete n.to, n;
}
function y5(e, t, n) {
  const o = new Map(e.map((s) => [s.id, vs()]));
  return e.map((s) => {
    const a = Cn({ ...pc(s), id: o.get(s.id), votes: {}, locked: !1 }, t, n);
    for (const i of ["from", "to"])
      o.has(s[i]) ? a[i] = o.get(s[i]) : delete a[i];
    return a;
  });
}
const mc = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif', b5 = 'Arial, "Liberation Sans", sans-serif', Aa = typeof document > "u" ? null : document.createElement("canvas").getContext("2d");
function il(e) {
  const t = e.slice(1).match(/../g).map((i) => Number.parseInt(i, 16) / 255), [n, o, s] = t.map((i) => i <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4), a = 0.2126 * n + 0.7152 * o + 0.0722 * s;
  return a >= 0.28 ? "#1b2840" : a >= 0.18 ? "#000000" : "#ffffff";
}
function w5(e, t, n, o) {
  let s = "";
  for (const a of e) {
    if (s && !o(s + a) && (t.push(s), s = ""), t.length >= n) break;
    s += a;
  }
  return s;
}
function k5(e, t, n, o, s, a) {
  Aa && (Aa.font = (s ? "bold " : "") + o + "px " + a);
  const i = (c) => (Aa ? Aa.measureText(c).width : c.length * o * 0.56) <= t, r = [];
  for (const c of e.split(`
`)) {
    let f = "";
    for (const u of c.split(/\s+/)) {
      if (f && !i(f + " " + u) && (r.push(f), f = ""), i(u))
        f = f ? f + " " + u : u;
      else if (f = w5(u, r, n, i), r.length >= n) return { lines: r, clipped: !0 };
      if (r.length >= n) return { lines: r, clipped: !0 };
    }
    if (r.length >= n) return { lines: r, clipped: !0 };
    r.push(f);
  }
  return { lines: r, clipped: !1 };
}
function x5({ type: e, text: t, w: n, h: o, fontSize: s, bold: a }, i = mc) {
  if (!t || ["pen", "arrow"].includes(e)) return null;
  const r = e === "frame", c = r || e === "text", f = e === "diamond" ? 0.49 : e === "ellipse" ? 0.72 : 1, u = e === "text" ? 0 : f < 1 ? 3 : 14, h = n * f - (r ? 54 : u * 2), p = r ? Math.min(o, 59) : o * f - u * 2;
  if (h < 10 || p < 10) return null;
  let v = Math.min(s, Math.floor(p / 1.22)), m;
  for (; ; ) {
    const k = r ? 1 : tt(Math.floor(p / (v * 1.22)), 1, 200);
    if (m = k5(t, h, k, v, a, i), !m.clipped || v <= 12) break;
    v = Math.max(12, Math.floor(v * 0.85));
  }
  if (m.clipped) {
    const k = m.lines.length - 1;
    m.lines[k] = Array.from(m.lines[k]).slice(0, -2).join("") + "…";
  }
  const g = v * 1.22, w = r ? p / 2 : o / 2;
  return {
    lines: m.lines,
    x: r ? 38 : c ? u : n / 2,
    y: w - (m.lines.length - 1) * g / 2 + v * 0.34,
    anchor: c ? "start" : "middle",
    size: v,
    step: g
  };
}
function $5({ w: e, h: t, flipX: n, flipY: o }) {
  t === 1 && e > 1 && (t = 0), e === 1 && t > 1 && (e = 0);
  const s = n ? 0 : e, a = o ? 0 : t, i = Math.atan2(2 * a - t, 2 * s - e), r = Math.min(16, 0.45 * Math.hypot(e, t)), c = (f) => [qt(s - r * Math.cos(f)), qt(a - r * Math.sin(f))];
  return "M" + [e - s, t - a] + "L" + [s, a] + "M" + c(i - 0.49) + "L" + [s, a] + " " + c(i + 0.49);
}
function M5({ w: e, h: t, points: n }) {
  return "M" + n.map(([o, s]) => [qt(o * e), qt(s * t)]).join("L");
}
const _5 = ["transform"], C5 = {
  key: 0,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  fill: "none"
}, z5 = ["d"], S5 = ["d", "stroke", "stroke-width"], E5 = { key: 1 }, O5 = ["width", "height"], j5 = ["width", "height", "fill"], A5 = ["width", "height", "stroke"], L5 = ["width", "height", "fill"], T5 = ["fill"], P5 = { key: 2 }, I5 = ["d"], D5 = ["d"], R5 = ["d", "fill"], N5 = ["d"], B5 = ["width", "height"], V5 = ["fill", "stroke"], F5 = ["cx", "cy", "rx", "ry"], q5 = ["points"], H5 = ["width", "height", "rx"], U5 = ["font-family", "font-size", "font-weight", "text-anchor", "fill"], W5 = ["x", "y"], K5 = ["transform"], G5 = ["font-family"], X5 = ["transform"], gc = {
  __name: "BoardItem",
  props: { item: { type: Object, required: !0 }, editing: Boolean, exporting: Boolean },
  setup(e) {
    const t = e, n = F(() => t.item), o = F(() => ["arrow", "pen"].includes(n.value.type)), s = F(() => n.value.type === "arrow" ? $5(n.value) : M5(n.value)), a = F(() => Math.min(17, n.value.h / 7, n.value.w / 7)), i = F(() => {
      const { w: p, h: v } = n.value, m = Math.min(6, p / 4, v / 4);
      return `M${m} 0H${p - m}Q${p} 0 ${p} ${m}V${v - a.value}L${p - a.value} ${v}H${m}Q0 ${v} 0 ${v - m}V${m}Q0 0 ${m} 0Z`;
    }), r = F(() => t.exporting ? b5 : mc), c = F(() => t.editing ? null : x5(n.value, r.value)), f = F(() => {
      const p = n.value.color;
      return t.exporting ? p : p === "#566987" ? "var(--wb-sub)" : p === Co[0] ? "var(--wb-ink)" : p;
    }), u = F(() => n.value.type === "frame" ? t.exporting ? Co[0] : "var(--wb-ink)" : n.value.type === "text" ? f.value : il(n.value.color)), h = F(() => Object.keys(n.value.votes).length);
    return (p, v) => (y(), $("g", {
      transform: "translate(" + n.value.x + " " + n.value.y + ")"
    }, [
      o.value ? (y(), $("g", C5, [
        e.exporting ? A("", !0) : (y(), $("path", {
          key: 0,
          d: s.value,
          stroke: "transparent",
          "stroke-width": "16",
          "pointer-events": "stroke"
        }, null, 8, z5)),
        b("path", {
          d: s.value,
          stroke: f.value,
          "stroke-width": n.value.type === "pen" ? 3 : 3.5
        }, null, 8, S5)
      ])) : n.value.type === "frame" ? (y(), $("g", E5, [
        b("rect", {
          y: "3",
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "#263d65",
          opacity: ".055",
          "pointer-events": "none"
        }, null, 8, O5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: e.exporting ? "#ffffff" : "var(--wb-paper)",
          "pointer-events": "none"
        }, null, 8, j5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "none",
          stroke: e.exporting ? "#d9e0ed" : "var(--wb-line)",
          "stroke-width": "1.5"
        }, null, 8, A5),
        b("rect", {
          width: n.value.w,
          height: Math.min(59, n.value.h),
          rx: "17",
          fill: n.value.color,
          "fill-opacity": ".065"
        }, null, 8, L5),
        n.value.w > 30 && n.value.h > 42 ? (y(), $("rect", {
          key: 0,
          x: "19",
          y: "18",
          width: "7",
          height: "24",
          rx: "3.5",
          fill: n.value.color
        }, null, 8, T5)) : A("", !0)
      ])) : n.value.type === "note" ? (y(), $("g", P5, [
        b("path", {
          d: i.value,
          transform: "translate(0 4)",
          fill: "#193561",
          opacity: ".055"
        }, null, 8, I5),
        b("path", {
          d: i.value,
          transform: "translate(0 2)",
          fill: "#193561",
          opacity: ".08"
        }, null, 8, D5),
        b("path", {
          d: i.value,
          fill: n.value.color,
          stroke: "#1b2840",
          "stroke-opacity": ".04"
        }, null, 8, R5),
        b("path", {
          d: "M" + [n.value.w - a.value, n.value.h] + "v-" + a.value + "h" + a.value + "Z",
          fill: "#172339",
          opacity: ".14"
        }, null, 8, N5)
      ])) : n.value.type === "text" ? (y(), $("rect", {
        key: 3,
        width: n.value.w,
        height: n.value.h,
        fill: "transparent"
      }, null, 8, B5)) : (y(), $("g", {
        key: 4,
        fill: n.value.color,
        stroke: l(il)(n.value.color),
        "stroke-opacity": ".12",
        "stroke-width": "2",
        "stroke-linejoin": "round"
      }, [
        n.value.type === "ellipse" ? (y(), $("ellipse", {
          key: 0,
          cx: n.value.w / 2,
          cy: n.value.h / 2,
          rx: n.value.w / 2,
          ry: n.value.h / 2
        }, null, 8, F5)) : n.value.type === "diamond" ? (y(), $("polygon", {
          key: 1,
          points: [n.value.w / 2, 0, n.value.w, n.value.h / 2, n.value.w / 2, n.value.h, 0, n.value.h / 2].join(" ")
        }, null, 8, q5)) : (y(), $("rect", {
          key: 2,
          width: n.value.w,
          height: n.value.h,
          rx: n.value.h <= 50 ? n.value.h / 2 : 16
        }, null, 8, H5))
      ], 8, V5)),
      c.value ? (y(), $("text", {
        key: 5,
        "font-family": r.value,
        "font-size": c.value.size,
        "font-weight": n.value.bold ? 700 : 400,
        "text-anchor": c.value.anchor,
        fill: u.value,
        "pointer-events": "none"
      }, [
        (y(!0), $(Z, null, ge(c.value.lines, (m, g) => (y(), $("tspan", {
          key: g,
          x: c.value.x,
          y: c.value.y + g * c.value.step
        }, M(m), 9, W5))), 128))
      ], 8, U5)) : A("", !0),
      h.value ? (y(), $("g", {
        key: 6,
        transform: "translate(8 " + Math.max(3, n.value.h - 29) + ")",
        "pointer-events": "none"
      }, [
        v[0] || (v[0] = b("rect", {
          width: "47",
          height: "22",
          rx: "11",
          fill: "#184fa0"
        }, null, -1)),
        v[1] || (v[1] = b("path", {
          d: "M8 11l4 4 7-8",
          stroke: "#fff",
          "stroke-width": "2",
          fill: "none"
        }, null, -1)),
        b("text", {
          x: "31",
          y: "15",
          "font-family": r.value,
          "font-size": "12",
          "font-weight": "700",
          fill: "#fff",
          "text-anchor": "middle"
        }, M(h.value), 9, G5)
      ], 8, K5)) : A("", !0),
      n.value.locked && !e.exporting ? (y(), $("g", {
        key: 7,
        transform: "translate(" + (n.value.w - 8) + " 6)",
        "pointer-events": "none"
      }, [...v[2] || (v[2] = [
        b("circle", {
          r: "11",
          fill: "#263951"
        }, null, -1),
        b("rect", {
          x: "-5",
          y: "-1.5",
          width: "10",
          height: "8",
          rx: "2",
          fill: "#fff"
        }, null, -1),
        b("path", {
          d: "M-3 -1.5v-2a3 3 0 0 1 6 0v2",
          "stroke-width": "1.5",
          fill: "none",
          stroke: "#fff"
        }, null, -1)
      ])], 8, X5)) : A("", !0)
    ], 8, _5));
  }
}, Z5 = ["viewBox"], Zi = {
  __name: "BoardPreview",
  props: {
    items: { type: Array, required: !0 },
    frame: Object,
    padding: { type: Number, default: 24 }
  },
  setup(e) {
    const t = e, n = F(() => {
      const s = new Map(t.items.map((a) => [a.id, a]));
      return t.items.filter((a) => a.type !== "comment").map((a) => so(a, s)).filter((a) => !t.frame || di(t.frame, a)).sort(fc);
    }), o = F(() => {
      const s = Ot(t.frame ? [t.frame] : n.value, t.padding);
      return s ? [s.x, s.y, s.w, s.h].join(" ") : "0 0 1 1";
    });
    return (s, a) => (y(), $("svg", {
      viewBox: o.value,
      class: "wb-preview",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      (y(!0), $(Z, null, ge(n.value, (i) => (y(), se(gc, {
        key: i.id,
        item: i,
        exporting: ""
      }, null, 8, ["item"]))), 128))
    ], 8, Z5));
  }
}, yd = "#273650", yc = "#566987", rs = "#ffeb99", ls = "#baf2dc", cs = "#c5e3ff", Qs = "#ffcbda", bc = "#ddd4ff", Y5 = "#ffd6ae", ma = "#15966d", ga = "#2872d7", bd = "#8055ce", Yi = "#d75674", wc = "#e68d29";
function ya(e, t, n, o, s, a, i, r, c = !1) {
  return fo(e, { x: t, y: n, w: o, h: s, text: a, color: i, fontSize: r, bold: c });
}
const ea = (e, t, n, o, s, a = 20, i = yd, r = !1) => ya("text", e, t, n, o, s, i, a, r), ba = (e, t, n, o, s, a) => ya("frame", e, t, n, o, s, a, 24, !0), ao = (e, t, n, o, s, a, i = 22) => ya("note", e, t, n, o, s, a, i), wd = (e, t, n, o, s, a, i = 21) => ya("rectangle", e, t, n, o, s, a, i, !0);
function wa(e, t, n, o) {
  return [
    ea(0, 0, 908, 58, e, 44, yd, !0),
    ea(1, 63, 998, 34, t, 21, yc),
    wd(1036, 12, 204, 44, n, o, 17)
  ];
}
function J5() {
  const e = wa(
    d("De eerste week in Orbit"),
    d("Van een eerste bezoek tot het eerste gedeelde project. Waar loopt een nieuw team vast?"),
    d("Klantreis"),
    bc
  ), t = [
    [
      d("Ontdekken"),
      d("Een eerste indruk"),
      d("“Kan ik mijn eigen bestanden meenemen?”"),
      d("Toon een voorbeeldproject met geïmporteerde bestanden."),
      cs,
      ga
    ],
    [
      d("Instellen"),
      d("Een leeg scherm"),
      d("“Ik weet niet met welk sjabloon ik moet beginnen.”"),
      d("Stel een sjabloon voor op basis van het teamdoel."),
      rs,
      wc
    ],
    [
      d("Uitnodigen"),
      d("De eerste collega"),
      d("“Wat kan mijn collega straks zien?”"),
      d("Laat de toegangsrechten zien voordat de uitnodiging vertrekt."),
      Qs,
      Yi
    ],
    [
      d("Terugkomen"),
      d("Een nieuw ritme"),
      d("“Ik wil meteen zien wat er is veranderd.”"),
      d("Begin de volgende sessie met een overzicht van nieuwe reacties."),
      ls,
      ma
    ]
  ];
  let n;
  for (const [o, [s, a, i, r, c, f]] of t.entries()) {
    const u = o * 318, h = wd(u + 24, 142, 238, 66, o + 1 + "   " + s, c, 23);
    n && e.push(vc(n, h)), e.push(
      h,
      ba(u, 242, 286, 372, a, f),
      ao(u + 22, 316, 242, 147, i, c, 22),
      ea(u + 23, 485, 232, 27, d("Experiment"), 17, yc, !0),
      ea(u + 23, 519, 237, 72, r, 19)
    ), n = h;
  }
  return e;
}
function Q5() {
  const e = wa(
    d("Terugblik op de sprint"),
    d("Denk terug aan de afgelopen twee weken. Stem op de verandering die het meeste oplevert."),
    d("Teamoverleg"),
    ls
  ), t = [
    [
      d("Starten"),
      d("Wat willen we proberen?"),
      ma,
      ls,
      d("Test de eerste versie met twee klanten"),
      d("Spreek af wie de release begeleidt"),
      d("Reserveer tijd voor kleine verbeteringen")
    ],
    [
      d("Stoppen"),
      d("Wat kost te veel energie?"),
      Yi,
      Qs,
      d("Vergaderen zonder besluit of eigenaar"),
      d("Alle controles tot vrijdag uitstellen"),
      d("Dezelfde update in drie kanalen zetten")
    ],
    [
      d("Doorgaan"),
      d("Wat werkt al goed?"),
      ga,
      cs,
      d("Samen lastige fouten uitzoeken"),
      d("Demo’s van vijf minuten op donderdag"),
      d("Ontwerp en techniek samen laten starten")
    ]
  ];
  for (const [n, [o, s, a, i, r, c, f]] of t.entries()) {
    const u = n * 424;
    e.push(
      ba(u, 140, 392, 454, o, a),
      ea(u + 24, 204, 350, 34, s, 19, yc),
      ao(u + 22, 259, 164, 162, r, i, 20),
      ao(u + 207, 259, 164, 162, c, n === 1 ? Y5 : rs, 20),
      ao(u + 22, 444, 349, 123, f, i, 21)
    );
  }
  return e;
}
function ev() {
  const e = wa(
    d("Een warm welkom"),
    d("Hoe helpen we nieuwe collega’s zich al op de eerste dag thuis te voelen?"),
    d("Brainstorm"),
    rs
  ), t = ya("ellipse", 497, 287, 246, 168, d("Mijn eerste werkdag"), rs, 28, !0), n = [
    [
      0,
      140,
      d("Vooraf"),
      ga,
      cs,
      d("Stuur een persoonlijk welkomstbericht"),
      d("Deel een korte rondleiding op video")
    ],
    [824, 140, d("Kennismaken"), bd, bc, d("Koppel een vast aanspreekpunt"), d("Plan een lunch met het team")],
    [0, 410, d("Aan de slag"), ma, ls, d("Geef één kleine, haalbare opdracht"), d("Werk het eerste uur samen")],
    [824, 410, d("Terugblikken"), Yi, Qs, d("Vraag wat nog onduidelijk is"), d("Sluit af met een eerste succes")]
  ];
  e.push(t);
  for (const [o, s, a, i, r, c, f] of n) {
    const u = ao(o + 22, s + 72, 176, 146, c, r, 20), h = ao(o + 219, s + 72, 176, 146, f, r, 20);
    e.push(ba(o, s, 416, 239, a, i), u, h, vc(t, o === 0 ? h : u, i));
  }
  return e;
}
function tv() {
  const e = wa(
    d("Vernieuwing van de website"),
    d("Van concept tot publicatie. Verplaats een kaart zodra de volgende stap kan beginnen."),
    d("Projectbord"),
    cs
  ), t = [
    [
      d("Te doen"),
      ga,
      cs,
      d("Mobiele navigatie testen"),
      d("Nieuwe productfoto’s uitzoeken"),
      d("Prijzen vergelijken op kleine schermen")
    ],
    [d("Bezig"), wc, rs, d("Klantverhalen inkorten"), d("Een nieuwe aanmeldknop ontwerpen")],
    [d("Ter beoordeling"), bd, bc, d("Contrast van de huisstijl controleren")],
    [d("Klaar"), ma, ls, d("Oude pagina’s doorverwijzen"), d("Nieuwe structuur afstemmen")]
  ];
  for (const [n, [o, s, a, ...i]] of t.entries()) {
    const r = n * 318;
    e.push(ba(r, 140, 286, 466, o, s));
    for (const [c, f] of i.entries()) e.push(ao(r + 20, 211 + c * 128, 246, 109, f, a, 21));
  }
  return e;
}
function nv() {
  const e = wa(
    d("Lancering van de mobiele app"),
    d("Wat helpt of belemmert ons bij de introductie bij zakelijke klanten?"),
    d("SWOT-analyse"),
    Qs
  ), t = [
    [
      d("Sterktes"),
      ma,
      ls,
      d("Vaste groep actieve testers"),
      d("Bestaande koppelingen"),
      d("Ervaren supportteam")
    ],
    [d("Zwaktes"), Yi, Qs, d("Lange insteltijd"), d("Beperkte offline toegang"), d("Weinig trainingsmateriaal")],
    [
      d("Kansen"),
      ga,
      cs,
      d("Nieuwe partnerkanalen"),
      d("Vraag vanuit buitendienst"),
      d("Pilot met drie organisaties")
    ],
    [
      d("Bedreigingen"),
      wc,
      rs,
      d("Nieuwe inkoopeisen"),
      d("Twee grote concurrenten"),
      d("Krappe planning voor de zomer")
    ]
  ];
  for (const [n, [o, s, a, ...i]] of t.entries()) {
    const r = n % 2 * 634, c = 141 + Math.floor(n / 2) * 259;
    e.push(ba(r, c, 606, 234, o, s));
    for (const [f, u] of i.entries()) e.push(ao(r + 20 + f * 193, c + 71, 179, 141, u, a, 20));
  }
  return e;
}
const hi = {
  journey: { title: d("Klantreis"), hint: d("Breng belangrijke momenten en knelpunten in kaart."), build: J5 },
  brainstorm: { title: d("Brainstorm"), hint: d("Verzamel ideeën en kies samen een richting."), build: ev },
  retro: { title: d("Terugblik"), hint: d("Bespreek wat je wilt starten, stoppen en behouden."), build: Q5 },
  kanban: { title: d("Kanbanbord"), hint: d("Verplaats werk van idee naar voltooiing."), build: tv },
  swot: { title: d("SWOT-analyse"), hint: d("Leg interne en externe factoren naast elkaar."), build: nv }
};
function kc(e, t) {
  _e(Object.hasOwn(hi, e));
  const n = hi[e].build(), o = Gt(Ot(n));
  return n.map((s) => Cn(s, t.x - o.x, t.y - o.y));
}
const kd = Object.entries(hi).map(([e, { title: t, hint: n }]) => ({
  name: e,
  title: t,
  hint: n,
  items: kc(e, { x: 0, y: 0 })
}));
function Uo(e, t, n, o) {
  const s = e.createLinearGradient(0, t, 0, n);
  return o.forEach((a, i) => s.addColorStop(i / (o.length - 1), a)), s;
}
function en(e, t, n) {
  e.fillStyle = t, e.beginPath();
  for (const [o, s] of n) e.lineTo(o, s);
  e.closePath(), e.fill();
}
function La(e, t, n, o, s, a) {
  const i = [];
  for (let r = 1; r < n.length; r++) {
    const [c, f] = n[r - 1], [u, h] = n[r];
    for (let p = c; p < u; p += 4) {
      const v = f + (h - f) * (p - c) / (u - c);
      i.push([p, v + (Math.sin(p * 0.038) + Math.sin(p * 0.16) * 0.45 + t()) * a]);
    }
  }
  en(e, s, [[0, o], ...i, [1800, o]]);
}
function rl(e, t, n, o, s, a) {
  e.fillStyle = a, e.fillRect(n - s * 0.014, o - s, s * 0.028, s);
  for (let i = 1; i < 13; i++) {
    const r = (0.035 + 0.012 * i) * s, c = o - s + i * s * 0.064;
    en(e, a, [
      [n, c - s * 0.08],
      [n + r * (0.7 + t() * 0.46), c + s * 0.09],
      [n, c + s * 0.014],
      [n - r * (0.7 + t() * 0.46), c + s * 0.1]
    ]);
  }
}
function ov(e, t) {
  const n = [
    [0, 454],
    [270, 361],
    [414, 396],
    [509, 329],
    [782, 435],
    [1020, 345],
    [1118, 455],
    [1243, 425],
    [1340, 468],
    [1572, 338],
    [1800, 406]
  ], o = [
    [0, 344],
    [280, 266],
    [453, 435],
    [540, 404],
    [834, 541],
    [957, 496],
    [1060, 548],
    [1400, 438],
    [1530, 365],
    [1622, 395],
    [1800, 247]
  ], s = [
    [0, 454],
    [292, 542],
    [474, 499],
    [575, 521],
    [857, 620],
    [1122, 554],
    [1333, 522],
    [1500, 462],
    [1800, 480]
  ];
  La(e, t, n, 705, Uo(e, 350, 667, ["#ce7778", "#ffc398"]), 3), La(e, t, o, 705, Uo(e, 277, 660, ["#835c76", "#da9195"]), 3.5), en(e, "#efa68c", [
    [280, 268],
    [325, 340],
    [308, 336],
    [363, 404],
    [340, 364],
    [399, 403]
  ]), en(e, "#c88282", [
    [1799, 242],
    [1619, 399],
    [1658, 390],
    [1614, 440],
    [1740, 339]
  ]), La(e, t, s, 705, Uo(e, 420, 667, ["#4a4b70", "#987687"]), 2.4), La(e, t, [
    [0, 390],
    [155, 459],
    [212, 470],
    [380, 564],
    [626, 627],
    [847, 677],
    [932, 680],
    [1150, 651],
    [1310, 643],
    [1510, 580],
    [1800, 507]
  ], 705, Uo(e, 445, 700, ["#1a3954", "#524968"]), 3);
  for (let i = 0; i < 1800; i += 3) {
    const r = 692 - 76 * Math.pow(Math.abs(i - 890) / 890, 1.56);
    rl(e, t, i, r, 5 + t() * 44 * Math.abs(i - 890) / 890, "#283851"), e.fillRect(i, r - 1, 4, 706 - r);
  }
}
function sv(e, t) {
  e.fillStyle = Uo(e, 700, 1200, ["#f9b294", "#cc8385", "#796883", "#384466"]), e.fillRect(0, 700, 1800, 500);
  for (let n = 0; n < 5600; n++) {
    const o = t() * 1800, s = t() * 500, a = Math.pow(s / 500, 0.92), i = Math.abs(o - 1180) < 40 + t() * (105 + s * 0.35);
    e.fillStyle = i ? "#ffe9b680" : t() > 0.5 ? "#69476733" : "#ffc09744", e.fillRect(o, 700 + s, (8 + t() * 84) * (0.25 + a), 0.6 + a * 2);
  }
  for (const [n, o] of [
    [0, 770],
    [1316, 484]
  ])
    for (let s = 0; s < 520; s++) {
      const a = o * t(), i = 700 + t() * 170 * (1 - a / o);
      e.fillStyle = "#2838512b", e.fillRect(n ? 1800 - a : 0, i, a, t() * 2);
    }
}
function av(e) {
  e.fillStyle = "#392d47", e.fillRect(1058, 724, 3, 118), en(e, "#ffecbf", [
    [1055, 733],
    [1055, 827],
    [994, 827]
  ]), en(e, "#f9b68a", [
    [1065, 755],
    [1065, 827],
    [1106, 827]
  ]), en(e, "#302d46", [
    [988, 835],
    [1120, 835],
    [1095, 850],
    [1004, 850]
  ]), en(e, "#4e355660", [
    [998, 855],
    [1109, 855],
    [1089, 860],
    [1021, 862]
  ]), en(e, "#ffddac55", [
    [1005, 866],
    [1056, 867],
    [1053, 951]
  ]);
}
function iv(e, t) {
  const n = "#10283e";
  en(e, n, [
    [0, 706],
    [86, 763],
    [243, 842],
    [530, 1e3],
    [689, 1199],
    [0, 1200]
  ]);
  for (let o = 0; o < 155; o++) {
    const s = t() * 695, a = 741 + s * 0.68;
    rl(e, t, s, a, (60 + t() * 206) * (1.04 - s / 1055), n);
  }
  en(e, "#0c2135", [
    [1228, 1200],
    [1410, 1123],
    [1570, 1054],
    [1800, 934],
    [1800, 1200]
  ]);
  for (let o = 0; o < 78; o++) {
    const s = 1275 + t() * 540, a = 1210 - (s - 1275) * 0.46;
    rl(e, t, s, a, (85 + t() * 240) * ((s - 1275) / 490), "#0c2135");
  }
}
function xd() {
  const e = document.createElement("canvas");
  e.width = 1800, e.height = 1200;
  const t = e.getContext("2d");
  let n = 9034;
  const o = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0, n / 4294967296);
  t.fillStyle = Uo(t, 0, 656, ["#55587c", "#c07689", "#ffac85", "#ffdb95"]), t.fillRect(0, 0, 1800, 700);
  const s = t.createRadialGradient(1180, 338, 82, 1180, 338, 500);
  s.addColorStop(0, "#ffca82cd"), s.addColorStop(1, "#ffbb7200"), t.fillStyle = s, t.fillRect(0, 0, 1800, 700), t.fillStyle = "#fff3c4", t.beginPath(), t.arc(1180, 338, 93, 0, 2 * Math.PI), t.fill(), ov(t, o), sv(t, o), av(t), iv(t, o);
  const a = t.getImageData(0, 0, e.width, e.height);
  for (let i = 0; i < a.data.length; i += 4) {
    const r = (o() - 0.5) * 8;
    for (let c = 0; c < 3; c++) a.data[i + c] += r;
  }
  return t.putImageData(a, 0, 0), e;
}
const Vo = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
const Q1 = (...e) => {
  const t = /* @__PURE__ */ new Set();
  for (const n of e)
    if (typeof n == "string")
      for (const o of n.split(/\s+/))
        o && t.add(o);
  return [...t].join(" ");
};
function zr(e) {
  return e != null;
}
function rv(e, t = {}) {
  const n = t.attributeNames ?? {}, o = (p) => n[p] ?? p, s = e.size ?? e.width ?? Vo.width, a = e.size ?? e.height ?? Vo.height, i = e.aliases?.filter((p) => typeof p == "string" && p.trim() !== "").map((p) => `lucide-${p}`) ?? [], r = [...e.name ? [`lucide-${e.name}`] : [], ...i], c = t.className?.split(" ").filter(Boolean) ?? [], f = t.includeDefaultClasses === !1 ? Q1(...c) : Q1("lucide", ...r, ...c);
  let u = t.strokeWidth ?? Vo["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const p = Number(u) * Number(e.size ?? e.width ?? Vo.width) / Number(t.size ?? t.width ?? Vo.width);
    Number.isFinite(p) && (u = p);
  }
  return [
    "svg",
    {
      ...Object.entries(Vo).reduce((p, [v, m]) => (p[o(v)] = m, p), {}),
      ..."color" in t && t.color && {
        [o("stroke")]: t.color
      },
      ..."size" in t && zr(t.size) && {
        [o("width")]: t.size,
        [o("height")]: t.size
      },
      ..."width" in t && zr(t.width) && {
        [o("width")]: t.width
      },
      ..."height" in t && zr(t.height) && {
        [o("height")]: t.height
      },
      [o("stroke-width")]: u,
      ...f && {
        [o("class")]: f
      },
      [o("viewBox")]: `0 0 ${s} ${a}`,
      ...t.hasA11yProp === !1 ? {
        [o("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    e.node.map((p) => {
      const [v, m, g] = p, w = t.nonScalingStroke ? { [o("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return g ? [v, w, g] : [v, w];
    })
  ];
}
const lv = (e) => {
  if (e == null || typeof e != "object")
    return !1;
  for (const t in e)
    if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null)
      return !0;
  return !1;
};
const cv = (e) => e === "";
const uv = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
const dv = /* @__PURE__ */ Symbol("lucide-icons");
function fv() {
  return _o(dv, {});
}
const eu = (...e) => {
  const t = e.find((n) => n != null);
  return cv(t) || t === !0;
}, hv = ({
  name: e,
  iconNode: t,
  "icon-node": n,
  icon: o = {
    name: e && uv(e),
    node: t ?? n ?? [],
    size: 24,
    aliases: []
  },
  absoluteStrokeWidth: s,
  "absolute-stroke-width": a,
  nonScalingStroke: i,
  "non-scaling-stroke": r,
  strokeWidth: c,
  "stroke-width": f,
  size: u,
  width: h = u,
  height: p = u,
  color: v,
  ...m
}, { slots: g }) => {
  const {
    size: w,
    color: k,
    strokeWidth: x = 2,
    absoluteStrokeWidth: _ = !1,
    nonScalingStroke: z = !1,
    class: S = ""
  } = fv(), E = eu(
    s,
    a,
    _
  ), O = eu(
    i,
    r,
    z
  );
  delete m.class;
  const R = g.default?.(), [, P, N = []] = rv(o, {
    color: v ?? k,
    width: h ?? u ?? w,
    height: p ?? u ?? w,
    strokeWidth: c ?? f ?? x,
    absoluteStrokeWidth: E,
    nonScalingStroke: O,
    className: S,
    hasA11yProp: lv(m),
    attributes: m
  });
  return Xt("svg", P, [
    ...N.map(([V, L]) => Xt(V, L)),
    ...R ?? []
  ]);
};
function Y(e, t = []) {
  const n = typeof e == "string" ? {
    name: e,
    node: t
  } : e;
  return (o, { slots: s }) => Xt(
    hv,
    {
      ...o,
      icon: n
    },
    s.default ? { default: s.default } : void 0
  );
}
const pv = {
  name: "align-center-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4", key: "14d6g8" }],
    ["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4", key: "1e2lrw" }],
    ["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1", key: "1fkdwx" }],
    ["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1", key: "1euafb" }]
  ]
}, vv = Y(pv);
const mv = {
  name: "align-horizontal-distribute-center",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "4", y: "5", rx: "2", key: "1wwnby" }],
    ["rect", { width: "6", height: "10", x: "14", y: "7", rx: "2", key: "1fe6j6" }],
    ["path", { d: "M17 22v-5", key: "4b6g73" }],
    ["path", { d: "M17 7V2", key: "hnrr36" }],
    ["path", { d: "M7 22v-3", key: "1r4jpn" }],
    ["path", { d: "M7 5V2", key: "liy1u9" }]
  ]
}, gv = Y(mv);
const yv = {
  name: "align-horizontal-justify-center",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M12 2v20", key: "t6zp3m" }]
  ]
}, bv = Y(yv);
const wv = {
  name: "align-horizontal-justify-end",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "12", y: "7", rx: "2", key: "1ht384" }],
    ["path", { d: "M22 2v20", key: "40qfg1" }]
  ]
}, kv = Y(wv);
const xv = {
  name: "align-horizontal-justify-start",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "6", y: "5", rx: "2", key: "hsirpf" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, $v = Y(xv);
const Mv = {
  name: "align-horizontal-space-between",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "3", y: "5", rx: "2", key: "j77dae" }],
    ["rect", { width: "6", height: "10", x: "15", y: "7", rx: "2", key: "bq30hj" }],
    ["path", { d: "M3 2v20", key: "1d2pfg" }],
    ["path", { d: "M21 2v20", key: "p059bm" }]
  ]
}, _v = Y(Mv);
const Cv = {
  name: "align-start-horizontal",
  size: 24,
  node: [
    ["rect", { width: "6", height: "16", x: "4", y: "6", rx: "2", key: "1n4dg1" }],
    ["rect", { width: "6", height: "9", x: "14", y: "6", rx: "2", key: "17khns" }],
    ["path", { d: "M22 2H2", key: "fhrpnj" }]
  ]
}, zv = Y(Cv);
const Sv = {
  name: "align-start-vertical",
  size: 24,
  node: [
    ["rect", { width: "9", height: "6", x: "6", y: "14", rx: "2", key: "lpm2y7" }],
    ["rect", { width: "16", height: "6", x: "6", y: "4", rx: "2", key: "rdj6ps" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, Ev = Y(Sv);
const Ov = {
  name: "align-vertical-distribute-center",
  size: 24,
  node: [
    ["path", { d: "M22 17h-3", key: "1lwga1" }],
    ["path", { d: "M22 7h-5", key: "o2endc" }],
    ["path", { d: "M5 17H2", key: "1gx9xc" }],
    ["path", { d: "M7 7H2", key: "6bq26l" }],
    ["rect", { x: "5", y: "14", width: "14", height: "6", rx: "2", key: "1qrzuf" }],
    ["rect", { x: "7", y: "4", width: "10", height: "6", rx: "2", key: "we8e9z" }]
  ]
}, jv = Y(Ov);
const Av = {
  name: "align-vertical-justify-center",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 12h20", key: "9i4pu4" }]
  ]
}, Lv = Y(Av);
const Tv = {
  name: "align-vertical-justify-end",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "12", rx: "2", key: "4l4tp2" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 22h20", key: "272qi7" }]
  ]
}, Pv = Y(Tv);
const Iv = {
  name: "align-vertical-justify-start",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "6", rx: "2", key: "13squh" }],
    ["path", { d: "M2 2h20", key: "1ennik" }]
  ]
}, Dv = Y(Iv);
const Rv = {
  name: "arrow-down-wide-narrow",
  size: 24,
  node: [
    ["path", { d: "m3 16 4 4 4-4", key: "1co6wj" }],
    ["path", { d: "M7 20V4", key: "1yoxec" }],
    ["path", { d: "M11 4h10", key: "1w87gc" }],
    ["path", { d: "M11 8h7", key: "djye34" }],
    ["path", { d: "M11 12h4", key: "q8tih4" }]
  ],
  aliases: ["sort-desc"]
}, Nv = Y(Rv);
const Bv = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
}, Vv = Y(Bv);
const Fv = {
  name: "arrow-left-right",
  size: 24,
  node: [
    ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
    ["path", { d: "M4 7h16", key: "6tx8e3" }],
    ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
    ["path", { d: "M20 17H4", key: "h6l3hr" }]
  ]
}, qv = Y(Fv);
const Hv = {
  name: "arrow-left",
  size: 24,
  node: [
    ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
    ["path", { d: "M19 12H5", key: "x3x0zl" }]
  ]
}, $d = Y(Hv);
const Uv = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
}, ll = Y(Uv);
const Wv = {
  name: "arrow-up-right",
  size: 24,
  node: [
    ["path", { d: "M7 7h10v10", key: "1tivn9" }],
    ["path", { d: "M7 17 17 7", key: "1vkiza" }]
  ]
}, Ji = Y(Wv);
const Kv = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
}, Gv = Y(Kv);
const Xv = {
  name: "boxes",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z",
        key: "1qlbk4"
      }
    ],
    ["path", { d: "m7 16.5-4.74-2.85", key: "1o9zyk" }],
    ["path", { d: "m7 16.5 5-3", key: "va8pkn" }],
    ["path", { d: "M7 16.5v5.17", key: "jnp8gn" }],
    [
      "path",
      {
        d: "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z",
        key: "5rf302"
      }
    ],
    ["path", { d: "m17 16.5-5-3", key: "8arw3v" }],
    ["path", { d: "m17 16.5 4.74-2.85", key: "8rfmw" }],
    ["path", { d: "M17 16.5v5.17", key: "k6z78m" }],
    [
      "path",
      {
        d: "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z",
        key: "l0qva1"
      }
    ],
    ["path", { d: "M12 8 7.26 5.15", key: "1vbdud" }],
    ["path", { d: "m12 8 4.74-2.85", key: "3rx089" }],
    ["path", { d: "M12 13.5V8", key: "1io7kd" }]
  ]
}, Zv = Y(Xv);
const Yv = {
  name: "bring-to-front",
  size: 24,
  node: [
    ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "2", key: "yj20xf" }],
    ["path", { d: "M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2", key: "1ltk23" }],
    ["path", { d: "M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2", key: "1q24h9" }]
  ]
}, Jv = Y(Yv);
const Qv = {
  name: "brush",
  size: 24,
  node: [
    ["path", { d: "m11 10 3 3", key: "fzmg1i" }],
    [
      "path",
      {
        d: "M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z",
        key: "p4q2r7"
      }
    ],
    ["path", { d: "M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031", key: "wy6l02" }]
  ]
}, em = Y(Qv);
const tm = {
  name: "chart-column-increasing",
  size: 24,
  node: [
    ["path", { d: "M13 17V9", key: "1fwyjl" }],
    ["path", { d: "M18 17V5", key: "sfb6ij" }],
    ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
    ["path", { d: "M8 17v-3", key: "17ska0" }]
  ],
  aliases: ["bar-chart-4"]
}, cl = Y(tm);
const nm = {
  name: "check-check",
  size: 24,
  node: [
    ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
    ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
  ]
}, om = Y(nm);
const sm = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
}, Qi = Y(sm);
const am = {
  name: "chevron-down",
  size: 24,
  node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
}, er = Y(am);
const im = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
}, Md = Y(im);
const rm = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
}, Eo = Y(rm);
const lm = {
  name: "chevrons-down",
  size: 24,
  node: [
    ["path", { d: "m7 6 5 5 5-5", key: "1lc07p" }],
    ["path", { d: "m7 13 5 5 5-5", key: "1d48rs" }]
  ]
}, cm = Y(lm);
const um = {
  name: "chevrons-left-right",
  size: 24,
  node: [
    ["path", { d: "m9 7-5 5 5 5", key: "j5w590" }],
    ["path", { d: "m15 7 5 5-5 5", key: "1bl6da" }]
  ]
}, dm = Y(um);
const fm = {
  name: "chevrons-up",
  size: 24,
  node: [
    ["path", { d: "m17 11-5-5-5 5", key: "e8nh98" }],
    ["path", { d: "m17 18-5-5-5 5", key: "2avn1x" }]
  ]
}, hm = Y(fm);
const pm = {
  name: "circle",
  size: 24,
  node: [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]]
}, vm = Y(pm);
const mm = {
  name: "cloud-check",
  size: 24,
  node: [
    ["path", { d: "m17 15-5.5 5.5L9 18", key: "15q87x" }],
    ["path", { d: "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327", key: "1xtj56" }]
  ]
}, gm = Y(mm);
const ym = {
  name: "cloud-off",
  size: 24,
  node: [
    [
      "path",
      { d: "M10.94 5.274A7 7 0 0 1 15.71 10h1.79a4.5 4.5 0 0 1 4.222 6.057", key: "1uxyv8" }
    ],
    ["path", { d: "M18.796 18.81A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.79 5.78", key: "99tcn7" }],
    ["path", { d: "m2 2 20 20", key: "1ooewy" }]
  ]
}, bm = Y(ym);
const wm = {
  name: "cloud",
  size: 24,
  node: [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9", key: "1dankx" }]]
}, km = Y(wm);
const xm = {
  name: "columns-2",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M12 3v18", key: "108xh3" }]
  ],
  aliases: ["columns"]
}, _d = Y(xm);
const $m = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
}, ka = Y($m);
const Mm = {
  name: "corner-down-right",
  size: 24,
  node: [
    ["path", { d: "m15 10 5 5-5 5", key: "qqa56n" }],
    ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12", key: "z08zvw" }]
  ]
}, _m = Y(Mm);
const Cm = {
  name: "corner-left-up",
  size: 24,
  node: [
    ["path", { d: "M14 9 9 4 4 9", key: "1af5af" }],
    ["path", { d: "M20 20h-7a4 4 0 0 1-4-4V4", key: "1blwi3" }]
  ]
}, zm = Y(Cm);
const Sm = {
  name: "credit-card",
  size: 24,
  node: [
    ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2", key: "ynyp8z" }],
    ["line", { x1: "2", x2: "22", y1: "10", y2: "10", key: "1b3vmo" }],
    ["path", { d: "M6 14h2", key: "mk7k0u" }]
  ]
}, Em = Y(Sm);
const Om = {
  name: "crop",
  size: 24,
  node: [
    ["path", { d: "M6 2v14a2 2 0 0 0 2 2h14", key: "ron5a4" }],
    ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2", key: "7s9ehn" }]
  ]
}, jm = Y(Om);
const Am = {
  name: "diamond",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z",
        key: "1tpxz2"
      }
    ]
  ]
}, Lm = Y(Am);
const Tm = {
  name: "download",
  size: 24,
  node: [
    ["path", { d: "M12 15V3", key: "m9g1x1" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
    ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
  ]
}, Oo = Y(Tm);
const Pm = {
  name: "droplets",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05",
        key: "1y4i2v"
      }
    ],
    [
      "path",
      {
        d: "M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97",
        key: "6i0rpb"
      }
    ]
  ]
}, Im = Y(Pm);
const Dm = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
}, Cd = Y(Dm);
const Rm = {
  name: "eraser",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21",
        key: "g5wo59"
      }
    ],
    ["path", { d: "m5.082 11.09 8.828 8.828", key: "1wx5vj" }]
  ]
}, Nm = Y(Rm);
const Bm = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
}, zd = Y(Bm);
const Vm = {
  name: "eye-off",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49",
        key: "sschsj"
      }
    ],
    ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
    [
      "path",
      {
        d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
        key: "13bj9a"
      }
    ],
    ["path", { d: "m2 2 20 20", key: "1ooewy" }]
  ]
}, Sd = Y(Vm);
const Fm = {
  name: "eye",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
        key: "1nclc0"
      }
    ],
    ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
  ]
}, Ed = Y(Fm);
const qm = {
  name: "file-box",
  size: 24,
  node: [
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    [
      "path",
      {
        d: "M14.692 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.804",
        key: "2jnu99"
      }
    ],
    ["path", { d: "M2.264 13.752 7 16.5l4.737-2.748", key: "t73mg3" }],
    [
      "path",
      {
        d: "M2.995 13.014A2 2 0 0 0 2 14.744v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 12 18.26v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z",
        key: "16ed4v"
      }
    ],
    ["path", { d: "M7 16.5V22", key: "1i1gou" }]
  ]
}, Hm = Y(qm);
const Um = {
  name: "file-chart-column",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M8 18v-1", key: "zg0ygc" }],
    ["path", { d: "M12 18v-6", key: "17g6i2" }],
    ["path", { d: "M16 18v-3", key: "j5jt4h" }]
  ],
  aliases: ["file-bar-chart-2"]
}, Wm = Y(Um);
const Km = {
  name: "file-code-corner",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35",
        key: "1wthlu"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "m5 16-3 3 3 3", key: "331omg" }],
    ["path", { d: "m9 22 3-3-3-3", key: "lsp7cz" }]
  ],
  aliases: ["file-code-2"]
}, Gm = Y(Km);
const Xm = {
  name: "file-exclamation-point",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M12 9v4", key: "juzpu7" }],
    ["path", { d: "M12 17h.01", key: "p32p05" }]
  ],
  aliases: ["file-warning"]
}, Od = Y(Xm);
const Zm = {
  name: "file-image",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["circle", { cx: "10", cy: "12", r: "2", key: "737tya" }],
    ["path", { d: "m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22", key: "wt3hpn" }]
  ]
}, Ym = Y(Zm);
const Jm = {
  name: "file-up",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M12 12v6", key: "3ahymv" }],
    ["path", { d: "m15 15-3-3-3 3", key: "15xj92" }]
  ]
}, Qm = Y(Jm);
const e6 = {
  name: "file",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }]
  ]
}, t6 = Y(e6);
const n6 = {
  name: "files",
  size: 24,
  node: [
    ["path", { d: "M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8", key: "14sh0y" }],
    [
      "path",
      {
        d: "M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z",
        key: "1970lx"
      }
    ],
    ["path", { d: "M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1", key: "l4dndm" }]
  ]
}, o6 = Y(n6);
const s6 = {
  name: "folder-open",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
        key: "usdka0"
      }
    ]
  ]
}, jd = Y(s6);
const a6 = {
  name: "folder",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
        key: "1kt360"
      }
    ]
  ]
}, i6 = Y(a6);
const r6 = {
  name: "frame",
  size: 24,
  node: [
    ["line", { x1: "22", x2: "2", y1: "6", y2: "6", key: "15w7dq" }],
    ["line", { x1: "22", x2: "2", y1: "18", y2: "18", key: "1ip48p" }],
    ["line", { x1: "6", x2: "6", y1: "2", y2: "22", key: "a2lnyx" }],
    ["line", { x1: "18", x2: "18", y1: "2", y2: "22", key: "8vb6jd" }]
  ]
}, tr = Y(r6);
const l6 = {
  name: "gallery-horizontal-end",
  size: 24,
  node: [
    ["path", { d: "M2 7v10", key: "a2pl2d" }],
    ["path", { d: "M6 5v14", key: "1kq3d7" }],
    ["rect", { width: "12", height: "18", x: "10", y: "3", rx: "2", key: "13i7bc" }]
  ]
}, c6 = Y(l6);
const u6 = {
  name: "grid-2x2",
  size: 24,
  node: [
    ["path", { d: "M12 3v18", key: "108xh3" }],
    ["path", { d: "M3 12h18", key: "1i2n21" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ],
  aliases: ["grid-2-x-2"]
}, Ad = Y(u6);
const d6 = {
  name: "grid-3x3",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M3 15h18", key: "5xshup" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }],
    ["path", { d: "M15 3v18", key: "14nvp0" }]
  ],
  aliases: ["grid", "grid-3-x-3"]
}, f6 = Y(d6);
const h6 = {
  name: "hand",
  size: 24,
  node: [
    ["path", { d: "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2", key: "9oxfbm" }],
    ["path", { d: "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2", key: "xd57qx" }],
    ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8", key: "1ej2ej" }],
    [
      "path",
      {
        d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
        key: "1s1gnw"
      }
    ]
  ]
}, xc = Y(h6);
const p6 = {
  name: "image",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
    ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
    ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
  ]
}, Vs = Y(p6);
const v6 = {
  name: "keyboard",
  size: 24,
  node: [
    ["path", { d: "M10 8h.01", key: "1r9ogq" }],
    ["path", { d: "M12 12h.01", key: "1mp3jc" }],
    ["path", { d: "M14 8h.01", key: "1primd" }],
    ["path", { d: "M16 12h.01", key: "1l6xoz" }],
    ["path", { d: "M18 8h.01", key: "emo2bl" }],
    ["path", { d: "M6 8h.01", key: "x9i8wu" }],
    ["path", { d: "M7 16h10", key: "wp8him" }],
    ["path", { d: "M8 12h.01", key: "czm47f" }],
    ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2", key: "18n3k1" }]
  ]
}, m6 = Y(v6);
const g6 = {
  name: "lasso",
  size: 24,
  node: [
    ["path", { d: "M3.704 14.467a10 8 0 1 1 3.115 2.375", key: "wxgc5m" }],
    ["path", { d: "M7 22a5 5 0 0 1-2-3.994", key: "1xp6a4" }],
    ["circle", { cx: "5", cy: "16", r: "2", key: "18csp3" }]
  ]
}, y6 = Y(g6);
const b6 = {
  name: "layout-grid",
  size: 24,
  node: [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
    ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
  ]
}, w6 = Y(b6);
const k6 = {
  name: "layout-template",
  size: 24,
  node: [
    ["rect", { width: "18", height: "7", x: "3", y: "3", rx: "1", key: "f1a2em" }],
    ["rect", { width: "9", height: "7", x: "3", y: "14", rx: "1", key: "jqznyg" }],
    ["rect", { width: "5", height: "7", x: "16", y: "14", rx: "1", key: "q5h2i8" }]
  ]
}, Ld = Y(k6);
const x6 = {
  name: "letter-b",
  size: 24,
  node: [
    [
      "path",
      { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
    ]
  ],
  aliases: ["bold"]
}, Td = Y(x6);
const $6 = {
  name: "letter-h",
  size: 24,
  node: [
    ["path", { d: "M18 20V4", key: "o2hl4u" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["path", { d: "M6 20V4", key: "1w1bmo" }]
  ],
  aliases: ["heading"]
}, M6 = Y($6);
const _6 = {
  name: "link-broken",
  size: 24,
  node: [
    ["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13", key: "ql50fw" }],
    ["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11", key: "sxqmtf" }],
    ["path", { d: "M17 20v2", key: "1rnc9c" }],
    ["path", { d: "M2 7h2", key: "asdhe0" }],
    ["path", { d: "M20 17h2", key: "1fpfkl" }],
    ["path", { d: "M7 2v2", key: "1i4yhu" }]
  ],
  aliases: ["unlink"]
}, C6 = Y(_6);
const z6 = {
  name: "link",
  size: 24,
  node: [
    ["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13", key: "ql50fw" }],
    ["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11", key: "sxqmtf" }],
    ["path", { d: "m9 15 6-6", key: "1ygkhp" }]
  ]
}, S6 = Y(z6);
const E6 = {
  name: "list-plus",
  size: 24,
  node: [
    ["path", { d: "M16 5H3", key: "m91uny" }],
    ["path", { d: "M11 12H3", key: "51ecnj" }],
    ["path", { d: "M16 19H3", key: "zzsher" }],
    ["path", { d: "M18 9v6", key: "1twb98" }],
    ["path", { d: "M21 12h-6", key: "bt1uis" }]
  ]
}, Pd = Y(E6);
const O6 = {
  name: "loader-circle",
  size: 24,
  node: [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]],
  aliases: ["loader-2"]
}, nr = Y(O6);
const j6 = {
  name: "lock-keyhole-open",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { width: "18", height: "12", x: "3", y: "10", rx: "2", key: "l0tzu3" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 9.33-2.5", key: "car5b7" }]
  ],
  aliases: ["unlock-keyhole"]
}, A6 = Y(j6);
const L6 = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
}, xa = Y(L6);
const T6 = {
  name: "map",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z",
        key: "169xi5"
      }
    ],
    ["path", { d: "M15 5.764v15", key: "1pn4in" }],
    ["path", { d: "M9 3.236v15", key: "1uimfh" }]
  ]
}, P6 = Y(T6);
const I6 = {
  name: "maximize",
  size: 24,
  node: [
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
    ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
    ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
    ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]
  ]
}, Id = Y(I6);
const D6 = {
  name: "message-circle-plus",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
        key: "1sd12s"
      }
    ],
    ["path", { d: "M8 12h8", key: "1wcyev" }],
    ["path", { d: "M12 8v8", key: "napkw2" }]
  ]
}, R6 = Y(D6);
const N6 = {
  name: "message-circle",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
        key: "1sd12s"
      }
    ]
  ]
}, ul = Y(N6);
const B6 = {
  name: "messages-square",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
        key: "1n2ejm"
      }
    ],
    [
      "path",
      {
        d: "M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1",
        key: "1qfcsi"
      }
    ]
  ]
}, V6 = Y(B6);
const F6 = {
  name: "minus",
  size: 24,
  node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
}, ta = Y(F6);
const q6 = {
  name: "monitor-play",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M15.033 9.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56V7.648a.645.645 0 0 1 .967-.56z",
        key: "vbtd3f"
      }
    ],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["rect", { x: "2", y: "3", width: "20", height: "14", rx: "2", key: "x3v2xh" }]
  ]
}, H6 = Y(q6);
const U6 = {
  name: "mouse-pointer-2",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z",
        key: "ptkub"
      }
    ]
  ]
}, or = Y(U6);
const W6 = {
  name: "network",
  size: 24,
  node: [
    ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
    ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
    ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
    ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
    ["path", { d: "M12 12V8", key: "2874zd" }]
  ]
}, K6 = Y(W6);
const G6 = {
  name: "paint-bucket",
  size: 24,
  node: [
    ["path", { d: "M11 7 6 2", key: "1jwth8" }],
    ["path", { d: "M18.992 12H2.041", key: "xw1gg" }],
    [
      "path",
      {
        d: "M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595",
        key: "1nkol4"
      }
    ],
    [
      "path",
      {
        d: "m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33",
        key: "1nk1rd"
      }
    ]
  ]
}, X6 = Y(G6);
const Z6 = {
  name: "palette",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
        key: "e79jfc"
      }
    ],
    ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
    ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
    ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
    ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }]
  ]
}, Dd = Y(Z6);
const Y6 = {
  name: "panel-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }]
  ],
  aliases: ["sidebar"]
}, J6 = Y(Y6);
const Q6 = {
  name: "panel-right",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M15 3v18", key: "14nvp0" }]
  ]
}, Rd = Y(Q6);
const e8 = {
  name: "panels-top-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M9 21V9", key: "1oto5p" }]
  ],
  aliases: ["layout"]
}, t8 = Y(e8);
const n8 = {
  name: "pause",
  size: 24,
  node: [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
  ]
}, dl = Y(n8);
const o8 = {
  name: "pen-line",
  size: 24,
  node: [
    ["path", { d: "M13 21h8", key: "1jsn5i" }],
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
        key: "1a8usu"
      }
    ]
  ],
  aliases: ["edit-3"]
}, s8 = Y(o8);
const a8 = {
  name: "pencil-line",
  size: 24,
  node: [
    ["path", { d: "M13 21h8", key: "1jsn5i" }],
    ["path", { d: "m15 5 4 4", key: "1mk7zo" }],
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
        key: "1a8usu"
      }
    ]
  ]
}, Nd = Y(a8);
const i8 = {
  name: "play",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
        key: "10ikf1"
      }
    ]
  ]
}, na = Y(i8);
const r8 = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
}, Hn = Y(r8);
const l8 = {
  name: "radio",
  size: 24,
  node: [
    ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
    ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
    ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
    ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
    ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
  ]
}, tu = Y(l8);
const c8 = {
  name: "redo-2",
  size: 24,
  node: [
    ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
    ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13", key: "130331" }]
  ]
}, $c = Y(c8);
const u8 = {
  name: "refresh-cw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
    ["path", { d: "M8 16H3v5", key: "1cv678" }]
  ]
}, fl = Y(u8);
const d8 = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
}, Bd = Y(d8);
const f8 = {
  name: "rotate-ccw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
  ]
}, jo = Y(f8);
const h8 = {
  name: "rotate-cw",
  size: 24,
  node: [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
  ]
}, p8 = Y(h8);
const v8 = {
  name: "save",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
        key: "1c8476"
      }
    ],
    ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
    ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]
  ]
}, Vd = Y(v8);
const m8 = {
  name: "scan",
  size: 24,
  node: [
    ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
    ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
    ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
    ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }]
  ]
}, Mc = Y(m8);
const g8 = {
  name: "screen-share-off",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m22 3-5 5", key: "12jva0" }],
    ["path", { d: "m17 3 5 5", key: "k36vhe" }]
  ]
}, y8 = Y(g8);
const b8 = {
  name: "screen-share",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m17 8 5-5", key: "fqif7o" }],
    ["path", { d: "M17 3h5v5", key: "1o3tu8" }]
  ]
}, w8 = Y(b8);
const k8 = {
  name: "search",
  size: 24,
  node: [
    ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
  ]
}, Ro = Y(k8);
const x8 = {
  name: "send-to-back",
  size: 24,
  node: [
    ["rect", { x: "14", y: "14", width: "8", height: "8", rx: "2", key: "1b0bso" }],
    ["rect", { x: "2", y: "2", width: "8", height: "8", rx: "2", key: "1x09vl" }],
    ["path", { d: "M7 14v1a2 2 0 0 0 2 2h1", key: "pao6x6" }],
    ["path", { d: "M14 7h1a2 2 0 0 1 2 2v1", key: "19tdru" }]
  ]
}, $8 = Y(x8);
const M8 = {
  name: "shapes",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z",
        key: "1bo67w"
      }
    ],
    ["rect", { x: "3", y: "14", width: "7", height: "7", rx: "1", key: "1bkyp8" }],
    ["circle", { cx: "17.5", cy: "17.5", r: "3.5", key: "w3z12y" }]
  ]
}, Fd = Y(M8);
const _8 = {
  name: "shield-check",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        key: "oel41y"
      }
    ],
    ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
  ]
}, C8 = Y(_8);
const z8 = {
  name: "shield",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        key: "oel41y"
      }
    ]
  ]
}, S8 = Y(z8);
const E8 = {
  name: "sliders-horizontal",
  size: 24,
  node: [
    ["path", { d: "M10 5H3", key: "1qgfaw" }],
    ["path", { d: "M12 19H3", key: "yhmn1j" }],
    ["path", { d: "M14 3v4", key: "1sua03" }],
    ["path", { d: "M16 17v4", key: "1q0r14" }],
    ["path", { d: "M21 12h-9", key: "1o4lsq" }],
    ["path", { d: "M21 19h-5", key: "1rlt1p" }],
    ["path", { d: "M21 5h-7", key: "1oszz2" }],
    ["path", { d: "M8 10v4", key: "tgpxqk" }],
    ["path", { d: "M8 12H3", key: "a7s4jb" }]
  ]
}, O8 = Y(E8);
const j8 = {
  name: "sparkles",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
        key: "1s2grr"
      }
    ],
    ["path", { d: "M20 2v4", key: "1rf3ol" }],
    ["path", { d: "M22 4h-4", key: "gwowj6" }],
    ["circle", { cx: "4", cy: "20", r: "2", key: "6kqj1y" }]
  ],
  aliases: ["stars"]
}, pi = Y(j8);
const A8 = {
  name: "square-axis-dashed-horizontal",
  size: 24,
  node: [
    ["path", { d: "M10 12H8", key: "s88cx1" }],
    ["path", { d: "M16 12h-2", key: "10asgb" }],
    ["path", { d: "M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3", key: "14rx03" }],
    ["path", { d: "M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3", key: "14bfxa" }],
    ["path", { d: "M22 12h-2", key: "14jgyd" }],
    ["path", { d: "M4 12H2", key: "rhcxmi" }]
  ],
  aliases: ["flip-vertical", "square-centerline-dashed-vertical"]
}, L8 = Y(A8);
const T8 = {
  name: "square-axis-dashed-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 14v2", key: "8jcxud" }],
    ["path", { d: "M12 20v2", key: "1lh1kg" }],
    ["path", { d: "M12 2v2", key: "tus03m" }],
    ["path", { d: "M12 8v2", key: "1woqiv" }],
    ["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3", key: "saxlbk" }],
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3", key: "l2me9w" }]
  ],
  aliases: ["flip-horizontal", "square-centerline-dashed-horizontal"]
}, P8 = Y(T8);
const I8 = {
  name: "square-axis-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3", key: "saxlbk" }],
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3", key: "l2me9w" }]
  ],
  aliases: ["square-split-horizontal", "split-square-horizontal"]
}, D8 = Y(I8);
const R8 = {
  name: "square-check-big",
  size: 24,
  node: [
    [
      "path",
      { d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344", key: "2acyp4" }
    ],
    ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
  ],
  aliases: ["check-square"]
}, qd = Y(R8);
const N8 = {
  name: "square-dashed",
  size: 24,
  node: [
    ["path", { d: "M5 3a2 2 0 0 0-2 2", key: "y57alp" }],
    ["path", { d: "M19 3a2 2 0 0 1 2 2", key: "18rm91" }],
    ["path", { d: "M21 19a2 2 0 0 1-2 2", key: "1j7049" }],
    ["path", { d: "M5 21a2 2 0 0 1-2-2", key: "sbafld" }],
    ["path", { d: "M9 3h1", key: "1yesri" }],
    ["path", { d: "M9 21h1", key: "15o7lz" }],
    ["path", { d: "M14 3h1", key: "1ec4yj" }],
    ["path", { d: "M14 21h1", key: "v9vybs" }],
    ["path", { d: "M3 9v1", key: "1r0deq" }],
    ["path", { d: "M21 9v1", key: "mxsmne" }],
    ["path", { d: "M3 14v1", key: "vnatye" }],
    ["path", { d: "M21 14v1", key: "169vum" }]
  ],
  aliases: ["box-select"]
}, Hd = Y(N8);
const B8 = {
  name: "square",
  size: 24,
  node: [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]]
}, ms = Y(B8);
const V8 = {
  name: "sticky-note",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z",
        key: "1dfntj"
      }
    ],
    ["path", { d: "M15 3v5a1 1 0 0 0 1 1h5", key: "6s6qgf" }]
  ]
}, F8 = Y(V8);
const q8 = {
  name: "sun-medium",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
    ["path", { d: "M12 3v1", key: "1asbbs" }],
    ["path", { d: "M12 20v1", key: "1wcdkc" }],
    ["path", { d: "M3 12h1", key: "lp3yf2" }],
    ["path", { d: "M20 12h1", key: "1vloll" }],
    ["path", { d: "m18.364 5.636-.707.707", key: "1hakh0" }],
    ["path", { d: "m6.343 17.657-.707.707", key: "18m9nf" }],
    ["path", { d: "m5.636 5.636.707.707", key: "1xv1c5" }],
    ["path", { d: "m17.657 17.657.707.707", key: "vl76zb" }]
  ]
}, H8 = Y(q8);
const U8 = {
  name: "thumbs-up",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88",
        key: "txridt"
      }
    ],
    ["path", { d: "M7 10v12", key: "1qc93n" }]
  ]
}, hl = Y(U8);
const W8 = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
}, Ud = Y(W8);
const K8 = {
  name: "trash",
  size: 24,
  node: [
    ["path", { d: "M10 11v6", key: "nco0om" }],
    ["path", { d: "M14 11v6", key: "outv1u" }],
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
    ["path", { d: "M3 6h18", key: "d0wm0j" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
  ],
  aliases: ["trash-2"]
}, us = Y(K8);
const G8 = {
  name: "type",
  size: 24,
  node: [
    ["path", { d: "M12 4v16", key: "1654pz" }],
    ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }],
    ["path", { d: "M9 20h6", key: "s66wpe" }]
  ]
}, Wd = Y(G8);
const X8 = {
  name: "undo-2",
  size: 24,
  node: [
    ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11", key: "1hiwst" }]
  ]
}, sr = Y(X8);
const Z8 = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
}, Y8 = Y(Z8);
const J8 = {
  name: "user-round-plus",
  size: 24,
  node: [
    ["path", { d: "M2 21a8 8 0 0 1 13.292-6", key: "bjp14o" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M19 16v6", key: "tddt3s" }],
    ["path", { d: "M22 19h-6", key: "vcuq98" }]
  ],
  aliases: ["user-plus-2"]
}, Q8 = Y(J8);
const eg = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
}, tg = Y(eg);
const ng = {
  name: "users-round",
  size: 24,
  node: [
    ["path", { d: "M18 21a8 8 0 0 0-16 0", key: "3ypg7q" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3", key: "10s06x" }]
  ],
  aliases: ["users-2"]
}, og = Y(ng);
const sg = {
  name: "users",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
    ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
  ]
}, ag = Y(sg);
const ig = {
  name: "wand-sparkles",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
        key: "ul74o6"
      }
    ],
    ["path", { d: "m14 7 3 3", key: "1r5n42" }],
    ["path", { d: "M5 6v4", key: "ilb8ba" }],
    ["path", { d: "M19 14v4", key: "blhpug" }],
    ["path", { d: "M10 2v2", key: "7u0qdc" }],
    ["path", { d: "M7 8H3", key: "zfb6yr" }],
    ["path", { d: "M21 16h-4", key: "1cnmox" }],
    ["path", { d: "M11 3H9", key: "1obp7u" }]
  ],
  aliases: ["wand-2"]
}, Kd = Y(ig);
const rg = {
  name: "waypoints",
  size: 24,
  node: [
    ["path", { d: "m10.586 5.414-5.172 5.172", key: "4mc350" }],
    ["path", { d: "m18.586 13.414-5.172 5.172", key: "8c96vv" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["circle", { cx: "12", cy: "20", r: "2", key: "144qzu" }],
    ["circle", { cx: "12", cy: "4", r: "2", key: "muu5ef" }],
    ["circle", { cx: "20", cy: "12", r: "2", key: "1xzzfp" }],
    ["circle", { cx: "4", cy: "12", r: "2", key: "1hvhnz" }]
  ]
}, pl = Y(rg);
const lg = {
  name: "workflow",
  size: 24,
  node: [
    ["rect", { width: "8", height: "8", x: "3", y: "3", rx: "2", key: "by2w9f" }],
    ["path", { d: "M7 11v4a2 2 0 0 0 2 2h4", key: "xkn7yn" }],
    ["rect", { width: "8", height: "8", x: "13", y: "13", rx: "2", key: "1cgmvn" }]
  ]
}, cg = Y(lg);
const ug = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
}, _t = Y(ug);
function dg(e, t = "") {
  return (e === "bookings" ? "calendar/bookings" : e) + (t ? "/" + t : "");
}
function Sr(e) {
  if (typeof e != "string" || !e) return null;
  try {
    const t = new URL(e, location.href);
    if (t.protocol === location.protocol && t.origin === location.origin && !t.username && !t.password)
      return t;
  } catch {
  }
  return null;
}
function Ta(e, t = "", n = !1) {
  const o = new CustomEvent("wp:navigate", {
    detail: { app: e, path: String(t || "").replace(/^\/+/, ""), replace: n },
    cancelable: !0
  });
  if (window.dispatchEvent(o)) {
    const s = "#/" + dg(e, o.detail.path);
    n ? location.replace(s) : location.hash = s;
  }
}
function cn(e) {
  return typeof e != "string" && !Number.isSafeInteger(e) ? "" : /^[1-9]\d{0,18}$/.test(e) ? String(e) : "";
}
function fg(e) {
  return typeof e != "string" ? "" : /\.(?:drawio(?:\.svg)?|vsdx|graphml)$/i.test(e) ? "diagrams" : /\.(?:png|jpe?g|webp)$/i.test(e) ? "photoeditor" : /\.osboard$/i.test(e) ? "whiteboards" : "";
}
function oa(e) {
  return d(e === "diagrams" ? "Diagrammen" : e === "photoeditor" ? "Fotobewerker" : "Whiteboards");
}
const hg = (e) => "/remote.php/" + e;
function Gd(e, t) {
  return _c(t), Xd() + hg(e);
}
function pg(e, t, n) {
  const o = { ocsVersion: 2 };
  _c(o);
  const s = o.ocsVersion === 1 ? 1 : 2;
  return Xd() + "/ocs/v" + s + ".php" + vl(e, t, n);
}
function vl(e, t, n) {
  const o = { escape: !0, ...n || {} }, s = function(a, i) {
    return i = i || {}, a.replace(/{([^{}]*)}/g, function(r, c) {
      const f = i[c];
      return o.escape ? encodeURIComponent(typeof f == "string" || typeof f == "number" ? f.toString() : r) : typeof f == "string" || typeof f == "number" ? f.toString() : r;
    });
  };
  return e.charAt(0) !== "/" && (e = "/" + e), s(e, t || {});
}
function gs(e, t, n) {
  const o = { noRewrite: !1, ...n || {} };
  _c(o);
  const s = n?.baseURL ?? Zd();
  return !o.noRewrite && typeof window < "u" && window.OC?.config?.modRewriteWorking === !0 ? s + vl(e, t, n) : s + "/index.php" + vl(e, t, n);
}
function Xd() {
  return Yd(), window.location.protocol + "//" + window.location.host + Zd();
}
function Zd() {
  Yd();
  let e = window._oc_webroot;
  if (typeof e > "u") {
    e = location.pathname;
    const t = e.indexOf("/index.php/");
    if (t !== -1)
      e = e.slice(0, t);
    else {
      const n = e.indexOf("/", 1);
      e = e.slice(0, n > 0 ? n : void 0);
    }
  }
  return e;
}
function Yd() {
  if (typeof window > "u")
    throw new Error("This function is only available in a DOM environment");
}
function _c(e) {
  if (typeof window > "u" && !e?.baseURL)
    throw new Error("This function requires baseURL option to be provided in non-DOM environments");
}
function Jd(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var Er, nu;
function Qd() {
  return nu || (nu = 1, Er = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...t) => console.error("SEMVER", ...t) : () => {
  }), Er;
}
var Or, ou;
function ef() {
  if (ou) return Or;
  ou = 1;
  const e = "2.0.0", t = 256, n = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
  9007199254740991, o = 16, s = t - 6;
  return Or = {
    MAX_LENGTH: t,
    MAX_SAFE_COMPONENT_LENGTH: o,
    MAX_SAFE_BUILD_LENGTH: s,
    MAX_SAFE_INTEGER: n,
    WHITESPACE_CHARACTERS: [
      "	",
      `
`,
      "\v",
      "\f",
      "\r",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      " ",
      "\u2028",
      "\u2029",
      " ",
      " ",
      "　",
      "\uFEFF"
    ],
    RELEASE_TYPES: [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ],
    SEMVER_SPEC_VERSION: e,
    FLAG_INCLUDE_PRERELEASE: 1,
    FLAG_LOOSE: 2
  }, Or;
}
var Pa = { exports: {} }, su;
function vg() {
  return su || (su = 1, (function(e, t) {
    const {
      MAX_SAFE_COMPONENT_LENGTH: n,
      MAX_SAFE_BUILD_LENGTH: o,
      MAX_LENGTH: s
    } = ef(), a = Qd();
    t = e.exports = {};
    const i = t.re = [], r = t.safeRe = [], c = t.src = [], f = t.safeSrc = [], u = t.t = {};
    let h = 0;
    const p = "[a-zA-Z0-9-]", v = [
      ["\\s", 1],
      ["\\d", s],
      [p, o]
    ], m = (w) => {
      for (const [k, x] of v)
        w = w.split(`${k}*`).join(`${k}{0,${x}}`).split(`${k}+`).join(`${k}{1,${x}}`);
      return w;
    }, g = (w, k, x) => {
      const _ = m(k), z = h++;
      a(w, z, k), u[w] = z, c[z] = k, f[z] = _, i[z] = new RegExp(k, x ? "g" : void 0), r[z] = new RegExp(_, x ? "g" : void 0);
    };
    g("NUMERICIDENTIFIER", "0|[1-9]\\d*"), g("NUMERICIDENTIFIERLOOSE", "\\d+"), g("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), g("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), g("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), g("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), g("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), g("BUILDIDENTIFIER", `${p}+`), g("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), g("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), g("FULL", `^${c[u.FULLPLAIN]}$`), g("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), g("LOOSE", `^${c[u.LOOSEPLAIN]}$`), g("GTLT", "((?:<|>)?=?)"), g("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), g("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), g("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), g("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), g("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), g("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), g("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), g("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), g("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), g("COERCERTL", c[u.COERCE], !0), g("COERCERTLFULL", c[u.COERCEFULL], !0), g("LONETILDE", "(?:~>?)"), g("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", g("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), g("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), g("LONECARET", "(?:\\^)"), g("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", g("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), g("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), g("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), g("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), g("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", g("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), g("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), g("STAR", "(<|>)?=?\\s*\\*"), g("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), g("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  })(Pa, Pa.exports)), Pa.exports;
}
var jr, au;
function mg() {
  if (au) return jr;
  au = 1;
  const e = Object.freeze({ loose: !0 }), t = Object.freeze({});
  return jr = (o) => o ? typeof o != "object" ? e : o : t, jr;
}
var Ar, iu;
function gg() {
  if (iu) return Ar;
  iu = 1;
  const e = /^[0-9]+$/, t = (o, s) => {
    if (typeof o == "number" && typeof s == "number")
      return o === s ? 0 : o < s ? -1 : 1;
    const a = e.test(o), i = e.test(s);
    return a && i && (o = +o, s = +s), o === s ? 0 : a && !i ? -1 : i && !a ? 1 : o < s ? -1 : 1;
  };
  return Ar = {
    compareIdentifiers: t,
    rcompareIdentifiers: (o, s) => t(s, o)
  }, Ar;
}
var Lr, ru;
function tf() {
  if (ru) return Lr;
  ru = 1;
  const e = Qd(), { MAX_LENGTH: t, MAX_SAFE_INTEGER: n } = ef(), { safeRe: o, t: s } = vg(), a = mg(), { compareIdentifiers: i } = gg(), r = (f, u) => {
    const h = u.split(".");
    if (h.length > f.length)
      return !1;
    for (let p = 0; p < h.length; p++)
      if (i(f[p], h[p]) !== 0)
        return !1;
    return !0;
  };
  class c {
    constructor(u, h) {
      if (h = a(h), u instanceof c) {
        if (u.loose === !!h.loose && u.includePrerelease === !!h.includePrerelease)
          return u;
        u = u.version;
      } else if (typeof u != "string")
        throw new TypeError(`Invalid version. Must be a string. Got type "${typeof u}".`);
      if (u.length > t)
        throw new TypeError(
          `version is longer than ${t} characters`
        );
      e("SemVer", u, h), this.options = h, this.loose = !!h.loose, this.includePrerelease = !!h.includePrerelease;
      const p = u.trim().match(h.loose ? o[s.LOOSE] : o[s.FULL]);
      if (!p)
        throw new TypeError(`Invalid Version: ${u}`);
      if (this.raw = u, this.major = +p[1], this.minor = +p[2], this.patch = +p[3], this.major > n || this.major < 0)
        throw new TypeError("Invalid major version");
      if (this.minor > n || this.minor < 0)
        throw new TypeError("Invalid minor version");
      if (this.patch > n || this.patch < 0)
        throw new TypeError("Invalid patch version");
      p[4] ? this.prerelease = p[4].split(".").map((v) => {
        if (/^[0-9]+$/.test(v)) {
          const m = +v;
          if (m >= 0 && m < n)
            return m;
        }
        return v;
      }) : this.prerelease = [], this.build = p[5] ? p[5].split(".") : [], this.format();
    }
    format() {
      return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(".")}`), this.version;
    }
    toString() {
      return this.version;
    }
    compare(u) {
      if (e("SemVer.compare", this.version, this.options, u), !(u instanceof c)) {
        if (typeof u == "string" && u === this.version)
          return 0;
        u = new c(u, this.options);
      }
      return u.version === this.version ? 0 : this.compareMain(u) || this.comparePre(u);
    }
    compareMain(u) {
      return u instanceof c || (u = new c(u, this.options)), this.major < u.major ? -1 : this.major > u.major ? 1 : this.minor < u.minor ? -1 : this.minor > u.minor ? 1 : this.patch < u.patch ? -1 : this.patch > u.patch ? 1 : 0;
    }
    comparePre(u) {
      if (u instanceof c || (u = new c(u, this.options)), this.prerelease.length && !u.prerelease.length)
        return -1;
      if (!this.prerelease.length && u.prerelease.length)
        return 1;
      if (!this.prerelease.length && !u.prerelease.length)
        return 0;
      let h = 0;
      do {
        const p = this.prerelease[h], v = u.prerelease[h];
        if (e("prerelease compare", h, p, v), p === void 0 && v === void 0)
          return 0;
        if (v === void 0)
          return 1;
        if (p === void 0)
          return -1;
        if (p === v)
          continue;
        return i(p, v);
      } while (++h);
    }
    compareBuild(u) {
      u instanceof c || (u = new c(u, this.options));
      let h = 0;
      do {
        const p = this.build[h], v = u.build[h];
        if (e("build compare", h, p, v), p === void 0 && v === void 0)
          return 0;
        if (v === void 0)
          return 1;
        if (p === void 0)
          return -1;
        if (p === v)
          continue;
        return i(p, v);
      } while (++h);
    }
    // preminor will bump the version up to the next minor release, and immediately
    // down to pre-release. premajor and prepatch work the same way.
    inc(u, h, p) {
      if (u.startsWith("pre")) {
        if (!h && p === !1)
          throw new Error("invalid increment argument: identifier is empty");
        if (h) {
          const v = `-${h}`.match(this.options.loose ? o[s.PRERELEASELOOSE] : o[s.PRERELEASE]);
          if (!v || v[1] !== h)
            throw new Error(`invalid identifier: ${h}`);
        }
      }
      switch (u) {
        case "premajor":
          this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc("pre", h, p);
          break;
        case "preminor":
          this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc("pre", h, p);
          break;
        case "prepatch":
          this.prerelease.length = 0, this.inc("patch", h, p), this.inc("pre", h, p);
          break;
        // If the input is a non-prerelease version, this acts the same as
        // prepatch.
        case "prerelease":
          this.prerelease.length === 0 && this.inc("patch", h, p), this.inc("pre", h, p);
          break;
        case "release":
          if (this.prerelease.length === 0)
            throw new Error(`version ${this.raw} is not a prerelease`);
          this.prerelease.length = 0;
          break;
        case "major":
          (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
          break;
        case "minor":
          (this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
          break;
        case "patch":
          this.prerelease.length === 0 && this.patch++, this.prerelease = [];
          break;
        // This probably shouldn't be used publicly.
        // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
        case "pre": {
          const v = Number(p) ? 1 : 0;
          if (this.prerelease.length === 0)
            this.prerelease = [v];
          else {
            let m = this.prerelease.length;
            for (; --m >= 0; )
              typeof this.prerelease[m] == "number" && (this.prerelease[m]++, m = -2);
            if (m === -1) {
              if (h === this.prerelease.join(".") && p === !1)
                throw new Error("invalid increment argument: identifier already exists");
              this.prerelease.push(v);
            }
          }
          if (h) {
            let m = [h, v];
            if (p === !1 && (m = [h]), r(this.prerelease, h)) {
              const g = this.prerelease[h.split(".").length];
              isNaN(g) && (this.prerelease = m);
            } else
              this.prerelease = m;
          }
          break;
        }
        default:
          throw new Error(`invalid increment argument: ${u}`);
      }
      return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
    }
  }
  return Lr = c, Lr;
}
var Tr, lu;
function yg() {
  if (lu) return Tr;
  lu = 1;
  const e = tf();
  return Tr = (n, o) => new e(n, o).major, Tr;
}
var bg = yg();
const cu = /* @__PURE__ */ Jd(bg);
var Pr, uu;
function wg() {
  if (uu) return Pr;
  uu = 1;
  const e = tf();
  return Pr = (n, o, s = !1) => {
    if (n instanceof e)
      return n;
    try {
      return new e(n, o);
    } catch (a) {
      if (!s)
        return null;
      throw a;
    }
  }, Pr;
}
var Ir, du;
function kg() {
  if (du) return Ir;
  du = 1;
  const e = wg();
  return Ir = (n, o) => {
    const s = e(n, o);
    return s ? s.version : null;
  }, Ir;
}
var xg = kg();
const $g = /* @__PURE__ */ Jd(xg);
class Mg {
  bus;
  constructor(t) {
    typeof t.getVersion != "function" || !$g(t.getVersion()) ? console.warn("Proxying an event bus with an unknown or invalid version") : cu(t.getVersion()) !== cu(this.getVersion()) && console.warn(
      "Proxying an event bus of version " + t.getVersion() + " with " + this.getVersion()
    ), this.bus = t;
  }
  getVersion() {
    return "3.3.3";
  }
  subscribe(t, n) {
    this.bus.subscribe(t, n);
  }
  unsubscribe(t, n) {
    this.bus.unsubscribe(t, n);
  }
  emit(t, ...n) {
    this.bus.emit(t, ...n);
  }
}
class _g {
  handlers = /* @__PURE__ */ new Map();
  getVersion() {
    return "3.3.3";
  }
  subscribe(t, n) {
    this.handlers.set(
      t,
      (this.handlers.get(t) || []).concat(
        n
      )
    );
  }
  unsubscribe(t, n) {
    this.handlers.set(
      t,
      (this.handlers.get(t) || []).filter((o) => o !== n)
    );
  }
  emit(t, ...n) {
    (this.handlers.get(t) || []).forEach((s) => {
      try {
        s(n[0]);
      } catch (a) {
        console.error("could not invoke event listener", a);
      }
    });
  }
}
let Ms = null;
function nf() {
  return Ms !== null ? Ms : typeof window > "u" ? new Proxy({}, {
    get: () => () => console.error(
      "Window not available, EventBus can not be established!"
    )
  }) : (window.OC?._eventBus && typeof window._nc_event_bus > "u" && (console.warn(
    "found old event bus instance at OC._eventBus. Update your version!"
  ), window._nc_event_bus = window.OC._eventBus), typeof window?._nc_event_bus < "u" ? Ms = new Mg(window._nc_event_bus) : Ms = window._nc_event_bus = new _g(), Ms);
}
function Cg(e, t) {
  nf().subscribe(e, t);
}
function zg(e, ...t) {
  nf().emit(e, ...t);
}
class vi {
  static GLOBAL_SCOPE_VOLATILE = "nextcloud_vol";
  static GLOBAL_SCOPE_PERSISTENT = "nextcloud_per";
  scope;
  wrapped;
  constructor(t, n, o) {
    this.scope = `${o ? vi.GLOBAL_SCOPE_PERSISTENT : vi.GLOBAL_SCOPE_VOLATILE}_${btoa(t)}_`, this.wrapped = n;
  }
  scopeKey(t) {
    return `${this.scope}${t}`;
  }
  setItem(t, n) {
    this.wrapped.setItem(this.scopeKey(t), n);
  }
  getItem(t) {
    return this.wrapped.getItem(this.scopeKey(t));
  }
  removeItem(t) {
    this.wrapped.removeItem(this.scopeKey(t));
  }
  clear() {
    Object.keys(this.wrapped).filter((t) => t.startsWith(this.scope)).map(this.wrapped.removeItem.bind(this.wrapped));
  }
}
class Sg {
  appId;
  persisted = !1;
  clearedOnLogout = !1;
  constructor(t) {
    this.appId = t;
  }
  persist(t = !0) {
    return this.persisted = t, this;
  }
  clearOnLogout(t = !0) {
    return this.clearedOnLogout = t, this;
  }
  build() {
    return new vi(this.appId, this.persisted ? window.localStorage : window.sessionStorage, !this.clearedOnLogout);
  }
}
function Eg(e) {
  return new Sg(e);
}
Ag();
function Og() {
  return globalThis._nc_auth_requestToken ? globalThis._nc_auth_requestToken : globalThis.document ? document.head.dataset.requesttoken ?? null : null;
}
function of(e) {
  if (!e || typeof e != "string")
    throw new Error("Invalid CSRF token given", { cause: { token: e } });
  globalThis._nc_auth_requestToken !== e && (globalThis._nc_auth_requestToken = e, globalThis.document && (document.head.dataset.requesttoken = e), zg("csrf-token-update", { token: e, _internal: !0 }));
}
async function jg() {
  const e = gs("/csrftoken"), t = await fetch(e);
  if (!t.ok)
    throw new Error("Could not fetch CSRF token from API", { cause: t });
  try {
    const { token: n } = await t.json();
    return of(n), n;
  } catch (n) {
    throw new Error("Could not parse CSRF token from API response", { cause: n });
  }
}
function Ag() {
  Cg("csrf-token-update", ({ token: e, _internal: t }) => {
    t || of(e);
  });
}
Eg("public").persist().build();
const zn = ec("home"), Lg = ec("navigation"), ar = (e) => gs("/apps/" + G2 + "/" + e);
async function Sn(e, t = "GET", n, o = {}, { signal: s, retry: a = !0 } = {}) {
  const i = n && typeof n == "object" && !(n instanceof Blob || n instanceof FormData), r = await fetch(e, {
    method: t,
    signal: s,
    headers: {
      requesttoken: Og(),
      Accept: "application/json",
      ...i && { "Content-Type": "application/json" },
      ...o
    },
    credentials: "same-origin",
    mode: "same-origin",
    cache: "no-store",
    body: i ? JSON.stringify(n) : n
  });
  if (a && [401, 412].includes(r.status) && /CSRF/i.test(await r.clone().text()))
    return await jg(), Sn(e, t, n, o, { signal: s, retry: !1 });
  if (!r.ok || r.redirected) throw new Error(d("Verzoek mislukt"), { cause: r.status });
  return r;
}
function Gn(e, t = 15e3) {
  const n = AbortSignal.timeout(t);
  return e ? AbortSignal.any([e, n]) : n;
}
async function $a(e, t, n, o, s) {
  const a = { "X-OneSpace-Actor": zn.editors?.actor || "" };
  try {
    return await Sn(ar("editors/" + e + "/" + t), n, o, a, {
      signal: Gn(s, n === "PUT" || o?.snapshot && !o.since ? 6e4 : 15e3)
    });
  } catch (i) {
    throw (i.cause === 200 || i.cause === 412 && !await mi(s)) && (i.cause = 401), i;
  }
}
async function mi(e) {
  try {
    return (await (await Sn(ar("editors/session"), "POST", {}, {}, { signal: Gn(e) })).json()).account === zn.editors?.actor;
  } catch {
    return !1;
  }
}
const Un = {
  diagrams: { extensions: ".drawio,.vsdx,.graphml,.xml,.drawio.svg", suffix: ".drawio", max: 12 * 1024 * 1024 },
  whiteboards: { extensions: ".osboard", suffix: ".osboard", max: 4 * 1024 * 1024 },
  photoeditor: { extensions: ".png,.jpg,.jpeg,.webp", suffix: ".png", max: 32 * 1024 * 1024 }
};
function Cc(e, t) {
  return typeof t == "string" && (e === fg(t) || e === "diagrams" && /\.xml$/i.test(t));
}
function ml(e) {
  return d(e === "diagrams" ? "Nieuw diagram" : e === "photoeditor" ? "Bewerkte foto" : "Nieuw whiteboard");
}
function ys(e, t, n) {
  if (!Cc(e, t)) throw new Error(d("Kies een ondersteund bestand voor deze bewerker."));
  if (!Number.isSafeInteger(n) || n < 0 || n > Un[e].max)
    throw new Error(d("Kies een bestand van maximaal {max} MB.", { max: Un[e].max / 1024 / 1024 }));
}
function sf(e) {
  return e.replace(/\.(?:drawio\.svg|drawio|vsdx|graphml|xml|png|jpe?g|webp|osboard)$/i, "");
}
function Tg(e, t) {
  let n = t.trim();
  const o = Un[e].suffix;
  return n.toLowerCase().endsWith(o) && (n = n.slice(0, -o.length).trim()), !ir(n) || n.startsWith(".") || n.endsWith(".") || /[<>:"|?*]/.test(n) || new TextEncoder().encode(n + o).byteLength > 255 ? "" : n + o;
}
function ir(e) {
  return typeof e == "string" && e.length > 0 && e !== "." && e !== ".." && !/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(e);
}
function zc(e) {
  if (typeof e != "string" || e !== "/" && (!e.startsWith("/") || !e.slice(1).split("/").every(ir)))
    throw new Error(d("De bestandslocatie is niet geldig."));
  return e;
}
const gi = (e) => e?.slice(0, e.lastIndexOf("/")) || "/", fu = (e, t) => zc((e === "/" ? "" : e) + "/" + t);
function Sc(e, t) {
  if (!cn(t) || cn(e?.id) !== String(t) || !ir(e.name) || !zc(e.path).endsWith("/" + e.name) || typeof e.etag != "string" || !/^[^\s"\p{Cc}]{1,256}$/u.test(e.etag) || typeof e.editable != "boolean")
    throw new Error(d("Bestandsgegevens zijn gewijzigd. Open het bestand opnieuw."));
  return e;
}
function Ao(e) {
  const t = e?.cause;
  return [401, 403, 404].includes(t) ? d("Geen toegang meer. Controleer of het bestand nog wordt gedeeld.") : [409, 412].includes(t) ? d("Het bestand bestaat al of is gewijzigd. Sla een kopie met een andere naam op.") : [413, 507].includes(t) ? d("Het bestand is te groot of er is onvoldoende opslagruimte.") : t === 423 ? d("Het bestand is in gebruik. Probeer het zo opnieuw.") : t === 422 ? d("Het document kon niet worden gevalideerd. Controleer de inhoud en probeer het opnieuw.") : e?.name === "Error" && !t && e.message ? e.message : d("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw.");
}
const Pg = Gd("dav/files/") + encodeURIComponent(zn.user) + "/";
function Ec(e) {
  return Pg + zc(e).split("/").filter(Boolean).map(encodeURIComponent).join("/");
}
const Ig = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:resourcetype/><d:getetag/><d:getcontentlength/><d:getlastmodified/><oc:permissions/></d:prop></d:propfind>', js = (e, t, n = "DAV:") => e.getElementsByTagNameNS(n, t)[0]?.textContent || "", af = (e, t) => js(e, t, "http://owncloud.org/ns"), Oc = (e) => e?.replace(/^"|"$/g, "") || "", Fn = () => new Error(d("Het bestand is gewijzigd."), { cause: 412 });
async function rr(e, t) {
  if (Number(e.headers.get("content-length")) > t) throw new Error("", { cause: 413 });
  const n = e.body?.getReader();
  if (!n) throw new Error(d("Er zijn geen gegevens ontvangen."));
  const o = [];
  let s = 0;
  for (; ; ) {
    const { done: a, value: i } = await n.read();
    if (a) break;
    if (s += i.byteLength, s > t)
      throw await n.cancel(), new Error("", { cause: 413 });
    o.push(i);
  }
  return new Blob(o, { type: e.headers.get("content-type")?.split(";")[0] || "application/octet-stream" });
}
async function rf(e, t, n) {
  const o = await Sn(
    Ec(e) + (t && e !== "/" ? "/" : ""),
    "PROPFIND",
    Ig,
    { Depth: String(t), Accept: "application/xml", "Content-Type": "application/xml" },
    { signal: Gn(n, 6e4) }
  ), s = new DOMParser().parseFromString(await (await rr(o, 16 * 1024 * 1024)).text(), "application/xml");
  if (s.documentElement.localName !== "multistatus") throw new Error(d("De bestandslijst kon niet worden gelezen."));
  return Array.from(s.getElementsByTagNameNS("DAV:", "response"));
}
function gl(e) {
  const t = cn(af(e, "fileid")), n = js(e, "href").replace(/\/$/, ""), o = decodeURIComponent(n.slice(n.lastIndexOf("/") + 1)), s = !!e.getElementsByTagNameNS("DAV:", "collection").length, a = Number(js(e, "getcontentlength"));
  return {
    id: t,
    name: o,
    folder: s,
    bytes: a,
    mtime: Date.parse(js(e, "getlastmodified")) / 1e3,
    etag: Oc(js(e, "getetag"))
  };
}
async function Dg(e, t, n) {
  const [o, ...s] = await rf(t, 1, n);
  if (!o || !gl(o).folder) throw new Error("", { cause: 404 });
  const a = [], i = [];
  for (const f of s) {
    const u = gl(f);
    !u.id || !ir(u.name) || u.name.startsWith(".") || (u.folder ? a.push(u) : Cc(e, u.name) && i.push(u));
  }
  const r = (f, u) => f.name.localeCompare(u.name, void 0, { numeric: !0 }), c = af(o, "permissions");
  return {
    items: [...a.sort(r), ...i.sort(r)],
    writable: !c || c.includes("C")
  };
}
async function Rg(e, t, n = !1) {
  const o = await Sn(
    ar(n ? "items/shared" : "items/recent"),
    "GET",
    void 0,
    {},
    { signal: Gn(t) }
  ), { items: s } = await o.json();
  return s.filter((a) => !a.folder && cn(a.id) && Cc(e, a.name)).slice(0, 12);
}
async function Ng(e, t, n) {
  for (let o = 0; ; o++)
    try {
      return await $a(e, "open", "POST", t, n);
    } catch (s) {
      if (t.join || t.leave || o >= 2 || ![409, 423].includes(s.cause)) throw s;
      await new Promise((a) => setTimeout(a, 120 * (o + 1))), n?.throwIfAborted();
    }
}
async function Lo(e, t = {}, n) {
  if (!cn(e)) throw new Error("", { cause: 404 });
  const o = await Ng(e, t, n), s = Sc(await o.json(), e);
  if (s.account !== zn.editors?.actor) throw new Error("", { cause: 401 });
  return s;
}
async function Bg(e, t, n) {
  ys(e, t.name, t.bytes);
  const o = await Sn(
    Ec(t.path),
    "GET",
    void 0,
    { Accept: "*/*", "If-Match": '"' + t.etag + '"' },
    { signal: Gn(n, 6e4) }
  ), s = Oc(o.headers.get("etag"));
  if (s && s !== t.etag) throw Fn();
  const a = await rr(o, Un[e].max);
  if (a.size !== t.bytes) throw Fn();
  return a;
}
async function Vg(e, t, n) {
  if (e === "whiteboards") {
    const { content: i, ...r } = await Lo(t, { snapshot: !0 }, n);
    return { file: r, source: lf(r, i) };
  }
  const { content: o, ...s } = await Lo(t, e === "diagrams" ? { snapshot: !0 } : {}, n);
  if (e === "diagrams" && s.name.toLowerCase().endsWith(".drawio")) {
    if (ys(e, s.name, s.bytes), !s.revision || typeof o != "string") throw Fn();
    const i = new Blob([o], { type: "application/xml" });
    if (i.size !== s.bytes) throw Fn();
    return { file: s, source: i };
  }
  const a = await Bg(e, s, n);
  return { file: s, source: a };
}
async function Fg(e, t, n, o) {
  const s = { "Content-Type": t.type || "application/octet-stream" };
  if (n) {
    if (!n.revision || !n.editable || !n.name.toLowerCase().endsWith(".drawio")) throw Fn();
    const u = await $a(
      n.id,
      "diagram",
      "PUT",
      { revision: n.revision, path: e, content: await t.text() },
      o
    );
    return Sc(await u.json(), n.id);
  }
  s["If-None-Match"] = "*";
  const a = await Sn(Ec(e), "PUT", t, s, { signal: Gn(o, 12e4), retry: !1 }), i = Oc(a.headers.get("etag")), [r] = await rf(e, 0, o), c = gl(r);
  if (!c.id || c.folder || i && c.etag !== i) throw Fn();
  const f = await Lo(c.id, {}, o);
  if (f.etag !== c.etag || f.path !== e || f.bytes !== t.size) throw Fn();
  return f;
}
function lf(e, t) {
  if (ys("whiteboards", e.name, e.bytes), !e.revision || typeof t != "string") throw Fn();
  const n = new Blob([t], { type: "application/json" });
  if (n.size !== e.bytes) throw Fn();
  return n;
}
async function qg(e, t, n, o, s) {
  return (await (await $a(e, "timer", "POST", { action: t, seconds: n, revision: o }, s)).json()).timer;
}
async function Hg(e, t, n) {
  const o = await $a(e.id, "board", "PUT", { revision: e.revision, ...t }, n);
  return Sc(await o.json(), e.id);
}
const Ug = '<d:propfind xmlns:d="DAV:" xmlns:nc="http://nextcloud.org/ns"><d:prop><d:getlastmodified/><d:getcontentlength/><d:resourcetype/><nc:version-label/></d:prop></d:propfind>';
function cf(e) {
  if (!zn.editors?.versions || !cn(e)) throw new Error("", { cause: 404 });
  return Gd("dav/versions/") + encodeURIComponent(zn.user) + "/versions/" + e + "/";
}
async function Wg(e, t) {
  const n = await Sn(
    cf(e),
    "PROPFIND",
    Ug,
    {
      Depth: "1",
      Accept: "application/xml",
      "Content-Type": "application/xml"
    },
    { signal: Gn(t) }
  ), o = new DOMParser().parseFromString(await (await rr(n, 4 * 1024 * 1024)).text(), "application/xml");
  if (o.documentElement.localName !== "multistatus") throw new Error("", { cause: 422 });
  const s = [];
  for (const a of o.getElementsByTagNameNS("DAV:", "response")) {
    if (a.getElementsByTagNameNS("DAV:", "collection").length) continue;
    const i = (u, h = "DAV:") => a.getElementsByTagNameNS(h, u)[0]?.textContent || "", r = cn(i("href").split("/").pop()), c = Date.parse(i("getlastmodified")), f = Number(i("getcontentlength"));
    r && Number.isFinite(c) && s.push({
      revision: r,
      time: c,
      size: f,
      label: i("version-label", "http://nextcloud.org/ns").slice(0, 160)
    });
  }
  return s.sort((a, i) => i.time - a.time);
}
async function Kg(e, t, n) {
  const [o, s, a, ...i] = t.split("/");
  if (i.length || s !== "versions" || !cn(o) || !cn(a)) throw new Error("", { cause: 404 });
  const r = cf(o) + a, c = await Lo(o, {}, n);
  ys(e, c.name, 0);
  const f = await Sn(r, "GET", void 0, { Accept: "*/*" }, { signal: Gn(n, 6e4) }), u = await rr(f, Un[e].max), h = sf(c.name), p = new Date(f.headers.get("Last-Modified") || ""), v = Number.isFinite(p.getTime()) ? p.toISOString().slice(0, 19).replace("T", " ").replaceAll(":", ".") + " UTC" : a, m = new File([u], h + " - " + v + c.name.slice(h.length), { type: u.type });
  return { file: null, archived: c, history: t, source: m };
}
const Gg = ["aria-label"], Xg = ["aria-label", "disabled"], Ma = {
  __name: "EditorDialog",
  props: { title: { type: String, required: !0 }, busy: Boolean },
  emits: ["close"],
  setup(e) {
    const t = /* @__PURE__ */ H(null);
    return at(() => t.value?.showModal()), ot(() => t.value?.close()), (n, o) => (y(), $("dialog", {
      ref_key: "dialog",
      ref: t,
      class: "oe-dialog",
      "aria-label": e.title,
      onCancel: o[1] || (o[1] = Ve((s) => !e.busy && n.$emit("close"), ["prevent"]))
    }, [
      b("header", null, [
        b("h2", null, M(e.title), 1),
        b("button", {
          type: "button",
          class: "oe-btn oe-square",
          "aria-label": l(d)("Sluiten"),
          disabled: e.busy,
          onClick: o[0] || (o[0] = (s) => n.$emit("close"))
        }, [
          D(l(_t))
        ], 8, Xg)
      ]),
      y2(n.$slots, "default")
    ], 40, Gg));
  }
}, Zg = ["disabled"], Yg = {
  key: 0,
  class: "oe-save-row"
}, Jg = { for: "oe-filename" }, Qg = ["aria-label"], ey = ["aria-label"], ty = ["title", "onClick"], ny = {
  key: 1,
  class: "oe-filter"
}, oy = ["placeholder", "aria-label"], sy = ["aria-busy"], ay = {
  key: 0,
  role: "status"
}, iy = { key: 1 }, ry = { role: "alert" }, ly = { key: 2 }, cy = ["disabled", "title", "onClick"], uy = {
  key: 0,
  class: "oe-hint",
  "aria-live": "polite"
}, dy = {
  key: 0,
  role: "alert"
}, fy = { key: 1 }, hy = { key: 2 }, py = { key: 3 }, vy = { key: 4 }, my = { key: 5 }, gy = { key: 6 }, yy = ["disabled"], by = ["disabled"], uf = {
  __name: "FilePicker",
  props: {
    kind: { type: String, required: !0 },
    location: { type: String, default: "/" },
    name: { type: String, default: "" },
    busy: Boolean,
    error: { type: String, default: "" }
  },
  emits: ["open", "save", "close", "reset"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = /* @__PURE__ */ H(n.location), a = /* @__PURE__ */ H(n.name), i = /* @__PURE__ */ H(""), r = /* @__PURE__ */ Pe([]), c = /* @__PURE__ */ H(!1), f = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(!1), h = !!n.name, p = F(() => Tg(n.kind, a.value)), v = F(() => r.value.some((S) => S.name.toLowerCase() === p.value.toLowerCase())), m = F(() => !n.busy && !c.value && p.value && !v.value && u.value), g = F(
      () => r.value.filter((S) => S.name.toLowerCase().includes(i.value.toLowerCase().trim()))
    ), w = F(() => {
      const S = s.value.split("/").filter(Boolean);
      return S.map((E, O) => ({ name: E, path: "/" + S.slice(0, O + 1).join("/") })).slice(-3);
    });
    let k;
    async function x() {
      k?.abort(), k = new AbortController();
      const { signal: S } = k;
      r.value = [], i.value = "", f.value = "", u.value = !1, c.value = !0, o("reset");
      try {
        const E = await Dg(n.kind, s.value, S);
        if (S.aborted) return;
        r.value = E.items, u.value = E.writable;
      } catch (E) {
        S.aborted || (f.value = Ao(E));
      } finally {
        S.aborted || (c.value = !1);
      }
    }
    $e(s, x, { immediate: !0 }), ot(() => k?.abort());
    function _(S) {
      S.folder ? s.value = fu(s.value, S.name) : h || o("open", S.id);
    }
    function z() {
      h && m.value && o("save", fu(s.value, p.value));
    }
    return (S, E) => (y(), se(Ma, {
      title: h ? l(d)("Opslaan in Bestanden") : l(d)("Openen vanuit Bestanden"),
      busy: e.busy,
      onClose: E[7] || (E[7] = (O) => S.$emit("close"))
    }, {
      default: Ae(() => [
        b("form", {
          onSubmit: Ve(z, ["prevent"])
        }, [
          b("fieldset", { disabled: e.busy }, [
            h ? (y(), $("div", Yg, [
              b("label", Jg, M(l(d)("Bestandsnaam")), 1),
              b("div", null, [
                Pt(b("input", {
                  id: "oe-filename",
                  "onUpdate:modelValue": E[0] || (E[0] = (O) => a.value = O),
                  autofocus: "",
                  spellcheck: "false",
                  maxlength: "255",
                  onInput: E[1] || (E[1] = (O) => S.$emit("reset")),
                  onFocus: E[2] || (E[2] = (O) => O.target.select())
                }, null, 544), [
                  [xn, a.value]
                ]),
                b("span", null, M(l(Un)[e.kind].suffix), 1)
              ])
            ])) : A("", !0),
            b("nav", {
              class: "oe-crumbs",
              "aria-label": l(d)("Locatie")
            }, [
              s.value !== "/" ? (y(), $("button", {
                key: 0,
                type: "button",
                class: "oe-btn oe-square",
                "aria-label": l(d)("Map omhoog"),
                onClick: E[3] || (E[3] = (O) => s.value = l(gi)(s.value))
              }, [
                D(l(zm))
              ], 8, ey)) : A("", !0),
              b("button", {
                type: "button",
                class: "oe-btn",
                onClick: E[4] || (E[4] = (O) => s.value = "/")
              }, [
                D(l(km)),
                ce(M(l(d)("Mijn bestanden")), 1)
              ]),
              (y(!0), $(Z, null, ge(w.value, (O) => (y(), $(Z, {
                key: O.path
              }, [
                D(l(Eo)),
                b("button", {
                  type: "button",
                  class: "oe-btn",
                  title: O.name,
                  onClick: (R) => s.value = O.path
                }, [
                  b("span", null, M(O.name), 1)
                ], 8, ty)
              ], 64))), 128))
            ], 8, Qg),
            r.value.length > 8 ? (y(), $("label", ny, [
              D(l(Ro)),
              Pt(b("input", {
                "onUpdate:modelValue": E[5] || (E[5] = (O) => i.value = O),
                type: "search",
                placeholder: l(d)("Zoeken in deze map"),
                "aria-label": l(d)("Zoeken in deze map")
              }, null, 8, oy), [
                [xn, i.value]
              ])
            ])) : A("", !0),
            b("div", {
              class: "oe-picker",
              "aria-busy": c.value
            }, [
              c.value ? (y(), $("p", ay, M(l(d)("Laden…")), 1)) : f.value ? (y(), $("div", iy, [
                b("p", ry, M(f.value), 1),
                b("button", {
                  class: "oe-btn",
                  type: "button",
                  onClick: x
                }, M(l(d)("Opnieuw proberen")), 1)
              ])) : g.value.length ? (y(!0), $(Z, { key: 3 }, ge(g.value, (O) => (y(), $("button", {
                key: O.id,
                class: "oe-btn",
                type: "button",
                disabled: h && !O.folder,
                title: O.name,
                onClick: (R) => _(O)
              }, [
                O.folder ? (y(), se(l(i6), {
                  key: 0,
                  class: "oe-folder"
                })) : (y(), se(l(t6), { key: 1 })),
                b("span", null, M(O.name), 1),
                O.folder ? (y(), se(l(Eo), { key: 2 })) : A("", !0)
              ], 8, cy))), 128)) : (y(), $("p", ly, M(h ? l(d)("Geen andere bestanden van dit type in deze map.") : l(d)("Geen geschikte bestanden gevonden.")), 1))
            ], 8, sy)
          ], 8, Zg),
          h ? (y(), $("div", uy, [
            e.error ? (y(), $("span", dy, M(e.error), 1)) : p.value ? v.value ? (y(), $("span", hy, M(l(d)("Deze naam bestaat al. Kies een andere naam.")), 1)) : !u.value && !c.value && !f.value ? (y(), $("span", py, M(l(d)("Kies een map waarin je mag schrijven.")), 1)) : e.kind === "whiteboards" ? (y(), $("span", vy, M(l(d)("Na het opslaan worden wijzigingen automatisch gesynchroniseerd.")), 1)) : e.kind === "photoeditor" ? (y(), $("span", my, M(l(d)("Je gaat verder in de PNG-kopie met een lege bewerkingsgeschiedenis. Het origineel blijft behouden.")), 1)) : (y(), $("span", gy, M(l(d)("Het oorspronkelijke bestand blijft behouden.")), 1)) : (y(), $("span", fy, M(l(d)("Gebruik een geldige naam zonder schuine strepen.")), 1))
          ])) : A("", !0),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              type: "button",
              disabled: e.busy,
              onClick: E[6] || (E[6] = (O) => S.$emit("close"))
            }, M(l(d)("Annuleren")), 9, yy),
            h ? (y(), $("button", {
              key: 0,
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: !m.value
            }, [
              e.busy ? (y(), se(l(nr), {
                key: 0,
                class: "oe-spin"
              })) : (y(), se(l(Vd), { key: 1 })),
              ce(M(e.busy ? l(d)("Opslaan…") : l(d)("Opslaan")), 1)
            ], 8, by)) : A("", !0)
          ])
        ], 32)
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, wy = { class: "oe-library-inner" }, ky = { class: "oe-titleblock" }, xy = { class: "oe-open" }, $y = ["accept"], My = {
  key: 0,
  role: "alert"
}, _y = {
  key: 2,
  class: "oe-templates"
}, Cy = { class: "oe-thumb" }, zy = ["onClick"], Sy = { class: "oe-thumb" }, Ey = {
  key: 0,
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Oy = { class: "oe-tabs" }, jy = ["aria-pressed"], Ay = ["aria-pressed"], Ly = ["aria-label", "disabled"], Ty = {
  key: 0,
  class: "oe-empty",
  role: "status"
}, Py = {
  key: 1,
  class: "oe-empty",
  role: "alert"
}, Iy = {
  key: 2,
  class: "oe-empty"
}, Dy = ["title", "onClick"], Ry = {
  key: 0,
  class: "oe-preview"
}, Ny = ["src"], By = { class: "oe-filename" }, Vy = {
  key: 2,
  class: "oe-location"
}, Fy = { key: 3 }, qy = {
  key: 0,
  class: "oe-drop"
}, Hy = {
  __name: "EditorLibrary",
  props: { kind: { type: String, required: !0 }, active: Boolean },
  emits: ["open", "create", "import"],
  setup(e, { emit: t }) {
    const n = e, o = t, { DiagramScene: s, BoardPreview: a, previews: i, samplePhoto: r } = _o("library"), c = i(n.kind), f = n.kind === "photoeditor", u = F(() => f ? d("Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.") : n.kind === "diagrams" ? d("Open en exporteer draw.io-, GraphML- en Visio-diagrammen (.vsdx).") : d("Verzamel ideeën, teken en stem samen op een gedeeld bord.")), h = f ? Vs : n.kind === "whiteboards" ? t8 : cg, p = /* @__PURE__ */ H(null), v = /* @__PURE__ */ H(null), m = /* @__PURE__ */ H(!1), g = /* @__PURE__ */ H(!1), w = /* @__PURE__ */ H(!1), k = /* @__PURE__ */ H(""), x = /* @__PURE__ */ H(!1), _ = /* @__PURE__ */ H(!1), z = /* @__PURE__ */ Pe([]), S = new Intl.DateTimeFormat(as, { year: "numeric", month: "short", day: "numeric" });
    let E;
    function O(V) {
      return gs("/core/preview") + "?" + new URLSearchParams({ fileId: V.id, x: 440, y: 240, mode: "cover", a: 1, etag: V.etag });
    }
    async function R() {
      if (E?.abort(), !n.active) return;
      E = new AbortController();
      const { signal: V } = E;
      x.value = !1, w.value = !0, z.value = [];
      try {
        const L = await Rg(n.kind, V, _.value);
        V.aborted || (z.value = L);
      } catch {
        V.aborted || (x.value = !0);
      } finally {
        V.aborted || (w.value = !1);
      }
    }
    function P(V) {
      m.value = !1, o("open", V);
    }
    function N(V) {
      if (g.value = !1, k.value = "", !V?.length) return;
      if (V.length !== 1) {
        k.value = d("Open één bestand tegelijk.");
        return;
      }
      const L = V[0];
      try {
        ys(n.kind, L.name, L.size), o("import", L);
      } catch (W) {
        k.value = Ao(W);
      } finally {
        v.value && (v.value.value = "");
      }
    }
    return $e([() => n.active, _], R, { immediate: !0 }), ot(() => E?.abort()), at(() => {
      if (p.value) {
        const V = p.value;
        V.getContext("2d").drawImage(r(), 0, 0, V.width, V.height);
      }
    }), (V, L) => (y(), $("div", {
      class: Qe(["oe-library", { "oe-dropping": g.value }]),
      onDragover: L[9] || (L[9] = Ve((W) => g.value = !0, ["prevent"])),
      onDragleave: L[10] || (L[10] = Ve((W) => g.value = !1, ["self"])),
      onDrop: L[11] || (L[11] = Ve((W) => N(W.dataTransfer.files), ["prevent"]))
    }, [
      b("div", wy, [
        b("div", ky, [
          b("div", null, [
            b("h1", null, M(l(oa)(e.kind)), 1),
            b("p", null, M(u.value), 1)
          ]),
          b("div", xy, [
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: L[0] || (L[0] = (W) => v.value.click())
            }, [
              D(l(Y8)),
              ce(M(l(d)("Van apparaat")), 1)
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              onClick: L[1] || (L[1] = (W) => m.value = !0)
            }, [
              D(l(jd)),
              ce(M(l(d)("Bestanden openen")), 1)
            ]),
            b("input", {
              ref_key: "input",
              ref: v,
              type: "file",
              hidden: "",
              accept: l(Un)[e.kind].extensions,
              onChange: L[2] || (L[2] = (W) => N(W.target.files))
            }, null, 40, $y)
          ])
        ]),
        k.value ? (y(), $("p", My, M(k.value), 1)) : A("", !0),
        f ? (y(), $("button", {
          key: 1,
          type: "button",
          class: "oe-sample",
          onClick: L[3] || (L[3] = (W) => o("create"))
        }, [
          b("canvas", {
            ref_key: "sample",
            ref: p,
            width: "1440",
            height: "960",
            "aria-hidden": "true"
          }, null, 512),
          b("span", null, [
            D(l(Vs)),
            ce(M(l(d)("Probeer een voorbeeldfoto")), 1),
            D(l(Ji))
          ])
        ])) : (y(), $("div", _y, [
          b("button", {
            class: "oe-create",
            onClick: L[4] || (L[4] = (W) => o("create"))
          }, [
            b("span", Cy, [
              D(l(Hn), { size: 32 })
            ]),
            b("span", null, M(l(ml)(e.kind)), 1)
          ]),
          (y(!0), $(Z, null, ge(l(c), (W) => (y(), $("button", {
            key: W.id,
            onClick: (B) => o("create", W.id)
          }, [
            b("span", Sy, [
              W.page ? (y(), $("svg", Ey, [
                D(l(s), {
                  page: W.page
                }, null, 8, ["page"])
              ])) : (y(), se(l(a), {
                key: 1,
                items: W.items
              }, null, 8, ["items"]))
            ]),
            b("span", null, M(W.name), 1)
          ], 8, zy))), 128))
        ])),
        b("section", null, [
          b("div", Oy, [
            b("button", {
              class: "oe-btn",
              "aria-pressed": !_.value,
              onClick: L[5] || (L[5] = (W) => _.value = !1)
            }, M(l(d)("Recent")), 9, jy),
            b("button", {
              class: "oe-btn",
              "aria-pressed": _.value,
              onClick: L[6] || (L[6] = (W) => _.value = !0)
            }, M(l(d)("Gedeeld met mij")), 9, Ay),
            b("button", {
              class: "oe-btn oe-square",
              "aria-label": l(d)("Vernieuwen"),
              disabled: w.value,
              onClick: R
            }, [
              D(l(fl), {
                class: Qe({ "oe-spin": w.value })
              }, null, 8, ["class"])
            ], 8, Ly)
          ]),
          w.value ? (y(), $("p", Ty, M(l(d)("Laden…")), 1)) : x.value ? (y(), $("p", Py, [
            ce(M(l(d)("Bestanden laden is mislukt.")) + " ", 1),
            b("button", {
              class: "oe-btn",
              onClick: R
            }, M(l(d)("Opnieuw proberen")), 1)
          ])) : z.value.length ? (y(), $("div", {
            key: 3,
            class: Qe(f ? "oe-gallery" : "oe-list")
          }, [
            (y(!0), $(Z, null, ge(z.value, (W) => (y(), $("button", {
              key: W.id,
              title: W.path,
              onClick: (B) => o("open", W.id)
            }, [
              f ? (y(), $("span", Ry, [
                D(l(Vs)),
                W.preview ? (y(), $("img", {
                  key: 0,
                  loading: "lazy",
                  src: O(W),
                  alt: "",
                  onError: L[7] || (L[7] = (B) => B.target.hidden = !0)
                }, null, 40, Ny)) : A("", !0)
              ])) : (y(), se(Et(l(h)), {
                key: 1,
                class: "oe-symbol"
              })),
              b("span", By, M(W.name), 1),
              f ? A("", !0) : (y(), $("span", Vy, M(l(gi)(W.path) === "/" ? l(d)("Mijn bestanden") : l(gi)(W.path)), 1)),
              W.mtime ? (y(), $("time", Fy, M(l(S).format(W.mtime * 1e3)), 1)) : A("", !0),
              f ? A("", !0) : (y(), se(l(Eo), {
                key: 4,
                size: 16
              }))
            ], 8, Dy))), 128))
          ], 2)) : (y(), $("div", Iy, [
            D(l(o6)),
            ce(M(_.value ? l(d)("Hier zie je bestanden die anderen met je delen.") : l(d)("Je recente bestanden verschijnen hier.")), 1)
          ]))
        ])
      ]),
      g.value ? (y(), $("div", qy, M(l(d)("Laat los om te openen")), 1)) : A("", !0),
      m.value && e.active ? (y(), se(uf, {
        key: 1,
        kind: e.kind,
        onOpen: P,
        onClose: L[8] || (L[8] = (W) => m.value = !1)
      }, null, 8, ["kind"])) : A("", !0)
    ], 34));
  }
}, Uy = {
  key: 0,
  class: "oe-center",
  role: "alert"
}, Wy = {
  key: 1,
  role: "alert",
  class: "oe-center"
}, Ky = ["href"], Gy = ["disabled"], Xy = {
  __name: "AccessNotice",
  props: {
    kind: { type: String, required: !0 },
    revoked: Boolean,
    failed: String,
    retry: Boolean,
    busy: Boolean
  },
  emits: ["back", "reload", "resume"],
  setup(e, { emit: t }) {
    const n = t;
    return (o, s) => e.revoked || e.failed ? (y(), $("div", Uy, [
      D(l(Od)),
      b("span", null, M(e.revoked ? l(d)("Je hebt geen toegang meer tot dit bestand.") : e.failed), 1),
      b("div", null, [
        b("button", {
          class: "oe-btn oe-primary",
          onClick: s[0] || (s[0] = (a) => n("back"))
        }, M(l(oa)(e.kind)), 1),
        e.retry ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: s[1] || (s[1] = (a) => n("reload"))
        }, M(l(d)("Opnieuw proberen")), 1)) : A("", !0)
      ])
    ])) : (y(), $("div", Wy, [
      D(l(xa)),
      b("span", null, M(l(d)(
        "Meld je in een nieuw tabblad opnieuw aan met hetzelfde account. Laat dit tabblad open om je wijzigingen te behouden."
      )), 1),
      b("div", null, [
        b("a", {
          class: "oe-btn oe-secondary",
          href: l(gs)("/login"),
          target: "_blank",
          rel: "noopener noreferrer"
        }, M(l(d)("Aanmelden")), 9, Ky),
        b("button", {
          class: "oe-btn oe-primary",
          disabled: e.busy,
          onClick: s[2] || (s[2] = (a) => n("resume"))
        }, M(l(d)("Opnieuw proberen")), 9, Gy)
      ])
    ]));
  }
};
function Zy(e) {
  if (typeof e?.title != "string") return;
  const t = {
    title: e.title.replace(/[\r\n]+/g, " ").trim().slice(0, 512)
  }, n = cn(e.fileId);
  return n && t.title && (t.fileId = n), t;
}
function Yy(e, t) {
  const n = Zy({ title: e, fileId: t });
  return n?.fileId ? !window.dispatchEvent(
    new CustomEvent("wp:navigate", {
      detail: { app: "tasks", path: "nieuw", draft: n },
      cancelable: !0
    })
  ) : !1;
}
const Jy = {
  class: "oe-warning",
  role: "alert"
}, Qy = { class: "oe-review" }, e7 = {
  key: 0,
  role: "status"
}, t7 = {
  key: 1,
  class: "oe-review-pages"
}, n7 = ["aria-label", "disabled"], o7 = { "aria-live": "polite" }, s7 = ["aria-label", "disabled"], a7 = { key: 1 }, i7 = {
  key: 2,
  dir: "auto",
  tabindex: "0"
}, r7 = { key: 3 }, l7 = { key: 4 }, c7 = { key: 1 }, u7 = { key: 2 }, d7 = { key: 3 }, f7 = ["aria-pressed"], h7 = ["aria-pressed"], p7 = ["disabled"], v7 = {
  __name: "BoardConflict",
  props: { conflict: { type: Object, required: !0 }, readOnly: Boolean },
  emits: ["copy", "resolve"],
  setup(e, { emit: t }) {
    const n = e, o = t, { BoardPreview: s } = _o("library"), a = /* @__PURE__ */ H(0), i = F(() => n.conflict.entries), r = F(() => i.value.length), c = /* @__PURE__ */ H(/* @__PURE__ */ new Map()), f = /* @__PURE__ */ H(!1), u = /* @__PURE__ */ H(!1), h = F(() => i.value[a.value]), p = F(() => {
      const { ours: x, shared: _ } = h.value;
      return x && _ && ["x", "y", "w", "h"].some((z) => x[z] !== _[z]);
    }), v = F(() => [
      { title: d("Jouw versie"), item: h.value.ours },
      { title: d("Gedeelde versie"), item: h.value.shared }
    ]);
    function m() {
      c.value.clear(), a.value = 0;
    }
    $e(i, (x, _) => {
      JSON.stringify(x) !== JSON.stringify(_) && (m(), u.value = f.value);
    }), $e(
      () => n.readOnly,
      () => {
        f.value = !1, m();
      }
    );
    function g() {
      f.value = !0, u.value = !1;
    }
    function w(x) {
      if (r.value === 1) {
        f.value = !1, o("resolve", x, i.value);
        return;
      }
      c.value.set(h.value.id, x);
      const _ = i.value.findIndex(({ id: z }) => !c.value.has(z));
      _ >= 0 && (a.value = _);
    }
    function k() {
      c.value.size === r.value && (f.value = !1, o("resolve", new Map(c.value), i.value));
    }
    return (x, _) => (y(), $(Z, null, [
      b("div", Jy, [
        b("span", null, M(l(X2)("Jullie hebben hetzelfde object gewijzigd.", "Jullie hebben {count} dezelfde objecten gewijzigd.", r.value)), 1),
        b("button", {
          class: "oe-btn oe-secondary",
          onClick: g
        }, [
          D(l(_d)),
          ce(M(l(d)("Vergelijken")), 1)
        ]),
        e.readOnly ? A("", !0) : (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: _[0] || (_[0] = (z) => o("resolve", "both"))
        }, M(l(d)("Beide behouden")), 1)),
        b("button", {
          class: "oe-btn",
          onClick: _[1] || (_[1] = (z) => o("resolve", "remote"))
        }, M(l(d)("Gedeelde versie gebruiken")), 1),
        b("button", {
          class: "oe-btn",
          onClick: _[2] || (_[2] = (z) => o("copy"))
        }, M(l(d)("Kopie opslaan")), 1)
      ]),
      f.value ? (y(), se(Ma, {
        key: 0,
        title: l(d)("Wijzigingen vergelijken"),
        onClose: _[7] || (_[7] = (z) => f.value = !1)
      }, {
        default: Ae(() => [
          b("div", Qy, [
            u.value ? (y(), $("p", e7, M(l(d)("Er zijn nieuwe wijzigingen. Controleer de versies opnieuw.")), 1)) : A("", !0),
            r.value > 1 ? (y(), $("div", t7, [
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": l(d)("Vorige"),
                disabled: a.value === 0,
                onClick: _[3] || (_[3] = (z) => a.value--)
              }, [
                D(l(Md))
              ], 8, n7),
              b("span", o7, M(l(d)("Object {index} van {total}", { index: a.value + 1, total: r.value })), 1),
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": l(d)("Volgende"),
                disabled: a.value === r.value - 1,
                onClick: _[4] || (_[4] = (z) => a.value++)
              }, [
                D(l(Eo))
              ], 8, s7)
            ])) : A("", !0),
            (y(), $("div", {
              class: "oe-review-pair",
              key: h.value.id
            }, [
              (y(!0), $(Z, null, ge(v.value, ({ item: z, title: S }) => (y(), $("section", { key: S }, [
                b("h3", null, M(S), 1),
                z ? (y(), $(Z, { key: 0 }, [
                  z.type !== "comment" ? (y(), se(l(s), {
                    key: 0,
                    items: [z]
                  }, null, 8, ["items"])) : (y(), $("strong", a7, M(z.by), 1)),
                  z.text ? (y(), $("p", i7, M(z.text), 1)) : A("", !0),
                  z.locked ? (y(), $("small", r7, [
                    D(l(xa)),
                    ce(M(l(d)("Vergrendeld")), 1)
                  ])) : A("", !0),
                  p.value ? (y(), $("small", l7, M(l(d)("Positie")) + " " + M(Math.round(z.x)) + ", " + M(Math.round(z.y)) + " · " + M(Math.round(z.w)) + " × " + M(Math.round(z.h)), 1)) : A("", !0)
                ], 64)) : (y(), $("p", c7, M(l(d)("Verwijderd")), 1))
              ]))), 128))
            ])),
            !h.value.ours || !h.value.shared ? (y(), $("p", u7, M(l(d)("Met beide behouden blijft het overgebleven object op het bord.")), 1)) : e.readOnly ? A("", !0) : (y(), $("p", d7, M(l(d)("Als je beide versies behoudt, komt jouw versie als kopie naast de gedeelde versie te staan.")), 1)),
            b("footer", null, [
              e.readOnly ? A("", !0) : (y(), $("button", {
                key: 0,
                class: Qe(["oe-btn", r.value === 1 ? "oe-primary" : "oe-secondary"]),
                "aria-pressed": r.value > 1 ? c.value.get(h.value.id) === "both" : void 0,
                onClick: _[5] || (_[5] = (z) => w("both"))
              }, M(l(d)("Beide behouden")), 11, f7)),
              b("button", {
                class: "oe-btn oe-secondary",
                "aria-pressed": r.value > 1 ? c.value.get(h.value.id) === "remote" : void 0,
                onClick: _[6] || (_[6] = (z) => w("remote"))
              }, M(l(d)("Gedeelde versie gebruiken")), 9, h7),
              r.value > 1 ? (y(), $("button", {
                key: 1,
                class: "oe-btn oe-primary",
                disabled: c.value.size !== r.value,
                onClick: k
              }, M(l(d)("Keuzes toepassen")) + " (" + M(c.value.size) + "/" + M(r.value) + ") ", 9, p7)) : A("", !0)
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : A("", !0)
    ], 64));
  }
};
function m7(e) {
  if (e < 0) return "—";
  const t = Math.min(4, Math.floor(Math.log(Math.max(e, 1)) / Math.log(1024)));
  return (e / 1024 ** t).toLocaleString(as, { maximumFractionDigits: 1 }) + " " + ["B", "kB", "MB", "GB", "TB"][t];
}
function df(e, t) {
  const n = new URL(ar(""), location.href);
  return n.hash = "/" + e + "/" + t, n.href;
}
async function g7(e, t) {
  const n = pg("/apps/files_sharing/api/v1/" + e), o = await Sn(
    n,
    "GET",
    void 0,
    { "OCS-APIRequest": "true" },
    { signal: Gn(t), retry: !1 }
  ), { ocs: s } = await o.json();
  if (s?.meta?.status !== "ok") throw new Error(d("Delen is niet gelukt. Controleer je rechten."));
  return s.data;
}
async function y7(e, t) {
  const n = new URLSearchParams({
    search: e,
    itemType: "file",
    format: "json",
    "shareType[]": "0",
    perPage: "10"
  }), o = await g7("sharees?" + n, t), s = /* @__PURE__ */ new Map();
  for (const { value: a, label: i } of [...o.exact?.users || [], ...o.users || []])
    a?.shareType !== 0 || !a.shareWith || a.shareWith === zn.user || s.set(a.shareWith, { uid: a.shareWith, label: i || a.shareWith });
  return [...s.values()].slice(0, 10);
}
async function b7({ id: e, path: t, etag: n }, o, s, a) {
  await $a(e, "invite", "POST", { path: t, etag: n, recipient: o, edit: s }, a);
}
const w7 = { class: "oe-history" }, k7 = {
  key: 0,
  role: "status"
}, x7 = { key: 1 }, $7 = { role: "alert" }, M7 = {
  key: 2,
  role: "status"
}, _7 = ["href"], C7 = { key: 0 }, z7 = ["datetime"], S7 = {
  __name: "HistoryDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(!0), o = /* @__PURE__ */ H(!1), s = /* @__PURE__ */ Pe([]), a = new AbortController(), i = new Intl.DateTimeFormat(as, { dateStyle: "medium", timeStyle: "medium" });
    async function r() {
      n.value = !0, o.value = !1;
      try {
        const c = await Wg(t.file.id, a.signal);
        s.value = c.filter((f) => f.revision !== String(t.file.modified));
      } catch {
        o.value = !0;
      } finally {
        n.value = !1;
      }
    }
    return at(r), ot(() => a.abort()), (c, f) => (y(), se(Ma, {
      title: l(d)("Versiegeschiedenis"),
      onClose: f[0] || (f[0] = (u) => c.$emit("close"))
    }, {
      default: Ae(() => [
        b("div", w7, [
          b("strong", null, [
            D(l(Bd), { "aria-hidden": "true" }),
            b("bdi", null, M(e.file.name), 1)
          ]),
          n.value ? (y(), $("p", k7, [
            D(l(nr), { class: "oe-spin" }),
            ce(M(l(d)("Versies ophalen…")), 1)
          ])) : o.value ? (y(), $("div", x7, [
            b("p", $7, M(l(d)("Kan eerdere versies niet ophalen. Controleer je toegang of probeer het opnieuw.")), 1),
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: r
            }, M(l(d)("Opnieuw proberen")), 1)
          ])) : s.value.length ? (y(), $(Z, { key: 3 }, [
            b("p", null, M(l(d)("Open een eerdere versie als kopie in een nieuw tabblad. Het huidige bestand blijft ongewijzigd.")), 1),
            b("ul", null, [
              (y(!0), $(Z, null, ge(s.value, (u) => (y(), $("li", {
                key: u.revision
              }, [
                b("a", {
                  class: "oe-btn",
                  href: l(df)(e.kind, e.file.id) + "/versions/" + u.revision,
                  target: "_blank",
                  rel: "noopener noreferrer"
                }, [
                  b("span", null, [
                    u.label ? (y(), $("bdi", C7, M(u.label), 1)) : A("", !0),
                    b("time", {
                      datetime: new Date(u.time).toISOString()
                    }, M(l(i).format(u.time)), 9, z7)
                  ]),
                  b("small", null, M(l(m7)(u.size)), 1),
                  D(l(zd), { "aria-hidden": "true" })
                ], 8, _7)
              ]))), 128))
            ])
          ], 64)) : (y(), $("p", M7, M(l(d)("Nextcloud heeft nog geen eerdere versies van dit bestand.")), 1))
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
};
function E7(e = Date.now) {
  let t = 0, n = 0, o = "";
  function s() {
    const c = e(), f = c >= t;
    return t = c + 3500, f;
  }
  function a(c, f) {
    n = e();
    const u = JSON.stringify(c.slice().sort((p, v) => p.id.localeCompare(v.id))), h = u !== o;
    return o = u, (h || f) && s(), h;
  }
  function i(c, f) {
    return c ? !f && e() >= t ? c < 10 ? 1400 : 2400 : c < 4 ? 520 : c < 12 ? 820 : Math.min(2600, 1e3 + (c - 12) * 25) : 2650;
  }
  function r(c, f) {
    return e() - n >= i(c, f);
  }
  return { activity: s, received: a, interval: i, overdue: r };
}
const to = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), Jo = (e) => new Map(e.map((t) => [t.id, t])), O7 = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function ff(e, { upserts: t, deletes: n }) {
  const o = Jo(e);
  for (const s of n) o.delete(s);
  for (const s of t) o.set(s.id, s);
  return Array.from(o.values());
}
function j7(e, t, n) {
  if (!e || !t || !n || t.type !== e.type || n.type !== e.type || n.locked !== t.locked && (t.locked || n.locked)) return null;
  const o = { ...n, votes: { ...n.votes } }, s = (a, i) => O7.some((r) => !to(a[r], i[r]));
  if (s(t, e) && s(n, e) && s(t, n)) return null;
  for (const a of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]))
    if (!(a === "votes" || to(e[a], t[a]))) {
      if (!to(e[a], n[a]) && !to(t[a], n[a])) return null;
      Object.hasOwn(t, a) ? o[a] = t[a] : delete o[a];
    }
  for (const a of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(e.votes)]))
    e.votes[a] !== t.votes[a] && (t.votes[a] ? o.votes[a] = !0 : delete o.votes[a]);
  return o;
}
function A7(e, t) {
  const o = [
    [0, 0],
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1]
  ];
  for (const [s, a] of o) {
    const i = e.x + s * (e.w + 20), r = e.y + a * (e.h + 20);
    if (Math.abs(i) > dt || Math.abs(r) > dt) continue;
    let c = !0;
    for (const f of t.values())
      if (!(f.type === "frame" && e.type !== "frame" || f.type === "arrow") && i < f.x + f.w && i + e.w > f.x && r < f.y + f.h && r + e.h > f.y) {
        c = !1;
        break;
      }
    if (c) return { x: i, y: r };
  }
  return { x: e.x + (e.x > 0 ? -20 : 20), y: e.y + (e.y > 0 ? -20 : 20) };
}
function L7(e, t, n) {
  const o = Jo(t), s = Jo(n);
  return e.map((a) => ({ id: a, ours: o.get(a), shared: s.get(a) }));
}
function T7(e, t, n, o = "pause") {
  const s = Jo(e), a = Jo(t), i = Jo(n), r = [];
  for (const f of /* @__PURE__ */ new Set([...s.keys(), ...a.keys()])) {
    const u = s.get(f), h = a.get(f), p = i.get(f);
    if (to(h, u) || to(h, p)) continue;
    if (to(p, u)) {
      h ? i.set(f, h) : i.delete(f);
      continue;
    }
    const v = j7(u, h, p);
    if (v) {
      i.set(f, v);
      continue;
    }
    const m = o instanceof Map ? o.get(f) : o;
    if (m !== "both" && m !== "remote" && r.push(f), m === "both" && h) {
      const g = vs();
      i.set(g, { ...h, id: g, votes: {}, ...A7(h, i) });
    }
  }
  if (r.length) return { conflicts: r, items: t, pending: !0 };
  const { items: c } = Xi({ version: 1, items: Array.from(i.values()) });
  return { conflicts: [], items: c, pending: !to(c, n) };
}
const yl = 128, hf = 192 * 1024;
function P7(e, t) {
  const n = () => ({ content: JSON.stringify({ version: 1, items: t }) });
  if (e.length < 12) return n();
  const o = new Map(e.map((u) => [u.id, u])), s = [], a = /* @__PURE__ */ new Set();
  for (const u of t) {
    a.add(u.id);
    const h = o.get(u.id);
    if (h !== u && JSON.stringify(h) !== JSON.stringify(u) && s.push(u), s.length > yl) return n();
    o.delete(u.id);
  }
  const i = [...o.keys()], r = i.length + s.length;
  if (!r || r > yl || r * 2 >= t.length) return n();
  let c = 0;
  for (const u of e)
    if (a.has(u.id) && u.id !== t[c++]?.id) return n();
  const f = JSON.stringify({ upserts: s, deletes: i });
  return new Blob([f]).size <= hf ? { changes: f } : n();
}
function I7(e, t) {
  if (typeof t != "string" || new Blob([t]).size > hf) throw new Error("", { cause: 422 });
  const n = JSON.parse(t);
  if (!Array.isArray(n?.upserts) || !Array.isArray(n.deletes) || n.upserts.length + n.deletes.length > yl)
    throw new Error("", { cause: 422 });
  const o = ff(e, n);
  return Xi({ version: 1, items: o }).items;
}
function D7({ active: e, file: t, surface: n, dirty: o, busy: s, revoked: a, suspended: i, signal: r }) {
  const c = E7(), f = /* @__PURE__ */ Pe([]), u = /* @__PURE__ */ Pe(null), h = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(!1), v = /* @__PURE__ */ H(""), m = /* @__PURE__ */ H(!0);
  let g = null;
  function w(Q) {
    g = Q;
  }
  function k(Q) {
    p.value = !1, v.value = Q?.id || "", n.value?.follow(Q?.view || null);
  }
  function x(Q) {
    k(null), p.value = Q, g = n.value?.viewport(), re(0);
  }
  $e(m, () => {
    N = {}, re(0);
  });
  const _ = /* @__PURE__ */ Pe(null), z = /* @__PURE__ */ H(""), S = /* @__PURE__ */ H(!1), E = /* @__PURE__ */ H(!document.hidden), O = F(() => e.value && E.value);
  let R = null, P = [], N = {}, V = 0, L = 0, W = 0, B, K, T = "", I = null;
  const G = () => R !== null && !!t.value && !r.aborted && !a.value && !i.value;
  function oe() {
    R = P = n.value.snapshot(), re(0);
  }
  function ie(Q, ue) {
    fe(), t.value = Q, R = P = ue, _.value = null, V = 0, I = null, z.value = "", we(), re(0);
  }
  function ne(Q) {
    P = ff(P, Q), o.value = !0, c.activity(), L ||= Date.now() + 1800, W = Math.min(L, Date.now() + (f.value.length ? 300 : 450)), V || re(W - Date.now());
  }
  function ve(Q) {
    N = Q || {}, m.value && f.value.length && c.activity() && !V && !o.value && !K && re(180);
  }
  function we() {
    o.value = !1, W = L = 0, n.value?.saved();
  }
  function re(Q) {
    clearTimeout(B), !(!G() || !O.value && (!o.value || _.value || !t.value.editable)) && (B = setTimeout(() => {
      X();
    }, Math.max(0, Q)));
  }
  function fe() {
    const Q = T;
    f.value = [], c.received([], !1), p.value = !1, u.value = null, v.value && k(null), T = "", N = {}, Q && Lo(Q, { leave: !0 }).catch(() => {
    });
  }
  function J(Q, ue, he) {
    const ae = T7(R, P, ue, he);
    if (ae.conflicts.length) {
      _.value = { latest: Q, incoming: ue, entries: L7(ae.conflicts, P, ue) };
      return;
    }
    n.value.applyRemote(ae.items), R = ue, P = ae.items, _.value = null, t.value = Q, ae.pending ? (o.value = !0, W = Date.now()) : we();
  }
  function le(Q, ue) {
    if (!_.value || ue && ue !== _.value.entries || Q !== "remote" && !t.value.editable || Q !== "both" && Q !== "remote" && !(Q instanceof Map)) return;
    const { latest: he, incoming: ae } = _.value;
    try {
      J(he, ae, Q), z.value = "", re(0);
    } catch (ke) {
      z.value = Ao(ke);
    }
  }
  function q(Q, ue, he, ae, ke) {
    if (h.value = !!he, c.received(Q || [], ke) && (f.value = Q || []), u.value = ue ? { ...ue, received: Date.now() } : null, ae || (p.value = !1), v.value) {
      const me = f.value.find((xe) => xe.id === v.value);
      me?.view ? n.value?.follow(me.view) : k(null);
    }
  }
  async function de() {
    const Q = t.value.id, ue = O.value;
    ue && (T = Q);
    const he = _.value?.latest.revision || t.value.revision, ae = _.value?.incoming || R, ke = { snapshot: !0, since: he, changes: !0 };
    ue && Object.assign(ke, { join: ue, point: m.value ? N : {}, present: p.value ? g || {} : {} });
    const {
      peers: me,
      timer: xe,
      live: Ce,
      content: Ie,
      changes: Fe,
      ...Ee
    } = await Lo(Q, ke, r);
    if (!G()) return;
    if (ue && O.value && q(me, xe, Ce, Ee.editable, Ee.revision !== he), Ee.revision === t.value.revision) {
      _.value = null, Object.keys(Ee).some((it) => Ee[it] !== t.value[it]) && (t.value = Ee);
      return;
    }
    if (t.value = {
      ...t.value,
      editable: Ee.editable,
      shareable: Ee.shareable,
      path: Ee.path,
      name: Ee.name
    }, Ee.revision === _.value?.latest.revision) {
      _.value = { ..._.value, latest: Ee };
      return;
    }
    const et = Fe !== void 0 ? I7(ae, Fe) : (await vd(lf(Ee, Ie))).items;
    G() && (I && JSON.stringify(I) === JSON.stringify(et) && (R = I), I = null, J(Ee, et));
  }
  async function pe() {
    S.value = !0;
    const Q = P;
    I = Q;
    const ue = await Hg(t.value, P7(R, Q), r);
    G() && (t.value = ue, R = Q, I = null, P === Q && we());
  }
  async function C(Q) {
    if (!r.aborted) {
      if (Q.cause === 401) {
        i.value = !0;
        return;
      }
      if (Q.cause === 404 || Q.cause === 403 && !S.value) {
        await mi(r) ? a.value = !0 : i.value = !0, fe();
        return;
      }
      Q.cause === 403 && (t.value = { ...t.value, editable: !1 }), V = Math.min(V + 1, 7), (![409, 412, 423].includes(Q.cause) || V > 3) && (z.value = Ao(Q));
    }
  }
  async function j(Q) {
    try {
      const ue = O.value && c.overdue(f.value.length, p.value || v.value);
      (Q || V || ue || !o.value || _.value || !t.value.editable || W > Date.now()) && await de(), G() && o.value && t.value.editable && !_.value && (Q || Date.now() >= W) && await pe(), G() && (z.value = o.value && !t.value.editable ? d("Je kunt dit bord nu alleen bekijken. Sla je wijzigingen op als kopie.") : "", V = 0);
    } catch (ue) {
      await C(ue);
    } finally {
      S.value = !1;
    }
  }
  function X(Q = !1) {
    return K ? Q ? K.then(() => X(!0)) : K : G() ? s.value ? (re(400), Promise.resolve()) : (K = j(Q).finally(() => {
      K = null;
      const ue = c.interval(f.value.length, p.value || v.value), he = o.value && t.value?.editable && !_.value ? W - Date.now() : ue;
      re(V ? Math.min(150 * 2 ** V, 15e3) + Math.random() * 180 : Math.min(ue, he));
    }), K) : Promise.resolve();
  }
  async function te() {
    K && await K;
  }
  function U() {
    E.value = !document.hidden;
  }
  function ee() {
    re(0);
  }
  return $e(O, (Q) => {
    Q || fe(), re(0);
  }), at(() => {
    document.addEventListener("visibilitychange", U), window.addEventListener("online", ee);
  }), ot(() => {
    clearTimeout(B), fe(), document.removeEventListener("visibilitychange", U), window.removeEventListener("online", ee);
  }), {
    clock: u,
    available: h,
    presenting: p,
    following: v,
    broadcast: m,
    viewport: w,
    follow: k,
    present: x,
    peers: f,
    problem: z,
    saving: S,
    conflict: _,
    initialize: oe,
    patch: ne,
    pointer: ve,
    resolve: le,
    flush: X,
    idle: te,
    reset: ie
  };
}
function R7({ active: e, board: t, file: n, archived: o, revoked: s, suspended: a, problem: i, signal: r, busy: c }) {
  let f;
  async function u(m, g, w) {
    if (!(r.aborted || n.value !== g))
      if (m.cause === 401) a.value = !0;
      else if ([403, 404].includes(m.cause)) {
        const k = await mi(r);
        !r.aborted && n.value === g && (k ? s.value = !0 : a.value = !0);
      } else (!t || w || !g) && (i.value = d("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw."));
  }
  async function h({ copy: m = !1 } = {}) {
    const g = n.value;
    if (r.aborted || s.value) return !1;
    if (a.value) {
      if (!await mi(r)) return !1;
      g || (a.value = !1);
    }
    if (!g && !o) return !0;
    try {
      const w = await Lo((g || o).id, {}, r);
      if (r.aborted || n.value !== g) return !1;
      if (a.value = !1, !g || ((w.editable !== g.editable || w.shareable !== g.shareable) && (n.value = { ...g, editable: w.editable, shareable: w.shareable }), m)) return !0;
      const k = w.etag === g.etag && w.path === g.path && w.revision === g.revision;
      return !k && !t && (i.value = d("Het bestand is ergens anders aangepast of verplaatst. Bewaar je werk als kopie.")), k;
    } catch (w) {
      return await u(w, g, m), !1;
    }
  }
  const p = () => t && !!n.value;
  function v() {
    clearTimeout(f), !(p() || r.aborted || !e.value || s.value || document.hidden) && (c.value || h(), f = setTimeout(v, 3e4));
  }
  return $e(e, v), at(() => {
    document.addEventListener("visibilitychange", v), p() || (f = setTimeout(v, 3e4));
  }), ot(() => {
    clearTimeout(f), document.removeEventListener("visibilitychange", v);
  }), h;
}
function N7(e) {
  const t = e?.panel;
  if (!t || e.enabled === !1 || !["provider", "id", "alias", "name"].every((i) => typeof t[i] == "string") || !/^[a-z][a-z0-9_]{0,63}$/.test(t.provider) || !/^[a-zA-Z0-9_-]{1,128}$/.test(t.id) || !/^[a-z][a-z0-9_-]{0,63}$/.test(t.alias) || !t.name.trim() || !Array.isArray(e.apps))
    return null;
  const n = e.apps.find((i) => i?.id === t.id);
  if (!n || typeof n.app != "string" || !n.app || n.href !== e.links?.[t.id]) return null;
  const o = Sr(n.href), s = Sr(t.icon), a = Sr(t.script);
  return !o || o.search || o.hash || !s || !a || a.hash || !a.pathname.endsWith("/" + t.provider + "/js/assistant.js") || !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(a.search) ? null : { ...t, app: n.app, href: o.href, icon: s.href, script: a.href };
}
const B7 = {
  diagrams: [
    "diagram.addShape",
    "diagram.addConnector",
    "diagram.updateShape",
    "diagram.updateConnector",
    "diagram.template",
    "diagram.addPage",
    "diagram.openPage",
    "diagram.select",
    "diagram.deleteSelection",
    "diagram.undo",
    "diagram.redo"
  ],
  whiteboards: [
    "board.add",
    "board.update",
    "board.template",
    "board.vote",
    "board.arrange",
    "board.delete",
    "board.focus",
    "board.fit",
    "board.undo",
    "board.redo"
  ],
  photoeditor: [
    "photo.adjust",
    "photo.autoLight",
    "photo.crop",
    "photo.filter",
    "photo.flip",
    "photo.rotate",
    "photo.text",
    "photo.redact",
    "photo.smartFill",
    "photo.undo",
    "photo.redo",
    "photo.reset"
  ]
}, V7 = /* @__PURE__ */ new Set(["diagram.select", "diagram.openPage", "board.focus", "board.fit"]);
function F7(e, t) {
  return t.pending || t.ready === !1 ? [] : B7[e].filter((n) => t.readOnly && !V7.has(n) ? !1 : n.endsWith(".undo") ? t.canUndo : n.endsWith(".redo") ? t.canRedo : n === "diagram.template" ? !t.shapeCount && !t.connectorCount : n === "diagram.deleteSelection" ? !!t.selectionCount : n === "board.arrange" ? !!t.canArrange : n === "board.delete" ? !!t.selected?.length : !0);
}
function q7(e, t, n) {
  if (["board.delete", "board.update", "board.vote", "board.focus"].includes(t))
    return t === "board.delete" && !e.selected?.includes(n.id) ? !1 : e.items.some((s) => s.id === n.id);
  if (!t.startsWith("diagram.")) return !0;
  if (t === "diagram.openPage") return e.pages.some((s) => s.id === n.id);
  const o = new Set(e.items.map((s) => s.id));
  return t === "diagram.addConnector" ? o.has(n.from) && o.has(n.to) : t === "diagram.select" || t === "diagram.deleteSelection" ? Array.isArray(n.ids) && n.ids.every((s) => o.has(s)) : t.startsWith("diagram.update") ? o.has(n.id) && (!n.from || o.has(n.from)) && (!n.to || o.has(n.to)) : !0;
}
function H7({ kind: e, anchor: t, editor: n, alive: o, readOnly: s, filename: a, verify: i, signal: r }) {
  if (!N7(Lg)) return () => {
  };
  let c = !1, f = 0, u = "";
  const h = () => {
    f++, u = "";
  };
  return $e(o, h, { flush: "sync" }), $e(
    t,
    (p, v, m) => {
      if (!p) return;
      function g() {
        if (r.aborted || !o.value || !n.value || !p.isConnected || !p.getClientRects().length || !document.body.classList.contains("wp-assistant-ready") || document.hidden || p.closest("[inert]") || document.querySelector("dialog[open],.oe-more[open],.oe-workshop"))
          return null;
        const x = e === "photoeditor" ? n.value.context() : n.value.visibleContext?.();
        if (!x || x.ready === !1 || x.pending) return null;
        x.readOnly = !!x.readOnly || s.value;
        const _ = JSON.stringify([a.value, x]);
        return _ !== u && (f++, u = _), {
          revision: f,
          title: a.value,
          commands: F7(e, x),
          state: JSON.parse(JSON.stringify(x))
        };
      }
      async function w(x, _, z, S) {
        if (c || S?.aborted || typeof _ != "string" || _.length > 500) return !1;
        const E = g();
        if (!E || z !== E.revision || !E.commands.includes(x)) return !1;
        c = !0;
        try {
          const O = JSON.parse(_);
          if (!O || Array.isArray(O) || typeof O != "object" || !q7(E.state, x, O) || !await i() || S?.aborted || r.aborted) return !1;
          const R = g();
          if (!R || R.revision !== z || !R.commands.includes(x)) return !1;
          const P = await n.value.execute(x, O);
          return h(), !!P && P.ok !== !1 && P.changed !== !1;
        } catch {
          return !1;
        } finally {
          c = !1;
        }
      }
      const k = Object.freeze({ version: 1, kind: e, snapshot: g, execute: w });
      Object.defineProperty(p, "oneSpaceEditor", { value: k, configurable: !0 }), m(() => {
        p.oneSpaceEditor === k && delete p.oneSpaceEditor;
      });
    },
    { flush: "post" }
  ), h;
}
const U7 = ["onKeydown"], W7 = ["aria-label", "title"], K7 = ["disabled"], G7 = ["disabled"], X7 = ["href"], Z7 = {
  __name: "DocumentMenu",
  props: { id: { type: String, required: !0 }, canCopy: Boolean, busy: Boolean },
  emits: ["copy", "history"],
  setup(e, { emit: t }) {
    const n = t;
    function o(r) {
      a(), n(r);
    }
    const s = /* @__PURE__ */ H(null);
    function a() {
      s.value?.open && (s.value.open = !1, s.value.querySelector("summary")?.focus());
    }
    function i(r) {
      s.value?.open && !s.value.contains(r.target) && (s.value.open = !1);
    }
    return at(() => {
      document.addEventListener("pointerdown", i, !0), document.addEventListener("focusin", i);
    }), ot(() => {
      document.removeEventListener("pointerdown", i, !0), document.removeEventListener("focusin", i);
    }), (r, c) => (y(), $("details", {
      ref_key: "details",
      ref: s,
      class: "oe-more",
      onKeydown: It(Ve(a, ["stop"]), ["esc"])
    }, [
      b("summary", {
        class: "oe-btn oe-square",
        "aria-label": l(d)("Meer opties"),
        title: l(d)("Meer opties")
      }, [
        D(l(Cd))
      ], 8, W7),
      b("div", null, [
        e.canCopy ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[0] || (c[0] = (f) => o("copy"))
        }, [
          D(l(ka)),
          ce(M(l(d)("Kopie opslaan")), 1)
        ], 8, K7)) : A("", !0),
        l(zn).editors?.versions ? (y(), $("button", {
          key: 1,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[1] || (c[1] = (f) => o("history"))
        }, [
          D(l(Bd)),
          ce(M(l(d)("Versiegeschiedenis")), 1)
        ], 8, G7)) : A("", !0),
        b("a", {
          class: "oe-btn",
          href: l(gs)("/f/{id}", { id: e.id }) + "?openfile=false",
          rel: "noopener noreferrer",
          target: "_blank",
          onClick: a
        }, [
          D(l(jd)),
          ce(M(l(d)("Tonen in Bestanden")), 1),
          D(l(Eo))
        ], 8, X7)
      ])
    ], 40, U7));
  }
}, Y7 = ["aria-label", "aria-expanded", "title"], J7 = {
  key: 2,
  role: "timer"
}, Q7 = {
  key: 1,
  role: "status",
  class: "oe-clock-notice"
}, e9 = ["aria-expanded", "aria-label", "title"], t9 = {
  key: 1,
  class: "oe-peers"
}, n9 = ["title"], o9 = { key: 0 }, s9 = ["aria-label"], a9 = { class: "oe-session-heading" }, i9 = ["aria-label"], r9 = {
  key: 0,
  class: "oe-actions"
}, l9 = ["disabled"], c9 = ["disabled"], u9 = { class: "oe-presets" }, d9 = ["aria-pressed", "onClick"], f9 = { class: "oe-actions" }, h9 = ["aria-label"], p9 = ["disabled"], v9 = { key: 2 }, m9 = {
  key: 3,
  role: "alert"
}, g9 = { key: 1 }, y9 = {
  key: 2,
  class: "oe-guests"
}, b9 = { class: "oe-peers" }, w9 = ["onClick"], k9 = { key: 3 }, x9 = {
  __name: "BoardWorkshop",
  props: {
    session: { type: Object, required: !0 },
    file: { type: Object, required: !0 },
    active: Boolean
  },
  setup(e) {
    const t = e, { peers: n, presenting: o, following: s, broadcast: a, clock: i, available: r } = t.session, c = /* @__PURE__ */ H(null), f = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(5), h = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(""), v = /* @__PURE__ */ H(Date.now()), m = /* @__PURE__ */ H(null), g = /* @__PURE__ */ H(null), w = /* @__PURE__ */ H(""), k = F(() => n.value.find((ie) => ie.id === s.value)), x = F(() => n.value.length + 1), _ = F(() => X2("Eén deelnemer", "{count} deelnemers", x.value)), z = F(() => a.value ? d("Mijn cursor verbergen") : d("Mijn cursor tonen")), S = F(
      () => k.value ? d("Je volgt {name}", { name: k.value.name }) : o.value ? d("Je presenteert") : _.value
    ), E = d("Gezamenlijke timer"), O = F(() => {
      const ie = i.value;
      if (!ie) return 0;
      const ne = ie.running ? Math.max(0, Math.floor((v.value - ie.received) / 1e3)) : 0;
      return Math.max(0, ie.remaining - ne);
    }), R = F(
      () => [Math.floor(O.value / 60), O.value % 60].map((ie) => String(ie).padStart(2, "0")).join(":")
    ), P = F(() => Number.isInteger(u.value) && u.value >= 1 && u.value <= 90), N = new AbortController();
    let V, L;
    function W() {
      v.value = Date.now(), i.value?.running && O.value === 0 && (w.value = d("De tijd is om"), clearTimeout(L), L = setTimeout(() => {
        w.value = "";
      }, 5e3), i.value = null);
    }
    $e(
      [i, () => t.active],
      () => {
        if (clearInterval(V), !t.active) {
          B();
          return;
        }
        W(), i.value?.running && (V = setInterval(W, 500));
      },
      { immediate: !0 }
    );
    function B(ie = !1) {
      ie && (f.value === "timer" ? m : g).value?.focus(), f.value = "", p.value = "";
    }
    function K(ie) {
      p.value = "", f.value = f.value === ie ? "" : ie;
    }
    async function T(ie) {
      if (!(h.value || !t.active || !t.file.editable || ie === "start" && !P.value)) {
        p.value = w.value = "", h.value = !0;
        try {
          const ne = await qg(
            t.file.id,
            ie,
            ie === "start" ? u.value * 60 : 0,
            i.value?.revision || "",
            N.signal
          );
          if (N.signal.aborted) return;
          i.value = ne ? { ...ne, received: Date.now() } : null, B(!0);
        } catch (ne) {
          if (N.signal.aborted) return;
          p.value = ne.cause === 409 ? d("De timer is al gewijzigd. Controleer de nieuwe tijd.") : d("De timer kon niet worden bijgewerkt.");
        } finally {
          h.value = !1, N.signal.aborted || t.session.flush(!0);
        }
      }
    }
    function I(ie) {
      f.value && !c.value?.contains(ie.target) && B();
    }
    function G() {
      t.session.present(!o.value), B(!0);
    }
    function oe(ie) {
      t.session.follow(ie), B(!0);
    }
    return at(() => {
      document.addEventListener("pointerdown", I, !0), document.addEventListener("focusin", I);
    }), ot(() => {
      N.abort(), clearInterval(V), clearTimeout(L), document.removeEventListener("pointerdown", I, !0), document.removeEventListener("focusin", I);
    }), (ie, ne) => l(r) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: c,
      class: "oe-session",
      onKeydown: ne[8] || (ne[8] = It(Ve((ve) => B(!0), ["stop"]), ["esc"]))
    }, [
      l(i) || e.file.editable ? (y(), $("button", {
        key: 0,
        ref_key: "panelButton",
        ref: m,
        class: Qe(["oe-btn oe-clock", { "oe-running": l(i) }]),
        "aria-label": l(E),
        "aria-expanded": f.value === "timer",
        title: l(E),
        onClick: ne[0] || (ne[0] = (ve) => K("timer"))
      }, [
        l(i) && !l(i).running ? (y(), se(l(dl), { key: 0 })) : (y(), se(l(Ud), { key: 1 })),
        l(i) ? (y(), $("span", J7, M(R.value), 1)) : A("", !0)
      ], 10, Y7)) : A("", !0),
      w.value ? (y(), $("span", Q7, M(w.value), 1)) : A("", !0),
      b("button", {
        ref_key: "peopleButton",
        ref: g,
        class: "oe-btn oe-people",
        "aria-expanded": f.value === "members",
        "aria-label": S.value,
        title: S.value,
        onClick: ne[1] || (ne[1] = (ve) => K("members"))
      }, [
        k.value || l(o) ? (y(), $(Z, { key: 0 }, [
          D(l(tu)),
          b("span", null, M(S.value), 1)
        ], 64)) : l(n).length ? (y(), $("span", t9, [
          (y(!0), $(Z, null, ge(l(n).slice(0, 3), (ve) => (y(), $("span", {
            key: ve.id,
            style: Te({ "--peer": ve.color }),
            title: ve.name
          }, M(Array.from(ve.name)[0]?.toUpperCase()), 13, n9))), 128)),
          l(n).length > 3 ? (y(), $("span", o9, "+" + M(l(n).length - 3), 1)) : A("", !0),
          l(n).some((ve) => ve.view) ? (y(), se(l(tu), { key: 1 })) : A("", !0)
        ])) : (y(), $(Z, { key: 2 }, [
          D(l(og)),
          b("span", null, M(x.value), 1)
        ], 64))
      ], 8, e9),
      f.value ? (y(), $("section", {
        key: 2,
        class: "oe-workshop",
        "aria-label": f.value === "timer" ? l(E) : _.value
      }, [
        b("div", a9, [
          b("strong", null, M(f.value === "timer" ? l(E) : _.value), 1),
          b("button", {
            class: "oe-btn oe-square",
            "aria-label": l(d)("Sluiten"),
            onClick: ne[2] || (ne[2] = (ve) => B(!0))
          }, [
            D(l(_t))
          ], 8, i9)
        ]),
        f.value === "timer" ? (y(), $(Z, { key: 0 }, [
          l(i) ? (y(), $(Z, { key: 0 }, [
            b("div", {
              class: "oe-countdown",
              style: Te({ "--fraction": O.value / l(i).duration * 100 + "%" })
            }, [
              b("span", null, M(R.value), 1)
            ], 4),
            b("p", null, M(l(d)("Gestart door {name}", { name: l(i).owner })), 1),
            e.file.editable ? (y(), $("div", r9, [
              b("button", {
                class: "oe-btn oe-primary",
                disabled: h.value,
                onClick: ne[3] || (ne[3] = (ve) => T(l(i).running ? "pause" : "resume"))
              }, [
                l(i).running ? (y(), se(l(dl), { key: 0 })) : (y(), se(l(na), { key: 1 })),
                ce(M(l(i).running ? l(d)("Pauzeren") : l(d)("Hervatten")), 1)
              ], 8, l9),
              b("button", {
                class: "oe-btn oe-secondary",
                disabled: h.value,
                onClick: ne[4] || (ne[4] = (ve) => T("stop"))
              }, [
                D(l(ms)),
                ce(M(l(d)("Stoppen")), 1)
              ], 8, c9)
            ])) : A("", !0)
          ], 64)) : e.file.editable ? (y(), $("form", {
            key: 1,
            onSubmit: ne[6] || (ne[6] = Ve((ve) => T("start"), ["prevent"]))
          }, [
            b("p", null, M(l(d)("De tijd is zichtbaar voor iedereen op dit bord.")), 1),
            b("div", u9, [
              (y(), $(Z, null, ge([3, 5, 10, 15], (ve) => b("button", {
                key: ve,
                class: "oe-btn",
                type: "button",
                "aria-pressed": u.value === ve,
                onClick: (we) => u.value = ve
              }, M(l(d)("{minutes} min", { minutes: ve })), 9, d9)), 64))
            ]),
            b("div", f9, [
              b("label", null, [
                Pt(b("input", {
                  "onUpdate:modelValue": ne[5] || (ne[5] = (ve) => u.value = ve),
                  "aria-label": l(d)("Minuten"),
                  type: "number",
                  min: "1",
                  max: "90",
                  step: "1",
                  required: ""
                }, null, 8, h9), [
                  [
                    xn,
                    u.value,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                ce(M(l(d)("Minuten")), 1)
              ]),
              b("button", {
                class: "oe-btn oe-primary",
                type: "submit",
                disabled: !P.value || h.value
              }, [
                D(l(na)),
                ce(M(l(d)("Timer starten")), 1)
              ], 8, p9)
            ])
          ], 32)) : (y(), $("p", v9, M(l(d)("De timer is gestopt.")), 1)),
          p.value ? (y(), $("p", m9, M(p.value), 1)) : A("", !0)
        ], 64)) : (y(), $(Z, { key: 1 }, [
          e.file.editable ? (y(), $("button", {
            key: 0,
            class: Qe(["oe-btn oe-session-action", l(o) ? "oe-secondary" : "oe-primary"]),
            onClick: G
          }, [
            l(o) ? (y(), se(l(y8), { key: 0 })) : (y(), se(l(w8), { key: 1 })),
            ce(M(l(o) ? l(d)("Presentatie stoppen") : l(d)("Mijn bordweergave presenteren")), 1)
          ], 2)) : A("", !0),
          e.file.editable ? (y(), $("p", g9, M(l(d)("Anderen kunnen ervoor kiezen om jouw weergave van dit bord te volgen.")), 1)) : A("", !0),
          l(n).length ? (y(), $("div", y9, [
            (y(!0), $(Z, null, ge(l(n), (ve) => (y(), $("div", {
              key: ve.id,
              class: "oe-guest"
            }, [
              b("div", b9, [
                b("span", {
                  style: Te({ "--peer": ve.color })
                }, M(Array.from(ve.name)[0]?.toUpperCase()), 5)
              ]),
              b("div", null, [
                b("strong", null, M(ve.name), 1),
                b("span", null, M(ve.view ? l(d)("Presenteert") : ve.editable ? l(d)("Kan bewerken") : l(d)("Kan bekijken")), 1)
              ]),
              ve.view ? (y(), $("button", {
                key: 0,
                class: "oe-btn oe-secondary",
                onClick: (we) => oe(ve.id === l(s) ? null : ve)
              }, [
                D(l(Ed)),
                ce(M(ve.id === l(s) ? l(d)("Niet meer volgen") : l(d)("Volgen")), 1)
              ], 8, w9)) : A("", !0)
            ]))), 128))
          ])) : (y(), $("p", k9, M(l(d)("Deel het whiteboard om samen te werken.")), 1)),
          b("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: ne[7] || (ne[7] = (ve) => a.value = !l(a))
          }, [
            l(a) ? (y(), se(l(Sd), { key: 0 })) : (y(), se(l(or), { key: 1 })),
            ce(M(z.value), 1)
          ])
        ], 64))
      ], 8, s9)) : A("", !0)
    ], 544)) : A("", !0);
  }
}, $9 = { class: "oe-filetitle" }, M9 = {
  key: 0,
  class: "oe-invite"
}, _9 = { class: "oe-filter" }, C9 = ["aria-label", "placeholder"], z9 = {
  key: 0,
  class: "oe-results"
}, S9 = {
  key: 0,
  role: "status"
}, E9 = { key: 1 }, O9 = ["onClick"], j9 = { key: 0 }, A9 = {
  key: 1,
  class: "oe-recipient"
}, L9 = ["disabled", "aria-label"], T9 = ["aria-label", "disabled"], P9 = { value: !1 }, I9 = {
  key: 0,
  value: !0
}, D9 = ["disabled"], R9 = {
  key: 1,
  role: "alert"
}, N9 = {
  key: 2,
  role: "status"
}, B9 = ["value", "aria-label"], V9 = ["href"], F9 = ["disabled"], q9 = {
  __name: "ShareDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = F(() => df(t.kind, t.file.id)), o = F(() => gs("/f/{id}", { id: t.file.id }) + "?openfile=false&opendetails=true"), s = /* @__PURE__ */ H(""), a = /* @__PURE__ */ H(!1), i = /* @__PURE__ */ H(""), r = /* @__PURE__ */ H(""), c = /* @__PURE__ */ H(!1), f = /* @__PURE__ */ Pe([]), u = /* @__PURE__ */ Pe(null), h = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(!1), v = new AbortController();
    $e(s, (x, _, z) => {
      const S = new AbortController();
      if (h.value = !1, f.value = [], x.trim().length < 2 || u.value) return;
      h.value = !0;
      const E = setTimeout(async () => {
        try {
          const O = await y7(x.trim(), S.signal);
          S.signal.aborted || (f.value = O);
        } catch {
          S.signal.aborted || (r.value = d("Kan geen personen zoeken. Probeer het opnieuw."));
        } finally {
          S.signal.aborted || (h.value = !1);
        }
      }, 280);
      z(() => {
        clearTimeout(E), S.abort();
      });
    }), ot(() => v.abort());
    function m() {
      i.value = r.value = "", p.value = !1;
    }
    function g(x) {
      m(), u.value = x, s.value = "", c.value = !1;
    }
    async function w() {
      if (!u.value || a.value || !t.file.shareable) return;
      a.value = !0;
      const { uid: x, label: _ } = u.value;
      m();
      try {
        await b7(t.file, x, c.value, v.signal), g(null), i.value = d("Gedeeld met {name}.", { name: _ });
      } catch {
        r.value = d("Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft.");
      } finally {
        a.value = !1;
      }
    }
    async function k() {
      m();
      try {
        await navigator.clipboard.writeText(n.value), i.value = d("Link gekopieerd");
      } catch {
        p.value = !0;
      }
    }
    return (x, _) => (y(), se(Ma, {
      title: l(d)("Delen"),
      busy: a.value,
      onClose: _[5] || (_[5] = (z) => x.$emit("close"))
    }, {
      default: Ae(() => [
        b("p", $9, M(e.file.name), 1),
        e.file.shareable ? (y(), $("form", {
          key: 0,
          onSubmit: Ve(w, ["prevent"])
        }, [
          u.value ? (y(), $("div", A9, [
            b("div", null, [
              b("span", null, M(u.value.label), 1),
              b("button", {
                type: "button",
                class: "oe-btn oe-square",
                disabled: a.value,
                "aria-label": l(d)("Andere persoon kiezen"),
                onClick: _[1] || (_[1] = (z) => g(null))
              }, [
                D(l(_t))
              ], 8, L9)
            ]),
            Pt(b("select", {
              "onUpdate:modelValue": _[2] || (_[2] = (z) => c.value = z),
              "aria-label": l(d)("Rechten"),
              disabled: a.value
            }, [
              b("option", P9, M(l(d)("Kan bekijken")), 1),
              e.file.editable ? (y(), $("option", I9, M(l(d)("Kan bewerken")), 1)) : A("", !0)
            ], 8, T9), [
              [W2, c.value]
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: a.value
            }, [
              D(l(Q8)),
              ce(M(l(d)("Delen")), 1)
            ], 8, D9)
          ])) : (y(), $("div", M9, [
            b("label", _9, [
              D(l(Ro)),
              Pt(b("input", {
                "onUpdate:modelValue": _[0] || (_[0] = (z) => s.value = z),
                type: "search",
                "aria-label": l(d)("Zoek een persoon"),
                placeholder: l(d)("Zoek een persoon"),
                autocomplete: "off",
                autofocus: "",
                maxlength: "125",
                onInput: m
              }, null, 40, C9), [
                [xn, s.value]
              ])
            ]),
            s.value.trim().length >= 2 ? (y(), $("div", z9, [
              h.value ? (y(), $("p", S9, M(l(d)("Zoeken…")), 1)) : !f.value.length && !r.value ? (y(), $("p", E9, M(l(d)("Geen personen gevonden.")), 1)) : A("", !0),
              (y(!0), $(Z, null, ge(f.value, (z) => (y(), $("button", {
                key: z.uid,
                class: "oe-btn",
                type: "button",
                onClick: (S) => g(z)
              }, [
                D(l(tg)),
                b("span", null, M(z.label), 1),
                _[6] || (_[6] = ce()),
                z.label !== z.uid ? (y(), $("small", j9, M(z.uid), 1)) : A("", !0)
              ], 8, O9))), 128))
            ])) : A("", !0)
          ]))
        ], 32)) : A("", !0),
        r.value ? (y(), $("p", R9, M(r.value), 1)) : A("", !0),
        i.value ? (y(), $("p", N9, M(i.value), 1)) : A("", !0),
        b("p", null, M(l(d)("De link werkt alleen voor mensen die al toegang hebben.")), 1),
        p.value ? (y(), $("input", {
          key: 3,
          readonly: "",
          value: n.value,
          "aria-label": l(d)("Link"),
          onFocus: _[3] || (_[3] = (z) => z.target.select()),
          onClick: _[4] || (_[4] = (z) => z.target.select())
        }, null, 40, B9)) : A("", !0),
        b("footer", null, [
          b("a", {
            class: "oe-btn",
            href: o.value,
            target: "_blank",
            rel: "noopener noreferrer"
          }, [
            ce(M(l(d)("Rechten beheren")), 1),
            D(l(zd))
          ], 8, V9),
          b("button", {
            class: "oe-btn oe-secondary",
            disabled: a.value,
            type: "button",
            onClick: k
          }, [
            D(l(S6)),
            ce(M(l(d)("Link kopiëren")), 1)
          ], 8, F9)
        ])
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, H9 = {
  key: 0,
  class: "oe-bar"
}, U9 = ["disabled", "aria-label", "title"], W9 = ["title"], K9 = { role: "status" }, G9 = ["disabled", "aria-label", "title"], X9 = ["aria-label", "disabled"], Z9 = {
  key: 2,
  class: "oe-warning",
  role: "alert"
}, Y9 = {
  key: 3,
  class: "oe-warning",
  role: "alert"
}, J9 = ["aria-label"], Q9 = ["inert"], eb = {
  __name: "DocumentDesk",
  props: {
    kind: { type: String, required: !0 },
    active: Boolean,
    opened: { type: Object, required: !0 },
    surface: { type: Object, required: !0 }
  },
  emits: ["back", "saved", "reload"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, a = o.kind === "whiteboards", i = o.kind === "photoeditor", r = new AbortController(), { signal: c } = r, f = /* @__PURE__ */ Pe(o.opened.file), u = /* @__PURE__ */ H(null), h = /* @__PURE__ */ H(null), p = /* @__PURE__ */ H(!1), v = /* @__PURE__ */ H(!1), m = /* @__PURE__ */ ih(o, "active"), g = F(() => m.value && !p.value), w = /* @__PURE__ */ H(!1), k = /* @__PURE__ */ H(!1), x = /* @__PURE__ */ H(!1), _ = /* @__PURE__ */ H(""), z = /* @__PURE__ */ H(""), S = /* @__PURE__ */ H(!1), E = /* @__PURE__ */ H(""), O = /* @__PURE__ */ H(""), R = o.opened.archived, P = /* @__PURE__ */ H(
      !!R || i || !!f.value && !f.value.name.toLowerCase().endsWith(Un[o.kind].suffix)
    ), N = F(
      () => f.value?.name || o.opened.source?.name || ml(o.kind) + Un[o.kind].suffix
    ), V = F(() => {
      const te = sf(N.value) || ml(o.kind);
      return f.value ? d("{name} - kopie", { name: te }) : te;
    }), L = { active: g, file: f, surface: u, dirty: x, busy: k, revoked: S, suspended: p, signal: c }, W = D7(L), { peers: B, saving: K, conflict: T } = W, I = R7({ ...L, board: a, archived: R, problem: _ }), G = F(() => !!f.value && !f.value.editable), oe = F(() => f.value?.id || o.opened.history || "new"), ie = F(() => i && G.value && x.value), ne = F(() => a && !!f.value), ve = F(() => !S.value && (x.value || v.value)), we = F(() => G.value ? d("Alleen-lezen") : k.value || K.value ? d("Opslaan…") : w.value ? T.value || W.problem.value ? d("Synchronisatie gepauzeerd") : f.value ? x.value ? d("Niet opgeslagen") : ne.value ? d("Automatisch opgeslagen") : P.value ? d("Origineel behouden") : d("Opgeslagen") : d(R ? "Kopie van eerdere versie" : "Nog niet opgeslagen") : d("Bestand openen…")), re = F(
      () => w.value && g.value && !v.value && !E.value && !k.value && !z.value && !S.value && !T.value && !W.problem.value
    ), fe = H7({ kind: o.kind, anchor: h, editor: u, alive: re, readOnly: G, filename: N, verify: I, signal: c });
    async function J() {
      if (await yt(), !(!u.value || c.aborted) && (a && W.initialize(), w.value = !0, o.opened.template))
        try {
          const te = await u.value.execute(a ? "board.template" : "diagram.template", {
            name: o.opened.template
          });
          te?.ok === !1 && (_.value = te.error);
        } catch (te) {
          _.value = Ao(te);
        }
    }
    function le(te) {
      x.value = te, fe();
    }
    function q() {
      k.value || (E.value = "", O.value = "", _.value = "");
    }
    function de(te = !1, U = "") {
      if (!(!w.value || !g.value || k.value || S.value)) {
        if (i && u.value.context().pending) {
          _.value = d("Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.");
          return;
        }
        O.value = U, _.value = "", te || !f.value || P.value || G.value || T.value ? E.value = "save" : a ? W.flush(!0) : pe(f.value.path);
      }
    }
    async function pe(te) {
      if (!(!g.value || !w.value || k.value || S.value)) {
        k.value = !0, _.value = "";
        try {
          if (a && await W.idle(), c.aborted || S.value || E.value === "save" && (f.value || R) && !await I({ copy: !0 })) return;
          const U = await (a ? u.value.serializeCopy() : u.value.serialize());
          ys(o.kind, te.split("/").pop(), U.size);
          const ee = await Fg(te, U, E.value === "save" ? null : f.value, c);
          if (c.aborted) return;
          a ? W.reset(ee, u.value.acceptCopy()) : (f.value = ee, x.value = !1, i ? w.value = !1 : u.value.saved()), P.value = i, E.value = O.value, O.value = "", s("saved", ee.id, i ? { file: ee, source: U } : null);
        } catch (U) {
          c.aborted || (U.cause === 401 ? (_.value = "", p.value = !0) : _.value = Ao(U));
        } finally {
          k.value = !1;
        }
      }
    }
    async function C() {
      if (!f.value || x.value && !a || i && u.value.context().pending) {
        de(!0, "share");
        return;
      }
      a && (x.value || K.value) && await W.flush(!0), !(!g.value || k.value || x.value || T.value || W.problem.value || S.value) && await I() && (E.value = "share");
    }
    async function j() {
      if (!(k.value || !p.value)) {
        k.value = !0;
        try {
          await I(), !p.value && a && await yt();
        } finally {
          k.value = !1;
        }
        !p.value && a && W.flush(!0);
      }
    }
    function X(te) {
      !g.value || !w.value || E.value || te.defaultPrevented || (te.ctrlKey || te.metaKey) && te.key.toLowerCase() === "s" && !te.altKey && (te.preventDefault(), !G.value && !T.value && de(te.shiftKey));
    }
    return $e(g, (te) => {
      te || q();
    }), at(() => window.addEventListener("keydown", X)), ot(() => {
      r.abort(), window.removeEventListener("keydown", X);
    }), t({ path: oe, unsaved: ve, busy: k }), (te, U) => (y(), $(Z, null, [
      S.value || z.value || p.value ? (y(), se(Xy, {
        key: 0,
        kind: e.kind,
        revoked: S.value,
        failed: z.value,
        busy: k.value,
        retry: !!f.value && !x.value,
        onBack: U[0] || (U[0] = (ee) => s("back")),
        onReload: U[1] || (U[1] = (ee) => s("reload", oe.value)),
        onResume: j
      }, null, 8, ["kind", "revoked", "failed", "busy", "retry"])) : A("", !0),
      !S.value && !z.value ? (y(), $(Z, { key: 1 }, [
        p.value ? A("", !0) : (y(), $("div", H9, [
          b("button", {
            class: "oe-btn oe-square",
            disabled: k.value,
            "aria-label": l(d)("Terug naar {app}", { app: l(oa)(e.kind) }),
            title: l(oa)(e.kind),
            onClick: U[2] || (U[2] = (ee) => s("back"))
          }, [
            D(l($d))
          ], 8, U9),
          b("div", {
            ref_key: "title",
            ref: h,
            class: "oe-identity",
            title: N.value + " · " + we.value
          }, [
            b("strong", null, M(N.value), 1),
            b("span", K9, [
              G.value ? (y(), se(l(xa), { key: 0 })) : k.value || l(K) ? (y(), se(l(nr), {
                key: 1,
                class: "oe-spin"
              })) : l(T) || l(W).problem.value ? (y(), se(l(bm), { key: 2 })) : f.value && !x.value && w.value && !P.value ? (y(), se(l(gm), { key: 3 })) : A("", !0),
              ce(" " + M(we.value), 1)
            ])
          ], 8, W9),
          ne.value ? (y(), se(x9, {
            key: 0,
            session: l(W),
            file: f.value,
            active: g.value
          }, null, 8, ["session", "file", "active"])) : A("", !0),
          w.value ? (y(), $("button", {
            key: 1,
            class: Qe(["oe-btn", ne.value ? "oe-primary" : "oe-secondary"]),
            disabled: k.value || ie.value || !!l(T) || !!l(W).problem.value,
            "aria-label": l(d)("Delen"),
            title: f.value ? l(d)("Delen") : l(d)("Eerst opslaan en daarna delen"),
            onClick: C
          }, [
            D(l(ag)),
            b("span", null, M(l(d)("Delen")), 1)
          ], 10, G9)) : A("", !0),
          !ne.value && !G.value ? (y(), $("button", {
            key: 2,
            class: "oe-btn oe-primary",
            "aria-label": P.value ? l(d)("Kopie opslaan") : l(d)("Opslaan"),
            disabled: !w.value || k.value || f.value && !x.value && !P.value,
            onClick: U[3] || (U[3] = (ee) => de())
          }, [
            P.value ? (y(), se(l(ka), { key: 0 })) : (y(), se(l(Vd), { key: 1 })),
            b("span", null, M(P.value ? l(d)("Kopie opslaan") : l(d)("Opslaan")), 1)
          ], 8, X9)) : A("", !0),
          w.value && f.value && g.value ? (y(), se(Z7, {
            key: 3,
            id: f.value.id,
            "can-copy": !G.value && (ne.value || !P.value) || !i && G.value && (x.value || v.value),
            busy: k.value,
            onCopy: U[4] || (U[4] = (ee) => de(!0)),
            onHistory: U[5] || (U[5] = (ee) => E.value = "history")
          }, null, 8, ["id", "can-copy", "busy"])) : A("", !0)
        ])),
        g.value && l(T) ? (y(), se(v7, {
          key: 1,
          conflict: l(T),
          "read-only": G.value,
          onResolve: l(W).resolve,
          onCopy: U[6] || (U[6] = (ee) => de(!0))
        }, null, 8, ["conflict", "read-only", "onResolve"])) : A("", !0),
        g.value && ie.value ? (y(), $("div", Z9, [
          b("span", null, M(l(d)(
            "Je kunt deze foto nu alleen bekijken. Laat het tabblad open om je wijzigingen te behouden tot je weer mag bewerken."
          )), 1),
          b("button", {
            class: "oe-btn",
            onClick: U[7] || (U[7] = (ee) => l(I)())
          }, [
            D(l(fl)),
            ce(M(l(d)("Opnieuw proberen")), 1)
          ])
        ])) : A("", !0),
        !p.value && (l(W).problem.value || _.value && !E.value) ? (y(), $("div", Y9, [
          b("span", null, M(l(W).problem.value || _.value), 1),
          l(W).problem.value ? (y(), $("button", {
            key: 0,
            class: "oe-btn",
            onClick: U[8] || (U[8] = (ee) => l(W).flush(!0))
          }, [
            D(l(fl)),
            ce(M(l(d)("Opnieuw proberen")), 1)
          ])) : A("", !0),
          f.value && x.value && !i ? (y(), $("button", {
            key: 1,
            class: "oe-btn",
            onClick: U[9] || (U[9] = (ee) => de(!0))
          }, M(l(d)("Kopie opslaan")), 1)) : A("", !0),
          l(W).problem.value ? A("", !0) : (y(), $("button", {
            key: 2,
            class: "oe-btn oe-square",
            "aria-label": l(d)("Sluiten"),
            onClick: U[10] || (U[10] = (ee) => _.value = "")
          }, [
            D(l(_t))
          ], 8, J9))
        ])) : A("", !0),
        Pt(b("div", {
          class: "oe-workarea",
          inert: k.value || p.value
        }, [
          (y(), se(Et(e.surface), Xo(
            {
              ref_key: "editor",
              ref: u,
              source: e.opened.source,
              filename: N.value,
              "read-only": G.value || !!l(T),
              active: g.value
            },
            a ? {
              peers: l(B),
              actor: l(zn).editors?.actor,
              displayName: l(zn).name,
              canCreateTask: re.value && !!f.value,
              facilitated: ne.value && l(W).available.value
            } : {},
            {
              onReady: J,
              onTask: U[11] || (U[11] = (ee) => a && f.value && re.value && l(Yy)(ee, f.value.id)),
              onDraft: U[12] || (U[12] = (ee) => v.value = ee),
              onDirty: le,
              onError: U[13] || (U[13] = (ee) => z.value = ee),
              onConverted: U[14] || (U[14] = (ee) => P.value = !0),
              onPatch: l(W).patch,
              onViewport: l(W).viewport,
              onUnfollow: U[15] || (U[15] = (ee) => l(W).follow(null)),
              onPointer: l(W).pointer
            }
          ), null, 16, ["source", "filename", "read-only", "active", "onPatch", "onViewport", "onPointer"]))
        ], 8, Q9), [
          [Ql, !p.value]
        ]),
        E.value === "save" && g.value ? (y(), se(uf, {
          key: 4,
          kind: e.kind,
          name: V.value,
          location: l(gi)(f.value?.path),
          error: _.value,
          busy: k.value,
          onClose: q,
          onSave: pe,
          onReset: U[16] || (U[16] = (ee) => _.value = "")
        }, null, 8, ["kind", "name", "location", "error", "busy"])) : E.value === "history" && f.value && g.value ? (y(), se(S7, {
          key: 5,
          kind: e.kind,
          file: f.value,
          onClose: q
        }, null, 8, ["kind", "file"])) : E.value === "share" && f.value && g.value ? (y(), se(q9, {
          key: 6,
          kind: e.kind,
          file: f.value,
          onClose: q
        }, null, 8, ["kind", "file"])) : A("", !0)
      ], 64)) : A("", !0)
    ], 64));
  }
}, tb = ["data-kind"], nb = {
  key: 0,
  class: "oe-center",
  role: "status"
}, ob = {
  key: 1,
  class: "oe-center",
  role: "alert"
}, sb = {
  __name: "DocumentWindow",
  props: {
    kind: { type: String, required: !0 },
    surface: { type: Object, required: !0 },
    active: Boolean,
    path: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Pe(null), o = /* @__PURE__ */ H(null), s = /* @__PURE__ */ H(!1), a = /* @__PURE__ */ H(""), i = /* @__PURE__ */ H(null);
    let r, c, f = 0;
    function u(k = null, x = "") {
      r = { file: null, source: k, template: x }, Ta(t.kind, "new");
    }
    function h(k, x) {
      x && t.kind === "photoeditor" && (n.value = { key: n.value.key, ...x }), t.active && Ta(t.kind, k, !0);
    }
    function p() {
      o.value?.busy || Ta(t.kind);
    }
    async function v(k) {
      c?.abort(), c = new AbortController();
      const { signal: x } = c;
      if (a.value = "", s.value = !1, n.value = null, !!k) {
        if (k === "new") {
          n.value = { key: ++f, ...r || { source: null, file: null } }, r = null;
          return;
        }
        s.value = !0;
        try {
          const _ = cn(k) ? await Vg(t.kind, k, x) : await Kg(t.kind, k, x);
          x.aborted || (n.value = { key: ++f, ..._ });
        } catch (_) {
          x.aborted || (a.value = Ao(_));
        } finally {
          x.aborted || (s.value = !1);
        }
      }
    }
    function m() {
      const k = i.value;
      i.value = null, k !== null && v(k);
    }
    function g() {
      i.value = null, h(o.value?.path || "new");
    }
    $e(
      () => [t.active, t.path],
      ([k, x], _) => {
        if (!k) return;
        const z = o.value?.path;
        if (z) {
          if (z === x) return;
          if (!x && !_?.[0] || o.value.busy) {
            h(z);
            return;
          }
          if (o.value.unsaved) {
            i.value = x;
            return;
          }
        }
        v(x);
      },
      { immediate: !0 }
    );
    function w(k) {
      !o.value?.unsaved && !o.value?.busy || (k.preventDefault(), k.returnValue = !0);
    }
    return at(() => window.addEventListener("beforeunload", w)), ot(() => {
      c?.abort(), window.removeEventListener("beforeunload", w);
    }), (k, x) => (y(), $("div", {
      class: "oe-window",
      "data-kind": e.kind
    }, [
      s.value ? (y(), $("div", nb, [
        D(l(nr), { class: "oe-spin" }),
        ce(M(l(d)("Bestand openen…")), 1)
      ])) : a.value ? (y(), $("div", ob, [
        D(l(Od)),
        b("span", null, M(a.value), 1),
        b("div", null, [
          b("button", {
            class: "oe-btn",
            onClick: p
          }, M(l(oa)(e.kind)), 1),
          b("button", {
            class: "oe-btn oe-primary",
            onClick: x[0] || (x[0] = (_) => v(e.path))
          }, M(l(d)("Opnieuw proberen")), 1)
        ])
      ])) : n.value ? (y(), se(eb, {
        key: n.value.key,
        ref_key: "desk",
        ref: o,
        kind: e.kind,
        active: e.active,
        opened: n.value,
        surface: e.surface,
        onSaved: h,
        onBack: p,
        onReload: x[1] || (x[1] = (_) => v(_))
      }, null, 8, ["kind", "active", "opened", "surface"])) : (y(), se(Hy, {
        key: 3,
        kind: e.kind,
        active: e.active,
        onOpen: x[2] || (x[2] = (_) => l(Ta)(e.kind, _)),
        onCreate: x[3] || (x[3] = (_) => u(null, _)),
        onImport: x[4] || (x[4] = (_) => u(_))
      }, null, 8, ["kind", "active"])),
      i.value !== null && e.active ? (y(), se(Ma, {
        key: 4,
        title: l(d)("Niet-opgeslagen wijzigingen"),
        onClose: g
      }, {
        default: Ae(() => [
          b("p", null, M(l(d)("Als je dit bestand sluit, gaan je niet-opgeslagen wijzigingen verloren.")), 1),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              onClick: m
            }, M(l(d)("Wijzigingen weggooien")), 1),
            b("button", {
              autofocus: "",
              class: "oe-btn oe-primary",
              onClick: g
            }, M(l(d)("Verder bewerken")), 1)
          ])
        ]),
        _: 1
      }, 8, ["title"])) : A("", !0)
    ], 8, tb));
  }
};
function ab(e) {
  const { roots: t, children: n } = ud(e.shapes), o = /* @__PURE__ */ new Map(), s = [];
  let a = 36;
  function i(r, c) {
    o.set(r.id, c);
    for (const f of n.get(r.id) || []) i(f, c);
  }
  for (const r of t) {
    if (r.type === "heading") {
      a = Math.max(a, r.y + r.h + 24);
      continue;
    }
    const c = { item: r, before: /* @__PURE__ */ new Set(), after: /* @__PURE__ */ new Set(), depth: 0, rank: s.length };
    s.push(c), i(r, c);
  }
  for (const r of e.connectors) {
    const c = o.get(r.from), f = o.get(r.to);
    !c || !f || c === f || (f.before.add(c), c.after.add(f));
  }
  return { nodes: s, owners: o, top: a };
}
function ib(e) {
  const t = Math.ceil(Math.sqrt(e.length)), n = [];
  for (let o = 0; o < e.length; o += t) n.push(e.slice(o, o + t));
  return n;
}
function rb(e) {
  const t = new Map(e.map((s) => [s, s.before.size])), n = e.filter((s) => !s.before.size), o = [];
  for (; t.size; ) {
    if (!n.length) {
      let i;
      for (const r of t.keys()) (!i || r.depth > i.depth) && (i = r);
      n.push(i);
    }
    const s = n.shift();
    t.delete(s), (o[s.depth] ||= []).push(s);
    for (const i of s.after) {
      if (!t.has(i)) continue;
      i.depth = Math.max(i.depth, s.depth + 1);
      const r = t.get(i) - 1;
      t.set(i, r), r || n.push(i);
    }
  }
  return o;
}
function Dr(e, t) {
  for (const n of e) {
    const o = (s) => [...s[t]].filter((a) => t === "before" ? a.depth < s.depth : a.depth > s.depth);
    for (const s of n) {
      const a = o(s);
      a.length && (s.rank = a.reduce((i, r) => i + r.rank, 0) / a.length);
    }
    n.sort((s, a) => s.rank - a.rank), n.forEach((s, a) => s.rank = a);
  }
}
function lb(e, t, n) {
  let o = 0;
  return e.map((s) => {
    const a = Math.max(...s.map(({ item: c }) => t ? c.w : c.h)), i = s.reduce((c, { item: f }) => c + (t ? f.h : f.w), 0) + (s.length - 1) * 38, r = { level: s, offset: o, span: a, breadth: i };
    return o += a + n, r;
  });
}
function cb(e, t, n, o) {
  const s = n + e.offset + e.span / 2;
  let a = o - e.breadth / 2;
  for (const i of e.level) {
    const { w: r, h: c, x: f, y: u } = i.item;
    i.dx = Math.round(t ? s - r / 2 : a) - f, i.dy = Math.round(t ? a : s - c / 2) - u, a += (t ? c : r) + 38;
  }
}
function ub(e, t) {
  const { nodes: n, owners: o, top: s } = ab(e);
  if (n.length < 2) throw Error(d("Kies een pagina met ten minste twee losse vormen of groepen."));
  const a = t === "grid" || !n.some((x) => x.after.size), i = t === "horizontal" && !a, r = a ? ib(n) : rb(n);
  a || (Dr(r, "before"), Dr(r.toReversed(), "after"), Dr(r, "before"));
  const c = lb(r, i, a ? 38 : 94), f = c.at(-1).offset + c.at(-1).span, u = Math.max(...c.map((x) => x.breadth)), h = Math.max(e.width, 72 + (i ? f : u)), p = Math.max(e.height, s + 36 + (i ? u : f));
  if (Math.max(h, p) > je.side)
    throw Error(d("Deze indeling is te groot. Probeer een andere richting of verdeel de vormen over meer pagina’s."));
  const v = h / 2, m = s + (p - s - 36) / 2, g = (i ? v : m) - f / 2;
  for (const x of c) cb(x, i, g, i ? m : v);
  const w = e.shapes.map((x) => {
    const _ = o.get(x.id);
    return _ ? { ...x, x: x.x + _.dx, y: x.y + _.dy } : x;
  }), k = e.connectors.map((x) => {
    const _ = o.get(x.from), z = o.get(x.to);
    return _ && z ? Vi(x, { width: h, height: p }, (_.dx + z.dx) / 2, (_.dy + z.dy) / 2) : x;
  });
  return { ...e, width: h, height: p, shapes: w, connectors: k };
}
const db = ["title", "aria-label"], fb = {
  key: 0,
  class: "od-caption"
}, Xe = {
  __name: "ToolButton",
  props: {
    name: { type: String, required: !0 },
    icon: { type: [Object, Function], required: !0 },
    caption: Boolean
  },
  setup(e) {
    return (t, n) => (y(), $("button", {
      type: "button",
      class: "od-button",
      title: e.name,
      "aria-label": e.name
    }, [
      (y(), se(Et(e.icon), {
        "aria-hidden": "true",
        size: 17
      })),
      e.caption ? (y(), $("span", fb, M(e.name), 1)) : A("", !0)
    ], 8, db));
  }
}, hb = ["onKeydown"], pb = {
  key: 0,
  class: "od-export-list od-layout-menu"
}, vb = ["onClick"], mb = { class: "od-hint" }, gb = {
  __name: "LayoutMenu",
  props: { editor: { type: Object, required: !0 } },
  emits: ["fit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = /* @__PURE__ */ H(!1), a = /* @__PURE__ */ H(null), i = [
      ["horizontal", d("Van links naar rechts"), ll],
      ["vertical", d("Van boven naar beneden"), Vv],
      ["grid", d("In een raster"), w6]
    ];
    function r(u) {
      u.currentTarget.contains(u.relatedTarget) || (s.value = !1);
    }
    function c() {
      s.value = !1, a.value?.$el.focus();
    }
    function f(u) {
      const h = n.editor;
      c();
      try {
        h.replace(ub(h.page, u), []) && o("fit");
      } catch (p) {
        h.notice = p.message;
      }
    }
    return (u, h) => (y(), $("div", {
      class: "od-export",
      onFocusout: r,
      onKeydown: It(Ve(c, ["stop"]), ["esc"])
    }, [
      D(Xe, {
        ref_key: "trigger",
        ref: a,
        icon: l(K6),
        name: l(d)("Automatisch indelen"),
        "aria-expanded": s.value,
        disabled: e.editor.page.shapes.length < 2,
        caption: "",
        onClick: h[0] || (h[0] = (p) => s.value = !s.value)
      }, null, 8, ["icon", "name", "aria-expanded", "disabled"]),
      s.value ? (y(), $("div", pb, [
        b("h4", null, M(l(d)("Hele pagina indelen")), 1),
        (y(), $(Z, null, ge(i, ([p, v, m]) => b("button", {
          key: p,
          onClick: (g) => f(p)
        }, [
          (y(), se(Et(m), { size: 17 })),
          ce(M(v), 1)
        ], 8, vb)), 64)),
        b("p", mb, M(l(d)("Groepen blijven bij elkaar. De pagina groeit mee als dat nodig is.")), 1)
      ])) : A("", !0)
    ], 40, hb));
  }
}, yb = ["aria-label"], bb = { class: "od-tools" }, wb = {
  key: 1,
  class: "od-separator"
}, kb = ["onKeydown"], xb = {
  key: 0,
  class: "od-export-list"
}, $b = ["onClick"], Mb = {
  __name: "DiagramToolbar",
  props: { editor: { type: Object, required: !0 }, shelf: Boolean, panel: Boolean },
  emits: ["shelf", "panel", "download", "focus", "fit"],
  setup(e, { emit: t }) {
    const o = e.editor, s = t, a = /* @__PURE__ */ H(!1), i = /* @__PURE__ */ H(null), r = [
      ["drawio", d("Draw.io · alle pagina’s"), Hm],
      ["vsdx", d("Visio (.vsdx) · alle pagina’s"), Wm],
      ["graphml", d("GraphML · huidige pagina"), pl],
      ["svg", d("SVG · huidige pagina"), Gm],
      ["png", d("PNG · huidige pagina"), Ym]
    ];
    function c(p) {
      o.tool = p, s("focus");
    }
    function f(p) {
      h(), s("download", p);
    }
    function u(p) {
      p.currentTarget.contains(p.relatedTarget) || (a.value = !1);
    }
    function h() {
      a.value = !1, i.value?.$el.focus();
    }
    return (p, v) => (y(), $("div", {
      class: "od-toolbar",
      role: "group",
      "aria-label": l(d)("Diagramgereedschap")
    }, [
      b("div", bb, [
        l(o).editable ? (y(), se(Xe, {
          key: 0,
          icon: l(Fd),
          name: l(d)("Bibliotheek"),
          "aria-pressed": e.shelf,
          caption: "",
          onClick: v[0] || (v[0] = (m) => p.$emit("shelf"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : A("", !0),
        l(o).editable ? (y(), $("span", wb)) : A("", !0),
        D(Xe, {
          class: "od-active",
          icon: l(or),
          name: l(d)("Selecteren"),
          "aria-pressed": l(o).tool === "select",
          onClick: v[1] || (v[1] = (m) => c("select"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        D(Xe, {
          class: "od-active",
          icon: l(xc),
          name: l(d)("Canvas verschuiven"),
          "aria-pressed": l(o).tool === "pan",
          onClick: v[2] || (v[2] = (m) => c("pan"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        l(o).editable ? (y(), se(Xe, {
          key: 2,
          class: "od-active",
          icon: l(pl),
          name: l(d)("Verbinden"),
          "aria-pressed": l(o).tool === "connect",
          caption: "",
          onClick: v[3] || (v[3] = (m) => c(l(o).tool === "connect" ? "select" : "connect"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : A("", !0),
        v[14] || (v[14] = b("span", { class: "od-separator" }, null, -1)),
        l(o).editable ? (y(), $(Z, { key: 3 }, [
          D(Xe, {
            icon: l(sr),
            name: l(d)("Ongedaan maken"),
            disabled: !l(o).canUndo,
            onClick: v[4] || (v[4] = (m) => l(o).history())
          }, null, 8, ["icon", "name", "disabled"]),
          D(Xe, {
            icon: l($c),
            name: l(d)("Opnieuw uitvoeren"),
            disabled: !l(o).canRedo,
            onClick: v[5] || (v[5] = (m) => l(o).history(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          v[12] || (v[12] = b("span", { class: "od-separator" }, null, -1)),
          D(Xe, {
            class: "od-selection-action",
            icon: l(ka),
            name: l(d)("Selectie dupliceren"),
            disabled: !l(o).selected.some((m) => m.type),
            onClick: v[6] || (v[6] = (m) => l(o).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          D(Xe, {
            class: "od-selection-action",
            icon: l(us),
            name: l(d)("Selectie verwijderen"),
            disabled: !l(o).selection.length,
            onClick: v[7] || (v[7] = (m) => l(o).remove())
          }, null, 8, ["icon", "name", "disabled"]),
          v[13] || (v[13] = b("span", { class: "od-separator" }, null, -1))
        ], 64)) : A("", !0),
        D(Xe, {
          icon: l(f6),
          name: l(d)("Raster en uitlijnen"),
          "aria-pressed": l(o).grid,
          onClick: v[8] || (v[8] = (m) => l(o).grid = !l(o).grid)
        }, null, 8, ["icon", "name", "aria-pressed"])
      ]),
      l(o).editable ? (y(), se(gb, {
        key: 0,
        editor: l(o),
        onFit: v[9] || (v[9] = (m) => p.$emit("fit"))
      }, null, 8, ["editor"])) : A("", !0),
      D(Xe, {
        icon: l(Rd),
        name: l(d)("Eigenschappen"),
        "aria-pressed": e.panel,
        caption: "",
        onClick: v[10] || (v[10] = (m) => p.$emit("panel"))
      }, null, 8, ["icon", "name", "aria-pressed"]),
      b("div", {
        class: "od-export",
        onFocusout: u,
        onKeydown: It(Ve(h, ["stop"]), ["esc"])
      }, [
        D(Xe, {
          ref_key: "exportButton",
          ref: i,
          icon: l(Oo),
          name: l(d)("Exporteren"),
          "aria-expanded": a.value,
          caption: "",
          onClick: v[11] || (v[11] = (m) => a.value = !a.value)
        }, null, 8, ["icon", "name", "aria-expanded"]),
        a.value ? (y(), $("div", xb, [
          (y(), $(Z, null, ge(r, ([m, g, w]) => b("button", {
            key: m,
            onClick: (k) => f(m)
          }, [
            (y(), se(Et(w), { size: 17 })),
            ce(M(g), 1)
          ], 8, $b)), 64))
        ])) : A("", !0)
      ], 40, kb)
    ], 8, yb));
  }
}, pf = "application/x-onespace-shape";
function Fs(e, t, n) {
  const o = e.getBoundingClientRect();
  return {
    x: (t - o.left) * e.viewBox.baseVal.width / o.width,
    y: (n - o.top) * e.viewBox.baseVal.height / o.height
  };
}
function bl(e, t, n = !1) {
  if (e.tool === "connect" && e.editable) {
    if (!e.page.shapes.some((o) => o.id === t)) return;
    e.single?.type && e.single.id !== t ? e.connect(e.single.id, t) : e.select([t]);
    return;
  }
  n ? e.select(
    e.selection.includes(t) ? e.selection.filter((o) => o !== t) : [...e.selection, t]
  ) : e.select([t]);
}
function _b(e, t) {
  return {
    x: Math.min(e.x, t.x),
    y: Math.min(e.y, t.y),
    w: Math.abs(e.x - t.x),
    h: Math.abs(e.y - t.y)
  };
}
function Cb(e, t, n) {
  const o = /* @__PURE__ */ Pe(null), s = /* @__PURE__ */ Pe({}), a = /* @__PURE__ */ Pe(null), i = /* @__PURE__ */ Pe(null), r = /* @__PURE__ */ Pe(null), c = F(() => o.value || e.page), f = (k) => Fs(t.value, k.clientX, k.clientY), u = F(() => r.value?.kind === "pan");
  function h(k, x, _) {
    (_ || !e.selection.includes(x)) && bl(e, x, _), e.editable && e.page.shapes.some((z) => z.id === x) && e.selection.includes(x) && (k.kind = "move", k.ids = cd(e.page, e.selection));
  }
  function p(k, x) {
    bl(e, x), e.single?.type && (k.kind = "link", k.item = e.single, e.tool = "connect");
  }
  function v(k) {
    if (r.value || k.button > 1 || !k.isPrimary) return;
    t.value.focus({ preventScroll: !0 });
    const x = k.target.closest("[data-item],[data-handle],[data-origin],[data-bend]")?.dataset || {}, _ = k.shiftKey || k.ctrlKey || k.metaKey, z = f(k), S = e.page, E = { start: z, clientX: k.clientX, clientY: k.clientY, id: k.pointerId, page: S };
    e.tool === "pan" || k.button === 1 ? (E.kind = "pan", E.scrollX = n.value.scrollLeft, E.scrollY = n.value.scrollTop) : x.bend && e.editable ? (E.kind = "bend", E.item = e.single, E.bend = { x: Number(x.x), y: Number(x.y) }) : x.handle && e.single?.type && e.editable ? (E.kind = "resize", E.handle = x.handle, E.item = e.single) : e.editable && (x.origin || e.tool === "connect" && x.item) ? p(E, x.origin || x.item) : x.item ? h(E, x.item, _) : (_ || e.select([]), e.tool = "select", E.kind = "marquee", E.ids = e.selection), E.kind && (r.value = E, t.value.setPointerCapture(k.pointerId));
  }
  function m(k) {
    const x = r.value;
    if (!x || x.id !== k.pointerId) return;
    if (x.page !== e.page) return g();
    const _ = k.clientX - x.clientX, z = k.clientY - x.clientY;
    if (Math.hypot(_, z) < 3 && !x.moved) return;
    x.moved = !0;
    const S = f(k), E = e.grid && !k.altKey;
    if (x.kind === "pan")
      n.value.scrollLeft = x.scrollX - _, n.value.scrollTop = x.scrollY - z;
    else if (x.kind === "move") {
      const O = ld(x.page, x.ids, { x: S.x - x.start.x, y: S.y - x.start.y }, E);
      o.value = O.page, s.value = O.guides;
    } else if (x.kind === "bend") {
      const O = $n(x.bend.x + S.x - x.start.x, E), R = $n(x.bend.y + S.y - x.start.y, E);
      o.value = al(x.page, [x.item.id], tc(x.page, O, R));
    } else if (x.kind === "resize") {
      const O = v3(x.item, x.handle, S, x.page, E);
      o.value = al(x.page, [x.item.id], O);
    } else x.kind === "link" ? i.value = { start: ft(x.item), end: S } : x.kind === "marquee" && (a.value = _b(x.start, S));
  }
  function g() {
    const k = r.value?.id;
    r.value = null, k != null && t.value?.hasPointerCapture(k) && t.value.releasePointerCapture(k), o.value = null, a.value = null, s.value = {}, i.value = null;
  }
  function w(k) {
    const x = r.value;
    if (!(!x || x.id !== k.pointerId)) {
      if (e.page !== x.page) return g();
      if (o.value && e.editable && e.replace(o.value), a.value) {
        const _ = x.page.shapes.filter(
          (z) => ln(z) ? qi(a.value, z) : Zs(a.value, z)
        );
        e.select([.../* @__PURE__ */ new Set([...x.ids, ..._.map((z) => z.id)])]);
      }
      if (i.value && e.editable) {
        const _ = f(k), z = x.page.shapes.findLast(
          (S) => S.type !== "lane" && S.type !== "zone" && Zs(S, { ..._, w: 1, h: 1 })
        );
        (!z || !e.connect(x.item.id, z.id)) && (e.tool = "select");
      }
      g();
    }
  }
  return { scene: c, area: a, guides: s, line: i, panning: u, start: v, progress: m, end: w, cancel: g, pending: r };
}
function zb(e, t, n, o, s = {}) {
  if (!e.editable || !o) return;
  const a = Fs(t, n.clientX, n.clientY);
  e.addShape(o.type, {
    ...s,
    x: $n(a.x - (o.w || 150) / 2, e.grid),
    y: $n(a.y - (o.h || 70) / 2, e.grid)
  }), t.focus();
}
function Sb(e, t) {
  const n = on(e.page);
  if (!n.length) return;
  const o = n.findIndex((s) => e.selection.includes(s.id));
  e.select([n[(o + t + n.length) % n.length].id]);
}
const Eb = ["aria-label"], Ob = { class: "od-shelf-top" }, jb = { class: "od-pane-head" }, Ab = ["aria-label"], Lb = { class: "od-search" }, Tb = ["placeholder", "aria-label"], Pb = ["aria-label"], Ib = ["aria-label"], Db = ["aria-pressed"], Rb = ["aria-pressed"], Nb = {
  key: 0,
  class: "od-insert-mode"
}, Bb = ["title", "aria-label", "aria-pressed"], Vb = ["title", "aria-label", "aria-pressed"], Fb = {
  key: 0,
  class: "od-hint"
}, qb = ["data-stencil", "title", "aria-label", "onDragstart", "onClick"], Hb = {
  key: 1,
  width: "48",
  height: "31",
  viewBox: "-4 -4 76 52",
  stroke: "currentColor",
  fill: "none",
  "stroke-width": "2.3",
  "stroke-linejoin": "round",
  "stroke-linecap": "round",
  "aria-hidden": "true"
}, Ub = ["stroke-width"], Wb = ["d", "fill", "stroke-dasharray"], Kb = {
  key: 0,
  d: "M9 13h17v18H9ZM34 16h26m-26 8h20"
}, Gb = { key: 0 }, Xb = {
  __name: "StencilShelf",
  props: { editor: { type: Object, required: !0 } },
  emits: ["insert", "close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(""), o = /* @__PURE__ */ H(!0), s = /* @__PURE__ */ H(!1), a = [
      {
        name: d("Stroomschema"),
        keys: [
          "process",
          "terminator",
          "decision",
          "data",
          "database",
          "document",
          "subprocess",
          "preparation",
          "delay",
          "ellipse"
        ]
      },
      { name: d("Structuur en tekst"), keys: ["system", "zone", "lane", "heading", "text", "note"] },
      { name: d("Netwerk en personen"), keys: ["cloud", "server", "screen", "actor"] }
    ].map(({ name: h, keys: p }) => ({ name: h, items: p.map((v) => Kt.get(v)) })), i = F(() => n.value.trim().toLocaleLowerCase()), r = F(() => i.value ? [...ri, ...a].map((h) => ({
      ...h,
      items: h.items.filter(
        (p) => [p.name, p.id, p.type, p.aliases].join(" ").toLocaleLowerCase().includes(i.value)
      )
    })).filter((h) => h.items.length) : o.value ? ri : a), c = F(() => s.value ? "symbol" : "system");
    function f(h) {
      n.value = "", o.value = h;
    }
    function u(h, p) {
      const v = p.type || c.value + ":" + p.id;
      h.dataTransfer.setData(pf, v), h.dataTransfer.effectAllowed = "copy";
    }
    return $e(
      () => t.editor.page.id,
      () => {
        n.value = "", o.value = t.editor.page.shapes.some((h) => h.icon) || !t.editor.page.shapes.length;
      }
    ), (h, p) => (y(), $("aside", {
      class: "od-shelf od-pane",
      "aria-label": l(d)("Vormen")
    }, [
      b("div", Ob, [
        b("div", jb, [
          b("h3", null, M(l(d)("Bibliotheek")), 1),
          b("button", {
            "aria-label": l(d)("Vormen sluiten"),
            onClick: p[0] || (p[0] = (v) => h.$emit("close"))
          }, [
            D(l(J6))
          ], 8, Ab)
        ]),
        b("div", Lb, [
          D(l(Ro), {
            size: 16,
            "aria-hidden": "true"
          }),
          Pt(b("input", {
            "onUpdate:modelValue": p[1] || (p[1] = (v) => n.value = v),
            type: "search",
            placeholder: l(d)("Vormen en iconen zoeken"),
            "aria-label": l(d)("Vormen en iconen zoeken")
          }, null, 8, Tb), [
            [xn, n.value]
          ]),
          n.value ? (y(), $("button", {
            key: 0,
            "aria-label": l(d)("Zoekveld wissen"),
            onClick: p[2] || (p[2] = (v) => n.value = "")
          }, [
            D(l(_t), { size: 15 })
          ], 8, Pb)) : A("", !0)
        ]),
        b("div", {
          class: "od-browse",
          role: "group",
          "aria-label": l(d)("Bibliotheekweergave")
        }, [
          b("button", {
            "aria-pressed": o.value && !i.value,
            onClick: p[3] || (p[3] = (v) => f(!0))
          }, [
            D(l(Zv), { size: 15 }),
            ce(M(l(d)("Systemen")), 1)
          ], 8, Db),
          b("button", {
            "aria-pressed": !o.value && !i.value,
            onClick: p[4] || (p[4] = (v) => f(!1))
          }, [
            D(l(Fd), { size: 15 }),
            ce(M(l(d)("Basisvormen")), 1)
          ], 8, Rb)
        ], 8, Ib),
        o.value || i.value ? (y(), $("div", Nb, [
          b("span", null, M(l(d)("{number} iconen", { number: l(vt).size })), 1),
          b("button", {
            title: l(d)("Systeemkaart"),
            "aria-label": l(d)("Systeemkaart"),
            "aria-pressed": !s.value,
            onClick: p[5] || (p[5] = (v) => s.value = !1)
          }, [
            D(l(Em), { size: 16 })
          ], 8, Bb),
          b("button", {
            title: l(d)("Los icoon"),
            "aria-label": l(d)("Los icoon"),
            "aria-pressed": s.value,
            onClick: p[6] || (p[6] = (v) => s.value = !0)
          }, [
            D(l(Vs), { size: 16 })
          ], 8, Vb)
        ])) : A("", !0)
      ]),
      (y(), $("div", {
        key: String(o.value) + i.value,
        class: "od-library-list"
      }, [
        r.value.length ? A("", !0) : (y(), $("p", Fb, M(l(d)("Geen vormen gevonden.")), 1)),
        (y(!0), $(Z, null, ge(r.value, (v) => (y(), $("details", {
          key: v.name,
          open: ""
        }, [
          b("summary", null, [
            D(l(er), {
              size: 14,
              "aria-hidden": "true"
            }),
            ce(M(v.name), 1)
          ]),
          b("div", {
            class: Qe(v.items[0].type ? "od-symbols" : "od-system-grid")
          }, [
            (y(!0), $(Z, null, ge(v.items, (m) => (y(), $("button", {
              key: m.id || m.type,
              draggable: "true",
              "data-stencil": m.type || m.id,
              title: m.name,
              "aria-label": m.name,
              onDragstart: (g) => u(g, m),
              onClick: (g) => h.$emit("insert", m.type || c.value, m.id)
            }, [
              m.id ? (y(), se(Ui, {
                key: 0,
                name: m.id,
                size: 30,
                plain: ""
              }, null, 8, ["name"])) : (y(), $("svg", Hb, [
                m.type === "text" || m.type === "heading" ? (y(), $("path", {
                  key: 0,
                  d: "M15 10V5H53V10M34 5V38M25 38H43",
                  "stroke-width": m.type === "heading" ? 5 : 3
                }, null, 8, Ub)) : (y(), $(Z, { key: 1 }, [
                  (y(!0), $(Z, null, ge(l(rc)(m.type, 68, 44), (g, w) => (y(), $("path", {
                    key: w,
                    d: g,
                    fill: w ? "none" : "var(--od-symbol)",
                    "stroke-dasharray": m.type === "zone" ? "5 4" : null
                  }, null, 8, Wb))), 128)),
                  m.type === "system" ? (y(), $("path", Kb)) : A("", !0)
                ], 64))
              ])),
              b("span", null, [
                (y(!0), $(Z, null, ge(m.name.split(new RegExp("(?<=[a-z])(?=[A-Z][a-z])")), (g, w) => (y(), $(Z, { key: w }, [
                  w ? (y(), $("wbr", Gb)) : A("", !0),
                  ce(M(g), 1)
                ], 64))), 128))
              ])
            ], 40, qb))), 128))
          ], 2)
        ]))), 128))
      ]))
    ], 8, Eb));
  }
}, Zb = { class: "od-settings" }, Yb = ["value", "readonly"], Jb = { class: "od-fields" }, Qb = ["max", "readonly", "value"], ew = ["max", "readonly", "value"], tw = { class: "od-row" }, nw = {
  __name: "PageSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ H(!1), s = F(() => Do(n.page.shapes));
    function a(r) {
      const c = hs(r.target.value).trim();
      c && c !== n.page.name && n.replace({ ...n.page, name: c }), r.target.value = n.page.name;
    }
    function i(r, c) {
      const f = s.value, u = f ? c === "width" ? f.x + f.w : f.y + f.h : 0, h = c === "width" ? "bendX" : "bendY", p = Math.max(200, u, ...n.page.connectors.map((m) => m[h] || 0)), v = We(Math.round(Number(r.target.value)), p, je.side);
      v !== n.page[c] && n.replace({ ...n.page, [c]: v }), r.target.value = n.page[c];
    }
    return $e(
      () => n.page.id,
      () => o.value = !1
    ), (r, c) => (y(), $("section", Zb, [
      b("label", null, [
        ce(M(l(d)("Paginanaam")), 1),
        b("input", {
          type: "text",
          maxlength: "100",
          value: l(n).page.name,
          readonly: !l(n).editable,
          onChange: a
        }, null, 40, Yb)
      ]),
      b("div", Jb, [
        b("label", null, [
          ce(M(l(d)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: l(je).side,
            readonly: !l(n).editable,
            value: l(n).page.width,
            onChange: c[0] || (c[0] = (f) => i(f, "width"))
          }, null, 40, Qb)
        ]),
        b("label", null, [
          ce(M(l(d)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: l(je).side,
            readonly: !l(n).editable,
            value: l(n).page.height,
            onChange: c[1] || (c[1] = (f) => i(f, "height"))
          }, null, 40, ew)
        ])
      ]),
      l(n).editable ? (y(), $("button", {
        key: 0,
        class: "od-alt",
        onClick: c[2] || (c[2] = (f) => l(n).duplicatePage())
      }, M(l(d)("Pagina dupliceren")), 1)) : A("", !0),
      l(n).editable && l(n).pages.length > 1 ? (y(), $(Z, { key: 1 }, [
        o.value ? (y(), $(Z, { key: 1 }, [
          b("p", null, M(l(d)("Deze pagina met alle objecten verwijderen?")), 1),
          b("div", tw, [
            b("button", {
              class: "od-alt",
              onClick: c[4] || (c[4] = (f) => o.value = !1)
            }, M(l(d)("Annuleren")), 1),
            b("button", {
              class: "od-danger",
              onClick: c[5] || (c[5] = (f) => l(n).removePage())
            }, M(l(d)("Verwijderen")), 1)
          ])
        ], 64)) : (y(), $("button", {
          key: 0,
          class: "od-danger",
          onClick: c[3] || (c[3] = (f) => o.value = !0)
        }, M(l(d)("Pagina verwijderen")), 1))
      ], 64)) : A("", !0)
    ]));
  }
}, ow = { class: "od-fields" }, sw = ["max", "value"], aw = ["max", "value"], iw = {
  __name: "BendSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = F(() => n.single), s = F(() => Ys(n.page).get(o.value.id).bend);
    function a(i, r) {
      n.update(tc(n.page, Number(i), Number(r)));
    }
    return (i, r) => o.value.bendX == null ? (y(), se(Xe, {
      key: 0,
      class: "od-alt",
      icon: l(_m),
      name: l(d)("Buigpunt toevoegen"),
      caption: "",
      onClick: r[0] || (r[0] = (c) => a(s.value.x, s.value.y))
    }, null, 8, ["icon", "name"])) : (y(), $(Z, { key: 1 }, [
      b("div", ow, [
        b("label", null, [
          ce(M(l(d)("Buigpunt X")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: l(n).page.width,
            value: o.value.bendX,
            onChange: r[1] || (r[1] = (c) => a(c.target.value, o.value.bendY))
          }, null, 40, sw)
        ]),
        b("label", null, [
          ce(M(l(d)("Buigpunt Y")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: l(n).page.height,
            value: o.value.bendY,
            onChange: r[2] || (r[2] = (c) => a(o.value.bendX, c.target.value))
          }, null, 40, aw)
        ])
      ]),
      D(Xe, {
        class: "od-alt",
        icon: l(jo),
        name: l(d)("Automatische route herstellen"),
        caption: "",
        onClick: r[3] || (r[3] = (c) => l(n).update(l(si)))
      }, null, 8, ["icon", "name"])
    ], 64));
  }
}, rw = { class: "od-settings" }, lw = { class: "od-arrange" }, cw = {
  __name: "ArrangeTools",
  props: { total: { type: Number, required: !0 } },
  emits: ["arrange"],
  setup(e) {
    const t = [
      ["back", d("Naar achtergrond"), $8, 1],
      ["front", d("Naar voorgrond"), Jv, 1],
      ["horizontal", d("Horizontaal verdelen"), gv, 3],
      ["vertical", d("Verticaal verdelen"), jv, 3],
      ["left", d("Links uitlijnen"), $v, 2],
      ["center", d("Horizontaal centreren"), bv, 2],
      ["right", d("Rechts uitlijnen"), kv, 2],
      ["top", d("Boven uitlijnen"), Dv, 2],
      ["middle", d("Verticaal centreren"), Lv, 2],
      ["bottom", d("Onder uitlijnen"), Pv, 2]
    ];
    return (n, o) => (y(), $("section", rw, [
      b("h4", null, M(l(d)("Schikken")), 1),
      b("div", lw, [
        (y(), $(Z, null, ge(t, ([s, a, i, r]) => D(Xe, {
          key: s,
          icon: i,
          name: a,
          disabled: e.total < r,
          onClick: (c) => n.$emit("arrange", s)
        }, null, 8, ["icon", "name", "disabled", "onClick"])), 64))
      ])
    ]));
  }
}, uw = { class: "od-settings" }, dw = {
  key: 0,
  class: "od-row"
}, fw = { key: 3 }, hw = ["value", "readonly"], pw = { key: 4 }, vw = ["value", "readonly"], mw = { key: 5 }, gw = { class: "od-icon-picker" }, yw = ["value", "disabled"], bw = ["disabled"], ww = ["label"], kw = ["value"], xw = ["value", "disabled", "onChange"], $w = ["value", "disabled"], Mw = { class: "od-fields" }, _w = ["value", "disabled"], Cw = { value: "orthogonal" }, zw = { value: "straight" }, Sw = ["value", "disabled"], Ew = { value: "end" }, Ow = { value: "both" }, jw = { value: "none" }, Aw = { key: 7 }, Lw = ["value", "disabled"], Tw = ["value"], Pw = {
  key: 0,
  class: "od-settings"
}, Iw = { class: "od-palette" }, Dw = ["aria-label", "aria-pressed", "onClick"], Rw = { class: "od-fields" }, Nw = ["value"], Bw = { class: "od-colors" }, Vw = ["value", "onInput"], Fw = { class: "od-fields" }, qw = ["value"], Hw = ["aria-pressed"], Uw = {
  key: 1,
  class: "od-settings"
}, Ww = { class: "od-fields" }, Kw = ["value", "min", "readonly", "onChange"], Gw = {
  __name: "ItemSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = F(() => n.selected[0]), s = F(() => n.selected.filter((m) => m.type)), a = F(() => s.value.length === n.selected.length), i = [
      ["x", d("X-positie")],
      ["y", d("Y-positie")],
      ["w", d("Breedte")],
      ["h", d("Hoogte")]
    ], r = [
      ["from", d("Van"), "to"],
      ["to", d("Naar"), "from"]
    ], c = [
      ["fill", d("Vulling")],
      ["stroke", d("Lijn")],
      ["color", d("Tekstkleur")]
    ];
    function f(m) {
      n.update(
        { detail: hs(m.target.value).slice(0, 120).toWellFormed() },
        n.selection,
        "detail-" + o.value.id
      );
    }
    function u(m) {
      const g = m.target.value, w = { type: g, icon: "", detail: "", ...id(g) };
      co(g) && (w.icon = o.value.icon || "server", g === "system" && (w.detail = o.value.detail)), n.update(w);
    }
    function h(m) {
      const g = m.target.value, w = { icon: g };
      o.value.label === vt.get(o.value.icon)?.name && g && (w.label = vt.get(g).name), n.update(w);
    }
    function p(m, g, w, k) {
      const x = We(Math.round(Number(m.target.value)), w, k);
      x !== o.value[g] && n.update({ [g]: x }), m.target.value = o.value[g];
    }
    function v(m, g) {
      n.update({ [g]: m.target.value }, n.selection, "color-" + g);
    }
    return (m, g) => (y(), $(Z, null, [
      b("section", uw, [
        l(n).editable ? (y(), $("div", dw, [
          D(Xe, {
            icon: l(ka),
            name: l(d)("Dupliceren"),
            disabled: !s.value.length,
            caption: "",
            onClick: g[0] || (g[0] = (w) => l(n).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          D(Xe, {
            icon: l(us),
            name: l(d)("Verwijderen"),
            class: "od-danger",
            caption: "",
            onClick: g[1] || (g[1] = (w) => l(n).remove())
          }, null, 8, ["icon", "name"])
        ])) : A("", !0),
        s.value.length >= 2 && l(n).editable ? (y(), se(Xe, {
          key: 1,
          icon: l(tr),
          name: l(d)("Selectie omkaderen"),
          caption: "",
          class: "od-alt",
          onClick: g[2] || (g[2] = (w) => l(n).frame())
        }, null, 8, ["icon", "name"])) : A("", !0),
        l(n).single && l(ln)(o.value) ? (y(), se(Xe, {
          key: 2,
          icon: l(Hd),
          name: l(d)("Inhoud selecteren"),
          caption: "",
          class: "od-alt",
          disabled: !l(q1)(l(n).page, o.value).length,
          onClick: g[3] || (g[3] = (w) => l(n).select(l(q1)(l(n).page, o.value)))
        }, null, 8, ["icon", "name", "disabled"])) : A("", !0),
        l(n).single ? (y(), $("label", fw, [
          ce(M(l(d)("Label")) + " ", 1),
          b("textarea", {
            maxlength: "1024",
            rows: "2",
            value: o.value.label,
            readonly: !l(n).editable,
            onInput: g[4] || (g[4] = (w) => l(n).label(o.value, w.target.value))
          }, null, 40, hw)
        ])) : A("", !0),
        l(n).single && l(fs)(o.value.type) ? (y(), $("label", pw, [
          ce(M(l(d)("Ondertitel")) + " ", 1),
          b("input", {
            type: "text",
            maxlength: "120",
            value: o.value.detail,
            readonly: !l(n).editable,
            onInput: f
          }, null, 40, vw)
        ])) : A("", !0),
        l(n).single && l(co)(o.value.type) ? (y(), $("label", mw, [
          ce(M(l(d)("Icoon")) + " ", 1),
          b("span", gw, [
            o.value.icon ? (y(), se(Ui, {
              key: 0,
              name: o.value.icon,
              size: 34
            }, null, 8, ["name"])) : A("", !0),
            b("select", {
              value: o.value.icon,
              disabled: !l(n).editable,
              onChange: h
            }, [
              b("option", {
                value: "",
                disabled: o.value.type === "symbol"
              }, M(l(d)("Geen")), 9, bw),
              (y(!0), $(Z, null, ge(l(ri), (w) => (y(), $("optgroup", {
                key: w.name,
                label: w.name
              }, [
                (y(!0), $(Z, null, ge(w.items, (k) => (y(), $("option", {
                  key: k.id,
                  value: k.id
                }, M(k.name), 9, kw))), 128))
              ], 8, ww))), 128))
            ], 40, yw)
          ])
        ])) : A("", !0),
        l(n).single && !o.value.type ? (y(), $(Z, { key: 6 }, [
          (y(), $(Z, null, ge(r, ([w, k, x]) => b("label", { key: w }, [
            ce(M(k) + " ", 1),
            b("select", {
              value: o.value[w],
              disabled: !l(n).editable,
              onChange: (_) => l(n).update({ [w]: _.target.value })
            }, [
              (y(!0), $(Z, null, ge(l(n).page.shapes, (_) => (y(), $("option", {
                key: _.id,
                value: _.id,
                disabled: _.id === o.value[x]
              }, M(_.label || l(Kt).get(_.type).name) + " · " + M(_.id), 9, $w))), 128))
            ], 40, xw)
          ])), 64)),
          b("div", Mw, [
            b("label", null, [
              ce(M(l(d)("Route")) + " ", 1),
              b("select", {
                value: o.value.route,
                disabled: !l(n).editable,
                onChange: g[5] || (g[5] = (w) => l(n).update({ route: w.target.value }))
              }, [
                b("option", Cw, M(l(d)("Haaks")), 1),
                b("option", zw, M(l(d)("Recht")), 1)
              ], 40, _w)
            ]),
            b("label", null, [
              ce(M(l(d)("Pijlen")) + " ", 1),
              b("select", {
                value: o.value.arrows,
                disabled: !l(n).editable,
                onChange: g[6] || (g[6] = (w) => l(n).update({ arrows: w.target.value }))
              }, [
                b("option", Ew, M(l(d)("Einde")), 1),
                b("option", Ow, M(l(d)("Beide")), 1),
                b("option", jw, M(l(d)("Geen")), 1)
              ], 40, Sw)
            ])
          ]),
          l(n).editable ? (y(), se(iw, {
            key: 0,
            editor: l(n)
          }, null, 8, ["editor"])) : A("", !0)
        ], 64)) : A("", !0),
        l(n).single && o.value.type ? (y(), $("label", Aw, [
          ce(M(l(d)("Vorm")) + " ", 1),
          b("select", {
            value: o.value.type,
            disabled: !l(n).editable,
            onChange: u
          }, [
            (y(!0), $(Z, null, ge(l(Z2), (w) => (y(), $("option", {
              key: w.type,
              value: w.type
            }, M(w.name), 9, Tw))), 128))
          ], 40, Lw)
        ])) : A("", !0)
      ]),
      l(n).editable ? (y(), $("section", Pw, [
        b("h4", null, M(l(d)("Opmaak")), 1),
        a.value ? (y(), $(Z, { key: 0 }, [
          b("div", Iw, [
            (y(!0), $(Z, null, ge(l(Y2), ([w, k], x) => (y(), $("button", {
              key: w,
              "aria-label": l(d)("Kleurenschema {number}", { number: x + 1 }),
              "aria-pressed": o.value.fill === w && o.value.stroke === k,
              onClick: (_) => l(n).update(l(qo)(x))
            }, [
              b("span", {
                style: Te({ background: w, borderColor: k })
              }, null, 4)
            ], 8, Dw))), 128))
          ]),
          b("div", Rw, [
            b("label", null, [
              ce(M(l(d)("Tekstgrootte")), 1),
              b("input", {
                type: "number",
                min: "8",
                max: "48",
                value: o.value.fontSize,
                onChange: g[7] || (g[7] = (w) => p(w, "fontSize", 8, 48))
              }, null, 40, Nw)
            ]),
            D(Xe, {
              icon: l(Td),
              name: l(d)("Vet"),
              "aria-pressed": o.value.bold,
              onClick: g[8] || (g[8] = (w) => l(n).update({ bold: !o.value.bold }))
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 64)) : A("", !0),
        b("div", Bw, [
          (y(!0), $(Z, null, ge(a.value ? c : [c[1]], ([w, k]) => (y(), $("label", { key: w }, [
            b("input", {
              type: "color",
              value: o.value[w] === "none" ? "#ffffff" : o.value[w],
              onInput: (x) => v(x, w)
            }, null, 40, Vw),
            ce(" " + M(k), 1)
          ]))), 128))
        ]),
        b("div", Fw, [
          b("label", null, [
            ce(M(l(d)("Lijndikte")), 1),
            b("input", {
              type: "number",
              min: "1",
              max: "8",
              value: o.value.strokeWidth,
              onChange: g[9] || (g[9] = (w) => p(w, "strokeWidth", 1, 8))
            }, null, 40, qw)
          ]),
          b("button", {
            class: "od-alt",
            "aria-pressed": o.value.dashed,
            onClick: g[10] || (g[10] = (w) => l(n).update({ dashed: !o.value.dashed }))
          }, M(l(d)("Gestreept")), 9, Hw)
        ])
      ])) : A("", !0),
      l(n).single && o.value.type ? (y(), $("section", Uw, [
        b("h4", null, M(l(d)("Positie en grootte")), 1),
        b("div", Ww, [
          (y(), $(Z, null, ge(i, ([w, k]) => b("label", { key: w }, [
            ce(M(k) + " ", 1),
            b("input", {
              type: "number",
              value: o.value[w],
              min: ["x", "y"].includes(w) ? 0 : l(Dn),
              readonly: !l(n).editable,
              onChange: (x) => p(x, w, 0, 12e3)
            }, null, 40, Kw)
          ])), 64))
        ])
      ])) : A("", !0),
      s.value.length && l(n).editable ? (y(), se(cw, {
        key: 2,
        total: s.value.length,
        onArrange: l(n).arrange
      }, null, 8, ["total", "onArrange"])) : A("", !0)
    ], 64));
  }
}, Xw = ["aria-label"], Zw = { class: "od-pane-head" }, Yw = ["aria-label"], Jw = { class: "od-settings" }, Qw = {
  key: 0,
  class: "od-hint"
}, ek = {
  key: 0,
  class: "od-search"
}, tk = ["placeholder", "aria-label"], nk = { class: "od-objects" }, ok = ["title", "aria-pressed", "onClick"], sk = { key: 2 }, ak = {
  __name: "InspectorPanel",
  props: { editor: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ H(""), s = F(() => o.value.trim().toLocaleLowerCase()), a = F(() => n.single ? n.single.type ? Kt.get(n.single.type).name : d("Verbinding") : n.selection.length ? d("{number} geselecteerd", { number: n.selection.length }) : d("Pagina")), i = (f) => f.label || Kt.get(f.type).name, r = F(() => {
      const { shapes: f, connectors: u } = n.page, h = new Map(f.map((k) => [k.id, k])), { roots: p, children: v } = ud(f), m = [];
      function g(k, x, _ = i(k), z = 0) {
        const S = [_, k.id, k.detail, k.icon, vt.get(k.icon)?.name].join(" ").toLocaleLowerCase();
        (!s.value || S.includes(s.value)) && m.push({ item: k, display: _, kind: x, depth: z });
      }
      function w(k, x = 0) {
        const _ = k.type === "heading" ? "heading" : ln(k) ? "container" : "node";
        g(k, _, i(k), x);
        for (const z of v.get(k.id) || []) w(z, x + 1);
      }
      for (const k of p) w(k);
      for (const k of u) {
        const x = i(h.get(k.from)) + " → " + i(h.get(k.to));
        g(k, "connector", k.label ? k.label + " · " + x : x);
      }
      return m;
    });
    function c(f, u) {
      bl(n, f.id, u.shiftKey || u.ctrlKey || u.metaKey), u.currentTarget.closest(".od-inspector")?.scrollTo({ top: 0 });
    }
    return (f, u) => (y(), $("aside", {
      class: "od-inspector od-pane",
      "aria-label": l(d)("Eigenschappen")
    }, [
      b("div", Zw, [
        b("h3", null, M(a.value), 1),
        b("button", {
          "aria-label": l(d)("Eigenschappen sluiten"),
          onClick: u[0] || (u[0] = (h) => f.$emit("close"))
        }, [
          D(l(Rd))
        ], 8, Yw)
      ]),
      l(n).selection.length ? (y(), se(Gw, {
        key: 1,
        editor: l(n)
      }, null, 8, ["editor"])) : (y(), se(nw, {
        key: 0,
        editor: l(n)
      }, null, 8, ["editor"])),
      b("section", Jw, [
        b("h4", null, M(l(d)("Objecten")), 1),
        l(n).page.shapes.length ? (y(), $(Z, { key: 1 }, [
          l(n).page.shapes.length > 5 || o.value ? (y(), $("div", ek, [
            D(l(Ro), {
              size: 15,
              "aria-hidden": "true"
            }),
            Pt(b("input", {
              "onUpdate:modelValue": u[1] || (u[1] = (h) => o.value = h),
              type: "search",
              placeholder: l(d)("Object zoeken"),
              "aria-label": l(d)("Object zoeken")
            }, null, 8, tk), [
              [xn, o.value]
            ])
          ])) : A("", !0),
          b("div", nk, [
            (y(!0), $(Z, null, ge(r.value, ({ item: h, display: p, kind: v, depth: m }) => (y(), $("button", {
              key: h.id,
              class: Qe("od-" + v),
              style: Te({ paddingInlineStart: 4 + Math.min(3, m) * 14 + "px" }),
              title: p + " · " + h.id,
              "aria-pressed": l(n).selection.includes(h.id),
              onClick: (g) => c(h, g)
            }, [
              h.icon ? (y(), se(Ui, {
                key: 0,
                size: 20,
                name: h.icon
              }, null, 8, ["name"])) : (y(), se(Et(v === "heading" ? l(M6) : h.type ? l(ms) : l(pl)), {
                key: 1,
                size: 16,
                color: h.stroke === "none" ? "currentColor" : h.stroke
              }, null, 8, ["color"])),
              b("span", null, M(p), 1),
              h.detail ? (y(), $("small", sk, M(h.detail), 1)) : A("", !0)
            ], 14, ok))), 128))
          ])
        ], 64)) : (y(), $("p", Qw, M(l(d)("Kies een vorm of sleep deze naar het canvas.")), 1))
      ])
    ], 8, Xw));
  }
};
function ik(e) {
  const [t, n] = e;
  return {
    clientX: (t.clientX + n.clientX) / 2,
    clientY: (t.clientY + n.clientY) / 2,
    distance: Math.max(1, Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY))
  };
}
function rk(e, t, n) {
  const o = /* @__PURE__ */ H(0), s = /* @__PURE__ */ H(0), a = /* @__PURE__ */ H(null), i = F(
    () => Math.min((o.value - 48) / e.page.width, (s.value - 48) / e.page.height)
  ), r = F(() => a.value || We(i.value, 0.02, 1.3)), c = F(() => a.value == null), f = () => a.value = null;
  function u() {
    const { left: x, top: _, width: z, height: S } = n.value.getBoundingClientRect();
    return Fs(t.value, x + z / 2, _ + S / 2);
  }
  async function h(x, _) {
    if (await yt(), !t.value) return;
    const z = _ ? Fs(t.value, _.clientX, _.clientY) : u();
    n.value.scrollBy((x.x - z.x) * r.value, (x.y - z.y) * r.value);
  }
  function p(x, _, z = _) {
    const S = _ ? Fs(t.value, _.clientX, _.clientY) : u();
    return a.value = We(r.value * x, 0.02, 4), h(S, z);
  }
  function v() {
    const x = Do(e.selected.filter((z) => z.type));
    if (!x) return;
    const _ = Math.min(96, o.value * 0.2, s.value * 0.2);
    return a.value = We(Math.min((o.value - _) / x.w, (s.value - _) / x.h), 0.02, 2), h(ft(x));
  }
  function m(x) {
    !x.ctrlKey && !x.metaKey || (x.preventDefault(), p(x.deltaY > 0 ? 0.9 : 1 / 0.9, x));
  }
  let g;
  function w(x, _) {
    if (x.touches.length !== 2) {
      g = null;
      return;
    }
    x.cancelable && x.preventDefault(), g || _();
    const z = ik(x.touches);
    g && p(z.distance / g.distance, g, z), g = z;
  }
  let k;
  return at(() => {
    k = new ResizeObserver(([x]) => {
      o.value = x.contentRect.width, s.value = x.contentRect.height;
    }), k.observe(n.value);
  }), ot(() => k?.disconnect()), $e(() => e.page.id, f), { zoom: r, fitted: c, fit: f, zoomBy: p, zoomSelection: v, center: u, wheel: m, pinch: w };
}
const lk = { class: "od-desk" }, ck = { class: "od-paper" }, uk = ["width", "height", "viewBox", "aria-label", "aria-describedby"], dk = ["id"], fk = ["fill"], hk = ["x", "y", "width", "height", "stroke-width"], pk = { key: 1 }, vk = ["data-handle", "x", "y", "width", "height", "rx", "stroke-width"], mk = ["transform", "data-origin"], gk = ["transform", "data-bend", "data-x", "data-y"], yk = ["d"], bk = ["transform"], wk = ["stroke-width"], kk = ["x", "y", "width", "height"], xk = ["x1", "x2", "y1", "y2"], $k = ["d"], Mk = ["d"], _k = ["aria-label", "value"], Ck = ["id"], zk = {
  __name: "DiagramCanvas",
  props: { editor: { type: Object, required: !0 } },
  setup(e, { expose: t }) {
    const o = e.editor, s = $h(), a = /* @__PURE__ */ H(null), i = /* @__PURE__ */ H(null), r = /* @__PURE__ */ H(null), c = /* @__PURE__ */ H(null), {
      zoom: f,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: v,
      pinch: m,
      center: g,
      wheel: w
    } = rk(o, a, i), { scene: k, area: x, guides: _, line: z, panning: S, start: E, progress: O, end: R, cancel: P, pending: N } = Cb(o, a, i), V = F(() => !!(c.value || N.value)), L = F(() => {
      const we = new Set(o.selection);
      return k.value.shapes.filter((re) => we.has(re.id));
    }), W = F(() => o.editable && o.single?.type && L.value[0]), B = F(() => Math.min(3, 1 / f.value)), K = F(() => {
      if (!o.editable || o.tool !== "select" || !o.single || o.single.type) return null;
      const we = k.value.connectors.find((J) => J.id === o.single.id);
      if (!we) return null;
      const re = Ys(k.value).get(we.id).bend, fe = we.label ? Math.min(22, re.y / B.value - 8) : 0;
      return { ...re, offset: fe };
    }), T = F(() => {
      const we = o.single, re = we.type ? ft(we) : Ys(k.value).get(we.id).label;
      return {
        left: re.x * f.value + "px",
        top: re.y * f.value + "px",
        width: Math.max(172, Math.min(320, (we.w || 180) * f.value)) + "px"
      };
    });
    function I() {
      a.value?.focus({ preventScroll: !0 });
    }
    async function G() {
      !o.editable || !o.single || (c.value = { id: o.single.id, value: o.single.label }, await yt(), r.value?.select());
    }
    function oe(we = !1) {
      c.value && (we && o.single?.id === c.value.id && o.label(o.single, c.value.value), c.value = null, I());
    }
    function ie(we) {
      we.shiftKey || we.isComposing || (we.preventDefault(), oe());
    }
    function ne(we) {
      const re = document.elementFromPoint(we.clientX, we.clientY)?.closest("[data-item],[data-bend]");
      !re || !a.value.contains(re) || !o.editable || (o.select([re.dataset.item || re.dataset.bend]), G());
    }
    function ve(we) {
      const [re, fe] = we.dataTransfer.getData(pf).split(":");
      if (fe && (!co(re) || !vt.has(fe))) return;
      const J = fe ? { icon: fe, label: vt.get(fe).name } : {};
      zb(o, a.value, we, Kt.get(re), J);
    }
    return $e(
      () => [o.single?.id, o.editable],
      () => {
        (!o.editable || c.value?.id !== o.single?.id) && (c.value = null);
      }
    ), t({ busy: V, center: g, zoom: f, fitted: u, fit: h, zoomBy: p, zoomSelection: v, focus: I, edit: G, cancel: P }), (we, re) => (y(), $("div", {
      ref_key: "viewport",
      ref: i,
      class: "od-viewport",
      onWheel: re[9] || (re[9] = (...fe) => l(w) && l(w)(...fe)),
      onTouchstart: re[10] || (re[10] = (fe) => l(m)(fe, l(P))),
      onTouchmove: re[11] || (re[11] = (fe) => l(m)(fe, l(P))),
      onTouchend: re[12] || (re[12] = (fe) => l(m)(fe, l(P))),
      onTouchcancel: re[13] || (re[13] = (fe) => l(m)(fe, l(P)))
    }, [
      b("div", lk, [
        b("div", ck, [
          (y(), $("svg", {
            ref_key: "svg",
            ref: a,
            class: Qe(["od-sheet", ["od-tool-" + l(o).tool, { "od-panning": l(S) }]]),
            width: l(k).width * l(f),
            height: l(k).height * l(f),
            viewBox: "0 0 " + l(k).width + " " + l(k).height,
            tabindex: "0",
            role: "application",
            "aria-label": l(d)("Diagramcanvas"),
            "aria-describedby": l(s) + "-hint",
            onPointerdown: re[0] || (re[0] = (...fe) => l(E) && l(E)(...fe)),
            onPointermove: re[1] || (re[1] = (...fe) => l(O) && l(O)(...fe)),
            onPointerup: re[2] || (re[2] = (...fe) => l(R) && l(R)(...fe)),
            onPointercancel: re[3] || (re[3] = (...fe) => l(P) && l(P)(...fe)),
            onLostpointercapture: re[4] || (re[4] = (...fe) => l(P) && l(P)(...fe)),
            onDblclick: ne,
            onDragover: re[5] || (re[5] = Ve(() => {
            }, ["prevent"])),
            onDrop: Ve(ve, ["prevent"])
          }, [
            b("defs", null, [
              b("pattern", {
                id: l(s) + "-dots",
                width: "20",
                height: "20",
                patternUnits: "userSpaceOnUse"
              }, [...re[14] || (re[14] = [
                b("circle", {
                  cx: "1",
                  cy: "1",
                  r: "1",
                  fill: "#c5d0df"
                }, null, -1)
              ])], 8, dk)
            ]),
            l(o).grid && l(f) > 0.28 ? (y(), $("rect", {
              key: 0,
              width: "100%",
              height: "100%",
              fill: "url(#" + l(s) + "-dots)"
            }, null, 8, fk)) : A("", !0),
            D(Wi, {
              page: l(k),
              selection: l(o).selection,
              interactive: ""
            }, null, 8, ["page", "selection"]),
            (y(!0), $(Z, null, ge(L.value, (fe) => (y(), $("g", {
              key: fe.id,
              "pointer-events": "none"
            }, [
              b("rect", {
                x: fe.x - 2,
                y: fe.y - 2,
                width: fe.w + 4,
                height: fe.h + 4,
                fill: "none",
                stroke: "#1468d7",
                "stroke-width": 1.7 * B.value
              }, null, 8, hk)
            ]))), 128)),
            W.value && l(o).tool === "select" ? (y(), $("g", pk, [
              (y(!0), $(Z, null, ge(l(p3), (fe) => (y(), $("rect", {
                key: fe,
                "data-handle": fe,
                style: Te({ cursor: fe + "-resize" }),
                x: l(B1)(W.value, fe).x - 5 * B.value,
                y: l(B1)(W.value, fe).y - 5 * B.value,
                width: 10 * B.value,
                height: 10 * B.value,
                rx: 2 * B.value,
                fill: "#fff",
                stroke: "#1468d7",
                "stroke-width": 1.5 * B.value
              }, null, 12, vk))), 128)),
              b("g", {
                transform: "translate(" + (W.value.x + W.value.w + 23 * B.value) + " " + l(ft)(W.value).y + ") scale(" + B.value + ")",
                "data-origin": W.value.id,
                style: { cursor: "crosshair" }
              }, [
                b("title", null, M(l(d)("Sleep naar een andere vorm om te verbinden")), 1),
                re[15] || (re[15] = b("circle", {
                  r: "10",
                  fill: "#145fc3"
                }, null, -1)),
                re[16] || (re[16] = b("path", {
                  d: "M-5 0H5 M1 -4L5 0L1 4",
                  stroke: "#fff",
                  "stroke-width": "1.8",
                  fill: "none",
                  "stroke-linecap": "round"
                }, null, -1))
              ], 8, mk)
            ])) : A("", !0),
            K.value ? (y(), $("g", {
              key: 2,
              transform: "translate(" + K.value.x + " " + K.value.y + ") scale(" + B.value + ")",
              "data-bend": l(o).single.id,
              "data-x": K.value.x,
              "data-y": K.value.y,
              style: { cursor: "move" }
            }, [
              b("title", null, M(l(d)("Sleep om de route aan te passen")), 1),
              K.value.offset ? (y(), $("path", {
                key: 0,
                d: "M0 -7V" + -K.value.offset,
                stroke: "#1468d7",
                "stroke-width": "1.5"
              }, null, 8, yk)) : A("", !0),
              b("g", {
                transform: "translate(0 " + -K.value.offset + ")"
              }, [...re[17] || (re[17] = [
                b("circle", {
                  r: "13",
                  fill: "transparent"
                }, null, -1),
                b("path", {
                  d: "M0 -7L7 0 0 7 -7 0Z",
                  fill: "#1468d7",
                  stroke: "#ffffff",
                  "stroke-width": "1.5"
                }, null, -1)
              ])], 8, bk)
            ], 8, gk)) : A("", !0),
            b("g", {
              fill: "none",
              stroke: "#1164c6",
              "stroke-width": 1.5 * B.value,
              "pointer-events": "none"
            }, [
              l(x) ? (y(), $("rect", {
                key: 0,
                x: l(x).x,
                y: l(x).y,
                width: l(x).w,
                height: l(x).h,
                fill: "#176ad622",
                "stroke-dasharray": "5 3"
              }, null, 8, kk)) : A("", !0),
              l(z) ? (y(), $("line", {
                key: 1,
                x1: l(z).start.x,
                x2: l(z).end.x,
                y1: l(z).start.y,
                y2: l(z).end.y,
                "stroke-dasharray": "5 3"
              }, null, 8, xk)) : A("", !0),
              l(_).x != null ? (y(), $("path", {
                key: 2,
                d: "M" + l(_).x + " 0V" + l(k).height,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, $k)) : A("", !0),
              l(_).y != null ? (y(), $("path", {
                key: 3,
                d: "M0 " + l(_).y + "H" + l(k).width,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Mk)) : A("", !0)
            ], 8, wk)
          ], 42, uk)),
          c.value && l(o).single ? (y(), $("textarea", {
            key: 0,
            ref_key: "input",
            ref: r,
            class: "od-edit-label",
            style: Te(T.value),
            "aria-label": l(d)("Tekst bewerken"),
            maxlength: "1024",
            rows: "3",
            value: l(o).single.label,
            onInput: re[6] || (re[6] = (fe) => l(o).label(l(o).single, fe.target.value)),
            onBlur: re[7] || (re[7] = (fe) => oe()),
            onKeydown: [
              It(ie, ["enter"]),
              re[8] || (re[8] = It(Ve((fe) => oe(!0), ["stop", "prevent"]), ["esc"]))
            ]
          }, null, 44, _k)) : A("", !0),
          b("span", {
            id: l(s) + "-hint",
            class: "od-sr"
          }, M(l(d)("Gebruik [ en ] om objecten te kiezen, Enter om tekst te bewerken en de pijltjestoetsen om te verplaatsen.")), 9, Ck)
        ])
      ])
    ], 544));
  }
}, Sk = { class: "od-picker-wrap" }, Ek = ["aria-label"], Ok = { class: "od-row" }, jk = { class: "od-template-grid" }, Ak = ["onClick"], Lk = {
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Tk = {
  __name: "TemplatePicker",
  emits: ["choose", "dismiss"],
  setup(e) {
    const t = J2.map((n) => ({ ...n, page: ac(qn(), n.id) }));
    return (n, o) => (y(), $("div", Sk, [
      b("section", {
        class: "od-picker",
        "aria-label": l(d)("Sjablonen")
      }, [
        b("div", Ok, [
          b("h3", null, M(l(d)("Begin met een sjabloon")), 1),
          b("button", {
            class: "od-alt",
            onClick: o[0] || (o[0] = (s) => n.$emit("dismiss"))
          }, [
            D(l(Hn), { size: 16 }),
            ce(M(l(d)("Leeg canvas")), 1)
          ])
        ]),
        b("div", jk, [
          (y(!0), $(Z, null, ge(l(t), (s) => (y(), $("button", {
            key: s.id,
            onClick: (a) => n.$emit("choose", s.id)
          }, [
            (y(), $("svg", Lk, [
              D(Wi, {
                page: s.page
              }, null, 8, ["page"])
            ])),
            b("span", null, M(s.name), 1)
          ], 8, Ak))), 128))
        ])
      ], 8, Ek)
    ]));
  }
};
var Ue = Uint8Array, Ht = Uint16Array, jc = Int32Array, lr = new Ue([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), cr = new Ue([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), wl = new Ue([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), vf = function(e, t) {
  for (var n = new Ht(31), o = 0; o < 31; ++o)
    n[o] = t += 1 << e[o - 1];
  for (var s = new jc(n[30]), o = 1; o < 30; ++o)
    for (var a = n[o]; a < n[o + 1]; ++a)
      s[a] = a - n[o] << 5 | o;
  return { b: n, r: s };
}, mf = vf(lr, 2), gf = mf.b, kl = mf.r;
gf[28] = 258, kl[258] = 28;
var yf = vf(cr, 0), Pk = yf.b, hu = yf.r, xl = new Ht(32768);
for (var Je = 0; Je < 32768; ++Je) {
  var Zn = (Je & 43690) >> 1 | (Je & 21845) << 1;
  Zn = (Zn & 52428) >> 2 | (Zn & 13107) << 2, Zn = (Zn & 61680) >> 4 | (Zn & 3855) << 4, xl[Je] = ((Zn & 65280) >> 8 | (Zn & 255) << 8) >> 1;
}
var bn = (function(e, t, n) {
  for (var o = e.length, s = 0, a = new Ht(t); s < o; ++s)
    e[s] && ++a[e[s] - 1];
  var i = new Ht(t);
  for (s = 1; s < t; ++s)
    i[s] = i[s - 1] + a[s - 1] << 1;
  var r;
  if (n) {
    r = new Ht(1 << t);
    var c = 15 - t;
    for (s = 0; s < o; ++s)
      if (e[s])
        for (var f = s << 4 | e[s], u = t - e[s], h = i[e[s] - 1]++ << u, p = h | (1 << u) - 1; h <= p; ++h)
          r[xl[h] >> c] = f;
  } else
    for (r = new Ht(o), s = 0; s < o; ++s)
      e[s] && (r[s] = xl[i[e[s] - 1]++] >> 15 - e[s]);
  return r;
}), ho = new Ue(288);
for (var Je = 0; Je < 144; ++Je)
  ho[Je] = 8;
for (var Je = 144; Je < 256; ++Je)
  ho[Je] = 9;
for (var Je = 256; Je < 280; ++Je)
  ho[Je] = 7;
for (var Je = 280; Je < 288; ++Je)
  ho[Je] = 8;
var sa = new Ue(32);
for (var Je = 0; Je < 32; ++Je)
  sa[Je] = 5;
var Ik = /* @__PURE__ */ bn(ho, 9, 0), Dk = /* @__PURE__ */ bn(ho, 9, 1), Rk = /* @__PURE__ */ bn(sa, 5, 0), Nk = /* @__PURE__ */ bn(sa, 5, 1), Rr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Jt = function(e, t, n) {
  var o = t / 8 | 0;
  return (e[o] | e[o + 1] << 8) >> (t & 7) & n;
}, Nr = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, Ac = function(e) {
  return (e + 7) / 8 | 0;
}, To = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new Ue(e.subarray(t, n));
}, Bk = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
], Ye = function(e, t, n) {
  var o = new Error(t || Bk[e]);
  if (o.code = e, Error.captureStackTrace && Error.captureStackTrace(o, Ye), !n)
    throw o;
  return o;
}, bf = function(e, t, n, o) {
  var s = e.length, a = o ? o.length : 0, i = s * 8, r = !n, c = t.i, f = r || c != 2, u = t.f || 0, h = t.p || 0, p = t.b || 0, v = t.l, m = t.d, g = t.m, w = t.n;
  if (!s || u && !v)
    return r ? new Ue(0) : n.subarray(0, t.b || 0);
  r && (n = new Ue(s * 3));
  var k = function(C) {
    var j = n.length;
    if (C > j) {
      var X = new Ue(Math.max(j * 2, C));
      X.set(n), n = X;
    }
  };
  do {
    if (!v) {
      u = Jt(e, h, 1);
      var x = Jt(e, h + 1, 3);
      if (h += 3, x)
        if (x == 1)
          v = Dk, m = Nk, g = 9, w = 5;
        else if (x == 2) {
          var E = Jt(e, h, 31) + 257, O = Jt(e, h + 10, 15) + 4, R = E + Jt(e, h + 5, 31) + 1;
          h += 14;
          for (var P = new Ue(R), N = new Ue(19), V = 0; V < O; ++V)
            N[wl[V]] = Jt(e, h + V * 3, 7);
          h += O * 3;
          for (var L = Rr(N), W = (1 << L) - 1, B = bn(N, L, 1), V = 0; V < R; ) {
            var K = B[Jt(e, h, W)];
            h += K & 15;
            var _ = K >> 4;
            if (_ < 16)
              P[V++] = _;
            else {
              var T = 0, I = 0;
              for (_ == 16 ? (I = 3 + Jt(e, h, 3), h += 2, T = P[V - 1]) : _ == 17 ? (I = 3 + Jt(e, h, 7), h += 3) : _ == 18 && (I = 11 + Jt(e, h, 127), h += 7); I--; )
                P[V++] = T;
            }
          }
          var G = P.subarray(0, E), oe = P.subarray(E);
          g = Rr(G), w = Rr(oe), v = bn(G, g, 1), m = bn(oe, w, 1);
        } else
          Ye(1);
      else {
        var _ = Ac(h) + 4, z = e[_ - 4] | e[_ - 3] << 8, S = _ + z;
        if (S > s) {
          c && Ye(0);
          break;
        }
        f && k(p + z), n.set(e.subarray(_, Math.min(S, _ + n.length - p)), p), t.b = p += z, t.p = h = S * 8, t.f = u;
        continue;
      }
      if (h > i) {
        c && Ye(0);
        break;
      }
    }
    f && k(p + 131072);
    for (var ie = (1 << g) - 1, ne = (1 << w) - 1, ve = h; ; ve = h) {
      var T = v[Nr(e, h) & ie], we = T >> 4;
      if (h += T & 15, h > i) {
        c && Ye(0);
        break;
      }
      if (T || Ye(2), we < 256)
        n[p++] = we;
      else if (we == 256) {
        ve = h, v = null;
        break;
      } else {
        var re = we - 254;
        if (we > 264) {
          var V = we - 257, fe = lr[V];
          re = Jt(e, h, (1 << fe) - 1) + gf[V], h += fe;
        }
        var J = m[Nr(e, h) & ne], le = J >> 4;
        J || Ye(3), h += J & 15;
        var oe = Pk[le];
        if (le > 3) {
          var fe = cr[le];
          oe += Nr(e, h) & (1 << fe) - 1, h += fe;
        }
        if (h > i) {
          c && Ye(0);
          break;
        }
        f && k(p + 131072);
        var q = p + re;
        if (p < oe) {
          var de = a - oe, pe = Math.min(oe, q);
          for (de + p < 0 && Ye(3); p < pe; ++p)
            n[p] = o[de + p];
        }
        for (; p < q; ++p)
          n[p] = n[p - oe];
      }
    }
    t.l = v, t.p = ve, t.b = p, t.f = u, v && (u = 1, t.m = g, t.d = m, t.n = w);
  } while (!u && (f || p < n.length));
  return p != n.length && r ? To(n, 0, p) : n.subarray(0, p);
}, jn = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8;
}, _s = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8, e[o + 2] |= n >> 16;
}, Br = function(e, t) {
  for (var n = [], o = 0; o < e.length; ++o)
    e[o] && n.push({ s: o, f: e[o] });
  var s = n.length, a = n.slice();
  if (s <= 1) {
    var i = s && n[0].s, r = new Ue(i + 1);
    return r[i] = 1, { t: r, l: 1 };
  }
  n.sort(function(E, O) {
    return E.f - O.f;
  }), n.push({ s: -1, f: 25001 });
  var c = n[0], f = n[1], u = 0, h = 1, p = 2;
  for (n[0] = { s: -1, f: c.f + f.f, l: c, r: f }; h != s - 1; )
    c = n[n[u].f < n[p].f ? u++ : p++], f = n[u != h && n[u].f < n[p].f ? u++ : p++], n[h++] = { s: -1, f: c.f + f.f, l: c, r: f };
  for (var v = a[0].s, o = 1; o < s; ++o)
    a[o].s > v && (v = a[o].s);
  var m = new Ht(v + 1), g = $l(n[h - 1], m, 0);
  if (g > t) {
    var o = 0, w = 0, k = g - t, x = 1 << k;
    for (a.sort(function(O, R) {
      return m[R.s] - m[O.s] || O.f - R.f;
    }); o < s; ++o) {
      var _ = a[o].s;
      if (m[_] > t)
        w += x - (1 << g - m[_]), m[_] = t;
      else
        break;
    }
    for (w >>= k; w > 0; ) {
      var z = a[o].s;
      m[z] < t ? w -= 1 << t - m[z]++ - 1 : ++o;
    }
    for (; o >= 0 && w; --o) {
      var S = a[o].s;
      m[S] == t && (--m[S], ++w);
    }
    g = t;
  }
  return { t: new Ue(m), l: g };
}, $l = function(e, t, n) {
  return e.s == -1 ? Math.max($l(e.l, t, n + 1), $l(e.r, t, n + 1)) : t[e.s] = n;
}, pu = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new Ht(++t), o = 0, s = e[0], a = 1, i = function(c) {
    n[o++] = c;
  }, r = 1; r <= t; ++r)
    if (e[r] == s && r != t)
      ++a;
    else {
      if (!s && a > 2) {
        for (; a > 138; a -= 138)
          i(32754);
        a > 2 && (i(a > 10 ? a - 11 << 5 | 28690 : a - 3 << 5 | 12305), a = 0);
      } else if (a > 3) {
        for (i(s), --a; a > 6; a -= 6)
          i(8304);
        a > 2 && (i(a - 3 << 5 | 8208), a = 0);
      }
      for (; a--; )
        i(s);
      a = 1, s = e[r];
    }
  return { c: n.subarray(0, o), n: t };
}, Cs = function(e, t) {
  for (var n = 0, o = 0; o < t.length; ++o)
    n += e[o] * t[o];
  return n;
}, wf = function(e, t, n) {
  var o = n.length, s = Ac(t + 2);
  e[s] = o, e[s + 1] = o >> 8, e[s + 2] = e[s] ^ 255, e[s + 3] = e[s + 1] ^ 255;
  for (var a = 0; a < o; ++a)
    e[s + a + 4] = n[a];
  return (s + 4 + o) * 8;
}, vu = function(e, t, n, o, s, a, i, r, c, f, u) {
  jn(t, u++, n), ++s[256];
  for (var h = Br(s, 15), p = h.t, v = h.l, m = Br(a, 15), g = m.t, w = m.l, k = pu(p), x = k.c, _ = k.n, z = pu(g), S = z.c, E = z.n, O = new Ht(19), R = 0; R < x.length; ++R)
    ++O[x[R] & 31];
  for (var R = 0; R < S.length; ++R)
    ++O[S[R] & 31];
  for (var P = Br(O, 7), N = P.t, V = P.l, L = 19; L > 4 && !N[wl[L - 1]]; --L)
    ;
  var W = f + 5 << 3, B = Cs(s, ho) + Cs(a, sa) + i, K = Cs(s, p) + Cs(a, g) + i + 14 + 3 * L + Cs(O, N) + 2 * O[16] + 3 * O[17] + 7 * O[18];
  if (c >= 0 && W <= B && W <= K)
    return wf(t, u, e.subarray(c, c + f));
  var T, I, G, oe;
  if (jn(t, u, 1 + (K < B)), u += 2, K < B) {
    T = bn(p, v, 0), I = p, G = bn(g, w, 0), oe = g;
    var ie = bn(N, V, 0);
    jn(t, u, _ - 257), jn(t, u + 5, E - 1), jn(t, u + 10, L - 4), u += 14;
    for (var R = 0; R < L; ++R)
      jn(t, u + 3 * R, N[wl[R]]);
    u += 3 * L;
    for (var ne = [x, S], ve = 0; ve < 2; ++ve)
      for (var we = ne[ve], R = 0; R < we.length; ++R) {
        var re = we[R] & 31;
        jn(t, u, ie[re]), u += N[re], re > 15 && (jn(t, u, we[R] >> 5 & 127), u += we[R] >> 12);
      }
  } else
    T = Ik, I = ho, G = Rk, oe = sa;
  for (var R = 0; R < r; ++R) {
    var fe = o[R];
    if (fe > 255) {
      var re = fe >> 18 & 31;
      _s(t, u, T[re + 257]), u += I[re + 257], re > 7 && (jn(t, u, fe >> 23 & 31), u += lr[re]);
      var J = fe & 31;
      _s(t, u, G[J]), u += oe[J], J > 3 && (_s(t, u, fe >> 5 & 8191), u += cr[J]);
    } else
      _s(t, u, T[fe]), u += I[fe];
  }
  return _s(t, u, T[256]), u + I[256];
}, Vk = /* @__PURE__ */ new jc([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), As = /* @__PURE__ */ new Ue(0), Fk = function(e, t, n, o, s, a) {
  var i = a.z == null ? e.length : a.z, r = new Ue(o + i + 5 * (1 + Math.ceil(i / 7e3)) + s), c = r.subarray(o, r.length - s), f = a.l, u = (a.r || 0) & 7, h = a.w || 0;
  if (t) {
    u && (c[0] = a.r >> 3);
    for (var p = Vk[t - 1], v = p >> 13, m = p & 8191, g = (1 << n) - 1, w = a.p || new Ht(32768), k = a.h || new Ht(g + 1), x = Math.ceil(n / 3), _ = 2 * x, z = function(U) {
      return (e[U] ^ e[U + 1] << x ^ e[U + 2] << _) & g;
    }, S = new jc(25e3), E = new Ht(288), O = new Ht(32), R = 0, P = 0, N = a.i || 0, V = 0, L = h; N + 2 < i; ++N) {
      var W = z(N), B = N & 32767, K = k[W];
      if (w[B] = K, k[W] = B, h <= N) {
        var T = i - N;
        if ((R > 7e3 || V > 24576) && (T > 423 || !f)) {
          u = vu(e, c, 0, S, E, O, P, V, L, N - L, u), V = R = P = 0, L = N;
          for (var I = 0; I < 286; ++I)
            E[I] = 0;
          for (var I = 0; I < 30; ++I)
            O[I] = 0;
        }
        var G = 2, oe = 0, ie = m, ne = B - K & 32767;
        if (T > 2 && W == z(N - ne))
          for (var ve = Math.min(v, T) - 1, we = Math.min(32767, N), re = Math.min(258, T); ne <= we && --ie && B != K; ) {
            if (e[N + G] == e[N + G - ne]) {
              for (var fe = 0; fe < re && e[N + fe] == e[N + fe - ne]; ++fe)
                ;
              if (fe > G) {
                if (G = fe, oe = ne, fe > ve)
                  break;
                for (var J = Math.min(ne, fe - 2), le = 0, I = 0; I < J; ++I) {
                  var q = N - ne + I & 32767, de = w[q], pe = q - de & 32767;
                  pe > le && (le = pe, K = q);
                }
              }
            }
            B = K, K = w[B], ne += B - K & 32767;
          }
        if (oe) {
          S[V++] = 268435456 | kl[G] << 18 | hu[oe];
          var C = kl[G] & 31, j = hu[oe] & 31;
          P += lr[C] + cr[j], ++E[257 + C], ++O[j], h = N + G, ++R;
        } else
          S[V++] = e[N], ++E[e[N]];
      }
    }
    for (N = Math.max(N, h); N < i; ++N)
      S[V++] = e[N], ++E[e[N]];
    u = vu(e, c, f, S, E, O, P, V, L, N - L, u), f || (a.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, a.h = k, a.p = w, a.i = N);
  } else {
    for (var X = Math.max(i, h + f), N = h; N < X; N += 65535) {
      var te = N + 65535;
      te >= i && (c[u / 8 | 0] = f, te = i), u = wf(c, u + 1, e.subarray(N, te));
    }
    a.i = i;
  }
  return To(r, 0, o + Ac(u) + s);
}, qk = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, o = 9; --o; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), Hk = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, o = 0; o < t.length; ++o)
        n = qk[n & 255 ^ t[o]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, Uk = function(e, t, n, o, s) {
  if (!s && (s = { l: 1 }, t.dictionary)) {
    var a = t.dictionary.subarray(-32768), i = new Ue(a.length + e.length);
    i.set(a), i.set(e, a.length), e = i, s.w = a.length;
  }
  return Fk(e, t.level == null ? 6 : t.level, t.mem == null ? s.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, o, s);
}, Lc = function(e, t) {
  var n = {};
  for (var o in e)
    n[o] = e[o];
  for (var o in t)
    n[o] = t[o];
  return n;
}, Rt = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, $t = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, qs = function(e, t) {
  return $t(e, t) + $t(e, t + 4) * 4294967296;
}, ut = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Jn = function(e, t, n) {
  for (; n; ++t)
    n -= e[t] = n % 256, n /= 256;
};
function Wk(e, t) {
  return Uk(e, t || {}, 0, 0);
}
var kf = /* @__PURE__ */ (function() {
  function e(t, n) {
    typeof t == "function" && (n = t, t = {}), this.ondata = n;
    var o = t && t.dictionary && t.dictionary.subarray(-32768);
    this.s = { i: 0, b: o ? o.length : 0 }, this.o = new Ue(32768), this.p = new Ue(0), o && this.o.set(o);
  }
  return e.prototype.e = function(t) {
    if (this.ondata || Ye(5), this.d && Ye(4), !this.p.length)
      this.p = t;
    else if (t.length) {
      var n = new Ue(this.p.length + t.length);
      n.set(this.p), n.set(t, this.p.length), this.p = n;
    }
  }, e.prototype.c = function(t) {
    this.s.i = +(this.d = t || !1);
    var n = this.s.b, o = bf(this.p, this.s, this.o);
    if (this.ondata(To(o, n, this.s.b), this.d), this.o = new Ue(o.buffer, o.byteOffset), this.s.b > 262144) {
      var s = this.o.subarray(this.s.b - 32768, this.s.b);
      this.o.length > 1048575 && (this.o = new Ue(524288)), this.o.set(s), this.s.b = 32768;
    }
    this.p = To(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  }, e.prototype.push = function(t, n) {
    this.e(t), this.c(n);
  }, e;
})();
function Kk(e, t) {
  return bf(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var xf = function(e, t, n, o) {
  for (var s in e) {
    var a = e[s], i = t + s, r = o;
    Array.isArray(a) && (r = Lc(o, a[1]), a = a[0]), ArrayBuffer.isView(a) ? n[i] = [a, r] : (n[i += "/"] = [new Ue(0), r], xf(a, i, n, o));
  }
}, mu = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), Ml = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Gk = 0;
try {
  Ml.decode(As, { stream: !0 }), Gk = 1;
} catch {
}
var Xk = function(e) {
  for (var t = "", n = 0; ; ) {
    var o = e[n++], s = (o > 127) + (o > 223) + (o > 239);
    if (n + s > e.length)
      return { s: t, r: To(e, n - 1) };
    s ? s == 3 ? (o = ((o & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : s & 1 ? t += String.fromCharCode((o & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((o & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(o);
  }
};
function _l(e, t) {
  var n;
  if (mu)
    return mu.encode(e);
  for (var o = e.length, s = new Ue(e.length + (e.length >> 1)), a = 0, i = function(f) {
    s[a++] = f;
  }, n = 0; n < o; ++n) {
    if (a + 5 > s.length) {
      var r = new Ue(a + 8 + (o - n << 1));
      r.set(s), s = r;
    }
    var c = e.charCodeAt(n);
    c < 128 || t ? i(c) : c < 2048 ? (i(192 | c >> 6), i(128 | c & 63)) : c > 55295 && c < 57344 ? (c = 65536 + ((c & 1023) << 10) | e.charCodeAt(++n) & 1023, i(240 | c >> 18), i(128 | c >> 12 & 63), i(128 | c >> 6 & 63), i(128 | c & 63)) : (i(224 | c >> 12), i(128 | c >> 6 & 63), i(128 | c & 63));
  }
  return To(s, 0, a);
}
function gu(e, t) {
  if (t) {
    for (var n = "", o = 0; o < e.length; o += 16384)
      n += String.fromCharCode.apply(null, e.subarray(o, o + 16384));
    return n;
  } else {
    if (Ml)
      return Ml.decode(e);
    var s = Xk(e), a = s.s, n = s.r;
    return n.length && Ye(8), a;
  }
}
var Zk = function(e, t) {
  return t + 30 + Rt(e, t + 26) + Rt(e, t + 28);
}, $f = function(e, t, n) {
  return t ? gu(e) : n ? n(e) : gu(e, !0);
}, Mf = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, Yk = function(e, t, n) {
  var o = Rt(e, t + 28), s = Rt(e, t + 30), a = $f(e.subarray(t + 46, t + 46 + o), Rt(e, t + 8) & 2048, n), i = t + 46 + o, r = _f(e, i, s, $t(e, t + 20), $t(e, t + 24), $t(e, t + 42)), c = r[0], f = r[1], u = r[2];
  return [Rt(e, t + 10), Mf($t(e, t + 12)), c, f, a, i + s + Rt(e, t + 32), $t(e, t + 38), u];
}, _f = function(e, t, n, o, s, a) {
  var i = o == 4294967295, r = s == 4294967295, c = a == 4294967295, f = t + n, u = i + r + c;
  if (u) {
    for (; t + 4 < f; t += 4 + Rt(e, t + 2))
      if (Rt(e, t) == 1)
        return [
          i ? qs(e, t + 4 + 8 * r) : o,
          r ? qs(e, t + 4) : s,
          c ? qs(e, t + 4 + 8 * (r + i)) : a,
          1
        ];
  }
  return [o, s, a, 0];
}, Cf = function(e) {
  var t = 0;
  if (e)
    for (var n in e) {
      var o = e[n].length;
      t += o + 4;
    }
  return t > 65535 && Ye(9), t;
}, Cl = function(e, t, n) {
  return Math.max(e, t, n) > 4294967295 ? n < 0 ? 20 : 28 : 0;
}, yu = function(e, t, n, o, s, a, i, r) {
  var c = o.length, f = r && r.length, u = n.extra, h = n.size;
  u && u[1] && Ye(9), ut(e, t, i >= 0 ? 33639248 : 67324752), t += 4, i >= 0 && (e[t++] = 20, e[t++] = n.os), e[t] = 20, t += 2, e[t++] = n.flag << 1 | (a < 0 && 8), e[t++] = s && 8, e[t++] = n.compression, e[t++] = n.compression >> 8;
  var p = new Date(n.mtime == null ? Date.now() : n.mtime), v = p.getFullYear() - 1980;
  if ((v < 0 || v > 119) && Ye(10), ut(e, t, v << 25 | p.getMonth() + 1 << 21 | p.getDate() << 16 | p.getHours() << 11 | p.getMinutes() << 5 | p.getSeconds() >> 1), t += 4, a >= 0) {
    var m = Cl(h, a, i);
    if (m) {
      var g = new Ue(m - 4);
      u = Lc(u || {}, { 1: g }), Jn(g, 0, h), Jn(g, 8, a), i >= 0 && (Jn(g, 16, i), i = 4294967295), h = a = 4294967295;
    }
    ut(e, t, n.crc), ut(e, t + 4, a), ut(e, t + 8, h);
  }
  ut(e, t + 12, c), ut(e, t + 14, Cf(u)), t += 16, i >= 0 && (ut(e, t, f), ut(e, t + 6, n.attrs), ut(e, t + 10, i), t += 14), e.set(o, t), t += c;
  for (var w in u) {
    var k = u[w], x = k.length;
    ut(e, t, +w), ut(e, t + 2, x), e.set(k, t + 4), t += 4 + x;
  }
  return f && (e.set(r, t), t += f), t;
}, Jk = function(e, t) {
  return e > 65535 || t > 4294967295 ? 98 : 22;
}, Qk = function(e, t, n, o, s, a) {
  (o > 65535 || a > 4294967295) && (ut(e, t, 101075792), e[t + 4] = 44, e[t + 12] = e[t + 14] = 45, Jn(e, t + 24, o), Jn(e, t + 32, o), Jn(e, t + 40, s), Jn(e, t + 48, a), ut(e, t + 56, 117853008), Jn(e, t + 64, t + n), e[t + 72] = 1, o = 65535, s = a = 4294967295, t += 76), ut(e, t, 101010256), ut(e, t + 8, o), ut(e, t + 10, o), ut(e, t + 12, s), ut(e, t + 16, a);
};
function ex(e, t) {
  t || (t = {});
  var n = /* @__PURE__ */ Object.create(null), o = [];
  xf(e, "", n, t);
  var s = 0, a = 0;
  for (var i in n) {
    var r = n[i], c = r[0], f = r[1], u = f.level == 0 ? 0 : 8, h = _l(i), p = h.length, v = f.comment, m = v && _l(v), g = m ? m.length : 0, w = Cf(f.extra);
    p > 65535 && Ye(11), g > 65535 && Ye(15);
    var k = u ? Wk(c, f) : c, x = k.length, _ = Hk();
    _.p(c), o.push(Lc(f, {
      size: c.length,
      crc: _.d(),
      c: k,
      f: h,
      m,
      u: p != i.length || m && v.length != g,
      o: s,
      compression: u
    }));
    var z = 30 + p + w + Cl(c.length, x, -1) + x;
    a += z + 46 + p + w + Cl(c.length, x, s) + g, s += z;
  }
  for (var S = new Ue(a + Jk(o.length, s)), E = s, O = a - s, R = 0; R < o.length; ++R) {
    var h = o[R];
    S.set(h.c, yu(S, h.o, h, h.f, h.u, h.c.length, -1)), s = yu(S, s, h, h.f, h.u, h.c.length, h.o, h.m);
  }
  return Qk(S, s, 0, o.length, O, E), S;
}
var tx = /* @__PURE__ */ (function() {
  function e() {
  }
  return e.prototype.push = function(t, n) {
    this.ondata(null, t, n);
  }, e.compression = 0, e;
})(), nx = /* @__PURE__ */ (function() {
  function e() {
    var t = this;
    this.i = new kf(function(n, o) {
      t.ondata(null, n, o);
    });
  }
  return e.prototype.push = function(t, n) {
    try {
      this.i.push(t, n);
    } catch (o) {
      this.ondata(o, null, null);
    }
  }, e.compression = 8, e;
})(), ox = /* @__PURE__ */ (function() {
  function e(t) {
    this.onfile = t, this.k = [[]], this.o = {
      0: tx
    }, this.c = 0, this.p = As;
  }
  return e.prototype.push = function(t, n) {
    var o = this;
    for (this.onfile || Ye(5), this.p || Ye(4); ; )
      if (this.c > 0) {
        var s = Math.min(this.c, t.length), a = t.subarray(0, s);
        if (this.c -= s, this.d ? this.d.push(a, !this.c) : this.k[0].push(a), t = t.subarray(s), !t.length)
          break;
      } else {
        var i = 0, r = 0, c = void 0, f = void 0;
        this.p.length ? t.length ? (f = new Ue(this.p.length + t.length), f.set(this.p), f.set(t, this.p.length)) : f = this.p : f = t;
        for (var u = f.length, h = this.c, p = h && this.d, v = function() {
          var k = $t(f, r);
          if (k == 67324752) {
            i = 1, c = r, m.d = null, m.c = 0;
            var x = Rt(f, r + 6), _ = Rt(f, r + 8), z = x & 2048, S = x & 8, E = Rt(f, r + 26), O = Rt(f, r + 28);
            if (u > r + 30 + E + O) {
              var R = [];
              m.k[1] = m.k[0], m.k[0] = R, i = 2;
              var P = Mf($t(f, r + 10)), N = $t(f, r + 18), V = $t(f, r + 22), L = $f(f.subarray(r + 30, r += 30 + E), z, m.filenameDecoder), W = _f(f, r, O, N, V, 0), B = W[0], K = W[1], T = W[3];
              S && (B = -1 - T), r += O, m.c = B;
              var I, G = {
                name: L,
                compression: _,
                mtime: P,
                start: function() {
                  if (G.ondata || Ye(5), !B)
                    G.ondata(null, As, !0);
                  else {
                    var oe = o.o[_];
                    oe || G.ondata(Ye(14, "unknown compression type " + _, 1), null, null), I = B < 0 ? new oe(L) : new oe(L, B, K), I.ondata = function(we, re, fe) {
                      G.ondata(we, re, fe);
                    };
                    for (var ie = 0, ne = R; ie < ne.length; ie++) {
                      var ve = ne[ie];
                      I.push(ve, !1);
                    }
                    o.k[0] == R && o.c ? o.d = I : I.push(As, !0);
                  }
                },
                terminate: function() {
                  I && I.terminate && I.terminate();
                }
              };
              B >= 0 && (G.size = B, G.originalSize = K), m.onfile(G);
            }
            return "break";
          } else if (h) {
            if (k == 134695760)
              return c = r += 12 + (h == -2 && 8), i = 3, m.c = 0, "break";
            if (k == 33639248)
              return c = r, i = 3, m.c = 0, "break";
          }
        }, m = this; r < u - 4; ++r) {
          var g = v();
          if (g === "break")
            break;
        }
        if (this.p = As, h < 0) {
          var w = i ? f.subarray(0, c - 12 - (h == -2 && 8) - ($t(f, c - 16) == 134695760 && 4)) : f.subarray(0, r);
          p ? p.push(w, !!i) : this.k[+(i == 2)].push(w);
        }
        if (t = f.subarray(r), i < 2) {
          this.p = t;
          break;
        }
      }
    n && (this.c && Ye(13), this.p = null);
  }, e.prototype.register = function(t) {
    this.o[t.compression] = t;
  }, e;
})();
function sx(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), o = e.length, s = o - 22; $t(e, s) != 101010256; --s)
    (s < 0 || o - s > 65558) && Ye(13);
  var a = Rt(e, s + 8), i = $t(e, s + 16);
  if ($t(e, s - 20) == 117853008) {
    var r = qs(e, s - 12);
    $t(e, r) == 101075792 && (a = $t(e, r + 32), i = qs(e, r + 48));
  }
  if (!a)
    return n;
  for (var c = t && t.filter, f = t && t.filenameDecoder, u = 0; u < a; ++u) {
    var h = Yk(e, i, f), p = h[0], v = h[1], m = h[2], g = h[3], w = h[4], k = h[5], x = h[6], _ = h[7], z = Zk(e, _);
    i = k, (i > o || z + m > o || p == 8 && g > m * 1032) && Ye(13), (!c || c({
      name: w,
      compression: p,
      mtime: v,
      attrs: x,
      size: m,
      originalSize: g
    })) && (p ? p == 8 ? n[w] = Kk(e.subarray(z, z + m), { out: new Ue(g) }) : Ye(14, "unknown compression type " + p) : n[w] = To(e, z, z + m));
  }
  return n;
}
const ax = new TextDecoder("utf-8", { fatal: !0 }), zl = (e) => ax.decode(e), bt = (e, t) => [...e?.children || []].filter((n) => n.localName === t), ht = (e, t) => bt(e, t)[0], ye = (e, t) => e?.getAttribute(t) ?? "", Ze = (e, t = 0) => {
  const n = Number(e);
  return e != null && e !== "" && Number.isFinite(n) && Math.abs(n) < 1e7 ? n : t;
};
function qe() {
  throw Error(d("Ongeldig of niet-ondersteund diagram. Kies een draw.io-bestand of een Visio-tekening (.vsdx)."));
}
function ct() {
  throw Error(d("Het diagram is te groot of te complex om veilig te openen."));
}
const ix = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;", "	": "&#9;", "\n": "&#10;" }, gt = (e) => hs(e).replace(/[&<>"'\t\n]/g, (t) => ix[t]);
function Xn(e, t = !1, n = je.label) {
  if (e.length > 32768 && ct(), t) {
    const o = new Map(Object.entries({ amp: "&", lt: "<", gt: ">", nbsp: " ", quot: '"', apos: "'" }));
    e = e.replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, `
`).replace(/<[^<>]*>/g, "").replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (s, a) => {
      if (a[0] !== "#") return o.get(a) || s;
      const i = a[1] === "x" ? parseInt(a.slice(2), 16) : Number(a.slice(1));
      return i > 0 && i <= 1114111 ? String.fromCodePoint(i) : "";
    }).trim();
  }
  return hs(e).slice(0, n).toWellFormed();
}
function sn(e) {
  (e.length > je.expanded || (e.match(/</g)?.length || 0) > 16e4) && ct(), /<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(e) && qe();
  const t = new DOMParser().parseFromString(e, "application/xml");
  return (!t.documentElement || t.getElementsByTagNameNS("*", "parsererror").length) && qe(), t.documentElement;
}
function zf(e) {
  const t = [];
  let n = 0;
  return {
    add(o) {
      n += o.byteLength, e.remaining -= o.byteLength, (e.remaining < 0 || n > je.source) && ct(), t.push(o);
    },
    finish() {
      const o = new Uint8Array(n);
      let s = 0;
      for (const a of t)
        o.set(a, s), s += a.length;
      return zl(o);
    }
  };
}
function Sf(e, t) {
  for (let n = 0; n < t.length; n += 2048)
    e.push(t.subarray(n, n + 2048), n + 2048 >= t.length);
}
function rx(e, t) {
  const n = Uint8Array.from(atob(e), (s) => s.charCodeAt(0)), o = zf(t);
  return Sf(new kf(o.add), n), decodeURIComponent(o.finish());
}
const lx = /^visio\/(?:pages\/(?:pages|page\d+)\.xml|pages\/_rels\/pages\.xml\.rels|masters\/(?:masters|master\d+)\.xml|masters\/_rels\/masters\.xml\.rels)$/;
function cx(e) {
  e.length > je.source && ct(), (e[0] !== 80 || e[1] !== 75 || e[2] !== 3 || e[3] !== 4) && qe();
  const t = /* @__PURE__ */ new Map();
  sx(e, {
    filter(i) {
      return t.has(i.name) && qe(), (t.size >= 1536 || i.name.length > 512) && ct(), t.set(i.name, i.originalSize), !1;
    }
  });
  const n = { remaining: je.expanded }, o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), a = new ox((i) => {
    const r = i.name;
    if ((!t.has(r) || s.has(r)) && qe(), s.add(r), !lx.test(r)) return;
    (t.get(r) > n.remaining || t.get(r) > je.source) && ct();
    const c = zf(n);
    let f = 0;
    i.ondata = (u, h, p) => {
      u && qe(), f += h.length, c.add(h), p && (f !== t.get(r) && qe(), o.set(r, c.finish()));
    }, i.start();
  });
  return a.register(nx), Sf(a, e), (s.size !== t.size || !o.has("visio/pages/pages.xml")) && qe(), o;
}
function Ef(e) {
  return `strokeColor=${e.stroke};strokeWidth=${e.strokeWidth};dashed=${Number(e.dashed)};html=0;`;
}
function ux(e) {
  const t = ad(e.icon), n = e.detail ? "osDetail=1;" : "";
  if (!t) return n;
  if (e.type === "symbol") return n + "osIcon=" + e.icon + ";image=" + t + ";";
  const o = e.type === "zone" ? 30 : 46, s = e.type === "zone" ? "top" : "middle";
  return n + "shape=label;imageAlign=left;imageVerticalAlign=" + s + ";imageWidth=" + o + ";imageHeight=" + o + ";spacingLeft=" + (o + 12) + ";osIcon=" + e.icon + ";image=" + t + ";";
}
function dx(e) {
  const { id: t, label: n, type: o, fill: s, color: a, fontSize: i, bold: r, x: c, y: f, w: u, h } = e, p = e.detail ? n + `
` + e.detail : n, v = Kt.get(o).style + ";whiteSpace=wrap;" + Ef(e) + ux(e) + `fillColor=${s};fontColor=${a};fontSize=${i};fontStyle=${Number(r)};`;
  return `<mxCell id="${gt(t)}" value="${gt(p)}" style="${v}" vertex="1" parent="1"><mxGeometry x="${c}" y="${f}" width="${u}" height="${h}" as="geometry"/></mxCell>`;
}
function fx(e) {
  const { id: t, label: n, from: o, to: s, route: a, arrows: i } = e, r = (a === "orthogonal" ? "edgeStyle=orthogonalEdgeStyle;" : "noEdgeStyle=1;") + `startArrow=${i === "both" ? "block" : "none"};endArrow=${i === "none" ? "none" : "block"};` + Ef(e);
  return `<mxCell id="${gt(t)}" value="${gt(n)}" style="${r}" edge="1" parent="1" source="${gt(o)}" target="${gt(s)}">` + (e.bendX == null ? '<mxGeometry relative="1" as="geometry"/>' : '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="' + e.bendX + '" y="' + e.bendY + '"/></Array></mxGeometry>') + "</mxCell>";
}
function hx(e) {
  return `<diagram id="${gt(e.id)}" name="${gt(e.name)}"><mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="${e.width}" pageHeight="${e.height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` + e.shapes.map(dx).join("") + e.connectors.map(fx).join("") + "</root></mxGraphModel></diagram>";
}
function Tc(e) {
  return '<mxfile host="OneSpace" compressed="false">' + e.map(hx).join("") + "</mxfile>";
}
function px(e) {
  e.length > 65536 && ct();
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(";", 256)) {
    if (!n) continue;
    const o = n.indexOf("=");
    o < 0 ? t.shape = n : t[n.slice(0, o)] = n.slice(o + 1);
  }
  return t;
}
const vx = new Map(
  Object.entries({
    ellipse: "ellipse",
    rhombus: "decision",
    diamond: "decision",
    parallelogram: "data",
    cylinder: "database",
    cylinder3: "database",
    document: "document",
    process: "subprocess",
    hexagon: "preparation",
    "mxgraph.flowchart.delay": "delay",
    cloud: "cloud",
    "mxgraph.networks.server": "server",
    "mxgraph.networks.pc": "screen",
    umlActor: "actor",
    note: "note",
    text: "text",
    swimlane: "lane",
    "mxgraph.flowchart.terminator": "terminator",
    "mxgraph.flowchart.decision": "decision",
    "mxgraph.flowchart.document": "document"
  })
);
function mx(e) {
  const t = e.localName === "mxCell" ? e : ht(e, "mxCell");
  if (!t) return null;
  const n = px(ye(t, "style")), o = ht(t, "mxGeometry");
  return {
    key: ye(e, "id") || ye(t, "id"),
    parent: ye(t, "parent"),
    node: t,
    style: n,
    geometry: o,
    hidden: ye(t, "visible") === "0",
    label: Xn(
      ye(e, "label") || ye(t, "value"),
      n.html === "1",
      n.osDetail === "1" ? 1145 : 1024
    ),
    x: Ze(ye(o, "x")),
    y: Ze(ye(o, "y"))
  };
}
function gx(e) {
  const t = ht(e, "root");
  t || qe(), t.childElementCount > je.perPage * 3 && ct();
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(["0", "1"]);
  let s = 0;
  for (const a of t.children) {
    const i = mx(a);
    if (!i) continue;
    if ((!i.key || n.has(i.key)) && qe(), i.id = i.key, !((i.id === "0" || i.id === "1") && !ye(i.node, "vertex") && !ye(i.node, "edge")) && (!yn(i.id) || o.has(i.id)))
      do
        i.id = "item" + ++s;
      while (o.has(i.id));
    o.add(i.id), n.set(i.key, i);
  }
  return n;
}
function yx(e, t) {
  let { x: n, y: o, hidden: s } = e, a = t.get(e.parent), i = 0;
  for (; a; )
    ++i > 48 && qe(), n += a.x, o += a.y, s ||= a.hidden, a = t.get(a.parent);
  return { x: n, y: o, hidden: s };
}
function Of(e, t) {
  return {
    stroke: Mn.test(e.strokeColor) ? e.strokeColor : t,
    strokeWidth: We(Math.round(Ze(e.strokeWidth, 2)), 1, 8),
    dashed: e.dashed === "1"
  };
}
function bx(e) {
  const t = ["system", "heading", "zone", "process", "symbol"].includes(e.osType) ? e.osType : "", n = e.rounded === "1" && Number(e.arcSize) >= 70;
  return t || vx.get(e.shape) || (n ? "terminator" : "process");
}
function wx(e, t) {
  const { id: n, style: o, geometry: s, label: a } = e, i = bx(o), r = fs(i) && o.osDetail === "1" ? a.lastIndexOf(`
`) : -1, c = i === "text" ? "none" : "#ffffff";
  return ps(n, i, {
    x: Math.round(t.x),
    y: Math.round(t.y),
    w: We(Math.round(Ze(ye(s, "width"), 140)), 24, je.side),
    h: We(Math.round(Ze(ye(s, "height"), 64)), 24, je.side),
    label: (r < 0 ? a : a.slice(0, r)).slice(0, 1024).toWellFormed(),
    detail: r < 0 ? "" : a.slice(r + 1, r + 121).toWellFormed(),
    icon: co(i) && vt.has(o.osIcon) ? o.osIcon : "",
    fill: Mn.test(o.fillColor) || o.fillColor === "none" ? o.fillColor : c,
    color: Mn.test(o.fontColor) ? o.fontColor : "#25364d",
    bold: !!(Ze(o.fontStyle) & 1),
    fontSize: We(Math.round(Ze(o.fontSize, 15)), 8, 48),
    ...Of(o, o.strokeColor === "none" || i === "text" ? "none" : "#536579")
  });
}
function kx(e) {
  const t = bt(e, "Array").find((o) => ye(o, "as") === "points");
  if (!t || t.childElementCount !== 1) return {};
  const n = ht(t, "mxPoint");
  return nc(ye(n, "x"), ye(n, "y"));
}
function xx({ node: e, id: t, style: n, label: o, geometry: s }, a) {
  const i = a.get(ye(e, "source")), r = a.get(ye(e, "target"));
  if (!i || !r || i === r) return null;
  const c = !!(n.startArrow && n.startArrow !== "none"), f = n.endArrow !== "none", u = c && !f;
  return fa(t, u ? r : i, u ? i : r, {
    label: o,
    ...Of(n, "#506783"),
    ...kx(s),
    route: n.noEdgeStyle === "1" || !n.edgeStyle ? "straight" : "orthogonal",
    arrows: c && f ? "both" : c || f ? "end" : "none"
  });
}
function Pc(e, t, n) {
  const o = Math.min(0, ...e.shapes.map((r) => r.x)), s = Math.min(0, ...e.shapes.map((r) => r.y)), a = Math.max(0, ...e.shapes.map((r) => r.x + r.w)), i = Math.max(0, ...e.shapes.map((r) => r.y + r.h));
  return (a - o > je.side || i - s > je.side) && ct(), e.width = We(Math.max(Math.round(t), a - o), 200, je.side), e.height = We(Math.max(Math.round(n), i - s), 200, je.side), e.connectors = e.connectors.map((r) => Vi(r, e, -o, -s)), e.shapes = e.shapes.map((r) => Yo({ ...r, x: r.x - o, y: r.y - s }, e)), e;
}
function bu(e, t) {
  e.localName !== "mxGraphModel" && qe();
  const n = gx(e), o = /* @__PURE__ */ new Map(), s = [];
  for (const r of n.values()) {
    const c = yx(r, n);
    c.hidden || (ye(r.node, "edge") === "1" && s.push(r), !(ye(r.node, "vertex") !== "1" || r.style.shape === "group") && (t.shapes.push(wx(r, c)), o.set(r.key, r.id)));
  }
  t.connectors = s.map((r) => xx(r, o)).filter(Boolean);
  const a = Ze(ye(e, "pageWidth"), t.width), i = Ze(ye(e, "pageHeight"), t.height);
  return Pc(t, a, i);
}
function $x(e, t) {
  const n = ht(e, "mxGraphModel");
  if (n) return n;
  const o = e.textContent.trim();
  return o || qe(), o.startsWith("<") ? sn(o) : o.startsWith("%3C") ? sn(decodeURIComponent(o)) : sn(rx(o, t));
}
function Mx(e) {
  if (e.localName === "mxGraphModel") return [bu(e, qn())];
  e.localName !== "mxfile" && qe();
  const t = [], n = { remaining: je.expanded };
  for (const o of bt(e, "diagram")) {
    t.length >= je.pages && ct();
    const s = t.length + 1, a = Xn(ye(o, "name")).slice(0, 100).toWellFormed() || d("Pagina {number}", { number: s });
    let i = ye(o, "id");
    yn(i) || (i = "p" + s), t.some((r) => r.id === i) && qe(), t.push(bu($x(o, n), qn(i, a))), is(t);
  }
  return t.length || qe(), t;
}
function _x(e) {
  let t = sn(e);
  if (t.localName === "svg") {
    const o = ye(t, "content").trim();
    o || qe(), t = sn(o.startsWith("%3C") ? decodeURIComponent(o) : o);
  }
  const n = Mx(t);
  return { pages: n, converted: Tc(n) !== e.trim() };
}
const jf = "http://graphml.graphdrawing.org/xmlns", Cx = "http://www.yworks.com/xml/graphml", Af = ["name", "width", "height"], Lf = ["label", "stroke", "strokeWidth", "dashed"], Tf = [...Lf, "icon", "detail", "type", "x", "y", "w", "h", "fill", "color", "fontSize", "bold"], Pf = [...Lf, "route", "arrows", "bendX", "bendY"], zx = [
  ["graph", Af],
  ["node", Tf],
  ["edge", Pf]
], Sx = (e) => ["bold", "dashed"].includes(e) ? "boolean" : ["width", "height", "strokeWidth", "x", "y", "w", "h", "fontSize", "bendX", "bendY"].includes(e) ? "int" : "string";
function Vr(e, t, n) {
  return n.filter((o) => e[o] != null).map((o) => `<data key="${t}-${o}">${gt(e[o])}</data>`).join("");
}
function Ex(e) {
  const t = zx.flatMap(
    ([a, i]) => i.map(
      (r) => `<key id="${a}-${r}" for="${a}" attr.name="${r}" attr.type="${Sx(r)}"/>`
    )
  ), n = e.shapes.map(
    (a) => `<node id="${gt(a.id)}">${Vr(a, "node", Tf)}</node>`
  ), o = e.connectors.some((a) => a.arrows !== "none"), s = e.connectors.map(
    (a) => `<edge id="${gt(a.id)}" source="${gt(a.from)}" target="${gt(a.to)}"${o && a.arrows === "none" ? ' directed="false"' : ""}>${Vr(a, "edge", Pf)}</edge>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?><graphml xmlns="${jf}">` + t.join("") + `<graph id="${gt(e.id)}" edgedefault="${o ? "directed" : "undirected"}">` + Vr(e, "graph", Af) + n.join("") + s.join("") + "</graph></graphml>";
}
class Qo extends Error {
  constructor() {
    super(d("Kies een GraphML-bestand met één vlakke graaf, zonder poorten, hyperverbindingen of lussen."));
  }
}
function Ox(e) {
  (e.localName !== "graphml" || e.namespaceURI && e.namespaceURI !== jf) && qe();
  const t = e.getElementsByTagNameNS("*", "graph");
  if (t.length !== 1 || t[0].parentElement !== e) throw new Qo();
  const n = t[0];
  ["directed", "undirected"].includes(ye(n, "edgedefault")) || qe();
  for (const o of [
    "hyperedge",
    "port",
    "endpoint",
    "locator",
    "ProxyAutoBoundsNode",
    "GroupNode",
    "Layer",
    "layer"
  ])
    if (e.getElementsByTagNameNS("*", o).length) throw new Qo();
  for (const o of ["node", "edge"])
    if (e.getElementsByTagNameNS("*", o).length !== bt(n, o).length) throw new Qo();
  return n.childElementCount > je.perPage + 128 && ct(), n;
}
function jx(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of bt(e, "key")) {
    t.size >= 512 && ct();
    const o = ye(n, "id");
    (!o || t.has(o)) && qe();
    const s = ye(n, "for") || "all", a = ye(n, "attr.name") || o;
    if (/^(?:layer|layers|layerId|parent|parentId)$/i.test(a)) throw new Qo();
    const i = ht(n, "default")?.textContent;
    i?.length > je.label && ct(), t.set(o, { scope: s, name: a, fallback: i });
  }
  return t;
}
function Ic(e, t) {
  const n = /* @__PURE__ */ Object.create(null), o = (s) => s.scope === "all" || s.scope === e.localName;
  for (const s of t.values())
    s.fallback != null && o(s) && (n[s.name] = s.fallback);
  for (const s of bt(e, "data")) {
    const a = t.get(ye(s, "key"));
    a && o(a) && !s.childElementCount && (n[a.name] = Xn(s.textContent));
  }
  return n;
}
const Po = (e, t) => e.getElementsByTagNameNS(Cx, t)[0], Ax = new Map(
  Object.entries({
    rectangle: "process",
    roundrectangle: "terminator",
    diamond: "decision",
    parallelogram: "data",
    hexagon: "preparation"
  })
), Wo = (e, t) => Math.round(Ze(e, t)), yi = (e) => e === "true" || e === "1";
function If(e, t, n) {
  const o = Po(e, n), s = t.stroke || ye(o, "color"), a = {
    strokeWidth: We(Wo(t.strokeWidth || ye(o, "width"), 2), 1, 8),
    dashed: yi(t.dashed) || ["dashed", "dotted", "dashed_dotted"].includes(ye(o, "type"))
  };
  return (Mn.test(s) || s === "none" && n === "BorderStyle") && (a.stroke = s), a;
}
function Lx(e, t) {
  const n = Po(e, "Fill"), o = Po(e, "NodeLabel"), s = t.fill || ye(n, "color"), a = t.color || ye(o, "textColor"), i = {
    ...If(e, t, "BorderStyle"),
    label: Xn(t.label ?? t.name ?? o?.textContent ?? ye(e, "id")),
    bold: yi(t.bold) || ye(o, "fontStyle").includes("bold"),
    fontSize: We(Wo(t.fontSize || ye(o, "fontSize"), 15), 8, 48)
  };
  return (Mn.test(s) || s === "none") && (i.fill = s), yi(ye(n, "transparent")) && (i.fill = "none"), Mn.test(a) && (i.color = a), i;
}
function Tx(e, t, n, o) {
  const s = Ic(e, t), a = Po(e, "Geometry"), i = s.type || s.shape || ye(Po(e, "Shape"), "type"), r = Kt.has(i) ? i : Ax.get(i) || "process";
  return ps(o, r, {
    ...Lx(e, s),
    icon: co(r) && vt.has(s.icon) ? s.icon : "",
    detail: fs(r) ? (s.detail || "").replaceAll(`
`, " ").slice(0, 120).toWellFormed() : "",
    x: Wo(s.x || ye(a, "x"), n.x),
    y: Wo(s.y || ye(a, "y"), n.y),
    w: We(Wo(s.w || s.width || ye(a, "width"), 150), 24, je.side),
    h: We(Wo(s.h || s.height || ye(a, "height"), 70), 24, je.side)
  });
}
function Px(e, t, n, o, s) {
  const a = o.get(ye(e, "source")), i = o.get(ye(e, "target"));
  if ((!a || !i) && qe(), a === i || e.hasAttribute("sourceport") || e.hasAttribute("targetport")) throw new Qo();
  const r = Ic(e, t), c = Po(e, "Arrows"), f = c && ye(c, "source") !== "none", u = c ? ye(c, "target") !== "none" : e.hasAttribute("directed") ? yi(ye(e, "directed")) : s, h = f && u ? "both" : f || u ? "end" : "none", p = f && !u;
  return fa(n, p ? i : a, p ? a : i, {
    ...If(e, r, "LineStyle"),
    ...nc(r.bendX, r.bendY),
    route: r.route === "straight" ? "straight" : "orthogonal",
    arrows: ["none", "end", "both"].includes(r.arrows) ? r.arrows : h,
    label: Xn(r.label ?? r.name ?? Po(e, "EdgeLabel")?.textContent ?? "")
  });
}
function wu(e, t) {
  let n = t.size, o = e;
  if (!yn(o) || t.has(o))
    do
      o = "i" + ++n;
    while (t.has(o));
  return t.add(o), o;
}
function Ix(e) {
  const t = sn(e), n = Ox(t), o = jx(t), s = Ic(n, o), a = qn();
  yn(ye(n, "id")) && (a.id = ye(n, "id")), s.name && (a.name = s.name.slice(0, 100).toWellFormed());
  const i = bt(n, "node"), r = bt(n, "edge");
  i.length + r.length > je.perPage && ct();
  const c = Math.max(1, Math.ceil(Math.sqrt(i.length))), f = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(["0", "1"]);
  for (const [p, v] of i.entries()) {
    const m = ye(v, "id");
    (!m || f.has(m)) && qe();
    const g = wu(m, u);
    f.set(m, g);
    const w = { x: 40 + p % c * 210, y: 40 + Math.floor(p / c) * 130 };
    a.shapes.push(Tx(v, o, w, g));
  }
  const h = ye(n, "edgedefault") === "directed";
  for (const p of r) {
    const v = wu(ye(p, "id"), u);
    a.connectors.push(Px(p, o, v, f, h));
  }
  return Pc(a, Ze(s.width, a.width), Ze(s.height, a.height)), is([a]), { pages: [a], converted: !0 };
}
const no = 96, Dx = /* @__PURE__ */ new Set([
  "Width",
  "Height",
  "PinX",
  "PinY",
  "LocPinX",
  "LocPinY",
  "PageWidth",
  "PageHeight",
  "NoShow",
  "OneD",
  "BeginX",
  "EndX",
  "BeginArrow",
  "EndArrow",
  "FillPattern",
  "FillForegnd",
  "LineColor",
  "LineWeight",
  "LinePattern",
  "Color",
  "Style",
  "Size"
]);
function ur(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of bt(e, "Cell")) {
    const o = ye(n, "N"), s = ye(n, "V");
    Dx.has(o) && s.length <= 80 && t.set(o, s);
  }
  return t;
}
function Rx(e, t) {
  return /decision|diamond|rhombus/i.test(e) ? "decision" : /database|cylinder|stored data/i.test(e) ? "database" : /\b(?:start|end|terminator)\b/i.test(e) ? "terminator" : /preparation|hexagon/i.test(e) ? "preparation" : /document/i.test(e) ? "document" : /subprocess|predefined/i.test(e) ? "subprocess" : /input|output|parallelogram|^data\b/i.test(e) ? "data" : /cloud\b|\bazure\b/i.test(e) ? "cloud" : /server|\bec2\b/i.test(e) ? "server" : /desktop|workstation|computer/i.test(e) ? "screen" : /actor|person/i.test(e) ? "actor" : /circle|ellipse|oval/i.test(e) ? "ellipse" : /swimlane/i.test(e) ? "lane" : /note|annotation/i.test(e) ? "note" : /delay/i.test(e) ? "delay" : /text/i.test(e) || t.get("FillPattern") === "0" && t.get("LinePattern") === "0" ? "text" : "process";
}
function Df(e) {
  const t = e.get("LineColor");
  return {
    stroke: Mn.test(t) ? t : "#465d76",
    strokeWidth: We(Math.round(no * Ze(e.get("LineWeight"), 0.02)), 1, 8),
    dashed: Ze(e.get("LinePattern")) > 1
  };
}
function Nx(e, t) {
  const n = t.get("FillForegnd"), o = bt(e, "Section").find((r) => ye(r, "N") === "Character"), s = ur(ht(o, "Row")), a = s.get("Color"), i = Df(t);
  return {
    ...i,
    stroke: t.get("LinePattern") === "0" ? "none" : i.stroke,
    fill: t.get("FillPattern") === "0" ? "none" : Mn.test(n) ? n : "#ffffff",
    color: Mn.test(a) ? a : "#25364d",
    bold: !!(Ze(s.get("Style")) & 1),
    fontSize: We(Math.round(no * Ze(s.get("Size"), 0.16)), 8, 48)
  };
}
function Bx(e, t) {
  const n = Ze(e.get("Width"), 1.5), o = Ze(e.get("Height"), 0.75);
  return {
    x: t.x + Ze(e.get("PinX")) - Ze(e.get("LocPinX"), n / 2),
    y: t.y + Ze(e.get("PinY")) - Ze(e.get("LocPinY"), o / 2),
    w: n,
    h: o
  };
}
function Rf(e) {
  const t = bt(e, "Section").find((o) => ye(o, "N") === "User"), n = /* @__PURE__ */ Object.create(null);
  for (const o of bt(t, "Row")) {
    const s = ye(o, "N");
    if (!/^OneSpace(Type|Icon|Role|Route|BendX|BendY)$/.test(s)) continue;
    const a = ye(ht(o, "Cell"), "V");
    a.length <= 60 && (n[s.slice(8)] = a);
  }
  return n;
}
function Vx(e) {
  const t = bt(ht(e, "Shapes"), "Shape").find((n) => Rf(n).Role === "Subtitle");
  return Xn(ht(t, "Text")?.textContent || "", !1, 120).replaceAll(`
`, " ");
}
function Fx(e, t, n, o) {
  const s = Kt.has(o.Type) ? o.Type : Rx([t?.name, ye(e, "NameU"), ye(e, "Name")].join(" ").trim(), n), a = co(s) && vt.has(o.Icon) ? o.Icon : "", i = fs(s) ? Vx(e) : "";
  return { type: s, icon: a, detail: i };
}
function qx(e, t, n) {
  const o = Xn(ht(e, "Text")?.textContent ?? t?.label ?? "");
  return n.Type || n.Route ? o : o.trim();
}
function Nf(e, t, n, o = 0) {
  o > 24 && ct();
  for (const s of bt(ht(e, "Shapes"), "Shape")) {
    if (ye(s, "Del") === "1") continue;
    const a = ye(s, "ID");
    (!/^\d{1,20}$/.test(a) || t.keys.has(a)) && qe(), t.keys.add(a), t.keys.size > je.perPage * 2 && ct();
    const i = t.masters.get(ye(s, "Master")), r = new Map([...i?.data || [], ...ur(s)]);
    if (r.get("NoShow") === "1") continue;
    const c = Rf(s), f = qx(s, i, c);
    if (r.has("BeginX") || r.has("EndX") || r.get("OneD") === "1") {
      t.lines.set(a, { data: r, label: f, info: c });
      continue;
    }
    const u = Bx(r, n), { x: h, y: p, w: v, h: m } = u;
    if (!Kt.has(c.Type) && ht(s, "Shapes")?.childElementCount && !f) {
      const _ = t.page.shapes.length;
      Nf(s, t, u, o + 1), t.page.shapes[_] && t.mapping.set(a, t.page.shapes[_].id);
      continue;
    }
    const { type: g, icon: w, detail: k } = Fx(s, i, r, c), x = "s" + a;
    Kt.has(c.Type) && t.native.add(x), t.mapping.set(a, x), t.page.shapes.push(
      ps(x, g, {
        icon: w,
        detail: k,
        label: f,
        ...Nx(s, r),
        x: Math.round(no * h),
        y: Math.round(t.page.height - no * (p + m)),
        w: Math.max(24, Math.round(no * v)),
        h: Math.max(24, Math.round(no * m))
      })
    );
  }
}
function Hx(e, t) {
  for (const n of bt(ht(e, "Connects"), "Connect")) {
    const o = t.lines.get(ye(n, "FromSheet")), s = t.mapping.get(ye(n, "ToSheet"));
    if (!o || !s) continue;
    const a = ye(n, "FromCell");
    (a === "BeginX" || a === "BeginY") && (o.from = s), (a === "EndX" || a === "EndY") && (o.to = s);
  }
  for (const [n, { data: o, from: s, to: a, label: i, info: r }] of t.lines) {
    if (!s || !a || s === a) continue;
    const c = Ze(o.get("BeginArrow")) > 0, f = Ze(o.get("EndArrow")) > 0, u = c && !f;
    t.page.connectors.push(
      fa("c" + n, u ? a : s, u ? s : a, {
        ...Df(o),
        ...nc(r.BendX, r.BendY),
        route: r.Route === "straight" ? "straight" : "orthogonal",
        label: i,
        arrows: c && f ? "both" : c || f ? "end" : "none"
      })
    );
  }
}
function Bf(e, t, n, o = "page") {
  const s = ht(e, "Rel"), a = ye(s, "r:id") || ye(s, "id") || s?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"), i = "visio/" + o + "s/";
  if (!a || !t.size) return i + o + n + ".xml";
  const r = t.get(a), f = ye(r, "Target").replace(/^\//, ""), u = f.startsWith(i) ? f.slice(i.length) : f;
  return (ye(r, "TargetMode") === "External" || !u.startsWith(o) || !/^(?:page|master)\d+\.xml$/.test(u)) && qe(), i + u;
}
function Vf(e, t) {
  const n = t + "s", o = e.get("visio/" + n + "/_rels/" + n + ".xml.rels"), s = /* @__PURE__ */ new Map();
  if (o) for (const a of bt(sn(o), "Relationship")) s.set(ye(a, "Id"), a);
  return s;
}
function Ux(e) {
  const t = e.get("visio/masters/masters.xml"), n = /* @__PURE__ */ new Map();
  if (!t) return n;
  const o = Vf(e, "master"), s = /* @__PURE__ */ new Set();
  for (const a of bt(sn(t), "Master")) {
    n.size > 1024 && ct();
    const i = Bf(a, o, n.size + 1, "master");
    s.has(i) && qe(), s.add(i);
    const r = e.get(i), c = r && ht(ht(sn(r), "Shapes"), "Shape"), f = (ye(a, "NameU") || ye(a, "Name")).slice(0, 200), u = Xn(ht(c, "Text")?.textContent || "").trim(), h = ur(c);
    for (const p of ["PinX", "PinY", "LocPinX", "LocPinY"]) h.delete(p);
    n.set(ye(a, "ID"), { name: f, label: u, data: h });
  }
  return n;
}
function Wx(e, t) {
  for (const n of e.shapes) {
    if (t.has(n.id) || n.type !== "process" || n.w < 150 || n.h < 120) continue;
    e.shapes.some(
      (s) => s.x > n.x && s.y > n.y && s.x + s.w < n.x + n.w && s.y + s.h < n.y + n.h
    ) && (n.type = "lane");
  }
}
function Kx(e) {
  const t = cx(e), n = Ux(t), o = Vf(t, "page"), s = /* @__PURE__ */ new Set(), a = [];
  for (const i of bt(sn(t.get("visio/pages/pages.xml")), "Page")) {
    a.length >= je.pages && ct();
    const r = a.length + 1, c = Bf(i, o, r);
    s.has(c) && qe(), s.add(c);
    const f = t.get(c);
    f || qe();
    const u = sn(f);
    u.localName !== "PageContents" && qe();
    const h = Xn(ye(i, "Name") || ye(i, "NameU")).slice(0, 100).toWellFormed(), p = qn("p" + r, h || d("Pagina {number}", { number: r })), v = ur(ht(i, "PageSheet"));
    p.width = Math.round(no * Ze(v.get("PageWidth"), 12.5)), p.height = Math.round(no * Ze(v.get("PageHeight"), 8.5));
    const m = { page: p, native: /* @__PURE__ */ new Set(), masters: n, mapping: /* @__PURE__ */ new Map(), keys: /* @__PURE__ */ new Set(), lines: /* @__PURE__ */ new Map() };
    Nf(u, m, { x: 0, y: 0 }), Hx(u, m), p.shapes.length + p.connectors.length > je.perPage && ct(), Wx(p, m.native), a.push(Pc(p, p.width, p.height)), is(a);
  }
  return a.length || qe(), { pages: a, converted: !0 };
}
async function Gx(e, t) {
  if (!e) return { pages: [qn()], converted: !1 };
  e.size > je.source && ct();
  const n = new Uint8Array(await e.arrayBuffer());
  if (/\.vsdx$/i.test(t) || n[0] === 80 && n[1] === 75) return Kx(n);
  if (n.length === 0 && qe(), /\.graphml$/i.test(t)) return Ix(zl(n));
  const o = _x(zl(n));
  return /\.drawio$/i.test(t) || (o.converted = !0), o;
}
const _a = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', Ff = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Fr = "http://schemas.microsoft.com/visio/2010/relationships", Dc = ' xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="' + Ff + '"', bs = ' LineStyle="0" FillStyle="0" TextStyle="0"', aa = (e) => Number(e.toFixed(7)), Be = (e) => aa(e / 96);
function mt(e, t, n = "", o = "") {
  return '<Cell N="' + e + '" V="' + gt(t) + '"' + (n ? ' F="' + gt(n) + '"' : "") + (o ? ' U="' + o + '"' : "") + "/>";
}
function Dt(e) {
  return Object.entries(e).map(([t, n]) => mt(t, n)).join("");
}
function Rc(e) {
  return '<Section N="User">' + Object.entries(e).filter(([, n]) => n != null && n !== "").map(([n, o]) => '<Row N="OneSpace' + n + '">' + mt("Value", o, "", "STR") + "</Row>").join("") + "</Section>";
}
function Nc(e, t, n, o) {
  return Dt({ PinX: Be(e), PinY: Be(t), Width: Be(n), Height: Be(o) }) + mt("LocPinX", Be(n / 2), "Width*0.5") + mt("LocPinY", Be(o / 2), "Height*0.5") + Dt({ Angle: 0, FlipX: 0, FlipY: 0 });
}
function qf(e) {
  const t = e.fill && e.fill !== "none", n = e.stroke !== "none";
  return Dt({
    LineWeight: Be(e.strokeWidth),
    LineColor: n ? e.stroke : "#000000",
    LinePattern: n ? e.dashed ? 2 : 1 : 0,
    LineCap: 0,
    FillForegnd: t ? e.fill : "#ffffff",
    FillBkgnd: "#ffffff",
    FillPattern: t ? 1 : 0,
    ShdwPattern: 0
  });
}
function Bc(e, t, n, o) {
  return Dt({
    TxtPinX: Be(e),
    TxtPinY: Be(t),
    TxtWidth: Be(n),
    TxtHeight: Be(o),
    TxtLocPinX: Be(n / 2),
    TxtLocPinY: Be(o / 2),
    TxtAngle: 0,
    LeftMargin: 0,
    TopMargin: 0,
    RightMargin: 0,
    BottomMargin: 0,
    VerticalAlign: 1
  });
}
function Vc(e, t = !1) {
  return '<Section N="Character">' + ((o, s, a) => '<Row IX="' + o + '">' + Dt({ Font: "Arial", Color: e.color, Style: Number(a) }) + mt("Size", Be(s), "", "PT") + "</Row>")(0, e.fontSize, e.bold) + '</Section><Section N="Paragraph"><Row IX="0">' + Dt({ HorzAlign: t ? 0 : 1, SpLine: -1.1, SpBefore: 0, SpAfter: 0 }) + "</Row></Section>";
}
function Fc(e) {
  return '<Text><cp IX="0"/><pp IX="0"/>' + gt(e.label) + "</Text>";
}
function Xx(e, t, n, o, s, a) {
  const [i, r] = e, c = t - i, f = n - r, u = Math.abs(c) < 1e-8 || Math.abs(f) < 1e-8, h = a ? Math.PI / 2 : -Math.PI / 2, p = 4 * Math.tan(h / 4) / 3, v = c * f > 0 == !!a, m = u ? (t + i) / 2 : v ? i : t, g = u ? (n + r) / 2 : v ? n : r, w = Math.atan2((r - g) / s, (i - m) / o);
  return Array.from({ length: u ? 2 : 1 }, (k, x) => {
    const _ = w + x * h, z = _ + h, S = m + o * Math.cos(_), E = g + s * Math.sin(_), O = m + o * Math.cos(z), R = g + s * Math.sin(z);
    return [
      "RelCubBezTo",
      O,
      R,
      S - p * o * Math.sin(_),
      E + p * s * Math.cos(_),
      O + p * o * Math.sin(z),
      R - p * s * Math.cos(z)
    ];
  });
}
function Zx(e) {
  const t = e.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|[a-z]/gi), n = [];
  let o = 0, s, a = 0, i = 0, r;
  const c = () => Number(t[o++]);
  for (; o < t.length; ) {
    /^[a-z]$/i.test(t[o]) && (s = t[o++]);
    const f = s === s.toLowerCase() ? a : 0, u = s === s.toLowerCase() ? i : 0, h = s.toUpperCase(), p = [a, i];
    if (h === "Z") [a, i] = r;
    else if (h === "H") a = c() + f;
    else if (h === "V") i = c() + u;
    else if (h === "A") {
      const m = c(), g = c();
      o += 2;
      const w = c();
      a = c() + f, i = c() + u, n.push(...Xx(p, a, i, m, g, w));
      continue;
    } else if (h === "C" || h === "Q") {
      const m = [c() + f, c() + u];
      h === "C" && m.push(c() + f, c() + u), a = c() + f, i = c() + u, n.push([h === "C" ? "RelCubBezTo" : "RelQuadBezTo", a, i, ...m]);
      continue;
    } else
      a = c() + f, i = c() + u;
    const v = h === "M";
    v && (r = [a, i], s = s === "m" ? "l" : "L"), (v || p[0] !== a || p[1] !== i) && n.push([v ? "RelMoveTo" : "RelLineTo", a, i]);
  }
  return n;
}
function Yx([e, ...t], n, o, s) {
  const a = ["X", "Y", "A", "B", "C", "D"], i = t.map((r, c) => [a[c], aa(c % 2 === 0 ? r / o : 1 - r / s)]);
  return '<Row T="' + e + '" IX="' + (n + 1) + '">' + Dt(Object.fromEntries(i)) + "</Row>";
}
function Jx(e) {
  const { w: t, h: n, type: o } = e;
  return rc(o, t, n).map((s, a) => {
    const i = Zx(s).map((c, f) => Yx(c, f, t, n)).join(""), r = Dt({
      NoFill: +(a > 0 || e.fill === "none"),
      NoLine: +(e.stroke === "none"),
      NoShow: 0,
      NoSnap: 0
    });
    return '<Section N="Geometry" IX="' + a + '">' + r + i + "</Section>";
  }).join("");
}
const qc = (e) => e.icon + (e.type === "system" ? ":tile" : ":plain");
function Qx(e, t) {
  const { w: n, h: o, type: s, fontSize: a } = e, i = s === "heading", r = s === "zone", c = i ? 0 : r ? 17 : Math.min(15, Math.round(n * 0.07)), f = t && (s === "symbol" || n < 126), u = t ? Math.max(1, Math.min(s === "symbol" ? 80 : r ? 30 : 46, n - 2 * c, o * (f ? 0.5 : 0.64))) : 0, h = f ? n / 2 : c + u / 2, p = r ? o - Math.min(32, o / 2) : f ? o / 2 + a / 2 + 3 : o / 2, v = { size: u, iconX: h, iconY: p };
  if (!["system", "symbol", "zone", "heading"].includes(s)) {
    const w = fd(e);
    return { x: w.x, y: o - w.y, w: w.w, h: w.h, left: !1 };
  }
  if (f)
    return { x: n / 2, y: o / 2 - u / 2 - 3, w: n - 4, h: Math.max(1, o - u - 4), left: !1, picture: v };
  const m = c + (t ? u + (r ? 9 : 13) : 0), g = Math.max(1, n - m - c);
  return { x: m + g / 2, y: p, w: g, h: r ? Math.min(o, 40) : o, left: !0, picture: v };
}
function e$({ size: e, iconX: t, iconY: n }, o, s) {
  return '<Shape ID="' + s + '" NameU="Icon.' + s + '" Type="Foreign"' + bs + ">" + Nc(t, n, e, e) + Dt({
    LinePattern: 0,
    FillPattern: 0,
    ImgWidth: Be(e),
    ImgHeight: Be(e),
    ImgOffsetX: 0,
    ImgOffsetY: 0
  }) + '<ForeignData ForeignType="Bitmap" CompressionType="PNG" CompressionLevel="1"><Rel r:id="rId' + o + '"/></ForeignData></Shape>';
}
function t$(e, t, n) {
  const o = Math.max(9, Math.round(e.fontSize * 0.78)), s = { label: e.detail, color: e.color, fontSize: o, bold: !1 }, a = Math.min(t.h / 2, o * 1.6);
  return '<Shape ID="' + n + '" NameU="Subtitle.' + n + '" Type="Shape"' + bs + ">" + Nc(t.x, t.y - e.fontSize * 0.68, t.w, a) + Dt({ LinePattern: 0, FillPattern: 0 }) + Bc(t.w / 2, a / 2, t.w, a) + Rc({ Role: "Subtitle" }) + Vc(s, t.left) + Fc(s) + "</Shape>";
}
function n$(e, t, n) {
  const o = n.images.get(qc(e)), { x: s, y: a, w: i, h: r, type: c, icon: f, detail: u } = e, h = o || u ? "Group" : "Shape", p = Qx(e, o), v = { ...e }, m = p.y + (u ? e.fontSize * 0.55 : 0), g = (o ? e$(p.picture, o, n.nextId++) : "") + (u ? t$(e, p, n.nextId++) : "");
  return '<Shape ID="' + t + '" NameU="OneSpace.' + t + '" Type="' + h + '"' + bs + ">" + Nc(s + i / 2, n.page.height - a - r / 2, i, r) + qf(e) + Bc(p.x, m, p.w, p.h) + Rc({ Type: c, Icon: f }) + (n.ports.get(e.id) || "") + Vc(v, p.left) + Jx(e) + Fc(v) + (g ? "<Shapes>" + g + "</Shapes>" : "") + "</Shape>";
}
function ku(e, t, n, o, s) {
  const a = e.indices.get(t), i = e.nodes.get(t), r = n.x - i.x, c = i.y + i.h - n.y, f = e.connections.get(t) || [], u = f.length;
  f.push(
    '<Row T="Connection" IX="' + u + '">' + mt("X", Be(r), "Width*" + aa(r / i.w)) + mt("Y", Be(c), "Height*" + aa(c / i.h)) + Dt({ DirX: 0, DirY: 0, Type: 0 }) + "</Row>"
  ), e.connections.set(t, f);
  const h = u + 1, p = "Sheet." + a + "!Connections.", v = s ? "Begin" : "End";
  e.links.push(
    '<Connect FromSheet="' + o + '" FromCell="' + v + 'X" FromPart="' + (s ? 9 : 12) + '" ToSheet="' + a + '" ToCell="Connections.X' + h + '" ToPart="' + (100 + u) + '"/>'
  );
  const m = "PAR(PNT(" + p + "X" + h + "," + p + "Y" + h + "))";
  return mt(v + "X", Be(n.x), m) + mt(v + "Y", Be(e.page.height - n.y), m) + mt(s ? "BegTrigger" : "EndTrigger", 2, "_XFTRIGGER(Sheet." + a + "!EventXFMod)");
}
function o$(e, t, n, o) {
  function s(i, r, c, f) {
    const u = c ? f + "*" + aa(r / c) : "";
    return mt(i, Be(r), u);
  }
  const a = e.map(
    ({ x: i, y: r }, c) => '<Row T="' + (c ? "LineTo" : "MoveTo") + '" IX="' + (c + 1) + '">' + s("X", i - t.x, n, "Width") + s("Y", t.y - r, o, "Height") + "</Row>"
  );
  return '<Section N="Geometry" IX="0">' + Dt({ NoFill: 1, NoLine: 0, NoShow: 0 }) + a.join("") + "</Section>";
}
function s$(e, t, n) {
  const o = t[0], s = Math.min(210, Math.max(28, e.label.length * 9 + 5)), a = t.some((c, f) => {
    const u = t[f - 1];
    return !u || Math.abs(c.x - u.x) > Math.abs(c.y - u.y) ? !1 : (n.x - u.x) * (n.x - c.x) <= 0 && (n.y - u.y) * (n.y - c.y) <= 0;
  }), i = n.x - o.x + (a ? s / 2 + 8 : 0), r = o.y - n.y + (a ? -5 : 7);
  return Bc(i, r, s, 50);
}
function a$(e, t, n) {
  const { points: o, label: s } = Ys(n.page).get(e.id), a = o[0], i = o.at(-1), r = i.x - a.x, c = a.y - i.y, f = n.page.height, u = mt("PinX", Be(a.x + r / 2), "(BeginX+EndX)*0.5") + mt("PinY", Be(f - a.y + c / 2), "(BeginY+EndY)*0.5") + mt("Width", Be(r), "GUARD(EndX-BeginX)") + mt("Height", Be(c), "GUARD(EndY-BeginY)") + mt("LocPinX", Be(r / 2), "Width*0.5") + mt("LocPinY", Be(c / 2), "Height*0.5") + mt("Angle", 0, "GUARD(0 deg)"), h = { label: e.label, fontSize: 15, bold: !1, color: "#445c78" };
  return '<Shape ID="' + t + '" Type="Shape" NameU="Connector.' + t + '"' + bs + ">" + u + ku(n, e.from, a, t, !0) + ku(n, e.to, i, t, !1) + qf(e) + Dt({
    BeginArrow: e.arrows === "both" ? 4 : 0,
    EndArrow: e.arrows === "none" ? 0 : 4,
    BeginArrowSize: 1,
    EndArrowSize: 1,
    ObjType: 2,
    ShapeRouteStyle: e.route === "straight" ? 2 : 1
  }) + s$(e, o, s) + Rc({ Route: e.route, BendX: e.bendX, BendY: e.bendY }) + Vc(h) + o$(o, a, r, c) + (e.label ? Fc(h) : "") + "</Shape>";
}
function Ia(e) {
  const t = e.map(
    ([n, o, s]) => '<Relationship Id="rId' + n + '" Type="' + o + '" Target="' + s + '"/>'
  );
  return _a + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + t.join("") + "</Relationships>";
}
function i$(e) {
  const t = e.map(
    (n, o) => '<Override PartName="/visio/pages/page' + (o + 1) + '.xml" ContentType="application/vnd.ms-visio.page+xml"/>'
  );
  return _a + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/visio/document.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/><Override PartName="/visio/pages/pages.xml" ContentType="application/vnd.ms-visio.pages+xml"/>' + t.join("") + "</Types>";
}
function r$() {
  return _a + "<VisioDocument" + Dc + '><DocumentSettings TopPage="0" DefaultTextStyle="0" DefaultLineStyle="0" DefaultFillStyle="0" DefaultGuideStyle="0"/><FaceNames><FaceName NameU="Arial"/></FaceNames><StyleSheets><StyleSheet ID="0" NameU="Normal" Name="Normal">' + Dt({
    LineColor: "#617997",
    LineWeight: Be(2),
    LinePattern: 1,
    FillForegnd: "#ffffff",
    FillPattern: 1,
    ShdwPattern: 0
  }) + "</StyleSheet></StyleSheets><DocumentSheet" + bs + "/></VisioDocument>";
}
function l$(e, t) {
  return '<Page ID="' + t + '" Name="' + gt(e.name) + '" NameU="Page-' + (t + 1) + '" ViewScale="-1" ViewCenterX="' + Be(e.width / 2) + '" ViewCenterY="' + Be(e.height / 2) + '"><PageSheet' + bs + ">" + Dt({
    PageWidth: Be(e.width),
    PageHeight: Be(e.height),
    PageScale: 1,
    DrawingScale: 1,
    DrawingSizeType: 0,
    DrawingScaleType: 0,
    DrawingResizeType: 0,
    PageShapeSplit: 1
  }) + '</PageSheet><Rel r:id="rId' + (t + 1) + '"/></Page>';
}
function c$(e, t) {
  const n = {
    page: e,
    images: t,
    connections: /* @__PURE__ */ new Map(),
    links: [],
    nodes: new Map(e.shapes.map((r) => [r.id, r])),
    indices: new Map(e.shapes.map((r, c) => [r.id, c + 1])),
    nextId: e.shapes.length + e.connectors.length + 1
  }, o = e.connectors.map((r, c) => a$(r, e.shapes.length + c + 1, n));
  n.ports = new Map(
    [...n.connections].map(([r, c]) => [r, '<Section N="Connection">' + c.join("") + "</Section>"])
  );
  const s = (r) => n$(r, n.indices.get(r.id), n), a = e.shapes.filter(ln).map(s), i = e.shapes.filter((r) => !ln(r)).map(s);
  return _a + "<PageContents" + Dc + "><Shapes>" + a.join("") + i.join("") + o.join("") + "</Shapes>" + (n.links.length ? "<Connects>" + n.links.join("") + "</Connects>" : "") + "</PageContents>";
}
class Hf extends Error {
}
function xu() {
  throw new Hf(d("Deze Visio-tekening is te groot. Exporteer als draw.io of splits het diagram."));
}
function u$(e, t = /* @__PURE__ */ new Map()) {
  is(e);
  const n = {};
  let o = je.expanded;
  function s(r, c) {
    const f = typeof c == "string" ? _l(c) : c;
    o -= f.length, (f.length > je.source || o < 0 || typeof c == "string" && (c.match(/</g)?.length || 0) > 16e4) && xu(), n[r] = f;
  }
  s("[Content_Types].xml", i$(e)), s("_rels/.rels", Ia([[1, Fr + "/document", "visio/document.xml"]])), s("visio/document.xml", r$()), s("visio/_rels/document.xml.rels", Ia([[1, Fr + "/pages", "pages/pages.xml"]])), s("visio/pages/pages.xml", _a + "<Pages" + Dc + ">" + e.map(l$).join("") + "</Pages>"), s(
    "visio/pages/_rels/pages.xml.rels",
    Ia(e.map((r, c) => [c + 1, Fr + "/page", "page" + (c + 1) + ".xml"]))
  );
  const a = /* @__PURE__ */ new Map();
  for (const [r, c] of t) {
    const f = a.size + 1;
    s("visio/media/icon" + f + ".png", c), a.set(r, f);
  }
  e.forEach((r, c) => {
    const f = "page" + (c + 1) + ".xml";
    s("visio/pages/" + f, c$(r, a));
    const u = new Set(r.shapes.map((h) => a.get(qc(h))).filter(Boolean));
    u.size && s(
      "visio/pages/_rels/" + f + ".rels",
      Ia([...u].map((h) => [h, Ff + "/image", "../media/icon" + h + ".png"]))
    );
  });
  const i = ex(n, { level: 4 });
  return i.length > je.source && xu(), i;
}
function Uf(e) {
  return new Blob([Tc(e)], { type: "application/xml;charset=utf-8" });
}
function Wf(e, t = !0, n = 1) {
  const o = document.createElement("div"), { width: s, height: a } = e, i = Xt(
    "svg",
    {
      width: Math.round(s * n),
      height: Math.round(a * n),
      viewBox: `0 0 ${s} ${a}`,
      role: "img",
      content: t ? Tc([e]) : null
    },
    [
      Xt("title", e.name),
      nd(e) ? Xt("metadata", oc) : null,
      Xt("rect", { width: s, height: a, fill: "#fff" }),
      Xt(Wi, { page: e })
    ]
  );
  oi(i, o);
  const r = new XMLSerializer().serializeToString(o.firstElementChild);
  return oi(null, o), new Blob([r], { type: "image/svg+xml" });
}
function d$(e) {
  const t = new TextEncoder().encode("tEXtCopyright\0" + oc), n = new Uint8Array(t.length + 8), o = new DataView(n.buffer);
  o.setUint32(0, t.length - 4), n.set(t, 4);
  let s = -1;
  for (const a of t) {
    s ^= a;
    for (let i = 0; i < 8; i++) s = s >>> 1 ^ (s & 1 ? 3988292384 : 0);
  }
  return o.setUint32(t.length + 4, ~s), new Blob([e.slice(0, 33), n, e.slice(33)], { type: "image/png" });
}
async function Kf(e, t, n, o) {
  const s = URL.createObjectURL(e);
  try {
    const a = new Image();
    await new Promise((c, f) => {
      a.onload = c, a.onerror = f, a.src = s;
    });
    const i = document.createElement("canvas");
    i.width = Math.round(t), i.height = Math.round(n), i.getContext("2d").drawImage(a, 0, 0, i.width, i.height);
    const r = await new Promise((c) => i.toBlob(c, "image/png"));
    if (!r) throw Error(d("De afbeelding kan niet worden geëxporteerd."));
    return o ? d$(r) : r;
  } finally {
    URL.revokeObjectURL(s);
  }
}
function f$(e) {
  const t = Math.min(2, 4096 / e.width, 4096 / e.height);
  return Kf(Wf(e, !1, t), e.width * t, e.height * t, nd(e));
}
async function h$(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const o of n.shapes) {
      if (!o.icon) continue;
      const s = qc(o);
      if (t.has(s)) continue;
      const a = new Blob([sd(o.icon, o.type !== "system", 144)], { type: "image/svg+xml" }), i = await Kf(a, 144, 144, vt.get(o.icon).brand);
      t.set(s, new Uint8Array(await i.arrayBuffer()));
    }
  return new Blob([u$(e, t)], { type: "application/vnd.ms-visio.drawing" });
}
async function p$(e, t, n) {
  const o = e.page, s = t.replace(/\.(?:drawio(?:\.svg)?|xml|vsdx|graphml)$/i, "").replace(/[/\\]/g, "-") || "Diagram", a = n === "svg" ? "drawio.svg" : n, r = await {
    drawio: () => Uf(e.pages),
    vsdx: () => h$(e.pages),
    graphml: () => new Blob([Ex(o)], { type: "application/graphml+xml;charset=utf-8" }),
    svg: () => Wf(o),
    png: () => f$(o)
  }[n](), c = document.createElement("a");
  c.download = s + "." + a, c.href = URL.createObjectURL(r), c.click(), setTimeout(() => URL.revokeObjectURL(c.href), 3e4);
}
const lt = () => {
  throw Error(d("Ongeldige diagramopdracht of selectie."));
}, In = (e, t) => (n) => Number.isInteger(n) && n >= e && n <= t, bi = (e) => (t) => typeof t == "string" && t.length <= e && hs(t) === t, Sl = (e) => typeof e == "string" && Mn.test(e), Gf = (e) => typeof e == "boolean", $u = (e) => Array.isArray(e) && e.length <= je.perPage && e.every(yn) && new Set(e).size === e.length, Xf = {
  label: bi(je.label),
  stroke: Sl,
  strokeWidth: In(1, 8),
  dashed: Gf
}, Mu = {
  ...Xf,
  type: (e) => Kt.has(e),
  icon: (e) => e === "" || vt.has(e),
  detail: (e) => bi(120)(e) && !e.includes(`
`),
  x: In(0, je.side),
  y: In(0, je.side),
  w: In(Dn, je.side),
  h: In(Dn, je.side),
  fill: (e) => e === "none" || Sl(e),
  color: Sl,
  fontSize: In(8, 48),
  bold: Gf
}, _u = {
  ...Xf,
  bendX: (e) => e === null || In(0, je.side)(e),
  bendY: (e) => e === null || In(0, je.side)(e),
  from: yn,
  to: yn,
  route: (e) => ["orthogonal", "straight"].includes(e),
  arrows: (e) => ["none", "end", "both"].includes(e)
}, qr = {
  read: { offset: In(0, je.perPage) },
  openPage: { id: yn },
  select: { ids: $u },
  addShape: Mu,
  addConnector: _u,
  updateShape: { id: yn, ...Mu },
  updateConnector: { id: yn, ..._u },
  deleteSelection: { ids: $u },
  undo: {},
  redo: {},
  addPage: { name: bi(100) },
  template: { name: bi(30) }
};
function v$(e, t) {
  (!Object.hasOwn(qr, e) || !t || typeof t != "object" || Array.isArray(t)) && lt(), [Object.prototype, null].includes(Object.getPrototypeOf(t)) || lt();
  for (const [n, o] of Object.entries(t))
    (!Object.hasOwn(qr[e], n) || !qr[e][n](o)) && lt();
}
function m$(e, t) {
  (e.x + e.w > t.width || e.y + e.h > t.height) && lt();
}
function Zf({ type: e, icon: t, detail: n }) {
  (t && !co(e) || n && !fs(e)) && lt(), e === "symbol" && t === "" && lt();
}
function g$(e, t) {
  t.type || lt(), Zf(t);
  const n = { ...t };
  t.icon && t.label == null && (n.label = vt.get(t.icon).name);
  const o = Kt.get(t.type);
  return (t.w > e.page.width || t.h > e.page.height) && lt(), t.x != null && t.x + (t.w || o.w || 150) > e.page.width && lt(), t.y != null && t.y + (t.h || o.h || 70) > e.page.height && lt(), e.addShape(n.type, n);
}
function Yf(e, t) {
  (e.bendX == null != (e.bendY == null) || e.bendX > t.width || e.bendY > t.height) && lt();
}
function Cu(e, { id: t, ...n }, o) {
  const s = e.page, a = (o ? s.shapes : s.connectors).find((r) => r.id === t);
  (!a || !Object.keys(n).length) && lt(), o && n.type && n.type !== a.type && (co(n.type) || (n.icon ??= ""), fs(n.type) || (n.detail ??= ""), n.type === "symbol" && !a.icon && (n.icon ??= "server"));
  const i = { ...a, ...n };
  if (o)
    m$(i, s), Zf(i);
  else {
    Yf(i, s);
    const r = new Set(s.shapes.map((c) => c.id));
    (i.from === i.to || !r.has(i.from) || !r.has(i.to)) && lt();
  }
  return e.update(n, [t]);
}
function y$(e, t, n) {
  switch (t) {
    case "addPage":
      return n.name?.trim() || lt(), e.addPage(n.name.trim());
    case "template":
      return e.template(n.name);
    case "addShape":
      return g$(e, n);
    case "addConnector":
      return Yf(n, e.page), e.connect(n.from, n.to, n);
    case "updateShape":
      return Cu(e, n, !0);
    case "updateConnector":
      return Cu(e, n, !1);
    case "deleteSelection": {
      const o = new Set(e.selection);
      return (!n.ids?.length || n.ids.length !== o.size || n.ids.some((s) => !o.has(s))) && lt(), e.remove();
    }
    case "undo":
    case "redo":
      return e.history(t === "redo");
    default:
      lt();
  }
}
function Hc(e, t = 0, n = null) {
  if (!e.ready) return { ready: !1 };
  const { id: o, name: s, width: a, height: i, shapes: r, connectors: c } = e.page, f = n ? e.selection.filter((v) => n.ids.has(v)) : e.selection, u = new Set(f), p = on(e.page).filter((v) => !n || n.ids.has(v.id)).sort((v, m) => Number(u.has(m.id)) - Number(u.has(v.id))).slice(t, t + 40);
  return {
    ready: !0,
    readOnly: !e.editable,
    page: { id: o, name: s, width: a, height: i },
    pages: e.pages.filter((v) => !n || n.pages.has(v.id)).map(({ id: v, name: m }) => ({ id: v, name: m })),
    shapeCount: r.length,
    connectorCount: c.length,
    selection: f.slice(0, 40),
    selectionCount: f.length,
    items: p.map((v) => ({
      ...v,
      label: v.label.slice(0, 160).toWellFormed(),
      labelTruncated: v.label.length > 160
    })),
    offset: t,
    truncated: t + p.length < r.length + c.length,
    canUndo: e.canUndo,
    canRedo: e.canRedo
  };
}
async function b$(e, t, n = {}) {
  try {
    (!e.ready || typeof t != "string" || !t.startsWith("diagram.")) && lt();
    const o = t.slice(8);
    if (v$(o, n), o === "read") return { ok: !0, ...Hc(e, n.offset) };
    if (o === "openPage")
      e.openPage(n.id) || lt();
    else if (o === "select") {
      const s = new Set(on(e.page).map((a) => a.id));
      (!n.ids || !n.ids.every((a) => s.has(a))) && lt(), e.select([...n.ids]);
    } else {
      if (!e.editable) throw Error(d("Dit diagram is alleen-lezen."));
      y$(e, o, n) || lt();
    }
    return {
      ok: !0,
      pageId: e.page.id,
      id: e.single?.id,
      selection: e.selection.slice(0, 40),
      selectionCount: e.selection.length
    };
  } catch (o) {
    return { ok: !1, error: o.message };
  }
}
function Jf(e) {
  const t = e.getBoundingClientRect(), n = Math.max(0, t.left), o = Math.max(0, t.top), s = Math.min(window.innerWidth, t.right), a = Math.min(window.innerHeight, t.bottom);
  return (i) => {
    const r = i.getBoundingClientRect();
    return Math.max(r.left, n) < Math.min(r.right, s) && Math.max(r.top, o) < Math.min(r.bottom, a);
  };
}
function w$(e, t) {
  const n = /* @__PURE__ */ new Set(), o = t.querySelector(".od-viewport");
  if (!o || t.querySelector(".od-curtain")) return n;
  const s = Jf(o);
  for (const a of o.querySelectorAll(".od-sheet [data-item]")) {
    if (!s(a)) continue;
    const i = a.querySelector("text");
    i?.textContent && !s(i) || n.add(a.dataset.item);
  }
  for (const a of e.page.connectors)
    (!n.has(a.from) || !n.has(a.to)) && n.delete(a.id);
  return n;
}
function Qf(e, t) {
  return !!(t?.busy || e?.querySelector('.od-inspector :is(input:not([type="search"]),select,textarea):focus:not([readonly]):enabled'));
}
function k$(e, t, n) {
  if (!e.ready || !t?.isConnected || !t.getClientRects().length) return { ready: !1 };
  const o = t.querySelector(".od-tabs");
  if (!o) return { ready: !1 };
  const s = Jf(o), a = new Set([...o.querySelectorAll("[data-page]")].filter(s).map((c) => c.dataset.page)), i = Qf(t, n), r = i ? /* @__PURE__ */ new Set() : w$(e, t);
  return { ...Hc(e, 0, { ids: r, pages: a }), pending: i };
}
function x$(e, t) {
  const n = /* @__PURE__ */ Pe([qn()]), o = /* @__PURE__ */ H(0), s = /* @__PURE__ */ Pe([]), a = F(() => n.value[o.value]), i = F(() => {
    const J = new Set(s.value);
    return on(a.value).filter((le) => J.has(le.id));
  }), r = F(() => i.value.length === 1 ? i.value[0] : null), c = /* @__PURE__ */ H(!1), f = F(() => c.value && e.active && !e.readOnly), u = /* @__PURE__ */ Pe([]), h = /* @__PURE__ */ Pe([]), p = F(() => f.value && !!u.value.length), v = F(() => f.value && !!h.value.length), m = /* @__PURE__ */ H(""), g = /* @__PURE__ */ H("select"), w = /* @__PURE__ */ H(!0);
  let k = n.value, x = "", _ = null, z = 0;
  function S(J) {
    is(J.pages), k = n.value = J.pages, J.converted && t("converted"), c.value = !0, t("ready");
  }
  function E() {
    k = n.value, x = "";
  }
  function O(J) {
    s.value = J, x = "";
  }
  function R() {
    return { pages: n.value, index: o.value, selection: s.value };
  }
  function P(J) {
    n.value = J.pages, o.value = J.index, O(J.selection), m.value = "", g.value = "select", t("dirty", n.value !== k);
  }
  function N(J, le = s.value, q = "", de = o.value) {
    if (!f.value) return !1;
    try {
      is(J);
    } catch (pe) {
      return m.value = pe.message, !1;
    }
    return (!q || x !== q) && (u.value = [...u.value.slice(-59), R()]), h.value = [], P({ pages: J, index: de, selection: le }), x = q, !0;
  }
  function V(J, le, q) {
    return a.value === J ? !1 : N(n.value.with(o.value, J), le, q);
  }
  function L(J = !1) {
    const [le, q] = J ? [h, u] : [u, h];
    return !f.value || !le.value.length ? !1 : (q.value = [...q.value, R()], P(le.value.at(-1)), le.value = le.value.slice(0, -1), !0);
  }
  function W(J) {
    const le = n.value.findIndex((q) => q.id === J);
    return le < 0 ? !1 : (o.value = le, g.value = "select", O([]), !0);
  }
  function B(J) {
    const le = n.value.length + 1, q = qn(xo(n.value, "p"), J || d("Pagina {number}", { number: le }));
    return N([...n.value, q], [], "", le - 1);
  }
  function K() {
    const J = d("Kopie van {name}", { name: a.value.name }).slice(0, 100).toWellFormed(), le = { ...a.value, id: xo(n.value, "p"), name: J };
    return N(n.value.toSpliced(o.value + 1, 0, le), [], "", o.value + 1);
  }
  function T() {
    const J = Do(i.value.filter((j) => j.type));
    if (!J) return !1;
    const le = Math.max(0, J.x - 20), q = Math.max(0, J.y - 62), de = Math.min(a.value.width, J.x + J.w + 20) - le, pe = Math.min(a.value.height, J.y + J.h + 20) - q, C = ps(xo(on(a.value), "s"), "zone", { x: le, y: q, w: de, h: pe });
    return V({ ...a.value, shapes: [C, ...a.value.shapes] }, [C.id]);
  }
  function I() {
    if (n.value.length === 1) return !1;
    const J = n.value.filter((le, q) => q !== o.value);
    return N(J, [], "", Math.min(o.value, J.length - 1));
  }
  function G(J, le, q) {
    const de = o3(a.value, J, le, q);
    return V({ ...a.value, shapes: [...a.value.shapes, de] }, [de.id]);
  }
  function oe(J, le, q) {
    const de = (C) => a.value.shapes.some((j) => j.id === C);
    if (!de(J) || !de(le) || J === le) return !1;
    const pe = fa(xo(on(a.value), "c"), J, le, q);
    return V({ ...a.value, connectors: [...a.value.connectors, pe] }, [pe.id]);
  }
  function ie(J, le = s.value, q = "") {
    return V(al(a.value, le, J), le, q);
  }
  function ne(J, le) {
    const q = hs(le).slice(0, 1024).toWellFormed();
    return q !== J.label && ie({ label: q }, [J.id], "label-" + J.id);
  }
  function ve() {
    _ = R1(a.value, s.value), z = 0;
  }
  function we(J = !1) {
    const le = J ? R1(a.value, s.value) : _;
    if (!le?.shapes.length) return !1;
    const q = a3(a.value, le, J ? 30 : 30 * ++z);
    return V(q.page, q.selection);
  }
  function re() {
    return !!s.value.length && V(s3(a.value, s.value), []);
  }
  function fe(J) {
    if (!i.value.some((q) => q.type)) return !1;
    const le = ld(a.value, cd(a.value, s.value), J, !1);
    return V(le.page, s.value, "nudge");
  }
  return Ul({
    pages: n,
    index: o,
    page: a,
    selection: s,
    selected: i,
    single: r,
    ready: c,
    editable: f,
    notice: m,
    tool: g,
    grid: w,
    canUndo: p,
    canRedo: v,
    initialize: S,
    saved: E,
    select: O,
    replace: V,
    history: L,
    openPage: W,
    addPage: B,
    removePage: I,
    duplicatePage: K,
    frame: T,
    addShape: G,
    connect: oe,
    update: ie,
    label: ne,
    copy: ve,
    paste: we,
    remove: re,
    nudge: fe,
    arrange: (J) => V(m3(a.value, s.value, J)),
    template: (J) => V(ac(a.value, J), [])
  });
}
function $$(e, t) {
  const n = t.shiftKey ? 10 : 1, o = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
  if (!Object.hasOwn(o, t.key) || !e.selected.some((i) => i.type)) return !1;
  const [s, a] = o[t.key];
  return e.nudge({ x: s, y: a }), !0;
}
function M$(e, t, n) {
  const o = {
    a: () => e.select(on(e.page).map((s) => s.id)),
    d: () => e.paste(!0),
    c: () => e.copy(),
    x: () => {
      e.copy(), e.remove();
    },
    v: () => e.paste(),
    y: () => e.history(!0),
    z: () => e.history(t.shiftKey)
  };
  Object.hasOwn(o, n) && (!e.editable && n !== "a" || (o[n](), t.preventDefault()));
}
function _$(e, t, n) {
  if (n.defaultPrevented || n.isComposing || n.target.closest("input,textarea,select,[contenteditable]"))
    return;
  const o = n.key.toLowerCase();
  if (o === "escape") {
    t.cancel(), e.tool = "select", e.select([]);
    return;
  }
  if (!n.altKey) {
    if (n.ctrlKey || n.metaKey) {
      M$(e, n, o);
      return;
    }
    if (!n.target.closest("button")) {
      if (o === "[" || o === "]") Sb(e, o === "[" ? -1 : 1);
      else if (o === "0") t.fit();
      else if (o === "+" || o === "=") t.zoomBy(1.2);
      else if (o === "-") t.zoomBy(1 / 1.2);
      else if (e.editable) {
        if (o === "enter" || o === "f2") t.edit();
        else if (o === "delete" || o === "backspace") e.remove();
        else if (o === "c") e.tool = "connect";
        else if (o === "v") e.tool = "select";
        else if (!$$(e, n)) return;
      } else return;
      n.preventDefault();
    }
  }
}
const C$ = ["aria-label"], z$ = { class: "od-body" }, S$ = ["aria-label"], E$ = { class: "od-stage" }, O$ = {
  key: 1,
  class: "od-notice",
  role: "alert"
}, j$ = { class: "od-foot" }, A$ = ["aria-label"], L$ = ["data-page", "aria-current", "title", "onClick"], T$ = {
  class: "od-summary",
  role: "status"
}, P$ = { class: "od-zoom" }, I$ = {
  key: 1,
  role: "status",
  class: "od-loading"
}, D$ = /* @__PURE__ */ Object.assign({ name: "DiagramEditor" }, {
  __name: "Diagrams",
  props: {
    active: Boolean,
    source: { type: Blob, default: null },
    filename: { type: String, default: "Diagram.drawio" },
    readOnly: Boolean
  },
  emits: ["ready", "error", "dirty", "converted"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, a = x$(o, s), i = /* @__PURE__ */ H(null), r = /* @__PURE__ */ H(null), c = /* @__PURE__ */ H(!0), f = /* @__PURE__ */ H(!0), u = /* @__PURE__ */ H(!1), h = /* @__PURE__ */ H(""), p = /* @__PURE__ */ H(""), v = F(
      () => a.editable && !a.page.shapes.length && h.value !== a.page.id
    ), m = F(() => a.tool === "connect" ? a.single?.type ? d("Kies een doelvorm") : d("Kies een beginvorm") : a.selection.length ? d("{number} geselecteerd", { number: a.selection.length }) : d("{shapes} vormen · {links} verbindingen", {
      shapes: a.page.shapes.length,
      links: a.page.connectors.length
    }));
    let g, w = !1, k = "";
    function x(V) {
      if (V < 1) return;
      const L = V < 760 ? "narrow" : V < 1110 ? "medium" : "wide";
      L !== k && (k = L, u.value = k === "narrow", c.value = !u.value, f.value = k === "wide");
    }
    function _() {
      c.value = !c.value, c.value && k !== "wide" && (f.value = !1);
    }
    function z() {
      f.value = !f.value, f.value && k !== "wide" && (c.value = !1);
    }
    function S() {
      c.value = f.value = !1;
    }
    function E() {
      u.value && S(), r.value?.focus();
    }
    function O(V, L) {
      const W = vt.has(L) ? { icon: L, label: vt.get(L).name } : {};
      a.addShape(V, W, r.value?.center()), E();
    }
    function R(V) {
      V ? a.template(V) : h.value = a.page.id, E();
    }
    async function P(V) {
      try {
        await p$(a, o.filename, V);
      } catch (L) {
        a.notice = L instanceof Hf ? L.message : d("Het diagram kan niet worden geëxporteerd.");
      }
    }
    function N(V) {
      !o.active || !r.value || (u.value && V.key === "Escape" && S(), _$(a, r.value, V));
    }
    return $e(
      () => o.active,
      (V) => {
        V || r.value?.cancel();
      }
    ), $e(
      () => a.page.id,
      async () => {
        await yt(), i.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    ), at(async () => {
      g = new ResizeObserver(([V]) => x(V.contentRect.width)), g.observe(i.value), x(i.value.clientWidth);
      try {
        const V = await Gx(o.source, o.filename);
        w || a.initialize(V);
      } catch (V) {
        if (w) return;
        p.value = V instanceof Qo ? V.message : d("Kan dit diagram niet openen. Controleer het bestandsformaat, de grootte en de inhoud."), s("error", p.value);
      }
    }), ot(() => {
      w = !0, g?.disconnect();
    }), t({
      async serialize() {
        if (!a.ready) throw Error(d("Het diagram is nog niet klaar."));
        return Uf(a.pages);
      },
      saved: a.saved,
      context: () => o.active ? Hc(a) : { ready: !1 },
      visibleContext: () => o.active ? k$(a, i.value, r.value) : { ready: !1 },
      async execute(V, L) {
        return o.active ? Qf(i.value, r.value) ? { ok: !1, error: d("Rond de huidige bewerking eerst af.") } : b$(a, V, L) : { ok: !1, error: d("Dit diagram is niet actief.") };
      }
    }), (V, L) => (y(), $("section", {
      ref_key: "root",
      ref: i,
      class: "os-diagrams",
      "aria-label": l(d)("Diagrameditor"),
      onKeydown: N
    }, [
      l(a).ready ? (y(), $(Z, { key: 0 }, [
        D(Mb, {
          editor: l(a),
          shelf: c.value,
          panel: f.value,
          onShelf: _,
          onPanel: z,
          onFocus: E,
          onDownload: P,
          onFit: L[0] || (L[0] = (W) => r.value?.fit())
        }, null, 8, ["editor", "shelf", "panel"]),
        b("div", z$, [
          u.value && (c.value && l(a).editable || f.value) ? (y(), $("button", {
            key: 0,
            class: "od-curtain",
            "aria-label": l(d)("Zijpanelen sluiten"),
            onClick: S
          }, null, 8, S$)) : A("", !0),
          c.value && l(a).editable ? (y(), se(Xb, {
            key: 1,
            editor: l(a),
            onInsert: O,
            onClose: L[1] || (L[1] = (W) => c.value = !1)
          }, null, 8, ["editor"])) : A("", !0),
          b("div", E$, [
            D(zk, {
              ref_key: "canvas",
              ref: r,
              editor: l(a)
            }, null, 8, ["editor"]),
            v.value ? (y(), se(Tk, {
              key: 0,
              onChoose: R,
              onDismiss: L[2] || (L[2] = (W) => R())
            })) : A("", !0),
            l(a).notice ? (y(), $("div", O$, [
              ce(M(l(a).notice), 1),
              D(Xe, {
                icon: l(_t),
                name: l(d)("Sluiten"),
                onClick: L[3] || (L[3] = (W) => l(a).notice = "")
              }, null, 8, ["icon", "name"])
            ])) : A("", !0)
          ]),
          f.value ? (y(), se(ak, {
            key: 2,
            editor: l(a),
            onClose: L[4] || (L[4] = (W) => f.value = !1)
          }, null, 8, ["editor"])) : A("", !0)
        ]),
        b("div", j$, [
          b("div", {
            class: "od-tabs",
            role: "group",
            "aria-label": l(d)("Pagina’s")
          }, [
            (y(!0), $(Z, null, ge(l(a).pages, (W) => (y(), $("button", {
              key: W.id,
              "data-page": W.id,
              "aria-current": W.id === l(a).page.id ? "page" : null,
              title: W.name,
              onClick: (B) => l(a).openPage(W.id)
            }, [
              b("span", null, M(W.name), 1)
            ], 8, L$))), 128))
          ], 8, A$),
          l(a).editable ? (y(), se(Xe, {
            key: 0,
            icon: l(Hn),
            name: l(d)("Pagina toevoegen"),
            onClick: L[5] || (L[5] = (W) => l(a).addPage())
          }, null, 8, ["icon", "name"])) : A("", !0),
          b("div", T$, M(m.value), 1),
          b("div", P$, [
            l(a).selected.some((W) => W.type) ? (y(), se(Xe, {
              key: 0,
              icon: l(Mc),
              name: l(d)("Inzoomen op selectie"),
              onClick: L[6] || (L[6] = (W) => r.value.zoomSelection())
            }, null, 8, ["icon", "name"])) : A("", !0),
            D(Xe, {
              icon: l(ta),
              name: l(d)("Uitzoomen"),
              disabled: r.value?.zoom <= 0.02,
              onClick: L[7] || (L[7] = (W) => r.value.zoomBy(1 / 1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            b("output", null, M(Math.round((r.value?.zoom || 1) * 100)) + "%", 1),
            D(Xe, {
              icon: l(Hn),
              name: l(d)("Inzoomen"),
              disabled: r.value?.zoom >= 4,
              onClick: L[8] || (L[8] = (W) => r.value.zoomBy(1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            D(Xe, {
              icon: l(Id),
              name: l(d)("Pagina passend maken"),
              "aria-pressed": r.value?.fitted,
              onClick: L[9] || (L[9] = (W) => r.value.fit())
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ])
      ], 64)) : (y(), $("p", I$, M(p.value || l(d)("Diagram laden…")), 1))
    ], 40, C$));
  }
}), Le = (e, t, n) => Math.min(n, Math.max(t, e));
function Uc({ width: e, height: t }) {
  return { x: 0, y: 0, width: e, height: t };
}
function po([e, t, n, o, s, a], [i, r, c, f, u, h]) {
  return [e * i + n * r, t * i + o * r, e * c + n * f, t * c + o * f, e * u + n * h + s, t * u + o * h + a];
}
function No(e, t) {
  const [n, o, s, a, i, r] = po(e, t.matrix), c = i + n * t.width + s * t.height, f = r + o * t.width + a * t.height, u = Math.floor(Math.min(i, c)), h = Math.floor(Math.min(r, f));
  return [u, h, Math.ceil(Math.max(i, c)) - u, Math.ceil(Math.max(r, f)) - h];
}
function wi(e, t, n, o) {
  const s = e.layers.map((a) => ({ ...a, matrix: po(t, a.matrix) }));
  return { ...e, matrix: po(t, e.matrix), layers: s, width: n, height: o };
}
function R$(e, t) {
  const { width: n, height: o } = e;
  return t === 180 ? wi(e, [-1, 0, 0, -1, n, o], n, o) : wi(e, t === 90 ? [0, 1, -1, 0, o, 0] : [0, -1, 1, 0, 0, n], o, n);
}
function N$(e, t) {
  const { width: n, height: o } = e;
  return wi(e, t === "horizontal" ? [-1, 0, 0, 1, n, 0] : [1, 0, 0, -1, 0, o], n, o);
}
function ws(e, t, n) {
  return n ? e > t * n ? { width: Math.max(1, Math.round(t * n)), height: t } : { width: e, height: Math.max(1, Math.round(e / n)) } : { width: e, height: t };
}
function e0(e, t) {
  const { width: n, height: o } = ws(e.width, e.height, t);
  return { x: Math.floor((e.width - n) / 2), y: Math.floor((e.height - o) / 2), width: n, height: o };
}
function ki(e, t, n, o) {
  return {
    ...e,
    x: Le(Math.round(e.x + n), 0, t.width - e.width),
    y: Le(Math.round(e.y + o), 0, t.height - e.height)
  };
}
function B$(e, t, n, o, s) {
  if (n === "x" || n === "y")
    return ki(e, t, n === "x" ? o - e.x : 0, n === "y" ? o - e.y : 0);
  const a = t.width - e.x, i = t.height - e.y;
  let r = n === "width" ? Le(o, 1, a) : e.width, c = n === "height" ? Le(o, 1, i) : e.height;
  return s && (n === "width" ? c = i : r = a), { ...e, ...ws(r, c, s) };
}
function V$(e, t, n, o) {
  const s = Le(Math.round(t.x), 0, n.width) - e.x, a = Le(Math.round(t.y), 0, n.height) - e.y, { width: i, height: r } = ws(Math.max(1, Math.abs(s)), Math.max(1, Math.abs(a)), o);
  return ki({ x: e.x, y: e.y, width: i, height: r }, n, s < 0 ? -i : 0, a < 0 ? -r : 0);
}
const Wc = /* @__PURE__ */ new WeakMap(), t0 = /* @__PURE__ */ new WeakMap();
let F$ = 0;
function q$(e, t, n, o, s) {
  const a = Object.freeze({ id: ++F$, pixels: e.width * e.height * (s ? 2 : 1) });
  return s && t0.set(a, s), Wc.set(a, e), {
    kind: "patch",
    tile: a,
    effect: n,
    sealed: o,
    matrix: [1, 0, 0, 1, t.x, t.y],
    width: t.width,
    height: t.height
  };
}
function H$(e, t) {
  if (!Wc.has(e.tile)) throw new Error(d("Ongeldige selectie."));
  const n = /* @__PURE__ */ new Set([e.tile]);
  for (const s of t) for (const a of s.layers) a.kind === "patch" && n.add(a.tile);
  let o = 0;
  for (const s of n) o += s.pixels;
  if (o > 16e6) throw new Error(d("Bewaar een kopie en open deze opnieuw om meer gebieden te retoucheren."));
  return e;
}
function U$(e, t, n) {
  const [o, s, a, i] = No(t, n), [r, c, f, u] = e;
  return [
    Math.sign(r) * a / n.width,
    Math.sign(c) * i / n.width,
    Math.sign(f) * a / n.height,
    Math.sign(u) * i / n.height,
    r + f < 0 ? o + a : o,
    c + u < 0 ? s + i : s
  ];
}
function Kc(e, t, n) {
  for (const o of t.layers) {
    if (o.kind !== "patch") continue;
    const s = Wc.get(o.tile);
    if (!s) throw new Error(d("Ongeldige selectie."));
    const a = po(n, o.matrix);
    e.setTransform(...o.sealed ? U$(a, n, o) : a), o.sealed && (o.coversCaptions ? (e.fillStyle = "#000", e.fillRect(0, 0, o.width, o.height)) : e.clearRect(0, 0, o.width, o.height));
    const i = t0.get(o.tile);
    i && (e.globalCompositeOperation = "destination-out", e.drawImage(i, 0, 0, o.width, o.height), e.globalCompositeOperation = "lighter"), o.effect === "erase" && (e.globalCompositeOperation = "destination-out"), o.effect === "keep" && (e.globalCompositeOperation = "destination-in"), (o.effect === "blur" || o.effect === "mosaic") && (e.globalCompositeOperation = "source-atop"), e.drawImage(s, 0, 0, o.width, o.height), e.globalCompositeOperation = "source-over";
  }
}
function n0(e, t, n) {
  const o = n ? e.layers.slice(0, -1) : e.layers;
  if (n && (e.layers.at(-1)?.kind !== "mask" || !t.sealed)) throw new Error(d("Ongeldige selectie."));
  return { ...e, layers: [...o, t] };
}
const Gc = { exposure: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0 }, El = ["original", "vivid", "warm", "cool", "mono", "fade"], xi = 80, o0 = 120, W$ = 60;
function K$({ width: e, height: t }) {
  return { width: e, height: t, matrix: [1, 0, 0, 1, 0, 0], adjustments: { ...Gc }, filter: "original", layers: [] };
}
function Io(e) {
  return e.filter !== "original" || Object.values(e.adjustments).some(Boolean);
}
function Nt(e) {
  if (!e) throw new Error(d("Ongeldige fotobewerking. Controleer de waarden en afmetingen."));
}
function Rn(e, t, n) {
  return Number.isInteger(e) && e >= t && e <= n;
}
function es(e, t, n = []) {
  Nt(t.every((o) => Object.hasOwn(e, o))), Nt(Object.keys(e).every((o) => t.includes(o) || n.includes(o)));
}
function Ol(e, t) {
  es(t, ["x", "y", "width", "height"]);
  const { x: n, y: o, width: s, height: a } = t;
  return Nt(Rn(s, 1, e.width) && Rn(a, 1, e.height)), Nt(Rn(n, 0, e.width - s) && Rn(o, 0, e.height - a)), { x: n, y: o, width: s, height: a };
}
function s0(e, t) {
  if (e.layers.length >= xi)
    throw new Error(d("Je kunt maximaal {count} bewerkingen toevoegen.", { count: xi }));
  return { ...e, layers: [...e.layers, t] };
}
function a0(e, t) {
  es(t, ["x", "y", "text", "size"], ["color", "opacity"]);
  const { x: n, y: o, text: s, size: a, color: i = "#ffffff", opacity: r = 100 } = t;
  return Nt(typeof s == "string" && s.length <= o0 && s.trim()), Nt(!/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(s)), Nt(Rn(a, 1, Math.min(e.height, 2048)) && Rn(r, 1, 100)), Nt(Rn(n, 0, e.width - 1) && Rn(o, 0, e.height - a)), Nt(i === "#ffffff" || i === "#000000"), s0(e, {
    kind: "text",
    text: s,
    size: a,
    color: i,
    opacity: r,
    maxWidth: e.width - n,
    matrix: [1, 0, 0, 1, n, o]
  });
}
function Xc({ x: e, y: t, width: n, height: o }) {
  return { kind: "mask", width: n, height: o, matrix: [1, 0, 0, 1, e, t] };
}
function G$(e, t, n) {
  switch (t) {
    case "photo.adjust": {
      const o = Object.keys(n);
      return Nt(o.length && o.every((s) => Object.hasOwn(Gc, s) && Rn(n[s], -100, 100))), { ...e, adjustments: { ...e.adjustments, ...n } };
    }
    case "photo.filter":
      return es(n, ["name"]), Nt(El.includes(n.name)), { ...e, filter: n.name };
    case "photo.rotate":
      return es(n, ["degrees"]), Nt([-90, 90, 180].includes(n.degrees)), R$(e, n.degrees);
    case "photo.flip":
      return es(n, ["axis"]), Nt(["horizontal", "vertical"].includes(n.axis)), N$(e, n.axis);
    case "photo.crop": {
      const { x: o, y: s, width: a, height: i } = Ol(e, n);
      return wi(e, [1, 0, 0, 1, -o, -s], a, i);
    }
    case "photo.redact":
      return s0(e, Xc(Ol(e, n)));
    case "photo.text":
      return a0(e, n);
    default:
      throw new Error(d("Onbekende fotobewerking."));
  }
}
function Da(e, t) {
  return e === t || JSON.stringify(e) === JSON.stringify(t);
}
function X$(e) {
  const t = K$(e);
  let n = t, o = t, s = null;
  const a = [], i = [], r = () => {
    s = null;
  }, c = () => {
    r(), o = n;
  };
  function f(v, m = {}, g = null) {
    if (Nt(m && typeof m == "object" && [Object.prototype, null].includes(Object.getPrototypeOf(m))), ["photo.undo", "photo.redo", "photo.reset"].includes(v) && es(m, []), v === "photo.undo" || v === "photo.redo") {
      r();
      const [k, x] = v === "photo.undo" ? [a, i] : [i, a];
      return k.length ? (x.push(n), n = k.pop(), !0) : !1;
    }
    const w = v === "photo.reset" ? t : G$(n, v, m);
    return h(w, g);
  }
  function u(v, m = !1) {
    if (!m && n.layers.length >= xi)
      throw new Error(d("Je kunt maximaal {count} bewerkingen toevoegen.", { count: xi }));
    return H$(v, [n, o, ...a]), h(n0(n, v, m), null);
  }
  function h(v, m) {
    return Da(n, v) ? !1 : ((!m || m !== s) && (a.push(n), a.length > W$ && a.shift()), s = m, n = v, i.length = 0, m && Da(n, a.at(-1)) && (a.pop(), r()), !0);
  }
  function p() {
    return {
      canUndo: !!a.length,
      canRedo: !!i.length,
      changed: !Da(n, t),
      dirty: !Da(n, o)
    };
  }
  return {
    commit: f,
    patch: u,
    saved: c,
    status: p,
    end: r,
    get current() {
      return n;
    }
  };
}
const i0 = 32 * 1024 * 1024, Z$ = 24e6, zu = 8192, Zc = 16384;
function Ke(e) {
  if (!e) throw new Error(d("Kies een geldige JPEG-, PNG- of WebP-afbeelding."));
}
function jl(e) {
  if (!e) throw new Error(d("Animaties worden niet ondersteund. Kies een stilstaande foto."));
}
function ia(e, t) {
  if (Ke(e > 0 && t > 0), e > zu || t > zu || e * t > Z$)
    throw new Error(d("Gebruik een foto van maximaal 24 megapixel en maximaal 8192 pixels per zijde."));
  return { width: e, height: t };
}
function ra(e, t) {
  return String.fromCharCode(
    e.getUint8(t),
    e.getUint8(t + 1),
    e.getUint8(t + 2),
    e.getUint8(t + 3)
  );
}
function Y$(e) {
  Ke(e.getUint32(4) === 218765834 && e.getUint32(8) === 13 && ra(e, 12) === "IHDR");
  const t = ia(e.getUint32(16), e.getUint32(20));
  let n = 33, o = !1;
  for (let s = 0; s < Zc && n + 12 <= e.byteLength; s++) {
    const a = e.getUint32(n), i = ra(e, n + 4);
    if (n += a + 12, Ke(n <= e.byteLength && i !== "IHDR"), jl(!["acTL", "fcTL", "fdAT"].includes(i)), i === "IDAT" && (o = !0), i === "IEND")
      return Ke(o && !a && n === e.byteLength), t;
  }
  Ke(!1);
}
function J$(e, t) {
  for (let n = t; n + 1 < e.length; n++) {
    if (e[n] !== 255) continue;
    const o = e[n + 1];
    if (o !== 255) {
      if (o !== 0 && (o < 208 || o > 215)) return n;
      n++;
    }
  }
  Ke(!1);
}
function Q$(e) {
  const t = new Uint8Array(e.buffer);
  let n = 2, o, s = !1;
  for (let a = 0; a < Zc && n + 2 <= e.byteLength; a++) {
    for (Ke(e.getUint8(n++) === 255); n < e.byteLength && e.getUint8(n) === 255; ) n++;
    Ke(n < e.byteLength);
    const i = e.getUint8(n++);
    if (i === 217)
      return Ke(s && o), o;
    Ke(n + 2 <= e.byteLength && i !== 216);
    const r = e.getUint16(n);
    if (Ke(r >= 2 && n + r <= e.byteLength), i >= 192 && i <= 195 && (Ke(!o && r >= 8), o = ia(e.getUint16(n + 5), e.getUint16(n + 3)), Ke(r === 8 + 3 * e.getUint8(n + 7) && r > 8)), i === 218) {
      Ke(o && r >= 8 && r === 6 + 2 * e.getUint8(n + 2));
      const c = J$(t, n + r);
      Ke(c > n + r), s = !0, n = c;
    } else
      n += r;
  }
  Ke(!1);
}
function eM(e, t, n, o) {
  if (o === "VP8L") {
    Ke(n >= 5 && e.getUint8(t) === 47);
    const s = e.getUint32(t + 1, !0);
    return ia((s & 16383) + 1, (s >>> 14 & 16383) + 1);
  }
  return Ke(n >= 10 && (e.getUint32(t + 2) & 16777215) === 10289450), ia(e.getUint16(t + 6, !0) & 16383, e.getUint16(t + 8, !0) & 16383);
}
function tM(e) {
  Ke(ra(e, 8) === "WEBP" && e.getUint32(4, !0) === e.byteLength - 8);
  let t = 12, n, o;
  for (let s = 0; s < Zc && t + 8 <= e.byteLength; s++) {
    const a = ra(e, t), i = e.getUint32(t + 4, !0);
    if (t += 8, Ke(t + i <= e.byteLength), jl(a !== "ANIM" && a !== "ANMF"), a === "VP8X") {
      Ke(i === 10 && !n && !o), jl(!(e.getUint8(t) & 2));
      const r = e.getUint32(t + 4, !0) & 16777215, c = e.getUint32(t + 6, !0) >>> 8;
      n = ia(r + 1, c + 1);
    }
    (a === "VP8 " || a === "VP8L") && (Ke(!o), o = eM(e, t, i, a)), t += i + i % 2;
  }
  return Ke(o && t === e.byteLength), Ke(!n || o.width === n.width && o.height === n.height), o;
}
function nM(e) {
  if (e.byteLength > i0) throw new Error(d("Kies een foto van maximaal 32 MiB."));
  Ke(e.byteLength >= 24);
  const t = new DataView(e);
  return t.getUint32(0) === 2303741511 ? { ...Y$(t), type: "image/png" } : t.getUint16(0) === 65496 ? { ...Q$(t), type: "image/jpeg" } : (Ke(ra(t, 0) === "RIFF"), { ...tM(t), type: "image/webp" });
}
async function oM(e) {
  if (e.size > i0) throw new Error(d("Kies een foto van maximaal 32 MiB."));
  const t = await e.arrayBuffer(), { width: n, height: o, type: s } = nM(t);
  let a;
  try {
    a = await createImageBitmap(new Blob([t], { type: s }), { imageOrientation: "from-image" });
  } catch {
    throw new Error(d("De browser kan deze afbeelding niet openen. Probeer een andere foto."));
  }
  const i = a.width === n && a.height === o, r = a.width === o && a.height === n;
  return !i && !r && (a.close(), Ke(!1)), a;
}
const sM = {
  original: {},
  vivid: { contrast: 16, saturation: 22 },
  warm: { warmth: 60, saturation: 8, shadows: 12 },
  cool: { warmth: -55, contrast: 6, highlights: 12 },
  mono: { contrast: 16, saturation: -100 },
  fade: { shadows: 40, highlights: -32, saturation: -22, warmth: 18 }
};
function dr({ filter: e, adjustments: t }) {
  const n = sM[e], o = (h) => t[h] + (n[h] || 0), s = Math.pow(2, t.exposure / 50), a = Math.pow(2, o("contrast") / 80), i = o("highlights") * 0.85, r = o("shadows") * 0.85, c = e === "mono" ? 0 : Math.max(0, 1 + o("saturation") / 100), f = c === 0 ? 0 : o("warmth") * 0.26, u = new Float32Array(256);
  for (let h = 0; h < 256; h++) {
    const p = Math.min(1, h * s / 255), v = r * (1 - p) ** 3 + i * p ** 3;
    u[h] = (h * s - 127.5) * a + 127.5 + v;
  }
  return (h) => {
    for (let p = 0; p < h.length; p += 4) {
      const v = u[h[p]] + f, m = u[h[p + 1]] + f * 0.12, g = u[h[p + 2]] - f, w = (0.2126 * v + 0.7152 * m + 0.0722 * g) * (1 - c);
      h[p] = w + v * c, h[p + 1] = w + m * c, h[p + 2] = w + g * c;
    }
  };
}
function $i(e, t, n) {
  e.width = t, e.height = n;
  const o = e.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function Mi(e, t, n, o, s = !0) {
  e.setTransform(...po(o, n.matrix)), e.imageSmoothingEnabled = s && (o[0] < 1 || o[3] < 1), e.imageSmoothingQuality = "high", e.drawImage(t, 0, 0), Kc(e, n, o);
}
function aM(e, t) {
  e.globalAlpha = t.opacity / 100, e.font = "600 " + t.size + "px sans-serif", e.textAlign = "left", e.textBaseline = "middle", e.lineJoin = "round", e.lineWidth = t.size * 0.065, e.strokeStyle = t.color === "#ffffff" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)", e.strokeText(t.text, 0, t.size / 2, t.maxWidth), e.fillStyle = t.color, e.fillText(t.text, 0, t.size / 2, t.maxWidth), e.globalAlpha = 1;
}
function r0(e, t, n) {
  for (const [o, s] of t.layers.entries())
    if (s.kind === "text") {
      e.save(), e.resetTransform();
      for (let a = o + 1; a < t.layers.length; a++) {
        const i = t.layers[a];
        i.coversCaptions && (e.beginPath(), e.rect(0, 0, e.canvas.width, e.canvas.height), e.rect(...No(n, i)), e.clip("evenodd"));
      }
      e.setTransform(...po(n, s.matrix)), aM(e, s), e.restore();
    }
  Al(e, t, n);
}
function Al(e, t, n) {
  e.resetTransform(), e.fillStyle = "#000";
  for (const o of t.layers)
    o.kind === "mask" && e.fillRect(...No(n, o));
}
function iM(e, t, n, o) {
  const { width: s, height: a } = e.canvas, i = Math.min(4, Math.sqrt(2e6 / (s * a)), 4096 / Math.max(s, a)), r = Math.min(i, 1 / Math.min(o[0], o[3]));
  if (r <= 1) {
    Mi(e, t, n, o, !1), Al(e, n, o);
    return;
  }
  const c = document.createElement("canvas");
  try {
    const f = Math.floor(s * r), u = Math.floor(a * r), h = $i(c, f, u), p = o.map((v, m) => v * (m % 2 ? u / a : f / s));
    Mi(h, t, n, p, !1), Al(h, n, p), e.imageSmoothingQuality = "high", e.drawImage(c, 0, 0, s, a);
  } finally {
    c.width = 0;
  }
}
function rM(e, t, n, o) {
  const s = e.getImageData(0, n, e.canvas.width, o);
  t(s.data), e.putImageData(s, 0, n);
}
function _i() {
  let e = null;
  return (t, n, o, s, a = !1) => {
    const { width: i, height: r, area: c = Uc(o) } = s, f = i / c.width, u = r / c.height, h = [f, 0, 0, u, -c.x * f, -c.y * u], p = o.layers.filter((w) => w.kind !== "text"), v = JSON.stringify([i, r, h, o.matrix, p]), m = $i(t, i, r), g = !a && Io(o);
    if (e?.image === n && e.key === v)
      e.output.data.set(e.original);
    else if (e = null, p.some((w) => w.kind === "mask" || w.sealed) ? iM(m, n, o, h) : Mi(m, n, o, h), g) {
      const w = m.getImageData(0, 0, i, r);
      e = { image: n, key: v, output: w, original: w.data.slice() };
    }
    return e && (g && dr(o)(e.output.data), m.putImageData(e.output, 0, 0)), r0(m, o, h), m;
  };
}
function lM(e, t, n) {
  return new Promise((o, s) => {
    e.toBlob(
      (a) => {
        !a || a.type !== t ? s(new Error(d("Dit formaat kon niet worden geëxporteerd. Probeer PNG."))) : o(a);
      },
      t,
      n
    );
  });
}
async function cM(e, t) {
  if (!Io(t)) return;
  const n = dr(t), o = Math.max(1, Math.floor(262144 / t.width));
  let s = performance.now();
  for (let a = 0; a < t.height; a += o)
    rM(e, n, a, Math.min(o, t.height - a)), performance.now() - s > 24 && (await new Promise((i) => setTimeout(i, 0)), s = performance.now());
}
async function uM(e, t, n = {}) {
  const { type: o = "image/png", quality: s = 0.92, width: a = t.width, height: i = t.height } = n;
  if (!["image/png", "image/jpeg", "image/webp"].includes(o) || !Number.isInteger(a) || !Number.isInteger(i) || a < 1 || i < 1 || a > t.width || i > t.height || !Number.isFinite(s) || s < 0.1 || s > 1)
    throw new Error(d("Ongeldige exportinstellingen."));
  const r = document.createElement("canvas");
  let c = r;
  try {
    let f = $i(r, t.width, t.height);
    const u = [1, 0, 0, 1, 0, 0];
    if (Mi(f, e, t, u), await cM(f, t), r0(f, t, u), f.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
    if ((a !== t.width || i !== t.height) && (c = document.createElement("canvas"), f = $i(c, a, i), f.imageSmoothingQuality = "high", f.drawImage(r, 0, 0, a, i), r.width = 0), o === "image/jpeg" && (f.globalCompositeOperation = "destination-over", f.fillStyle = "#fff", f.fillRect(0, 0, a, i)), f.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
    return await lM(c, o, s);
  } finally {
    r.width = 0, c.width = 0;
  }
}
function l0(e, t) {
  const { width: n, height: o } = ws(
    Math.min(224, t.width),
    Math.min(224, t.height),
    t.width / t.height
  ), s = [n / t.width, 0, 0, o / t.height, 0, 0], a = document.createElement("canvas");
  try {
    a.width = n, a.height = o;
    const i = a.getContext("2d", { willReadFrequently: !0 });
    i.imageSmoothingEnabled = !1, i.setTransform(...po(s, t.matrix)), i.drawImage(e, 0, 0), Kc(i, t, s), i.resetTransform();
    for (const r of t.layers)
      r.kind === "mask" && i.clearRect(...No(s, r));
    return i.getImageData(0, 0, n, o).data;
  } finally {
    a.width = 0;
  }
}
function Ra(e, t) {
  let n = 0;
  for (let o = 0; o < e.length; o++)
    if (n += e[o], n >= t) return o;
  return 255;
}
function c0(e) {
  const t = new Uint32Array(256), n = new Uint32Array(256);
  let o = 0;
  for (let w = 0; w < e.length; w += 4) {
    if (e[w + 3] < 128) continue;
    const k = e[w], x = e[w + 1], _ = e[w + 2];
    t[Math.round(k * 0.2126 + x * 0.7152 + _ * 0.0722)]++, n[Math.max(k, x, _)]++, o++;
  }
  if (!o) return null;
  const s = Ra(t, o * 0.04), a = Ra(t, o * 0.5), i = Ra(t, o * 0.96);
  if (i < 4 || s > 251) return null;
  const r = Ra(n, o * 0.985), c = (s + 2 * a + i) / 4, f = (Le(c, 110, 142) / c) ** 0.72, u = Math.round(50 * Math.log2(Math.min(1.7, f, 270 / r))), h = 2 ** (u / 50), p = Math.round(Le((176 - (i - s) * h) * 0.14, 0, 16)), v = (w) => (w * h - 127.5) * 2 ** (p / 80) + 127.5, m = Math.round(Le((18 - v(s)) * 0.9 + (106 - a * h) * 0.35, 0, 32)), g = Math.round(Le((244 - v(r)) * 1.12, -38, 0));
  return { exposure: u, contrast: p, highlights: g, shadows: m };
}
function dM(e, t) {
  let n = 0, o = 0, s = 0, a = 0, i = 0, r = 0;
  const c = Array.from({ length: 4 }, () => [0, 0, 0]);
  for (let u = 0; u < e.length; u++) {
    const [h, p, ...v] = e[u], m = t[u];
    n += m, o += m * h, s += m * p, a += m * h * h, r += m * p * p, i += m * h * p;
    for (let g = 0; g < 4; g++) {
      const w = v[g] * m;
      c[g][0] += w, c[g][1] += w * h, c[g][2] += w * p;
    }
  }
  o /= n, s /= n, a -= o * o * n - 1e-6, r -= s * s * n - 1e-6, i -= o * s * n;
  const f = a * r - i * i;
  return c.map(([u, h, p]) => {
    const v = ((h - u * o) * r - (p - u * s) * i) / f, m = ((p - u * s) * a - (h - u * o) * i) / f;
    return [u / n - v * o - m * s, v, m];
  });
}
const Yc = ([e, t, n], o, s) => e + o * t + s * n;
function u0(e, t, n, o, s) {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const r = Math.abs(o[s + i] - Yc(e[i], t, n));
    a = Math.max(a, r);
  }
  return a;
}
function fM({ data: e, width: t, height: n }, o) {
  const s = [], a = Math.max(1, Math.floor(Math.sqrt(t * n / 3200)));
  function i(u) {
    let h = 123457;
    const p = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0, h / 4294967296);
    for (let v = 0; v < n; v += u)
      for (let m = 0; m < t; m += u) {
        const g = m + Math.floor(p() * Math.min(u, t - m)), w = v + Math.floor(p() * Math.min(u, n - v)), k = w * t + g, x = k * 4;
        !o[k] && e[x + 3] > 16 && s.push([g / t, w / n, e[x], e[x + 1], e[x + 2], e[x + 3]]);
      }
  }
  if (i(a), s.length < 16 && a > 1) {
    s.length = 0;
    let u = 0;
    for (let v = 0; v < o.length; v++) !o[v] && e[v * 4 + 3] > 16 && u++;
    const h = Math.max(1, Math.ceil(u / 3200));
    let p = 0;
    for (let v = 0; v < o.length; v++) {
      const m = v * 4;
      o[v] || e[m + 3] <= 16 || p++ % h || s.push([
        v % t / t,
        Math.floor(v / t) / n,
        e[m],
        e[m + 1],
        e[m + 2],
        e[m + 3]
      ]);
    }
  }
  if (!s.length) return null;
  const r = new Float32Array(s.length).fill(1);
  let c, f;
  for (let u = 0; u < 5; u++) {
    c = dM(s, r);
    const h = s.map((v) => u0(c, v[0], v[1], v, 2));
    f = h.slice().sort((v, m) => v - m)[h.length >> 1];
    const p = Math.max(2, 2 * f);
    for (let v = 0; v < r.length; v++) r[v] = 1 / (1 + (h[v] / p) ** 2);
  }
  return { colors: c, smooth: f < 9, limit: Math.max(7, f * 4) };
}
function d0(e, t) {
  const n = e * t;
  return {
    width: e,
    height: t,
    channels: Array.from({ length: 4 }, () => new Float32Array(n)),
    weight: new Float32Array(n)
  };
}
function hM({ width: e, height: t, data: n }, o, { colors: s, smooth: a, limit: i }) {
  const r = Math.min(1, 320 / Math.max(e, t)), c = d0(Math.ceil(e * r), Math.ceil(t * r));
  for (let f = 0; f < t; f++) {
    const u = Math.floor(f * c.height / t) * c.width;
    for (let h = 0; h < e; h++) {
      const p = f * e + h;
      if (o[p] || n[p * 4 + 3] < 16) continue;
      const v = h / e, m = f / t;
      if (a && u0(s, v, m, n, p * 4) > i) continue;
      const g = u + Math.floor(h * c.width / e);
      c.weight[g]++;
      for (let w = 0; w < 4; w++) c.channels[w][g] += n[p * 4 + w] - Yc(s[w], v, m);
    }
  }
  return c;
}
function pM({ width: e, height: t, channels: n, weight: o }) {
  const s = d0(Math.ceil(e / 2), Math.ceil(t / 2));
  for (let a = 0; a < o.length; a++) {
    if (!o[a]) continue;
    const i = (Math.floor(a / e) >> 1) * s.width + (a % e >> 1);
    s.weight[i] += o[a];
    for (let r = 0; r < 4; r++) s.channels[r][i] += n[r][a];
  }
  return s;
}
function vM(e, { width: t, weight: n }, o) {
  for (let s = 0; s < n.length; s++)
    n[s] ? e[s] /= n[s] : o && (e[s] = o[(Math.floor(s / t) >> 1) * Math.ceil(t / 2) + (s % t >> 1)]);
  for (let s = 0; s < 9; s++)
    for (let a = 0; a < n.length; a++) {
      if (n[a]) continue;
      const i = a % t, r = i === 0 ? a : a - 1, c = i === t - 1 ? a : a + 1, f = a < t ? a : a - t, u = a + t >= n.length ? a : a + t;
      e[a] = (e[r] + e[c] + e[f] + e[u]) * 0.25;
    }
}
function f0(e) {
  const t = e.weight.length > 1 ? f0(pM(e)) : null;
  return e.channels.forEach((n, o) => vM(n, e, t?.channels[o])), e;
}
function Su(e, t, n) {
  const o = Math.min(n - 1, Math.max(0, (e + 0.5) * n / t - 0.5));
  return [Math.floor(o), Math.ceil(o), o - Math.floor(o)];
}
function Hr(e, t, n) {
  return e + (t - e) * n;
}
function mM(e, t, { width: n, height: o, channels: s }, a) {
  const { width: i, height: r, data: c } = e, f = Array.from({ length: i }, (u, h) => Su(h, i, n));
  for (let u = 0; u < r; u++) {
    const [h, p, v] = Su(u, r, o);
    for (let m = 0; m < i; m++) {
      const g = u * i + m;
      if (!t[g]) continue;
      const [w, k, x] = f[m];
      for (let _ = 0; _ < 4; _++) {
        const z = s[_], S = Hr(z[h * n + w], z[h * n + k], x), E = Hr(z[p * n + w], z[p * n + k], x);
        c[g * 4 + _] = Yc(a[_], m / i, u / r) + Hr(S, E, v);
      }
    }
  }
}
function gM(e, t) {
  const n = fM(e, t);
  if (!n) return !1;
  const o = f0(hM(e, t, n));
  return mM(e, t, o, n.colors), !0;
}
function Ll(e, t, n) {
  return Le(Math.floor(e.y), 0, n - 1) * t + Le(Math.floor(e.x), 0, t - 1);
}
function yM({ data: e, width: t, height: n }, o, s, a) {
  const i = Ll(o, t, n), r = new Uint8Array(t * n), c = e.subarray(i * 4, i * 4 + 4), f = 3 * s ** 2;
  function u(m) {
    const g = m * 4;
    if (Math.abs(e[g + 3] - c[3]) > s) return !1;
    const w = e[g] - c[0], k = e[g + 1] - c[1], x = e[g + 2] - c[2];
    return w * w + k * k + x * x <= f;
  }
  if (!a) {
    for (let m = 0; m < r.length; m++) u(m) && (r[m] = 255);
    return r;
  }
  const h = new Uint32Array(r.length);
  let p = 0;
  function v(m) {
    r[m] || !u(m) || (r[m] = 255, h[p++] = m);
  }
  v(i);
  for (let m = 0; m < p; m++) {
    const g = h[m];
    g % t && v(g - 1), g % t !== t - 1 && v(g + 1), g >= t && v(g - t), g < r.length - t && v(g + t);
  }
  return r;
}
const h0 = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function bM(e) {
  const t = e.map((r, c) => h0(r, e[(c + 1) % e.length])), n = t.reduce((r, c) => r + c, 0), o = Math.min(4096, Math.ceil(n / 1.35)), s = n / o, a = [];
  let i = 0;
  return e.forEach((r, c) => {
    const f = e[(c + 1) % e.length], u = t[c];
    for (; i < u && a.length < o; ) {
      const h = i / u;
      a.push({ x: r.x + (f.x - r.x) * h, y: r.y + (f.y - r.y) * h }), i += s;
    }
    i -= u;
  }), a;
}
function wM(e, t) {
  const n = e[(t + e.length - 2) % e.length], o = e[(t + 2) % e.length], s = h0(n, o) || 1;
  return { x: (o.y - n.y) / s, y: (n.x - o.x) / s };
}
function kM(e, t, n, o) {
  const { data: s, width: a, height: i } = e, r = Ll({ x: t - o.x * 0.95, y: n - o.y * 0.95 }, a, i) * 4, c = Ll({ x: t + o.x * 0.95, y: n + o.y * 0.95 }, a, i) * 4, f = s[r] - s[c], u = s[r + 1] - s[c + 1], h = s[r + 2] - s[c + 2], p = s[r + 3] - s[c + 3];
  return Math.min(1, Math.hypot(f, u, h, p) / 160);
}
function xM(e, t) {
  let n = t, o = e[t];
  for (let s = Math.max(0, t - 3); s <= Math.min(t + 3, e.length - 1); s++) {
    const a = e[s] + 0.095 * (t - s) ** 2;
    a < o && (o = a, n = s);
  }
  return { prev: n, best: o };
}
function $M(e, t, n) {
  if (!n || t.length < 3) return t;
  const o = bM(t);
  if (o.length < 8) return t;
  const s = Le(Math.round(n), 1, 24), a = s * 2 + 1, i = Math.min(o.length, 32), r = o.length + i * 2, c = new Uint8Array(r * a), f = o.map((m, g) => wM(o, g));
  let u = new Float64Array(a), h = new Float64Array(a);
  for (let m = 0; m < r; m++) {
    const g = (m + o.length - i) % o.length, w = o[g], k = f[g];
    for (let x = 0; x < a; x++) {
      const _ = x - s, { prev: z, best: S } = xM(u, x), E = kM(e, w.x + k.x * _, w.y + k.y * _, k);
      h[x] = S + 0.5 * (_ / s) ** 2 - E, c[m * a + x] = z;
    }
    [u, h] = [h, u];
  }
  let p = u.indexOf(Math.min(...u));
  const v = Array(o.length);
  for (let m = r - 1; m >= i; m--) {
    const g = m - i;
    if (g < o.length) {
      const w = p - s;
      v[g] = {
        x: Le(o[g].x + f[g].x * w, 0, e.width),
        y: Le(o[g].y + f[g].y * w, 0, e.height)
      };
    }
    p = c[m * a + p];
  }
  return v;
}
function la(e, t) {
  const n = document.createElement("canvas");
  n.width = e, n.height = t;
  const o = n.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function p0(e, t, n) {
  if (n || t.some((c) => c.mode === "wand")) return Uc(e);
  let o = e.width, s = e.height, a = 0, i = 0;
  for (const c of t) {
    const f = c.mode === "brush" ? c.size / 2 : c.mode === "lasso" ? c.radius : 0;
    for (const u of c.points)
      o = Math.min(o, u.x - f), s = Math.min(s, u.y - f), a = Math.max(a, u.x + f), i = Math.max(i, u.y + f);
  }
  const r = Le(Math.round(Math.min(a - o, i - s) * 0.25), 8, 140);
  return o = Le(Math.floor(o - r), 0, e.width - 1), s = Le(Math.floor(s - r), 0, e.height - 1), {
    x: o,
    y: s,
    width: Le(Math.ceil(a + r), o + 1, e.width) - o,
    height: Le(Math.ceil(i + r), s + 1, e.height) - s
  };
}
function v0(e, t, n) {
  const o = Math.min(1, Math.sqrt(2e6 / (n.width * n.height)), 4096 / Math.max(n.width, n.height)), s = Math.max(1, Math.floor(n.width * o)), a = Math.max(1, Math.floor(n.height * o)), i = la(s, a), r = s / n.width, c = a / n.height, f = [r, 0, 0, c, -n.x * r, -n.y * c];
  i.imageSmoothingEnabled = !1, i.setTransform(...po(f, t.matrix)), i.drawImage(e, 0, 0), Kc(i, t, f), i.resetTransform();
  for (const h of t.layers)
    h.kind === "mask" && i.clearRect(...No(f, h));
  const u = i.getImageData(0, 0, s, a);
  return i.canvas.width = 0, { pixels: u, box: n, sx: r, sy: c };
}
const Ur = /* @__PURE__ */ new WeakMap();
function MM(e, t, n) {
  if (n.mode !== "lasso" || !n.radius) return n;
  if (Ur.has(n)) return Ur.get(n);
  const o = p0(t, [n], !1), { pixels: s, sx: a, sy: i } = v0(e, t, o);
  Io(t) && dr(t)(s.data);
  const r = n.points.map((u) => ({ x: (u.x - o.x) * a, y: (u.y - o.y) * i })), c = $M(s, r, n.radius * a), f = { ...n, radius: 0, points: c.map((u) => ({ x: u.x / a + o.x, y: u.y / i + o.y })) };
  return Ur.set(n, f), f;
}
function _M(e, t, n, { tolerance: o, connected: s }) {
  const { width: a, height: i } = t, r = yM(t, n, o, s), c = la(a, i), f = c.createImageData(a, i);
  for (let u = 0; u < r.length; u++) f.data[u * 4 + 3] = r[u];
  c.putImageData(f, 0, 0), e.drawImage(c.canvas, 0, 0), c.canvas.width = 0;
}
function CM(e, t, n, o) {
  const { box: s, sx: a, sy: i } = t, r = o.points.map((u) => ({ x: (u.x - s.x) * a, y: (u.y - s.y) * i })), { x: c, y: f } = r[0];
  if (e.globalCompositeOperation = o.op === "subtract" ? "destination-out" : "source-over", o.mode === "wand") return _M(e, n, r[0], o);
  if (o.mode === "box") {
    e.fillRect(c, f, r[1].x - c, r[1].y - f);
    return;
  }
  e.beginPath(), e.moveTo(c, f);
  for (const u of r) e.lineTo(u.x, u.y);
  o.mode === "brush" && (e.lineWidth = Math.max(1, o.size * a), e.lineJoin = "round", e.lineCap = "round", e.stroke(), e.beginPath(), e.arc(c, f, e.lineWidth / 2, 0, Math.PI * 2)), e.fill();
}
function zM(e, t) {
  const { width: n, height: o } = e.canvas, s = e.getImageData(0, 0, n, o);
  e.canvas.width = 0;
  const a = new Uint8Array(n * o);
  let i = n, r = o, c = -1, f = -1;
  for (let u = 0; u < a.length; u++) {
    const h = s.data[u * 4 + 3];
    if (a[u] = t ? 255 - h : h, !a[u]) continue;
    const p = u % n, v = Math.floor(u / n);
    i = Math.min(i, p), r = Math.min(r, v), c = Math.max(c, p), f = Math.max(f, v);
  }
  if (c < i) throw new Error(d("De selectie is leeg. Selecteer een ander gebied."));
  return { mask: a, crop: { x: i, y: r, width: c - i + 1, height: f - r + 1 } };
}
function SM(e, t, n, o) {
  const s = n.map((p) => MM(e, t, p)), a = p0(t, s, o), i = v0(e, t, a), { width: r, height: c, data: f } = i.pixels;
  let u = i.pixels;
  Io(t) && s.some((p) => p.mode === "wand") && (u = { width: r, height: c, data: f.slice() }, dr(t)(u.data));
  const h = la(r, c);
  for (const p of s) CM(h, i, u, p);
  return { ...i, ...zM(h, o) };
}
function Tl({ x: e, y: t, width: n, height: o }) {
  return {
    mode: "box",
    op: "replace",
    points: [
      { x: e, y: t },
      { x: e + n, y: t + o }
    ]
  };
}
function m0(e) {
  if (e.length !== 1 || e[0].mode !== "box") return null;
  const [t, n] = e[0].points;
  return { x: Math.min(t.x, n.x), y: Math.min(t.y, n.y), width: Math.abs(t.x - n.x), height: Math.abs(t.y - n.y) };
}
function EM({ width: e, height: t, data: n }, o) {
  function s(i, r, c, f, u, h) {
    for (let p = 0; p < c; p++) {
      const v = p * h;
      for (let m = 0; m < 4; m++) {
        let g = 0, w = 0;
        for (let k = -o; k < f; k++) {
          const x = v + (k + o) * u, _ = v + (k - o - 1) * u;
          k + o < f && (g += i[x + m], w++), k - o > 0 && (g -= i[_ + m], w--), k >= 0 && (r[v + k * u + m] = g / w);
        }
      }
    }
  }
  for (let i = 0; i < n.length; i += 4)
    if (n[i + 3] !== 255)
      for (let r = 0; r < 3; r++) n[i + r] *= n[i + 3] / 255;
  const a = new Uint8ClampedArray(n.length);
  for (let i = 0; i < 2; i++)
    s(n, a, t, e, 4, e * 4), s(a, n, e, t, e * 4, 4);
  for (let i = 0; i < n.length; i += 4)
    if (!(!n[i + 3] || n[i + 3] === 255))
      for (let r = 0; r < 3; r++) n[i + r] *= 255 / n[i + 3];
}
function OM({ width: e, height: t, data: n }, o) {
  for (let s = 0; s < t; s += o)
    for (let a = 0; a < e; a += o) {
      const i = Math.min(t, s + o), r = Math.min(e, a + o), c = [0, 0, 0];
      let f = 0;
      for (let h = s; h < i; h++)
        for (let p = a; p < r; p++) {
          const v = (h * e + p) * 4, m = n[v + 3];
          f += m, c[0] += n[v] * m, c[1] += n[v + 1] * m, c[2] += n[v + 2] * m;
        }
      if (!f) continue;
      const u = c.map((h) => Math.round(h / f));
      for (let h = s; h < i; h++) for (let p = a; p < r; p++) n.set(u, (h * e + p) * 4);
    }
}
function jM({ pixels: e, mask: t, sx: n }, { effect: o, color: s, strength: a }, i) {
  const r = Math.max(2, Math.round(a * n));
  if (o === "heal" && !gM(e, t))
    throw new Error(d("Laat wat zichtbare achtergrond over of kies een andere bewerking."));
  o === "blur" && EM(e, r), o === "mosaic" && OM(e, r);
  const c = s.slice(1).match(/../g).map((h) => parseInt(h, 16)), f = e.data;
  let u = !1;
  for (let h = 0; h < t.length; h++) {
    const p = h * 4;
    !t[h] || o === "erase" ? f[p] = f[p + 1] = f[p + 2] = 0 : o === "color" && f.set(c, p), o === "heal" && !i && t[h] && f[p + 3] < 255 ? (u = !0, f[p + 3] *= t[h] / 255) : f[p + 3] = t[h];
  }
  return u;
}
function g0(e, t, n, o, s = !1) {
  const a = o.effect === "erase" && o.invert, i = SM(e, t, n, o.invert && !a), { pixels: r, crop: c, sx: f, sy: u, box: h } = i, p = (!o.invert || a) && m0(n);
  if (a && h.width === t.width && h.height === t.height && i.mask.every((z) => z === 255))
    throw new Error(d("De selectie is leeg. Selecteer een ander gebied."));
  if (p) for (let z = 0; z < i.mask.length; z++) i.mask[z] && (i.mask[z] = 255);
  const v = jM(i, o, s), m = la(c.width, c.height);
  m.putImageData(r, -c.x, -c.y);
  const g = !!p && o.effect === "heal";
  let w;
  if (g && s)
    m.globalCompositeOperation = "destination-over", m.fillStyle = "#000", m.fillRect(0, 0, c.width, c.height);
  else if (v && !g) {
    const z = la(c.width, c.height);
    r.data.fill(0);
    for (let S = 0; S < i.mask.length; S++) r.data[S * 4 + 3] = i.mask[S];
    z.putImageData(r, -c.x, -c.y), w = z.canvas;
  }
  if (m.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
  const k = p || {
    x: h.x + c.x / f,
    y: h.y + c.y / u,
    width: c.width / f,
    height: c.height / u
  }, x = q$(m.canvas, k, a ? "keep" : o.effect, g, w);
  s && (x.coversCaptions = !0);
  const _ = { mask: i.mask, width: r.width, crop: c, keep: a };
  return { patch: x, model: n0(t, x, s), bounds: k, outline: _ };
}
function AM(e) {
  const t = e?.layers.at(-1);
  if (t?.kind !== "mask") return null;
  const [n, o, s, a] = No([1, 0, 0, 1, 0, 0], t), i = Math.max(0, n), r = Math.max(0, o), c = Math.min(e.width, n + s) - i, f = Math.min(e.height, o + a) - r;
  return c > 0 && f > 0 ? { x: i, y: r, width: c, height: f } : null;
}
function Pl() {
  return {
    mode: "box",
    effect: "heal",
    color: "#2464cb",
    size: 32,
    strength: 14,
    snap: 10,
    tolerance: 22,
    connected: !0,
    invert: !1,
    operation: "replace"
  };
}
function LM(e, t, n) {
  const o = Ol(t, n);
  for (const s of t.layers) {
    if (s.kind !== "mask") continue;
    const [a, i, r, c] = No([1, 0, 0, 1, 0, 0], s);
    if (a < o.x + o.width && o.x < a + r && i < o.y + o.height && o.y < i + c)
      throw new Error(d("Dit gebied raakt een afscherming. Controleer het vlak in Afschermen."));
  }
  return g0(e, t, [Tl(o)], Pl()).patch;
}
function TM({ image: e, model: t, tool: n, message: o, locked: s }) {
  const a = /* @__PURE__ */ ro(Pl()), i = /* @__PURE__ */ Pe([]), r = /* @__PURE__ */ Pe(null), c = /* @__PURE__ */ Pe(null), f = F(() => !!i.value.length || u.value), u = /* @__PURE__ */ H(!1), h = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(!1), v = /* @__PURE__ */ H(!1), m = /* @__PURE__ */ Pe(null), g = F(() => AM(t.value)), w = F(() => m0(i.value)), k = F(() => {
    const L = m.value?.draft;
    return L ? { ...t.value, layers: [...t.value.layers, Xc(L)] } : t.value;
  }), x = F(() => !p.value && r.value ? r.value.model : !p.value && h.value && c.value ? c.value : m.value ? k.value : null);
  let _ = 0;
  function z() {
    clearTimeout(_), h.value = !1, u.value = !1;
  }
  function S() {
    z(), c.value = null, r.value = null, i.value = [], p.value = !1, v.value = !1, m.value = null, a.invert = !1, a.operation = a.mode === "brush" ? "add" : "replace";
  }
  function E() {
    clearTimeout(_), r.value && (c.value = r.value.model), r.value = null, p.value = !1, h.value = !1, o.value = "", !(!i.value.length || s.value) && (h.value = !0, _ = setTimeout(() => {
      try {
        r.value = g0(e.value, k.value, i.value, a, !!m.value);
      } catch (L) {
        o.value = L.constructor === Error ? L.message : d("De voorvertoning kon niet worden getekend.");
      } finally {
        c.value = null, h.value = !1;
      }
    }, 45));
  }
  function O(L) {
    a.mode = L, i.value.length ? L === "brush" && a.operation === "replace" && (a.operation = "add") : a.operation = L === "brush" ? "add" : "replace";
  }
  function R(L) {
    if (!(s.value || m.value)) {
      if (L.op === "replace" || !i.value.length)
        i.value = [{ ...L, op: "replace" }];
      else if (i.value.length < 32)
        i.value = [...i.value, L];
      else {
        o.value = d("Pas de huidige selectie toe voordat je meer gebieden toevoegt.");
        return;
      }
      E();
    }
  }
  function P(L, W) {
    a[L] = W;
    const B = i.value.at(-1);
    if (B) {
      if (B.mode === "wand" && ["tolerance", "connected"].includes(L) || B.mode === "lasso" && L === "snap" || B.mode === "brush" && L === "size") {
        const K = { ...B, [L]: W };
        L === "snap" && (K.radius = W / B.scale), i.value = [...i.value.slice(0, -1), K];
      }
      E();
    }
  }
  function N() {
    i.value.length < 2 ? S() : i.value = i.value.slice(0, -1), E();
  }
  function V(L) {
    if (s.value) return;
    const W = L || g.value;
    n.value = "retouch", W && (Object.assign(a, { mode: "box", effect: "heal", invert: !1 }), m.value = { draft: L || null }, i.value = [Tl(W)], E());
  }
  return $e(
    [n, t],
    ([L, W], [B, K]) => {
      S(), (L !== B || !K) && (Object.assign(a, Pl()), W && (a.size = Le(Math.round(Math.min(W.width, W.height) / 23), 2, 200)));
    },
    { flush: "sync" }
  ), $e(
    s,
    (L) => {
      L ? z() : i.value.length && !r.value && E();
    },
    { flush: "sync" }
  ), ot(z), /* @__PURE__ */ ro({
    options: a,
    working: h,
    pending: f,
    drawing: u,
    preview: x,
    recent: g,
    bounds: w,
    result: r,
    redaction: m,
    before: p,
    undecorated: v,
    trace(L) {
      u.value = L;
    },
    show(L) {
      p.value = L;
    },
    toggle() {
      v.value = !v.value;
    },
    operation(L) {
      a.operation = L;
    },
    count: F(() => i.value.length),
    choose: O,
    add: R,
    undo: N,
    adjust: P,
    clear: S,
    fromRedact: V,
    select: (L) => R(Tl(L))
  });
}
function PM(e, t) {
  const n = /* @__PURE__ */ Pe(null), o = /* @__PURE__ */ H(0), s = /* @__PURE__ */ Pe(null), a = F(() => n.value || (t.value === "crop" && e.value ? Uc(e.value) : null)), i = F(() => !!n.value || !!s.value?.text.trim());
  function r(u) {
    const h = u.width === e.value.width && u.height === e.value.height;
    n.value = t.value === "crop" && h ? null : u;
  }
  function c() {
    if (o.value = 0, n.value = null, !e.value) {
      s.value = null;
      return;
    }
    const { width: u, height: h } = e.value, p = Math.max(1, Math.round(h * 0.065));
    s.value = {
      text: "",
      size: p,
      x: Math.floor(u * 0.06),
      y: Math.floor((h - p) * 0.9),
      color: "#ffffff",
      opacity: 100
    };
  }
  $e([t, e], c, { flush: "sync" });
  const f = F(() => {
    if (t.value === "redact" && n.value)
      return { ...e.value, layers: [...e.value.layers, Xc(n.value)] };
    if (!s.value?.text.trim()) return e.value;
    try {
      return a0(e.value, s.value);
    } catch {
      return e.value;
    }
  });
  return { box: n, caption: s, selection: a, select: r, pending: i, clear: c, ratio: o, preview: f };
}
function IM(e, t) {
  const n = /* @__PURE__ */ Pe(null), o = /* @__PURE__ */ Pe(null), s = /* @__PURE__ */ H(""), a = /* @__PURE__ */ Pe({}), i = /* @__PURE__ */ Pe(null);
  let r = 0;
  function c() {
    r++, o.value = null, i.value = null, n.value?.close?.(), n.value = null, a.value = {};
  }
  async function f(u) {
    c();
    const h = r;
    s.value = "";
    try {
      const p = u ? await oM(u) : xd();
      if (h !== r) {
        p.close?.();
        return;
      }
      n.value = p, i.value = X$(p), o.value = i.value.current, a.value = i.value.status(), await yt(), h === r && t("ready");
    } catch (p) {
      if (h !== r) return;
      s.value = p.constructor === Error ? p.message : d("Deze foto kan niet worden geopend."), t("error", s.value);
    }
  }
  return ot(c), { image: n, model: o, message: s, status: a, history: i, load: f };
}
function DM(e, t) {
  const n = /* @__PURE__ */ H(e.readOnly ? "export" : "adjust"), o = /* @__PURE__ */ H(!1), s = /* @__PURE__ */ H(!1);
  let a = 0;
  const i = IM(e, t), { image: r, model: c, message: f, status: u, history: h } = i, p = PM(c, n), { clear: v } = p, m = F(() => s.value || !e.active || e.readOnly), g = TM({ image: r, model: c, tool: n, message: f, locked: m }), w = F(() => p.pending.value || g.pending), k = F(() => g.preview || p.preview.value), x = d("Pas de selectie toe of annuleer deze voordat je doorgaat.");
  function _() {
    if (!c.value) return { ready: !1, readOnly: !0 };
    const { width: B, height: K, adjustments: T, filter: I, layers: G } = c.value, oe = G.filter((ie) => ie.kind === "mask").length;
    return {
      ready: !0,
      width: B,
      height: K,
      adjustments: { ...T },
      filter: I,
      redactionCount: oe,
      textCount: G.filter((ie) => ie.kind === "text").length,
      retouchCount: G.filter((ie) => ie.kind === "patch").length,
      lastRetouch: G.findLast((ie) => ie.kind === "patch")?.tile.id || 0,
      canUndo: u.value.canUndo,
      canRedo: u.value.canRedo,
      readOnly: m.value,
      pending: w.value
    };
  }
  function z() {
    u.value = h.value.status(), c.value = h.value.current, Io(c.value) || (o.value = !1), f.value = "", t("dirty", u.value.dirty || w.value);
  }
  function S(B = !1) {
    if (!c.value || m.value) throw new Error(d("Je kunt deze foto nu niet bewerken."));
    if (!B && w.value) throw new Error(x);
  }
  function E(B, K, T, I = !1) {
    S(I);
    const G = h.value.commit(B, K, T);
    return G && z(), G;
  }
  async function O(B, K = {}) {
    if (B === "photo.smartFill") {
      S();
      try {
        const I = LM(r.value, c.value, K), G = h.value.patch(I);
        return G && z(), { changed: G, ..._() };
      } catch (I) {
        throw I.constructor === Error && (f.value = I.message), I;
      }
    }
    if (B === "photo.autoLight") {
      if (S(), Object.keys(K).length) return { changed: !1 };
      const I = c0(l0(r.value, c.value));
      return { changed: !!I && E("photo.adjust", I), ..._() };
    }
    return { changed: E(B, K), ..._() };
  }
  function R(B, K, T) {
    try {
      E(B, K, T);
    } catch (I) {
      f.value = I.message;
    }
  }
  function P() {
    if (!w.value) return;
    const B = n.value;
    try {
      if (B === "retouch") {
        if (S(!0), !g.result || g.drawing || g.before) return;
        h.value.patch(g.result.patch, !!g.redaction && !g.redaction.draft), z();
        return;
      }
      E("photo." + B, B === "text" ? p.caption.value : p.box.value, null, !0), B === "crop" && (n.value = "adjust");
    } catch (K) {
      f.value = K.message;
    }
  }
  function N() {
    h.value && (h.value.saved(), u.value = h.value.status(), t("dirty", w.value));
  }
  async function V(B) {
    S(), s.value = !0;
    const K = r.value, T = a;
    try {
      const I = await uM(K, c.value, B);
      if (T !== a || e.readOnly) throw new Error(d("Je kunt deze foto nu niet bewerken."));
      if (r.value !== K) throw new Error(d("De actieve foto is gewijzigd."));
      return I;
    } catch (I) {
      throw I.constructor === Error ? I : new Error(d("De foto kon niet worden geëxporteerd."));
    } finally {
      s.value = !1;
    }
  }
  function L() {
    const B = g.redaction?.draft;
    v(), g.clear(), B && (n.value = "redact", p.select(B)), f.value = "";
  }
  function W(B) {
    if (B !== n.value) {
      if (w.value) {
        f.value = x;
        return;
      }
      o.value = !1, n.value = B, f.value = "";
    }
  }
  return $e(
    w,
    () => {
      w.value && (o.value = !1), t("dirty", u.value.dirty || w.value);
    },
    { flush: "sync" }
  ), $e(
    () => e.readOnly,
    (B) => {
      B && (a++, o.value = !1), w.value || (n.value = B ? "export" : "adjust");
    },
    { flush: "sync" }
  ), $e(
    () => e.source,
    (B) => {
      o.value = !1, n.value = e.readOnly ? "export" : "adjust", i.load(B);
    },
    { immediate: !0 }
  ), {
    ...i,
    ...p,
    retouch: g,
    pending: w,
    preview: k,
    tool: n,
    compare: o,
    busy: s,
    locked: m,
    saved: N,
    context: _,
    execute: O,
    edit: R,
    apply: P,
    serialize: V,
    switchTool: W,
    cancel: L
  };
}
function RM(e, t, n, o, s) {
  const a = t.width * n, i = t.height * n, r = (e.width - a) / 2, c = (e.height - i) / 2, f = Math.max(0, -r), u = Math.max(0, -c), h = r + Le(o.x, -f, f), p = c + Le(o.y, -u, u), v = Math.max(0, -h), m = Math.max(0, -p), g = Math.min(e.width, a), w = Math.min(e.height, i), k = Math.min(s, Math.sqrt(2e6 / (g * w)), 4096 / Math.max(g, w));
  return {
    x: h,
    y: p,
    width: a,
    height: i,
    dx: f,
    dy: u,
    paper: { left: h + "px", top: p + "px", width: a + "px", height: i + "px" },
    canvas: { left: v + "px", top: m + "px", width: g + "px", height: w + "px" },
    view: {
      width: Math.max(1, Math.round(g * k)),
      height: Math.max(1, Math.round(w * k)),
      area: { x: v / n, y: m / n, width: g / n, height: w / n }
    }
  };
}
function NM(e, t) {
  const n = /* @__PURE__ */ H(null);
  let o = _i();
  const s = /* @__PURE__ */ H(null), a = /* @__PURE__ */ H(null), i = /* @__PURE__ */ Pe({ width: 1, height: 1 }), r = /* @__PURE__ */ Pe({ x: 0, y: 0 }), c = /* @__PURE__ */ H(0), f = F(() => {
    const { width: z, height: S } = i.value, E = Math.min(56, z * 0.12, S * 0.18);
    return Math.min(8, (z - E) / e.model.width, (S - E) / e.model.height);
  }), u = F(() => c.value || f.value), h = F(() => RM(i.value, e.model, u.value, r.value, window.devicePixelRatio || 1)), p = F(() => Math.min(0.1, f.value)), v = F(() => Math.max(8, f.value * 2));
  function m(z, S) {
    const { dx: E, dy: O } = h.value;
    r.value = { x: Le(z, -E, E), y: Le(S, -O, O) };
  }
  function g(z, S = 0, E = 0) {
    const O = u.value;
    c.value = z ? Le(z, p.value, v.value) : 0;
    const R = u.value / O;
    z ? m(S - (S - r.value.x) * R, E - (E - r.value.y) * R) : m(0, 0);
  }
  function w(z) {
    if (!e.active || !z.deltaY) return;
    const S = n.value.getBoundingClientRect(), E = Math.exp(-Le(z.deltaY, -150, 150) * 2e-3);
    g(u.value * E, z.clientX - S.x - S.width / 2, z.clientY - S.y - S.height / 2);
  }
  let k = 0, x;
  function _() {
    if (cancelAnimationFrame(k), !e.active) {
      o = _i();
      return;
    }
    k = requestAnimationFrame(() => {
      if (s.value)
        try {
          o(s.value, e.image, e.model, h.value.view), a.value && o(a.value, e.image, e.model, h.value.view, !0);
        } catch {
          t("error", d("De voorvertoning kon niet worden getekend."));
        }
    });
  }
  return $e([h, () => e.model, () => e.image, () => e.compare, () => e.active], _, {
    flush: "post"
  }), $e([() => e.model.width, () => e.model.height], () => g(0)), at(() => {
    x = new ResizeObserver(([z]) => {
      const { width: S, height: E } = z.contentRect;
      S < 1 || E < 1 || (i.value = { width: S, height: E }, m(r.value.x, r.value.y));
    }), x.observe(n.value), _();
  }), ot(() => {
    x?.disconnect(), cancelAnimationFrame(k);
  }), { surface: n, canvas: s, before: a, pan: r, zoom: c, scale: u, layout: h, minimum: p, maximum: v, position: m, changeZoom: g, wheel: w };
}
const BM = ["aria-label", "aria-valuenow", "aria-valuetext"], VM = ["aria-pressed"], FM = ["aria-pressed"], qM = {
  __name: "PhotoCompare",
  props: /* @__PURE__ */ Rh({ layout: { type: Object, required: !0 } }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = e, n = Wh(e, "modelValue"), o = /* @__PURE__ */ H(null), s = /* @__PURE__ */ H(!1), a = F(() => ({
      left: Math.max(0, t.layout.x) + "px",
      top: Math.max(0, t.layout.y) + "px",
      width: t.layout.canvas.width,
      height: t.layout.canvas.height,
      "--pe-cut": n.value + "%"
    }));
    function i(f) {
      if (!f.currentTarget.hasPointerCapture(f.pointerId)) return;
      const u = o.value.getBoundingClientRect();
      n.value = Le(Math.round(100 * (f.clientX - u.left) / u.width), 0, 100);
    }
    function r(f) {
      f.button !== 0 || !f.isPrimary || (f.currentTarget.focus({ preventScroll: !0 }), f.currentTarget.setPointerCapture(f.pointerId), s.value = !0);
    }
    function c(f) {
      const u = f.shiftKey ? 10 : 1, h = {
        ArrowLeft: -u,
        ArrowDown: -u,
        ArrowRight: u,
        ArrowUp: u,
        PageDown: -10,
        PageUp: 10,
        Home: -100,
        End: 100
      };
      if (f.key === "Enter" || f.key === " ") n.value = 50;
      else if (Object.hasOwn(h, f.key)) n.value = Le(n.value + h[f.key], 0, 100);
      else return;
      f.stopPropagation(), f.preventDefault();
    }
    return (f, u) => (y(), $("div", {
      ref_key: "track",
      ref: o,
      class: "pe-comparison",
      style: Te(a.value),
      onPointerdown: u[6] || (u[6] = Ve(() => {
      }, ["stop"])),
      onPointermove: u[7] || (u[7] = Ve(() => {
      }, ["stop"]))
    }, [
      b("div", {
        role: "slider",
        class: Qe(["pe-separator", { "pe-moving": s.value }]),
        tabindex: "0",
        "aria-label": l(d)("Vergelijkingslijn"),
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": n.value,
        "aria-valuetext": l(d)("{before}% vóór en {after}% na kleuraanpassingen", { before: n.value, after: 100 - n.value }),
        onPointerdown: Ve(r, ["prevent"]),
        onPointermove: i,
        onLostpointercapture: u[0] || (u[0] = (h) => s.value = !1),
        onDblclick: u[1] || (u[1] = (h) => n.value = 50),
        onKeydown: c
      }, [
        b("span", null, [
          D(l(dm))
        ])
      ], 42, BM),
      b("button", {
        type: "button",
        class: "pe-label pe-label-before",
        "aria-pressed": n.value === 100,
        onClick: u[2] || (u[2] = (h) => n.value = n.value === 100 ? 50 : 100),
        onKeydown: u[3] || (u[3] = It(Ve(() => {
        }, ["stop"]), ["space"]))
      }, M(l(d)("Vóór kleuraanpassingen")), 41, VM),
      b("button", {
        type: "button",
        class: "pe-label pe-label-after",
        "aria-pressed": n.value === 0,
        onClick: u[4] || (u[4] = (h) => n.value = n.value === 0 ? 50 : 0),
        onKeydown: u[5] || (u[5] = It(Ve(() => {
        }, ["stop"]), ["space"]))
      }, M(l(d)("Na kleuraanpassingen")), 41, FM)
    ], 36));
  }
}, HM = {
  __name: "TraceOverlay",
  props: {
    retouch: { type: Object, required: !0 },
    model: Object,
    layout: Object,
    scale: Number,
    pan: Boolean
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(null), o = /* @__PURE__ */ H(null), s = F(() => t.retouch.options), a = F(() => !t.pan && !t.retouch.redaction);
    let i, r, c = 0;
    function f(S) {
      const E = t.layout.view.area, O = n.value.getBoundingClientRect();
      return {
        x: Le(Math.round(E.x + (S.clientX - O.left) * E.width / O.width), 0, t.model.width),
        y: Le(Math.round(E.y + (S.clientY - O.top) * E.height / O.height), 0, t.model.height)
      };
    }
    function u(S) {
      if (S.button !== 0 || !S.isPrimary || i || !a.value) return;
      S.preventDefault(), S.stopPropagation(), n.value.closest(".pe-viewport")?.focus({ preventScroll: !0 }), n.value.setPointerCapture(S.pointerId);
      const { mode: E, operation: O, size: R, snap: P, connected: N, tolerance: V } = s.value, L = S.altKey ? "subtract" : S.shiftKey ? "add" : O;
      i = {
        id: S.pointerId,
        mode: E,
        op: L,
        points: [f(S)],
        scale: t.scale,
        radius: P / t.scale,
        size: R,
        tolerance: V,
        connected: N
      }, t.retouch.trace(!0), r = i.points[0], m();
    }
    function h(S) {
      if (r = f(S), i && S.pointerId === i.id) {
        const E = i.points.at(-1);
        i.mode === "box" ? i.points[1] = r : i.mode !== "wand" && (E.x !== r.x || E.y !== r.y) && (i.points.length >= 4096 && (i.points = i.points.filter((O, R) => !(R % 2))), i.points.push(r));
      }
      (i || s.value.mode === "brush") && m();
    }
    function p(S) {
      if (!i || i.id !== S.pointerId) return;
      h(S);
      const { mode: E, points: O } = i;
      !(E === "box" && (O[0].x === O[1].x || O[0].y === O[1].y)) && !(E === "lasso" && O.length < 3) && t.retouch.add(i), v();
    }
    function v() {
      r = i = null, t.retouch.trace(!1), m();
    }
    function m() {
      c || (c = requestAnimationFrame(x));
    }
    function g(S, { mode: E, points: O, size: R }) {
      const P = O[0];
      if (S.beginPath(), S.moveTo(P.x, P.y), E === "box" && O[1]) S.rect(P.x, P.y, O[1].x - P.x, O[1].y - P.y);
      else for (const N of O) S.lineTo(N.x, N.y);
      if (E === "brush") {
        S.lineWidth = R, S.strokeStyle = "#ac6fff9c", S.lineJoin = S.lineCap = "round", S.stroke();
        return;
      }
      S.closePath(), S.fillStyle = "#aa74ed45", S.fill(), w(S);
    }
    function w(S) {
      S.strokeStyle = "#212030", S.lineWidth = 2 / t.scale, S.stroke(), S.lineWidth = 1.5 / t.scale, S.strokeStyle = "#fff", S.setLineDash([5 / t.scale, 4 / t.scale]), S.stroke();
    }
    function k(S) {
      const { width: E, height: O, area: R } = t.layout.view;
      S.width !== E && (S.width = E), S.height !== O && (S.height = O);
      const P = S.getContext("2d");
      return P.resetTransform(), P.setLineDash([]), P.clearRect(0, 0, E, O), P.scale(E / R.width, O / R.height), P.translate(-R.x, -R.y), P;
    }
    function x() {
      if (c = 0, !n.value) return;
      const S = k(n.value);
      i && g(S, i), r && a.value && s.value.mode === "brush" && (S.beginPath(), S.arc(r.x, r.y, s.value.size / 2, 0, Math.PI * 2), w(S));
    }
    function _() {
      if (!o.value) return;
      const S = k(o.value), E = t.retouch.result;
      if (!E || t.retouch.undecorated) return;
      const {
        bounds: O,
        outline: { mask: R, width: P, crop: N, keep: V }
      } = E, { area: L } = t.layout.view, W = L.width / S.canvas.width, B = L.height / S.canvas.height, K = t.retouch.before, T = K && V, I = T ? 0 : Math.max(0, Math.floor((O.x - L.x) / W) - 1), G = T ? 0 : Math.max(0, Math.floor((O.y - L.y) / B) - 1), oe = T ? S.canvas.width : Math.min(S.canvas.width, Math.ceil((O.x + O.width - L.x) / W) + 1), ie = T ? S.canvas.height : Math.min(S.canvas.height, Math.ceil((O.y + O.height - L.y) / B) + 1);
      if (oe <= I || ie <= G) return;
      const ne = S.createImageData(oe - I, ie - G), ve = (re, fe) => {
        const J = Math.floor((L.x + re * W - O.x) * N.width / O.width), le = Math.floor((L.y + fe * B - O.y) * N.height / O.height);
        return J >= 0 && le >= 0 && J < N.width && le < N.height && R[(N.y + le) * P + N.x + J] >= 128;
      }, we = new Uint8Array(ne.width);
      for (let re = 0; re < ne.width; re++) we[re] = Number(ve(I + re + 0.5, G - 0.5));
      for (let re = 0; re < ne.height; re++) {
        let fe = ve(I - 0.5, G + re + 0.5);
        for (let J = 0; J < ne.width; J++) {
          const le = ve(I + J + 0.5, G + re + 0.5), q = (re * ne.width + J) * 4;
          if (le !== fe || !!we[J] !== le) {
            const de = (J + re) % 10 < 5 ? 22 : 255;
            ne.data[q] = ne.data[q + 1] = ne.data[q + 2] = de, ne.data[q + 3] = 240;
          } else K && (V ? !le : le) && (ne.data[q] = 161, ne.data[q + 1] = 87, ne.data[q + 2] = 255, ne.data[q + 3] = 68);
          we[J] = Number(le), fe = le;
        }
      }
      S.putImageData(ne, I, G);
    }
    const z = [
      () => t.layout.x,
      () => t.layout.y,
      () => t.layout.width,
      () => t.layout.height,
      () => t.layout.view.width,
      () => t.layout.view.height
    ];
    return $e([...z, a, () => s.value.mode], v), $e(
      () => t.retouch.drawing,
      (S) => {
        !S && i && v();
      }
    ), $e(
      [...z, () => t.retouch.result, () => t.retouch.before, () => t.retouch.undecorated],
      _,
      { flush: "post" }
    ), at(_), ot(() => {
      cancelAnimationFrame(c), t.retouch.trace(!1);
    }), (S, E) => (y(), $(Z, null, [
      b("canvas", {
        ref_key: "outline",
        ref: o,
        "aria-hidden": "true",
        style: Te(e.layout.canvas),
        class: "pe-outline"
      }, null, 4),
      b("canvas", {
        ref_key: "trace",
        ref: n,
        "aria-hidden": "true",
        style: Te(e.layout.canvas),
        class: Qe(["pe-trace", { "pe-pass": !a.value }]),
        onPointerdown: u,
        onPointermove: h,
        onPointerup: p,
        onPointercancel: v,
        onLostpointercapture: v,
        onPointerleave: E[0] || (E[0] = (O) => !l(i) && v())
      }, null, 38)
    ], 64));
  }
}, UM = { class: "pe-stage" }, WM = ["aria-label"], KM = ["aria-label"], GM = ["aria-label"], XM = {
  key: 2,
  class: "pe-trim"
}, ZM = ["data-corner"], YM = { class: "pe-foot" }, JM = { class: "pe-dimensions" }, QM = { key: 0 }, e_ = ["aria-label"], t_ = ["title", "aria-label", "disabled"], n_ = ["title"], o_ = ["title", "aria-label", "disabled"], s_ = ["title", "aria-label", "aria-pressed"], a_ = ["title", "aria-label", "aria-pressed"], i_ = ["title", "aria-pressed"], r_ = {
  __name: "PhotoStage",
  props: {
    active: Boolean,
    locked: Boolean,
    image: { type: Object, required: !0 },
    model: { type: Object, required: !0 },
    compare: Boolean,
    tool: String,
    retouch: Object,
    selection: Object,
    ratio: Number,
    caption: Object,
    sample: Boolean
  },
  emits: ["select", "place", "error"],
  setup(e, { emit: t }) {
    const n = e, o = t, { surface: s, canvas: a, before: i, pan: r, zoom: c, scale: f, layout: u, minimum: h, maximum: p, position: v, changeZoom: m, wheel: g } = NM(n, o), w = /* @__PURE__ */ H(50), k = /* @__PURE__ */ H(!1), x = /* @__PURE__ */ H(!1), _ = /* @__PURE__ */ H(!1), z = F(() => _.value || x.value), S = F(() => !n.locked && !n.compare && ["crop", "redact"].includes(n.tool)), E = F(() => !n.locked && !n.compare && n.tool === "text"), O = F(() => u.value.dx > 0 || u.value.dy > 0), R = F(() => {
      const { x: T, y: I, width: G, height: oe } = n.selection;
      return {
        left: T * f.value + "px",
        top: I * f.value + "px",
        width: G * f.value + "px",
        height: oe * f.value + "px"
      };
    });
    function P(T) {
      const I = s.value.getBoundingClientRect();
      return {
        x: Le(Math.round((T.clientX - I.left - u.value.x) / f.value), 0, n.model.width),
        y: Le(Math.round((T.clientY - I.top - u.value.y) / f.value), 0, n.model.height)
      };
    }
    function N(T) {
      if (z.value || T.button === 1) return "pan";
      if (T.target.dataset.corner) return T.target.dataset.corner;
      if (T.target === s.value) return "pan";
      if (E.value) return "place";
      if (!S.value) return "pan";
      const I = n.selection, G = I && I.width === n.model.width && I.height === n.model.height;
      return T.target.dataset.move && !G ? "move" : "draw";
    }
    let V;
    function L(T) {
      if (V || !T.isPrimary || ![0, 1].includes(T.button)) return;
      const I = N(T);
      if (s.value.focus({ preventScroll: !0 }), I === "pan" && !O.value) return;
      s.value.setPointerCapture(T.pointerId);
      const G = P(T), oe = n.selection;
      let ie = G;
      T.target.dataset.corner && oe && (ie = { x: oe.x + (I.endsWith("w") ? oe.width : 0), y: oe.y + (I.startsWith("n") ? oe.height : 0) }), V = { kind: I, box: oe, point: G, anchor: ie, id: T.pointerId, x: T.clientX, y: T.clientY, pan: r.value }, k.value = I === "pan", I === "place" && W(T);
    }
    function W(T) {
      if (!V || V.id !== T.pointerId) return;
      if (V.kind === "pan") {
        v(V.pan.x + T.clientX - V.x, V.pan.y + T.clientY - V.y);
        return;
      }
      if (n.locked) return;
      const I = P(T);
      if (V.kind === "place")
        o("place", I);
      else if (V.kind === "move")
        o("select", ki(V.box, n.model, I.x - V.point.x, I.y - V.point.y));
      else {
        if (V.kind === "draw" && Math.abs(T.clientX - V.x) + Math.abs(T.clientY - V.y) < 3) return;
        o("select", V$(V.anchor, I, n.model, n.ratio));
      }
    }
    function B() {
      k.value = !1, V = null;
    }
    function K(T) {
      if (T.ctrlKey || T.metaKey || T.altKey) return;
      const I = T.key;
      if (I === " ") x.value = !0;
      else if (["+", "="].includes(I)) m(f.value * 1.25);
      else if (I === "-") m(f.value / 1.25);
      else if (I === "0" || I === "1") m(Number(I));
      else if (I.startsWith("Arrow")) {
        const G = T.shiftKey ? 10 : 1, oe = (I === "ArrowLeft" ? -1 : +(I === "ArrowRight")) * G, ie = (I === "ArrowUp" ? -1 : +(I === "ArrowDown")) * G;
        S.value && n.selection ? o("select", ki(n.selection, n.model, oe, ie)) : E.value ? o("place", { x: n.caption.x + oe, y: n.caption.y + ie }) : v(r.value.x - oe * 20, r.value.y - ie * 20);
      } else return;
      T.preventDefault();
    }
    return $e([() => n.tool, () => n.active, () => n.locked, () => n.compare, O], () => {
      _.value = !1, B();
    }), $e(
      () => n.compare,
      (T) => {
        !T && s.value?.querySelector(".pe-comparison")?.contains(document.activeElement) && s.value.focus({ preventScroll: !0 }), w.value = 50;
      }
    ), (T, I) => (y(), $("div", UM, [
      b("div", {
        ref_key: "surface",
        ref: s,
        class: Qe(["pe-viewport", {
          "pe-cross": S.value || E.value,
          "pe-grab": O.value && (z.value || !(S.value || E.value)),
          "pe-pan-mode": z.value,
          "pe-drag": k.value
        }]),
        tabindex: "0",
        role: "group",
        "aria-label": l(d)("Fotovoorbeeld. Gebruik plus of min om te zoomen en de pijltjestoetsen om te verplaatsen."),
        onPointerdown: Ve(L, ["prevent"]),
        onPointermove: W,
        onPointerup: B,
        onPointercancel: B,
        onLostpointercapture: B,
        onWheel: I[1] || (I[1] = Ve((...G) => l(g) && l(g)(...G), ["prevent"])),
        onKeydown: K,
        onKeyup: I[2] || (I[2] = It((G) => x.value = !1, ["space"])),
        onBlur: I[3] || (I[3] = (G) => x.value = !1)
      }, [
        b("div", {
          class: Qe(["pe-paper", { "pe-split": e.compare }]),
          style: Te([l(u).paper, { "--pe-cut": w.value + "%" }])
        }, [
          b("canvas", {
            ref_key: "canvas",
            ref: a,
            class: "pe-edited",
            style: Te(l(u).canvas),
            "aria-label": l(d)("Bewerkte foto")
          }, null, 12, KM),
          e.compare ? (y(), $("canvas", {
            key: 0,
            ref_key: "before",
            ref: i,
            class: "pe-original",
            style: Te(l(u).canvas),
            "aria-label": l(d)("Vóór kleuraanpassingen")
          }, null, 12, GM)) : A("", !0),
          e.tool === "retouch" && !e.locked && !e.compare ? (y(), se(HM, {
            key: 1,
            retouch: e.retouch,
            model: e.model,
            layout: l(u),
            scale: l(f),
            pan: z.value || k.value
          }, null, 8, ["retouch", "model", "layout", "scale", "pan"])) : A("", !0),
          S.value && e.selection && e.tool === "crop" ? (y(), $("div", XM, [
            b("span", {
              style: Te(R.value)
            }, null, 4)
          ])) : A("", !0),
          S.value && e.selection ? (y(), $("div", {
            key: 3,
            class: Qe(["pe-rect", { "pe-veil": e.tool === "redact" }]),
            style: Te(R.value),
            "data-move": "true"
          }, [
            (y(), $(Z, null, ge(["nw", "ne", "sw", "se"], (G) => b("span", {
              key: G,
              "data-corner": G
            }, null, 8, ZM)), 64))
          ], 6)) : A("", !0)
        ], 6),
        e.compare ? (y(), se(qM, {
          key: 0,
          modelValue: w.value,
          "onUpdate:modelValue": I[0] || (I[0] = (G) => w.value = G),
          layout: l(u)
        }, null, 8, ["modelValue", "layout"])) : A("", !0)
      ], 42, WM),
      b("div", YM, [
        b("div", JM, [
          D(l(Vs)),
          e.sample ? (y(), $("span", QM, M(l(d)("Voorbeeldafbeelding")), 1)) : A("", !0),
          ce(M(l(d)("{width} × {height} px", e.model)), 1)
        ]),
        b("div", {
          class: "pe-zoom",
          role: "group",
          "aria-label": l(d)("Zoomniveau")
        }, [
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(d)("Uitzoomen"),
            "aria-label": l(d)("Uitzoomen"),
            disabled: l(f) <= l(h),
            onClick: I[4] || (I[4] = (G) => l(m)(l(f) / 1.25))
          }, [
            D(l(ta))
          ], 8, t_),
          b("button", {
            type: "button",
            title: l(d)("Ware grootte"),
            onClick: I[5] || (I[5] = (G) => l(m)(1))
          }, M(Math.max(1, Math.round(l(f) * 100))) + "% ", 9, n_),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(d)("Inzoomen"),
            "aria-label": l(d)("Inzoomen"),
            disabled: l(f) >= l(p),
            onClick: I[6] || (I[6] = (G) => l(m)(l(f) * 1.25))
          }, [
            D(l(Hn))
          ], 8, o_),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(d)("Passend maken"),
            "aria-label": l(d)("Passend maken"),
            "aria-pressed": !l(c),
            onClick: I[7] || (I[7] = (G) => l(m)(0))
          }, [
            D(l(Id))
          ], 8, s_),
          O.value && (S.value || E.value || e.tool === "retouch") && !e.locked && !e.compare ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "pe-icon pe-pan",
            title: l(d)("Foto verschuiven"),
            "aria-label": l(d)("Foto verschuiven"),
            "aria-pressed": _.value,
            onClick: I[8] || (I[8] = (G) => _.value = !_.value)
          }, [
            D(l(xc))
          ], 8, a_)) : A("", !0),
          b("button", {
            class: "pe-actual",
            type: "button",
            title: l(d)("Ware grootte"),
            "aria-pressed": l(c) === 1,
            onClick: I[9] || (I[9] = (G) => l(m)(1))
          }, [
            D(l(Mc)),
            I[10] || (I[10] = ce("1:1 ", -1))
          ], 8, i_)
        ], 8, e_)
      ])
    ]));
  }
}, l_ = { class: "pe-fields" }, c_ = ["value", "min", "max", "onChange"], y0 = {
  __name: "PhotoFields",
  props: { model: { type: Object, required: !0 }, selection: Object, ratio: Number },
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      ["width", d("Breedte")],
      ["height", d("Hoogte")],
      ["x", d("Links")],
      ["y", d("Boven")]
    ], a = F(
      () => n.selection || {
        x: 0,
        y: 0,
        width: Math.ceil(n.model.width * 0.3),
        height: Math.ceil(n.model.height * 0.12)
      }
    );
    function i(c) {
      return c === "x" ? n.model.width - a.value.width : c === "y" ? n.model.height - a.value.height : c === "width" ? n.model.width - a.value.x : n.model.height - a.value.y;
    }
    function r(c, f) {
      const u = f.target.valueAsNumber;
      if (!Number.isFinite(u)) {
        f.target.value = a.value[c];
        return;
      }
      const h = B$(a.value, n.model, c, Math.round(u), n.ratio);
      f.target.value = h[c], o("select", h);
    }
    return (c, f) => (y(), $("div", l_, [
      (y(), $(Z, null, ge(s, ([u, h]) => b("label", { key: u }, [
        ce(M(h) + " ", 1),
        b("input", {
          type: "number",
          value: a.value[u],
          min: ["x", "y"].includes(u) ? 0 : 1,
          max: i(u),
          onChange: (p) => r(u, p)
        }, null, 40, c_)
      ])), 64))
    ]));
  }
}, u_ = { class: "pe-controls" }, d_ = { class: "pe-transforms" }, f_ = ["disabled", "title", "aria-label", "onClick"], h_ = { class: "pe-title" }, p_ = ["disabled"], v_ = { class: "pe-ratios" }, m_ = ["aria-pressed", "onClick"], g_ = ["aria-label"], y_ = {
  key: 3,
  class: "pe-note"
}, b_ = {
  __name: "PhotoFrame",
  props: {
    model: { type: Object, required: !0 },
    selection: Object,
    ratio: Number,
    redact: Boolean,
    canFillLast: Boolean,
    pending: Boolean
  },
  emits: ["select", "ratio", "edit", "fill"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      [jo, d("Linksom draaien"), "photo.rotate", { degrees: -90 }],
      [p8, d("Rechtsom draaien"), "photo.rotate", { degrees: 90 }],
      [P8, d("Horizontaal spiegelen"), "photo.flip", { axis: "horizontal" }],
      [L8, d("Verticaal spiegelen"), "photo.flip", { axis: "vertical" }]
    ], a = [
      [d("Vrij"), 0],
      ["1:1", 1],
      ["4:3", 4 / 3],
      ["3:2", 3 / 2],
      ["16:9", 16 / 9]
    ], i = F(
      () => n.canFillLast && !n.selection ? d("Laatste afscherming opvullen") : d("Slim vullen")
    ), r = F(() => n.model.width / n.model.height);
    function c(f) {
      o("ratio", f), f && o("select", e0(n.model, f));
    }
    return (f, u) => (y(), $("div", u_, [
      e.redact ? (y(), $(Z, { key: 0 }, [
        b("h3", null, M(l(d)("Afschermen")), 1),
        b("p", null, M(l(d)("Sleep over persoonlijke gegevens of voer hieronder de positie en afmetingen in.")), 1)
      ], 64)) : (y(), $(Z, { key: 1 }, [
        b("h3", null, M(l(d)("Bijsnijden en draaien")), 1),
        b("div", d_, [
          (y(), $(Z, null, ge(s, ([h, p, v, m]) => b("button", {
            type: "button",
            key: p,
            disabled: e.pending,
            title: p,
            "aria-label": p,
            onClick: (g) => o("edit", v, m)
          }, [
            (y(), se(Et(h)))
          ], 8, f_)), 64))
        ]),
        b("div", h_, [
          b("h4", null, M(l(d)("Verhouding")), 1),
          b("button", {
            type: "button",
            class: "pe-link",
            disabled: !e.ratio || e.ratio === 1,
            onClick: u[0] || (u[0] = (h) => c(1 / e.ratio))
          }, [
            D(l(qv)),
            ce(M(l(d)("Omdraaien")), 1)
          ], 8, p_)
        ]),
        b("div", v_, [
          (y(), $(Z, null, ge(a, ([h, p]) => b("button", {
            type: "button",
            key: h,
            "aria-pressed": e.ratio === p || e.ratio > 0 && e.ratio < 1 && 1 / e.ratio === p,
            onClick: (v) => c(p > 1 && e.ratio > 0 && e.ratio < 1 ? 1 / p : p)
          }, M(p > 1 && e.ratio > 0 && e.ratio < 1 ? h.split(":").reverse().join(":") : h), 9, m_)), 64)),
          b("button", {
            type: "button",
            onClick: u[1] || (u[1] = (h) => c(r.value))
          }, M(l(d)("Origineel")), 1)
        ]),
        b("p", null, M(l(d)("Sleep de hoeken om de uitsnede te wijzigen. Sleep binnen de selectie om deze te verplaatsen.")), 1)
      ], 64)),
      b("h4", null, M(l(d)("Selectie in pixels")), 1),
      D(y0, {
        model: e.model,
        selection: e.selection,
        ratio: e.ratio,
        onSelect: u[2] || (u[2] = (h) => o("select", h))
      }, null, 8, ["model", "selection", "ratio"]),
      e.redact ? (y(), $("button", {
        key: 2,
        type: "button",
        class: "pe-repair-link",
        "aria-label": i.value,
        onClick: u[3] || (u[3] = (h) => o("fill"))
      }, [
        D(l(pi)),
        b("span", null, [
          b("strong", null, M(i.value), 1),
          b("small", null, M(l(d)("Gebruik de achtergrond in plaats van een zwart vlak.")), 1)
        ]),
        D(l(Eo))
      ], 8, g_)) : A("", !0),
      e.redact ? (y(), $("div", y_, [
        D(l(C8)),
        b("p", null, M(l(d)(
          "Toegepaste vlakken zijn zwart in de opgeslagen kopie. Het origineel bevat nog steeds de verborgen informatie."
        )), 1)
      ])) : A("", !0)
    ]));
  }
}, w_ = { class: "pe-controls pe-touch" }, k_ = { class: "pe-title" }, x_ = ["aria-label"], $_ = ["aria-pressed", "onClick"], M_ = { class: "pe-title" }, __ = ["aria-label"], C_ = ["aria-label", "title", "aria-pressed", "disabled", "onClick"], z_ = ["aria-pressed", "disabled"], S_ = { class: "pe-title" }, E_ = ["aria-label", "min", "max", "value", "onInput"], O_ = {
  key: 1,
  class: "pe-adjacent"
}, j_ = ["checked"], A_ = {
  key: 2,
  class: "pe-coordinates"
}, L_ = { key: 1 }, T_ = {
  key: 2,
  class: "pe-effect-options"
}, P_ = ["aria-label"], I_ = ["aria-pressed", "onClick"], D_ = {
  key: 3,
  class: "pe-color"
}, R_ = ["value"], N_ = { key: 4 }, B_ = { key: 5 }, V_ = { key: 6 }, F_ = {
  key: 7,
  class: "pe-preview-row"
}, q_ = ["aria-label"], H_ = ["aria-pressed"], U_ = ["aria-pressed"], W_ = ["aria-pressed", "title", "aria-label"], K_ = {
  key: 8,
  role: "status"
}, G_ = {
  __name: "RetouchPanel",
  props: { state: { type: Object, required: !0 }, model: Object },
  setup(e) {
    const t = e, n = F(() => t.state.options), o = [
      ["box", Hd, d("Rechthoek")],
      ["lasso", y6, d("Magnetische lasso")],
      ["wand", Kd, d("Toverstaf")],
      ["brush", em, d("Penseel")]
    ], s = [
      ["replace", ms, d("Nieuwe selectie")],
      ["add", Hn, d("Toevoegen aan selectie")],
      ["subtract", ta, d("Aftrekken van selectie")]
    ], a = [
      ["heal", pi, d("Slim vullen")],
      ["erase", Nm, d("Transparant maken")],
      ["blur", Im, d("Vervagen")],
      ["mosaic", Ad, d("Mozaïek")],
      ["color", X6, d("Kleur")]
    ], i = F(
      () => ({
        box: d("Sleep een kader met een kleine marge. Tik met Toverstaf op een effen vlak om het direct te selecteren."),
        lasso: d("Volg de rand en laat los om de lus te sluiten. Zet randdetectie op nul om vrij te tekenen."),
        brush: d("Schilder over kleine vlekken. Voeg streken toe of haal ze weg met de minknop."),
        wand: d("Klik op een kleur. Verhoog de tolerantie om meer tinten mee te nemen.")
      })[n.value.mode]
    ), r = F(() => {
      const u = [], { mode: h, effect: p } = n.value;
      return h === "brush" && u.push(["size", d("Penseelgrootte"), 1, Math.min(600, Math.max(100, t.model.width))]), h === "lasso" && u.push(["snap", d("Randdetectie"), 0, 24]), h === "wand" && u.push(["tolerance", d("Tolerantie"), 0, 100]), (p === "blur" || p === "mosaic") && u.push(["strength", d(p === "blur" ? "Straal" : "Blokgrootte"), 2, 96]), u;
    });
    function c(u, h) {
      t.state.adjust(u, h);
    }
    function f() {
      t.state.toggle();
    }
    return (u, h) => (y(), $("div", w_, [
      b("div", k_, [
        b("h3", null, M(l(d)("Retoucheren")), 1),
        e.state.count && !e.state.redaction ? (y(), $("button", {
          key: 0,
          type: "button",
          class: "pe-link",
          onClick: h[0] || (h[0] = (...p) => e.state.undo && e.state.undo(...p))
        }, [
          D(l(sr)),
          ce(M(e.state.count > 1 ? l(d)("Laatste streek") : l(d)("Selectie wissen")), 1)
        ])) : A("", !0)
      ]),
      e.state.redaction ? (y(), $("p", L_, M(l(d)("Vul het zwarte vlak met kleuren uit de omgeving. Annuleren behoudt het zwarte vlak.")), 1)) : (y(), $(Z, { key: 0 }, [
        e.state.recent && !e.state.pending ? (y(), $("button", {
          key: 0,
          class: "pe-repair-link",
          type: "button",
          onClick: h[1] || (h[1] = (p) => e.state.fromRedact())
        }, [
          D(l(pi)),
          b("strong", null, M(l(d)("Laatste afscherming opvullen")), 1)
        ])) : A("", !0),
        b("div", {
          role: "group",
          "aria-label": l(d)("Selectiegereedschap"),
          class: "pe-methods"
        }, [
          (y(), $(Z, null, ge(o, ([p, v, m]) => b("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.mode === p,
            onClick: (g) => e.state.choose(p)
          }, [
            (y(), se(Et(v))),
            ce(M(m), 1)
          ], 8, $_)), 64))
        ], 8, x_),
        b("p", null, M(i.value), 1),
        b("div", M_, [
          b("div", {
            role: "group",
            "aria-label": l(d)("Selectiemodus"),
            class: "pe-switch"
          }, [
            (y(), $(Z, null, ge(s, ([p, v, m]) => b("button", {
              key: p,
              type: "button",
              "aria-label": m,
              title: m,
              "aria-pressed": n.value.operation === p,
              disabled: p === "subtract" && !e.state.count,
              onClick: (g) => e.state.operation(p)
            }, [
              (y(), se(Et(v)))
            ], 8, C_)), 64))
          ], 8, __),
          b("button", {
            type: "button",
            class: "pe-link",
            "aria-pressed": n.value.invert,
            disabled: !e.state.count,
            onClick: h[2] || (h[2] = (p) => c("invert", !n.value.invert))
          }, [
            D(l(D8)),
            ce(M(l(d)("Omkeren")), 1)
          ], 8, z_)
        ]),
        (y(!0), $(Z, null, ge(r.value, ([p, v, m, g]) => (y(), $("label", {
          key: p,
          class: "pe-amount"
        }, [
          b("span", S_, [
            b("strong", null, M(v), 1),
            b("span", null, M(n.value[p]) + M(p === "tolerance" ? "" : " px"), 1)
          ]),
          b("input", {
            "aria-label": v,
            type: "range",
            min: m,
            max: g,
            value: n.value[p],
            style: Te({ "--pe-level": (n.value[p] - m) / (g - m) * 100 + "%" }),
            onInput: (w) => c(p, w.target.valueAsNumber)
          }, null, 44, E_)
        ]))), 128)),
        n.value.mode === "wand" ? (y(), $("label", O_, [
          b("input", {
            type: "checkbox",
            checked: n.value.connected,
            onChange: h[3] || (h[3] = (p) => c("connected", p.target.checked))
          }, null, 40, j_),
          ce(M(l(d)("Alleen aaneengesloten pixels")), 1)
        ])) : A("", !0),
        n.value.mode === "box" && (!e.state.count || e.state.bounds) && !n.value.invert ? (y(), $("details", A_, [
          b("summary", null, [
            ce(M(l(d)("Selectie in pixels")), 1),
            D(l(er))
          ]),
          D(y0, {
            model: e.model,
            selection: e.state.bounds,
            ratio: 0,
            onSelect: e.state.select
          }, null, 8, ["model", "selection", "onSelect"])
        ])) : A("", !0)
      ], 64)),
      e.state.redaction ? A("", !0) : (y(), $("div", T_, [
        b("h4", null, M(l(d)("Bewerking")), 1),
        b("div", {
          role: "group",
          class: "pe-effects",
          "aria-label": l(d)("Bewerking")
        }, [
          (y(), $(Z, null, ge(a, ([p, v, m]) => b("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.effect === p,
            onClick: (g) => c("effect", p)
          }, [
            (y(), se(Et(v))),
            ce(M(m), 1)
          ], 8, I_)), 64))
        ], 8, P_)
      ])),
      n.value.effect === "color" ? (y(), $("label", D_, [
        ce(M(l(d)("Vulkleur")) + " ", 1),
        b("input", {
          type: "color",
          value: n.value.color,
          onInput: h[4] || (h[4] = (p) => c("color", p.target.value))
        }, null, 40, R_),
        ce(M(n.value.color.toUpperCase()), 1)
      ])) : A("", !0),
      n.value.effect === "heal" ? (y(), $("p", N_, M(l(d)("De omgeving vult je selectie automatisch op. Dit werkt het best op een rustige achtergrond.")), 1)) : n.value.effect === "erase" ? (y(), $("p", B_, M(l(d)("Wissen maakt de selectie transparant. Gebruik Omkeren om alleen het onderwerp te behouden.")), 1)) : n.value.effect !== "color" ? (y(), $("p", V_, M(l(d)("Gebruik Afschermen voor vertrouwelijke gegevens.")), 1)) : A("", !0),
      e.state.result ? (y(), $("div", F_, [
        b("div", {
          class: "pe-switch",
          role: "group",
          "aria-label": l(d)("Voorvertoning")
        }, [
          b("button", {
            type: "button",
            "aria-pressed": e.state.before,
            onClick: h[5] || (h[5] = (p) => e.state.show(!0))
          }, M(l(d)("Voor")), 9, H_),
          b("button", {
            type: "button",
            "aria-pressed": !e.state.before,
            onClick: h[6] || (h[6] = (p) => e.state.show(!1))
          }, M(l(d)("Na")), 9, U_)
        ], 8, q_),
        b("button", {
          class: "pe-icon",
          type: "button",
          "aria-pressed": !e.state.undecorated,
          title: l(d)("Selectierand tonen"),
          "aria-label": l(d)("Selectierand tonen"),
          onClick: f
        }, [
          e.state.undecorated ? (y(), se(l(Sd), { key: 0 })) : (y(), se(l(Ed), { key: 1 }))
        ], 8, W_)
      ])) : A("", !0),
      e.state.working ? (y(), $("p", K_, M(l(d)("Voorbeeld maken…")), 1)) : A("", !0)
    ]));
  }
}, X_ = { class: "pe-controls" }, Z_ = { class: "pe-title" }, Y_ = ["disabled"], J_ = ["aria-label"], Q_ = { class: "pe-section-heading" }, eC = ["aria-expanded", "onClick"], tC = ["title"], nC = { class: "pe-line" }, oC = ["aria-label", "title", "onClick"], sC = ["aria-label", "value", "onChange"], aC = ["aria-label", "value", "onDblclick", "onInput"], iC = {
  __name: "PhotoAdjust",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit", "end"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      {
        name: d("Licht"),
        icon: H8,
        controls: [
          ["exposure", d("Belichting")],
          ["contrast", d("Contrast")],
          ["highlights", d("Hooglichten")],
          ["shadows", d("Schaduwen")]
        ]
      },
      {
        name: d("Kleur"),
        icon: Dd,
        controls: [
          ["saturation", d("Verzadiging")],
          ["warmth", d("Warmte")]
        ]
      }
    ], a = F(() => Object.values(n.model.adjustments).some(Boolean)), i = /* @__PURE__ */ H([!0, !0]), r = /* @__PURE__ */ H(null), c = {}, f = /* @__PURE__ */ H(null), u = /* @__PURE__ */ H(""), h = (E) => Object.entries(E).every(([O, R]) => n.model.adjustments[O] === R), p = F(() => f.value && h(f.value));
    function v() {
      i.value[0] = !0;
      try {
        const E = c0(l0(n.image, n.model));
        if (f.value = E, !E) {
          u.value = d("Er zijn geen geschikte pixels voor automatische aanpassing.");
          return;
        }
        u.value = h(E) ? d("Het licht is al in balans.") : d("Het licht is automatisch aangepast."), o("edit", "photo.adjust", E);
      } catch {
        u.value = d("De voorvertoning kon niet worden getekend.");
      }
    }
    function m(E) {
      o("edit", "photo.adjust", { [E]: 0 }), c[E]?.focus({ preventScroll: !0 });
    }
    const g = _i();
    function w() {
      const E = Array.from({ length: 3 }, () => new Uint32Array(128)), { width: O, height: R } = ws(256, 144, n.model.width / n.model.height), P = document.createElement("canvas"), N = g(P, n.image, n.model, { width: O, height: R }), { data: V } = N.getImageData(0, 0, O, R);
      for (let L = 0; L < V.length; L += 4)
        if (V[L + 3])
          for (let W = 0; W < 3; W++) E[W][V[L + W] >> 1]++;
      return P.width = 0, E;
    }
    function k() {
      if (!r.value?.clientWidth) return;
      const E = r.value.getContext("2d");
      E.clearRect(0, 0, 512, 100);
      const O = w(), R = Math.max(1, ...O.map((N) => Math.max(...N))), P = ["#ed525d", "#30dc93", "#3c8aff"];
      E.globalCompositeOperation = "screen", O.forEach((N, V) => {
        E.beginPath(), E.moveTo(0, 100);
        for (let L = 0; L < 128; L++) E.lineTo(L * 4 + 2, 100 - 94 * Math.sqrt(N[L] / R));
        E.lineTo(512, 100), E.fillStyle = P[V] + "a4", E.fill(), E.strokeStyle = P[V] + "ac", E.lineWidth = 1.6, E.stroke();
      });
    }
    let x = 0;
    function _() {
      cancelAnimationFrame(x), x = requestAnimationFrame(k);
    }
    let z;
    at(() => {
      z = new ResizeObserver(_), z.observe(r.value);
    }), $e(
      () => n.model,
      (E, O) => {
        (E.layers !== O.layers || E.matrix !== O.matrix || E.width !== O.width || E.height !== O.height) && (f.value = null), p.value || (u.value = ""), _();
      }
    ), ot(() => {
      z?.disconnect(), cancelAnimationFrame(x);
    });
    function S(E, O, R = null) {
      const P = Le(Math.round(O.target.valueAsNumber || 0), -100, 100);
      O.target.value = P, o("edit", "photo.adjust", { [E]: P }, R);
    }
    return (E, O) => (y(), $("div", X_, [
      b("div", Z_, [
        b("h3", null, M(l(d)("Aanpassingen")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: !a.value,
          onClick: O[0] || (O[0] = (R) => o("edit", "photo.adjust", l(Gc)))
        }, [
          D(l(jo)),
          ce(M(l(d)("Herstellen")), 1)
        ], 8, Y_)
      ]),
      b("canvas", {
        class: "pe-histogram",
        ref_key: "histogram",
        ref: r,
        width: "512",
        height: "100",
        "aria-label": l(d)("Histogram van rood, groen en blauw")
      }, null, 8, J_),
      (y(), $(Z, null, ge(s, (R, P) => b("div", {
        class: "pe-group",
        key: R.name
      }, [
        b("div", Q_, [
          b("button", {
            type: "button",
            class: "pe-section",
            "aria-expanded": i.value[P],
            onClick: (N) => i.value[P] = !i.value[P]
          }, [
            (y(), se(Et(R.icon))),
            ce(M(R.name), 1),
            D(l(er))
          ], 8, eC),
          P === 0 ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "pe-auto",
            title: l(d)("Belichting, contrast, hooglichten en schaduwen automatisch aanpassen"),
            onClick: v
          }, [
            p.value ? (y(), se(l(Qi), { key: 0 })) : (y(), se(l(Kd), { key: 1 })),
            ce(M(l(d)("Licht automatisch aanpassen")), 1)
          ], 8, tC)) : A("", !0)
        ]),
        P === 0 ? (y(), $("p", {
          key: 0,
          role: "status",
          class: Qe(["pe-feedback", { "pe-quiet": p.value }])
        }, M(u.value), 3)) : A("", !0),
        (y(!0), $(Z, null, ge(R.controls, ([N, V]) => Pt((y(), $("div", {
          key: N,
          class: "pe-control"
        }, [
          b("div", nC, [
            b("span", null, M(V), 1),
            e.model.adjustments[N] ? (y(), $("button", {
              key: 0,
              type: "button",
              class: "pe-reset",
              "aria-label": l(d)("{name} herstellen", { name: V }),
              title: l(d)("{name} herstellen", { name: V }),
              onClick: (L) => m(N)
            }, [
              D(l(jo))
            ], 8, oC)) : A("", !0),
            b("input", {
              type: "number",
              min: "-100",
              max: "100",
              "aria-label": l(d)("Waarde voor {name}", { name: V }),
              value: e.model.adjustments[N],
              onChange: (L) => S(N, L)
            }, null, 40, sC)
          ]),
          b("input", {
            type: "range",
            ref_for: !0,
            ref: (L) => c[N] = L,
            min: "-100",
            max: "100",
            class: Qe("pe-" + N),
            "aria-label": V,
            style: Te({ "--pe-level": 50 + e.model.adjustments[N] / 2 + "%" }),
            value: e.model.adjustments[N],
            onDblclick: (L) => o("edit", "photo.adjust", { [N]: 0 }),
            onInput: (L) => S(N, L, N),
            onChange: O[1] || (O[1] = (L) => o("end")),
            onBlur: O[2] || (O[2] = (L) => o("end"))
          }, null, 46, aC)
        ])), [
          [Ql, i.value[P]]
        ])), 128))
      ])), 64))
    ]));
  }
}, rC = { class: "pe-controls" }, lC = { class: "pe-filters" }, cC = ["aria-pressed", "onClick"], uC = {
  __name: "PhotoFilters",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = {
      original: d("Origineel"),
      vivid: d("Levendig"),
      warm: d("Warm"),
      cool: d("Koel"),
      mono: d("Zwart-wit"),
      fade: d("Mat")
    }, a = {}, i = _i();
    function r() {
      const c = e0(n.model, 1.5);
      for (const f of El)
        i(a[f], n.image, { ...n.model, filter: f }, { width: 270, height: 180, area: c });
    }
    return at(r), $e(() => n.model, r, { flush: "post" }), (c, f) => (y(), $("div", rC, [
      b("h3", null, M(l(d)("Filters")), 1),
      b("div", lC, [
        (y(!0), $(Z, null, ge(l(El), (u) => (y(), $("button", {
          type: "button",
          key: u,
          "aria-pressed": e.model.filter === u,
          onClick: (h) => o("edit", "photo.filter", { name: u })
        }, [
          b("canvas", {
            ref_for: !0,
            ref: (h) => a[u] = h,
            "aria-hidden": "true"
          }, null, 512),
          b("span", null, M(s[u]), 1),
          e.model.filter === u ? (y(), se(l(Qi), { key: 0 })) : A("", !0)
        ], 8, cC))), 128))
      ])
    ]));
  }
}, dC = { class: "pe-controls" }, fC = ["maxlength", "value", "placeholder"], hC = { class: "pe-colors" }, pC = ["aria-pressed", "onClick"], vC = { class: "pe-fields" }, mC = ["value", "min", "max", "onChange"], gC = ["aria-label", "value"], yC = {
  __name: "PhotoText",
  props: { model: { type: Object, required: !0 }, caption: { type: Object, required: !0 } },
  emits: ["caption"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = F(() => ({
      x: n.model.width - 1,
      y: n.model.height - n.caption.size,
      size: Math.min(n.model.height, 2048),
      opacity: 100
    })), a = [
      ["#ffffff", d("Wit")],
      ["#000000", d("Zwart")]
    ], i = [
      ["x", d("Links")],
      ["y", d("Boven")],
      ["size", d("Grootte")],
      ["opacity", d("Dekking (%)")]
    ];
    function r(f, u) {
      const h = { ...n.caption, [f]: u };
      h.y = Math.min(n.model.height - h.size, h.y), o("caption", h);
    }
    function c(f, u) {
      const h = u.target.valueAsNumber, p = ["size", "opacity"].includes(f) ? 1 : 0, v = Number.isFinite(h) ? Le(Math.round(h), p, s.value[f]) : n.caption[f];
      u.target.value = v, r(f, v);
    }
    return (f, u) => (y(), $("div", dC, [
      b("h3", null, M(l(d)("Tekst en watermerk")), 1),
      b("label", null, [
        ce(M(l(d)("Tekst")) + " ", 1),
        b("input", {
          type: "text",
          maxlength: l(o0),
          value: e.caption.text,
          autocomplete: "off",
          spellcheck: "false",
          placeholder: l(d)("Bijschrift of naam"),
          onInput: u[0] || (u[0] = (h) => r("text", h.target.value))
        }, null, 40, fC)
      ]),
      b("div", hC, [
        (y(), $(Z, null, ge(a, ([h, p]) => b("button", {
          type: "button",
          key: h,
          "aria-pressed": e.caption.color === h,
          onClick: (v) => r("color", h)
        }, [
          b("span", {
            style: Te({ background: h })
          }, null, 4),
          ce(M(p), 1)
        ], 8, pC)), 64))
      ]),
      b("div", vC, [
        (y(), $(Z, null, ge(i, ([h, p]) => b("label", { key: h }, [
          ce(M(p) + " ", 1),
          b("input", {
            type: "number",
            value: e.caption[h],
            min: ["x", "y"].includes(h) ? 0 : 1,
            max: s.value[h],
            onChange: (v) => c(h, v)
          }, null, 40, mC)
        ])), 64))
      ]),
      b("input", {
        type: "range",
        min: "1",
        max: "100",
        "aria-label": l(d)("Dekking (%)"),
        value: e.caption.opacity,
        style: Te({ "--pe-level": e.caption.opacity + "%" }),
        onInput: u[1] || (u[1] = (h) => c("opacity", h))
      }, null, 44, gC),
      b("p", null, M(l(d)("Klik of sleep op de foto om de tekst te plaatsen. Lange regels worden smaller gemaakt.")), 1)
    ]));
  }
}, bC = { class: "pe-controls" }, wC = { class: "pe-formats" }, kC = ["aria-pressed", "onClick"], xC = {
  key: 0,
  class: "pe-control"
}, $C = { class: "pe-line" }, MC = ["value", "aria-label"], _C = { key: 1 }, CC = { class: "pe-title" }, zC = ["disabled"], SC = { class: "pe-fields" }, EC = ["max", "value"], OC = ["max", "value"], jC = { class: "pe-formats" }, AC = ["aria-pressed", "onClick"], LC = { class: "pe-note" }, TC = { class: "pe-filename" }, PC = {
  __name: "PhotoExport",
  props: { model: { type: Object, required: !0 }, filename: String, busy: Boolean },
  emits: ["download"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"), a = [
      ["image/png", "PNG", "png"],
      ["image/jpeg", "JPEG", "jpg"],
      ...s ? [["image/webp", "WebP", "webp"]] : []
    ], i = /* @__PURE__ */ H("image/png"), r = /* @__PURE__ */ H(92), c = /* @__PURE__ */ H(n.model.width), f = /* @__PURE__ */ H(n.model.height), u = F(() => {
      const g = (n.filename || "").replace(/\.(png|jpe?g|webp)$/i, "").replace(/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "").trim(), w = a.find(([k]) => i.value === k)[2];
      return (g || d("Foto")) + "." + w;
    });
    function h(g, w) {
      const k = ws(g, w, n.model.width / n.model.height);
      c.value = k.width, f.value = k.height;
    }
    function p(g, w) {
      const k = w ? n.model.width : n.model.height, x = Le(Math.round(g.target.valueAsNumber || k), 1, k);
      h(w ? x : n.model.width, w ? n.model.height : x), g.target.value = w ? c.value : f.value;
    }
    function v() {
      h(n.model.width, n.model.height);
    }
    $e([() => n.model.width, () => n.model.height], v);
    function m() {
      o(
        "download",
        { type: i.value, width: c.value, height: f.value, quality: r.value / 100 },
        u.value
      );
    }
    return (g, w) => (y(), $("div", bC, [
      b("h3", null, M(l(d)("Downloaden")), 1),
      b("div", wC, [
        (y(), $(Z, null, ge(a, ([k, x]) => b("button", {
          type: "button",
          key: k,
          "aria-pressed": i.value === k,
          onClick: (_) => i.value = k
        }, M(x), 9, kC)), 64))
      ]),
      i.value !== "image/png" ? (y(), $("div", xC, [
        b("div", $C, [
          b("span", null, M(l(d)("Kwaliteit")), 1),
          b("span", null, M(r.value) + "%", 1)
        ]),
        b("input", {
          type: "range",
          min: "10",
          max: "100",
          value: r.value,
          "aria-label": l(d)("Kwaliteit"),
          style: Te({ "--pe-level": (r.value - 10) / 0.9 + "%" }),
          onInput: w[0] || (w[0] = (k) => r.value = k.target.valueAsNumber)
        }, null, 44, MC)
      ])) : A("", !0),
      i.value === "image/jpeg" ? (y(), $("p", _C, M(l(d)("Transparante delen krijgen een witte achtergrond.")), 1)) : A("", !0),
      b("div", CC, [
        b("h4", null, M(l(d)("Afmetingen in pixels")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: c.value === e.model.width && f.value === e.model.height,
          onClick: v
        }, M(l(d)("Origineel")), 9, zC)
      ]),
      b("div", SC, [
        b("label", null, [
          ce(M(l(d)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.width,
            value: c.value,
            onChange: w[1] || (w[1] = (k) => p(k, !0))
          }, null, 40, EC)
        ]),
        b("label", null, [
          ce(M(l(d)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.height,
            value: f.value,
            onChange: w[2] || (w[2] = (k) => p(k, !1))
          }, null, 40, OC)
        ])
      ]),
      b("div", jC, [
        (y(), $(Z, null, ge([1, 0.75, 0.5, 0.25], (k) => b("button", {
          type: "button",
          key: k,
          "aria-pressed": c.value === Math.max(1, Math.round(e.model.width * k)) && f.value === Math.max(1, Math.round(e.model.height * k)),
          onClick: (x) => h(Math.max(1, Math.round(e.model.width * k)), Math.max(1, Math.round(e.model.height * k)))
        }, M(k * 100) + "% ", 9, AC)), 64))
      ]),
      b("div", LC, [
        D(l(xa)),
        b("p", null, M(l(d)(
          "De download bevat geen originele cameragegevens of gps-locatie. Opslaan in Nextcloud maakt een PNG op volledige grootte."
        )), 1)
      ]),
      b("button", {
        class: "pe-primary",
        type: "button",
        onClick: m
      }, [
        D(l(Oo)),
        ce(M(e.busy ? l(d)("Bezig met exporteren…") : l(d)("Bestand downloaden")), 1)
      ]),
      b("p", TC, M(u.value), 1)
    ]));
  }
}, IC = ["aria-label"], DC = {
  key: 0,
  class: "pe-loading",
  role: "status"
}, RC = {
  key: 0,
  class: "pe-top"
}, NC = { class: "pe-group-actions" }, BC = ["disabled", "title", "aria-label"], VC = ["disabled", "title", "aria-label"], FC = ["disabled", "title", "aria-label"], qC = { class: "pe-group-actions" }, HC = ["disabled", "aria-pressed", "title"], UC = ["disabled", "aria-pressed"], WC = {
  key: 1,
  class: "pe-inspector"
}, KC = ["aria-label"], GC = ["title", "aria-label", "disabled", "aria-pressed", "onClick"], XC = ["disabled"], ZC = {
  key: 0,
  class: "pe-alert",
  role: "alert"
}, YC = ["aria-label"], JC = {
  key: 0,
  class: "pe-apply"
}, QC = ["disabled"], ez = ["disabled"], tz = {
  __name: "PhotoEditor",
  props: { active: Boolean, source: Blob, filename: String, readOnly: Boolean },
  emits: ["dirty", "ready", "error"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, {
      image: a,
      model: i,
      preview: r,
      message: c,
      status: f,
      history: u,
      tool: h,
      compare: p,
      busy: v,
      locked: m,
      pending: g,
      ratio: w,
      retouch: k,
      selection: x,
      caption: _,
      apply: z,
      cancel: S,
      select: E,
      switchTool: O,
      saved: R,
      context: P,
      execute: N,
      edit: V,
      serialize: L
    } = DM(o, s);
    t({ saved: R, context: P, execute: N, serialize: () => L() });
    const W = [
      ["adjust", O8, d("Aanpassen")],
      ["filters", Dd, d("Filters")],
      ["crop", jm, d("Bijsnijden")],
      ["retouch", pi, d("Retouche")],
      ["text", Wd, d("Tekst")],
      ["redact", S8, d("Afschermen")]
    ], B = {
      heal: d("Slim vullen toepassen"),
      erase: d("Selectie wissen uit foto"),
      blur: d("Selectie vervagen"),
      mosaic: d("Selectie pixeleren"),
      color: d("Vullen met kleur")
    }, K = {
      get retouch() {
        return B[k.options.effect];
      },
      crop: d("Bijsnijden"),
      text: d("Tekst toevoegen"),
      redact: d("Afschermen")
    }, T = F(() => Object.hasOwn(K, h.value)), I = /* @__PURE__ */ H(null), G = F(() => h.value === "retouch" && (!k.result || k.before || k.drawing));
    function oe() {
      g.value ? h.value === "retouch" && !k.redaction ? k.undo() : S() : V("photo.undo");
    }
    function ie() {
      p.value = !1, k.fromRedact(x.value);
    }
    $e(h, () => I.value?.scrollTo(0, 0), { flush: "post" }), $e(
      c,
      (J) => {
        J && I.value?.scrollTo(0, 0);
      },
      { flush: "post" }
    );
    function ne({ x: J, y: le }) {
      _.value = {
        ..._.value,
        x: Le(J, 0, i.value.width - 1),
        y: Le(le, 0, i.value.height - _.value.size)
      };
    }
    function ve(J, le) {
      le !== "enter" && !(le === "s" && (J.ctrlKey || J.metaKey)) || (J.target.blur(), le === "enter" && (J.preventDefault(), J.target.focus({ preventScroll: !0 })));
    }
    function we(J, le) {
      if (le === "enter" && h.value === "retouch" && g.value && !G.value && J.target.matches(".pe-viewport"))
        return z(), !0;
      if (le !== "escape") return !1;
      if (p.value) p.value = !1;
      else if (g.value) S();
      else return !1;
      return !0;
    }
    function re(J) {
      if (m.value || !i.value || J.isComposing || J.defaultPrevented) return;
      const le = J.key.toLowerCase();
      if (J.target.type === "number" && ve(J, le), we(J, le)) {
        J.preventDefault();
        return;
      }
      if (J.target.closest("input:not([type=range]),textarea,select,[contenteditable=true]")) return;
      if (le === "b" && !J.altKey && !J.metaKey && !J.ctrlKey && !J.repeat && !g.value && Io(i.value)) {
        p.value = !p.value, J.preventDefault();
        return;
      }
      if (!(J.ctrlKey || J.metaKey) || J.altKey || !["y", "z"].includes(le)) return;
      J.preventDefault(), J.stopPropagation();
      const q = le === "y" || J.shiftKey;
      if (g.value) {
        q || oe();
        return;
      }
      V(q ? "photo.redo" : "photo.undo");
    }
    async function fe(J, le) {
      c.value = "";
      try {
        const q = await L(J);
        if (!o.active || o.readOnly) return;
        const de = document.createElement("a");
        de.href = URL.createObjectURL(q), de.download = le, de.click(), setTimeout(() => URL.revokeObjectURL(de.href), 3e4);
      } catch (q) {
        c.value = q.message;
      }
    }
    return (J, le) => (y(), $("div", {
      class: "pe-editor",
      "aria-label": l(d)("Fotobewerker"),
      role: "region",
      onKeydown: re
    }, [
      l(i) ? (y(), $("div", {
        key: 1,
        class: Qe(["pe-layout", { "pe-view-only": e.readOnly }])
      }, [
        e.readOnly ? A("", !0) : (y(), $("div", RC, [
          b("div", NC, [
            b("button", {
              type: "button",
              disabled: l(m) || !l(g) && !l(f).canUndo,
              class: "pe-icon",
              title: l(d)("Ongedaan maken"),
              "aria-label": l(d)("Ongedaan maken"),
              onClick: oe
            }, [
              D(l(sr))
            ], 8, BC),
            b("button", {
              type: "button",
              disabled: l(m) || l(g) || !l(f).canRedo,
              class: "pe-icon",
              title: l(d)("Opnieuw uitvoeren"),
              "aria-label": l(d)("Opnieuw uitvoeren"),
              onClick: le[0] || (le[0] = (q) => l(V)("photo.redo"))
            }, [
              D(l($c))
            ], 8, VC),
            b("button", {
              type: "button",
              disabled: l(m) || l(g) || !l(f).changed,
              title: l(d)("Alle bewerkingen herstellen"),
              "aria-label": l(d)("Alle bewerkingen herstellen"),
              onClick: le[1] || (le[1] = (q) => l(V)("photo.reset"))
            }, [
              D(l(jo)),
              b("span", null, M(l(d)("Herstellen")), 1)
            ], 8, FC)
          ]),
          b("div", qC, [
            b("button", {
              type: "button",
              disabled: l(m) || l(g) || !l(Io)(l(i)),
              "aria-pressed": l(p),
              title: l(d)("Vergelijk kleuren met behoud van uitsnede en afschermingen"),
              onClick: le[2] || (le[2] = (q) => p.value = !l(p))
            }, [
              D(l(_d)),
              ce(M(l(d)("Vergelijken")), 1)
            ], 8, HC),
            b("button", {
              type: "button",
              class: "pe-secondary",
              disabled: l(m),
              "aria-pressed": l(h) === "export",
              onClick: le[3] || (le[3] = (q) => l(O)(l(h) === "export" ? "adjust" : "export"))
            }, [
              D(l(Oo)),
              ce(M(l(d)("Exporteren")), 1)
            ], 8, UC)
          ])
        ])),
        D(r_, {
          image: l(a),
          model: l(r),
          sample: !e.source,
          active: e.active,
          locked: l(m),
          compare: l(p),
          tool: l(h),
          selection: l(x),
          ratio: l(w),
          retouch: l(k),
          caption: l(_),
          onSelect: l(E),
          onPlace: ne,
          onError: le[4] || (le[4] = (q) => c.value = q)
        }, null, 8, ["image", "model", "sample", "active", "locked", "compare", "tool", "selection", "ratio", "retouch", "caption", "onSelect"]),
        e.readOnly ? A("", !0) : (y(), $("div", WC, [
          b("div", {
            class: "pe-tools",
            role: "group",
            "aria-label": l(d)("Fotogereedschap")
          }, [
            (y(), $(Z, null, ge(W, ([q, de, pe]) => b("button", {
              type: "button",
              key: q,
              title: pe,
              "aria-label": pe,
              disabled: l(m),
              "aria-pressed": l(h) === q,
              onClick: (C) => l(O)(q)
            }, [
              (y(), se(Et(de))),
              b("span", null, M(pe), 1)
            ], 8, GC)), 64))
          ], 8, KC),
          b("fieldset", {
            class: "pe-panel",
            ref_key: "panel",
            ref: I,
            disabled: l(m)
          }, [
            l(c) ? (y(), $("div", ZC, [
              b("span", null, M(l(c)), 1),
              b("button", {
                type: "button",
                class: "pe-icon",
                "aria-label": l(d)("Sluiten"),
                onClick: le[5] || (le[5] = (q) => c.value = "")
              }, [
                D(l(_t))
              ], 8, YC)
            ])) : A("", !0),
            l(h) === "adjust" ? (y(), se(iC, {
              key: 1,
              model: l(i),
              image: l(a),
              onEdit: l(V),
              onEnd: le[6] || (le[6] = (q) => l(u).end())
            }, null, 8, ["model", "image", "onEdit"])) : l(h) === "filters" ? (y(), se(uC, {
              key: 2,
              model: l(i),
              image: l(a),
              onEdit: l(V)
            }, null, 8, ["model", "image", "onEdit"])) : l(h) === "retouch" ? (y(), se(G_, {
              key: 3,
              model: l(i),
              state: l(k)
            }, null, 8, ["model", "state"])) : l(h) === "crop" || l(h) === "redact" ? (y(), se(b_, {
              key: 4,
              selection: l(x),
              ratio: l(w),
              model: l(i),
              pending: l(g),
              redact: l(h) === "redact",
              "can-fill-last": !!l(k).recent,
              onFill: ie,
              onSelect: l(E),
              onRatio: le[7] || (le[7] = (q) => w.value = q),
              onEdit: l(V)
            }, null, 8, ["selection", "ratio", "model", "pending", "redact", "can-fill-last", "onSelect", "onEdit"])) : l(h) === "text" ? (y(), se(yC, {
              key: 5,
              model: l(i),
              caption: l(_),
              onCaption: le[8] || (le[8] = (q) => _.value = q)
            }, null, 8, ["model", "caption"])) : (y(), se(PC, {
              key: 6,
              model: l(i),
              filename: e.filename,
              busy: l(v),
              onDownload: fe
            }, null, 8, ["model", "filename", "busy"]))
          ], 8, XC),
          T.value ? (y(), $("div", JC, [
            b("button", {
              type: "button",
              disabled: l(m),
              onClick: le[9] || (le[9] = (q) => l(g) ? l(S)() : l(O)("adjust"))
            }, M(l(d)("Annuleren")), 9, QC),
            b("button", {
              type: "button",
              class: "pe-primary",
              disabled: l(m) || !l(g) || G.value,
              onClick: le[10] || (le[10] = (...q) => l(z) && l(z)(...q))
            }, [
              D(l(Qi)),
              ce(M(K[l(h)]), 1)
            ], 8, ez)
          ])) : A("", !0)
        ]))
      ], 2)) : (y(), $("div", DC, M(l(c) || l(d)("Foto laden…")), 1))
    ], 40, IC));
  }
}, wt = {
  select: { label: d("Selecteren"), key: "V", icon: or },
  hand: { label: d("Verschuiven"), key: "H", icon: xc },
  note: { label: d("Plaknotitie"), key: "N", icon: F8 },
  text: { label: d("Tekst"), key: "T", icon: Wd },
  rectangle: { label: d("Rechthoek"), key: "R", icon: ms },
  ellipse: { label: d("Ellips"), key: "O", icon: vm },
  diamond: { label: d("Ruit"), key: "D", icon: Lm },
  arrow: { label: d("Pijl"), key: "A", icon: Ji },
  pen: { label: d("Pen"), key: "P", icon: s8 },
  comment: { label: d("Opmerking"), key: "C", icon: ul },
  frame: { label: d("Kader"), key: "F", icon: tr }
}, Wr = ["rectangle", "ellipse", "diamond"], nz = [
  ["Ctrl / ⌘ + Z", d("Ongedaan maken")],
  ["Ctrl / ⌘ + Shift + Z", d("Opnieuw uitvoeren")],
  ["Ctrl / ⌘ + D", d("Dupliceren")],
  ["Ctrl / ⌘ + A", d("Alles selecteren")],
  ["Ctrl / ⌘ + F", d("Zoeken op bord")],
  ["Shift + 1", d("Alles in beeld")],
  ["Shift + 2", d("Inzoomen op selectie")],
  [d("Spatie + slepen"), d("Verschuiven")],
  [d("Shift + klik"), d("Meer objecten selecteren")],
  ["Enter", d("Tekst bewerken of object plaatsen")],
  ["Ctrl / ⌘ + Enter", d("Tekst opslaan")],
  ["Esc", d("Annuleren")]
];
function Ci(e, t, n) {
  e.select([]), e.tool.value = n, t.stage.value.focus({ preventScroll: !0 });
}
function oz(e, t, n, o, s, a) {
  const i = () => t.selected.value.length > 0;
  function r(p, v) {
    const m = {
      z: () => !e.readOnly && t.reverse(v.shiftKey),
      y: () => !e.readOnly && t.reverse(!0),
      d: () => !e.readOnly && i() && s.run("duplicate"),
      a: () => t.select(t.sorted.value),
      f: () => {
        t.panel.value = "find";
      }
    };
    return Object.hasOwn(m, p) ? m[p] : null;
  }
  function c() {
    const p = t.tool.value;
    if (p === "comment") {
      a.place({ x: n.camera.x, y: n.camera.y });
      return;
    }
    ["select", "hand", "pen"].includes(p) ? t.selected.value.length === 1 && t.edit(t.selected.value[0]) : t.create(p);
  }
  function f() {
    o.cancel(), t.panel.value ? t.panel.value = "" : t.draft.value ? t.draft.value = null : t.select([]), n.stage.value.focus({ preventScroll: !0 });
  }
  function u(p, v) {
    const m = v ? 10 : 1, g = (+(p === "arrowright") - +(p === "arrowleft")) * m, w = (+(p === "arrowdown") - +(p === "arrowup")) * m;
    if (i() && !e.readOnly) s.shift(g, w);
    else {
      const k = n.middle();
      n.place(n.camera, { x: k.x - g * 40, y: k.y - w * 40 });
    }
  }
  function h(p) {
    const v = p.key.toLowerCase();
    if (v === "escape") return f;
    if (p.ctrlKey || p.metaKey) return r(v, p);
    if (p.target !== n.stage.value || p.altKey || t.draft.value) return null;
    if (v === " ")
      return () => {
        o.space.value = !0;
      };
    if (v === "?")
      return () => {
        t.panel.value = "shortcuts";
      };
    if (v === "+" || v === "=") return () => n.zoom(n.camera.zoom * 1.25);
    if (v === "-") return () => n.zoom(n.camera.zoom / 1.25);
    if (v === "0") return () => n.zoom(1);
    if (p.shiftKey && p.code === "Digit1") return () => n.fit(t.sorted.value);
    if (p.shiftKey && p.code === "Digit2" && i())
      return () => n.fit(t.displayedSelection.value, 2, "selection");
    if (v.startsWith("arrow")) return () => u(v, p.shiftKey);
    if (v === "enter") return c;
    if (e.readOnly && !["h", "v"].includes(v)) return null;
    if (["delete", "backspace"].includes(v) && i()) return () => s.run("delete");
    const m = Object.keys(wt).find((g) => wt[g].key.toLowerCase() === v);
    if (m) return () => Ci(t, n, m);
  }
  return (p) => {
    if (!e.active || !t.ready.value || p.isComposing || p.target.matches("input,textarea,select") && p.key !== "Escape") return;
    const v = h(p);
    v && (p.preventDefault(), p.stopPropagation(), t.safely(v));
  };
}
function sz() {
  const e = /* @__PURE__ */ H(null), t = /* @__PURE__ */ ro({ width: 0, height: 0 }), n = /* @__PURE__ */ ro({ x: 0, y: 0, zoom: 1 }), o = () => ({ x: t.width / 2, y: t.height / 2 }), s = (w) => {
    const k = e.value.getBoundingClientRect();
    return { x: w.clientX - k.left, y: w.clientY - k.top };
  }, a = (w) => ({
    x: Tt(n.x + (w.x - t.width / 2) / n.zoom),
    y: Tt(n.y + (w.y - t.height / 2) / n.zoom)
  }), i = (w) => ({
    x: t.width / 2 + (w.x - n.x) * n.zoom,
    y: t.height / 2 + (w.y - n.y) * n.zoom
  }), r = F(() => {
    const w = i({ x: 0, y: 0 });
    return "translate(" + [w.x, w.y] + ") scale(" + n.zoom + ")";
  }), c = F(() => {
    const w = i({ x: 0, y: 0 });
    let k = 24 * n.zoom;
    for (; k < 16; ) k *= 2;
    for (; k > 36; ) k /= 2;
    return {
      backgroundSize: k + "px " + k + "px",
      backgroundPosition: w.x - k / 2 + "px " + (w.y - k / 2) + "px"
    };
  }), f = F(() => {
    const w = (t.width + 140) / n.zoom, k = (t.height + 140) / n.zoom;
    return { x: n.x - w / 2, y: n.y - k / 2, w, h: k };
  });
  function u(w, k, x = n.zoom) {
    n.zoom = tt(x, 5e-5, 5), n.x = Tt(w.x - (k.x - t.width / 2) / n.zoom), n.y = Tt(w.y - (k.y - t.height / 2) / n.zoom);
  }
  function h(w, k = o()) {
    u(a(k), k, w);
  }
  function p(w) {
    const k = w.deltaMode ? 22 : 1;
    if (w.shiftKey || Math.abs(w.deltaX) > Math.abs(w.deltaY)) {
      n.x = Tt(n.x + (w.deltaX || w.deltaY) * k / n.zoom);
      return;
    }
    const x = -w.deltaY * k * (w.ctrlKey ? 9e-3 : 25e-4);
    h(n.zoom * Math.exp(tt(x, -0.75, 0.75)), s(w));
  }
  let v = null;
  function m(w, k = 1, x = "artwork") {
    if (!t.width || !t.height) {
      v = () => m(w, k, x);
      return;
    }
    if (v = null, !w.length) {
      u({ x: 0, y: 0 }, o(), 1);
      return;
    }
    const _ = Ot(w, 14), z = x !== "presentation" && (t.width <= 760 || t.height <= 580), S = t.width <= 760 || z ? 38 : 186, E = Math.max(100, t.width - S), O = x === "selection" ? 146 : z ? 78 : 92, R = z ? 126 : 92, P = Math.max(100, t.height - O - R), N = o();
    N.y += (O - R) / 2, u(Gt(_), N, Math.min(k, E / _.w, P / _.h));
  }
  let g;
  return at(() => {
    const w = () => {
      t.width = e.value.clientWidth, t.height = e.value.clientHeight, t.width && t.height && v?.();
    };
    g = new ResizeObserver(w), g.observe(e.value), w();
  }), ot(() => g?.disconnect()), { stage: e, size: t, camera: n, middle: o, local: s, world: a, screen: i, transform: r, grid: c, visible: f, place: u, zoom: h, wheel: p, fit: m };
}
const ts = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), Jc = (e) => new Map(e.map((t) => [t.id, t]));
function Kr(e, { upserts: t = [], deletes: n = [] }) {
  _e(Array.isArray(t) && Array.isArray(n)), _e(t.length <= uo && n.length <= uo && n.every(_n));
  const o = t.map(uc), s = /* @__PURE__ */ new Set([...n, ...o.map((f) => f.id)]);
  _e(s.size === t.length + n.length);
  const a = Jc(e), i = new Map(a);
  for (const f of n) i.delete(f);
  for (const f of o) i.set(f.id, f);
  const r = [];
  for (const f of s)
    ts(a.get(f), i.get(f)) || r.push({ id: f, from: a.get(f), to: i.get(f) });
  if (!r.length) return null;
  const c = [...i.values()];
  return ui(c), { next: c, edits: r, size: JSON.stringify(r).length };
}
const Eu = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function az(e, t, n) {
  const o = { ...e, votes: { ...e.votes } }, s = Eu.every((a) => ts(e[a], n[a]));
  for (const a of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    a === "votes" || ts(t[a], n[a]) || (Eu.includes(a) ? s : ts(e[a], n[a])) && (Object.hasOwn(t, a) ? o[a] = t[a] : delete o[a]);
  for (const a of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(n.votes)]))
    t.votes[a] === n.votes[a] || e.votes[a] !== n.votes[a] || (t.votes[a] ? o.votes[a] = !0 : delete o.votes[a]);
  return o;
}
function iz(e, t) {
  const n = Jc(e), o = { upserts: [], deletes: [] }, s = new Set(e.filter((a) => a.type === "comment").map((a) => a.parent));
  for (const { id: a, from: i, to: r } of t) {
    const c = n.get(a);
    ts(c, r) ? i ? o.upserts.push(i) : s.has(a) || o.deletes.push(a) : c && i && r && c.type === r.type && !c.locked && o.upserts.push(az(c, i, r));
  }
  return o;
}
function rz(e, t) {
  e.push(t);
  let n = 0;
  for (let o = e.length - 1; o >= 0; --o)
    if (n += e[o].size, e.length - o > 100 || n > 12 * 1024 * 1024) {
      e.splice(0, o + 1);
      break;
    }
}
function Il(e = []) {
  let t = e;
  const n = [], o = [];
  function s(r, c) {
    if (!r) return null;
    const { next: f, edits: u, size: h } = r;
    return c && rz(c, { edits: u, size: h }), t = f, {
      upserts: u.filter((p) => p.to).map((p) => p.to),
      deletes: u.filter((p) => !p.to).map((p) => p.id)
    };
  }
  const a = (r) => r.at(-1)?.edits.every(({ from: c, to: f }) => (f ?? c).type !== "comment") ?? !1;
  function i(r, c, f) {
    for (; r.length; ) {
      if (f && !a(r)) return null;
      const u = Kr(t, iz(t, r.at(-1).edits));
      if (r.pop(), u) return s(u, c);
    }
    return null;
  }
  return {
    get items() {
      return t;
    },
    get canUndo() {
      return n.length > 0;
    },
    get canRedo() {
      return o.length > 0;
    },
    canReverse(r) {
      return a(r ? o : n);
    },
    commit(r) {
      const c = s(Kr(t, r), n);
      return c && (o.length = 0), c;
    },
    undo(r = !1) {
      return i(n, o, r);
    },
    redo(r = !1) {
      return i(o, n, r);
    },
    applyPatch(r) {
      s(Kr(t, r));
    },
    replace(r) {
      const c = Jc(t);
      t = Xi({ version: 1, items: r }).items.map((u) => {
        const h = c.get(u.id);
        return ts(u, h) ? h : u;
      });
    }
  };
}
function lz({ base: e, text: t, fresh: n }, o, s) {
  const a = Math.max(0, ...s.map((i) => i.z)) + 1;
  return n ? t.trim() || e.type !== "text" ? { ...e, text: t, z: a } : null : t === e.text || o?.text === t ? null : !o || o.locked || o.text !== e.text ? Cn({ ...e, text: t, id: vs(), votes: {}, z: a }, e.w + 24, 0) : { ...o, text: t };
}
function cz(e, { ready: t, draft: n, index: o, items: s, commit: a, accept: i, select: r, notice: c }) {
  let f;
  const u = () => n.value && lz(n.value, o.value.get(n.value.base.id), s.value);
  function h(w) {
    w && n.value && ((n.value.fresh || w.id !== n.value.base.id) && r([w]), !n.value.fresh && w.id !== n.value.base.id && c(d("Iemand anders heeft dit object gewijzigd. Jouw tekst staat in een kopie."))), n.value = null;
  }
  function p() {
    if (!n.value || e.readOnly) return;
    const w = u();
    w && a([w]), h(w);
  }
  async function v() {
    return _e(t.value), p(), ui(s.value);
  }
  async function m() {
    _e(t.value), f = null;
    const w = u(), k = Il(s.value);
    w && k.commit({ upserts: [w] });
    const x = ui(k.items);
    return f = { base: s.value, draft: n.value, text: n.value?.text, entry: w }, x;
  }
  function g() {
    return _e(f && s.value === f.base && n.value === f.draft && n.value?.text === f.text), f.entry && i(f.entry), h(f.entry), f = null, s.value;
  }
  return { finish: p, serialize: v, serializeCopy: m, acceptCopy: g };
}
function uz(e, t, n) {
  const o = /* @__PURE__ */ H(!1), s = /* @__PURE__ */ Pe([]), a = F(() => s.value.filter((q) => q.type !== "comment")), i = F(() => new Map(a.value.map((q) => [q.id, q]))), r = F(() => a.value.map((q) => so(q, i.value)).sort(fc)), c = F(() => r.value.filter((q) => q.type === "frame")), f = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(!1), h = /* @__PURE__ */ H([]), p = F(() => h.value.map((q) => i.value.get(q)).filter(Boolean)), v = F(() => p.value.map((q) => so(q, i.value))), m = /* @__PURE__ */ H(!1), g = /* @__PURE__ */ H(!1), w = /* @__PURE__ */ H(null), k = /* @__PURE__ */ H(""), x = /* @__PURE__ */ H("select"), _ = /* @__PURE__ */ H({}), z = /* @__PURE__ */ H("");
  let S = Il(), E, O = !1;
  function R(q) {
    clearTimeout(E), k.value = q, E = setTimeout(() => {
      k.value = "";
    }, 5e3);
  }
  function P(q) {
    try {
      return q();
    } catch (de) {
      R(de.message);
    }
  }
  function N() {
    if (_e(o.value && e.active), e.readOnly) throw Error(d("Dit whiteboard is alleen-lezen."));
  }
  function V(q) {
    return s.value = S.items, h.value = h.value.filter((de) => i.value.has(de)), !h.value.length && z.value === "detail" && (z.value = ""), m.value = S.canUndo, g.value = S.canRedo, q && (t("patch", q), t("dirty", !0)), !!q;
  }
  function L(q, de = []) {
    return N(), V(S.commit({ upserts: q, deletes: de }));
  }
  function W(q = !1, de = !1) {
    N();
    const pe = q ? S.redo(de) : S.undo(de);
    return V(pe);
  }
  function B(q) {
    S.replace(q), V();
  }
  function K(q) {
    S.applyPatch(q), V();
  }
  function T(q) {
    h.value = q.map((de) => de.id), x.value = "select", z.value = "";
  }
  function I(q, de = !0) {
    const pe = Math.max(0, ...s.value.map((C) => C.z)) + 1;
    return L(q.map((C, j) => ({ ...C, z: pe + j }))), de && T(q), q.map((C) => C.id);
  }
  function G(q) {
    const de = new Set(q.map((j) => j.id)), C = a.value.filter(
      (j) => j.type === "arrow" && !de.has(j.id) && (de.has(j.from) || de.has(j.to))
    ).map((j) => {
      const X = gd(j, i.value);
      return j.from && !de.has(j.from) && (X.from = j.from), j.to && !de.has(j.to) && (X.to = j.to), X;
    });
    L(C, [...de]);
  }
  function oe(q) {
    _e(mn(q));
    const de = Cn({ ...q, id: vs(), votes: {}, text: "", locked: !1 }, q.w + 90, 0);
    I([vc(q, de), de], !1), we(i.value.get(de.id));
  }
  function ie(q) {
    const de = Ot(r.value), pe = Ot(q), C = Gt(pe), j = de ? { x: de.x + de.w + 100 + pe.w / 2, y: de.y + pe.h / 2 } : n.camera, X = q.map((U) => Cn(U, j.x - C.x, j.y - C.y)), te = I(X, !1);
    return T([]), n.fit(X), te;
  }
  function ne(q, de = !1) {
    const pe = kc(q, { x: 0, y: 0 });
    if (de) for (const C of pe) C.type === "note" && (C.text = "");
    return ie(pe);
  }
  function ve(q) {
    _e(q), T([q]), n.fit([so(q, i.value)], 1.4, e.readOnly ? "artwork" : "selection"), n.stage.value.focus({ preventScroll: !0 });
  }
  function we(q, de = !1) {
    if (!(!q || ["pen", "arrow"].includes(q.type))) {
      if (e.readOnly || q.locked) {
        !de && q.text && (T([q]), z.value = "detail");
        return;
      }
      T(de ? [] : [q]), w.value = { base: q, text: q.text, fresh: de };
    }
  }
  function re(q, de = n.camera) {
    const pe = _.value[q], C = dc(fo(q, pe ? { color: pe } : {}), de);
    fe(C);
  }
  function fe(q) {
    ["note", "text", "frame"].includes(q.type) ? we(q, !0) : I([q], q.type !== "pen");
  }
  const J = cz(e, {
    ready: o,
    draft: w,
    index: i,
    items: s,
    commit: L,
    select: T,
    notice: R,
    accept(q) {
      S.commit({ upserts: [q] }), V();
    }
  });
  function le(q) {
    _e(q && _n(e.actor));
    const de = { ...q.votes };
    return Object.hasOwn(de, e.actor) ? delete de[e.actor] : de[e.actor] = !0, L([{ ...q, votes: de }]), Object.hasOwn(de, e.actor);
  }
  return $e(
    () => e.readOnly,
    (q) => {
      q && (w.value?.text === w.value?.base.text && (w.value = null), z.value !== "comments" && T([]));
    }
  ), at(async () => {
    try {
      const q = await vd(e.source);
      if (O) return;
      S = Il(q.items), V(), o.value = !0, n.fit(r.value), t("ready");
    } catch (q) {
      O || t("error", q.message);
    }
  }), ot(() => {
    O = !0, clearTimeout(E);
  }), {
    items: s,
    sorted: r,
    index: i,
    artwork: a,
    frames: c,
    presenting: f,
    commenting: u,
    canReverse: (q) => S.canReverse(q),
    ids: h,
    selected: p,
    displayedSelection: v,
    canUndo: m,
    canRedo: g,
    draft: w,
    message: k,
    tool: x,
    palette: _,
    panel: z,
    ready: o,
    notice: R,
    safely: P,
    writable: N,
    commit: L,
    reverse: W,
    applyRemote: B,
    applyPatch: K,
    select: T,
    insert: I,
    extend: oe,
    remove: G,
    append: ie,
    template: ne,
    focus: ve,
    edit: we,
    create: re,
    placeItem: fe,
    ...J,
    vote: le,
    saved: () => t("dirty", !1)
  };
}
function dz(e, t, n, o) {
  let s, a = !1, i = !1;
  const r = () => ({ ...o.camera });
  function c(u) {
    if (!u) {
      i = !1;
      return;
    }
    const { x: h, y: p, zoom: v } = u;
    ![h, p, v].every(Number.isFinite) || Math.abs(h) > dt || Math.abs(p) > dt || v <= 0 || v > 5 || (clearTimeout(s), s = null, a = !0, i = !0, o.place({ x: h, y: p }, o.middle(), v), a = !1);
  }
  function f() {
    s = null, e.active && !i && t("viewport", r());
  }
  return $e(
    o.camera,
    () => {
      a || !e.active || !n.ready.value || (i && (i = !1, t("unfollow")), s ||= setTimeout(f, 100));
    },
    { flush: "sync" }
  ), ot(() => clearTimeout(s)), { viewport: r, follow: c };
}
function fz(e) {
  const t = e.filter((o) => o.type === "comment").sort((o, s) => o.at - s.at), n = /* @__PURE__ */ new Map();
  for (const o of t)
    o.parent || n.set(o.id, { root: o, replies: [] });
  for (const o of t) {
    if (!o.parent) continue;
    const s = n.get(o.parent);
    s ? s.replies.push(o) : n.set(o.id, { root: o, replies: [] });
  }
  return [...n.values()].reverse();
}
function hz(e, t, n) {
  const o = /* @__PURE__ */ H(null), s = /* @__PURE__ */ H(null), a = /* @__PURE__ */ H(""), i = /* @__PURE__ */ H(!1), r = F(() => fz(t.items.value)), c = F(() => r.value.find(({ root: O }) => O.id === o.value)), f = F(() => !!o.value && !c.value), u = F(() => r.value.filter(({ root: O }) => !O.resolved).length), h = F(() => !e.readOnly && _n(e.actor)), p = F(() => !!a.value.trim()), v = /* @__PURE__ */ ro(/* @__PURE__ */ new Map()), m = F(() => v.size > 0 || p.value);
  function g(O, R = null) {
    p.value && o.value !== null && v.set(o.value, { text: a.value, point: s.value }), o.value = O, a.value = v.get(O)?.text || "", s.value = R || v.get(O)?.point || null, v.delete(O);
  }
  function w(O) {
    h.value && (t.select([]), g("", O), t.panel.value = "comments");
  }
  function k(O, R = !1) {
    t.select([]);
    const P = r.value.find(({ root: N }) => N.id === O)?.root;
    if (g(O, P ? { x: P.x, y: P.y } : null), t.panel.value = "comments", P && (i.value = P.resolved), R && s.value) {
      const N = n.size.width > 600 ? 320 : 0;
      n.place(
        s.value,
        { x: (n.size.width - N) / 2, y: n.size.height / 2 },
        Math.max(n.camera.zoom, 0.65)
      );
    }
  }
  function x() {
    g(null);
  }
  function _() {
    a.value = "", c.value || x();
  }
  function z(O = !1) {
    _e(h.value && p.value && f.value === O);
    const R = c.value?.root, P = R || s.value;
    _e(P && !R?.resolved);
    const N = (e.displayName?.trim() || d("Deelnemer")).slice(0, 100).replace(new RegExp("\\p{Cs}$", "u"), ""), V = fo("comment", {
      x: P.x,
      y: P.y,
      text: a.value.trim(),
      author: N,
      by: e.actor,
      at: Date.now(),
      parent: R?.id || null,
      resolved: !1
    });
    t.insert([V], !1), a.value = "", k(R?.id || V.id);
  }
  function S() {
    const O = c.value.root;
    t.commit([{ ...O, resolved: !O.resolved }]), x();
  }
  function E(O) {
    _e(O.by === e.actor && (O.parent || !c.value.replies.length)), t.commit([], [O.id]), o.value === O.id && x();
  }
  return $e(
    () => t.panel.value,
    (O) => {
      O !== "comments" && x();
    }
  ), $e([p, t.panel], () => {
    t.commenting.value = t.panel.value === "comments" && p.value;
  }), {
    current: o,
    point: s,
    text: a,
    resolved: i,
    threads: r,
    thread: c,
    detached: f,
    drafts: v,
    hasDrafts: m,
    openCount: u,
    canWrite: h,
    pending: p,
    place: w,
    open: k,
    back: x,
    discard: _,
    post: z,
    toggle: S,
    remove: E
  };
}
const pz = ["title", "aria-label"], be = {
  __name: "BoardButton",
  props: { label: { type: String, required: !0 }, shortcut: String, icon: [Object, Function] },
  setup(e) {
    return (t, n) => (y(), $("button", {
      type: "button",
      class: Qe(["wb-button", { "wb-icon-only": e.icon && !t.$slots.default }]),
      title: e.shortcut ? e.label + " (" + e.shortcut + ")" : e.label,
      "aria-label": e.label
    }, [
      e.icon ? (y(), se(Et(e.icon), {
        key: 0,
        "aria-hidden": "true"
      })) : A("", !0),
      y2(t.$slots, "default")
    ], 10, pz));
  }
}, vz = { class: "wb-pins" }, mz = ["title", "aria-label", "aria-description", "aria-pressed", "onClick"], gz = { key: 0 }, yz = ["aria-label"], bz = { class: "wb-heading" }, wz = {
  key: 0,
  class: "wb-draft-list"
}, kz = ["onClick"], xz = { class: "wb-tabs" }, $z = { class: "wb-thread-list" }, Mz = ["onClick"], _z = { class: "wb-initials" }, Cz = {
  key: 0,
  class: "wb-empty-comments"
}, zz = { class: "wb-initials" }, Sz = {
  key: 2,
  role: "status"
}, Ez = ["maxlength", "readonly", "aria-label", "placeholder"], Oz = { class: "wb-post-row" }, jz = { key: 1 }, Az = {
  __name: "BoardComments",
  props: {
    actor: String,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    discussion: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { panel: n, safely: o } = t.board, {
      current: s,
      thread: a,
      point: i,
      text: r,
      threads: c,
      canWrite: f,
      pending: u,
      resolved: h,
      detached: p,
      drafts: v,
      open: m,
      back: g,
      discard: w,
      post: k,
      toggle: x,
      remove: _
    } = t.discussion, z = F(() => c.value.filter(({ root: B }) => B.resolved === h.value)), S = /* @__PURE__ */ H(null), E = /* @__PURE__ */ H(null), O = new Intl.DateTimeFormat(as, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), R = (B) => B.split(/\s+/).slice(0, 2).map((K) => Array.from(K)[0]).join("").toUpperCase();
    function P(B) {
      const { x: K, y: T } = t.view.screen(B);
      return { left: K + "px", top: T + "px" };
    }
    const N = F(() => !f.value || !!a.value?.root.resolved), V = F(() => p.value ? d("Als nieuwe opmerking plaatsen") : a.value ? d("Antwoorden") : d("Plaatsen"));
    function L(B, K) {
      const T = K.length ? " " + K.length : "";
      return d("Opmerking van {name}", { name: B.author }) + " · " + R(B.author) + T;
    }
    function W(B = !1) {
      N.value || p.value !== B || !u.value || (o(() => k(B)), yt(() => {
        E.value && (E.value.scrollTop = E.value.scrollHeight);
      }));
    }
    return $e(i, async () => {
      await yt(), i.value && !a.value && S.value?.focus({ preventScroll: !0 });
    }), (B, K) => (y(), $(Z, null, [
      b("div", vz, [
        (y(!0), $(Z, null, ge(l(c), ({ root: T, replies: I }) => (y(), $(Z, {
          key: T.id
        }, [
          !T.resolved || l(s) === T.id ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "wb-pin",
            style: Te(P(T)),
            title: T.author + " · " + T.text.slice(0, 160),
            "aria-label": L(T, I),
            "aria-description": l(d)("Antwoorden: {count}", { count: I.length }),
            "aria-pressed": l(s) === T.id,
            onClick: (G) => l(m)(T.id)
          }, [
            ce(M(R(T.author)), 1),
            I.length ? (y(), $("small", gz, M(" " + I.length), 1)) : A("", !0)
          ], 12, mz)) : A("", !0)
        ], 64))), 128)),
        l(i) && !l(a) ? (y(), $("span", {
          key: 0,
          class: "wb-pin wb-new-pin",
          style: Te(P(l(i)))
        }, [
          D(l(ul))
        ], 4)) : A("", !0)
      ]),
      l(n) === "comments" ? (y(), $("aside", {
        key: 0,
        class: "wb-box wb-pop wb-comments",
        "aria-label": l(d)("Opmerkingen")
      }, [
        b("div", bz, [
          l(a) || l(i) ? (y(), se(be, {
            key: 0,
            label: l(d)("Terug"),
            icon: l($d),
            onClick: l(g)
          }, null, 8, ["label", "icon", "onClick"])) : A("", !0),
          b("h3", null, M(l(a) ? l(d)("Gesprek") : l(i) ? l(d)("Nieuwe opmerking") : l(d)("Opmerkingen")), 1),
          D(be, {
            icon: l(_t),
            label: l(d)("Sluiten"),
            onClick: K[0] || (K[0] = (T) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        !l(a) && !l(i) ? (y(), $(Z, { key: 0 }, [
          l(v).size ? (y(), $("div", wz, [
            (y(!0), $(Z, null, ge(l(v), ([T, I]) => (y(), $("button", {
              key: T,
              type: "button",
              class: "wb-thread",
              onClick: (G) => l(m)(T, !0)
            }, [
              D(l(Nd), { "aria-hidden": "true" }),
              b("span", null, [
                b("b", null, M(l(d)("Concept")), 1),
                b("span", null, M(I.text), 1)
              ])
            ], 8, kz))), 128))
          ])) : A("", !0),
          b("div", xz, [
            D(be, {
              label: l(d)("Open"),
              "aria-pressed": !l(h),
              onClick: K[1] || (K[1] = (T) => h.value = !1)
            }, {
              default: Ae(() => [
                ce(M(l(d)("Open")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"]),
            D(be, {
              label: l(d)("Afgehandeld"),
              "aria-pressed": l(h),
              onClick: K[2] || (K[2] = (T) => h.value = !0)
            }, {
              default: Ae(() => [
                ce(M(l(d)("Afgehandeld")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"])
          ]),
          b("div", $z, [
            (y(!0), $(Z, null, ge(z.value, ({ root: T, replies: I }) => (y(), $("button", {
              key: T.id,
              type: "button",
              class: "wb-thread",
              onClick: (G) => l(m)(T.id, !0)
            }, [
              b("span", _z, M(R(T.author)), 1),
              b("span", null, [
                b("b", null, M(T.author), 1),
                b("span", null, M(T.text), 1),
                b("small", null, M(l(O).format(T.at)) + " · " + M(l(d)("Antwoorden: {count}", { count: I.length })), 1)
              ])
            ], 8, Mz))), 128)),
            z.value.length ? A("", !0) : (y(), $("div", Cz, [
              D(l(ul)),
              b("p", null, M(l(h) ? l(d)("Geen afgehandelde gesprekken") : l(d)("Nog geen open gesprekken")), 1)
            ]))
          ]),
          l(f) ? (y(), se(be, {
            key: 1,
            label: l(d)("Opmerking plaatsen"),
            icon: l(R6),
            class: "wb-primary",
            onClick: K[3] || (K[3] = (T) => l(Ci)(e.board, e.view, "comment"))
          }, {
            default: Ae(() => [
              ce(M(l(d)("Opmerking plaatsen")), 1)
            ]),
            _: 1
          }, 8, ["label", "icon"])) : A("", !0)
        ], 64)) : (y(), $(Z, { key: 1 }, [
          l(a) ? (y(), $("div", {
            key: 0,
            ref_key: "scroller",
            ref: E,
            class: "wb-thread-list"
          }, [
            (y(!0), $(Z, null, ge([l(a).root, ...l(a).replies], (T) => (y(), $("article", {
              key: T.id,
              class: "wb-thread"
            }, [
              b("span", zz, M(R(T.author)), 1),
              b("span", null, [
                b("b", null, M(T.author), 1),
                b("small", null, M(l(O).format(T.at)), 1),
                b("span", null, M(T.text), 1)
              ]),
              l(f) && e.actor === T.by && (T.parent || !l(a).replies.length) ? (y(), se(be, {
                key: 0,
                icon: l(us),
                label: l(d)("Opmerking verwijderen"),
                onClick: (I) => l(o)(() => l(_)(T))
              }, null, 8, ["icon", "label", "onClick"])) : A("", !0)
            ]))), 128))
          ], 512)) : A("", !0),
          l(a) && l(f) ? (y(), se(be, {
            key: 1,
            icon: l(a).root.resolved ? l(jo) : l(om),
            label: l(a).root.resolved ? l(d)("Heropenen") : l(d)("Afhandelen"),
            onClick: K[4] || (K[4] = (T) => l(o)(l(x)))
          }, {
            default: Ae(() => [
              ce(M(l(a).root.resolved ? l(d)("Heropenen") : l(d)("Afhandelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : A("", !0),
          l(p) ? (y(), $("p", Sz, M(l(d)("Het oorspronkelijke gesprek is verwijderd.")), 1)) : A("", !0),
          l(u) || !N.value && !l(p) ? (y(), $("form", {
            key: 3,
            class: "wb-reply",
            onSubmit: K[9] || (K[9] = Ve((T) => W(), ["prevent"]))
          }, [
            Pt(b("textarea", {
              ref_key: "editor",
              ref: S,
              "onUpdate:modelValue": K[5] || (K[5] = (T) => /* @__PURE__ */ st(r) ? r.value = T : null),
              rows: "3",
              maxlength: l(Js),
              readonly: N.value,
              "aria-label": l(a) ? l(d)("Antwoord") : l(d)("Opmerking"),
              placeholder: l(a) ? l(d)("Schrijf een antwoord…") : l(d)("Laat een opmerking achter…"),
              onKeydown: [
                K[6] || (K[6] = It(Ve((T) => W(), ["ctrl", "prevent"]), ["enter"])),
                K[7] || (K[7] = It(Ve((T) => W(), ["meta", "prevent"]), ["enter"]))
              ]
            }, null, 40, Ez), [
              [xn, l(r)]
            ]),
            b("div", Oz, [
              l(u) ? (y(), se(be, {
                key: 0,
                icon: l(us),
                label: l(d)("Concept verwijderen"),
                onClick: l(w)
              }, null, 8, ["icon", "label", "onClick"])) : A("", !0),
              N.value ? (y(), $("span", jz, M(l(d)("Alleen-lezen")), 1)) : (y(), se(be, {
                key: 2,
                icon: l(a) ? l(Gv) : l(Qi),
                label: V.value,
                class: "wb-primary",
                disabled: !l(u),
                onClick: K[8] || (K[8] = (T) => W(l(p)))
              }, {
                default: Ae(() => [
                  ce(M(V.value), 1)
                ]),
                _: 1
              }, 8, ["icon", "label", "disabled"]))
            ])
          ], 32)) : A("", !0)
        ], 64))
      ], 8, yz)) : A("", !0)
    ], 64));
  }
};
function Lz(e, t) {
  const { frames: n, presenting: o, sorted: s } = e, a = /* @__PURE__ */ H(null), i = F(() => n.value.findIndex((w) => w.id === o.value)), r = F(() => n.value[i.value]), c = F(() => !!o.value), f = F(() => {
    const w = r.value || Ot(s.value);
    if (!w) return {};
    const { x: k, y: x } = t.screen(w);
    return {
      left: k - 4 + "px",
      top: x - 4 + "px",
      width: w.w * t.camera.zoom + 8 + "px",
      height: w.h * t.camera.zoom + 8 + "px"
    };
  });
  let u;
  function h() {
    c.value && t.fit(r.value ? [r.value] : s.value, 3, "presentation");
  }
  async function p(w) {
    u = { ...t.camera };
    const k = e.selected.value.find((x) => x.type === "frame");
    e.select([]), o.value = (w || k || n.value[0])?.id || "*", h(), await yt(), a.value?.focus({ preventScroll: !0 });
  }
  function v() {
    o.value = "", u && t.place(u, t.middle(), u.zoom), yt(() => t.stage.value?.focus({ preventScroll: !0 }));
  }
  function m(w) {
    if (!n.value.length) return;
    const k = tt(i.value + w, 0, n.value.length - 1);
    o.value = n.value[k].id, h();
  }
  function g(w) {
    const k = {
      ArrowLeft: () => m(-1),
      ArrowRight: () => m(1),
      PageUp: () => m(-1),
      PageDown: () => m(1),
      Escape: v
    };
    Object.hasOwn(k, w.key) && (w.preventDefault(), w.stopPropagation(), k[w.key]());
  }
  return $e([r, t.size], () => {
    c.value && (!r.value && o.value !== "*" ? v() : h());
  }), { root: a, current: i, frame: r, frames: n, active: c, spotlight: f, start: p, step: m, stop: v, keydown: g };
}
const Tz = ["aria-label"], Pz = { class: "wb-show-bar wb-box" }, Iz = ["aria-label"], Dz = { class: "wb-heading" }, Rz = {
  key: 0,
  class: "wb-empty-comments"
}, Nz = {
  key: 1,
  class: "wb-frame-list"
}, Bz = ["onClick"], Vz = ["aria-label"], Fz = { class: "wb-heading" }, qz = ["viewBox"], Hz = ["x", "y", "width", "height", "fill", "opacity"], Uz = {
  __name: "BoardFrames",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    show: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { root: n, frame: o, frames: s, current: a, active: i, spotlight: r, start: c, step: f, stop: u } = t.show, { panel: h, sorted: p, focus: v } = t.board, { camera: m, size: g, place: w, middle: k } = t.view, x = /* @__PURE__ */ H(8), _ = /* @__PURE__ */ H(null), z = F(() => {
      const R = Ot(p.value, 36);
      return R ? [R.x, R.y, R.w, R.h].join(" ") : "0 0 1 1";
    }), S = F(() => {
      const R = g.width / m.zoom, P = g.height / m.zoom;
      return { x: m.x - R / 2, y: m.y - P / 2, width: R, height: P };
    }), E = (R) => p.value.filter((P) => di(P, R)).slice(0, 60);
    function O(R) {
      const N = new DOMPoint(R.clientX, R.clientY).matrixTransform(_.value.getScreenCTM().inverse());
      w(N, k());
    }
    return (R, P) => l(i) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: n,
      class: "wb-show",
      tabindex: "-1",
      role: "region",
      "aria-label": l(d)("Presentatie")
    }, [
      b("div", {
        class: "wb-spotlight",
        style: Te(l(r))
      }, null, 4),
      b("div", Pz, [
        D(l(H6), { "aria-hidden": "true" }),
        b("b", null, M(l(o)?.text || l(d)("Whiteboard")), 1),
        l(s).length ? (y(), $(Z, { key: 0 }, [
          D(be, {
            icon: l(Md),
            label: l(d)("Vorig kader"),
            disabled: l(a) <= 0,
            onClick: P[0] || (P[0] = (N) => l(f)(-1))
          }, null, 8, ["icon", "label", "disabled"]),
          b("span", null, M(l(a) + 1) + " / " + M(l(s).length), 1),
          D(be, {
            icon: l(Eo),
            label: l(d)("Volgend kader"),
            disabled: l(a) >= l(s).length - 1,
            onClick: P[1] || (P[1] = (N) => l(f)(1))
          }, null, 8, ["icon", "label", "disabled"])
        ], 64)) : A("", !0),
        P[5] || (P[5] = b("i", { class: "wb-divider" }, null, -1)),
        D(be, {
          icon: l(_t),
          label: l(d)("Presentatie beëindigen"),
          shortcut: "Esc",
          onClick: l(u)
        }, null, 8, ["icon", "label", "onClick"])
      ])
    ], 8, Tz)) : l(h) === "frames" ? (y(), $("aside", {
      key: 1,
      class: "wb-box wb-pop wb-frames",
      "aria-label": l(d)("Kaders")
    }, [
      b("div", Dz, [
        b("h3", null, M(l(d)("Kaders")), 1),
        D(be, {
          label: l(d)("Sluiten"),
          icon: l(_t),
          onClick: P[2] || (P[2] = (N) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      l(s).length ? (y(), $("div", Nz, [
        (y(!0), $(Z, null, ge(l(s).slice(0, x.value), (N, V) => (y(), $("div", {
          key: N.id
        }, [
          b("button", {
            type: "button",
            class: "wb-frame-row",
            onClick: (L) => l(v)(N)
          }, [
            D(Zi, {
              items: E(N),
              frame: N,
              padding: 5
            }, null, 8, ["items", "frame"]),
            b("span", null, [
              b("small", null, M(l(d)("Kader {number}", { number: V + 1 })), 1),
              b("b", null, M(N.text || l(d)("Naamloos")), 1)
            ])
          ], 8, Bz),
          D(be, {
            icon: l(na),
            label: l(d)("Presenteren vanaf kader {number}", { number: V + 1 }),
            onClick: (L) => l(c)(N)
          }, null, 8, ["icon", "label", "onClick"])
        ]))), 128)),
        x.value < l(s).length ? (y(), se(be, {
          key: 0,
          label: l(d)("Meer laden"),
          onClick: P[3] || (P[3] = (N) => x.value += 8)
        }, {
          default: Ae(() => [
            ce(M(l(d)("Meer laden")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : A("", !0)
      ])) : (y(), $("div", Rz, [
        D(l(tr)),
        b("p", null, M(l(d)("Voeg een kader toe om dit deel van het bord te presenteren.")), 1)
      ]))
    ], 8, Iz)) : l(h) === "map" ? (y(), $("aside", {
      key: 2,
      class: "wb-box wb-pop wb-map",
      "aria-label": l(d)("Minikaart")
    }, [
      b("div", Fz, [
        b("h3", null, M(l(d)("Minikaart")), 1),
        D(be, {
          label: l(d)("Sluiten"),
          icon: l(_t),
          onClick: P[4] || (P[4] = (N) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      (y(), $("svg", {
        ref_key: "map",
        ref: _,
        viewBox: z.value,
        width: "100%",
        height: "150",
        "aria-hidden": "true",
        onPointerdown: O
      }, [
        (y(!0), $(Z, null, ge(l(p), (N) => (y(), $("rect", {
          key: N.id,
          x: N.x,
          y: N.y,
          width: N.w,
          height: N.h,
          fill: N.color,
          opacity: N.type === "frame" ? 0.2 : 0.95
        }, null, 8, Hz))), 128)),
        b("rect", Xo(S.value, {
          class: "wb-marquee",
          "vector-effect": "non-scaling-stroke"
        }), null, 16)
      ], 40, qz))
    ], 8, Vz)) : A("", !0);
  }
}, Wz = ["aria-label"], Kz = {
  key: 0,
  class: "wb-divider"
}, Gz = {
  key: 0,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round"
}, Xz = {
  key: 1,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round",
  "stroke-width": "1.5"
}, Zz = {
  key: 2,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "stroke-width": "1.7"
}, Yz = {
  class: "wb-hover-key",
  "aria-hidden": "true"
}, Jz = {
  key: 0,
  class: "wb-tool-options wb-box"
}, Qz = { class: "wb-heading" }, eS = {
  key: 0,
  class: "wb-shape-picker"
}, tS = { class: "wb-swatches" }, nS = {
  key: 1,
  class: "wb-paste-hint"
}, oS = {
  __name: "BoardTools",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    readOnly: Boolean,
    canComment: Boolean
  },
  setup(e) {
    const t = e, { tool: n, palette: o, panel: s } = t.board, a = /* @__PURE__ */ H(!1), i = F(() => Wr.includes(n.value)), r = F(() => {
      const h = ["select", "hand"];
      return t.readOnly || (h.push("note", "text", i.value ? n.value : "rectangle", "arrow", "pen", "frame"), t.canComment && h.push("comment")), h;
    }), c = F(() => ["arrow", "pen", "text"].includes(n.value) ? Co : Ho);
    function f(h) {
      a.value = h !== n.value || !a.value, Ci(t.board, t.view, h);
    }
    function u(h) {
      o.value[n.value] = h, a.value = !1, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return (h, p) => (y(), $(Z, null, [
      b("div", {
        class: "wb-tools wb-box",
        role: "group",
        "aria-label": l(d)("Gereedschap")
      }, [
        (y(!0), $(Z, null, ge(r.value, (v) => (y(), $(Z, { key: v }, [
          v === "note" || v === "frame" ? (y(), $("i", Kz)) : A("", !0),
          D(be, {
            label: l(wt)[v].label,
            shortcut: l(wt)[v].key,
            "aria-pressed": l(n) === v,
            "data-tool": v,
            onClick: (m) => f(v)
          }, {
            default: Ae(() => [
              v === "note" ? (y(), $("svg", Gz, [...p[1] || (p[1] = [
                b("path", {
                  d: "M4.75 3.5H19c1 0 1.5.65 1.5 1.5v10l-6 6H5c-1 0-1.6-.6-1.6-1.6V5c0-.9.4-1.5 1.35-1.5Z",
                  fill: "#ffdf72",
                  stroke: "#996421",
                  "stroke-width": "1.45"
                }, null, -1),
                b("path", {
                  d: "M14.4 20.7v-4.1c0-1 .6-1.7 1.7-1.7h4",
                  stroke: "#996421",
                  "stroke-width": "1.5"
                }, null, -1),
                b("path", {
                  d: "M7.8 8h8.4m-8.4 3.4h5.7",
                  stroke: "#80561b",
                  "stroke-linecap": "round",
                  "stroke-width": "1.45"
                }, null, -1)
              ])])) : l(Wr).includes(v) ? (y(), $("svg", Xz, [...p[2] || (p[2] = [
                b("rect", {
                  x: "2.5",
                  y: "3",
                  width: "13.5",
                  height: "13",
                  rx: "3",
                  stroke: "#2661bf",
                  fill: "#a6ccff"
                }, null, -1),
                b("circle", {
                  cx: "15.8",
                  cy: "15.8",
                  r: "6",
                  stroke: "#7852b1",
                  fill: "#ddcaff"
                }, null, -1)
              ])])) : v === "pen" ? (y(), $("svg", Zz, [...p[3] || (p[3] = [
                b("path", {
                  d: "M3 20.6c3-1.3 6.7.7 10.1-.1 2.2-.5 4.1-.8 7.3-.1",
                  stroke: "#ec7193",
                  "stroke-width": "2.65"
                }, null, -1),
                b("path", {
                  d: "m4.7 16.8 1.5-4 9.5-9.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3l-9.5 9.5-4 1.5Z",
                  stroke: "currentColor"
                }, null, -1),
                b("path", {
                  d: "m14 5 4 4",
                  stroke: "currentColor"
                }, null, -1)
              ])])) : (y(), se(Et(l(wt)[v].icon), {
                key: 3,
                "aria-hidden": "true"
              })),
              b("span", Yz, [
                ce(M(l(wt)[v].label), 1),
                b("kbd", null, M(l(wt)[v].key), 1)
              ])
            ]),
            _: 2
          }, 1032, ["label", "shortcut", "aria-pressed", "data-tool", "onClick"])
        ], 64))), 128))
      ], 8, Wz),
      !e.readOnly && a.value && !l(s) && !["select", "hand", "frame", "comment"].includes(l(n)) ? (y(), $("div", Jz, [
        b("div", Qz, [
          b("h3", null, M(i.value ? l(d)("Vormen") : l(wt)[l(n)].label), 1),
          D(be, {
            label: l(d)("Sluiten"),
            icon: l(_t),
            onClick: p[0] || (p[0] = (v) => a.value = !1)
          }, null, 8, ["label", "icon"])
        ]),
        i.value ? (y(), $("div", eS, [
          (y(!0), $(Z, null, ge(l(Wr), (v) => (y(), se(be, {
            key: v,
            icon: l(wt)[v].icon,
            label: l(wt)[v].label,
            "aria-pressed": l(n) === v,
            onClick: (m) => l(Ci)(e.board, e.view, v)
          }, null, 8, ["icon", "label", "aria-pressed", "onClick"]))), 128))
        ])) : A("", !0),
        b("div", tS, [
          (y(!0), $(Z, null, ge(c.value, (v) => (y(), se(be, {
            key: v,
            label: l(d)("Kleur {color}", { color: v }),
            "aria-pressed": (l(o)[l(n)] || l(l5)(l(n))) === v,
            onClick: (m) => u(v)
          }, {
            default: Ae(() => [
              b("span", {
                style: Te({ backgroundColor: v })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ]),
        l(n) === "note" ? (y(), $("p", nS, M(l(d)("Plak een lijst op het bord om meerdere notities te maken.")), 1)) : A("", !0)
      ])) : A("", !0)
    ], 64));
  }
};
function sS(e, t) {
  const n = e.filter((o) => !o.locked);
  return Bs(n, t).filter((o) => !o.locked);
}
function aS(e, t) {
  return t && !t.locked && ["x", "y", "w", "h"].every((n) => t[n] === e[n]);
}
function iS(e, t, n, o, s) {
  const a = /* @__PURE__ */ H(!1), i = /* @__PURE__ */ Pe(null), r = /* @__PURE__ */ Pe([]), c = /* @__PURE__ */ H(""), f = F(() => o.transform.value + c.value), u = /* @__PURE__ */ H(!1), h = /* @__PURE__ */ Pe(null), p = /* @__PURE__ */ new Map();
  let v = null, m = -1 / 0;
  const g = F(() => {
    const B = new Map(n.sorted.value.map((K) => [K.id, K]));
    for (const K of r.value) B.set(K.id, K);
    if (n.draft.value) {
      const K = n.draft.value.base;
      B.set(K.id, K);
    }
    return [...B.values()].map((K) => so(K, B)).filter((K) => di(K, o.visible.value));
  }), w = F(() => {
    if (!n.selected.value.length || n.draft.value || n.tool.value !== "select") return null;
    const B = new Map(r.value.map((K) => [K.id, K]));
    return Ot(n.selected.value.map((K) => B.get(K.id) || so(K, n.index.value)));
  }), k = F(() => a.value || n.tool.value === "hand" ? u.value ? "grabbing" : "grab" : n.tool.value === "text" ? "text" : n.tool.value === "select" ? "default" : "crosshair");
  function x() {
    v = null, r.value = [], c.value = "", i.value = null, u.value = !1, h.value = null;
  }
  function _() {
    p.clear(), a.value = !1, x();
  }
  $e(() => [e.active, e.readOnly], _);
  function z() {
    const B = [...p.values()].slice(0, 2);
    return { point: Gt(Ot(B)), length: Math.max(qa(...B), 1) };
  }
  function S(B, K) {
    const T = B.target.closest("[data-item]")?.dataset.item, I = B.target.closest("[data-corner]")?.dataset.corner, G = n.index.value.get(T);
    if (I && !e.readOnly)
      return { kind: "resize", start: K, corner: I, entries: n.selected.value };
    if (!G)
      return B.shiftKey || n.select([]), { kind: "area", start: K, keep: [...n.selected.value] };
    const oe = n.ids.value.includes(T);
    if (B.shiftKey && oe)
      return n.select(n.selected.value.filter((ne) => ne.id !== T)), null;
    if (oe || n.select(B.shiftKey ? [...n.selected.value, G] : [G]), e.readOnly || G.locked || va(G) && n.selected.value.length === 1) return null;
    const ie = sS(n.selected.value, n.artwork.value);
    return { kind: "move", start: K, entries: ie, all: ie.length === n.items.value.length ? n.items.value : null };
  }
  function E(B) {
    if (B.button > 1 || !e.active || !n.ready.value || (o.stage.value.focus({ preventScroll: !0 }), n.draft.value)) return;
    n.panel.value = "", B.preventDefault();
    const K = o.local(B), T = o.world(K);
    if (p.set(B.pointerId, K), o.stage.value.setPointerCapture(B.pointerId), p.size >= 2) {
      x();
      const oe = z();
      v = { kind: "pinch", ...oe, anchor: o.world(oe.point), zoom: o.camera.zoom };
      return;
    }
    const I = B.target.closest("[data-link]")?.dataset.link, G = I ? "arrow" : n.tool.value;
    if (G === "hand" || a.value || B.button === 1) v = { kind: "pan", start: T };
    else if (G === "select") v = S(B, T);
    else if (G === "comment") v = { kind: "comment", start: T };
    else if (!e.readOnly) {
      const oe = I ? n.index.value.get(I) : G === "arrow" ? Y1(n.sorted.value, T) : null;
      v = { kind: "draw", start: T, tool: G, points: [T], from: oe, anchor: I };
    }
  }
  function O(B, K) {
    const { start: T, points: I, tool: G } = v;
    G === "pen" && I.length < lc && qa(I.at(-1), B) * o.camera.zoom >= 1.5 && I.push(B);
    const oe = hc(T, B, G, n.palette.value[G], I, K);
    if (oe.id = r.value[0]?.id || oe.id, G === "arrow" && !K) {
      const ie = n.index.value.get(v.from?.id);
      return h.value = Y1(n.sorted.value, B, ie?.id), md(oe, ie, h.value);
    }
    return oe;
  }
  function R(B) {
    const { kind: K, start: T, entries: I, corner: G } = v;
    if (!u.value && qa(T, B) * o.camera.zoom < 3) return;
    u.value = !0;
    const oe = B.x - T.x, ie = B.y - T.y;
    if (K === "move") {
      if (v.all === n.items.value) {
        c.value = " translate(" + [oe, ie] + ")";
        return;
      }
      c.value = "", r.value = I.map((ne) => Cn(ne, oe, ie));
    }
    K === "resize" && (r.value = [v5(I[0], G, oe, ie)]), K === "area" && (i.value = Ot([T, B])), K === "draw" && (r.value = [O(B, !1)]);
  }
  function P(B) {
    const K = o.local(B), T = o.world(K);
    if (B.timeStamp - m >= 55 && e.active && (m = B.timeStamp, t("pointer", T)), !(!p.has(B.pointerId) || !v))
      if (p.set(B.pointerId, K), v.kind === "pinch") {
        const { point: I, length: G } = z();
        o.place(v.anchor, I, v.zoom * G / v.length);
      } else v.kind === "pan" ? (u.value = !0, o.place(v.start, K)) : R(T);
  }
  function N(B) {
    const { start: K, entries: T } = v;
    if (!T.every((oe) => aS(oe, n.index.value.get(oe.id)))) {
      n.notice(d("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
      return;
    }
    const G = c.value ? T.map((oe) => Cn(oe, B.x - K.x, B.y - K.y)) : r.value;
    n.commit(G.map(({ id: oe, x: ie, y: ne, w: ve, h: we }) => ({ ...n.index.value.get(oe), x: ie, y: ne, w: ve, h: we })));
  }
  function V(B) {
    if (v.kind === "comment" && s.place(B), v.kind === "draw" && (!u.value && v.anchor ? n.extend(n.index.value.get(v.anchor)) : n.placeItem(O(B, !u.value))), v.kind === "area" && i.value) {
      const K = new Set(v.keep.map((T) => T.id));
      for (const T of n.sorted.value)
        (T.type === "frame" ? fi(i.value, T) : di(i.value, T)) && K.add(T.id);
      n.ids.value = [...K];
    }
    ["move", "resize"].includes(v.kind) && u.value && N(B);
  }
  function L(B) {
    p.has(B.pointerId) && (v && (P(B), n.safely(() => V(o.world(o.local(B))))), p.delete(B.pointerId), x(), p.size === 1 && (v = { kind: "pan", start: o.world([...p.values()][0]) }));
  }
  function W(B) {
    if (n.tool.value !== "select" || a.value || n.draft.value) return;
    const K = document.elementFromPoint(B.clientX, B.clientY);
    if (!K || K.closest("[data-corner]")) return;
    const T = K.closest("[data-item]")?.dataset.item;
    T ? n.edit(n.index.value.get(T)) : e.readOnly || n.create("note", o.world(o.local(B)));
  }
  return { transform: f, target: h, down: E, move: P, up: L, cancel: _, doubleClick: W, space: a, scene: g, box: w, cursor: k, moving: u, marquee: i };
}
const Ou = 24, Qc = (e) => e.length >= 2 && e.every((t) => !t.locked && mn(t));
function ju(e) {
  let t = 0;
  return { offsets: e.map((o) => {
    const s = t;
    return t += o + Ou, s;
  }), total: t - Ou };
}
function e1(e) {
  _e(Qc(e));
  const t = e.length === 3 ? 3 : Math.ceil(Math.sqrt(e.length)), n = e.toSorted((u, h) => u.y - h.y || u.x - h.x), o = [], s = Array(t).fill(0);
  for (let u = 0; u < e.length; u += t) {
    const h = n.slice(u, u + t).sort((p, v) => p.x - v.x);
    o.push(h), h.forEach((p, v) => {
      s[v] = Math.max(s[v], p.w);
    });
  }
  const a = ju(s), i = ju(o.map((u) => Math.max(...u.map((h) => h.h)))), r = Ot(e), c = tt(r.x, -dt, dt - a.total), f = tt(r.y, -dt, dt - i.total);
  return o.flatMap(
    (u, h) => u.map((p, v) => ({ ...p, x: c + a.offsets[v], y: f + i.offsets[h] }))
  );
}
function rS(e, t) {
  if (!e || e.length > Ki) return null;
  const n = [];
  for (const [a] of e.matchAll(/[^\r\n]+/g)) {
    const i = a.trim();
    if (i && n.push(i), n.length > uo) break;
  }
  const o = e.length <= Js && t > 0, s = n.length > 1 && n.length <= t && n.every((a) => a.length <= Js);
  return { text: e, lines: n, single: o, multiple: s };
}
function lS(e, t, n, o) {
  _e(t ? e.multiple : e.single);
  const a = (t ? e.lines : [e.text]).map((u) => fo("note", n ? { text: u, color: n } : { text: u })), i = t ? e1(a) : a, r = Gt(Ot(i)), c = tt(o.x - r.x, -dt, dt - r.x * 2), f = tt(o.y - r.y, -dt, dt - r.y * 2);
  return i.map((u) => Cn(u, c, f));
}
function cS(e, t, n) {
  const o = "application/x-onespace-whiteboard", s = /* @__PURE__ */ Pe(null);
  $e(t.panel, (_) => {
    _ !== "paste" && (s.value = null);
  });
  let a, i = [];
  const r = () => t.selected.value.filter((_) => !_.locked), c = () => Bs(r(), t.artwork.value).filter((_) => !_.locked);
  function f(_) {
    const z = r();
    if (_.color)
      for (const S of z) t.palette.value[S.type] = _.color;
    t.commit(z.map((S) => ({ ...S, ..._ })));
  }
  function u() {
    t.remove(r());
  }
  function h(_, z) {
    t.commit(c().map((S) => Cn(S, _, z)));
  }
  function p(_) {
    !t.selected.value.length || !_.clipboardData || (_.preventDefault(), i = Bs(t.displayedSelection.value, t.sorted.value), a = vs(), _.clipboardData.setData("text/plain", i.map((z) => z.text).join(`
`)), _.clipboardData.setData(o, a), _.type === "cut" && !e.readOnly && u());
  }
  function v(_, z = !1) {
    if (!_.length) return;
    const S = Gt(Ot(_)), E = z && (Math.abs(n.camera.x - S.x) > 2 || Math.abs(n.camera.y - S.y) > 2), O = E ? n.camera.x - S.x : 30, R = E ? n.camera.y - S.y : 30;
    t.insert(y5(_, O, R));
  }
  function m(_ = !1) {
    const z = lS(s.value, _, t.palette.value.note, n.camera);
    t.insert(z), s.value = null, _ && n.fit(z, 1, "selection");
  }
  function g(_) {
    if (t.draft.value || e.readOnly || !e.active) return;
    if (a && _.clipboardData?.getData(o) === a) {
      _.preventDefault(), v(i, !0);
      return;
    }
    const z = _.clipboardData?.getData("text/plain");
    if (!z) return;
    _.preventDefault();
    const S = rS(z, uo - t.items.value.length);
    if (!S || !S.single && !S.multiple) {
      const E = !S || t.items.value.length + S.lines.length > uo;
      t.notice(
        d(E ? "Het whiteboard is te groot. Verwijder enkele objecten." : "Deze tekst is te lang voor één notitie.")
      );
      return;
    }
    S.lines.length && (s.value = S, S.lines.length >= 2 ? t.panel.value = "paste" : m());
  }
  function w(_) {
    const z = t.items.value.map((O) => O.z), S = r(), E = _ ? Math.max(...z) + 1 : Math.min(...z) - S.length;
    t.commit(S.map((O, R) => ({ ...O, z: E + R })));
  }
  function k() {
    const _ = t.selected.value, z = !_.every((S) => S.locked);
    t.commit(_.map((S) => ({ ...S, locked: z })));
  }
  function x(_, z) {
    const S = t.selected.value, E = S[0], O = {
      edit: () => t.edit(E),
      detach: () => va(E) && t.commit([gd(E, t.index.value)]),
      duplicate: () => v(Bs(t.displayedSelection.value, t.sorted.value)),
      vote: () => t.vote(E),
      delete: u,
      font: () => f({ fontSize: z }),
      bold: () => f({ bold: !E.bold }),
      color: () => f({ color: z }),
      lock: k,
      align: () => t.commit(m5(r(), z)),
      grid: () => {
        const R = e1(S);
        t.commit(R) && n.fit(R, 1.4, "selection");
      },
      front: () => w(!0),
      back: () => w(!1)
    };
    t.panel.value = "", t.safely(() => O[_]()), n.stage.value.focus({ preventScroll: !0 });
  }
  return { run: x, shift: h, paste: g, copy: p, insertNotes: m, clipboard: s };
}
const Au = ["text", "x", "y", "w", "h", "color", "bold", "fontSize", "flipX", "flipY", "points"];
function Na(e) {
  const { id: t, type: n, x: o, y: s, w: a, h: i, color: r, text: c, fontSize: f, bold: u, locked: h, votes: p } = e;
  return {
    id: t,
    type: n,
    x: o,
    y: s,
    w: a,
    h: i,
    color: r,
    text: c.slice(0, 500).replace(new RegExp("\\p{Cs}$", "u"), ""),
    fontSize: f,
    bold: u,
    locked: h,
    votes: Object.keys(p).length
  };
}
function uS(e, t, n) {
  function o({ offset: p = 0, limit: v = 20 } = {}) {
    _e(Number.isSafeInteger(p) && p >= 0 && Number.isInteger(v) && v >= 1 && v <= 50);
    const m = t.sorted.value.slice(p, p + v).map(Na);
    return { total: t.sorted.value.length, offset: p, items: m, selected: t.ids.value.slice(0, 50) };
  }
  function s(p) {
    const { width: v, height: m } = n.size;
    if (!e.active || !t.ready.value || !v || !m) return !1;
    const { x: g, y: w } = n.screen(p);
    return g < v && w < m && g + p.w * n.camera.zoom > 0 && w + p.h * n.camera.zoom > 0;
  }
  function a() {
    const p = t.selected.value;
    return !e.readOnly && p.length <= 20 && Qc(p) && p.every(s);
  }
  function i() {
    return {
      readOnly: e.readOnly,
      ready: t.ready.value,
      pending: !!(t.draft.value || t.commenting.value || t.presenting.value || t.panel.value === "paste"),
      canArrange: a(),
      canUndo: t.canReverse(!1),
      canRedo: t.canReverse(!0)
    };
  }
  function r() {
    return { ...o(), ...i(), selectedItems: t.displayedSelection.value.slice(0, 10).map(Na) };
  }
  function c() {
    const p = t.displayedSelection.value.filter(s), v = new Set(p.map((g) => g.id)), m = t.sorted.value.filter((g) => !v.has(g.id) && s(g));
    return {
      total: p.length + m.length,
      offset: 0,
      items: [...p, ...m].slice(0, 20).map(Na),
      selected: [...v].slice(0, 50),
      selectedItems: p.slice(0, 10).map(Na),
      ...i()
    };
  }
  function f(p) {
    const { type: v, ...m } = p;
    _e(v !== "comment"), _e(Object.keys(m).every((x) => Au.includes(x)));
    const g = fo(v, m), k = { ...dc(g, n.camera), ...m };
    return t.insert([k]), { id: k.id };
  }
  function u(p, v) {
    const { id: m, ...g } = v, w = t.index.value.get(m);
    if (_e(w), p === "board.vote") return { id: m, voted: t.vote(w) };
    if (w.locked) throw Error(d("Dit object is vergrendeld."));
    return p === "board.delete" ? t.remove([w]) : (_e(Object.keys(g).every((k) => Au.includes(k))), t.commit([{ ...w, ...g }])), { id: m };
  }
  async function h(p, v = {}) {
    if (_e(t.ready.value && e.active && pa(v)), p === "board.list") return o(v);
    if (i().pending) throw Error(d("Rond eerst de tekstbewerking af."));
    if (p === "board.focus")
      return t.focus(t.index.value.get(v.id)), { id: v.id };
    if (p === "board.fit")
      return n.fit(t.sorted.value), { zoom: n.camera.zoom };
    switch (t.writable(), p) {
      case "board.add":
        return f(v);
      case "board.update":
      case "board.delete":
      case "board.vote":
        return u(p, v);
      case "board.arrange": {
        _e(a() && v.mode === "grid" && Object.keys(v).length === 1);
        const m = e1(t.selected.value), g = t.commit(m);
        return g && n.fit(m, 1.4, "selection"), { count: m.length, changed: g };
      }
      case "board.template":
        return { ids: t.template(v.name) };
      case "board.undo":
      case "board.redo":
        return { changed: t.reverse(p === "board.redo", !0) };
      default:
        throw Error(d("Onbekende whiteboardopdracht."));
    }
  }
  return { context: r, visibleContext: c, execute: h };
}
const dS = { class: "wb-intro" }, fS = { class: "wb-intro-actions" }, hS = { class: "wb-starters" }, pS = ["onClick"], vS = {
  __name: "BoardIntro",
  emits: ["note", "templates", "workshop"],
  setup(e) {
    return (t, n) => (y(), $("div", dS, [
      n[2] || (n[2] = h4('<svg viewBox="0 0 280 128" width="252" height="115" fill="none" aria-hidden="true"><g transform="translate(48 27) rotate(-13 39 38)"><path d="M4 0H72Q76 0 76 4V65L63 78H4Q0 78 0 74V4Q0 0 4 0Z" fill="#aedaff"></path><path d="M63 78V67Q63 65 65 65H76" fill="#629bd9"></path><path d="M15 22h39M15 34h27m-27 12h34" stroke="#487dc6" stroke-width="4" stroke-linecap="round"></path></g><g transform="translate(158 18) rotate(12 38 38)"><path d="M5 0H70Q75 0 75 5V64L62 77H5Q0 77 0 72V5Q0 0 5 0Z" fill="#ffb9cf"></path><path d="M62 77V66Q62 64 64 64H75" fill="#d9789a"></path><path d="m31 35 9 9 18-21" stroke="#bd517c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path></g><g transform="translate(98 29) rotate(4 42 43)"><path d="M5 0H79Q84 0 84 5V70L68 86H5Q0 86 0 81V5Q0 0 5 0Z" fill="#ffe17d"></path><path d="M68 86V73Q68 70 71 70H84" fill="#e6ad3e"></path><path d="M36 50c0-7-8-8-8-17a14 14 0 0 1 28 0c0 9-8 10-8 17Zm1 6h10m-8 6h6" stroke="#805519" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.1"></path><path d="M20 31h-5m13-13-4-4m36 4 4-4m0 17h5" stroke="#a16b20" stroke-linecap="round" stroke-width="3"></path></g><path d="M4 74c11-18 25-7 13 1C6 82 3 59 34 54l-9-5m9 5-6 10" stroke="#5870a7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><path d="m242 79 27 12-10 4 7 11-6 4-7-11-6 9Z" fill="#805ddd" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"></path><path d="m236 74-8-4m17-1 1-8m7 13 7-5" stroke="#957be1" stroke-width="2.7" stroke-linecap="round"></path></svg>', 1)),
      b("h3", null, M(l(d)("Waar wil je beginnen?")), 1),
      b("p", null, M(l(d)("Dubbelklik op een lege plek om daar een notitie te plaatsen.")), 1),
      b("div", fS, [
        D(be, {
          icon: l(Hn),
          class: "wb-primary",
          label: l(d)("Notitie toevoegen"),
          onClick: n[0] || (n[0] = (o) => t.$emit("note"))
        }, {
          default: Ae(() => [
            ce(M(l(d)("Notitie toevoegen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"]),
        D(be, {
          icon: l(Ld),
          label: l(d)("Sjabloon kiezen"),
          onClick: n[1] || (n[1] = (o) => t.$emit("templates"))
        }, {
          default: Ae(() => [
            ce(M(l(d)("Sjabloon kiezen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"])
      ]),
      b("div", hS, [
        (y(!0), $(Z, null, ge(l(kd).slice(0, 3), (o) => (y(), $("button", {
          key: o.name,
          type: "button",
          class: "wb-starter",
          onClick: (s) => t.$emit("workshop", o.name)
        }, [
          D(Zi, {
            items: o.items,
            padding: 38
          }, null, 8, ["items"]),
          b("span", null, [
            ce(M(o.title), 1),
            D(l(Ji), { "aria-hidden": "true" })
          ])
        ], 8, pS))), 128))
      ])
    ]));
  }
}, mS = {
  key: 0,
  class: "wb-box wb-retained"
}, gS = { role: "status" }, yS = ["readonly", "maxlength", "aria-label", "placeholder"], bS = {
  __name: "BoardDraft",
  props: {
    readOnly: Boolean,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(null), { draft: o, safely: s, finish: a } = t.board, i = F(() => {
      const { screen: u, camera: h, size: p } = t.view, v = o.value.base, { x: m, y: g } = u(v), w = v.type === "frame", k = v.type === "text", x = tt(v.w * h.zoom, 164, Math.min(640, p.width - 24)), _ = tt(
        (w ? 59 : v.h) * h.zoom,
        58,
        Math.min(480, p.height - (t.readOnly ? 120 : 24))
      );
      return {
        left: tt(m, 12, p.width - x - 12) + "px",
        top: tt(g, t.readOnly ? 100 : 12, p.height - _ - 12) + "px",
        width: x + "px",
        height: _ + "px",
        fontFamily: mc,
        fontSize: tt(v.fontSize * h.zoom, 16, 48) + "px",
        fontWeight: v.bold ? "700" : "400",
        textAlign: w || k ? "left" : "center",
        backgroundColor: k ? "var(--wb-paper)" : v.color,
        color: k ? "var(--wb-ink)" : il(v.color)
      };
    });
    function r(u) {
      u.isComposing || u.shiftKey || t.readOnly || o.value.base.type === "text" && !u.ctrlKey && !u.metaKey || (u.preventDefault(), s(a), t.view.stage.value.focus({ preventScroll: !0 }));
    }
    function c(u) {
      u.isComposing || u.altKey || !(u.ctrlKey || u.metaKey) || u.key.toLowerCase() === "s" && s(a);
    }
    function f() {
      o.value = null, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return $e(
      () => t.readOnly,
      async (u) => {
        u || (await yt(), n.value?.focus({ preventScroll: !0 }));
      }
    ), at(() => {
      n.value.focus({ preventScroll: !0 }), n.value.select();
    }), (u, h) => (y(), $(Z, null, [
      e.readOnly ? (y(), $("div", mS, [
        b("span", gS, M(l(d)("Alleen-lezen. Kopieer de tekst of bewaar het bord als kopie.")), 1),
        D(be, {
          icon: l(us),
          label: l(d)("Concept verwijderen"),
          onClick: f
        }, null, 8, ["icon", "label"])
      ])) : A("", !0),
      Pt(b("textarea", {
        ref_key: "input",
        ref: n,
        "onUpdate:modelValue": h[0] || (h[0] = (p) => l(o).text = p),
        class: "wb-draft",
        style: Te(i.value),
        readonly: e.readOnly,
        maxlength: l(Js),
        "aria-label": l(d)("Tekst bewerken"),
        placeholder: l(d)("Typ hier…"),
        onKeydown: [
          c,
          It(r, ["enter"])
        ],
        onBlur: h[1] || (h[1] = (p) => l(s)(l(a)))
      }, null, 44, yS), [
        [xn, l(o).text]
      ])
    ], 64));
  }
}, Dl = "!outside";
function wS(e, t) {
  if (e.type === "comment") return null;
  const n = Object.keys(e.votes).length, o = ["pen", "arrow"].includes(e.type) ? "" : e.text.trim();
  return !n && (e.type !== "note" || !o) ? null : {
    id: e.id,
    title: o || wt[e.type].label,
    color: e.color,
    sticky: e.type === "note" && !!o,
    mine: !!t && Object.hasOwn(e.votes, t),
    score: n
  };
}
function kS(e, t) {
  return t.row.score - e.row.score || e.item.y - t.item.y || e.item.x - t.item.x || (e.item.id < t.item.id ? -1 : 1);
}
function xS(e, t, n, o) {
  const s = t.find((r) => r.id === n);
  if (n && !s && (n !== Dl || !t.length)) return null;
  const a = [];
  for (const r of e) {
    const c = wS(r, o);
    c && (s && !fi(s, r) || n === Dl && t.some((f) => fi(f, r)) || a.push({ row: c, item: r }));
  }
  a.sort(kS);
  let i = null;
  return a.map(({ row: r }, c) => {
    const f = a[c - 1]?.row.score, u = a[c + 1]?.row.score;
    return r.score !== f && (i = r.score ? c + 1 : null), { ...r, rank: i, tied: !!i && (r.score === f || r.score === u) };
  });
}
function $S(e, t, n) {
  const o = t.trim().toLocaleLowerCase(as), s = (e || []).filter(
    (r) => (!n || r.score) && (!o || r.title.toLocaleLowerCase(as).includes(o))
  ), a = s.reduce((r, c) => r + c.score, 0), i = s.filter((r) => r.mine).length;
  return { rows: s, total: a, mine: i, maximum: e?.[0]?.score || 0 };
}
function Lu(e) {
  const t = String(e).replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, " ").trim(), n = t.normalize("NFKC").replace(/^[\s\p{Cf}]+/u, "");
  return '"' + (/^[=+@-]/u.test(n) ? "'" + t : t).replaceAll('"', '""') + '"';
}
function MS(e) {
  const t = [d("Rang"), d("Idee"), d("Aantal stemmen")].map(Lu).join(","), n = e.map(({ rank: o, title: s, score: a }) => [o ?? "", s, a].map(Lu).join(","));
  return "\uFEFF" + [t, ...n, ""].join(`\r
`);
}
function _S(e) {
  _e(e.length > 0);
  const { x: t, y: n, w: o, h: s } = Ot(e, 44), a = Math.min(2, 4096 / Math.max(o, s)), i = Math.max(1, Math.ceil(o * a)), r = Math.max(1, Math.ceil(s * a)), c = document.createElement("div"), f = [t, n, o, s].join(" "), u = e.toSorted(fc).map((m) => Xt(gc, { item: m, exporting: !0 })), h = Xt("rect", { x: t, y: n, width: o, height: s, fill: "#f8fafc" });
  oi(Xt("svg", { viewBox: f, width: i, height: r }, [h, ...u]), c);
  const p = new XMLSerializer().serializeToString(c.firstElementChild);
  oi(null, c);
  const v = p.replace(new RegExp("(?![\\t\\n\\r])(?:\\p{Cc}|\\ufffe|\\uffff)", "gu"), "�");
  return new Blob([v], { type: "image/svg+xml;charset=utf-8" });
}
async function CS(e) {
  const t = URL.createObjectURL(e);
  try {
    const n = new Image();
    n.src = t, await n.decode();
    const o = document.createElement("canvas");
    return o.width = n.naturalWidth, o.height = n.naturalHeight, o.getContext("2d").drawImage(n, 0, 0), await new Promise((s) => o.toBlob(s, "image/png"));
  } finally {
    URL.revokeObjectURL(t);
  }
}
async function zS(e, t, n) {
  const o = _S(e), s = n === "png" ? await CS(o) : o;
  if (!s) throw Error(d("Exporteren mislukt. Probeer een kleinere selectie."));
  b0(s, (t || "Whiteboard").replace(/\.osboard$/i, "") + "." + n);
}
function b0(e, t) {
  const n = document.createElement("a");
  n.download = t, n.href = URL.createObjectURL(e), n.click(), setTimeout(() => URL.revokeObjectURL(n.href), 3e4);
}
const SS = ["aria-label", "onKeydown"], ES = { class: "wb-heading" }, OS = {
  class: "wb-totals",
  role: "status",
  "aria-atomic": "true"
}, jS = { key: 0 }, AS = { class: "wb-vote-controls" }, LS = {
  key: 0,
  class: "wb-scope"
}, TS = ["aria-label"], PS = { value: "" }, IS = ["value"], DS = ["value"], RS = ["value"], NS = { class: "wb-vote-filter" }, BS = { class: "wb-search" }, VS = ["aria-label", "placeholder"], FS = ["aria-label"], qS = ["aria-posinset", "aria-setsize"], HS = { class: "wb-rank" }, US = { class: "wb-sr" }, WS = { "aria-hidden": "true" }, KS = {
  key: 0,
  "aria-hidden": "true"
}, GS = ["aria-label", "title", "onClick"], XS = {
  key: 0,
  class: "wb-vote-track",
  "aria-hidden": "true"
}, ZS = {
  key: 1,
  class: "wb-score"
}, YS = { class: "wb-sr" }, JS = {
  key: 1,
  class: "wb-no-results"
}, QS = { class: "wb-vote-foot" }, eE = { key: 0 }, tE = { key: 0 }, zs = 50, nE = {
  __name: "BoardVoting",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    actor: String,
    active: Boolean,
    readOnly: Boolean,
    canCreateTask: Boolean
  },
  emits: ["task"],
  setup(e, { emit: t }) {
    const n = e, o = t, { panel: s, tool: a, selected: i, sorted: r, frames: c, index: f, vote: u, focus: h, safely: p, ready: v, draft: m } = n.board, g = /* @__PURE__ */ H(""), w = /* @__PURE__ */ H(""), k = /* @__PURE__ */ H(!1), x = /* @__PURE__ */ H(null), _ = /* @__PURE__ */ H(null), z = /* @__PURE__ */ H(zs), S = F(() => n.active && !n.readOnly && _n(n.actor)), E = F(() => xS(r.value, c.value, g.value, n.actor)), O = F(() => $S(E.value, w.value, k.value)), R = F(() => O.value.rows.slice(0, z.value)), P = F(() => E.value ? w.value.trim() || k.value || g.value ? d("Geen ideeën voor deze filters.") : d("Voeg plaknotities toe om ideeën te verzamelen.") : d("Kies een ander kader om de resultaten te bekijken."));
    function N(oe, ie) {
      return oe.text.trim() ? ie + 1 + " · " + oe.text.trim().slice(0, 120) : d("Kader {number}", { number: ie + 1 });
    }
    function V(oe) {
      if (!oe.rank) return d("Nog geen stemmen");
      const ie = { number: oe.rank };
      return oe.tied ? d("Gedeelde plaats {number}", ie) : d("Plaats {number}", ie);
    }
    function L(oe) {
      const ie = { idea: oe.title };
      return (oe.mine ? d("Trek stem op {idea} in", ie) : d("Stem op {idea}", ie)) + " · " + oe.score;
    }
    function W() {
      s.value = "", n.view.stage.value?.focus({ preventScroll: !0 });
    }
    function B(oe) {
      const ie = f.value.get(oe);
      ie && h(ie);
    }
    function K(oe) {
      const ie = f.value.get(oe);
      !S.value || !ie || p(() => u(ie));
    }
    async function T() {
      const oe = document.activeElement;
      if (!_.value?.contains(oe)) return;
      const ie = oe.matches(":focus-visible");
      if (await yt(), !(document.activeElement !== document.body && document.activeElement !== oe)) {
        if (!oe.isConnected) return x.value?.focus({ preventScroll: !0 });
        document.activeElement !== oe && oe.focus({ preventScroll: !0 }), ie && oe.scrollIntoView({ block: "nearest" });
      }
    }
    $e(() => s.value === "voting" && O.value.rows, T);
    async function I() {
      const oe = z.value;
      z.value += zs, await yt(), _.value?.querySelectorAll(".wb-jump")[oe]?.focus();
    }
    function G(oe) {
      !oe.isTrusted || !n.active || !v.value || m.value || !O.value.rows.length || p(() => {
        const ie = MS(O.value.rows);
        b0(new Blob([ie], { type: "text/csv;charset=utf-8" }), "voting-results.csv");
      });
    }
    return $e([g, w, k], () => {
      z.value = zs, _.value && (_.value.scrollTop = 0);
    }), $e(s, async (oe) => {
      oe === "voting" && (z.value = zs, a.value = "select", i.value.length === 1 && i.value[0].type === "frame" && (g.value = i.value[0].id), await yt(), x.value?.focus({ preventScroll: !0 }));
    }), (oe, ie) => l(s) === "voting" ? (y(), $("aside", {
      key: 0,
      ref_key: "root",
      ref: x,
      class: "wb-box wb-pop wb-voting",
      tabindex: "-1",
      "aria-label": l(d)("Stemresultaten"),
      onKeydown: It(Ve(W, ["prevent", "stop"]), ["esc"])
    }, [
      b("div", ES, [
        D(l(cl), { "aria-hidden": "true" }),
        b("h3", null, M(l(d)("Stemresultaten")), 1),
        D(be, {
          icon: l(_t),
          label: l(d)("Sluiten"),
          onClick: W
        }, null, 8, ["icon", "label"])
      ]),
      b("div", OS, [
        b("span", null, [
          b("b", null, M(O.value.rows.length), 1),
          ce(M(l(d)("Ideeën")), 1)
        ]),
        b("span", null, [
          b("b", null, M(O.value.total), 1),
          ce(M(l(d)("Aantal stemmen")), 1)
        ]),
        S.value ? (y(), $("span", jS, [
          b("b", null, M(O.value.mine), 1),
          ce(M(l(d)("Mijn stemmen")), 1)
        ])) : A("", !0)
      ]),
      b("div", AS, [
        l(c).length || g.value ? (y(), $("div", LS, [
          D(l(tr), { "aria-hidden": "true" }),
          Pt(b("select", {
            "onUpdate:modelValue": ie[0] || (ie[0] = (ne) => g.value = ne),
            "aria-label": l(d)("Filter op kader")
          }, [
            b("option", PS, M(l(d)("Hele bord")), 1),
            E.value ? A("", !0) : (y(), $("option", {
              key: 0,
              disabled: "",
              value: g.value
            }, M(l(d)("Kader verwijderd")), 9, IS)),
            (y(!0), $(Z, null, ge(l(c), (ne, ve) => (y(), $("option", {
              key: ne.id,
              value: ne.id
            }, M(N(ne, ve)), 9, DS))), 128)),
            l(c).length ? (y(), $("option", {
              key: 1,
              value: l(Dl)
            }, M(l(d)("Buiten kaders")), 9, RS)) : A("", !0)
          ], 8, TS), [
            [W2, g.value]
          ]),
          D(l(er), { "aria-hidden": "true" })
        ])) : A("", !0),
        b("div", NS, [
          b("div", BS, [
            D(l(Ro), { "aria-hidden": "true" }),
            Pt(b("input", {
              "onUpdate:modelValue": ie[1] || (ie[1] = (ne) => w.value = ne),
              type: "search",
              "aria-label": l(d)("Zoek een idee"),
              placeholder: l(d)("Zoek een idee")
            }, null, 8, VS), [
              [xn, w.value]
            ])
          ]),
          D(be, {
            icon: k.value ? l(qd) : l(ms),
            label: l(d)("Alleen met stemmen"),
            "aria-pressed": k.value,
            onClick: ie[2] || (ie[2] = (ne) => k.value = !k.value)
          }, {
            default: Ae(() => [
              ce(M(l(d)("Alleen met stemmen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"])
        ])
      ]),
      O.value.rows.length ? (y(), $("div", {
        key: 0,
        ref_key: "list",
        ref: _,
        class: "wb-ballots"
      }, [
        b("ol", {
          "aria-label": l(d)("Ideeën")
        }, [
          (y(!0), $(Z, null, ge(R.value, (ne, ve) => (y(), $("li", {
            "aria-posinset": ve + 1,
            "aria-setsize": O.value.rows.length,
            key: ne.id,
            class: Qe({ "wb-first": ne.rank === 1 })
          }, [
            b("div", HS, [
              b("span", US, M(V(ne)), 1),
              b("b", WS, M(ne.rank || "—"), 1),
              ne.tied ? (y(), $("small", KS, M(l(d)("Gelijkspel")), 1)) : A("", !0)
            ]),
            b("button", {
              type: "button",
              class: "wb-jump",
              "aria-label": l(d)("Ga naar {idea}", { idea: ne.title }),
              title: ne.title,
              onClick: (we) => B(ne.id)
            }, [
              b("span", null, [
                b("i", {
                  style: Te({ backgroundColor: ne.color })
                }, null, 4),
                ce(M(ne.title), 1)
              ]),
              O.value.maximum ? (y(), $("span", XS, [
                b("i", {
                  style: Te({ width: ne.score / O.value.maximum * 100 + "%" })
                }, null, 4)
              ])) : A("", !0)
            ], 8, GS),
            S.value ? (y(), se(be, {
              key: 0,
              class: "wb-score",
              icon: l(hl),
              label: L(ne),
              "aria-pressed": ne.mine,
              onClick: (we) => K(ne.id)
            }, {
              default: Ae(() => [
                ce(M(ne.score), 1)
              ]),
              _: 2
            }, 1032, ["icon", "label", "aria-pressed", "onClick"])) : (y(), $("span", ZS, [
              D(l(hl), { "aria-hidden": "true" }),
              b("span", YS, M(l(d)("Aantal stemmen")), 1),
              ce(M(ne.score), 1)
            ])),
            ne.sticky && e.canCreateTask && !e.readOnly ? (y(), se(be, {
              key: 2,
              icon: l(Pd),
              label: l(d)("Taak maken van {idea}", { idea: ne.title }),
              onClick: (we) => o("task", we, ne.id)
            }, null, 8, ["icon", "label", "onClick"])) : A("", !0)
          ], 10, qS))), 128))
        ], 8, FS),
        z.value < O.value.rows.length ? (y(), se(be, {
          key: 0,
          label: l(d)("Meer tonen"),
          onClick: I
        }, {
          default: Ae(() => [
            ce(M(l(d)("Meer tonen")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : A("", !0)
      ], 512)) : (y(), $("p", JS, M(P.value), 1)),
      b("div", QS, [
        O.value.rows.length ? (y(), $("p", eE, M(S.value ? l(d)("Eén stem per idee. Kies een idee om ernaartoe te gaan.") : l(d)("Kies een idee om het op het bord te bekijken.")), 1)) : A("", !0),
        D(be, {
          label: l(d)("Resultaten als CSV"),
          icon: l(Oo),
          disabled: !O.value.rows.length,
          "aria-description": l(d)("Alleen rang, idee en aantal stemmen worden geëxporteerd."),
          onClick: G
        }, {
          default: Ae(() => [
            ce(M(l(d)("Resultaten als CSV")), 1),
            O.value.rows.length > zs ? (y(), $("span", tE, "(" + M(O.value.rows.length) + ")", 1)) : A("", !0)
          ]),
          _: 1
        }, 8, ["label", "icon", "disabled", "aria-description"])
      ])
    ], 40, SS)) : A("", !0);
  }
}, oE = { class: "wb-history wb-box" }, sE = { class: "wb-label" }, aE = { class: "wb-label" }, iE = {
  key: 0,
  class: "wb-badge"
}, rE = { key: 0 }, lE = {
  key: 0,
  class: "wb-box wb-pop wb-timer"
}, cE = { class: "wb-heading" }, uE = { class: "wb-timer-row" }, dE = { class: "wb-secondary wb-box" }, fE = { class: "wb-label" }, hE = {
  key: 0,
  class: "wb-badge"
}, pE = { class: "wb-label" }, vE = { class: "wb-zoom wb-box" }, mE = {
  __name: "BoardToolbar",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    readOnly: Boolean,
    facilitated: Boolean,
    count: Number,
    show: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { panel: n, canUndo: o, canRedo: s, sorted: a, frames: i, reverse: r, safely: c, notice: f } = t.board, { camera: u, zoom: h, fit: p } = t.view, v = /* @__PURE__ */ H(5), m = /* @__PURE__ */ H(0), g = /* @__PURE__ */ H(!1), w = F(() => Math.floor(m.value / 60) + ":" + String(m.value % 60).padStart(2, "0")), k = F(() => (u.zoom * 100).toFixed(u.zoom < 0.1 ? 2 : 0) + "%");
    let x, _;
    function z(R) {
      n.value = n.value === R ? "" : R;
    }
    function S() {
      clearInterval(x), g.value = !1, m.value = 0;
    }
    function E() {
      m.value = Math.max(0, Math.ceil((_ - Date.now()) / 1e3)), m.value || (S(), f(d("De tijd is om.")));
    }
    function O() {
      if (g.value) {
        clearInterval(x), g.value = !1;
        return;
      }
      m.value ||= v.value * 60, _ = Date.now() + m.value * 1e3, g.value = !0, x = setInterval(E, 250), n.value = "";
    }
    return $e(
      () => t.facilitated,
      (R) => {
        R && (S(), n.value === "timer" && (n.value = ""));
      }
    ), ot(S), (R, P) => (y(), $(Z, null, [
      b("div", oE, [
        e.readOnly ? A("", !0) : (y(), $(Z, { key: 0 }, [
          D(be, {
            icon: l(sr),
            label: l(d)("Ongedaan maken"),
            shortcut: "Ctrl + Z",
            disabled: !l(o),
            onClick: P[0] || (P[0] = (N) => l(c)(() => l(r)()))
          }, null, 8, ["icon", "label", "disabled"]),
          D(be, {
            icon: l($c),
            label: l(d)("Opnieuw uitvoeren"),
            shortcut: "Ctrl + Shift + Z",
            disabled: !l(s),
            onClick: P[1] || (P[1] = (N) => l(c)(() => l(r)(!0)))
          }, null, 8, ["icon", "label", "disabled"]),
          P[20] || (P[20] = b("i", { class: "wb-divider" }, null, -1)),
          D(be, {
            icon: l(Ld),
            label: l(d)("Sjablonen"),
            "aria-expanded": l(n) === "templates",
            onClick: P[2] || (P[2] = (N) => z("templates"))
          }, {
            default: Ae(() => [
              b("span", sE, M(l(d)("Sjablonen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-expanded"])
        ], 64)),
        D(be, {
          icon: l(c6),
          label: l(d)("Kaders") + (l(i).length ? " " + l(i).length : ""),
          "aria-expanded": l(n) === "frames",
          onClick: P[3] || (P[3] = (N) => z("frames"))
        }, {
          default: Ae(() => [
            b("span", aE, M(l(d)("Kaders")), 1),
            l(i).length ? (y(), $("small", iE, M(" " + l(i).length), 1)) : A("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        D(be, {
          icon: l(Ro),
          label: l(d)("Zoeken op bord"),
          shortcut: "Ctrl + F",
          "aria-expanded": l(n) === "find",
          onClick: P[4] || (P[4] = (N) => z("find"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        e.facilitated ? A("", !0) : (y(), se(be, {
          key: 1,
          class: "wb-countdown",
          icon: l(Ud),
          label: m.value ? l(d)("Timer") + " " + w.value : l(d)("Timer"),
          "aria-expanded": l(n) === "timer",
          onClick: P[5] || (P[5] = (N) => z("timer"))
        }, {
          default: Ae(() => [
            m.value ? (y(), $("span", rE, M(w.value), 1)) : A("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]))
      ]),
      !e.facilitated && l(n) === "timer" ? (y(), $("div", lE, [
        b("div", cE, [
          b("h3", null, M(l(d)("Mijn timer")), 1),
          D(be, {
            icon: l(_t),
            label: l(d)("Sluiten"),
            onClick: P[6] || (P[6] = (N) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        b("div", uE, [
          m.value ? (y(), $(Z, { key: 0 }, [
            D(be, {
              icon: l(jo),
              label: l(d)("Opnieuw instellen"),
              onClick: S
            }, null, 8, ["icon", "label"]),
            b("strong", null, M(w.value), 1)
          ], 64)) : (y(), $(Z, { key: 1 }, [
            D(be, {
              icon: l(ta),
              label: l(d)("Minuut eraf"),
              disabled: v.value <= 1,
              onClick: P[7] || (P[7] = (N) => v.value--)
            }, null, 8, ["icon", "label", "disabled"]),
            b("strong", null, M(l(d)("{minutes} min", { minutes: v.value })), 1),
            D(be, {
              icon: l(Hn),
              label: l(d)("Minuut erbij"),
              disabled: v.value >= 90,
              onClick: P[8] || (P[8] = (N) => v.value++)
            }, null, 8, ["icon", "label", "disabled"])
          ], 64)),
          D(be, {
            icon: g.value ? l(dl) : l(na),
            class: "wb-primary",
            label: g.value ? l(d)("Pauzeren") : l(d)("Starten"),
            onClick: O
          }, null, 8, ["icon", "label"])
        ])
      ])) : A("", !0),
      b("div", dE, [
        D(be, {
          class: "wb-voting-wide",
          icon: l(cl),
          label: l(d)("Stemronde"),
          "aria-expanded": l(n) === "voting",
          onClick: P[9] || (P[9] = (N) => z("voting"))
        }, {
          default: Ae(() => [
            b("span", fE, M(l(d)("Stemronde")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        D(be, {
          icon: l(V6),
          label: l(d)("Opmerkingen") + (e.count ? " " + e.count : ""),
          "aria-expanded": l(n) === "comments",
          onClick: P[10] || (P[10] = (N) => z("comments"))
        }, {
          default: Ae(() => [
            e.count ? (y(), $("small", hE, M(e.count), 1)) : A("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        D(be, {
          icon: l(Oo),
          label: l(d)("Exporteren"),
          "aria-expanded": l(n) === "export",
          onClick: P[11] || (P[11] = (N) => z("export"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        P[21] || (P[21] = b("i", { class: "wb-divider" }, null, -1)),
        D(be, {
          icon: l(na),
          label: l(d)("Presenteren"),
          class: "wb-present",
          disabled: !l(a).length,
          onClick: P[12] || (P[12] = (N) => e.show.start())
        }, {
          default: Ae(() => [
            b("span", pE, M(l(d)("Presenteren")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "disabled"])
      ]),
      b("div", vE, [
        D(be, {
          class: "wb-voting-small",
          icon: l(cl),
          label: l(d)("Stemronde"),
          "aria-expanded": l(n) === "voting",
          onClick: P[13] || (P[13] = (N) => z("voting"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        D(be, {
          icon: l(m6),
          label: l(d)("Sneltoetsen"),
          shortcut: "?",
          "aria-expanded": l(n) === "shortcuts",
          onClick: P[14] || (P[14] = (N) => z("shortcuts"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        D(be, {
          icon: l(P6),
          label: l(d)("Minikaart"),
          disabled: !l(a).length,
          "aria-expanded": l(n) === "map",
          onClick: P[15] || (P[15] = (N) => z("map"))
        }, null, 8, ["icon", "label", "disabled", "aria-expanded"]),
        P[22] || (P[22] = b("i", { class: "wb-divider" }, null, -1)),
        D(be, {
          icon: l(ta),
          label: l(d)("Uitzoomen"),
          shortcut: "−",
          disabled: l(u).zoom <= 5e-5,
          onClick: P[16] || (P[16] = (N) => l(h)(l(u).zoom / 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        D(be, {
          label: l(d)("Terug naar 100%") + (k.value === "100%" ? "" : " · " + k.value),
          shortcut: "0",
          onClick: P[17] || (P[17] = (N) => l(h)(1))
        }, {
          default: Ae(() => [
            ce(M(k.value), 1)
          ]),
          _: 1
        }, 8, ["label"]),
        D(be, {
          icon: l(Hn),
          label: l(d)("Inzoomen"),
          shortcut: "+",
          disabled: l(u).zoom >= 5,
          onClick: P[18] || (P[18] = (N) => l(h)(l(u).zoom * 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        P[23] || (P[23] = b("i", { class: "wb-divider" }, null, -1)),
        D(be, {
          icon: l(Mc),
          label: l(d)("Alles in beeld"),
          shortcut: "Shift + 1",
          onClick: P[19] || (P[19] = (N) => l(p)(l(a)))
        }, null, 8, ["icon", "label"])
      ])
    ], 64));
  }
}, gE = ["rectangle", "ellipse", "diamond", "text", "arrow", "line", "freedraw", "frame"], $o = (e) => Number.isFinite(e) && Math.abs(e) <= dt;
function yE(e, t) {
  const { points: n, type: o, strokeColor: s } = e;
  _e(Array.isArray(n) && n.length >= 2 && n.length <= lc);
  const a = n.map((r) => {
    _e(Array.isArray(r) && r.length === 2 && r.every($o));
    const c = t.x + r[0], f = t.y + r[1];
    return _e($o(c) && $o(f)), { x: c, y: f };
  }), i = Gi(s) ? s : void 0;
  return hc(a[0], a.at(-1), o === "arrow" ? "arrow" : "pen", i, a);
}
function bE(e) {
  const { type: t, x: n, y: o, width: s, height: a, backgroundColor: i, strokeColor: r, fontSize: c } = e;
  if (_e($o(n) && $o(o)), ["line", "arrow", "freedraw"].includes(t)) return yE(e, { x: n, y: o });
  _e($o(s) && $o(a) && s >= 0 && a >= 0);
  const f = { x: n, y: o, w: Math.max(1, s), h: Math.max(1, a) }, u = t === "text" ? r : i;
  return Gi(u) && (f.color = u), t === "text" && (f.text = e.text, Number.isFinite(c) && (f.fontSize = tt(c, 10, 96))), t === "frame" && (f.text = e.name || ""), fo(t, f);
}
async function wE(e) {
  _e(e.size > 0 && e.size <= Ki);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    throw Error(d("Dit is geen geldige Excalidraw-tekening."));
  }
  _e(t?.type === "excalidraw" && Array.isArray(t.elements) && t.elements.length <= uo);
  const n = [];
  let o = 0;
  for (const s of t.elements)
    if (_e(pa(s)), !s.isDeleted) {
      if (!gE.includes(s.type)) {
        ++o;
        continue;
      }
      n.push(bE(s));
    }
  if (!n.length) throw Error(d("Deze tekening bevat geen ondersteunde objecten."));
  return { entries: n, skipped: o };
}
const kE = ["aria-label"], xE = { class: "wb-gallery-body" }, $E = { class: "wb-gallery-top" }, ME = {
  key: 0,
  role: "alert"
}, _E = { class: "wb-samples" }, CE = ["onClick"], zE = { class: "wb-import-picture" }, SE = ["aria-label"], EE = {
  __name: "BoardGallery",
  props: { board: { type: Object, required: !0 } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(null), o = /* @__PURE__ */ H(null), s = /* @__PURE__ */ H(!1), a = /* @__PURE__ */ H(""), { panel: i, template: r, append: c, notice: f } = t.board;
    function u(p) {
      try {
        r(p, s.value);
      } catch (v) {
        a.value = v.message;
      }
    }
    async function h() {
      const p = o.value.files[0];
      if (p) {
        o.value.value = "";
        try {
          const { entries: v, skipped: m } = await wE(p);
          if (!n.value?.open) return;
          c(v), m && f(d("Niet-ondersteunde objecten overgeslagen: {count}", { count: m }));
        } catch (v) {
          a.value = v.message;
        }
      }
    }
    return at(() => n.value.showModal()), (p, v) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-gallery",
      "aria-label": l(d)("Sjablonen"),
      onCancel: v[3] || (v[3] = Ve((m) => i.value = "", ["prevent"])),
      onClick: v[4] || (v[4] = Ve((m) => i.value = "", ["self"]))
    }, [
      b("div", xE, [
        b("div", $E, [
          b("h3", null, M(l(d)("Sjablonen")), 1),
          D(be, {
            icon: s.value ? l(qd) : l(ms),
            label: l(d)("Met lege notities beginnen"),
            "aria-pressed": s.value,
            onClick: v[0] || (v[0] = (m) => s.value = !s.value)
          }, {
            default: Ae(() => [
              ce(M(l(d)("Met lege notities beginnen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"]),
          D(be, {
            icon: l(_t),
            label: l(d)("Sluiten"),
            onClick: v[1] || (v[1] = (m) => i.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        a.value ? (y(), $("p", ME, M(a.value), 1)) : A("", !0),
        b("div", _E, [
          (y(!0), $(Z, null, ge(l(kd), (m) => (y(), $("button", {
            key: m.name,
            type: "button",
            class: "wb-template",
            onClick: (g) => u(m.name)
          }, [
            D(Zi, {
              items: m.items,
              padding: 50
            }, null, 8, ["items"]),
            b("span", null, [
              b("b", null, M(m.title), 1),
              D(l(Ji), { "aria-hidden": "true" })
            ]),
            b("small", null, M(m.hint), 1)
          ], 8, CE))), 128)),
          b("button", {
            type: "button",
            class: "wb-import",
            onClick: v[2] || (v[2] = (m) => o.value.click())
          }, [
            b("span", zE, [
              D(l(Qm), { "aria-hidden": "true" })
            ]),
            b("b", null, M(l(d)("Excalidraw importeren")), 1),
            b("small", null, M(l(d)("Alleen basisvormen, lijnen, kaders en tekst.")), 1)
          ]),
          b("input", {
            ref_key: "upload",
            ref: o,
            type: "file",
            accept: ".excalidraw",
            hidden: "",
            "aria-label": l(d)("Excalidraw-bestand"),
            onChange: h
          }, null, 40, SE)
        ])
      ])
    ], 40, kE));
  }
}, OE = ["aria-label"], jE = { class: "wb-heading" }, AE = {
  key: 0,
  class: "wb-detail-text"
}, LE = { class: "wb-search" }, TE = ["aria-label", "placeholder"], PE = {
  key: 0,
  class: "wb-results"
}, IE = ["onClick"], DE = { key: 0 }, RE = { key: 1 }, NE = {
  key: 3,
  class: "wb-key-list"
}, BE = {
  __name: "BoardPanels",
  props: { board: { type: Object, required: !0 }, filename: String, readOnly: Boolean },
  setup(e) {
    const t = e, { sorted: n, displayedSelection: o, panel: s, focus: a, notice: i } = t.board, r = {
      shortcuts: d("Sneltoetsen"),
      find: d("Zoeken op bord"),
      export: d("Exporteren"),
      detail: d("Tekst")
    }, c = /* @__PURE__ */ H(null), f = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(!1), h = (m) => Object.keys(m.votes).length, p = F(() => {
      const m = f.value.toLocaleLowerCase().trim(), g = n.value.filter(
        (w) => (w.text + " " + wt[w.type].label).toLocaleLowerCase().includes(m)
      );
      return u.value && g.sort((w, k) => h(k) - h(w)), g;
    });
    $e(
      s,
      async () => {
        await yt(), s.value === "find" && c.value?.focus();
      },
      { immediate: !0 }
    );
    async function v(m, g) {
      s.value = "";
      try {
        await zS(m, t.filename, g);
      } catch {
        i(d("Exporteren mislukt. Probeer een kleinere selectie."));
      }
    }
    return (m, g) => l(s) === "templates" && !e.readOnly ? (y(), se(EE, {
      key: 0,
      board: e.board
    }, null, 8, ["board"])) : Object.hasOwn(r, l(s)) ? (y(), $("div", {
      key: 1,
      class: Qe(["wb-box wb-pop", "wb-" + l(s)]),
      role: "region",
      "aria-label": r[l(s)]
    }, [
      b("div", jE, [
        b("h3", null, M(r[l(s)]), 1),
        D(be, {
          icon: l(_t),
          label: l(d)("Sluiten"),
          onClick: g[0] || (g[0] = (w) => s.value = "")
        }, null, 8, ["icon", "label"])
      ]),
      l(s) === "detail" ? (y(), $("p", AE, M(l(o)[0]?.text), 1)) : l(s) === "find" ? (y(), $(Z, { key: 1 }, [
        b("div", LE, [
          D(l(Ro), { "aria-hidden": "true" }),
          Pt(b("input", {
            ref_key: "search",
            ref: c,
            "onUpdate:modelValue": g[1] || (g[1] = (w) => f.value = w),
            type: "search",
            "aria-label": l(d)("Tekst of objecttype"),
            placeholder: l(d)("Tekst of objecttype")
          }, null, 8, TE), [
            [xn, f.value]
          ]),
          D(be, {
            icon: l(Nv),
            label: l(d)("Sorteren op stemmen"),
            "aria-pressed": u.value,
            onClick: g[2] || (g[2] = (w) => u.value = !u.value)
          }, null, 8, ["icon", "label", "aria-pressed"])
        ]),
        p.value.length ? (y(), $("div", PE, [
          (y(!0), $(Z, null, ge(p.value, (w) => (y(), $("button", {
            key: w.id,
            type: "button",
            onClick: (k) => l(a)(w)
          }, [
            (y(), se(Et(l(wt)[w.type].icon), { "aria-hidden": "true" })),
            b("span", null, M(w.text || l(wt)[w.type].label), 1),
            u.value || h(w) ? (y(), $("small", DE, M(l(d)("Stemmen: {count}", { count: h(w) })), 1)) : A("", !0)
          ], 8, IE))), 128))
        ])) : (y(), $("p", RE, M(l(d)("Geen objecten gevonden")), 1))
      ], 64)) : l(s) === "export" ? (y(), $(Z, { key: 2 }, ge(["png", "svg"], (w) => (y(), $(Z, { key: w }, [
        D(be, {
          icon: l(Oo),
          disabled: !l(n).length,
          label: l(d)("Bord als {format}", { format: w.toUpperCase() }),
          onClick: (k) => v(l(n), w)
        }, {
          default: Ae(() => [
            ce(M(l(d)("Bord als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "disabled", "label", "onClick"]),
        l(o).length ? (y(), se(be, {
          key: 0,
          icon: l(Oo),
          label: l(d)("Selectie als {format}", { format: w.toUpperCase() }),
          onClick: (k) => v(l(Bs)(l(o), l(n)), w)
        }, {
          default: Ae(() => [
            ce(M(l(d)("Selectie als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "label", "onClick"])) : A("", !0)
      ], 64))), 64)) : l(s) === "shortcuts" ? (y(), $("div", NE, [
        (y(!0), $(Z, null, ge(l(wt), (w) => (y(), $("div", {
          key: w.key
        }, [
          b("span", null, M(w.label), 1),
          b("kbd", null, M(w.key), 1)
        ]))), 128)),
        (y(!0), $(Z, null, ge(l(nz), ([w, k]) => (y(), $("div", { key: w }, [
          b("span", null, M(k), 1),
          b("kbd", null, M(w), 1)
        ]))), 128))
      ])) : A("", !0)
    ], 10, OE)) : A("", !0);
  }
}, VE = ["aria-label"], FE = { class: "wb-heading" }, qE = { class: "wb-pasted-lines" }, HE = { key: 0 }, UE = ["disabled"], WE = ["disabled"], KE = { "aria-hidden": "true" }, GE = {
  key: 0,
  role: "alert"
}, XE = {
  __name: "BoardPaste",
  props: {
    board: { type: Object, required: !0 },
    actions: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ H(null), o = /* @__PURE__ */ H(""), { clipboard: s } = t.actions, { panel: a } = t.board;
    function i() {
      a.value = "", yt(() => t.view.stage.value?.focus({ preventScroll: !0 }));
    }
    function r(c) {
      try {
        t.actions.insertNotes(c), i();
      } catch (f) {
        o.value = f.message;
      }
    }
    return at(() => n.value.showModal()), (c, f) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-paste",
      "aria-label": l(d)("Notities plakken"),
      onKeydown: f[2] || (f[2] = Ve(() => {
      }, ["stop"])),
      onCancel: Ve(i, ["prevent"]),
      onClick: Ve(i, ["self"])
    }, [
      b("div", null, [
        b("div", FE, [
          b("h3", null, M(l(d)("Notities plakken")), 1),
          D(be, {
            icon: l(_t),
            label: l(d)("Sluiten"),
            onClick: i
          }, null, 8, ["icon", "label"])
        ]),
        b("div", qE, [
          (y(!0), $(Z, null, ge(l(s).lines.slice(0, 3), (u, h) => (y(), $("p", { key: h }, M(u.slice(0, 200)), 1))), 128)),
          l(s).lines.length > 3 ? (y(), $("p", HE, "…")) : A("", !0)
        ]),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !l(s).single,
          onClick: f[0] || (f[0] = (u) => r(!1))
        }, [
          f[3] || (f[3] = b("span", { "aria-hidden": "true" }, [
            b("i")
          ], -1)),
          b("span", null, [
            b("b", null, M(l(d)("Eén plaknotitie")), 1),
            b("small", null, M(l(d)("Behoud de tekst en regeleinden.")), 1)
          ]),
          D(l(ll), { "aria-hidden": "true" })
        ], 8, UE),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !l(s).multiple,
          onClick: f[1] || (f[1] = (u) => r(!0))
        }, [
          b("span", KE, [
            (y(), $(Z, null, ge(4, (u) => b("i", { key: u })), 64))
          ]),
          b("span", null, [
            b("b", null, M(l(d)("Eén notitie per regel")), 1),
            b("small", null, M(l(d)("Maak {count} notities in een raster.", { count: l(s).lines.length })), 1)
          ]),
          D(l(ll), { "aria-hidden": "true" })
        ], 8, WE),
        o.value ? (y(), $("p", GE, M(o.value), 1)) : A("", !0)
      ])
    ], 40, VE));
  }
}, ZE = ["aria-label"], YE = ["data-above"], JE = {
  key: 0,
  class: "wb-swatches"
}, QE = {
  __name: "SelectionBar",
  props: {
    selected: { type: Array, required: !0 },
    view: { type: Object, required: !0 },
    box: { type: Object, required: !0 },
    actor: String,
    canCreateTask: Boolean
  },
  emits: ["run", "task"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = /* @__PURE__ */ H(""), a = F(() => n.selected[0]), i = F(() => n.selected.length === 1), r = F(() => n.selected.filter((w) => !w.locked)), c = F(() => !!r.value.length), f = F(() => i.value && !["pen", "arrow"].includes(a.value.type)), u = F(() => Object.hasOwn(a.value.votes, n.actor)), h = [
      ["left", Ev, d("Links uitlijnen")],
      ["center", vv, d("Centreren")],
      ["top", zv, d("Boven uitlijnen")],
      ["spread", _v, d("Horizontaal verdelen")]
    ], p = F(() => {
      const { size: w, screen: k, camera: x } = n.view, { w: _, h: z } = n.box, { x: S, y: E } = k(n.box), O = E + z * x.zoom, R = S + _ * x.zoom;
      if (O < 0 || E > w.height || S > w.width || R < 0) return { display: "none" };
      const P = Math.min(196, w.width / 2), N = tt((S + R) / 2, P, w.width - P), V = w.width <= 760 || w.height <= 580 ? 118 : 76, L = E > 140 ? E - 64 : O + 68 < w.height - V ? O + 16 : 76;
      return {
        left: N + "px",
        top: L + "px",
        "--wb-menu-offset": L > 205 || L > 148 && s.value !== "more" ? "auto" : "100%"
      };
    });
    $e(a, () => {
      s.value = "";
    });
    function v(w) {
      s.value = s.value === w ? "" : w;
    }
    function m(w) {
      o("task", w, a.value.id), s.value = "";
    }
    function g(w, k) {
      s.value = "", o("run", w, k);
    }
    return (w, k) => (y(), $("div", {
      class: "wb-selected wb-box",
      style: Te(p.value),
      role: "group",
      "aria-label": l(d)("Selectie bewerken"),
      onKeydown: k[14] || (k[14] = It(Ve((x) => s.value = "", ["stop"]), ["esc"]))
    }, [
      c.value ? (y(), $(Z, { key: 0 }, [
        D(be, {
          label: l(d)("Kleur"),
          "aria-expanded": s.value === "color",
          onClick: k[0] || (k[0] = (x) => v("color"))
        }, {
          default: Ae(() => [
            b("span", {
              class: "wb-sample",
              style: Te({ backgroundColor: a.value.color })
            }, null, 4)
          ]),
          _: 1
        }, 8, ["label", "aria-expanded"]),
        i.value && l(va)(a.value) ? (y(), se(be, {
          key: 0,
          icon: l(C6),
          label: l(d)("Pijl losmaken"),
          onClick: k[1] || (k[1] = (x) => g("detach"))
        }, null, 8, ["icon", "label"])) : A("", !0),
        f.value ? (y(), $(Z, { key: 1 }, [
          D(be, {
            icon: l(Nd),
            label: l(d)("Tekst bewerken"),
            onClick: k[2] || (k[2] = (x) => g("edit"))
          }, null, 8, ["icon", "label"]),
          D(be, {
            label: l(d)("Tekstgrootte") + " " + a.value.fontSize,
            "aria-expanded": s.value === "font",
            onClick: k[3] || (k[3] = (x) => v("font"))
          }, {
            default: Ae(() => [
              ce(M(a.value.fontSize), 1)
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          D(be, {
            icon: l(Td),
            label: l(d)("Vet"),
            "aria-pressed": a.value.bold,
            onClick: k[4] || (k[4] = (x) => g("bold"))
          }, null, 8, ["icon", "label", "aria-pressed"])
        ], 64)) : A("", !0),
        r.value.length > 1 ? (y(), $(Z, { key: 2 }, [
          l(Qc)(e.selected) ? (y(), se(be, {
            key: 0,
            icon: l(Ad),
            label: l(d)("In een raster plaatsen"),
            onClick: k[5] || (k[5] = (x) => g("grid"))
          }, null, 8, ["icon", "label"])) : A("", !0),
          (y(), $(Z, null, ge(h, ([x, _, z]) => D(be, {
            key: x,
            label: z,
            icon: _,
            disabled: x === "spread" && r.value.length < 3,
            onClick: (S) => g("align", x)
          }, null, 8, ["label", "icon", "disabled", "onClick"])), 64))
        ], 64)) : A("", !0),
        k[15] || (k[15] = b("i", { class: "wb-divider" }, null, -1))
      ], 64)) : A("", !0),
      i.value && l(_n)(e.actor) ? (y(), se(be, {
        key: 1,
        label: u.value ? l(d)("Stem intrekken") : l(d)("Stemmen"),
        "aria-pressed": u.value,
        icon: l(hl),
        onClick: k[6] || (k[6] = (x) => g("vote"))
      }, null, 8, ["label", "aria-pressed", "icon"])) : A("", !0),
      c.value ? A("", !0) : (y(), se(be, {
        key: 2,
        icon: l(A6),
        label: l(d)("Ontgrendelen"),
        onClick: k[7] || (k[7] = (x) => g("lock"))
      }, null, 8, ["icon", "label"])),
      D(be, {
        icon: l(ka),
        label: l(d)("Dupliceren"),
        shortcut: "Ctrl + D",
        onClick: k[8] || (k[8] = (x) => g("duplicate"))
      }, null, 8, ["icon", "label"]),
      c.value ? (y(), se(be, {
        key: 3,
        class: "wb-danger",
        icon: l(us),
        label: l(d)("Verwijderen"),
        onClick: k[9] || (k[9] = (x) => g("delete"))
      }, null, 8, ["icon", "label"])) : A("", !0),
      c.value ? (y(), se(be, {
        key: 4,
        icon: l(Cd),
        label: l(d)("Meer opties"),
        "aria-expanded": s.value === "more",
        onClick: k[10] || (k[10] = (x) => v("more"))
      }, null, 8, ["icon", "label", "aria-expanded"])) : A("", !0),
      s.value ? (y(), $("div", {
        key: 5,
        class: Qe(["wb-box wb-selection-pop", "wb-" + s.value]),
        "data-above": p.value["--wb-menu-offset"] === "auto"
      }, [
        s.value === "color" ? (y(), $("div", JE, [
          (y(!0), $(Z, null, ge([...l(Ho), ...l(Co)], (x) => (y(), se(be, {
            key: x,
            label: l(d)("Kleur {color}", { color: x }),
            "aria-pressed": a.value.color === x,
            onClick: (_) => g("color", x)
          }, {
            default: Ae(() => [
              b("span", {
                style: Te({ backgroundColor: x })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ])) : A("", !0),
        s.value === "font" ? (y(), $(Z, { key: 1 }, ge([12, 16, 20, 24, 32, 48, 64], (x) => D(be, {
          key: x,
          label: String(x),
          "aria-pressed": a.value.fontSize === x,
          onClick: (_) => g("font", x)
        }, {
          default: Ae(() => [
            ce(M(x), 1)
          ]),
          _: 2
        }, 1032, ["label", "aria-pressed", "onClick"])), 64)) : A("", !0),
        s.value === "more" ? (y(), $(Z, { key: 2 }, [
          i.value && e.canCreateTask && a.value.type === "note" && a.value.text.trim() ? (y(), se(be, {
            key: 0,
            icon: l(Pd),
            label: l(d)("Taak maken"),
            onClick: m
          }, {
            default: Ae(() => [
              ce(M(l(d)("Taak maken")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : A("", !0),
          D(be, {
            icon: l(hm),
            label: l(d)("Naar voorgrond"),
            onClick: k[11] || (k[11] = (x) => g("front"))
          }, {
            default: Ae(() => [
              ce(M(l(d)("Naar voorgrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          D(be, {
            icon: l(cm),
            label: l(d)("Naar achtergrond"),
            onClick: k[12] || (k[12] = (x) => g("back"))
          }, {
            default: Ae(() => [
              ce(M(l(d)("Naar achtergrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          D(be, {
            icon: l(xa),
            label: l(d)("Vergrendelen"),
            onClick: k[13] || (k[13] = (x) => g("lock"))
          }, {
            default: Ae(() => [
              ce(M(l(d)("Vergrendelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])
        ], 64)) : A("", !0)
      ], 10, YE)) : A("", !0)
    ], 44, ZE));
  }
}, eO = ["aria-label"], tO = ["inert", "aria-label"], nO = {
  class: "wb-scene",
  width: "100%",
  height: "100%"
}, oO = ["transform"], sO = ["data-link", "transform"], aO = ["data-corner"], iO = ["cx", "cy", "r"], rO = ["cx", "cy", "r"], lO = {
  key: 1,
  class: "wb-empty"
}, cO = {
  key: 2,
  class: "wb-tip",
  role: "status"
}, uO = {
  key: 7,
  class: "wb-sr",
  "aria-live": "polite"
}, dO = {
  key: 1,
  class: "wb-toast",
  role: "status"
}, fO = /* @__PURE__ */ Object.assign({ name: "OneSpaceWhiteboard" }, {
  __name: "Whiteboard",
  props: {
    active: Boolean,
    source: Blob,
    filename: String,
    readOnly: Boolean,
    actor: String,
    displayName: String,
    facilitated: Boolean,
    canCreateTask: Boolean,
    peers: { type: Array, default: () => [] }
  },
  emits: ["dirty", "ready", "error", "patch", "pointer", "viewport", "unfollow", "draft", "task"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, a = sz(), { stage: i, screen: r, camera: c, wheel: f, grid: u } = a, h = uz(o, s, a), { items: p, selected: v, draft: m, panel: g, tool: w, ready: k, message: x, safely: _ } = h, { viewport: z, follow: S } = dz(o, s, h, a), E = hz(o, h, a), { openCount: O, canWrite: R, hasDrafts: P } = E;
    $e(
      () => P.value || m.value?.text !== m.value?.base.text,
      (de) => s("draft", de)
    );
    const N = Lz(h, a), { active: V } = N, L = iS(o, s, h, a, E), { transform: W, target: B, scene: K, box: T, cursor: I, space: G, moving: oe, marquee: ie } = L, ne = cS(o, h, a);
    $e(
      () => o.active,
      (de) => {
        !de && ["paste", "templates"].includes(g.value) && (g.value = "");
      }
    );
    const ve = oz(o, h, a, L, ne, E), we = uS(o, h, a), re = F(() => {
      if (!T.value || o.readOnly || v.value.length !== 1 || v.value[0].locked || va(v.value[0]))
        return [];
      const { x: de, y: pe, w: C, h: j } = T.value;
      return [
        ["nw", de, pe],
        ["ne", de + C, pe],
        ["sw", de, pe + j],
        ["se", de + C, pe + j]
      ];
    }), fe = ({ x: de, y: pe, w: C, h: j }) => ({ x: de, y: pe, width: C, height: j }), J = F(
      () => o.peers.filter((de) => Number.isFinite(de.x) && Number.isFinite(de.y)).slice(0, 100)
    ), le = (de) => {
      const { x: pe, y: C } = r(de);
      return {
        transform: "translate(" + pe + "px," + C + "px)",
        "--wb-peer": Gi(de.color) ? de.color : "#175ab8"
      };
    };
    function q(de, pe) {
      if (!de?.isTrusted || de.type !== "click" || !(de.currentTarget instanceof HTMLButtonElement) || !o.canCreateTask || o.readOnly || !o.active || !k.value || V.value || m.value) return;
      const C = h.index.value.get(pe);
      C?.type === "note" && C.text.trim() && s("task", C.text.trim());
    }
    return t({
      viewport: z,
      follow: S,
      serialize: h.serialize,
      serializeCopy: h.serializeCopy,
      acceptCopy: h.acceptCopy,
      snapshot: () => p.value,
      saved: h.saved,
      context: we.context,
      visibleContext: we.visibleContext,
      execute: we.execute,
      applyRemote: h.applyRemote,
      applyPatch: h.applyPatch
    }), (de, pe) => (y(), $("section", {
      class: "os-whiteboard",
      "aria-label": l(d)("Whiteboard"),
      onKeydown: pe[13] || (pe[13] = (C) => l(V) ? l(N).keydown(C) : l(ve)(C)),
      onKeyup: pe[14] || (pe[14] = It((C) => G.value = !1, ["space"]))
    }, [
      b("div", {
        ref_key: "stage",
        ref: i,
        inert: l(V),
        class: "wb-stage",
        tabindex: "0",
        role: "application",
        "aria-label": l(d)("Tekenbord"),
        style: Te({ ...l(u), cursor: l(I) }),
        onPointerdown: pe[0] || (pe[0] = (...C) => l(L).down && l(L).down(...C)),
        onPointermove: pe[1] || (pe[1] = (...C) => l(L).move && l(L).move(...C)),
        onPointerup: pe[2] || (pe[2] = (...C) => l(L).up && l(L).up(...C)),
        onPointercancel: pe[3] || (pe[3] = (...C) => l(L).cancel && l(L).cancel(...C)),
        onDblclick: pe[4] || (pe[4] = (...C) => l(L).doubleClick && l(L).doubleClick(...C)),
        onWheel: pe[5] || (pe[5] = Ve((...C) => l(f) && l(f)(...C), ["prevent"])),
        onBlur: pe[6] || (pe[6] = (C) => G.value = !1),
        onCopy: pe[7] || (pe[7] = (C) => l(_)(() => l(ne).copy(C))),
        onCut: pe[8] || (pe[8] = (C) => l(_)(() => l(ne).copy(C))),
        onPaste: pe[9] || (pe[9] = (C) => l(_)(() => l(ne).paste(C)))
      }, [
        (y(), $("svg", nO, [
          b("g", { transform: l(W) }, [
            (y(!0), $(Z, null, ge(l(K), (C) => (y(), se(gc, {
              key: C.id,
              item: C,
              editing: l(m)?.base.id === C.id,
              "data-item": C.id,
              "aria-label": C.text || l(wt)[C.type].label,
              role: "img"
            }, null, 8, ["item", "editing", "data-item", "aria-label"]))), 128)),
            l(B) ? (y(), $("rect", Xo({ key: 0 }, fe(l(B)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : A("", !0),
            re.value.length && l(mn)(l(v)[0]) && !l(oe) && !l(g) ? (y(), $("g", {
              key: 1,
              "data-link": l(v)[0].id,
              class: "wb-anchor",
              transform: "translate(" + [l(T).x + l(T).w + 21 / l(c).zoom, l(T).y + l(T).h / 2] + ") scale(" + 1 / l(c).zoom + ")"
            }, [
              b("title", null, M(l(d)("Sleep om te verbinden of klik om een object toe te voegen.")), 1),
              pe[15] || (pe[15] = b("circle", { r: "10.5" }, null, -1)),
              pe[16] || (pe[16] = b("path", {
                d: "M-5 0H5M0 -5V5",
                stroke: "white",
                "stroke-width": "1.8",
                "stroke-linecap": "round"
              }, null, -1))
            ], 8, sO)) : A("", !0),
            l(ie) ? (y(), $("rect", Xo({ key: 2 }, fe(l(ie)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : A("", !0),
            l(T) ? (y(), $("rect", Xo({ key: 3 }, fe(l(T)), {
              class: "wb-outline",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : A("", !0),
            (y(!0), $(Z, null, ge(re.value, ([C, j, X]) => (y(), $("g", {
              key: C,
              "data-corner": C,
              style: Te({ cursor: C + "-resize" })
            }, [
              b("circle", {
                cx: j,
                cy: X,
                r: 10 / l(c).zoom,
                fill: "transparent"
              }, null, 8, iO),
              b("circle", {
                cx: j,
                cy: X,
                r: 4.3 / l(c).zoom,
                class: "wb-handle",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, rO)
            ], 12, aO))), 128))
          ], 8, oO)
        ])),
        (y(!0), $(Z, null, ge(J.value, (C) => (y(), $("div", {
          key: C.id,
          class: "wb-peer",
          style: Te(le(C)),
          "aria-hidden": "true"
        }, [
          D(l(or)),
          b("span", null, M(C.name), 1)
        ], 4))), 128))
      ], 44, tO),
      l(k) ? (y(), $(Z, { key: 0 }, [
        D(Uz, {
          board: l(h),
          view: l(a),
          show: l(N)
        }, null, 8, ["board", "view", "show"]),
        Pt(b("div", null, [
          D(mE, {
            show: l(N),
            board: l(h),
            count: l(O),
            facilitated: e.facilitated,
            view: l(a),
            "read-only": e.readOnly
          }, null, 8, ["show", "board", "count", "facilitated", "view", "read-only"])
        ], 512), [
          [Ql, !l(V) && !(e.readOnly && l(m))]
        ]),
        l(V) ? A("", !0) : (y(), $(Z, { key: 0 }, [
          !l(p).length && !l(m) && !e.readOnly && l(w) === "select" && !l(g) && !l(G) && !l(oe) ? (y(), se(vS, {
            key: 0,
            onNote: pe[10] || (pe[10] = (C) => l(_)(() => l(h).create("note"))),
            onTemplates: pe[11] || (pe[11] = (C) => g.value = "templates"),
            onWorkshop: pe[12] || (pe[12] = (C) => l(_)(() => l(h).template(C)))
          })) : A("", !0),
          !l(p).length && e.readOnly && !l(m) ? (y(), $("p", lO, M(l(d)("Dit whiteboard is leeg.")), 1)) : A("", !0),
          !["select", "hand"].includes(l(w)) && !l(oe) && !l(g) ? (y(), $("p", cO, [
            (y(), se(Et(l(wt)[l(w)].icon), { "aria-hidden": "true" })),
            ce(" " + M(l(w) === "comment" ? l(d)("Klik op het bord om een opmerking te plaatsen.") : l(w) === "pen" ? l(d)("Sleep om te tekenen.") : l(d)("Klik of sleep op het bord om een object te plaatsen.")), 1)
          ])) : A("", !0),
          D(Az, {
            board: l(h),
            view: l(a),
            actor: e.actor,
            discussion: l(E)
          }, null, 8, ["board", "view", "actor", "discussion"]),
          !e.readOnly || !l(m) ? (y(), se(oS, {
            key: 3,
            board: l(h),
            view: l(a),
            "read-only": e.readOnly,
            "can-comment": l(R)
          }, null, 8, ["board", "view", "read-only", "can-comment"])) : A("", !0),
          l(g) === "paste" && !e.readOnly && l(ne).clipboard.value ? (y(), se(XE, {
            key: 4,
            board: l(h),
            actions: l(ne),
            view: l(a)
          }, null, 8, ["board", "actions", "view"])) : A("", !0),
          D(nE, {
            board: l(h),
            view: l(a),
            actor: e.actor,
            active: e.active,
            "read-only": e.readOnly,
            "can-create-task": e.canCreateTask,
            onTask: q
          }, null, 8, ["board", "view", "actor", "active", "read-only", "can-create-task"]),
          D(BE, {
            board: l(h),
            filename: e.filename,
            "read-only": e.readOnly
          }, null, 8, ["board", "filename", "read-only"]),
          l(T) && !l(oe) && !l(g) && !e.readOnly && !l(G) ? (y(), se(QE, {
            key: 5,
            selected: l(v),
            box: l(T),
            view: l(a),
            actor: e.actor,
            "can-create-task": e.canCreateTask,
            onTask: q,
            onRun: l(ne).run
          }, null, 8, ["selected", "box", "view", "actor", "can-create-task", "onRun"])) : A("", !0),
          l(m) ? (y(), se(bS, {
            key: 6,
            board: l(h),
            view: l(a),
            "read-only": e.readOnly
          }, null, 8, ["board", "view", "read-only"])) : A("", !0),
          l(v).length ? (y(), $("p", uO, M(l(d)("Geselecteerd: {count}", { count: l(v).length })), 1)) : A("", !0)
        ], 64)),
        l(x) ? (y(), $("p", dO, M(l(x)), 1)) : A("", !0)
      ], 64)) : A("", !0)
    ], 40, eO));
  }
}), hO = { diagrams: D$, photoeditor: tz, whiteboards: fO };
function pO(e) {
  return e === "diagrams" ? J2.map(({ name: t, id: n }) => ({ id: n, name: t, page: ac(qn(), n) })) : e === "whiteboards" ? Object.entries(hi).map(([t, { title: n }]) => ({
    id: t,
    name: n,
    items: kc(t, { x: 0, y: 0 })
  })) : [];
}
function mO(e, t) {
  const n = /* @__PURE__ */ a2(t), o = hO[t.kind];
  if (!o) throw new Error("Unknown editor");
  const s = Y4({ render: () => Xt(sb, { ...n, surface: o }) });
  return s.provide("library", { DiagramScene: Wi, BoardPreview: Zi, previews: pO, samplePhoto: xd }), s.mount(e), {
    update(a) {
      Object.assign(n, a);
    },
    unmount: () => s.unmount()
  };
}
export {
  mO as mount
};
