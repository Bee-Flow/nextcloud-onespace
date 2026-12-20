// @__NO_SIDE_EFFECTS__
function _l(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const De = {}, yo = [], gn = () => {
}, yu = () => !1, $a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ma = (e) => e.startsWith("onUpdate:"), pt = Object.assign, zl = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Wf = Object.prototype.hasOwnProperty, Pe = (e, t) => Wf.call(e, t), $e = Array.isArray, no = (e) => cs(e) === "[object Map]", _o = (e) => cs(e) === "[object Set]", Vc = (e) => cs(e) === "[object Date]", Se = (e) => typeof e == "function", nt = (e) => typeof e == "string", Ht = (e) => typeof e == "symbol", qe = (e) => e !== null && typeof e == "object", bu = (e) => (qe(e) || Se(e)) && Se(e.then) && Se(e.catch), wu = Object.prototype.toString, cs = (e) => wu.call(e), Gf = (e) => cs(e).slice(8, -1), ku = (e) => cs(e) === "[object Object]", _a = (e) => nt(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Os = /* @__PURE__ */ _l(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Xf = 1e4, za = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Xf && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Zf = /-\w/g, St = /* @__PURE__ */ za((e) => e.replace(Zf, (t) => t.slice(1).toUpperCase())), Yf = /\B([A-Z])/g, Un = /* @__PURE__ */ za(
  (e) => e.replace(Yf, "-$1").toLowerCase()
), Ca = /* @__PURE__ */ za((e) => e.charAt(0).toUpperCase() + e.slice(1)), ir = /* @__PURE__ */ za((e) => e ? `on${Ca(e)}` : ""), kt = (e, t) => !Object.is(e, t), Di = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, xu = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, ii = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Fc;
const Sa = () => Fc || (Fc = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ie(e) {
  if ($e(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = nt(o) ? t0(o) : Ie(o);
      if (s)
        for (const i in s)
          t[i] = s[i];
    }
    return t;
  } else if (nt(e) || qe(e))
    return e;
}
const Jf = /;(?![^(]*\))/g, Qf = /:([^]+)/, e0 = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function t0(e) {
  const t = {};
  return e.replace(e0, (n) => n.startsWith("/*") ? "" : n).split(Jf).forEach((n) => {
    if (n) {
      const o = n.split(Qf);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Qe(e) {
  let t = "";
  if (nt(e))
    t = e;
  else if ($e(e))
    for (let n = 0; n < e.length; n++) {
      const o = Qe(e[n]);
      o && (t += o + " ");
    }
  else if (qe(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const n0 = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", o0 = /* @__PURE__ */ _l(n0);
function $u(e) {
  return !!e || e === "";
}
function s0(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = io(e[s], t[s], n);
  return o;
}
function qc(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const i of e) {
    let a = -1;
    for (let l = 0; l < o.length; l++)
      if (!s[l] && io(i, o[l], n)) {
        a = l;
        break;
      }
    if (a < 0) return !1;
    s[a] = 1;
  }
  return !0;
}
function i0(e, t, n) {
  let o = no(e), s = no(t);
  if (o || s || (o = _o(e), s = _o(t), o || s))
    return o && s ? qc(e, t, n) : !1;
  const i = Object.keys(e).length, a = Object.keys(t).length;
  if (i !== a)
    return !1;
  for (const l in e) {
    const c = Pe(e, l), f = Pe(t, l);
    if (c && !f || !c && f || !io(e[l], t[l], n))
      return !1;
  }
  return Uc(e) === Uc(t);
}
function Hc(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, i] = n;
  if (s.has(e) || i.has(t))
    return s.get(e) === t && i.get(t) === e;
  s.set(e, t), i.set(t, e);
  const a = o(e, t, n);
  return s.delete(e), i.delete(t), a;
}
function io(e, t, n) {
  if (e === t) return !0;
  let o = Vc(e), s = Vc(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = Ht(e), s = Ht(t), o || s ? e === t : (o = $e(e), s = $e(t), o || s ? o && s ? Hc(e, t, n, s0) : !1 : (o = qe(e), s = qe(t), o || s ? !o || !s ? !1 : Hc(e, t, n, i0) : String(e) === String(t))));
}
function a0(e, t) {
  return e.findIndex((n) => io(n, t));
}
function Uc(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? cs(e) : String(e);
}
const Mu = (e) => !!(e && e.__v_isRef === !0), M = (e) => nt(e) ? e : e == null ? "" : $e(e) || qe(e) && (e.toString === wu || !Se(e.toString)) ? Mu(e) ? M(e.value) : JSON.stringify(e, _u, 2) : String(e), _u = (e, t) => Mu(t) ? _u(e, t.value) : no(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], i) => (n[ar(o, i) + " =>"] = s, n),
    {}
  )
} : _o(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => ar(n))
} : Ht(t) ? ar(t) : qe(t) && !$e(t) && !ku(t) ? String(t) : t, ar = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ht(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
let at;
class zu {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && at && (at.active ? (this.parent = at, this.index = (at.scopes || (at.scopes = [])).push(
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
      const n = at;
      try {
        return at = this, t();
      } finally {
        at = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = at, at = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (at === this)
        at = this.prevScope;
      else {
        let t = at;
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
function Cu() {
  return at;
}
function r0(e, t = !1) {
  at && (at.active ? at.cleanups.push(e) : e());
}
let We;
const rr = /* @__PURE__ */ new WeakSet();
class Su {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, at && (at.active ? at.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, rr.has(this) && (rr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ou(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Kc(this), ju(this);
    const t = We, n = nn;
    We = this, nn = !0;
    try {
      return this.fn();
    } finally {
      Lu(this), We = t, nn = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        El(t);
      this.deps = this.depsTail = void 0, Kc(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? rr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Nr(this) && this.run();
  }
  get dirty() {
    return Nr(this);
  }
}
let Eu = 0, js, Ls;
function Ou(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Ls, Ls = e;
    return;
  }
  e.next = js, js = e;
}
function Cl() {
  Eu++;
}
function Sl() {
  if (--Eu > 0)
    return;
  if (Ls) {
    let t = Ls;
    for (Ls = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; js; ) {
    let t = js;
    for (js = void 0; t; ) {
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
function ju(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Lu(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), El(o), l0(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function Nr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Au(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Au(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Vs) || (e.globalVersion = Vs, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Nr(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = We, o = nn;
  We = e, nn = !0;
  try {
    ju(e);
    const s = e.fn(e._value);
    (t.version === 0 || kt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    We = n, nn = o, Lu(e), e.flags &= -3;
  }
}
function El(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let i = n.computed.deps; i; i = i.nextDep)
      El(i, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function l0(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let nn = !0;
const Tu = [];
function wn() {
  Tu.push(nn), nn = !1;
}
function kn() {
  const e = Tu.pop();
  nn = e === void 0 ? !0 : e;
}
function Kc(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = We;
    We = void 0;
    try {
      t();
    } finally {
      We = n;
    }
  }
}
let Vs = 0, c0 = class {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
};
class Ea {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!We || !nn || We === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== We)
      n = this.activeLink = new c0(We, this), We.deps ? (n.prevDep = We.depsTail, We.depsTail.nextDep = n, We.depsTail = n) : We.deps = We.depsTail = n, Pu(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = We.depsTail, n.nextDep = void 0, We.depsTail.nextDep = n, We.depsTail = n, We.deps === n && (We.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Vs++, this.notify(t);
  }
  notify(t) {
    Cl();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Sl();
    }
  }
}
function Pu(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Pu(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Vi = /* @__PURE__ */ new WeakMap(), xo = /* @__PURE__ */ Symbol(
  ""
), Br = /* @__PURE__ */ Symbol(
  ""
), Yo = /* @__PURE__ */ Symbol(
  ""
);
function xt(e, t, n) {
  if (nn && We) {
    let o = Vi.get(e);
    o || Vi.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Ea()), s.map = o, s.key = n), s.track();
  }
}
function Pn(e, t, n, o, s, i) {
  const a = Vi.get(e);
  if (!a) {
    Vs++;
    return;
  }
  const l = (c) => {
    c && c.trigger();
  };
  if (Cl(), t === "clear")
    a.forEach(l);
  else {
    const c = $e(e), f = c && _a(n);
    if (c && n === "length") {
      const u = Number(o);
      a.forEach((h, p) => {
        (p === "length" || p === Yo || !Ht(p) && p >= u) && l(h);
      });
    } else
      switch ((n !== void 0 || a.has(void 0)) && l(a.get(n)), f && l(a.get(Yo)), t) {
        case "add":
          c ? f && l(a.get("length")) : (l(a.get(xo)), no(e) && l(a.get(Br)));
          break;
        case "delete":
          c || (l(a.get(xo)), no(e) && l(a.get(Br)));
          break;
        case "set":
          no(e) && l(a.get(xo));
          break;
      }
  }
  Sl();
}
function u0(e, t) {
  const n = Vi.get(e);
  return n && n.get(t);
}
function Po(e) {
  const t = /* @__PURE__ */ Te(e);
  return t === e || (xt(t, "iterate", Yo), /* @__PURE__ */ Nt(e)) ? t : /* @__PURE__ */ an(e) ? /* @__PURE__ */ Nn(e) ? t.map((n) => ao(Ut(n))) : t.map(ao) : t.map(Ut);
}
function Oa(e) {
  return xt(e = /* @__PURE__ */ Te(e), "iterate", Yo), e;
}
const d0 = (e) => ao(Ut(e));
function An(e) {
  return /* @__PURE__ */ an(e) ? /* @__PURE__ */ Nn(e) ? d0 : ao : Ut;
}
const f0 = {
  __proto__: null,
  [Symbol.iterator]() {
    return lr(this, Symbol.iterator, An(this));
  },
  concat(...e) {
    return Po(this).concat(
      ...e.map((t) => $e(t) ? Po(t) : t)
    );
  },
  entries() {
    const e = An(this);
    return lr(this, "entries", (t) => (t[1] = e(t[1]), t));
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
      (n) => n.map(An(this)),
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
      (n) => An(this)(n),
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
      (n) => An(this)(n),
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
    return cr(this, "includes", e);
  },
  indexOf(...e) {
    return cr(this, "indexOf", e);
  },
  join(e) {
    return Po(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return cr(this, "lastIndexOf", e);
  },
  map(e, t) {
    return On(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return ys(this, "pop");
  },
  push(...e) {
    return ys(this, "push", e);
  },
  reduce(e, ...t) {
    return Gc(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Gc(this, "reduceRight", e, t);
  },
  shift() {
    return ys(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return On(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return ys(this, "splice", e);
  },
  toReversed() {
    return Po(this).toReversed();
  },
  toSorted(e) {
    return Po(this).toSorted(e);
  },
  toSpliced(...e) {
    return Po(this).toSpliced(...e);
  },
  unshift(...e) {
    return ys(this, "unshift", e);
  },
  values() {
    return lr(this, "values", An(this));
  }
};
function lr(e, t, n) {
  const o = Oa(e), s = o[t], i = s.call(o);
  if (o !== e && !/* @__PURE__ */ Nt(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(i));
      return a.next = () => Wc(i.next(), n), s !== Iu[t] && Object.defineProperties(a, {
        return: {
          get() {
            const l = i.return;
            return typeof l == "function" ? l.bind(i) : l;
          }
        },
        throw: {
          get() {
            const l = i.throw;
            return typeof l == "function" ? l.bind(i) : l;
          }
        }
      }), a;
    }
    i._next = i.next, i.next = () => Wc(i._next(), n);
  }
  return i;
}
function Wc(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Iu = Array.prototype;
function On(e, t, n, o, s, i) {
  const a = Oa(e), l = a !== e && !/* @__PURE__ */ Nt(e), c = a[t];
  if (c !== Iu[t]) {
    const h = c.apply(e, i);
    return l ? Ut(h) : h;
  }
  let f = n;
  if (a !== e)
    if (l) {
      const h = An(e);
      f = function(p, v) {
        return n.call(this, h(p), v, e);
      };
    } else n.length > 2 && (f = function(h, p) {
      return n.call(this, h, p, e);
    });
  const u = c.call(a, f, o);
  return l && s ? s(u) : u;
}
function Gc(e, t, n, o) {
  const s = Oa(e), i = s !== e && !/* @__PURE__ */ Nt(e);
  let a = n, l = !1;
  if (s !== e)
    if (i) {
      const f = An(e);
      l = o.length === 0, a = function(u, h, p) {
        return l && (l = !1, u = f(u)), n.call(this, u, f(h), p, e);
      };
    } else n.length > 3 && (a = function(f, u, h) {
      return n.call(this, f, u, h, e);
    });
  const c = s[t](a, ...o);
  return l ? An(e)(c) : c;
}
function cr(e, t, n) {
  const o = /* @__PURE__ */ Te(e);
  xt(o, "iterate", Yo);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ ja(n[0]) ? (n[0] = /* @__PURE__ */ Te(n[0]), o[t](...n)) : s;
}
function ys(e, t, n = []) {
  wn(), Cl();
  const o = (/* @__PURE__ */ Te(e))[t].apply(e, n);
  return Sl(), kn(), o;
}
const h0 = /* @__PURE__ */ _l("__proto__,__v_isRef,__isVue"), Du = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ht)
);
function p0(e) {
  Ht(e) || (e = String(e));
  const t = /* @__PURE__ */ Te(this);
  return xt(t, "has", e), t.hasOwnProperty(e);
}
class Ru {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, o) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, i = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return i;
    if (n === "__v_raw")
      return o === (s ? i ? M0 : Fu : i ? Vu : Bu).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const a = $e(t);
    if (!s) {
      let c;
      if (a && (c = f0[n]))
        return c;
      if (n === "hasOwnProperty")
        return p0;
    }
    const l = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ot(t) ? t : o
    );
    if ((Ht(n) ? Du.has(n) : h0(n)) || (s || xt(t, "get", n), i))
      return l;
    if (/* @__PURE__ */ ot(l)) {
      const c = a && _a(n) ? l : l.value;
      return s && qe(c) ? /* @__PURE__ */ Fr(c) : c;
    }
    return qe(l) ? s ? /* @__PURE__ */ Fr(l) : /* @__PURE__ */ Jo(l) : l;
  }
}
class Nu extends Ru {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let i = t[n];
    const a = $e(t) && _a(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ an(i);
      if (!/* @__PURE__ */ Nt(o) && !/* @__PURE__ */ an(o) && (i = /* @__PURE__ */ Te(i), o = /* @__PURE__ */ Te(o)), !a && /* @__PURE__ */ ot(i) && !/* @__PURE__ */ ot(o))
        return f || (i.value = o), !0;
    }
    const l = a ? Number(n) < t.length : Pe(t, n), c = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ ot(t) ? t : s
    );
    return t === /* @__PURE__ */ Te(s) && c && (l ? kt(o, i) && Pn(t, "set", n, o) : Pn(t, "add", n, o)), c;
  }
  deleteProperty(t, n) {
    const o = Pe(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && Pn(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!Ht(n) || !Du.has(n)) && xt(t, "has", n), o;
  }
  ownKeys(t) {
    return xt(
      t,
      "iterate",
      $e(t) ? "length" : xo
    ), Reflect.ownKeys(t);
  }
}
class v0 extends Ru {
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
const m0 = /* @__PURE__ */ new Nu(), g0 = /* @__PURE__ */ new v0(), y0 = /* @__PURE__ */ new Nu(!0);
const Vr = (e) => e, $i = (e) => Reflect.getPrototypeOf(e);
function b0(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, i = /* @__PURE__ */ Te(s), a = no(i), l = e === "entries" || e === Symbol.iterator && a, c = e === "keys" && a, f = s[e](...o), u = n ? Vr : t ? ao : Ut;
    return !t && xt(
      i,
      "iterate",
      c ? Br : xo
    ), pt(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: h, done: p } = f.next();
          return p ? { value: h, done: p } : {
            value: l ? [u(h[0]), u(h[1])] : u(h),
            done: p
          };
        }
      }
    );
  };
}
function Mi(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function w0(e, t) {
  const n = {
    get(s) {
      const i = this.__v_raw, a = /* @__PURE__ */ Te(i), l = /* @__PURE__ */ Te(s);
      e || (kt(s, l) && xt(a, "get", s), xt(a, "get", l));
      const { has: c } = $i(a), f = t ? Vr : e ? ao : Ut;
      if (c.call(a, s))
        return f(i.get(s));
      if (c.call(a, l))
        return f(i.get(l));
      i !== a && i.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && xt(/* @__PURE__ */ Te(s), "iterate", xo), s.size;
    },
    has(s) {
      const i = this.__v_raw, a = /* @__PURE__ */ Te(i), l = /* @__PURE__ */ Te(s);
      return e || (kt(s, l) && xt(a, "has", s), xt(a, "has", l)), s === l ? i.has(s) : i.has(s) || i.has(l);
    },
    forEach(s, i) {
      const a = this, l = a.__v_raw, c = /* @__PURE__ */ Te(l), f = t ? Vr : e ? ao : Ut;
      return !e && xt(c, "iterate", xo), l.forEach((u, h) => s.call(i, f(u), f(h), a));
    }
  };
  return pt(
    n,
    e ? {
      add: Mi("add"),
      set: Mi("set"),
      delete: Mi("delete"),
      clear: Mi("clear")
    } : {
      add(s) {
        const i = /* @__PURE__ */ Te(this), a = $i(i), l = /* @__PURE__ */ Te(s), c = !t && !/* @__PURE__ */ Nt(s) && !/* @__PURE__ */ an(s) ? l : s;
        return a.has.call(i, c) || kt(s, c) && a.has.call(i, s) || kt(l, c) && a.has.call(i, l) || (i.add(c), Pn(i, "add", c, c)), this;
      },
      set(s, i) {
        !t && !/* @__PURE__ */ Nt(i) && !/* @__PURE__ */ an(i) && (i = /* @__PURE__ */ Te(i));
        const a = /* @__PURE__ */ Te(this), { has: l, get: c } = $i(a);
        let f = l.call(a, s);
        f || (s = /* @__PURE__ */ Te(s), f = l.call(a, s));
        const u = c.call(a, s);
        return a.set(s, i), f ? kt(i, u) && Pn(a, "set", s, i) : Pn(a, "add", s, i), this;
      },
      delete(s) {
        const i = /* @__PURE__ */ Te(this), { has: a, get: l } = $i(i);
        let c = a.call(i, s);
        c || (s = /* @__PURE__ */ Te(s), c = a.call(i, s)), l && l.call(i, s);
        const f = i.delete(s);
        return c && Pn(i, "delete", s, void 0), f;
      },
      clear() {
        const s = /* @__PURE__ */ Te(this), i = s.size !== 0, a = s.clear();
        return i && Pn(
          s,
          "clear",
          void 0,
          void 0
        ), a;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    n[s] = b0(s, e, t);
  }), n;
}
function Ol(e, t) {
  const n = w0(e, t);
  return (o, s, i) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    Pe(n, s) && s in o ? n : o,
    s,
    i
  );
}
const k0 = {
  get: /* @__PURE__ */ Ol(!1, !1)
}, x0 = {
  get: /* @__PURE__ */ Ol(!1, !0)
}, $0 = {
  get: /* @__PURE__ */ Ol(!0, !1)
};
const Bu = /* @__PURE__ */ new WeakMap(), Vu = /* @__PURE__ */ new WeakMap(), Fu = /* @__PURE__ */ new WeakMap(), M0 = /* @__PURE__ */ new WeakMap();
function _0(e) {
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
function Jo(e) {
  return /* @__PURE__ */ an(e) ? e : jl(
    e,
    !1,
    m0,
    k0,
    Bu
  );
}
// @__NO_SIDE_EFFECTS__
function qu(e) {
  return jl(
    e,
    !1,
    y0,
    x0,
    Vu
  );
}
// @__NO_SIDE_EFFECTS__
function Fr(e) {
  return jl(
    e,
    !0,
    g0,
    $0,
    Fu
  );
}
function jl(e, t, n, o, s) {
  if (!qe(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = s.get(e);
  if (i)
    return i;
  const a = _0(Gf(e));
  if (a === 0)
    return e;
  const l = new Proxy(
    e,
    a === 2 ? o : n
  );
  return s.set(e, l), l;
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
function Nt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function ja(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Te(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Te(t) : e;
}
function z0(e) {
  return !Pe(e, "__v_skip") && Object.isExtensible(e) && xu(e, "__v_skip", !0), e;
}
const Ut = (e) => qe(e) ? /* @__PURE__ */ Jo(e) : e, ao = (e) => qe(e) ? /* @__PURE__ */ Fr(e) : e;
// @__NO_SIDE_EFFECTS__
function ot(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
  return Hu(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Ne(e) {
  return Hu(e, !0);
}
function Hu(e, t) {
  return /* @__PURE__ */ ot(e) ? e : new C0(e, t);
}
class C0 {
  constructor(t, n) {
    this.dep = new Ea(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Te(t), this._value = n ? t : Ut(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Nt(t) || /* @__PURE__ */ an(t);
    t = o ? t : /* @__PURE__ */ Te(t), kt(t, n) && (this._rawValue = t, this._value = o ? t : Ut(t), this.dep.trigger());
  }
}
function r(e) {
  return /* @__PURE__ */ ot(e) ? e.value : e;
}
const S0 = {
  get: (e, t, n) => t === "__v_raw" ? e : r(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ ot(s) && !/* @__PURE__ */ ot(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Ll(e) {
  return /* @__PURE__ */ Nn(e) ? e : new Proxy(e, S0);
}
class E0 {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Ea(), { get: o, set: s } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = o, this._set = s;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function O0(e) {
  return new E0(e);
}
class j0 {
  constructor(t, n, o) {
    this._object = t, this._defaultValue = o, this.__v_isRef = !0, this._value = void 0, this._key = Ht(n) ? n : String(n), this._raw = /* @__PURE__ */ Te(t);
    let s = !0, i = t;
    if (!$e(t) || Ht(this._key) || !_a(this._key))
      do
        s = !/* @__PURE__ */ ja(i) || /* @__PURE__ */ Nt(i);
      while (s && (i = i.__v_raw));
    this._shallow = s;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = r(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ ot(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ ot(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return u0(this._raw, this._key);
  }
}
class L0 {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function A0(e, t, n) {
  return /* @__PURE__ */ ot(e) ? e : Se(e) ? new L0(e) : qe(e) && arguments.length > 1 ? T0(e, t, n) : /* @__PURE__ */ F(e);
}
function T0(e, t, n) {
  return new j0(e, t, n);
}
class P0 {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ea(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Vs - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    We !== this)
      return Ou(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Au(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function I0(e, t, n = !1) {
  let o, s;
  return Se(e) ? o = e : (o = e.get, s = e.set), new P0(o, s, n);
}
const _i = {}, Fi = /* @__PURE__ */ new WeakMap();
let vo;
function D0(e, t = !1, n = vo) {
  if (n) {
    let o = Fi.get(n);
    o || Fi.set(n, o = []), o.push(e);
  }
}
function R0(e, t, n = De) {
  const { immediate: o, deep: s, once: i, scheduler: a, augmentJob: l, call: c, onStop: f } = n, u = (S) => s ? S : /* @__PURE__ */ Nt(S) || s === !1 || s === 0 ? hn(S, 1) : hn(S);
  let h, p, v, m, y = !1, w = !1;
  if (/* @__PURE__ */ ot(e) ? (p = () => e.value, y = /* @__PURE__ */ Nt(e)) : /* @__PURE__ */ Nn(e) ? (p = () => u(e), y = !0) : $e(e) ? (w = !0, y = e.some((S) => /* @__PURE__ */ Nn(S) || /* @__PURE__ */ Nt(S)), p = () => e.map((S) => {
    if (/* @__PURE__ */ ot(S))
      return S.value;
    if (/* @__PURE__ */ Nn(S))
      return u(S);
    if (Se(S))
      return c ? c(S, 2) : S();
  })) : Se(e) ? t ? p = c ? () => c(e, 2) : e : p = () => {
    if (v) {
      wn();
      try {
        v();
      } finally {
        kn();
      }
    }
    const S = vo;
    vo = h;
    try {
      return c ? c(e, 3, [m]) : e(m);
    } finally {
      vo = S;
    }
  } : p = gn, t && s) {
    const S = p, j = s === !0 ? 1 / 0 : s;
    p = () => hn(S(), w ? j + 1 : j);
  }
  const k = Cu(), x = () => {
    h.stop(), k && k.active && zl(k.effects, h);
  };
  let _ = !1;
  if (i && t) {
    const S = t;
    t = (...j) => {
      _ = !0;
      try {
        return S(...j);
      } finally {
        x();
      }
    };
  }
  let C = w ? new Array(e.length).fill(_i) : _i;
  const O = (S) => {
    if (!(_ || !(h.flags & 1) || !h.dirty && !S))
      if (t) {
        const j = h.run();
        if (S || s || y || (w ? j.some((B, A) => kt(B, C[A])) : kt(j, C))) {
          const B = vo;
          wn();
          try {
            v && v(), vo = h;
            const A = [
              j,
              // pass undefined as the old value when it's changed for the first time
              C === _i ? void 0 : w && C[0] === _i ? [] : C,
              m
            ];
            C = j, c ? c(t, 3, A) : (
              // @ts-expect-error
              t(...A)
            );
          } finally {
            vo = B, kn();
          }
        }
      } else
        h.run();
  };
  return l && l(O), h = new Su(p), h.scheduler = a ? () => a(O, !1) : O, m = (S) => D0(S, !1, h), v = h.onStop = () => {
    const S = Fi.get(h);
    if (S) {
      if (c)
        c(S, 4);
      else
        for (const j of S) j();
      Fi.delete(h);
    }
  }, f && (h.onStop = () => {
    v(), f();
  }), t ? o ? O(!0) : C = h.run() : a ? a(O.bind(null, !0), !0) : h.run(), x.pause = h.pause.bind(h), x.resume = h.resume.bind(h), x.stop = x, x;
}
function hn(e, t = 1 / 0, n) {
  if (t <= 0 || !qe(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ ot(e))
    hn(e.value, t, n);
  else if ($e(e))
    if (/* @__PURE__ */ Nn(e) && !/* @__PURE__ */ an(e) && !/* @__PURE__ */ Nt(e)) {
      const o = /* @__PURE__ */ Te(e);
      xt(o, "iterate", Yo);
      for (let s = 0; s < o.length; s++) {
        const i = o[s];
        hn(/* @__PURE__ */ ot(i) ? i : Ut(i), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        hn(e[o], t, n);
  else if (_o(e) || no(e))
    e.forEach((o) => {
      hn(o, t, n);
    });
  else if (ku(e)) {
    for (const s in e)
      hn(e[s], t, n);
    const o = /* @__PURE__ */ Te(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && hn(e[s], t, n);
  }
  return e;
}
function ai(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    La(s, t, n);
  }
}
function rn(e, t, n, o) {
  if (Se(e)) {
    const s = ai(e, t, n, o);
    return s && bu(s) && s.catch((i) => {
      La(i, t, n, void 0, !0);
    }), s;
  }
  if ($e(e)) {
    const s = [];
    for (let i = 0; i < e.length; i++)
      s.push(rn(e[i], t, n, o));
    return s;
  }
}
function La(e, t, n, o = !0, s = !1) {
  const i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: l } = t && t.appContext.config || De;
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
    if (a) {
      wn(), ai(a, null, 10, [
        e,
        f,
        u
      ]), kn();
      return;
    }
  }
  N0(e, n, i, o, l);
}
function N0(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Lt = [];
let Qt = -1;
const pn = [];
let Zn = null, Do = 0;
const Uu = /* @__PURE__ */ Promise.resolve();
let qi = null;
function yt(e) {
  const t = qi || Uu;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function B0(e) {
  let t = Qt + 1, n = Lt.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Lt[o], i = Fs(s);
    i < e || i === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Al(e) {
  if (!(e.flags & 1)) {
    const t = Fs(e), n = Lt[Lt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Fs(n) ? Lt.push(e) : Lt.splice(B0(t), 0, e), e.flags |= 1, Ku();
  }
}
function Ku() {
  qi || (qi = Uu.then(Xu));
}
function V0(e) {
  if (!$e(e))
    Zn && e.id === -1 ? Zn.splice(Do + 1, 0, e) : e.flags & 1 || (pn.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      pn.push(e[t]);
  Ku();
}
function Wu(e, t, n, o = Qt + 1) {
  for (; o < Lt.length; o++) {
    const s = Lt[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Lt.splice(o, 1), o = e ? o - 1 : Qt, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function Gu(e, t, n = 0) {
  if (pn.length) {
    let o = pn, s = 0;
    if (t) {
      o = [];
      for (let a = 0; a < pn.length; a++) {
        const l = pn[a];
        (l.i !== void 0 ? !l.i || l.i.uid < n : t.has(l)) ? pn[s++] = l : o.push(l);
      }
    }
    const i = [...new Set(o)].sort((a, l) => Fs(a) - Fs(l));
    if (pn.length = s, Zn) {
      for (let a = 0; a < i.length; a++)
        Zn.push(i[a]);
      return;
    }
    for (Zn = i, Do = 0; Do < Zn.length; Do++) {
      const a = Zn[Do];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    Zn = null, Do = 0;
  }
}
let ur = !1;
function F0(e, t) {
  if (ur) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(pn);
  e(), ur = !0;
  try {
    Wu(void 0, t), Gu(void 0, n, t);
  } finally {
    ur = !1;
  }
}
const Fs = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Xu(e) {
  try {
    for (Qt = 0; Qt < Lt.length; Qt++) {
      const t = Lt[Qt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ai(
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
    Qt = -1, Lt.length = 0, Gu(), qi = null, (Lt.length || pn.length) && Xu();
  }
}
let Mt = null, Zu = null;
function Hi(e) {
  const t = Mt;
  return Mt = e, Zu = e && e.type.__scopeId || null, t;
}
function Le(e, t = Mt, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && Gi(-1);
    const i = Hi(t), a = Bn.length;
    let l;
    try {
      l = e(...s);
    } finally {
      for (let c = Bn.length; c > a; c--) Rl();
      Hi(i), o._d && Gi(1);
    }
    return l;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function Tt(e, t) {
  if (Mt === null)
    return e;
  const n = Ia(Mt), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [i, a, l, c = De] = t[s];
    i && (Se(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && hn(a), o.push({
      dir: i,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: l,
      modifiers: c
    }));
  }
  return e;
}
function ho(e, t, n, o) {
  let s = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const l = t && t._mount;
    l && (l._latest = e, e._mount = l);
  } else if (o === "mounted") {
    const l = e._latest;
    e._mount = e._latest = void 0, l && (s = l, l._mount = void 0);
  }
  const i = s.dirs, a = t && t.dirs;
  for (let l = 0; l < i.length; l++) {
    let c = i[l];
    a ? c.oldValue = a[l].value : o === "mounted" && c.oldValue !== void 0 && (c = pt({}, c, { oldValue: void 0 }));
    let f = c.dir[o];
    f && (wn(), rn(f, n, 8, [
      e.el,
      c,
      s,
      t
    ]), kn());
  }
}
function q0(e, t) {
  if (Ct) {
    let n = Ct.provides;
    const o = Ct.parent && Ct.parent.provides;
    o === n && (n = Ct.provides = Object.create(o)), n[e] = t;
  }
}
function $o(e, t, n = !1) {
  const o = Nl();
  if (o || qo) {
    let s = qo ? qo._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && Se(t) ? t.call(o && o.proxy) : t;
  }
}
const H0 = /* @__PURE__ */ Symbol.for("v-scx"), U0 = () => $o(H0);
function K0(e, t) {
  return Tl(
    e,
    null,
    { flush: "sync" }
  );
}
function _e(e, t, n) {
  return Tl(e, t, n);
}
function Tl(e, t, n = De) {
  const { immediate: o, deep: s, flush: i, once: a } = n, l = pt({}, n), c = t && o || !t && i !== "post";
  let f;
  if (Ks) {
    if (i === "sync") {
      const m = U0();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!c) {
      const m = () => {
      };
      return m.stop = gn, m.resume = gn, m.pause = gn, m;
    }
  }
  let u = Ct, h;
  if (u && Cu() !== u.scope)
    if (u.scope.active) {
      const m = u.scope.run(() => new zu());
      m.run(
        () => r0(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              u = null, h && (h.i = null);
            })
          )
        )
      ), l.onStop = () => m.stop();
    } else
      u = null;
  l.call = (m, y, w) => rn(m, u, y, w);
  let p = !1;
  i === "post" ? l.scheduler = (m) => {
    m.i = u, jt(m, u && u.suspense);
  } : i !== "sync" && (p = !0, l.scheduler = (m, y) => {
    y ? m() : Al(m);
  }), l.augmentJob = (m) => {
    h = m, t && (m.flags |= 4), p && (m.flags |= 2, u && (m.id = u.uid, m.i = u));
  };
  const v = R0(e, t, l);
  return Ks && (f ? f.push(v) : c && v()), v;
}
function W0(e, t, n) {
  const o = this.proxy, s = nt(e) ? e.includes(".") ? Yu(o, e) : () => o[e] : e.bind(o, o);
  let i;
  Se(t) ? i = t : (i = t.handler, n = t);
  const a = ri(this), l = Tl(s, i.bind(o), n);
  return a(), l;
}
function Yu(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const G0 = /* @__PURE__ */ Symbol("_vte"), Aa = (e) => e.__isTeleport, dr = /* @__PURE__ */ Symbol("_leaveCb");
function X0(e) {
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
function Ju(e) {
  if (!Pl(e))
    return Aa(e.type) && e.children ? X0(e.children) : e;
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
function As(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    As(
      Aa(n.type) && Ju(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && As(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === Z && $e(e.children)) {
    const n = c2(e.children, !1);
    n && As(n, t);
  }
}
function qr(e) {
  if (e.component)
    return qr(e.component.subTree);
  if (e.type === Z) {
    const t = $e(e.children) && c2(e.children, !1);
    return t ? qr(t) : void 0;
  }
  if (e.type !== Zt)
    return e;
}
function Z0() {
  const e = Nl();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Qu(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Xc(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Ui = /* @__PURE__ */ new WeakMap();
function Ts(e, t, n, o, s = !1) {
  if ($e(e)) {
    e.forEach(
      (y, w) => Ts(
        y,
        t && ($e(t) ? t[w] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (Fo(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Ts(e, t, n, o.component.subTree);
    return;
  }
  const i = o.shapeFlag & 4 ? Ia(o.component) : o.el, a = s ? null : i, { i: l, r: c } = e, f = t && t.r, u = l.refs === De ? l.refs = {} : l.refs, h = l.setupState, p = /* @__PURE__ */ Te(h), v = h === De ? yu : (y) => Xc(u, y) ? !1 : Pe(p, y), m = (y, w) => !(w && Xc(u, w));
  if (f != null && f !== c) {
    if (Zc(t), nt(f))
      u[f] = null, v(f) && (h[f] = null);
    else if (/* @__PURE__ */ ot(f)) {
      const y = t;
      m(f, y.k) && (f.value = null), y.k && (u[y.k] = null);
    }
  }
  if (Se(c))
    ai(c, l, 12, [a, u]);
  else {
    const y = nt(c), w = /* @__PURE__ */ ot(c);
    if (y || w) {
      const k = () => {
        if (e.f) {
          const x = y ? v(c) ? h[c] : u[c] : m() || !e.k ? c.value : u[e.k];
          if (s)
            $e(x) && zl(x, i);
          else if ($e(x))
            x.includes(i) || x.push(i);
          else if (y)
            u[c] = [i], v(c) && (h[c] = u[c]);
          else {
            const _ = [i];
            m(c, e.k) && (c.value = _), e.k && (u[e.k] = _);
          }
        } else y ? (u[c] = a, v(c) && (h[c] = a)) : w && (m(c, e.k) && (c.value = a), e.k && (u[e.k] = a));
      };
      if (a) {
        const x = () => {
          k(), Ui.delete(e);
        };
        x.id = -1, Ui.set(e, x), jt(x, n);
      } else
        Zc(e), k();
    }
  }
}
function Zc(e) {
  const t = Ui.get(e);
  t && (t.flags |= 8, Ui.delete(e));
}
Sa().requestIdleCallback;
Sa().cancelIdleCallback;
const Fo = (e) => !!e.type.__asyncLoader, Pl = (e) => e.type.__isKeepAlive;
function Y0(e, t) {
  e2(e, "a", t);
}
function J0(e, t) {
  e2(e, "da", t);
}
function e2(e, t, n = Ct) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (qs(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Pl(s.parent.vnode) && Q0(o, t, n, s), s = s.parent;
  }
}
function Q0(e, t, n, o) {
  const s = qs(
    t,
    e,
    o,
    !0
    /* prepend */
  ), i = qs(
    "um",
    () => zl(o[t], s),
    n
  );
  i.flags = 16;
}
function qs(e, t, n = Ct, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), i = t.__weh || (t.__weh = (...a) => {
      wn();
      const l = ri(n), c = rn(t, n, e, a);
      return l(), kn(), c;
    });
    return o ? s.unshift(i) : s.push(i), i;
  }
}
const Kn = (e) => (t, n = Ct) => {
  (!Ks || e === "sp") && qs(e, (...o) => t(...o), n);
}, eh = Kn("bm"), ct = Kn("m"), th = Kn(
  "bu"
), nh = Kn("u"), st = Kn(
  "bum"
), oh = Kn("um"), sh = Kn(
  "sp"
), ih = Kn("rtg"), ah = Kn("rtc");
function rh(e, t = Ct) {
  qs("ec", e, t);
}
const lh = "components", t2 = /* @__PURE__ */ Symbol.for("v-ndc");
function Gt(e) {
  return nt(e) ? ch(lh, e, !1) || e : e || t2;
}
function ch(e, t, n = !0, o = !1) {
  const s = Mt || Ct;
  if (s) {
    const i = s.type;
    {
      const l = Gh(
        i,
        !1
      );
      if (l && (l === t || l === St(t) || l === Ca(St(t))))
        return i;
    }
    const a = (
      // local registration
      // check instance[type] first which is resolved for options API
      Yc(s[e] || i[e], t) || // global registration
      Yc(s.appContext[e], t)
    );
    return !a && o ? i : a;
  }
}
function Yc(e, t) {
  return e && (e[t] || e[St(t)] || e[Ca(St(t))]);
}
function ye(e, t, n, o) {
  let s;
  const i = n, a = $e(e);
  if (a || nt(e)) {
    const l = a && /* @__PURE__ */ Nn(e);
    let c = !1, f = !1;
    l && (c = !/* @__PURE__ */ Nt(e), f = /* @__PURE__ */ an(e), e = Oa(e)), s = new Array(e.length);
    for (let u = 0, h = e.length; u < h; u++)
      s[u] = t(
        c ? f ? ao(Ut(e[u])) : Ut(e[u]) : e[u],
        u,
        void 0,
        i
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let l = 0; l < e; l++)
        s[l] = t(l + 1, l, void 0, i);
    }
  else if (qe(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (l, c) => t(l, c, void 0, i)
      );
    else {
      const l = Object.keys(e);
      s = new Array(l.length);
      for (let c = 0, f = l.length; c < f; c++) {
        const u = l[c];
        s[c] = t(e[u], u, c, i);
      }
    }
  else
    s = [];
  return s;
}
function n2(e, t, n, o, s, i) {
  if (n == null && (n = {}), Mt.ce || Mt.parent && Fo(Mt.parent) && Mt.parent.ce) {
    const f = n, u = Object.keys(f).length > 0;
    return g(), se(
      Z,
      null,
      [P("slot", f, o)],
      u ? -2 : 64
    );
  }
  let a = e[t];
  a && a._c && (a._d = !1);
  const l = Bn.length;
  g();
  let c;
  try {
    const f = a && o2(a(n)), u = n.key || i || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    f && f.key;
    c = se(
      Z,
      {
        key: (u && !Ht(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!f && o ? "_fb" : "")
      },
      f || (o ? o() : []),
      f && e._ === 1 ? 64 : -2
    );
  } catch (f) {
    for (let u = Bn.length; u > l; u--) Rl();
    throw f;
  } finally {
    a && a._c && (a._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function o2(e) {
  return e.some((t) => Qo(t) ? !(t.type === Zt || t.type === Z && !o2(t.children)) : !0) ? e : null;
}
const Hr = (e) => e ? _2(e) ? Ia(e) : Hr(e.parent) : null, Ps = (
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
    $parent: (e) => Hr(e.parent),
    $root: (e) => Hr(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => i2(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Al(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = yt.bind(e.proxy)),
    $watch: (e) => W0.bind(e)
  })
), fr = (e, t) => e !== De && !e.__isScriptSetup && Pe(e, t), uh = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: i, accessCache: a, type: l, appContext: c } = e;
    if (t[0] !== "$") {
      const p = a[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return o[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return i[t];
        }
      else {
        if (fr(o, t))
          return a[t] = 1, o[t];
        if (s !== De && Pe(s, t))
          return a[t] = 2, s[t];
        if (Pe(i, t))
          return a[t] = 3, i[t];
        if (n !== De && Pe(n, t))
          return a[t] = 4, n[t];
        Ur && (a[t] = 0);
      }
    }
    const f = Ps[t];
    let u, h;
    if (f)
      return t === "$attrs" && xt(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (u = l.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== De && Pe(n, t))
      return a[t] = 4, n[t];
    if (
      // global properties
      h = c.config.globalProperties, Pe(h, t)
    )
      return h[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: i } = e;
    return fr(s, t) ? (s[t] = n, !0) : o !== De && Pe(o, t) ? (o[t] = n, !0) : Pe(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (i[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: i, type: a }
  }, l) {
    let c;
    return !!(n[l] || e !== De && l[0] !== "$" && Pe(e, l) || fr(t, l) || Pe(i, l) || Pe(o, l) || Pe(Ps, l) || Pe(s.config.globalProperties, l) || (c = a.__cssModules) && c[l]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Pe(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Ki(e) {
  return $e(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function dh(e, t) {
  return !e || !t ? e || t : $e(e) && $e(t) ? e.concat(t) : pt({}, Ki(e), Ki(t));
}
let Ur = !0;
function fh(e) {
  const t = i2(e), n = e.proxy, o = e.ctx;
  Ur = !1, t.beforeCreate && Jc(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: i,
    methods: a,
    watch: l,
    provide: c,
    inject: f,
    // lifecycle
    created: u,
    beforeMount: h,
    mounted: p,
    beforeUpdate: v,
    updated: m,
    activated: y,
    deactivated: w,
    beforeDestroy: k,
    beforeUnmount: x,
    destroyed: _,
    unmounted: C,
    render: O,
    renderTracked: S,
    renderTriggered: j,
    errorCaptured: B,
    serverPrefetch: A,
    // public API
    expose: N,
    inheritAttrs: q,
    // assets
    components: I,
    directives: H,
    filters: R
  } = t;
  if (f && hh(f, o, null), a)
    for (const G in a) {
      const ne = a[G];
      Se(ne) && (o[G] = ne.bind(n));
    }
  if (s) {
    const G = s.call(n, n);
    qe(G) && (e.data = /* @__PURE__ */ Jo(G));
  }
  if (Ur = !0, i)
    for (const G in i) {
      const ne = i[G], ae = Se(ne) ? ne.bind(n, n) : Se(ne.get) ? ne.get.bind(n, n) : gn, te = !Se(ne) && Se(ne.set) ? ne.set.bind(n) : gn, W = U({
        get: ae,
        set: te
      });
      Object.defineProperty(o, G, {
        enumerable: !0,
        configurable: !0,
        get: () => W.value,
        set: (le) => W.value = le
      });
    }
  if (l)
    for (const G in l)
      s2(l[G], o, n, G);
  if (c) {
    const G = Se(c) ? c.call(n) : c;
    Reflect.ownKeys(G).forEach((ne) => {
      q0(ne, G[ne]);
    });
  }
  u && Jc(u, e, "c");
  function D(G, ne) {
    $e(ne) ? ne.forEach((ae) => G(ae.bind(n))) : ne && G(ne.bind(n));
  }
  if (D(eh, h), D(ct, p), D(th, v), D(nh, m), D(Y0, y), D(J0, w), D(rh, B), D(ah, S), D(ih, j), D(st, x), D(oh, C), D(sh, A), $e(N))
    if (N.length) {
      const G = e.exposed || (e.exposed = {});
      N.forEach((ne) => {
        Object.defineProperty(G, ne, {
          get: () => n[ne],
          set: (ae) => n[ne] = ae,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  O && e.render === gn && (e.render = O), q != null && (e.inheritAttrs = q), I && (e.components = I), H && (e.directives = H), A && Qu(e);
}
function hh(e, t, n = gn) {
  $e(e) && (e = Kr(e));
  for (const o in e) {
    const s = e[o];
    let i;
    qe(s) ? "default" in s ? i = $o(
      s.from || o,
      s.default,
      !0
    ) : i = $o(s.from || o) : i = $o(s), /* @__PURE__ */ ot(i) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (a) => i.value = a
    }) : t[o] = i;
  }
}
function Jc(e, t, n) {
  rn(
    $e(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function s2(e, t, n, o) {
  let s = o.includes(".") ? Yu(n, o) : () => n[o];
  if (nt(e)) {
    const i = t[e];
    Se(i) && _e(s, i);
  } else if (Se(e))
    _e(s, e.bind(n));
  else if (qe(e))
    if ($e(e))
      e.forEach((i) => s2(i, t, n, o));
    else {
      const i = Se(e.handler) ? e.handler.bind(n) : t[e.handler];
      Se(i) && _e(s, i, e);
    }
}
function i2(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: i,
    config: { optionMergeStrategies: a }
  } = e.appContext, l = i.get(t);
  let c;
  return l ? c = l : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (f) => Wi(c, f, a, !0)
  ), Wi(c, t, a)), qe(t) && i.set(t, c), c;
}
function Wi(e, t, n, o = !1) {
  const { mixins: s, extends: i } = t;
  i && Wi(e, i, n, !0), s && s.forEach(
    (a) => Wi(e, a, n, !0)
  );
  for (const a in t)
    if (!(o && a === "expose")) {
      const l = ph[a] || n && n[a];
      e[a] = l ? l(e[a], t[a]) : t[a];
    }
  return e;
}
const ph = {
  data: Qc,
  props: e1,
  emits: e1,
  // objects
  methods: _s,
  computed: _s,
  // lifecycle
  beforeCreate: Ot,
  created: Ot,
  beforeMount: Ot,
  mounted: Ot,
  beforeUpdate: Ot,
  updated: Ot,
  beforeDestroy: Ot,
  beforeUnmount: Ot,
  destroyed: Ot,
  unmounted: Ot,
  activated: Ot,
  deactivated: Ot,
  errorCaptured: Ot,
  serverPrefetch: Ot,
  // assets
  components: _s,
  directives: _s,
  // watch
  watch: mh,
  // provide / inject
  provide: Qc,
  inject: vh
};
function Qc(e, t) {
  return t ? e ? function() {
    return pt(
      Se(e) ? e.call(this, this) : e,
      Se(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function vh(e, t) {
  return _s(Kr(e), Kr(t));
}
function Kr(e) {
  if ($e(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Ot(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function _s(e, t) {
  return e ? pt(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function e1(e, t) {
  return e ? $e(e) && $e(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : pt(
    /* @__PURE__ */ Object.create(null),
    Ki(e),
    Ki(t ?? {})
  ) : t;
}
function mh(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = pt(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ot(e[o], t[o]);
  return n;
}
function a2() {
  return {
    app: null,
    config: {
      isNativeTag: yu,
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
let gh = 0;
function yh(e, t) {
  return function(o, s = null) {
    Se(o) || (o = pt({}, o)), s != null && !qe(s) && (s = null);
    const i = a2(), a = /* @__PURE__ */ new WeakSet(), l = [];
    let c = !1;
    const f = i.app = {
      _uid: gh++,
      _component: o,
      _props: s,
      _container: null,
      _context: i,
      _instance: null,
      version: Zh,
      get config() {
        return i.config;
      },
      set config(u) {
      },
      use(u, ...h) {
        return a.has(u) || (u && Se(u.install) ? (a.add(u), u.install(f, ...h)) : Se(u) && (a.add(u), u(f, ...h))), f;
      },
      mixin(u) {
        return i.mixins.includes(u) || i.mixins.push(u), f;
      },
      component(u, h) {
        return h ? (i.components[u] = h, f) : i.components[u];
      },
      directive(u, h) {
        return h ? (i.directives[u] = h, f) : i.directives[u];
      },
      mount(u, h, p) {
        if (!c) {
          const v = f._ceVNode || P(o, s);
          return v.appContext = i, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(v, u, p), c = !0, f._container = u, u.__vue_app__ = f, Ia(v.component);
        }
      },
      onUnmount(u) {
        l.push(u);
      },
      unmount() {
        c && (rn(
          l,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(u, h) {
        return i.provides[u] = h, f;
      },
      runWithContext(u) {
        const h = qo;
        qo = f;
        try {
          return u();
        } finally {
          qo = h;
        }
      }
    };
    return f;
  };
}
let qo = null;
function bh(e, t, n = De) {
  const o = Nl(), s = St(t), i = Un(t), a = r2(e, s), l = O0((c, f) => {
    let u, h = De, p;
    return K0(() => {
      const v = e[s];
      kt(u, v) && (u = v, f());
    }), {
      get() {
        return c(), n.get ? n.get(u) : u;
      },
      set(v) {
        const m = n.set ? n.set(v) : v;
        if (!kt(m, u) && !(h !== De && kt(v, h)))
          return;
        const y = o.vnode.props, w = !!(y && // check if parent has passed v-model
        (t in y || s in y || i in y) && (`onUpdate:${t}` in y || `onUpdate:${s}` in y || `onUpdate:${i}` in y));
        w || (u = v, f()), o.emit(`update:${t}`, m), kt(v, h) && (kt(v, m) && !kt(m, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        w && h !== De && !kt(m, u)) && f(), h = v, p = m;
      }
    };
  });
  return l[Symbol.iterator] = () => {
    let c = 0;
    return {
      next() {
        return c < 2 ? { value: c++ ? a || De : l, done: !1 } : { done: !0 };
      }
    };
  }, l;
}
const r2 = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${St(t)}Modifiers`] || e[`${Un(t)}Modifiers`];
function wh(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || De;
  let s = n;
  const i = t.startsWith("update:"), a = i && r2(o, t.slice(7));
  a && (a.trim && (s = n.map((u) => nt(u) ? u.trim() : u)), a.number && (s = s.map(ii)));
  let l, c = o[l = ir(t)] || // also try camelCase event handler (#2249)
  o[l = ir(St(t))];
  !c && i && (c = o[l = ir(Un(t))]), c && rn(
    c,
    e,
    6,
    s
  );
  const f = o[l + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, rn(
      f,
      e,
      6,
      s
    );
  }
}
const kh = /* @__PURE__ */ new WeakMap();
function l2(e, t, n = !1) {
  const o = n ? kh : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const i = e.emits;
  let a = {}, l = !1;
  if (!Se(e)) {
    const c = (f) => {
      const u = l2(f, t, !0);
      u && (l = !0, pt(a, u));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !i && !l ? (qe(e) && o.set(e, null), null) : ($e(i) ? i.forEach((c) => a[c] = null) : pt(a, i), qe(e) && o.set(e, a), a);
}
function Ta(e, t) {
  return !e || !$a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Pe(e, t[0].toLowerCase() + t.slice(1)) || Pe(e, Un(t)) || Pe(e, t));
}
function t1(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [i],
    slots: a,
    attrs: l,
    emit: c,
    render: f,
    renderCache: u,
    props: h,
    data: p,
    setupState: v,
    ctx: m,
    inheritAttrs: y
  } = e, w = Hi(e);
  let k, x;
  try {
    if (n.shapeFlag & 4) {
      const C = s || o, O = C;
      k = vn(
        f.call(
          O,
          C,
          u,
          h,
          v,
          p,
          m
        )
      ), x = l;
    } else {
      const C = t;
      k = vn(
        C.length > 1 ? C(
          h,
          { attrs: l, slots: a, emit: c }
        ) : C(
          h,
          null
        )
      ), x = t.props ? l : xh(l);
    }
  } catch (C) {
    Bn.length = 0, La(C, e, 1), k = P(Zt);
  }
  let _ = k;
  if (x && y !== !1) {
    const C = Object.keys(x), { shapeFlag: O } = _;
    C.length && O & 7 && (i && C.some(Ma) && (x = $h(
      x,
      i
    )), _ = es(_, x, !1, !0));
  }
  if (n.dirs && (_ = es(_, null, !1, !0), _.dirs = _.dirs ? _.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const C = Aa(_.type) && Ju(_) || _;
    As(C, n.transition);
  }
  return k = _, Hi(w), k;
}
function c2(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (Qo(s)) {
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
const xh = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || $a(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, $h = (e, t) => {
  const n = {};
  for (const o in e)
    (!Ma(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function Mh(e, t, n) {
  const { props: o, children: s, component: i } = e, { props: a, children: l, patchFlag: c } = t, f = i.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? n1(o, a, f) : !!a;
    if (c & 8) {
      const u = t.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        const p = u[h];
        if (u2(a, o, p) && !Ta(f, p))
          return !0;
      }
    }
  } else
    return (s || l) && (!l || !l.$stable) ? !0 : o === a ? !1 : o ? a ? n1(o, a, f) : !0 : !!a;
  return !1;
}
function n1(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const i = o[s];
    if (!Pe(e, i) || u2(t, e, i) && !Ta(n, i))
      return !0;
  }
  return !1;
}
function u2(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && qe(o) && qe(s) ? !io(o, s) : o !== s;
}
function _h({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const d2 = {}, f2 = () => Object.create(d2), h2 = (e) => Object.getPrototypeOf(e) === d2;
function zh(e, t, n, o = !1) {
  const s = {}, i = f2();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), p2(e, t, s, i);
  for (const a in e.propsOptions[0])
    a in s || (s[a] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ qu(s) : e.type.props ? e.props = s : e.props = i, e.attrs = i;
}
function Ch(e, t, n, o) {
  const {
    props: s,
    attrs: i,
    vnode: { patchFlag: a }
  } = e, l = /* @__PURE__ */ Te(s), [c] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (o || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const u = e.vnode.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        let p = u[h];
        if (Ta(e.emitsOptions, p))
          continue;
        const v = t[p];
        if (c)
          if (Pe(i, p))
            v !== i[p] && (i[p] = v, f = !0);
          else {
            const m = St(p);
            s[m] = Wr(
              c,
              l,
              m,
              v,
              e,
              !1
            );
          }
        else
          v !== i[p] && (i[p] = v, f = !0);
      }
    }
  } else {
    p2(e, t, s, i) && (f = !0);
    let u;
    for (const h in l)
      (!t || // for camelCase
      !Pe(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = Un(h)) === h || !Pe(t, u))) && (c ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[u] !== void 0) && (s[h] = Wr(
        c,
        l,
        h,
        void 0,
        e,
        !0
      )) : delete s[h]);
    if (i !== l)
      for (const h in i)
        (!t || !Pe(t, h)) && (delete i[h], f = !0);
  }
  f && Pn(e.attrs, "set", "");
}
function p2(e, t, n, o) {
  const [s, i] = e.propsOptions;
  let a = !1, l;
  if (t)
    for (let c in t) {
      if (Os(c))
        continue;
      const f = t[c];
      let u;
      s && Pe(s, u = St(c)) ? !i || !i.includes(u) ? n[u] = f : (l || (l = {}))[u] = f : Ta(e.emitsOptions, c) || (!(c in o) || f !== o[c]) && (o[c] = f, a = !0);
    }
  if (i) {
    const c = /* @__PURE__ */ Te(n), f = l || De;
    for (let u = 0; u < i.length; u++) {
      const h = i[u];
      n[h] = Wr(
        s,
        c,
        h,
        f[h],
        e,
        !Pe(f, h)
      );
    }
  }
  return a;
}
function Wr(e, t, n, o, s, i) {
  const a = e[n];
  if (a != null) {
    const l = Pe(a, "default");
    if (l && o === void 0) {
      const c = a.default;
      if (a.type !== Function && !a.skipFactory && Se(c)) {
        const { propsDefaults: f } = s;
        if (n in f)
          o = f[n];
        else {
          const u = ri(s);
          o = f[n] = c.call(
            null,
            t
          ), u();
        }
      } else
        o = c;
      s.ce && s.ce._setProp(n, o);
    }
    a[
      0
      /* shouldCast */
    ] && (i && !l ? o = !1 : a[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === Un(n)) && (o = !0));
  }
  return o;
}
const Sh = /* @__PURE__ */ new WeakMap();
function v2(e, t, n = !1) {
  const o = n ? Sh : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const i = e.props, a = {}, l = [];
  let c = !1;
  if (!Se(e)) {
    const u = (h) => {
      c = !0;
      const [p, v] = v2(h, t, !0);
      pt(a, p), v && l.push(...v);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!i && !c)
    return qe(e) && o.set(e, yo), yo;
  if ($e(i))
    for (let u = 0; u < i.length; u++) {
      const h = St(i[u]);
      o1(h) && (a[h] = De);
    }
  else if (i)
    for (const u in i) {
      const h = St(u);
      if (o1(h)) {
        const p = i[u], v = a[h] = $e(p) || Se(p) ? { type: p } : pt({}, p), m = v.type;
        let y = !1, w = !0;
        if ($e(m))
          for (let k = 0; k < m.length; ++k) {
            const x = m[k], _ = Se(x) && x.name;
            if (_ === "Boolean") {
              y = !0;
              break;
            } else _ === "String" && (w = !1);
          }
        else
          y = Se(m) && m.name === "Boolean";
        v[
          0
          /* shouldCast */
        ] = y, v[
          1
          /* shouldCastTrue */
        ] = w, (y || Pe(v, "default")) && l.push(h);
      }
    }
  const f = [a, l];
  return qe(e) && o.set(e, f), f;
}
function o1(e) {
  return e[0] !== "$" && !Os(e);
}
const Il = (e) => e === "_" || e === "_ctx" || e === "$stable", Dl = (e) => $e(e) ? e.map(vn) : [vn(e)], Eh = (e, t, n) => {
  if (t._n)
    return t;
  const o = Le((...s) => Dl(t(...s)), n);
  return o._c = !1, o;
}, m2 = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (Il(s)) continue;
    const i = e[s];
    if (Se(i))
      t[s] = Eh(s, i, o);
    else if (i != null) {
      const a = Dl(i);
      t[s] = () => a;
    }
  }
}, g2 = (e, t) => {
  const n = Dl(t);
  e.slots.default = () => n;
}, y2 = (e, t, n) => {
  for (const o in t)
    (n || !Il(o)) && (e[o] = t[o]);
}, Oh = (e, t, n) => {
  const o = e.slots = f2();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (y2(o, t, n), n && xu(o, "_", s, !0)) : m2(t, o);
  } else t && g2(e, t);
}, jh = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let i = !0, a = De;
  if (o.shapeFlag & 32) {
    const l = t._;
    l ? n && l === 1 ? i = !1 : y2(s, t, n) : (i = !t.$stable, m2(t, s)), a = t;
  } else t && (g2(e, t), a = { default: 1 });
  if (i)
    for (const l in s)
      !Il(l) && a[l] == null && delete s[l];
}, jt = Dh;
function Lh(e) {
  return Ah(e);
}
function Ah(e, t) {
  const n = Sa();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: i,
    createElement: a,
    createText: l,
    createComment: c,
    setText: f,
    setElementText: u,
    parentNode: h,
    nextSibling: p,
    setScopeId: v = gn,
    insertStaticContent: m
  } = e, y = (z, E, K, Q = null, V = null, J = null, Y = void 0, ie = null, de = !!E.dynamicChildren) => {
    if (z === E)
      return;
    z && !bs(z, E) && (Q = xe(z), le(z, V, J, !0), z = null), E.patchFlag === -2 && (de = !1, E.dynamicChildren = null), E.dynamicChildren && z && z.dynamicChildren && z.dynamicChildren.hasOnce && (E.dynamicChildren === yo && (E.dynamicChildren = []), E.dynamicChildren.hasOnce = !0);
    const { type: oe, ref: we, shapeFlag: pe } = E;
    switch (oe) {
      case Pa:
        w(z, E, K, Q);
        break;
      case Zt:
        k(z, E, K, Q);
        break;
      case Ri:
        z == null && x(E, K, Q, Y);
        break;
      case Z:
        I(
          z,
          E,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de
        );
        break;
      default:
        pe & 1 ? O(
          z,
          E,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de
        ) : pe & 6 ? H(
          z,
          E,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de
        ) : (pe & 64 || pe & 128) && oe.process(
          z,
          E,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de,
          ue
        );
    }
    we != null && V ? Ts(we, z && z.ref, J, E || z, !E) : we == null && z && z.ref != null && Ts(z.ref, null, J, z, !0);
  }, w = (z, E, K, Q) => {
    if (z == null)
      o(
        E.el = l(E.children),
        K,
        Q
      );
    else {
      const V = E.el = z.el;
      E.children !== z.children && f(V, E.children);
    }
  }, k = (z, E, K, Q) => {
    z == null ? o(
      E.el = c(E.children || ""),
      K,
      Q
    ) : E.el = z.el;
  }, x = (z, E, K, Q) => {
    [z.el, z.anchor] = m(
      z.children,
      E,
      K,
      Q,
      z.el,
      z.anchor
    );
  }, _ = ({ el: z, anchor: E }, K, Q) => {
    let V;
    for (; z && z !== E; )
      V = p(z), o(z, K, Q), z = V;
    o(E, K, Q);
  }, C = ({ el: z, anchor: E }) => {
    let K;
    for (; z && z !== E; )
      K = p(z), s(z), z = K;
    s(E);
  }, O = (z, E, K, Q, V, J, Y, ie, de) => {
    if (E.type === "svg" ? Y = "svg" : E.type === "math" && (Y = "mathml"), z == null)
      S(
        E,
        K,
        Q,
        V,
        J,
        Y,
        ie,
        de
      );
    else {
      const oe = z.el && z.el._isVueCE ? z.el : null;
      try {
        oe && oe._beginPatch(), A(
          z,
          E,
          V,
          J,
          Y,
          ie,
          de
        );
      } finally {
        oe && oe._endPatch();
      }
    }
  }, S = (z, E, K, Q, V, J, Y, ie) => {
    let de, oe;
    const { props: we, shapeFlag: pe, transition: ke, dirs: ze } = z;
    if (de = z.el = a(
      z.type,
      J,
      we && we.is,
      we
    ), pe & 8 ? u(de, z.children) : pe & 16 && B(
      z.children,
      de,
      null,
      Q,
      V,
      hr(z, J),
      Y,
      ie
    ), ze && ho(z, null, Q, "created"), j(de, z, z.scopeId, Y, Q), we) {
      for (const Ve in we)
        Ve !== "value" && !Os(Ve) && i(de, Ve, null, we[Ve], J, Q);
      "value" in we && i(de, "value", null, we.value, J), (oe = we.onVnodeBeforeMount) && fn(oe, Q, z);
    }
    ze && ho(z, null, Q, "beforeMount");
    const Ae = Th(V, ke);
    Ae ? ke.beforeEnter(de) : ke && !ke.persisted && (de[Ih] = !0), o(de, E, K), ((oe = we && we.onVnodeMounted) || Ae || ze) && jt(() => {
      oe && fn(oe, Q, z), Ae && ke.enter(de), ze && ho(z, null, Q, "mounted");
    }, V);
  }, j = (z, E, K, Q, V) => {
    if (K && v(z, K), Q)
      for (let J = 0; J < Q.length; J++)
        v(z, Q[J]);
    if (V) {
      let J = V.subTree;
      if (E === J || k2(J.type) && (J.ssContent === E || J.ssFallback === E)) {
        const Y = V.vnode;
        j(
          z,
          Y,
          Y.scopeId,
          Y.slotScopeIds,
          V.parent
        );
      }
    }
  }, B = (z, E, K, Q, V, J, Y, ie, de = 0) => {
    for (let oe = de; oe < z.length; oe++) {
      const we = z[oe] = ie ? Tn(z[oe]) : vn(z[oe]);
      y(
        null,
        we,
        E,
        K,
        Q,
        V,
        J,
        Y,
        ie
      );
    }
  }, A = (z, E, K, Q, V, J, Y) => {
    const ie = E.el = z.el;
    let { patchFlag: de, dynamicChildren: oe, dirs: we } = E;
    de |= z.patchFlag & 16;
    const pe = z.props || De, ke = E.props || De;
    let ze;
    if (K && po(K, !1), (ze = ke.onVnodeBeforeUpdate) && fn(ze, K, E, z), we && ho(E, z, K, "beforeUpdate"), K && po(K, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    oe && (!z.dynamicChildren || z.dynamicChildren.length !== oe.length) && (de = 0, Y = !1, oe = null), (pe.innerHTML && ke.innerHTML == null || pe.textContent && ke.textContent == null) && u(ie, ""), oe ? N(
      z.dynamicChildren,
      oe,
      ie,
      K,
      Q,
      hr(E, V),
      J
    ) : Y || ne(
      z,
      E,
      ie,
      null,
      K,
      Q,
      hr(E, V),
      J,
      !1
    ), de > 0) {
      if (de & 16)
        q(ie, pe, ke, K, V);
      else if (de & 2 && pe.class !== ke.class && i(ie, "class", null, ke.class, V), de & 4 && i(ie, "style", pe.style, ke.style, V), de & 8) {
        const Ae = E.dynamicProps;
        for (let Ve = 0; Ve < Ae.length; Ve++) {
          const Ee = Ae[Ve], et = pe[Ee], it = ke[Ee];
          (it !== et || Ee === "value") && i(ie, Ee, et, it, V, K);
        }
      }
      de & 1 && z.children !== E.children && u(ie, E.children);
    } else !Y && oe == null && q(ie, pe, ke, K, V);
    ((ze = ke.onVnodeUpdated) || we) && jt(() => {
      ze && fn(ze, K, E, z), we && ho(E, z, K, "updated");
    }, Q);
  }, N = (z, E, K, Q, V, J, Y) => {
    for (let ie = 0; ie < E.length; ie++) {
      const de = z[ie], oe = E[ie], we = de.el || Is(de), pe = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        we && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (de.type === Z || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !bs(de, oe) || // - In the case of a component, it could contain anything.
        de.shapeFlag & 198) ? h(we) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          K
        )
      );
      y(
        de,
        oe,
        pe,
        null,
        Q,
        V,
        J,
        Y,
        !0
      );
    }
  }, q = (z, E, K, Q, V) => {
    if (E !== K) {
      if (E !== De)
        for (const J in E)
          !Os(J) && !(J in K) && i(
            z,
            J,
            E[J],
            null,
            V,
            Q
          );
      for (const J in K) {
        if (Os(J)) continue;
        const Y = K[J], ie = E[J];
        Y !== ie && J !== "value" && i(z, J, ie, Y, V, Q);
      }
      "value" in K && i(z, "value", E.value, K.value, V);
    }
  }, I = (z, E, K, Q, V, J, Y, ie, de) => {
    const oe = E.el = z ? z.el : l(""), we = E.anchor = z ? z.anchor : l("");
    let { patchFlag: pe, dynamicChildren: ke, slotScopeIds: ze } = E;
    ze && (ie = ie ? ie.concat(ze) : ze), z == null ? (o(oe, K, Q), o(we, K, Q), B(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      E.children || [],
      K,
      we,
      V,
      J,
      Y,
      ie,
      de
    )) : pe > 0 && pe & 64 && ke && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    z.dynamicChildren && z.dynamicChildren.length === ke.length ? (N(
      z.dynamicChildren,
      ke,
      K,
      V,
      J,
      Y,
      ie
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (E.key != null || V && E === V.subTree) && b2(
      z,
      E,
      !0
      /* shallow */
    )) : ne(
      z,
      E,
      K,
      we,
      V,
      J,
      Y,
      ie,
      de
    );
  }, H = (z, E, K, Q, V, J, Y, ie, de) => {
    E.slotScopeIds = ie, z == null ? E.shapeFlag & 512 ? V.ctx.activate(
      E,
      K,
      Q,
      Y,
      de
    ) : R(
      E,
      K,
      Q,
      V,
      J,
      Y,
      de
    ) : T(z, E, de);
  }, R = (z, E, K, Q, V, J, Y) => {
    const ie = z.component = qh(
      z,
      Q,
      V
    );
    if (Pl(z) && (ie.ctx.renderer = ue), Hh(ie, !1, Y), ie.asyncDep) {
      if (V && V.registerDep(
        ie,
        D,
        Y,
        J
      ), !z.el) {
        const de = ie.subTree = P(Zt);
        k(null, de, E, K), z.placeholder = de.el;
      }
    } else
      D(
        ie,
        z,
        E,
        K,
        V,
        J,
        Y
      );
  }, T = (z, E, K) => {
    const Q = E.component = z.component;
    if (Mh(z, E, K))
      if (Q.asyncDep && !Q.asyncResolved) {
        E.el = z.el, E.placeholder = z.placeholder, G(Q, E, K);
        return;
      } else
        Q.next = E, Q.update();
    else
      E.el = z.el, E.placeholder = z.placeholder, Q.vnode = E;
  }, D = (z, E, K, Q, V, J, Y) => {
    const ie = () => {
      if (z.isMounted) {
        let { next: pe, bu: ke, u: ze, parent: Ae, vnode: Ve } = z;
        {
          const un = w2(z);
          if (un) {
            pe && (pe.el = Ve.el, G(z, pe, Y)), un.asyncDep.then(() => {
              const En = () => {
                z.job.flags & 8 || (V && V.pendingBranch ? jt(En, V) : oe());
              };
              En.flags = 48, jt(En, V);
            });
            return;
          }
        }
        let Ee = pe, et;
        po(z, !1), pe ? (pe.el = Ve.el, G(z, pe, Y)) : pe = Ve, ke && Di(ke), (et = pe.props && pe.props.onVnodeBeforeUpdate) && fn(et, Ae, pe, Ve), po(z, !0);
        const it = t1(z), Yt = z.subTree;
        z.subTree = it, y(
          Yt,
          it,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            Yt.el || Is(Yt)
          ),
          // anchor may have changed if it's in a fragment
          xe(Yt),
          z,
          V,
          J
        ), pe.el = it.el, Ee === null && _h(z, it.el), ze && jt(ze, V), (et = pe.props && pe.props.onVnodeUpdated) && jt(
          () => fn(et, Ae, pe, Ve),
          V
        );
      } else {
        let pe;
        const { el: ke, props: ze } = E, { bm: Ae, m: Ve, parent: Ee, root: et, type: it } = z, Yt = Fo(E);
        po(z, !1), Ae && Di(Ae), !Yt && (pe = ze && ze.onVnodeBeforeMount) && fn(pe, Ee, E), po(z, !0);
        {
          et.ce && et.ce._hasShadowRoot() && et.ce._injectChildStyle(
            it,
            z.parent ? z.parent.type : void 0
          );
          const un = z.subTree = t1(z);
          y(
            null,
            un,
            K,
            Q,
            z,
            V,
            J
          ), E.el = un.el;
        }
        if (Ve && jt(Ve, V), !Yt && (pe = ze && ze.onVnodeMounted)) {
          const un = E;
          jt(
            () => fn(pe, Ee, un),
            V
          );
        }
        (E.shapeFlag & 256 || Ee && Fo(Ee.vnode) && Ee.vnode.shapeFlag & 256) && z.a && jt(z.a, V), z.isMounted = !0, E = K = Q = null;
      }
    };
    z.scope.on();
    const de = z.effect = new Su(ie);
    z.scope.off();
    const oe = z.update = de.run.bind(de), we = z.job = de.runIfDirty.bind(de);
    we.i = z, we.id = z.uid, de.scheduler = () => Al(we), po(z, !0), oe();
  }, G = (z, E, K) => {
    E.component = z;
    const Q = z.vnode.props;
    z.vnode = E, z.next = null, Ch(z, E.props, Q, K), jh(z, E.children, K), wn(), Wu(z), kn();
  }, ne = (z, E, K, Q, V, J, Y, ie, de = !1) => {
    const oe = z && z.children, we = z ? z.shapeFlag : 0, pe = E.children, { patchFlag: ke, shapeFlag: ze } = E;
    if (ke > 0) {
      if (ke & 128) {
        te(
          oe,
          pe,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de
        );
        return;
      } else if (ke & 256) {
        ae(
          oe,
          pe,
          K,
          Q,
          V,
          J,
          Y,
          ie,
          de
        );
        return;
      }
    }
    ze & 8 ? (we & 16 && he(oe, V, J), pe !== oe && u(K, pe)) : we & 16 ? ze & 16 ? te(
      oe,
      pe,
      K,
      Q,
      V,
      J,
      Y,
      ie,
      de
    ) : he(oe, V, J, !0) : (we & 8 && u(K, ""), ze & 16 && B(
      pe,
      K,
      Q,
      V,
      J,
      Y,
      ie,
      de
    ));
  }, ae = (z, E, K, Q, V, J, Y, ie, de) => {
    z = z || yo, E = E || yo;
    const oe = z.length, we = E.length, pe = Math.min(oe, we);
    let ke;
    for (ke = 0; ke < pe; ke++) {
      const ze = E[ke] = de ? Tn(E[ke]) : vn(E[ke]);
      y(
        z[ke],
        ze,
        K,
        null,
        V,
        J,
        Y,
        ie,
        de
      );
    }
    oe > we ? he(
      z,
      V,
      J,
      !0,
      !1,
      pe
    ) : B(
      E,
      K,
      Q,
      V,
      J,
      Y,
      ie,
      de,
      pe
    );
  }, te = (z, E, K, Q, V, J, Y, ie, de) => {
    let oe = 0;
    const we = E.length;
    let pe = z.length - 1, ke = we - 1;
    for (; oe <= pe && oe <= ke; ) {
      const ze = z[oe], Ae = E[oe] = de ? Tn(E[oe]) : vn(E[oe]);
      if (bs(ze, Ae))
        y(
          ze,
          Ae,
          K,
          null,
          V,
          J,
          Y,
          ie,
          de
        );
      else
        break;
      oe++;
    }
    for (; oe <= pe && oe <= ke; ) {
      const ze = z[pe], Ae = E[ke] = de ? Tn(E[ke]) : vn(E[ke]);
      if (bs(ze, Ae))
        y(
          ze,
          Ae,
          K,
          null,
          V,
          J,
          Y,
          ie,
          de
        );
      else
        break;
      pe--, ke--;
    }
    if (oe > pe) {
      if (oe <= ke) {
        const ze = ke + 1, Ae = ze < we ? E[ze].el : Q;
        for (; oe <= ke; )
          y(
            null,
            E[oe] = de ? Tn(E[oe]) : vn(E[oe]),
            K,
            Ae,
            V,
            J,
            Y,
            ie,
            de
          ), oe++;
      }
    } else if (oe > ke)
      for (; oe <= pe; )
        le(z[oe], V, J, !0), oe++;
    else {
      const ze = oe, Ae = oe, Ve = /* @__PURE__ */ new Map();
      for (oe = Ae; oe <= ke; oe++) {
        const Bt = E[oe] = de ? Tn(E[oe]) : vn(E[oe]);
        Bt.key != null && Ve.set(Bt.key, oe);
      }
      let Ee, et = 0;
      const it = ke - Ae + 1;
      let Yt = !1, un = 0;
      const En = new Array(it);
      for (oe = 0; oe < it; oe++) En[oe] = 0;
      for (oe = ze; oe <= pe; oe++) {
        const Bt = z[oe];
        if (et >= it) {
          le(Bt, V, J, !0);
          continue;
        }
        let dn;
        if (Bt.key != null)
          dn = Ve.get(Bt.key);
        else
          for (Ee = Ae; Ee <= ke; Ee++)
            if (En[Ee - Ae] === 0 && bs(Bt, E[Ee])) {
              dn = Ee;
              break;
            }
        dn === void 0 ? le(Bt, V, J, !0) : (En[dn - Ae] = oe + 1, dn >= un ? un = dn : Yt = !0, y(
          Bt,
          E[dn],
          K,
          null,
          V,
          J,
          Y,
          ie,
          de
        ), et++);
      }
      const Rc = Yt ? Ph(En) : yo;
      for (Ee = Rc.length - 1, oe = it - 1; oe >= 0; oe--) {
        const Bt = Ae + oe, dn = E[Bt], Nc = E[Bt + 1], Bc = Bt + 1 < we ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Nc.el || Is(Nc)
        ) : Q;
        En[oe] === 0 ? y(
          null,
          dn,
          K,
          Bc,
          V,
          J,
          Y,
          ie,
          de
        ) : Yt && (Ee < 0 || oe !== Rc[Ee] ? W(dn, K, Bc, 2) : Ee--);
      }
    }
  }, W = (z, E, K, Q, V = null) => {
    const { el: J, type: Y, transition: ie, children: de, shapeFlag: oe } = z;
    if (oe & 6) {
      W(z.component.subTree, E, K, Q);
      return;
    }
    if (oe & 128) {
      z.suspense.move(E, K, Q);
      return;
    }
    if (oe & 64) {
      Y.move(z, E, K, ue);
      return;
    }
    if (Y === Z) {
      o(J, E, K);
      for (let pe = 0; pe < de.length; pe++)
        W(de[pe], E, K, Q);
      o(z.anchor, E, K);
      return;
    }
    if (Y === Ri) {
      _(z, E, K);
      return;
    }
    if (Q !== 2 && oe & 1 && ie)
      if (Q === 0)
        ie.persisted && !J[dr] ? o(J, E, K) : (ie.beforeEnter(J), o(J, E, K), jt(() => ie.enter(J), V));
      else {
        const { leave: pe, delayLeave: ke, afterLeave: ze } = ie, Ae = () => {
          z.ctx.isUnmounted ? s(J) : o(J, E, K);
        }, Ve = () => {
          const Ee = J._isLeaving || !!J[dr];
          J._isLeaving && J[dr](
            !0
            /* cancelled */
          ), ie.persisted && !Ee ? Ae() : pe(J, () => {
            Ae(), ze && ze();
          });
        };
        ke ? ke(J, Ae, Ve) : Ve();
      }
    else
      o(J, E, K);
  }, le = (z, E, K, Q = !1, V = !1) => {
    const {
      type: J,
      props: Y,
      ref: ie,
      children: de,
      dynamicChildren: oe,
      shapeFlag: we,
      patchFlag: pe,
      dirs: ke,
      cacheIndex: ze,
      memo: Ae
    } = z;
    if ((pe === -2 || oe && oe.hasOnce) && (V = !1), ie != null && (wn(), Ts(ie, null, K, z, !0), kn()), ze != null && (!z.ctx || z.ctx === E) && (E.renderCache[ze] = void 0), we & 256 && E.ctx.deactivate(z))
      return;
    const Ve = we & 1 && ke, Ee = !Fo(z);
    let et;
    if (Ee && (et = Y && Y.onVnodeBeforeUnmount) && fn(et, E, z), we & 6)
      fe(z.component, K, Q);
    else {
      if (we & 128) {
        z.suspense.unmount(K, Q);
        return;
      }
      Ve && ho(z, null, E, "beforeUnmount"), we & 64 ? z.type.remove(
        z,
        E,
        K,
        ue,
        Q
      ) : oe && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !oe.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (J !== Z || pe > 0 && pe & 64) ? he(
        oe,
        E,
        K,
        !1,
        !0
      ) : (J === Z && pe & 384 || !V && we & 16) && he(de, E, K), Q && be(z);
    }
    const it = Ae != null && ze == null;
    (Ee && (et = Y && Y.onVnodeUnmounted) || Ve || it) && jt(() => {
      et && fn(et, E, z), Ve && ho(z, null, E, "unmounted"), it && (z.el = null);
    }, K);
  }, be = (z) => {
    const { type: E, el: K, anchor: Q, transition: V } = z, J = E === Z;
    if (J && !V) {
      ce(K, Q);
      return;
    }
    if (E === Ri) {
      C(z), V && !V.persisted && V.afterLeave && V.afterLeave();
      return;
    }
    const Y = J ? qr(z) : z, ie = () => {
      J ? h(K) && ce(K, Q) : s(K), V && !V.persisted && V.afterLeave && V.afterLeave();
    };
    if (Y && Y.shapeFlag & 1 && V && !V.persisted) {
      const { leave: de, delayLeave: oe } = V, we = Y.el, pe = () => de(we, ie);
      oe ? oe(we, ie, pe) : pe();
    } else
      ie();
  }, ce = (z, E) => {
    let K;
    for (; z !== E; )
      K = p(z), s(z), z = K;
    s(E);
  }, fe = (z, E, K) => {
    const { bum: Q, scope: V, job: J, subTree: Y, um: ie, m: de, a: oe } = z;
    s1(de), s1(oe), Q && Di(Q), V.stop(), J ? (J.flags |= 8, le(Y, z, E, K)) : Y && (Y.transition = z.vnode.transition, le(Y, z, E, K)), ie && jt(ie, E);
    const we = () => {
      z.isUnmounted = !0;
    };
    we.flags = 16, jt(we, E);
  }, he = (z, E, K, Q = !1, V = !1, J = 0) => {
    for (let Y = J; Y < z.length; Y++)
      le(z[Y], E, K, Q, V);
  }, xe = (z) => {
    if (z.shapeFlag & 6)
      return xe(z.component.subTree);
    if (z.shapeFlag & 128)
      return z.suspense.next();
    const E = p(z.anchor || z.el), K = E && E[G0];
    return K ? p(K) : E;
  }, X = (z, E, K) => {
    const Q = z && E._vnode ? void 0 : z && z.component ? z.component.uid : Fh();
    F0(() => {
      z == null ? E._vnode && le(E._vnode, null, null, !0) : y(
        E._vnode || null,
        z,
        E,
        null,
        null,
        null,
        K
      ), E._vnode = z;
    }, Q);
  }, ue = {
    p: y,
    um: le,
    m: W,
    r: be,
    mt: R,
    mc: B,
    pc: ne,
    pbc: N,
    n: xe,
    o: e
  };
  return {
    render: X,
    hydrate: void 0,
    createApp: yh(X)
  };
}
function hr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function po({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Th(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function b2(e, t, n = !1) {
  const o = e.children, s = t.children;
  if ($e(o) && $e(s))
    for (let i = 0; i < o.length; i++) {
      const a = o[i];
      let l = s[i];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = s[i] = Tn(s[i]), l.el = a.el), !n && l.patchFlag !== -2 && b2(a, l)), l.type === Pa && (l.patchFlag === -1 && (l = s[i] = Tn(l)), l.el = a.el), l.type === Zt && !l.el && (l.el = a.el);
    }
}
function Ph(e) {
  const t = e.slice(), n = [0];
  let o, s, i, a, l;
  const c = e.length;
  for (o = 0; o < c; o++) {
    const f = e[o];
    if (f !== 0) {
      if (s = n[n.length - 1], e[s] < f) {
        t[o] = s, n.push(o);
        continue;
      }
      for (i = 0, a = n.length - 1; i < a; )
        l = i + a >> 1, e[n[l]] < f ? i = l + 1 : a = l;
      f < e[n[i]] && (i > 0 && (t[o] = n[i - 1]), n[i] = o);
    }
  }
  for (i = n.length, a = n[i - 1]; i-- > 0; )
    n[i] = a, a = t[a];
  return n;
}
function w2(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : w2(t);
}
function s1(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Is(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Is(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Is(n.activeBranch) : null;
}
const k2 = (e) => e.__isSuspense, Ih = /* @__PURE__ */ Symbol("_deferredEnter");
function Dh(e, t) {
  t && t.pendingBranch ? $e(e) ? t.effects.push(...e) : t.effects.push(e) : V0(e);
}
const Z = /* @__PURE__ */ Symbol.for("v-fgt"), Pa = /* @__PURE__ */ Symbol.for("v-txt"), Zt = /* @__PURE__ */ Symbol.for("v-cmt"), Ri = /* @__PURE__ */ Symbol.for("v-stc"), Bn = [];
let Vt = null;
function g(e = !1) {
  Bn.push(Vt = e ? null : []);
}
function Rl() {
  Bn.pop(), Vt = Bn[Bn.length - 1] || null;
}
let Hs = 1;
function Gi(e, t = !1) {
  Hs += e, e < 0 && Vt && t && (Vt.hasOnce = !0);
}
function x2(e) {
  return e.dynamicChildren = Hs > 0 ? Vt || yo : null, Rl(), Hs > 0 && Vt && Vt.push(e), e;
}
function $(e, t, n, o, s, i) {
  return x2(
    b(
      e,
      t,
      n,
      o,
      s,
      i,
      !0
    )
  );
}
function se(e, t, n, o, s) {
  return x2(
    P(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function Qo(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function bs(e, t) {
  return e.type === t.type && e.key === t.key;
}
const $2 = ({ key: e }) => e ?? null, Ni = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? nt(e) || /* @__PURE__ */ ot(e) || Se(e) ? { i: Mt, r: e, k: t, f: !!n } : e : null);
function b(e, t = null, n = null, o = 0, s = null, i = e === Z ? 0 : 1, a = !1, l = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && $2(t),
    ref: t && Ni(t),
    scopeId: Zu,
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
    shapeFlag: i,
    patchFlag: o,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: Mt
  };
  return l ? (Xi(c, n), i & 128 && e.normalize(c)) : n && (c.shapeFlag |= nt(n) ? 8 : 16), Hs > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  Vt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Vt.push(c), c;
}
const P = Rh;
function Rh(e, t = null, n = null, o = 0, s = null, i = !1) {
  if ((!e || e === t2) && (e = Zt), Qo(e)) {
    const l = es(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Xi(l, n), Hs > 0 && !i && Vt && (l.shapeFlag & 6 ? Vt[Vt.indexOf(e)] = l : Vt.push(l)), l.patchFlag = -2, l;
  }
  if (Xh(e) && (e = e.__vccOpts), t) {
    t = Nh(t);
    let { class: l, style: c } = t;
    l && !nt(l) && (t.class = Qe(l)), qe(c) && (/* @__PURE__ */ ja(c) && !$e(c) && (c = pt({}, c)), t.style = Ie(c));
  }
  const a = nt(e) ? 1 : k2(e) ? 128 : Aa(e) ? 64 : qe(e) ? 4 : Se(e) ? 2 : 0;
  return b(
    e,
    t,
    n,
    o,
    s,
    a,
    i,
    !0
  );
}
function Nh(e) {
  return e ? /* @__PURE__ */ ja(e) ? pt({}, e) : h2(e) ? pt({}, e[C2] || e) : e : null;
}
function es(e, t, n = !1, o = !1) {
  const { props: s, ref: i, patchFlag: a, children: l, transition: c } = e, f = t ? Ho(s || {}, t) : s, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && $2(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && i ? $e(i) ? i.concat(Ni(t)) : [i, Ni(t)] : Ni(t)
    ) : i,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: l,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== Z ? a === -1 ? 16 : a | 16 : a,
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
    ssContent: e.ssContent && es(e.ssContent),
    ssFallback: e.ssFallback && es(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && o && As(
    u,
    c.clone(u)
  ), u;
}
function re(e = " ", t = 0) {
  return P(Pa, null, e, t);
}
function Bh(e, t) {
  const n = P(Ri, null, e);
  return n.staticCount = t, n;
}
function L(e = "", t = !1) {
  return t ? (g(), se(Zt, null, e)) : P(Zt, null, e);
}
function vn(e) {
  return e == null || typeof e == "boolean" ? P(Zt) : $e(e) ? P(
    Z,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Qo(e) ? Tn(e) : P(Pa, null, String(e));
}
function Tn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : es(e);
}
function Xi(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if ($e(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Xi(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !h2(t) ? t._ctx = Mt : s === 3 && Mt && (Mt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Se(t)) {
    if (o & 65) {
      Xi(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Mt }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [re(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Ho(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Qe([t.class, o.class]));
      else if (s === "style")
        t.style = Ie([t.style, o.style]);
      else if ($a(s)) {
        const i = t[s], a = o[s];
        a && i !== a && !($e(i) && i.includes(a)) ? t[s] = i ? [].concat(i, a) : a : a == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ma(s) && (t[s] = a);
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
const Vh = /* @__PURE__ */ a2();
let M2 = 0;
function Fh() {
  return M2;
}
function qh(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || Vh, i = {
    uid: M2++,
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
    scope: new zu(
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
    propsOptions: v2(o, s),
    emitsOptions: l2(o, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: De,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: De,
    data: De,
    props: De,
    attrs: De,
    slots: De,
    refs: De,
    setupState: De,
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
  return i.ctx = { _: i }, i.root = t ? t.root : i, i.emit = wh.bind(null, i), e.ce && e.ce(i), i;
}
let Ct = null;
const Nl = () => Ct || Mt;
let Zi, Us;
{
  const e = Sa(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (i) => {
      s.length > 1 ? s.forEach((a) => a(i)) : s[0](i);
    };
  };
  Zi = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ct = n
  ), Us = t(
    "__VUE_SSR_SETTERS__",
    (n) => Ks = n
  );
}
const ri = (e) => {
  const t = Ct;
  return Zi(e), e.scope.on(), () => {
    e.scope.off(), Zi(t);
  };
}, i1 = () => {
  Ct && Ct.scope.off(), Zi(null);
};
function _2(e) {
  return e.vnode.shapeFlag & 4;
}
let Ks = !1;
function Hh(e, t = !1, n = !1) {
  t && Us(t);
  const { props: o, children: s } = e.vnode, i = _2(e);
  zh(e, o, i, t), Oh(e, s, n || t);
  const a = i ? Uh(e, t) : void 0;
  return t && Us(!1), a;
}
function Uh(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, uh);
  const { setup: o } = n;
  if (o) {
    wn();
    const s = e.setupContext = o.length > 1 ? Wh(e) : null, i = ri(e), a = ai(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), l = bu(a);
    if (kn(), i(), (l || e.sp) && !Fo(e) && Qu(e), l) {
      if (a.then(i1, i1), t)
        return a.then((c) => {
          Us(!0);
          try {
            a1(e, c, t);
          } finally {
            Us(!1);
          }
        }).catch((c) => {
          La(c, e, 0, void 0, !0), e.ssrRender = (f, u) => u("<!---->");
        });
      e.asyncDep = a;
    } else
      a1(e, a);
  } else
    z2(e);
}
function a1(e, t, n) {
  Se(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : qe(t) && (e.setupState = Ll(t)), z2(e);
}
function z2(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || gn);
  {
    const s = ri(e);
    wn();
    try {
      fh(e);
    } finally {
      kn(), s();
    }
  }
}
const C2 = /* @__PURE__ */ Symbol(), Kh = {
  get(e, t) {
    return xt(e, "get", ""), t === C2 ? e : e[t];
  }
};
function Wh(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Kh),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Ia(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ll(z0(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Ps)
        return Ps[n](e);
    },
    has(t, n) {
      return n in t || n in Ps;
    }
  })) : e.proxy;
}
function Gh(e, t = !0) {
  return Se(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Xh(e) {
  return Se(e) && "__vccOpts" in e;
}
const U = (e, t) => /* @__PURE__ */ I0(e, t, Ks);
function Xt(e, t, n) {
  try {
    Gi(-1);
    const o = arguments.length;
    return o === 2 ? qe(t) && !$e(t) ? Qo(t) ? P(e, null, [t]) : P(e, t) : P(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && Qo(n) && (n = [n]), P(e, t, n));
  } finally {
    Gi(1);
  }
}
const Zh = "3.5.47";
let Gr;
const r1 = typeof window < "u" && window.trustedTypes;
if (r1)
  try {
    Gr = /* @__PURE__ */ r1.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const S2 = Gr ? (e) => Gr.createHTML(e) : (e) => e, Yh = "http://www.w3.org/2000/svg", Jh = "http://www.w3.org/1998/Math/MathML", Ln = typeof document < "u" ? document : null, l1 = Ln && /* @__PURE__ */ Ln.createElement("template"), Qh = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? Ln.createElementNS(Yh, e) : t === "mathml" ? Ln.createElementNS(Jh, e) : n ? Ln.createElement(e, { is: n }) : Ln.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => Ln.createTextNode(e),
  createComment: (e) => Ln.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Ln.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, o, s, i) {
    const a = n ? n.previousSibling : t.lastChild;
    if (s && (s === i || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === i || !(s = s.nextSibling)); )
        ;
    else {
      l1.innerHTML = S2(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const l = l1.content;
      if (o === "svg" || o === "mathml") {
        const c = l.firstChild;
        for (; c.firstChild; )
          l.appendChild(c.firstChild);
        l.removeChild(c);
      }
      t.insertBefore(l, n);
    }
    return [
      // first
      a ? a.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, e4 = /* @__PURE__ */ Symbol("_vtc");
function t4(e, t, n) {
  const o = e[e4];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Yi = /* @__PURE__ */ Symbol("_vod"), E2 = /* @__PURE__ */ Symbol("_vsh"), Bl = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[Yi] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : ws(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), ws(e, !0), o.enter(e)) : o.leave(e, () => {
      ws(e, !1);
    }) : ws(e, t));
  },
  beforeUnmount(e, { value: t }) {
    ws(e, t);
  }
};
function ws(e, t) {
  e.style.display = t ? e[Yi] : "none", e[E2] = !t;
}
const n4 = /* @__PURE__ */ Symbol(""), o4 = /(?:^|;)\s*display\s*:/;
function s4(e, t, n) {
  const o = e.style, s = nt(n);
  let i = !1;
  if (n && !s) {
    if (t)
      if (nt(t))
        for (const a of t.split(";")) {
          const l = a.slice(0, a.indexOf(":")).trim();
          n[l] == null && zs(o, l, "");
        }
      else
        for (const a in t)
          n[a] == null && zs(o, a, "");
    for (const a in n) {
      a === "display" && (i = !0);
      const l = n[a];
      l != null ? a4(
        e,
        a,
        !nt(t) && t ? t[a] : void 0,
        l
      ) || zs(o, a, l) : zs(o, a, "");
    }
  } else if (s) {
    if (t !== n) {
      const a = o[n4];
      a && (n += ";" + a), o.cssText = n, i = o4.test(n);
    }
  } else t && e.removeAttribute("style");
  Yi in e && ((!s || t !== n) && (e[Yi] = i ? o.display : ""), e[E2] && (o.display = "none"));
}
const zi = /\s*!important$/;
function zs(e, t, n) {
  if ($e(n))
    n.forEach((o) => zs(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    zi.test(n) ? e.setProperty(t, n.replace(zi, ""), "important") : e.setProperty(t, n);
  else {
    const o = i4(e, t);
    zi.test(n) ? e.setProperty(
      Un(o),
      n.replace(zi, ""),
      "important"
    ) : e[o] = n;
  }
}
const c1 = ["Webkit", "Moz", "ms"], pr = {};
function i4(e, t) {
  const n = pr[t];
  if (n)
    return n;
  let o = St(t);
  if (o !== "filter" && o in e)
    return pr[t] = o;
  o = Ca(o);
  for (let s = 0; s < c1.length; s++) {
    const i = c1[s] + o;
    if (i in e)
      return pr[t] = i;
  }
  return t;
}
function a4(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && nt(o) && n === o;
}
const u1 = "http://www.w3.org/1999/xlink";
function d1(e, t, n, o, s, i = o0(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(u1, t.slice(6, t.length)) : e.setAttributeNS(u1, t, n) : n == null || i && !$u(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    i ? "" : Ht(n) ? String(n) : n
  );
}
function f1(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? S2(n) : n);
    return;
  }
  const i = e.tagName;
  if (t === "value" && i !== "PROGRESS" && // custom elements may use _value internally
  !i.includes("-")) {
    const l = i === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (l !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let a = !1;
  if (n === "" || n == null) {
    const l = typeof e[t];
    l === "boolean" ? n = $u(n) : n == null && l === "string" ? (n = "", a = !0) : l === "number" && (n = 0, a = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  a && e.removeAttribute(s || t);
}
function mo(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function r4(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const h1 = /* @__PURE__ */ Symbol("_vei");
function l4(e, t, n, o, s = null) {
  const i = e[h1] || (e[h1] = {}), a = i[t];
  if (o && a)
    a.value = o;
  else {
    const [l, c] = d4(t);
    if (o) {
      const f = i[t] = p4(
        o,
        s
      );
      mo(e, l, f, c);
    } else a && (r4(e, l, a, c), i[t] = void 0);
  }
}
const c4 = /(Once|Passive|Capture)$/, u4 = /^on:?(?:Once|Passive|Capture)$/;
function d4(e) {
  let t, n;
  for (; (n = e.match(c4)) && !u4.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Un(e.slice(2)), t];
}
let vr = 0;
const f4 = /* @__PURE__ */ Promise.resolve(), h4 = () => vr || (f4.then(() => vr = 0), vr = Date.now());
function p4(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const s = n.value;
    if ($e(s)) {
      const i = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        i.call(o), o._stopped = !0;
      };
      const a = s.slice(), l = [o];
      for (let c = 0; c < a.length && !o._stopped; c++) {
        const f = a[c];
        f && rn(
          f,
          t,
          5,
          l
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
  return n.value = e, n.attached = h4(), n;
}
const p1 = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, v4 = (e, t, n, o, s, i) => {
  const a = s === "svg";
  t === "class" ? t4(e, o, a) : t === "style" ? s4(e, n, o) : $a(t) ? Ma(t) || l4(e, t, n, o, i) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : m4(e, t, o, a)) ? (f1(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && d1(e, t, o, a, i, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (g4(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !nt(o))) ? f1(e, St(t), o, i, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), d1(e, t, o, a));
};
function m4(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && p1(t) && Se(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return p1(t) && nt(n) ? !1 : t in e;
}
function g4(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = St(t);
  return Array.isArray(n) ? n.some((s) => St(s) === o) : Object.keys(n).some((s) => St(s) === o);
}
const Ji = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return $e(t) ? (n) => Di(t, n) : t;
};
function y4(e) {
  e.target.composing = !0;
}
function v1(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const bo = /* @__PURE__ */ Symbol("_assign"), Ci = /* @__PURE__ */ Symbol("_initialValue");
function mr(e, t, n) {
  return t && (e = e.trim()), n && (e = ii(e)), e;
}
const xn = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Ci] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ci] = e.defaultValue.replace(/\r\n?/g, `
`))), e[bo] = Ji(s);
    const i = o || s.props && s.props.type === "number";
    mo(e, t ? "change" : "input", (a) => {
      a.target.composing || e[bo](mr(e.value, n, i));
    }), (n || i) && mo(e, "change", () => {
      e.value = mr(e.value, n, i);
    }), t || (mo(e, "compositionstart", y4), mo(e, "compositionend", v1), mo(e, "change", v1));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", i = e[Ci];
    delete e[Ci], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[bo](mr(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: i } }, a) {
    if (e[bo] = Ji(a), e.composing) return;
    const l = (i || e.type === "number") && !/^0\d/.test(e.value) ? ii(e.value) : e.value, c = t ?? "";
    if (l === c)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, O2 = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, o) {
    e._modelValue = t, mo(e, "change", () => {
      const s = Array.prototype.filter.call(e.options, (c) => c.selected).map(
        (c) => n ? ii(Qi(c)) : Qi(c)
      ), i = e.multiple, a = i ? _o(e._modelValue) ? new Set(s) : s : s[0], l = e._pendingValue = [
        i,
        i ? $e(a) ? s.slice() : s : a
      ];
      try {
        e[bo](a);
      } finally {
        yt(() => {
          e._pendingValue === l && (e._pendingValue = void 0);
        });
      }
    }), e[bo] = Ji(o);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    m1(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[bo] = Ji(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const o = e._pendingValue;
    e._pendingValue = void 0, (!o || o[0] !== e.multiple || !b4(t, o[1], o[0])) && m1(e, t, n);
  }
};
function b4(e, t, n) {
  if (!n || $e(e)) return io(e, t);
  if (_o(e)) {
    if (e.size !== t.length) return !1;
    for (const o of t)
      if (!e.has(o)) return !1;
    return !0;
  }
  return !1;
}
function m1(e, t, n = !1) {
  const o = e.multiple, s = $e(t);
  if (!(o && !s && !_o(t))) {
    for (let i = 0, a = e.options.length; i < a; i++) {
      const l = e.options[i], c = Qi(l);
      if (o)
        if (s) {
          const f = typeof c;
          f === "string" || f === "number" ? l.selected = t.some((u) => String(u) === String(c)) : l.selected = a0(t, c) > -1;
        } else
          l.selected = t.has(c) || n && typeof c == "string" && t.has(ii(c));
      else if (io(Qi(l), t)) {
        e.selectedIndex !== i && (e.selectedIndex = i);
        return;
      }
    }
    !o && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function Qi(e) {
  return "_value" in e ? e._value : e.value;
}
const w4 = ["ctrl", "shift", "alt", "meta"], k4 = {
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
  exact: (e, t) => w4.some((n) => e[`${n}Key`] && !t.includes(n))
}, Be = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), o = t.join(".");
  return n[o] || (n[o] = ((s, ...i) => {
    for (let a = 0; a < t.length; a++) {
      const l = k4[t[a]];
      if (l && l(s, t)) return;
    }
    return e(s, ...i);
  }));
}, x4 = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Pt = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), o = t.join("."), s = n[o];
  if (s) return s;
  const i = t.some((a) => a === "left" || a === "right");
  return n[o] = ((a) => {
    if (!("key" in a))
      return i ? e(a) : void 0;
    const l = Un(a.key);
    if (t.some(
      (c) => c === l || x4[c] === l
    ))
      return e(a);
  });
}, $4 = /* @__PURE__ */ pt({ patchProp: v4 }, Qh);
let g1;
function j2() {
  return g1 || (g1 = Lh($4));
}
const ea = ((...e) => {
  j2().render(...e);
}), M4 = ((...e) => {
  const t = j2().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = z4(o);
    if (!s) return;
    const i = t._component;
    !Se(i) && !i.render && !i.template && (i.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const a = n(s, !1, _4(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), a;
  }, t;
});
function _4(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function z4(e) {
  return nt(e) ? document.querySelector(e) : e;
}
function C4(e, t, n) {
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
    const i = JSON.parse(atob(s.value));
    return window._nc_initial_state.set(o, i), i;
  } catch (i) {
    if (console.error("[@nextcloud/initial-state] Could not parse initial state", { key: t, app: e, error: i }), n !== void 0)
      return n;
    throw new Error(`Could not parse initial state ${t} of ${e}`, { cause: i });
  }
}
const L2 = "onespace";
function Vl(e, ...t) {
  return C4(L2, e, ...t);
}
const S4 = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
function y1(e, t) {
  return t ? e.replace(S4, (n, o) => Object.hasOwn(t, o) ? String(t[o] ?? "") : n) : e;
}
function b1(e, t) {
  if (!e || typeof e != "string") return t;
  try {
    return Intl.getCanonicalLocales(e.replaceAll("_", "-"))[0] || t;
  } catch {
    return t;
  }
}
function E4(e = {}, t) {
  const n = b1(e?.language, "nl"), o = b1(t, n === "nl" ? "nl-NL" : n), s = e?.messages || {}, i = (u) => Object.hasOwn(s, u) ? s[u] : void 0, a = new Intl.PluralRules(n), l = new Intl.NumberFormat(o);
  return { language: n, locale: o, t: (u, h) => {
    const p = i(u);
    return y1(typeof p == "string" && p ? p : u, h);
  }, n: (u, h, p, v) => {
    const m = a.select(p), y = i(u), w = i(h), k = w && typeof w == "object" ? w : {}, x = k[m] || (m === "one" ? y : k.other || w), _ = Number(p) === 1 ? u : h;
    return y1(typeof x == "string" && x ? x : _, { ...v, count: l.format(p) });
  } };
}
const O4 = typeof document > "u" ? {} : Vl("i18n", {}), j4 = typeof document > "u" ? void 0 : document.documentElement.dataset.locale, { t: d, n: A2, locale: ts } = E4(O4, j4), T2 = [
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
], ro = (e) => ["system", "symbol", "zone"].includes(e), us = (e) => ["system", "heading"].includes(e), Kt = new Map(T2.map((e) => [e.type, e])), P2 = [
  ["#eef5ff", "#7aa8e8", "#173b6d"],
  ["#e2f8f2", "#51b39e", "#104d45"],
  ["#fff4d8", "#dfaa45", "#754110"],
  ["#ffedf1", "#da8196", "#8c3049"],
  ["#f3efff", "#a48ae0", "#4d307c"],
  ["#eff3f7", "#657789", "#2a394a"],
  ["#1c3859", "#1c3859", "#ffffff"],
  ["#ffffff", "#647182", "#1f2c42"]
];
function Ro(e) {
  const [t, n, o] = P2[e];
  return { fill: t, stroke: n, color: o };
}
const I2 = [
  { name: d("Cloudarchitectuur"), id: "architecture" },
  { name: d("Stroomschema"), id: "flowchart" },
  { name: d("Netwerk"), id: "network" },
  { name: d("Softwarelevering"), id: "delivery" },
  { name: d("Zwembanen"), id: "swimlane" },
  { name: d("Organigram"), id: "organization" }
], ta = { bendX: null, bendY: null };
function Fl(e, t, n) {
  return {
    bendX: Math.max(0, Math.min(e.width, Math.round(t))),
    bendY: Math.max(0, Math.min(e.height, Math.round(n)))
  };
}
function Da(e, t, n, o) {
  return e.bendX == null ? e : { ...e, ...Fl(t, e.bendX + n, e.bendY + o) };
}
function ql(e, t) {
  if (e == null || e === "" || t == null || t === "") return ta;
  const n = Math.round(Number(e)), o = Math.round(Number(t));
  return !Number.isSafeInteger(n) || !Number.isSafeInteger(o) ? ta : { bendX: n, bendY: o };
}
var L4 = {
  icon: [512, 512, [], "f3aa", "M339 314.9L175.4 32 336.6 32 500.2 314.9 339 314.9zM201.5 338.5l-80.6 141.5 310.5 0 80.6-141.5-310.5 0zM154.1 67.4L0 338.5 80.6 480 237 208.8 154.1 67.4z"]
}, A4 = {
  icon: [640, 512, [], "e07d", "M407.9 319.9L177.1 317c-.7 0-1.4-.2-2-.5s-1.2-.8-1.6-1.4c-.4-.6-.7-1.3-.7-2s0-1.4 .2-2.1c.4-1.1 1.1-2.1 2.1-2.8s2.1-1.2 3.3-1.2l232.9-2.9c27.6-1.3 57.5-23.6 68-50.8l13.3-34.5c.4-.9 .5-1.9 .5-2.9 0-.5-.1-1.1-.2-1.6-7.4-32.2-25-61.1-50.3-82.3s-56.7-33.7-89.7-35.5-65.6 7.3-93 25.7-48 45.3-58.8 76.5c-11.3-8.5-24.9-13.3-39-13.7s-28 3.5-39.8 11.4-20.8 19.1-25.9 32.3-5.9 27.6-2.4 41.3c-52.3 1.5-94.2 44.1-94.2 96.5 0 4.7 .3 9.3 1 14 .2 1.1 .7 2.1 1.5 2.8s1.9 1.1 2.9 1.1l426.1 .1c0 0 .1 0 .1 0 1.2 0 2.3-.4 3.3-1.1s1.6-1.7 2-2.9l3.3-11.3c3.9-13.4 2.4-25.8-4.1-34.9-6-8.4-16.1-13.3-28.2-13.9zm105.9-98.8c-2.1 0-4.3 .1-6.4 .2-.8 .1-1.5 .3-2.1 .8s-1 1.1-1.3 1.8l-9.1 31.2c-3.9 13.4-2.4 25.8 4.1 34.9 6 8.4 16.1 13.3 28.2 13.9l49.2 2.9c.7 0 1.4 .2 2 .5s1.1 .8 1.5 1.4c.4 .6 .7 1.3 .8 2s0 1.5-.2 2.1c-.4 1.1-1.1 2.1-2.1 2.8s-2.1 1.2-3.3 1.2l-51.1 2.9c-27.8 1.3-57.7 23.6-68.1 50.8l-3.7 9.6c-.2 .4-.2 .8-.2 1.3s.2 .8 .4 1.2 .6 .7 .9 .9 .8 .3 1.2 .3c0 0 .1 0 .1 0l175.9 0c1 0 2-.3 2.8-.9s1.4-1.5 1.7-2.4c3.1-11.1 4.7-22.5 4.7-34 0-69.3-56.5-125.5-126.1-125.5z"]
}, T4 = {
  icon: [576, 512, [], "f7df", "M469.2 75c0-20.1-8-39.3-22.2-53.5s-33.4-22.2-53.5-22.2-39.3 8-53.5 22.2-22.2 33.4-22.2 53.5c0 20.1 8 39.3 22.1 53.5s33.4 22.1 53.5 22.1 39.3-8 53.5-22.1 22.1-33.4 22.1-53.5l.1 0zm-315 165.7a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM57 346c18.6 46.9 51 87 93 115.1s91.5 42.6 142 41.7c-14.7-18.6-22.9-41.5-23.2-65.2-6.8-.9-13.3-2.1-19.5-3.4-26.8-5.7-51.9-17.3-73.6-34s-39.3-38.1-51.7-62.5c-20.9 9.9-44.5 12.8-67.1 8.2l.1 .1zm395.1 89.8a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM444 351.6c18.5 14.8 31.6 35.2 37.2 58.2 33.3-41.3 52.6-92.2 54.8-145.2s-12.5-105.4-42.2-149.4c-8.6 21.5-24 39.6-43.8 51.6 15.4 28.6 22.9 60.8 21.9 93.2s-10.7 64-28 91.6l.1 0zM101.1 135.4c12.4 2.7 24.3 7.5 35.1 14.3 16.6-24.2 38.9-44.1 64.8-58S255.8 70.4 285.2 70c.2-5.9 .9-11.9 2-17.7 3.6-16.7 11.1-32.3 21.8-45.5-47.7-3.8-95.4 6-137.6 28.5S94.3 91.7 70.8 133.4c2.7-.2 5.3-.3 8-.3 7.5 0 15 .8 22.4 2.3l-.1 0z"]
}, P4 = {
  icon: [512, 512, [], "e7cf", "M196.4 185.8l0-48.6c0-4.1 1.5-7.2 5.1-9.2l97.8-56.3c13.3-7.7 29.2-11.3 45.6-11.3 61.4 0 100.4 47.6 100.4 98.3 0 3.6 0 7.7-.5 11.8L343.3 111.1c-6.1-3.6-12.3-3.6-18.4 0L196.4 185.8zM424.7 375.2l0-116.2c0-7.2-3.1-12.3-9.2-15.9L287 168.4 329 144.3c3.6-2 6.7-2 10.2 0L437 200.7c28.2 16.4 47.1 51.2 47.1 85 0 38.9-23 74.8-59.4 89.6l0 0zM166.2 272.8l-42-24.6c-3.6-2-5.1-5.1-5.1-9.2l0-112.6c0-54.8 42-96.3 98.8-96.3 21.5 0 41.5 7.2 58.4 20L175.4 108.5c-6.1 3.6-9.2 8.7-9.2 15.9l0 148.5 0 0zm90.4 52.2l-60.2-33.8 0-71.7 60.2-33.8 60.2 33.8 0 71.7-60.2 33.8zm38.7 155.7c-21.5 0-41.5-7.2-58.4-20l100.9-58.4c6.1-3.6 9.2-8.7 9.2-15.9l0-148.5 42.5 24.6c3.6 2 5.1 5.1 5.1 9.2l0 112.6c0 54.8-42.5 96.3-99.3 96.3l0 0zM173.8 366.5L76.1 310.2c-28.2-16.4-47.1-51.2-47.1-85 0-39.4 23.6-74.8 59.9-89.6l0 116.7c0 7.2 3.1 12.3 9.2 15.9l128 74.2-42 24.1c-3.6 2-6.7 2-10.2 0zm-5.6 84c-57.9 0-100.4-43.5-100.4-97.3 0-4.1 .5-8.2 1-12.3l100.9 58.4c6.1 3.6 12.3 3.6 18.4 0l128.5-74.2 0 48.6c0 4.1-1.5 7.2-5.1 9.2l-97.8 56.3c-13.3 7.7-29.2 11.3-45.6 11.3l0 0zm127 60.9c62 0 113.7-44 125.4-102.4 57.3-14.9 94.2-68.6 94.2-123.4 0-35.8-15.4-70.7-43-95.7 2.6-10.8 4.1-21.5 4.1-32.3 0-73.2-59.4-128-128-128-13.8 0-27.1 2-40.4 6.7-23-22.5-54.8-36.9-89.6-36.9-62 0-113.7 44-125.4 102.4-57.3 14.8-94.2 68.6-94.2 123.4 0 35.8 15.4 70.7 43 95.7-2.6 10.8-4.1 21.5-4.1 32.3 0 73.2 59.4 128 128 128 13.8 0 27.1-2 40.4-6.7 23 22.5 54.8 36.9 89.6 36.9z"]
}, I4 = {
  icon: [512, 512, [], "f7b1", "M498.5 241.7c-72.9-72.7-169.4-169.9-241.5-241.7-165.5 164.9-242.5 241.7-242.5 241.7-7.9 7.9-7.9 20.7 0 28.7 132.8 132.3 61.8 61.5 242.5 241.6 379.4-378 15.7-16.7 241.5-241.7 8-7.9 8-20.7 0-28.6zM257 331.7l-76-75.7 76-75.7 76 75.7-76 75.7z"]
}, D4 = {
  icon: [448, 512, [], "f17a", "M0 93.7l183.6-25.3 0 177.4-183.6 0 0-152.1zM0 418.3l183.6 25.3 0-175.2-183.6 0 0 149.9zm203.8 28l244.2 33.7 0-211.6-244.2 0 0 177.9zm0-380.6l0 180.1 244.2 0 0-213.8-244.2 33.7z"]
}, R4 = {
  icon: [512, 512, [], "f1a0", "M500 261.8C500 403.3 403.1 504 260 504 122.8 504 12 393.2 12 256S122.8 8 260 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9c-88.3-85.2-252.5-21.2-252.5 118.2 0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9l-140.8 0 0-85.3 236.1 0c2.3 12.7 3.9 24.9 3.9 41.4z"]
}, N4 = {
  icon: [512, 512, [], "f78d", "M2.8 412.2c-4.5 7.6-2.1 17.5 5.5 22.2l105.9 65.2c7.7 4.7 17.7 2.4 22.4-5.3 0-.1 .1-.2 .1-.2 67.1-112.2 80.5-95.9 280.9-.7 8.1 3.9 17.8 .4 21.7-7.7 .1-.1 .1-.3 .2-.4l50.4-114.1c3.6-8.1-.1-17.6-8.1-21.3-22.2-10.4-66.2-31.2-105.9-50.3-247.9-120.6-330.8 45.7-373.1 112.6zM510.2 100.1c4.5-7.6 2.1-17.5-5.5-22.2L398.9 12.8c-7.5-5-17.6-3.1-22.6 4.4-.2 .3-.4 .6-.6 1-67.3 112.6-81.1 95.6-280.6 .9-8.1-3.9-17.8-.4-21.7 7.7-.1 .1-.1 .3-.2 .4L22.7 141.3c-3.6 8.1 .1 17.6 8.1 21.3 22.2 10.4 66.3 31.2 106 50.4 248 120 330.8-45.4 373.4-112.9z"]
}, B4 = {
  icon: [512, 512, [], "e857", "M256 316.1c3.5-.1 7.2 2 8.9 5.1L293 371.7c-3.6 1.2-7.3 2.3-11.2 3.1-21.4 4.9-42.7 3.4-62-3.2l27.9-50.4c1.7-3.1 4.9-5 8.2-5.1zm50.5-23.4l57.2 9.7c-8.4 23.5-24.4 43.9-45.8 57.5l-22.2-53.6c-2-4.7 .1-10.4 4.8-12.6 1.9-.9 4.1-1.3 6-.9zm-89.1 7.7c.5 2.1 .3 4.2-.5 6l-21.8 53.3c-20.5-13.2-36.9-32.9-45.7-57.1l56.7-9.6c5.1-.9 10.1 2.4 11.3 7.5zm58.8-41l-3.9 17.1-15.8 7.6-15.9-7.7-4-17.1 11-13.7 17.7 0 11 13.7zm-73.7-16.7c3.9 3.4 4.4 9.5 1.2 13.6-1.3 1.7-3.1 2.8-5 3.3l-55.3 16.2c-2.8-25.7 3.3-50.7 16.1-71.6l43.1 38.6zm150.7-38.5c6.4 10.4 11.2 22 14.1 34.6 2.9 12.4 3.6 24.8 2.4 36.8l-55.6-16c-5-1.4-8.1-6.7-6.9-11.7 .5-2.1 1.6-3.8 3.1-5.1l42.9-38.5zm-113.8 4.4c-.2 5.2-4.7 9.4-9.9 9.4-2.1 0-4.1-.7-5.7-1.8l-47.3-33.4c14.5-14.3 33.1-24.8 54.5-29.7 3.9-.9 7.8-1.6 11.7-2l-3.3 57.6zm30.8-57.6c25 3.1 48.1 14.4 65.8 31.7l-47.1 33.2c-4.2 3-10 2.3-13.3-1.8-1.3-1.7-2-3.6-2.1-5.6l-3.3-57.5zM254.5-1.3c5.9-.3 11.7 .9 17 3.4L455 89.7c4.7 2.3 8.9 5.6 12.2 9.7s5.6 8.8 6.8 13.9l45.3 196.9c1.2 5.1 1.2 10.4 0 15.5s-3.5 9.9-6.8 13.9L385.6 497.6c-3.3 4.1-7.5 7.4-12.2 9.6s-10 3.4-15.2 3.4l-203.6 0c-5.3 0-10.5-1.2-15.2-3.4s-8.9-5.5-12.2-9.6L.2 339.7c-.7-.9-1.4-1.8-2-2.8-2.6-3.9-4.3-8.3-5.1-12.9s-.7-9.3 .3-13.8L38.7 113.4c1.2-5.1 3.5-9.9 6.8-13.9s7.5-7.4 12.2-9.7L241.1 2.1c4.2-2 8.8-3.2 13.4-3.4zm1.8 67c-6.1 0-11 5.5-11 12.2 0 .1 0 .2 0 .3 0 .9-.1 2 0 2.8 .1 3.9 1 6.9 1.5 10.4 .9 7.7 1.7 14 1.2 19.9-.5 2.2-2.1 4.3-3.6 5.7l-.2 4.6c-6.6 .5-13.2 1.6-19.8 3.1-28.5 6.5-53.1 21.1-71.8 41-1.2-.8-3.3-2.3-4-2.8-2 .3-4 .9-6.5-.6-4.9-3.3-9.4-7.9-14.8-13.4-2.5-2.6-4.3-5.1-7.2-7.7-.7-.6-1.7-1.4-2.4-2-2.3-1.8-5-2.8-7.7-2.9-3.4-.1-6.6 1.2-8.8 3.9-3.8 4.7-2.5 12 2.7 16.2 .1 0 .1 .1 .2 .1 .7 .6 1.6 1.3 2.3 1.8 3.1 2.3 6 3.5 9.1 5.3 6.6 4.1 12 7.4 16.3 11.5 1.7 1.8 2 4.9 2.2 6.3l3.5 3.2c-18.8 28.4-27.6 63.4-22.4 99.1l-4.6 1.3c-1.2 1.6-2.9 4-4.7 4.7-5.6 1.8-12 2.4-19.7 3.3-3.6 .3-6.7 .1-10.5 .8-.8 .2-2 .4-2.9 .7l-.1 0-.2 .1c-6.5 1.6-10.7 7.5-9.3 13.4 1.3 5.9 7.7 9.4 14.2 8l.2 0c.1 0 .1-.1 .2-.1 .9-.2 2.1-.4 2.8-.6 3.8-1 6.5-2.5 9.8-3.8 7.3-2.6 13.3-4.8 19.2-5.6 2.4-.2 5 1.5 6.3 2.2l4.8-.8c11 34.1 34.1 61.7 63.3 79.1l-2 4.8c.7 1.9 1.5 4.4 1 6.2-2.1 5.5-5.8 11.4-9.9 17.9-2 3-4.1 5.3-5.9 8.8-.4 .8-1 2.1-1.4 3-2.8 6-.8 13 4.7 15.6 5.5 2.6 12.2-.1 15.2-6.2l0 0c.4-.9 1-2 1.4-2.8 1.6-3.6 2.1-6.6 3.2-10.1 2.9-7.3 4.5-14.9 8.5-19.7 1.1-1.3 2.9-1.8 4.8-2.3l2.5-4.5c25.5 9.8 54 12.4 82.5 5.9 6.5-1.5 12.8-3.4 18.8-5.7 .7 1.2 2 3.6 2.3 4.2 1.9 .6 3.9 .9 5.6 3.4 3 5.1 5 11.2 7.5 18.5 1.1 3.4 1.6 6.5 3.2 10.1 .4 .8 1 2 1.4 2.8 2.9 6.1 9.7 8.8 15.2 6.2 5.4-2.6 7.5-9.6 4.7-15.6-.4-.9-1-2.1-1.4-3-1.8-3.4-3.9-5.7-5.9-8.7-4.2-6.5-7.6-11.9-9.8-17.4-.9-2.8 .2-4.6 .8-6.5-.4-.5-1.3-3.2-1.8-4.4 30.4-17.9 52.8-46.6 63.3-79.6 1.4 .2 3.9 .7 4.7 .8 1.7-1.1 3.2-2.5 6.2-2.3 5.9 .8 11.9 3 19.2 5.6 3.4 1.3 6.1 2.8 9.8 3.8 .8 .2 1.9 .4 2.8 .6 .1 0 .1 0 .2 .1l.2 0c6.5 1.4 12.8-2.2 14.2-8s-2.8-11.8-9.3-13.4c-.9-.2-2.3-.6-3.2-.7-3.8-.7-6.9-.5-10.5-.8-7.7-.8-14-1.4-19.7-3.2-2.3-.9-4-3.7-4.8-4.8l-4.4-1.3c2.3-16.6 1.7-33.9-2.3-51.3-4-17.5-11.1-33.5-20.6-47.6 1.1-1 3.3-2.9 3.9-3.5 .2-2 0-4 2.1-6.2 4.3-4.1 9.8-7.4 16.3-11.5 3.1-1.8 6-3 9.1-5.3 .7-.5 1.7-1.3 2.4-1.9 5.3-4.2 6.5-11.4 2.7-16.2s-11.1-5.2-16.4-1c-.7 .6-1.8 1.4-2.4 2-2.9 2.5-4.8 5-7.2 7.7-5.4 5.5-9.9 10.1-14.8 13.4-2.1 1.2-5.3 .8-6.7 .7l-4.2 3c-23.8-25-56.2-41-91.2-44.1-.1-1.5-.2-4.1-.2-4.9-1.4-1.4-3.2-2.5-3.6-5.5-.5-5.9 .3-12.3 1.3-19.9 .5-3.6 1.4-6.6 1.5-10.4 0-.9 0-2.2 0-3.1 0-6.7-4.9-12.2-11-12.2z"]
}, V4 = {
  icon: [640, 512, [], "e8b5", "M327.8 404.7c10 0 16.4 4.2 19.3 6.6 1.3 1.1 1.6 2.4 .2 4l-.8 1.3c-1.1 1.6-2.4 1.6-4 .5-2.6-1.9-7.7-5.3-14.5-5.3-12.7 0-22.7 9.5-22.7 23.5 0 13.7 10 23.2 22.7 23.3 8.2 0 13.7-3.7 16.4-6.1 1.6-1.1 2.7-.8 3.7 .8l.8 1.1c.8 1.6 .5 2.6-.8 4-2.9 2.4-10.1 7.4-20.6 7.4-17.2 0-30.4-12.4-30.4-30.4 .3-18 13.5-30.7 30.7-30.7zm-164.2 0c15.6 0 24.3 11.1 24.3 27.8 0 1.6-1.3 2.9-2.9 2.9l-42 0c.3 14.8 10.6 23.2 22.5 23.3 7.4 0 12.7-3.2 15.3-5.3 1.6-1.1 2.9-.8 3.7 .8l.8 1.3c.8 1.3 .5 2.6-.8 3.7-3.2 2.4-10 6.3-19.3 6.3-17.2 0-30.4-12.4-30.4-30.4 .3-19 13-30.4 28.8-30.4zm253.6 0c16.9 0 30.7 13 30.7 30.1 0 17.4-13.7 30.6-30.7 30.7s-30.7-13.2-30.7-30.7c0-17.2 13.8-30.1 30.7-30.1zm48.3 1.3c1.8 0 2.9 1.1 2.9 2.9l0 32c0 9 6.1 17.2 17.2 17.2 11.4 0 17.2-8.2 17.2-17.2l0-32c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.9 1.1 2.6 2.9l0 34.1c0 15.1-11.1 22.5-24.8 22.5s-24.8-7.4-24.8-22.5l0-34.1c0-1.9 .8-2.9 2.7-2.9l2.1 0zm105.8-23.2c1.8 0 4.7 1.1 4.7 2.9l0 75.3c0 1.8-.8 2.9-2.6 2.9l-1.9 0c-1.8 0-2.9-.8-2.9-2.6l0-4.5c0-2.1 .5-3.7 .5-3.7l-.3 0s-5 12.2-20.1 12.2c-15.6 0-25.4-12.4-25.4-30.4-.5-18 10.3-30.1 25.6-30.1 14 0 19 11.6 19 11.6l.3 0s-.3-1.9-.3-4.5l0-26.2c0-1.8-.8-2.9 1.1-2.9l2.1 0zM365.9 383c1.8 0 4.7 1.1 4.7 2.9l0 63.2c0 7.4 3.4 8.2 6.1 8.4 1.3 0 2.4 .8 2.4 2.7l0 1.8c0 1.8-.8 2.9-2.9 2.9-4.8 0-13.2-1.6-13.2-14.3l0-64.7c0-1.4-.6-2.3-.1-2.7l.9-.2 2.1 0zM246.2 405.6c.6-.1 1.3 .1 2 .7l1.6 1.3c1.4 1.2 1.5 2.7 .3 4.1l-6.6 7.8 0 0-13 15.5c5.6 6.7 12.1 14.5 19.6 23.3 1.2 1.4 1.3 2.7-.2 3.9l-1.6 1.3c-1.4 1.2-2.9 1.1-4.1-.3l-6.6-7.8 0 0-12.1-14.5c-4.9 5.8-11.1 13.3-18.7 22.3-1.2 1.4-2.5 1.7-3.9 .5l-1.6-1.3c-1.4-1.2-1.5-2.7-.3-4.1l6.6-7.8 0 0 13-15.5-8.8-10.6-10.7-12.7c-1.2-1.4-1.3-2.7 .2-3.9l1.6-1.4c.7-.6 1.4-.8 2.1-.8 .7 .1 1.4 .4 2 1.2 3.5 4.1 9.7 11.6 18.7 22.3 4.9-5.8 11.1-13.2 18.7-22.3 .6-.7 1.2-1.1 1.9-1.2zM271 389.9c1.9 0 2.7 1.1 2.7 2.9l0 13.8 11.9 0c1.8 0 2.9 1.1 2.9 2.9l0 .8c0 1.8-1.1 2.7-2.9 2.7l-11.9 0 0 29.1c0 13.5 8.2 15.1 12.7 15.3 2.4 .3 3.2 .8 3.2 2.9l0 1.6c0 1.8-.8 2.6-3.2 2.6-12.7 0-20.3-7.7-20.3-21.4l0-50.2c0-1.8 1.1-2.9 2.9-2.9l2.1 0zM68.8 381.7c1.1 0 1.9 .4 2.3 1.1 .2 .2 .3 .3 .5 .5l41.8 64.9 0-63.7c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.6 1.1 2.6 2.9l0 76.7c0 1.8-.8 2.9-2.6 2.9l-2.1 0c-.4 0-.6-.1-.9-.2-.1 0-.2 0-.3 0-.1 0-.2-.1-.3-.2-.2-.1-.4-.2-.6-.3-.1-.1-.1-.1-.2-.2-.2-.2-.4-.4-.6-.7l-41.8-64.9 0 63.7c0 1.8-1 2.9-2.9 2.9l-2.1 0c-1.8 0-2.7-1-2.7-2.9l0-76.7c0-1.8 .8-2.9 2.7-2.9l2.1 0zm348.4 30.1c-12.4 0-22.7 10-22.7 23 .3 13.5 10.3 23.8 22.7 23.8s22.5-10 22.5-23.8c0-13.2-10.1-23-22.5-23zm132.4 0c-10.3 0-18.7 8.5-18.7 23.2 .3 14.3 7.7 23.5 18.5 23.5 9.8 0 18.8-6.9 18.8-23.5 0-11.9-6.1-23.2-18.5-23.2zm-386.2-.5c-9.8 0-18.2 6.4-20.1 18.2l36.5 0c-.5-12.2-7.9-18.2-16.4-18.2zM320.5 46.4c65.8 0 121.8 44.3 139.7 104.5 15.4-31.6 47.8-53.6 85.1-53.6 52 0 94.7 42.7 94.7 94.7s-42.8 94.7-94.7 94.7c-37.3 0-69.7-22-85.1-53.6-17.9 60.2-73.8 104.6-139.7 104.6-66.3 0-122.6-45-140-105.9-15.1 32.3-48 55-85.8 55-52 0-94.7-42.8-94.7-94.7S42.7 97.3 94.7 97.3c37.8 0 70.6 22.6 85.8 55 17.4-60.9 73.7-105.9 140-105.9zm0 55.6a90.1 90.1 0 1 0 0 180.2 90.1 90.1 0 1 0 0-180.2zM94.7 153a39.1 39.1 0 1 0 .1 78.3 39.1 39.1 0 1 0 -.1-78.3zm450.5 0a39.1 39.1 0 1 0 0 78.3 39.1 39.1 0 1 0 0-78.3z"]
}, F4 = {
  icon: [448, 512, [], "f3ca", "M0 32l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6zM0 265.4l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6z"]
}, q4 = {
  icon: [448, 512, [], "f41f", "M356.9 64.3l-76.9 0-56 88.6-48-88.6-176 0 224 383.7 224-383.7-91.1 0zM55.7 96.3l53.8 0 114.5 198.2 114.4-198.2 53.8 0-168.2 288.2-168.3-288.2z"]
}, H4 = {
  icon: [512, 512, [61810], "f171", "M22.2 32c-2.1 0-4.2 .4-6.1 1.1s-3.7 1.9-5.2 3.4-2.7 3.2-3.5 5.1-1.3 4-1.3 6.1c0 .9 .1 1.9 .2 2.8L74.1 462.7c.8 5.1 3.4 9.7 7.3 13s8.8 5.2 14 5.2l325.7 0c3.8 .1 7.5-1.3 10.5-3.7s4.9-5.9 5.5-9.7L505 50.7c.7-4.2-.3-8.4-2.8-11.9s-6.2-5.7-10.4-6.4c-.9-.1-1.9-.2-2.8-.2L22.2 32zM308.1 329.8l-104 0-28.1-147 157.3 0-25.2 147z"]
}, U4 = {
  icon: [512, 512, [], "f09b", "M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"]
}, K4 = {
  icon: [448, 512, [], "f7bb", "M392.5 232.5l-3.7-6.5c.1-46.4-21.4-65.3-46.5-79.7 7.6-2 15.4-3.6 17.6-13.2 13.1-3.3 15.8-9.4 17.1-15.8 3.4-2.3 14.8-8.7 13.6-19.7 6.4-4.4 10-10.1 8.1-18.1 6.9-7.5 8.7-13.7 5.8-19.4 8.3-10.3 4.6-15.6 1.1-20.9 6.2-11.2 .7-23.2-16.6-21.2-6.9-10.1-21.9-7.8-24.2-7.8-2.6-3.2-6-6-16.5-4.7-6.8-6.1-14.4-5-22.3-2.1-9.3-7.3-15.5-1.4-22.6 .8-11.3-3.6-13.9 1.3-19.4 3.4-12.3-2.6-16.1 3-22 8.9l-6.9-.1c-18.6 10.8-27.8 32.8-31.1 44.1-3.3-11.3-12.5-33.3-31.1-44.1l-6.9 .1c-5.9-5.9-9.7-11.5-22-8.9-5.6-2-8.1-7-19.4-3.4-4.6-1.4-8.9-4.4-13.9-4.3-2.6 .1-5.5 1-8.7 3.5-7.9-3-15.5-4-22.3 2.1-10.5-1.3-14 1.4-16.5 4.7-2.3 0-17.3-2.3-24.2 7.8-17.3-2-22.7 10-16.5 21.2-3.5 5.4-7.2 10.7 1.1 20.9-2.9 5.7-1.1 11.9 5.8 19.4-1.8 8 1.8 13.7 8.1 18.1-1.2 11 10.2 17.4 13.6 19.7 1.3 6.4 4 12.4 17.1 15.8 2.2 9.5 10 11.2 17.6 13.2-25.1 14.4-46.6 33.3-46.5 79.7l-3.7 6.5c-28.8 17.2-54.7 72.7-14.2 117.7 2.6 14.1 7.1 24.2 11 35.4 5.9 45.2 44.5 66.3 54.6 68.8 14.9 11.2 30.8 21.8 52.2 29.2 20.3 20.6 42.3 28.4 64.3 28.4l1 0c22.1 0 44-7.8 64.2-28.4 21.5-7.4 37.3-18 52.2-29.2 10.2-2.5 48.7-23.6 54.6-68.8 3.9-11.2 8.4-21.3 11-35.4 40.6-45.1 14.7-100.5-14-117.7zm-22.2-8c-1.5 18.7-98.9-65.1-82.1-67.9 45.7-7.5 83.6 19.2 82.1 67.9zm-43 93.1c-24.5 15.8-59.8 5.6-78.8-22.8s-14.6-64.2 9.9-80 59.8-5.6 78.8 22.8 14.6 64.2-9.9 80zM259.4 29.3c.8 4.2 1.8 6.8 2.9 7.6 5.4-5.8 9.8-11.7 16.8-17.3 0 3.3-1.7 6.8 2.5 9.4 3.7-5 8.8-9.5 15.5-13.3-3.2 5.6-.6 7.3 1.2 9.6 5.1-4.4 10-8.8 19.4-12.3-2.6 3.1-6.2 6.2-2.4 9.8 5.3-3.3 10.6-6.6 23.1-8.9-2.8 3.1-8.7 6.3-5.1 9.4 6.6-2.5 14-4.4 22.1-5.4-3.9 3.2-7.1 6.3-3.9 8.8 7.1-2.2 16.9-5.1 26.4-2.6l-6 6.1c-.7 .8 14.1 .6 23.9 .8-3.6 5-7.2 9.7-9.3 18.2 1 1 5.8 .4 10.4 0-4.7 9.9-12.8 12.3-14.7 16.6 2.9 2.2 6.8 1.6 11.2 .1-3.4 6.9-10.4 11.7-16 17.3 1.4 1 3.9 1.6 9.7 .9-5.2 5.5-11.4 10.5-18.8 15 1.3 1.5 5.8 1.5 10 1.6-6.7 6.5-15.3 9.9-23.4 14.2 4 2.7 6.9 2.1 10 2.1-5.7 4.7-15.4 7.1-24.4 10 1.7 2.7 3.4 3.4 7.1 4.1-9.5 5.3-23.2 2.9-27 5.6 .9 2.7 3.6 4.4 6.7 5.8-15.4 .9-57.3-.6-65.4-32.3 15.7-17.3 44.4-37.5 93.7-62.6-38.4 12.8-73 30-102 53.5-34.3-15.9-10.8-55.9 5.8-71.8zM225 143.9c24.2-.3 54.1 17.8 54 34.7-.1 15-21 27.1-53.8 26.9-32.1-.4-53.7-15.2-53.6-29.8 0-11.9 26.2-32.5 53.4-31.8zM102 131.1c3.7-.7 5.4-1.5 7.1-4.1-9-2.8-18.7-5.3-24.4-10 3.1 0 6 .7 10-2.1-8.1-4.3-16.7-7.7-23.4-14.2 4.2-.1 8.7 0 10-1.6-7.4-4.5-13.6-9.5-18.8-15 5.8 .7 8.3 .1 9.7-.9-5.6-5.6-12.7-10.4-16-17.3 4.3 1.5 8.3 2 11.2-.1-1.9-4.2-10-6.7-14.7-16.6 4.6 .4 9.4 1 10.4 0-2.1-8.5-5.8-13.3-9.3-18.2 9.8-.1 24.6 0 23.9-.8l-6-6.1c9.5-2.5 19.3 .4 26.4 2.6 3.2-2.5-.1-5.6-3.9-8.8 8.1 1.1 15.4 2.9 22.1 5.4 3.5-3.1-2.3-6.3-5.1-9.4 12.5 2.3 17.8 5.6 23.1 8.9 3.8-3.6 .2-6.7-2.4-9.8 9.4 3.4 14.3 7.9 19.4 12.3 1.7-2.3 4.4-4 1.2-9.6 6.7 3.8 11.8 8.3 15.5 13.3 4.1-2.6 2.5-6.2 2.5-9.4 7 5.6 11.4 11.5 16.8 17.3 1.1-.8 2-3.4 2.9-7.6 16.6 15.9 40.1 55.9 6 71.8-29-23.5-63.6-40.7-102-53.5 49.3 25 78 45.3 93.7 62.6-8 31.8-50 33.2-65.4 32.3 3.1-1.4 5.8-3.2 6.7-5.8-4-2.8-17.6-.4-27.2-5.6zm60.1 24.1c16.8 2.8-80.6 86.5-82.1 67.9-1.5-48.7 36.5-75.5 82.1-67.9zM58.7 342c-23.7-18.8-31.3-73.7 12.6-98.3 26.5-7 9 107.8-12.6 98.3zm91 98.2c-13.3 7.9-45.8 4.7-68.8-27.9-15.5-27.4-13.5-55.2-2.6-63.4 16.3-9.8 41.5 3.4 60.9 25.6 16.9 20 24.6 55.3 10.5 65.7zM123.3 320.5c-24.5-15.8-28.9-51.6-9.9-80s54.3-38.6 78.8-22.8 28.9 51.6 9.9 80c-19.1 28.4-54.4 38.6-78.8 22.8zM225.5 496c-29.4 1.2-58.2-23.7-57.8-32.3-.4-12.7 35.8-22.6 59.3-22 23.7-1 55.6 7.5 55.7 18.9 .5 11-28.8 35.9-57.2 35.4zm58.9-124.9c.2 29.7-26.2 53.8-58.8 54s-59.2-23.8-59.4-53.4l0-.6c-.2-29.7 26.2-53.8 58.8-54s59.2 23.8 59.4 53.4l0 .6zm82.2 42.7c-25.3 34.6-59.6 35.9-72.3 26.3-13.3-12.4-3.2-50.9 15.1-72 20.9-23.3 43.3-38.5 58.9-26.6 10.5 10.3 16.7 49.1-1.7 72.3zm22.9-73.2c-21.5 9.4-39-105.3-12.6-98.3 43.9 24.7 36.3 79.6 12.6 98.3z"]
}, W4 = {
  icon: [512, 512, [], "f296", "M504 204.6l-.7-1.8-69.7-181.8c-1.4-3.6-3.9-6.6-7.2-8.6-2.4-1.6-5.1-2.5-8-2.8s-5.7 .1-8.4 1.1-5.1 2.7-7.1 4.8c-1.9 2.1-3.3 4.7-4.1 7.4l-47 144-190.5 0-47.1-144c-.8-2.8-2.2-5.3-4.1-7.4-2-2.1-4.4-3.7-7.1-4.8-2.6-1-5.5-1.4-8.4-1.1s-5.6 1.2-8 2.8c-3.2 2-5.8 5.1-7.2 8.6L9.8 202.8 9 204.6c-10 26.2-11.3 55-3.5 82 7.7 26.9 24 50.7 46.4 67.6l.3 .2 .6 .4 106 79.5c38.5 29.1 66.7 50.3 84.6 63.9 3.7 1.9 8.3 4.3 13 4.3s9.3-2.4 13-4.3c17.9-13.5 46.1-34.9 84.6-63.9l106.7-79.9 .3-.3c22.4-16.9 38.7-40.6 45.6-67.5 8.6-27 7.4-55.8-2.6-82z"]
}, G4 = {
  icon: [640, 512, [], "f429", "M165 144.7l-43.3 9.2-.2 142.4c0 26.3 19.8 43.3 46.1 43.3 14.6 0 25.3-2.7 31.2-5.9l0-33.8c-5.7 2.3-33.7 10.5-33.7-15.7l0-63.2 33.7 0 0-37.8-33.7 0-.1-38.5zm89.1 51.6l-2.7-13.1-38.4 0 0 153.2 44.3 0 0-103.1c10.5-13.8 28.2-11.1 33.9-9.3l0-40.8c-6-2.1-26.7-6-37.1 13.1zM346.4 124l-44.6 9.5 0 36.2 44.6-9.5 0-36.2zM44.9 228.3c0-6.9 5.8-9.6 15.1-9.7 13.5 0 30.7 4.1 44.2 11.4l0-41.8c-14.7-5.8-29.4-8.1-44.1-8.1-36 0-60 18.8-60 50.2 0 49.2 67.5 41.2 67.5 62.4 0 8.2-7.1 10.9-17 10.9-14.7 0-33.7-6.1-48.6-14.2l0 40c16.5 7.1 33.2 10.1 48.5 10.1 36.9 0 62.3-15.8 62.3-47.8 0-52.9-67.9-43.4-67.9-63.4zM640 261.6c0-45.5-22-81.4-64.2-81.4s-67.9 35.9-67.9 81.1c0 53.5 30.3 78.2 73.5 78.2 21.2 0 37.1-4.8 49.2-11.5l0-33.4c-12.1 6.1-26 9.8-43.6 9.8-17.3 0-32.5-6.1-34.5-26.9l86.9 0c.2-2.3 .6-11.6 .6-15.9zm-87.9-16.8c0-20 12.3-28.4 23.4-28.4 10.9 0 22.5 8.4 22.5 28.4l-45.9 0zM439.2 180.2c-17.4 0-28.6 8.2-34.8 13.9l-2.3-11-39.1 0 0 204.8 44.4-9.4 .1-50.2c6.4 4.7 15.9 11.2 31.4 11.2 31.8 0 60.8-23.2 60.8-79.6 .1-51.6-29.3-79.7-60.5-79.7zM428.6 302.7c-10.4 0-16.6-3.8-20.9-8.4l-.3-66c4.6-5.1 11-8.8 21.2-8.8 16.2 0 27.4 18.2 27.4 41.4 .1 23.9-10.9 41.8-27.4 41.8zM301.9 336.4l44.6 0 0-153.2-44.6 0 0 153.2z"]
}, X4 = {
  icon: [448, 512, [], "f3b6", "M455.4 425c-1.4-11.2-19-23.1-28.2-31.9-5.1-5-29-23.1-30.4-29.9-1.4-6.6 9.7-21.5 13.3-28.9 5.1-10.7 8.8-23.7 11.3-32.6 18.8-66.1 20.7-156.9-6.2-211.2-10.2-20.6-38.6-49-56.4-62.5-42-31.7-119.6-35.3-170.1-16.6-14.1 5.2-27.8 9.8-40.1 17.1-33.1 19.4-68.3 32.5-78.1 71.6-24.2 10.8-31.5 41.8-30.3 77.8 .2 7 4.1 15.8 2.7 22.4-.7 3.3-5.2 7.6-6.1 9.8-11.6 27.7-2.3 64 11.1 83.7 8.1 11.9 21.5 22.4 39.2 25.2 .7 10.6 3.3 19.7 8.2 30.4 3.1 6.8 14.7 19 10.4 27.7-2.2 4.4-21 13.8-27.3 17.6-21.1 12.5-36.4 20.3-55.9 34.3-12.6 9-32.3 10.2-29.2 31.1 2.1 14.1 10.1 31.6 14.7 45.8 .7 2 1.4 4.1 2.1 6l422 0c4.9-15.3 9.7-30.9 14.6-47.2 3.4-11.4 10.2-27.8 8.7-39.7zM174.2 33.7c1.8-.5 3.4 .7 4.9 2.4-.2 5.2-5.4 5.1-8.9 6.8-5.4 6.7-13.4 9.8-20 17.2-6.8 7.5-14.4 27.7-23.4 30-4.5 1.1-9.7-.8-13.6-.5-10.4 .7-17.7 6-28.3 7.5 13.6-29.9 56.1-54 89.3-63.4zM69.4 127.3c13.5-14.9 32.1-24.1 54.8-25.9 11.7 29.7-8.4 65-.9 97.6 2.3 9.9 10.2 25.4-2.4 25.7 .3-28.3-34.8-46.3-61.3-29.6-1.8-21.5-4.9-51.7 9.8-67.8zm36.7 200.2c-1-4.1-2.7-12.9-2.3-15.1 1.6-8.7 17.1-12.5 11-24.7-11.3-.1-13.8 10.2-24.1 11.3-26.7 2.6-45.6-35.4-44.4-58.4 1-19.5 17.6-38.2 40.1-35.8 16 1.8 21.4 19.2 24.5 34.7 9.2 .5 22.5-.4 26.9-7.6-.6-17.5-8.8-31.6-8.2-47.7 1-30.3 17.5-57.6 4.8-87.4 13.6-30.9 53.5-55.3 83.1-70 36.6-18.3 94.9-3.7 129.3 15.8 19.7 11.1 34.4 32.7 48.3 50.7-19.5-5.8-36.1 4.2-33.1 20.3 16.3-14.9 44.2-.2 52.5 16.4 7.9 15.8 7.8 39.3 9 62.8 2.9 57-10.4 115.9-39.1 157.1-7.7 11-14.1 23-24.9 30.6-26 18.2-65.4 34.7-99.2 23.4-44.7-15-65-44.8-89.5-78.8 .7 18.7 13.8 34.1 26.8 48.4 11.3 12.5 25 26.6 39.7 32.4-12.3-2.9-31.1-3.8-36.2 7.2-28.6-1.9-55.1-4.8-68.7-24.2-10.6-15.4-21.4-41.4-26.3-61.4zm222 124.1c4.1-3 11.1-2.9 17.4-3.6-5.4-2.7-13-3.7-19.3-2.2-.1-4.2-2-6.8-3.2-10.2 10.6-3.8 35.5-28.5 49.6-20.3 6.7 3.9 9.5 26.2 10.1 37 .4 9-.8 18-4.5 22.8-18.8-.6-35.8-2.8-50.7-7 .9-6.1-1-12.1 .6-16.5zm-17.2-20c-16.8 .8-26-1.2-38.3-10.8 .2-.8 1.4-.5 1.5-1.4 18 8 40.8-3.3 59-4.9-7.9 5.1-14.6 11.6-22.2 17.1zm-12.1 33.2c-1.6-9.4-3.5-12-2.8-20.2 25-16.6 29.7 28.6 2.8 20.2zM194.3 438.6c-11.6-.7-48.1-14-38.5-23.7 9.4 6.5 27.5 4.9 41.3 7.3 .8 4.4-2.8 10.2-2.8 16.4zM26 497.1c-4.3-12.7-9.2-25.1-14.8-36.9 30.8-23.8 65.3-48.9 102.2-63.5 2.8-1.1 23.2 25.4 26.2 27.6 16.5 11.7 37 21 56.2 30.2 1.2 8.8 3.9 20.2 8.7 35.5 .7 2.3 1.4 4.7 2.2 7.2l-180.7 0 0-.1zm240.6 5.7l-.8 0c.3-.2 .5-.4 .8-.5l0 .5zm7.5-5.7c2.1-1.4 4.3-2.8 6.4-4.3 1.1 1.4 2.2 2.8 3.2 4.3l-9.6 0zm15.1-24.7c-10.8 7.3-20.6 18.3-33.3 25.2-6 3.3-27 11.7-33.4 10.2-3.6-.8-3.9-5.3-5.4-9.5-3.1-9-10.1-23.4-10.8-37-.8-17.2-2.5-46 16-42.4 14.9 2.9 32.3 9.7 43.9 16.1 7.1 3.9 11.1 8.6 21.9 9.5-.1 1.4-.1 2.8-.2 4.3-5.9 3.9-15.3 3.8-21.8 7.1 9.5 .4 17 2.7 23.5 5.9-.1 3.4-.3 7-.4 10.6zm53.4 24.7l-14 0c-.1-3.2-2.8-5.8-6.1-5.8s-5.9 2.6-6.1 5.8l-17.4 0c-2.8-4.4-5.7-8.6-8.9-12.5 2.1-2.2 4-4.7 6-6.9 9 3.7 14.8-4.9 21.7-4.2 7.9 .8 14.2 11.7 25.4 11l-.6 12.6zm8.7 0c.2-4 .4-7.8 .6-11.5 15.6-7.3 29 1.3 35.7 11.5l-36.3 0zm83.4-37c-2.3 11.2-5.8 24-9.9 37.1-.2-.1-.4-.1-.6-.1l-27.9 0c.6-1.1 1.2-2.2 1.9-3.3-2.6-6.1-9-8.7-10.9-15.5 12.1-22.7 6.5-93.4-24.2-78.5 4.3-6.3 15.6-11.5 20.8-19.3 13 10.4 20.8 20.3 33.2 31.4 6.8 6 20 13.3 21.4 23.1 .8 5.5-2.6 18.9-3.8 25.1zM190.5 130.5c5.4-14.9 27.2-34.7 45-32 7.7 1.2 18 8.2 12.2 17.7-30.2-7-45.2 12.6-54.4 33.1-8.1-2-4.9-13.1-2.8-18.8zm184.1 63.1c8.2-3.6 22.4-.7 29.6-5.3-4.2-11.5-10.3-21.4-9.3-37.7 .5 0 1 0 1.4 .1 6.8 14.2 12.7 29.2 21.4 41.7-5.7 13.5-43.6 25.4-43.1 1.2zm-96.8 2.7c-6.8-10.9-19-32.5-14.5-45.3 6.5 11.9 8.6 24.4 17.8 33.3 4.1 4 12.2 9 8.2 20.2-.9 2.7-7.8 8.6-11.7 9.7-14.4 4.3-47.9 .9-36.6-17.1 11.9 .7 27.9 7.8 36.8-.8zm27.3 70c3.8 6.6 1.4 18.7 12.1 20.6 20.2 3.4 43.6-12.3 58.1-17.8 9-15.2-.8-20.7-8.9-30.5-16.6-20-38.8-44.8-38-74.7 6.7-4.9 7.3 7.4 8.2 9.7 8.7 20.3 30.4 46.2 46.3 63.5 3.9 4.3 10.3 8.4 11 11.2 2.1 8.2-5.4 18-4.5 23.5-21.7 13.9-45.8 29.1-81.4 25.6-7.4-6.7-10.3-21.4-2.9-31.1zm-201.3-9.2c-6.8-3.9-8.4-21-16.4-21.4-11.4-.7-9.3 22.2-9.3 35.5-7.8-7.1-9.2-29.1-3.5-40.3-6.6-3.2-9.5 3.6-13.1 5.9 4.7-34.1 49.8-15.8 42.3 20.3zm299.6 28.8c-10.1 19.2-24.4 40.4-54 41-.6-6.2-1.1-15.6 0-19.4 22.7-2.2 36.6-13.7 54-21.6zM261.5 298.3c18.9 9.9 53.6 11 79.3 10.2 1.4 5.6 1.3 12.6 1.4 19.4-33 1.8-72-6.4-80.7-29.6zM353.7 345c-1.7 4.3-5.3 9.3-9.8 11.1-12.1 4.9-45.6 8.7-62.4-.3-10.7-5.7-17.5-18.5-23.4-26-2.8-3.6-16.9-12.9-.2-12.9 13.1 32.7 58 29 95.8 28.1z"]
}, Z4 = {
  icon: [512, 512, [], "f391", "M87 481.8l73.7 0 0-73.6-73.7 0 0 73.6zM25.4 346.6l0 61.6 61.6 0 0-61.6-61.6 0zM491.6 176.9C468.6 102.7 409.2 43.6 335 20.3 164.9-32.8 8 93.7 8 255.9l95.8 0c0-101.8 101-180.5 208.1-141.7 39.7 14.3 71.5 46.1 85.8 85.7 39.1 107-39.7 207.8-141.4 208l0 .3-.3 0 0 95.8c162.6 0 288.8-156.8 235.6-327.1zm-235.3 231l0-95.3-95.6 0 0 95.6 95.3 0 0-.3 .3 0z"]
}, Y4 = {
  icon: [512, 512, [], "f268", "M0 256c0-46.6 12.5-90.4 34.3-128.9L144.1 318.3c21.9 39.2 63.8 65.7 111.9 65.7 14.3 0 27.1-2.3 40.8-6.6L220.5 509.6C95.9 492.3 0 385.3 0 256zm365.1 65.6c12.3-19.2 18.9-42.5 18.9-65.6 0-38.2-16.8-72.5-43.3-96l152.7 0c12 29.6 18.6 62.1 18.6 96 0 141.4-114.6 255.1-256 256L365.1 321.6zM477.8 128L256 128c-62.9 0-113.7 44.1-125.5 102.7L54.2 98.5C101 38.5 174 0 256 0 350.8 0 433.5 51.5 477.8 128zM344 256a88 88 0 1 1 -176 0 88 88 0 1 1 176 0z"]
}, J4 = {
  icon: [384, 512, [], "f179", "M319.1 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7-55.8 .9-115.1 44.5-115.1 133.2 0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zM262.5 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"]
}, Q4 = {
  icon: [448, 512, [], "e60b", "M380.4 245.6c3-7.6 5.5-14 5.2-24.4l-4.3 9c4.4-13.2 4-27.1 3.6-40.4-.2-6-.3-11.8 0-17.4l-1.8-.5c-1.5-45.2-40.6-93.1-75.3-109.4-30-13.8-76.1-16.2-97.3-5.8 1.3-1.1 4.2-2 6.8-2.7l.3-.1c3.3-1 6-1.7 4-2.9-19.2 1.9-24.9 5.5-31.1 9.4l-.1 0c-4.6 2.9-9.5 6-20.3 8.7-3.5 3.4 1.7 2 5.8 .9s7.2-1.9-.1 2.4c-3.5 1-6.6 1.3-9.6 1.6l-.1 0c-8.3 .8-15.8 1.6-30.7 17 .8 1.3 3.4-.2 5.3-1.3l.1-.1c2.3-1.4 3.4-2-1.7 4.4-19.1-2.4-60.3 43.7-69.1 59l4.6 .8c-3.2 8-6.8 14.8-10 20.8-4.3 8.1-7.9 14.9-8.7 21.3-.3 5.1-1 11-1.7 17.3-.1 1-.2 2-.3 3l-.1 .6c-3 27.3-6.7 60.8 3.9 73l-1.3 13c.6 1.2 1.1 2.3 1.6 3.5 .2 .4 .4 .8 .5 1.1 1 2.1 2 4.2 3.3 6.2l-3 .2c7 22.1 10.8 22.5 15.1 22.9 4.4 .4 9.3 .9 18.7 24.2-2.7-.9-5.5-1.9-9.4-7.2-.5 4.1 5.8 16.3 13.1 25.8l-3.1 3.6c2.1 3.7 4.8 6.2 7.6 8.8 1 .9 2.1 1.9 3.1 2.9-11.9-6.5 3.2 13.7 11.9 25.2 .8 1.1 1.5 2 2.2 2.9 1.4 1.9 2.5 3.4 2.9 4.1l2.4-4.2c-.3 6.1 4.3 13.9 13.1 24.7l7.3-.3c3 6 14 16.7 20.7 17.2l-4.4 5.8c8.1 2.6 10.3 4.3 12.7 6.2 2.6 2.1 5.4 4.3 16.1 8.1l-4.2-7.4c3.5 3 6.2 5.9 8.8 8.7l.1 .1c5.2 5.6 9.9 10.6 19.7 15.3 10.7 3.7 16.6 4.7 22.7 5.8 .3 0 .6 .1 .9 .1 5.4 .8 11.2 1.8 20.8 4.5-1.1-.1-2.2-.1-3.3-.1-2.3-.1-4.7-.1-7-.1-14.4-.2-29.2-.4-42.7-5.2-96.6-25.7-184.9-139-178.4-255.6-.6-9.9-.3-20.9 0-30.7 .4-13.5 .7-24.8-1.6-28.3l1-3.1c5.3-17.4 11.7-38.2 23.8-62.8l-.1-.2 0-.1c.4 .4 3.4 3.4 8.8-5.8 .8-1.8 1.6-3.7 2.4-5.6 .5-1.1 .9-2.2 1.4-3.2 2.5-6.1 5.1-12.3 8.4-17.9l2.6-.6c1.7-10.1 17-23.8 29.8-35.2l1.1-1c5.7-5.1 10.7-9.7 13.6-13.1l.7 4.4c17-15.9 44.6-27.5 65.6-36.4l.5-.2c4.8-2 9.3-3.9 13.3-5.7-3.4 3.8 2.2 2.7 10 1 4.8-1 10.4-2.1 15.3-2.4l-3.9 2.1c-2.7 1.4-5.4 2.8-8 4.6 8.1-2 11.7-1.4 15.7-.8l.3 0c3.5 .6 7.3 1.2 14.6 .2-5.6 .8-12.3 3-11.2 3.8 7.9 .9 12.8-.1 17.2-1l.2 0c5.5-1.1 10.3-2 19.3 .9l-1-4.8c7.3 2.6 12.7 4.3 17.5 5.8l.5 .1c10 3 17.6 5.3 34.2 14.1 3.2 .2 5.3-.5 7.4-1.2l.1 0c3.6-1.1 7-2.1 15.2 1.2 .3 .5 .5 1 .7 1.4 .1 .2 .2 .5 .3 .7l0 .1c1 2.6 1.8 4.6 14.6 12.1 1.7-.7-2.7-4.7-6.4-8.2l-.1-.1c-.2-.1-.3-.3-.5-.4 32.2 17.3 67.3 54.1 78 93.5-6-11.1-5.2-5.5-4.3 .5 .6 4 1.2 8.1-.2 7.5 4.5 12.1 8.1 24.5 10.4 37.4l-.8-2.9-.1-.3c-3.3-11.9-9.6-34.3-19.9-49.3-.4 4.3-2.8 3.9-5.2 3.5l-.1 0c-3.3-.6-6.2-1.1-1.9 12.6 2.6 3.8 3.1 2.4 3.5 1.1 .5-1.5 .9-2.7 4.7 5.2 .1 4.1 1 8.2 2.1 12.7l.1 .6c.1 .3 .1 .5 .2 .8l.1 .6c.6 2.6 1.3 5.4 1.8 8.4-1.1-.2-2.3-2.2-3.4-4.2-1.4-2.4-2.8-4.7-3.7-3.2 2.4 11.5 6.5 17.4 8 18.3-.3 .6-.6 .7-1.1 .7-.8 0-1.8 .1-1.9 5.3 .7 13.7 3.3 12.5 5.3 11.6 .6-.3 1.2-.6 1.7-.4-.6 2.5-1.6 5.1-2.7 7.9-2.8 7.1-6 15.4-3.4 26.1-.8-3-2-6-3.1-8.9l-.1-.4c-.2-.5-.4-1-.6-1.5-.3-.8-.6-1.6-.9-2.3-.6 4.4-.3 7.7-.1 10.6l0 .7c.4 5.3 .7 10-3 19.9 4.3-14.2 3.8-26.9-.2-20.8 1 10.9-3.7 20.4-8 28.9l-.1 .2c-3.6 7.1-6.8 13.5-5.9 19.3l-5.2-7.1c-7.5 10.9-7 13.3-6.5 15.5l0 .1c.5 1.9 1 3.8-3.4 10.8 1.7-2.9 1.3-3.6 1-4.2-.4-.8-.7-1.5 1.7-5.1-1.6 .1-5.5 3.9-10.1 8.5-3.9 3.9-8.5 8.4-12.8 11.8-37.5 30.1-82.3 34-125.6 17.8 .2-1-.2-2.1-3.1-4.1-36.8-28.2-58.5-52.1-50.9-107.5 2.1-1.6 3.6-5.8 5.3-10.8l.2-.4 .1-.3 0-.1c2.9-8.4 6.5-18.8 14.3-23.8 7.8-17.3 31.3-33.3 56.4-33.7 25.6-1.4 47.2 13.7 58.1 27.9-19.8-18.4-52.1-24-79.7-10.4-28.2 12.7-45 43.8-42.5 74.7 .3-.4 .6-.6 .9-.8l.2-.2c.6-.5 1.1-.9 1.4-3.3-.9 60.2 64.8 104.3 112.1 82l.6 1.3c12.7-3.5 15.9-6.5 20.3-10.7l.1-.1c2.2-2.1 4.7-4.5 8.9-7.3-.3 .7-1.3 1.7-2.4 2.7-2.2 2.1-4.6 4.5-1.6 4.6 5-1.3 18.5-13.4 28.5-22.3 .6-.5 1.2-1 1.7-1.5 1.5-1.3 2.8-2.5 4-3.6l.3-.3c1.9-4.2 1.6-5.6 1.3-7l0-.1c-.4-1.6-.8-3.3 2.4-9.6l7.3-3.7c.8-2.1 1.5-4.1 2.2-6 .2-.6 .5-1.2 .7-1.8l-.4-.2-.1-.1zM248 334.1c-6-3-13.7-8.9-14.8-11.4l-.4 .3c-.3 .6-.5 1.3-.2 2.2-12.2-5.7-23.4-14.3-32.6-24.9 4.9 7.1 10.1 14.1 17 19.5-6.9-2.3-15.1-11.8-21.6-19.3l-.1-.1c-4.3-5-7.9-9.1-9.7-9.5 19.8 35.5 80.5 62.3 112.3 49-14.7 .5-33.4 .3-49.9-5.8zm79.3-119.7l-.1-.2c-.5-1.5-1.1-3.1-1.7-3.4 1.4-5.8 5.4-10.7 4.4 4.6-1 3.8-1.8 1.5-2.6-1zm-4.2 22.2c-1.3 7.9-5 15.5-10.1 22.5 .2-2-1.2-2.4-2.6-2.8-2.9-.8-5.9-1.6 5.6-16.1-.5 1.9-2.1 4.6-3.7 7.3l-.3 .4c-3.6 5.9-6.7 11 4 4.3l1-1.8c2.6-4.5 5-8.8 6-13.8l.1 0zm-55.6 33.9c7.1 .6 14.1 .6 21-1.1-2.5 2.4-5.2 4.8-8.3 7.2-11.1-1.7-21.2-6-12.7-6.1zm-92.6 11.6c3.6 7.1 6.4 11.5 9 15.7l.1 .2c2.3 3.7 4.4 7.1 6.8 11.7-5.1-4.2-8.7-9.5-12.5-15l-.3-.5c-1.4-2.1-2.8-4.2-4.4-6.2l1.2-5.9 .1 0zm7.5-9.6c1.6 3.3 3.2 6.4 5.7 9.1l2.6 7.7-1.3-2.1c-3.2-5.3-6.3-10.6-8-16.7l1 2zm238.9-41.6c-2.3 17.4-7.7 34.6-16 50.3 7.6-14.9 12.5-30.9 14.8-47.2l1.2-3.1zM35.8 110.6c.4 .8 1.4 .5 2.3 .3 1.9-.5 3.6-.9-.1 7.6-.5 .3-1 .7-1.5 1-1.4 .9-2.8 1.9-3.9 3 1.9-3.8 3.5-7.4 3.2-11.9zM25.5 152.3c-.7 3.7-1.5 7.9-3.4 13.9 .2-1.9 0-3.5-.2-4.9l0-.1c-.4-3.4-.7-6.3 4.3-12.8-.3 1.2-.5 2.5-.7 3.8l0 .1z"]
}, e3 = {
  icon: [576, 512, [], "f16b", "M288.4 116.3l-132 84.3 132 84.3-132 84.3-132.4-85.1 132.3-84.3-132.3-83.5 132.3-84.3 132.1 84.3zM155.6 395.7l132-84.3 132 84.3-132 84.3-132-84.3zM288.4 284.1l132-84.3-132-83.6 131.3-84.2 132.3 84.3-132.3 84.3 132.3 84.2-132.3 84.3-131.3-85z"]
}, t3 = {
  icon: [384, 512, [], "f4e4", "M277.8 312.9c9.8-6.7 23.4-12.5 23.4-12.5s-38.7 7-77.2 10.2c-47.1 3.9-97.7 4.7-123.1 1.3-60.1-8 33-30.1 33-30.1s-36.1-2.4-80.6 19c-52.5 25.4 130 37 224.5 12.1zm-85.4-32.1c-19-42.7-83.1-80.2 0-145.8 103.7-81.8 50.5-135 50.5-135 21.5 84.5-75.6 110.1-110.7 162.6-23.9 35.9 11.7 74.4 60.2 118.2zM307 104.6c.1 0-175.2 43.8-91.5 140.2 24.7 28.4-6.5 54-6.5 54s62.7-32.4 33.9-72.9C216 188.1 195.4 169.3 307 104.6zm-6.1 270.5c-.5 1-1.2 1.8-2 2.6 128.3-33.7 81.1-118.9 19.8-97.3-3.3 1.2-6.2 3.4-8.2 6.3 3.6-1.3 7.3-2.3 11-3 31-6.5 75.5 41.5-20.6 91.4zM348 437.4s14.5 11.9-15.9 21.2c-57.9 17.5-240.8 22.8-291.6 .7-18.3-7.9 16-19 26.8-21.3 11.2-2.4 17.7-2 17.7-2-20.3-14.3-131.3 28.1-56.4 40.2 204.2 33.2 372.4-14.9 319.4-38.8zM124.5 396c-78.7 22 47.9 67.4 148.1 24.5-9.8-3.8-19.2-8.4-28.2-13.8-44.7 8.5-65.4 9.1-106 4.5-33.5-3.8-13.9-15.2-13.9-15.2zm179.8 97.2c-78.7 14.8-175.8 13.1-233.3 3.6 0-.1 11.8 9.7 72.4 13.6 92.2 5.9 233.8-3.3 237.1-46.9 0 0-6.4 16.5-76.2 29.7zM260.7 353c-59.2 11.4-93.5 11.1-136.8 6.6-33.5-3.5-11.6-19.7-11.6-19.7-86.8 28.8 48.2 61.4 169.5 25.9-7.8-2.8-15-7.1-21.1-12.8z"]
}, n3 = {
  icon: [576, 512, [], "f3d4", "M288 288l-32 0 0-64 32 0 0 64zM576 160l0 192-288 0 0 32-128 0 0-32-160 0 0-192 576 0zM160 192l-128 0 0 128 64 0 0-96 32 0 0 96 32 0 0-128zm160 0l-128 0 0 160 64 0 0-32 64 0 0-128zm224 0l-192 0 0 128 64 0 0-96 32 0 0 96 32 0 0-96 32 0 0 96 32 0 0-128z"]
}, o3 = {
  icon: [640, 512, [], "f375", "M180.4 203c-.7 22.6 10.6 32.7 10.9 39-.1 1.3-.6 2.5-1.3 3.6s-1.7 2-2.8 2.6l-12.8 9c-1.7 1.2-3.6 1.8-5.6 1.9-.4 0-8.2 1.8-20.5-25.6-7.5 9.4-17 16.9-27.9 22s-22.7 7.7-34.7 7.5c-16.3 .9-60.4-9.2-58.1-56.2-1.6-38.3 34.1-62.1 70.9-60 7.1 0 21.6 .4 47 6.3l0-15.6c2.7-26.5-14.7-47-44.8-43.9-2.4 0-19.4-.5-45.8 10.1-7.4 3.4-8.3 2.8-10.8 2.8-7.4 0-4.4-21.5-2.9-24.2 5.2-6.4 35.9-18.4 65.9-18.2 20.1-1.8 40.1 4.4 55.7 17.3 6.3 7.1 11.2 15.4 14.2 24.4s4.2 18.5 3.5 28l0 69.3zM94 235.4c32.4-.5 46.2-20 49.3-30.5 2.5-10.1 2.1-16.4 2.1-27.4-9.7-2.3-23.6-4.9-39.6-4.9-15.2-1.1-42.8 5.6-41.7 32.3-1.2 16.8 11.1 31.4 30 30.5zm170.9 23.1c-7.9 .7-11.5-4.9-12.7-10.4L202.4 83.4c-1-2.8-1.6-5.6-1.9-8.6-.2-1.2 .1-2.4 .8-3.4s1.8-1.6 3-1.8c.2 0-2.1 0 22.2 0 8.8-.9 11.6 6 12.6 10.4L274.9 220.8 308.1 80c.5-3.2 2.9-11.1 12.8-10.2l17.2 0c2.2-.2 11.1-.5 12.7 10.4L384.1 222.7 421 80.1c.5-2.2 2.7-11.4 12.7-10.4l19.7 0c.9-.1 6.2-.8 5.3 8.6-.4 1.8 3.4-10.7-52.8 169.9-1.1 5.5-4.8 11.1-12.7 10.4l-18.7 0c-10.9 1.2-12.5-9.7-12.7-10.7l-33.2-137.1-32.8 137c-.2 1.1-1.7 11.9-12.7 10.7l-18.3 0 0 0zm273.5 5.6c-5.9 0-33.9-.3-57.4-12.3-2.3-1-4.3-2.6-5.7-4.8s-2.1-4.6-2.1-7.1l0-10.7c0-8.5 6.2-6.9 8.8-5.9 10 4.1 16.5 7.1 28.8 9.6 36.7 7.5 52.8-2.3 56.7-4.5 13.2-7.8 14.2-25.7 5.3-34.9-10.5-8.8-15.5-9.1-53.1-21-4.6-1.3-43.7-13.6-43.8-52.4-.6-28.2 25-56.2 69.5-56 12.7 0 46.4 4.1 55.6 15.6 1.4 2.1 2 4.6 1.9 7l0 10.1c0 4.4-1.6 6.7-4.9 6.7-7.7-.9-21.4-11.2-49.2-10.8-6.9-.4-39.9 .9-38.4 25-.4 19 26.6 26.1 29.7 26.9 36.5 11 48.6 12.8 63.1 29.6 17.1 22.2 7.9 48.3 4.3 55.4-19.1 37.5-68.4 34.4-69.3 34.4zm40.2 104.9c-70 51.7-171.7 79.2-258.5 79.2-117.1 .8-230.3-42.3-317.3-120.7-6.5-5.9-.8-14 7.2-9.5 96.5 55.2 205.7 84.2 316.9 84.1 83-.4 165.1-17.3 241.6-49.5 11.8-5 21.8 7.8 10.1 16.4zm29.2-33.3c-9-11.5-59.3-5.4-81.8-2.7-6.8 .8-7.9-5.1-1.8-9.5 40.1-28.2 105.9-20.1 113.4-10.6 7.5 9.5-2.1 75.4-39.6 106.9-5.8 4.9-11.3 2.3-8.7-4.1 8.4-21.3 27.4-68.5 18.4-80z"]
}, s3 = {
  icon: [512, 512, [], "e858", "M219.8 171.3c3.9 .5 13.1 2.7 12.3 8.5-.8 5.9-9.2 9.1-14.2 8.4-4.7-.7-13.2-6.1-12.3-12.1l.3-2.1c4.2 0 8.3-3.5 13.9-2.7zm168.1-3.4c10.8 2.6-1.1 13.5-6.8 14.3-4.3 .6-12.1-2.2-12.8-7.4-1-7.4 15.7-7.9 19.7-6.9zm-22-140.8c35.7-.3 81.3 9.4 114.3 51.7 7.2 9.2 10 24 9.7 40.9-.8 49.6-26 129.4-70.7 197.4 4.5 2.9 17.6 7.4 51.1 .5 5.6-1.2 12.7-2.2 17.6 1.6 18.2 13.9-19.6 35.1-28.4 39.2-13.2 6.2-34.8 9.5-51.2 8.7-2.1-.2-4.3-.2-6.3-.6-5.1-1.1-7.4-1-8.3-.7-1.1 .3-1.4 2.9-1.6 3.8-2.8 24.9-7.7 64.7-10.7 82-2.8 16.3-7.7 29.3-17.2 39.2-9.5 9.9-22.8 15.7-40.6 19.5-22.3 4.8-37.9-.1-48.7-9.1-10.3-8.7-15.2-20.4-18-27.4-1.8-4.5-3-11.5-4-19.8-2.3-19.8-3.3-50.4-3-83.3-24.6 22.1-55 17.2-68.2 13.9-10.5-2.6-33-16.1-17.5-28.7 11.9-9.7 30.3-5.5 42.2-15 2.4-1.9 11.4-10.6 11.4-13.5-10-.3-19.6-2.9-28.1-7.5-13.5 14.5-26.4 29.5-39.3 44.6-8.3 9.9-17.4 15.8-27.4 16.2-9.9 .4-18.7-4.6-26.1-11.8-7.3-7.1-14.1-17.2-20.4-29-19-35.5-33.2-86.1-42.3-126.4-6-26.7-9.6-49.1-10.1-59-2.2-44.3 8-74.1 26-93.2 17.9-19 42.4-26 66.1-27.4 35.6-2 71 8.5 86.6 13.8l5 1.8c15.9-10.8 36.1-17.4 61.7-17 13.2 .2 25.5 2.2 36.7 4.2 18.6-7.1 39.8-9.5 59.4-9.7zm-96 20.5c-24.7-.4-42.9 6.5-56.6 16.8-.8 .6-1.8 1-2.8 1.2-14.4 11.8-23.9 28-30.3 44.8-7.2 19.1-10 38.5-11.1 51.5 7.6-4.3 17.9-8.7 28.7-11.2 10.5-2.4 22.4-3.2 32.7 .8 10.9 4.2 19 13.3 22.2 28.1 7.5 34.7 6.7 58.2 2.7 75.9-4.8 21-16.8 39.5-21.9 60.4 3.5-.9 7.1-.6 9.8 .1l7.2 2.9c7.7 4.4 12.8 13 14 21.7 2 6 .1 14.3 0 20.6 6.7 16.3 7.2 36.1 6.7 53.3-.7 25-1 40.2 3.2 51.7 2.9 7.9 4.7 16.4 10.4 22.8 2.6 3 6.1 5.5 10.9 6.8 18.5 5.1 44-4.7 56.6-18.2 7.7-8.2 12.3-19.3 13.4-33.9 1.1-13.6 4.2-27.6 6.3-41.1l2.9-8.8c1.7-14.8 3.4-29.6 5-44.4-.4-9.1 .9-16.1 3.9-21.5 3.1-5.7 7.6-8.9 11.8-10.8 1.8-.8 3.9-1.2 5.6-2-1.6-2.4-3.6-4.6-5.3-6.8-8.2-10.4-13.3-22.3-19.7-33.8-8.5-15.2-23.8-42.2-30.1-67.5-4.1-16.4-4.9-34.5 6-47 9.8-11.2 26.9-15.5 51.9-13-3.4-10-11.4-27.5-24.8-44.7-18-23-45.7-45.9-85.7-53.1-7.3-.9-15.2-1.5-23.6-1.7zm-32.2 282c-8 .7-15.5 18.2-21.7 23.1-6.2 4.9-14.5 7.6-30 10.7-4.5 .9-7.7 1.9-9.7 2.8 22.3 15.8 58.3 3.2 72.6-16.8 1.7-2.4 2.1-6 .5-10.2-1.7-4.5-6.4-10.1-11.9-9.6zM117.6 49.2c-21.6 1.2-42 7.5-56.4 22.8-14.4 15.2-24.2 40.6-22.1 82.5 .4 8.5 3.8 30 9.8 56.6 8.9 39.8 23.7 90.3 40.6 122.2 6 11.1 17.4 33 32.8 32.3 4.4-.2 10.1-2.8 17-11 12.6-14.8 25.2-29.5 38.5-43.7-17.9-15.4-28.5-40.3-24.8-67.2 3.4-24.3 .5-48.2 1.2-72.5 .4-11.9 2.3-38.7 12.6-65.8 5.9-15.5 14.5-31.3 27.4-44.2-16.4-5.4-47.1-13.5-76.6-11.9zM405.1 328.9c-3.8 1.1-6.7 2.2-8.7 5.8-1.3 2.4-2.5 6.7-2.2 14.2 4.8 3.9 14.1 3.3 19.8 3.2 13.9-.2 29.9-3.1 39.3-7.5 7.9-3.7 14.7-8.3 19-12.2-38.2 7.7-55.4 2.1-63.2-4.8-1.3 .4-2.9 .9-3.9 1.2zM225.3 164.9c-15.4-5.9-35.4 1.8-48.9 9.4-3.6 2-6.5 4-7.9 5.2 .4 8.8 2.8 36.1-1.4 66.3-5.1 36.6 21.7 66.6 52.5 66.7 5.1-20.8 17-39.2 21.8-60.1 3.5-15.3 4.5-36.6-2.7-69.7-2.3-10.5-7.4-15.4-13.4-17.7zM370.1 42.2c-15.2-.2-28.8 1.7-39.2 3.8 26 11.8 45.6 29.7 59.6 47.6 17.4 22.2 26.3 44.1 29 55 .7 2.7 1.3 5.7 .5 8.4 .6 18.9-4 31.3-4.6 49.2-.4 12.9 2.9 28.1 3.7 44.7 .8 15.7-1 32.5-11.2 49.5 .8 1 1.6 2.1 2.4 3.1 26.8-42.2 46-88.6 56.3-128.5 5.5-21.4 8.4-40.7 8.7-56.1 .2-15.2-2-25.4-5.8-30.4-28.3-36.1-66.8-45.8-99.3-46.2zm35.6 119.5c-25.3-3.2-37.3 1.5-42.8 7.7-6 6.8-6.8 18.5-2.9 34.1 5.7 22.6 20.1 48.6 28.7 64 3.6 6.4 6.4 13.1 10 19.4 5.5-11.7 6.6-23.5 6-35.5-.7-15-4.2-30.3-3.7-45.8l.4-7.4c1.2-14.3 4.1-24.6 4.2-36.5z"]
}, i3 = {
  icon: [640, 512, [], "f395", "M349.9 236.3l-66.1 0 0-59.4 66.1 0 0 59.4zm0-204.3l-66.1 0 0 60.7 66.1 0 0-60.7zm78.2 144.8l-66.1 0 0 59.4 66.1 0 0-59.4zM271.8 104.7l-66.1 0 0 60.1 66.1 0 0-60.1zm78.1 0l-66.1 0 0 60.1 66.1 0 0-60.1zm276.8 100c-14.4-9.7-47.6-13.2-73.1-8.4-3.3-24-16.7-44.9-41.1-63.7l-14-9.3-9.3 14c-18.4 27.8-23.4 73.6-3.7 103.8-8.7 4.7-25.8 11.1-48.4 10.7l-434.7 0c-8.7 50.8 5.8 116.8 44 162.1 37.1 43.9 92.7 66.2 165.4 66.2 157.4 0 273.9-72.5 328.4-204.2 21.4 .4 67.6 .1 91.3-45.2 1.5-2.5 6.6-13.2 8.5-17.1l-13.3-8.9zM115.6 176.8l-66 0 0 59.4 66.1 0 0-59.4-.1 0zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm-78.1-72.1l-66.1 0 0 60.1 66.1 0 0-60.1z"]
}, a3 = {
  icon: [448, 512, [], "f841", "M439.6 236.1L244 40.5C238.6 35 231.2 32 223.6 32s-15 3-20.4 8.4l-40.7 40.6 51.5 51.5c27.1-9.1 52.7 16.8 43.4 43.7l49.7 49.7c34.2-11.8 61.2 31 35.5 56.7-26.5 26.5-70.2-2.9-56-37.3l-46.3-46.3 0 121.9c25.3 12.5 22.3 41.8 9.1 55-6.4 6.4-15.2 10.1-24.3 10.1s-17.8-3.6-24.3-10.1c-17.6-17.6-11.1-46.9 11.2-56l0-123c-20.8-8.5-24.6-30.7-18.6-45L142.6 101 8.5 235.1C3 240.6 0 247.9 0 255.5s3 15 8.5 20.4L204.1 471.6c5.4 5.4 12.7 8.4 20.4 8.4s15-3 20.4-8.4L439.6 276.9c5.4-5.4 8.4-12.8 8.4-20.4s-3-15-8.4-20.4z"]
}, r3 = {
  icon: [448, 512, [62447, "slack-hash"], "f198", "M94.1 315.1c0 25.9-21.2 47.1-47.1 47.1S0 341 0 315.1 21.2 268 47.1 268l47.1 0 0 47.1zm23.7 0c0-25.9 21.2-47.1 47.1-47.1S212 289.2 212 315.1l0 117.8c0 25.9-21.2 47.1-47.1 47.1s-47.1-21.2-47.1-47.1l0-117.8zm47.1-189c-25.9 0-47.1-21.2-47.1-47.1S139 32 164.9 32 212 53.2 212 79.1l0 47.1-47.1 0zm0 23.7c25.9 0 47.1 21.2 47.1 47.1S190.8 244 164.9 244L47.1 244C21.2 244 0 222.8 0 196.9s21.2-47.1 47.1-47.1l117.8 0zm189 47.1c0-25.9 21.2-47.1 47.1-47.1S448 171 448 196.9 426.8 244 400.9 244l-47.1 0 0-47.1zm-23.7 0c0 25.9-21.2 47.1-47.1 47.1S236 222.8 236 196.9l0-117.8C236 53.2 257.2 32 283.1 32s47.1 21.2 47.1 47.1l0 117.8zm-47.1 189c25.9 0 47.1 21.2 47.1 47.1S309 480 283.1 480 236 458.8 236 432.9l0-47.1 47.1 0zm0-23.7c-25.9 0-47.1-21.2-47.1-47.1S257.2 268 283.1 268l117.8 0c25.9 0 47.1 21.2 47.1 47.1s-21.2 47.1-47.1 47.1l-117.8 0z"]
}, l3 = {
  icon: [640, 512, [], "f17b", "M131.2 61.9c5.3-.5 10.6 .6 15.3 3s8.6 6.2 11.3 10.8c17 29.5 34.2 58.9 51.2 88.4 3.5-1.4 7-2.7 10.5-3.9 31.3-10.9 64.2-16.6 97.4-16.9 1 0 2.1 0 3.2 0 38.1 0 76.2 7 111.6 21.1L483 75.7c1.8-3.2 4.3-6 7.2-8.2s6.2-3.9 9.8-4.8c3.1-.8 6.4-1.1 9.6-.8 4.2 .4 8.3 1.7 11.9 3.8 4 2.4 7.3 5.7 9.7 9.7 2 3.4 3.3 7.2 3.8 11.2s.1 8-1.2 11.7c-.6 1.9-1.4 3.7-2.4 5.5l-49.7 85.8c19.5 12.2 37.6 26.5 53.9 42.8 12.3 12.2 23.5 25.4 33.5 39.5 8.2 11.5 15.6 23.6 22.2 36.2 17.5 33.6 28.6 70.5 32.7 108.1l-608 0c4.1-37.7 15.2-74.5 32.7-108.1 14.5-27.9 33.4-53.5 55.7-75.7 16.5-16.4 34.7-30.9 54.5-43.1l-49.5-85.4c-3.7-6.4-4.7-14.1-2.8-21.2 1.9-7.1 6.4-13.1 12.7-16.8 3.6-2.2 7.7-3.5 11.9-3.8zm67.3 215.8c-12.2-8.1-30.1-2.5-40.1 12.5s-8.2 33.8 3.9 41.9 30.1 2.5 40.1-12.5 8.2-33.8-3.9-41.9zm283.6 12.5c-10-15-27.9-20.6-40.1-12.5s-13.9 26.9-3.9 41.9c10 15 27.9 20.6 40.1 12.5s13.9-26.9 3.9-41.9z"]
}, c3 = {
  icon: [512, 512, [], "f41b", "M418.2 177.2c-5.4-1.8-10.8-3.5-16.2-5.1 .9-3.7 1.7-7.4 2.5-11.1 12.3-59.6 4.2-107.5-23.1-123.3-26.3-15.1-69.2 .6-112.6 38.4-4.3 3.7-8.5 7.6-12.5 11.5-2.7-2.6-5.5-5.2-8.3-7.7-45.5-40.4-91.1-57.4-118.4-41.5-26.2 15.2-34 60.3-23 116.7 1.1 5.6 2.3 11.1 3.7 16.7-6.4 1.8-12.7 3.8-18.6 5.9-53.4 18.5-91.7 47.7-91.7 77.9 0 31.2 40.8 62.5 96.3 81.5 4.5 1.5 9 3 13.6 4.3-1.5 6-2.8 11.9-4 18-10.5 55.5-2.3 99.5 23.9 114.6 27 15.6 72.4-.4 116.6-39.1 3.5-3.1 7-6.3 10.5-9.7 4.4 4.3 9 8.4 13.6 12.4 42.8 36.8 85.1 51.7 111.2 36.6 27-15.6 35.8-62.9 24.4-120.5-.9-4.4-1.9-8.9-3-13.5 3.2-.9 6.3-1.9 9.4-2.9 57.7-19.1 99.5-50 99.5-81.7 0-30.3-39.4-59.7-93.8-78.4zM282.9 92.3c37.2-32.4 71.9-45.1 87.7-36 16.9 9.7 23.4 48.9 12.8 100.4-.7 3.4-1.4 6.7-2.3 10-22.2-5-44.7-8.6-67.3-10.6-13-18.6-27.2-36.4-42.6-53.1 3.9-3.7 7.7-7.2 11.7-10.7zM167.2 307.5c5.1 8.7 10.3 17.4 15.8 25.9-15.6-1.7-31.1-4.2-46.4-7.5 4.4-14.4 9.9-29.3 16.3-44.5 4.6 8.8 9.3 17.5 14.3 26.1zM136.9 187.2c14.4-3.2 29.7-5.8 45.6-7.8-5.3 8.3-10.5 16.8-15.4 25.4-4.9 8.5-9.7 17.2-14.2 26-6.3-14.9-11.6-29.5-16-43.6zm27.4 68.9c6.6-13.8 13.8-27.3 21.4-40.6s15.8-26.2 24.4-38.9c15-1.1 30.3-1.7 45.9-1.7s31 .6 45.9 1.7c8.5 12.6 16.6 25.5 24.3 38.7s14.9 26.7 21.7 40.4c-6.7 13.8-13.9 27.4-21.6 40.8-7.6 13.3-15.7 26.2-24.2 39-14.9 1.1-30.4 1.6-46.1 1.6s-30.9-.5-45.6-1.4c-8.7-12.7-16.9-25.7-24.6-39s-14.8-26.8-21.5-40.6zm180.6 51.2c5.1-8.8 9.9-17.7 14.6-26.7 6.4 14.5 12 29.2 16.9 44.3-15.5 3.5-31.2 6.2-47 8 5.4-8.4 10.5-17 15.5-25.6zm14.4-76.5c-4.7-8.8-9.5-17.6-14.5-26.2-4.9-8.5-10-16.9-15.3-25.2 16.1 2 31.5 4.7 45.9 8-4.6 14.8-10 29.2-16.1 43.4zM256.2 118.3c10.5 11.4 20.4 23.4 29.6 35.8-19.8-.9-39.7-.9-59.5 0 9.8-12.9 19.9-24.9 29.9-35.8zM140.2 57c16.8-9.8 54.1 4.2 93.4 39 2.5 2.2 5 4.6 7.6 7-15.5 16.7-29.8 34.5-42.9 53.1-22.6 2-45 5.5-67.2 10.4-1.3-5.1-2.4-10.3-3.5-15.5-9.4-48.4-3.2-84.9 12.6-94zM115.7 320.6c-4.2-1.2-8.3-2.5-12.4-3.9-21.3-6.7-45.5-17.3-63-31.2-10.1-7-16.9-17.8-18.8-29.9 0-18.3 31.6-41.7 77.2-57.6 5.7-2 11.5-3.8 17.3-5.5 6.8 21.7 15 43 24.5 63.6-9.6 20.9-17.9 42.5-24.8 64.5zm116.6 98c-16.5 15.1-35.6 27.1-56.4 35.3-11.1 5.3-23.9 5.8-35.3 1.3-15.9-9.2-22.5-44.5-13.5-92 1.1-5.6 2.3-11.2 3.7-16.7 22.4 4.8 45 8.1 67.9 9.8 13.2 18.7 27.7 36.6 43.2 53.4-3.2 3.1-6.4 6.1-9.6 8.9zm24.5-24.3c-10.2-11-20.4-23.2-30.3-36.3 9.6 .4 19.5 .6 29.5 .6 10.3 0 20.4-.2 30.4-.7-9.2 12.7-19.1 24.8-29.6 36.4zm130.7 30c-.9 12.2-6.9 23.6-16.5 31.3-15.9 9.2-49.8-2.8-86.4-34.2-4.2-3.6-8.4-7.5-12.7-11.5 15.3-16.9 29.4-34.8 42.2-53.6 22.9-1.9 45.7-5.4 68.2-10.5 1 4.1 1.9 8.2 2.7 12.2 4.9 21.6 5.7 44.1 2.5 66.3zm18.2-107.5c-2.8 .9-5.6 1.8-8.5 2.6-7-21.8-15.6-43.1-25.5-63.8 9.6-20.4 17.7-41.4 24.5-62.9 5.2 1.5 10.2 3.1 15 4.7 46.6 16 79.3 39.8 79.3 58 0 19.6-34.9 44.9-84.8 61.4zM256 301.8a45.8 45.8 0 1 0 0-91.6 45.8 45.8 0 1 0 0 91.6z"]
}, u3 = {
  icon: [512, 512, [], "f19a", "M61.7 169.4l101.5 278c-71-34.4-119.9-107.2-119.9-191.4 0-30.9 6.6-60.1 18.4-86.6zm337.9 75.9c0-26.3-9.4-44.5-17.5-58.7-10.8-17.5-20.9-32.4-20.9-49.9 0-19.6 14.8-37.8 35.7-37.8 .9 0 1.8 .1 2.8 .2-37.9-34.7-88.3-55.9-143.7-55.9-74.3 0-139.7 38.1-177.8 95.9 5 .2 9.7 .3 13.7 .3 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l77.5 230.4 46.6-139.6-33.1-90.8c-11.5-.7-22.3-2-22.3-2-11.5-.7-10.1-18.2 1.3-17.5 0 0 35.1 2.7 56 2.7 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l76.9 228.7 21.2-70.9c9-29.4 16-50.5 16-68.7zM259.7 274.6L195.9 460.1c19.1 5.6 39.2 8.7 60.1 8.7 24.8 0 48.5-4.3 70.6-12.1-.6-.9-1.1-1.9-1.5-2.9L259.7 274.6zm183-120.7c.9 6.8 1.4 14 1.4 21.9 0 21.6-4 45.8-16.2 76.2l-65 187.9c63.3-36.9 105.8-105.4 105.8-183.9 0-37-9.4-71.8-26-102.1zM8 256a248 248 0 1 1 496 0 248 248 0 1 1 -496 0zm484.6 0a236.6 236.6 0 1 0 -473.2 0 236.6 236.6 0 1 0 473.2 0z"]
}, d3 = {
  icon: [448, 512, [], "f17c", "M220.9 123.3c1 .5 1.8 1.7 3 1.7 1.1 0 2.8-.4 2.9-1.5 .2-1.4-1.9-2.3-3.2-2.9-1.7-.7-3.9-1-5.5-.1-.4 .2-.8 .7-.6 1.1 .3 1.3 2.3 1.1 3.4 1.7zM199 125c1.2 0 2-1.2 3-1.7 1.1-.6 3.1-.4 3.5-1.6 .2-.4-.2-.9-.6-1.1-1.6-.9-3.8-.6-5.5 .1-1.3 .6-3.4 1.5-3.2 2.9 .1 1 1.8 1.5 2.8 1.4zM420 403.8c-3.6-4-5.3-11.6-7.2-19.7-1.8-8.1-3.9-16.8-10.5-22.4-1.3-1.1-2.6-2.1-4-2.9-1.3-.8-2.7-1.5-4.1-2 9.2-27.3 5.6-54.5-3.7-79.1-11.4-30.1-31.3-56.4-46.5-74.4-17.1-21.5-33.7-41.9-33.4-72 .5-45.9 5.1-131.2-75.8-131.3-102.4-.2-76.8 103.4-77.9 135.2-1.7 23.4-6.4 41.8-22.5 64.7-18.9 22.5-45.5 58.8-58.1 96.7-6 17.9-8.8 36.1-6.2 53.3-6.5 5.8-11.4 14.7-16.6 20.2-4.2 4.3-10.3 5.9-17 8.3s-14 6-18.5 14.5c-2.1 3.9-2.8 8.1-2.8 12.4 0 3.9 .6 7.9 1.2 11.8 1.2 8.1 2.5 15.7 .8 20.8-5.2 14.4-5.9 24.4-2.2 31.7 3.8 7.3 11.4 10.5 20.1 12.3 17.3 3.6 40.8 2.7 59.3 12.5 19.8 10.4 39.9 14.1 55.9 10.4 11.6-2.6 21.1-9.6 25.9-20.2 12.5-.1 26.3-5.4 48.3-6.6 14.9-1.2 33.6 5.3 55.1 4.1 .6 2.3 1.4 4.6 2.5 6.7l0 .1c8.3 16.7 23.8 24.3 40.3 23 16.6-1.3 34.1-11 48.3-27.9 13.6-16.4 36-23.2 50.9-32.2 7.4-4.5 13.4-10.1 13.9-18.3 .4-8.2-4.4-17.3-15.5-29.7zM223.8 87.3c9.8-22.2 34.2-21.8 44-.4 6.5 14.2 3.6 30.9-4.3 40.4-1.6-.8-5.9-2.6-12.6-4.9 1.1-1.2 3.1-2.7 3.9-4.6 4.8-11.8-.2-27-9.1-27.3-7.3-.5-13.9 10.8-11.8 23-4.1-2-9.4-3.5-13-4.4-1-6.9-.3-14.6 2.9-21.8zM183.1 75.8c10.1 0 20.8 14.2 19.1 33.5-3.5 1-7.1 2.5-10.2 4.6 1.2-8.9-3.3-20.1-9.6-19.6-8.4 .7-9.8 21.2-1.8 28.1 1 .8 1.9-.2-5.9 5.5-15.6-14.6-10.5-52.1 8.4-52.1zm-13.6 60.7c6.2-4.6 13.6-10 14.1-10.5 4.7-4.4 13.5-14.2 27.9-14.2 7.1 0 15.6 2.3 25.9 8.9 6.3 4.1 11.3 4.4 22.6 9.3 8.4 3.5 13.7 9.7 10.5 18.2-2.6 7.1-11 14.4-22.7 18.1-11.1 3.6-19.8 16-38.2 14.9-3.9-.2-7-1-9.6-2.1-8-3.5-12.2-10.4-20-15-8.6-4.8-13.2-10.4-14.7-15.3-1.4-4.9 0-9 4.2-12.3zm3.3 334c-2.7 35.1-43.9 34.4-75.3 18-29.9-15.8-68.6-6.5-76.5-21.9-2.4-4.7-2.4-12.7 2.6-26.4l0-.2c2.4-7.6 .6-16-.6-23.9-1.2-7.8-1.8-15 .9-20 3.5-6.7 8.5-9.1 14.8-11.3 10.3-3.7 11.8-3.4 19.6-9.9 5.5-5.7 9.5-12.9 14.3-18 5.1-5.5 10-8.1 17.7-6.9 8.1 1.2 15.1 6.8 21.9 16l19.6 35.6c9.5 19.9 43.1 48.4 41 68.9zm-1.4-25.9c-4.1-6.6-9.6-13.6-14.4-19.6 7.1 0 14.2-2.2 16.7-8.9 2.3-6.2 0-14.9-7.4-24.9-13.5-18.2-38.3-32.5-38.3-32.5-13.5-8.4-21.1-18.7-24.6-29.9s-3-23.3-.3-35.2c5.2-22.9 18.6-45.2 27.2-59.2 2.3-1.7 .8 3.2-8.7 20.8-8.5 16.1-24.4 53.3-2.6 82.4 .6-20.7 5.5-41.8 13.8-61.5 12-27.4 37.3-74.9 39.3-112.7 1.1 .8 4.6 3.2 6.2 4.1 4.6 2.7 8.1 6.7 12.6 10.3 12.4 10 28.5 9.2 42.4 1.2 6.2-3.5 11.2-7.5 15.9-9 9.9-3.1 17.8-8.6 22.3-15 7.7 30.4 25.7 74.3 37.2 95.7 6.1 11.4 18.3 35.5 23.6 64.6 3.3-.1 7 .4 10.9 1.4 13.8-35.7-11.7-74.2-23.3-84.9-4.7-4.6-4.9-6.6-2.6-6.5 12.6 11.2 29.2 33.7 35.2 59 2.8 11.6 3.3 23.7 .4 35.7 16.4 6.8 35.9 17.9 30.7 34.8-2.2-.1-3.2 0-4.2 0 3.2-10.1-3.9-17.6-22.8-26.1-19.6-8.6-36-8.6-38.3 12.5-12.1 4.2-18.3 14.7-21.4 27.3-2.8 11.2-3.6 24.7-4.4 39.9-.5 7.7-3.6 18-6.8 29-32.1 22.9-76.7 32.9-114.3 7.2zm257.4-11.5c-.9 16.8-41.2 19.9-63.2 46.5-13.2 15.7-29.4 24.4-43.6 25.5s-26.5-4.8-33.7-19.3c-4.7-11.1-2.4-23.1 1.1-36.3 3.7-14.2 9.2-28.8 9.9-40.6 .8-15.2 1.7-28.5 4.2-38.7 2.6-10.3 6.6-17.2 13.7-21.1 .3-.2 .7-.3 1-.5 .8 13.2 7.3 26.6 18.8 29.5 12.6 3.3 30.7-7.5 38.4-16.3 9-.3 15.7-.9 22.6 5.1 9.9 8.5 7.1 30.3 17.1 41.6 10.6 11.6 14 19.5 13.7 24.6zM173.4 148.7c2 1.9 4.7 4.5 8 7.1 6.6 5.2 15.8 10.6 27.3 10.6 11.6 0 22.5-5.9 31.8-10.8 4.9-2.6 10.9-7 14.8-10.4s5.9-6.3 3.1-6.6-2.6 2.6-6 5.1c-4.4 3.2-9.7 7.4-13.9 9.8-7.4 4.2-19.5 10.2-29.9 10.2s-18.7-4.8-24.9-9.7c-3.1-2.5-5.7-5-7.7-6.9-1.5-1.4-1.9-4.6-4.3-4.9-1.4-.1-1.8 3.7 1.7 6.5z"]
}, f3 = {
  icon: [384, 512, [], "f799", "M14 95.8C14 42.9 56.9 0 109.8 0L274.2 0c52.9 0 95.8 42.9 95.8 95.8 0 33.5-17.2 63-43.2 80.1 26 17.1 43.2 46.6 43.2 80.1 0 52.9-42.9 95.8-95.8 95.8l-2.1 0c-24.8 0-47.4-9.4-64.4-24.9l0 88.3c0 53.6-44 96.8-97.4 96.8-52.8 0-96.3-42.8-96.3-95.8 0-33.5 17.2-63 43.2-80.1-26-17.1-43.2-46.6-43.2-80.1s17.2-63 43.2-80.1C31.2 158.8 14 129.3 14 95.8zm162.3 95.8l-66.5 0c-35.6 0-64.4 28.8-64.4 64.4 0 35.4 28.6 64.2 64 64.4l66.9 0 0-128.8zM207.7 256c0 35.6 28.8 64.4 64.4 64.4l2.1 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-2.1 0c-35.6 0-64.4 28.8-64.4 64.4zm-97.9 95.8l-.4 0c-35.4 .2-64 29-64 64.4s29.2 64.4 64.9 64.4c36.3 0 66-29.4 66-65.5l0-63.4-66.5 0zm0-320.4c-35.6 0-64.4 28.8-64.4 64.4s28.8 64.4 64.4 64.4l66.5 0 0-128.8-66.5 0zm97.9 128.8l66.5 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-66.5 0 0 128.8z"]
}, h3 = {
  icon: [512, 512, [], "f7bc", "M341.5 285.6c33.7 0 82.3-6.9 82.3-47 .2-6.7 .9-1.8-20.9-96.2-4.6-19.1-8.7-27.8-42.3-44.6-26.1-13.3-82.9-35.4-99.7-35.4-15.7 0-20.2 20.2-38.9 20.2-18 0-31.3-15.1-48.1-15.1-16.1 0-26.7 11-34.8 33.6-27.5 77.6-26.3 74.3-26.1 78.3 0 24.8 97.6 106.1 228.5 106.1zM429 254.8c4.7 22 4.7 24.3 4.7 27.2 0 37.7-42.3 58.6-98 58.6-125.7 .1-235.9-73.6-235.9-122.3 0-6.8 1.4-13.5 4.1-19.7-45.2 2.3-103.8 10.3-103.8 62 0 84.7 200.6 189 359.5 189 121.8 0 152.5-55.1 152.5-98.6 0-34.2-29.6-73-82.9-96.2z"]
}, p3 = {
  icon: [448, 512, [], "f3e2", "M439.8 200.5c-7.7-30.9-22.3-54.2-53.4-54.2l-40.1 0 0 47.4c0 36.8-31.2 67.8-66.8 67.8l-106.8 0c-29.2 0-53.4 25-53.4 54.3l0 101.8c0 29 25.2 46 53.4 54.3 33.8 9.9 66.3 11.7 106.8 0 26.9-7.8 53.4-23.5 53.4-54.3l0-40.7-106.7 0 0-13.6 160.2 0c31.1 0 42.6-21.7 53.4-54.2 11.2-33.5 10.7-65.7 0-108.6zM286.2 444.7a20.4 20.4 0 1 1 0-40.7 20.4 20.4 0 1 1 0 40.7zM167.8 248.1l106.8 0c29.7 0 53.4-24.5 53.4-54.3l0-101.9c0-29-24.4-50.7-53.4-55.6-35.8-5.9-74.7-5.6-106.8 .1-45.2 8-53.4 24.7-53.4 55.6l0 40.7 106.9 0 0 13.6-147 0c-31.1 0-58.3 18.7-66.8 54.2-9.8 40.7-10.2 66.1 0 108.6 7.6 31.6 25.7 54.2 56.8 54.2l36.7 0 0-48.8c0-35.3 30.5-66.4 66.8-66.4zM161.2 64.7a20.4 20.4 0 1 1 0 40.8 20.4 20.4 0 1 1 0-40.8z"]
}, v3 = {
  icon: [512, 512, [], "e7d9", "M94.9 100.2c14.9 12.1 20.5 11.2 48.6 9.3L407.8 93.6c5.6 0 .9-5.6-.9-6.5L362.9 55.4c-8.4-6.5-19.6-14-41.1-12.1L65.9 61.9c-9.3 .9-11.2 5.6-7.5 9.3l36.4 28.9zm15.9 61.6l0 278.1c0 14.9 7.5 20.5 24.3 19.6l290.5-16.8c16.8-.9 18.7-11.2 18.7-23.3l0-276.2c0-12.1-4.7-18.7-15-17.7L125.7 143.1c-11.2 .9-14.9 6.5-14.9 18.7zm286.7 14.9c1.9 8.4 0 16.8-8.4 17.8l-14 2.8 0 205.3c-12.2 6.5-23.4 10.3-32.7 10.3-15 0-18.7-4.7-29.9-18.7l-91.5-143.7 0 139 29 6.5s0 16.8-23.4 16.8l-64.4 3.7c-1.9-3.7 0-13.1 6.5-14.9l16.8-4.7 0-183.8-23.3-1.9c-1.9-8.4 2.8-20.5 15.9-21.5l69.1-4.7 95.3 145.6 0-128.8-24.3-2.8c-1.9-10.3 5.6-17.7 14.9-18.7l64.5-3.8zM44.4 36.7L310.6 17.1c32.7-2.8 41.1-.9 61.6 14l85 59.7c14 10.3 18.7 13.1 18.7 24.3l0 327.6c0 20.5-7.5 32.7-33.6 34.5L133.2 495.8c-19.6 .9-29-1.9-39.2-14.9L31.4 399.7c-11.2-14.9-15.9-26.1-15.9-39.2l0-291.2c0-16.8 7.5-30.8 28.9-32.7z"]
}, m3 = {
  icon: [640, 512, [], "f83b", "M249.4 245.6l-26.4 0c.7-5.2 3.3-14.1 13.6-14.1 6.8 0 12 3.8 12.7 14.1zM386 231.8c-.5 0-14.1-1.8-14.1 20s13.6 20 14.1 20c13 0 14.1-13.5 14.1-20 0-21.8-13.7-20-14.1-20zM142.8 255.5c-1.1 .9-2 2-2.5 3.2s-.8 2.7-.7 4c0 4.8 2.1 6.1 3.3 7 4.7 3.7 15.1 2.1 20.9 1l0-16.9c-5.3-1.1-16.7-2-20.9 1.6zM640.5 232c0 87.6-80 154.4-165.4 136.4-18.4 33-70.7 70.8-132.2 41.6-41.2 96-177.9 92.2-213.8-5.2-119.7 23.9-178.8-138.4-75.3-199.3-34.8-79.4 22.6-173.6 114.3-173.6 19.1 0 37.9 4.4 55 12.9s32 20.7 43.6 35.8c20.7-21.4 49.4-34.8 81.1-34.8 42.3 0 79 23.5 98.8 58.6 92.8-40.7 193.8 28.2 193.8 127.5zM120.9 263.8c0-11.8-11.7-15.2-17.9-17.2-5.3-2.1-13.4-3.5-13.4-8.9 0-9.5 17-6.7 25.2-2.1 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-12.3-7.6-40.7-8.5-40.7 12.7 0 12.5 11.5 15.4 17.9 17.2 4.7 1.6 13.2 3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.3-.5-.2-1.4-.7-1.6 .7l-2.4 7.5c-.5 .9 .2 1.2 .2 1.4 1.8 1.4 10.3 6.6 22.8 6.6 13.2 0 21.4-7.1 21.4-18.1l0 0zm32-42.6c-10.1 0-18.7 3.2-21.4 5.2-.1 .1-.2 .2-.3 .3s-.1 .2-.1 .4 0 .3 0 .4 .1 .3 .2 .4l2.6 7.1c.1 .2 .2 .5 .5 .6s.5 .2 .7 .1c.6 0 6.8-4 16.9-4 4 0 7.1 .7 9.2 2.4 3.6 2.8 3.1 8.3 3.1 10.6-4.8-.3-19.1-3.4-29.4 3.8-2.3 1.6-4.3 3.8-5.5 6.3s-1.9 5.4-1.8 8.2c0 5.9 1.5 10.4 6.6 14.4 12.2 8.2 36.3 2 38.1 1.4 1.6-.3 3.5-.7 3.5-1.9l0-33.9c0-4.6 .3-21.6-22.8-21.6l0 .1zm46.6-21c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.8 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 79c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.9 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l-.1-79zm55.7 28.9c-2.1-2.3-6.8-7.5-17.6-7.5-3.5 0-14.2 .2-20.7 8.9-6.4 7.6-6.6 18.1-6.6 21.4 0 3.1 .2 14.3 7.1 21.2 2.6 2.9 9.1 8.2 22.8 8.2 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.3-6.8c-.1-.3-.3-.5-.6-.6s-.5-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.8-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.3 0 2.1-14.7-6.1-24.2l0 0zm36.7 52.7c13.2 0 21.4-7.1 21.4-18.1 0-11.8-11.7-15.2-17.9-17.2-4.1-1.7-13.4-3.4-13.4-8.9 0-3.8 3.3-6.4 8.5-6.4 5.8 .1 11.5 1.6 16.7 4.2 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-7.9-4.9-16.7-4.9-20.2-4.9-12 0-20.5 7.3-20.5 17.6 0 12.5 11.5 15.4 17.9 17.2 6.1 2 13.2 3.3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.4-.1-.1-.3-.2-.5-.2s-.4 0-.5 .1-.3 .2-.4 .3-.2 .3-.2 .5l-2.3 7.5c-.5 .9 .2 1.2 .2 1.4 1.7 1.4 10.3 6.6 22.8 6.6l0 0zM357.6 224c0-.7-.2-1.2-1.2-1.2l-11.8 0c0-.1 .9-8.9 4.5-12.5 4.2-4.2 11.8-1.6 12-1.6 1.2 .5 1.4 0 1.6-.5l2.8-7.8c.7-.9 0-1.2-.2-1.4-5.1-2-17.4-2.9-24.5 4.2-5.5 5.5-7 13.9-8 19.5l-8.5 0c-.3 0-.6 .2-.8 .4s-.3 .5-.4 .8l-1.4 7.8c0 .7 .2 1.2 1.2 1.2l8.2 0c-8.5 47.9-8.7 50.2-10.3 55.5-1.1 3.6-3.3 6.9-5.9 7.8-.1 0-3.9 1.7-9.6-.2 0 0-.9-.5-1.4 .7-.2 .7-2.6 6.8-2.8 7.5s0 1.4 .5 1.4c5.1 2 13 1.8 17.9 0 6.3-2.3 9.7-7.9 11.5-12.9 2.8-7.7 2.8-9.8 11.8-59.7l12.2 0c.3 0 .6-.2 .8-.4s.3-.5 .4-.8l1.4-7.8zM411 240c-.6-1.7-5.1-18.1-25.2-18.1-15.2 0-23 10-25.2 18.1-1 3-3.2 14 0 23.5 .1 .3 4.4 18.1 25.2 18.1 15 0 22.9-9.6 25.2-18.1 3.2-9.6 1-20.5 0-23.5zm45.4-16.7c-5-1.7-16.6-1.9-22.1 5.4l0-4.5c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.4 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 55.3c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.6 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l0-27.8c0-2.9 .1-11.4 4.5-15.1 4.9-4.9 12-3.4 13.4-3.1 .3 0 .6-.1 .8-.3s.4-.4 .6-.7c1.2-2.6 2.2-5.3 3.1-8 .1-.3 .1-.5 0-.8s-.3-.5-.5-.6l0 0zm46.8 54.1l-2.1-7.3c-.5-1.2-1.4-.7-1.4-.7-4.2 1.8-10.1 1.9-11.3 1.9-4.6 0-17.2-1.1-17.2-19.8 0-6.2 1.8-19.8 16.5-19.8 3.9-.1 7.8 .5 11.5 1.6 0 0 .9 .5 1.2-.7 .9-2.6 1.6-4.5 2.6-7.5 .2-.9-.5-1.2-.7-1.2-11.6-3.9-22.3-2.5-27.8 0-1.6 .7-16.2 6.5-16.2 27.5 0 2.9-.6 30.1 28.9 30.1 5.3 0 10.6-1 15.5-2.8 .2-.2 .4-.4 .5-.6s.1-.5 0-.8l0 0zm53.9-39.5c-.8-3-5.4-16.2-22.3-16.2-16 0-23.5 10.1-25.6 18.6-1.2 3.8-1.7 7.8-1.7 11.8 0 25.9 18.8 29.4 29.9 29.4 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.4-6.8c-.1-.3-.3-.5-.6-.6s-.6-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.9-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.2 0 .9-7.1-1.4-15.5l0 0zm-23.3-6.4c-10.3 0-13 9-13.6 14.1l26.4 0c-.9-11.9-7.6-14.1-12.7-14.1l0 0z"]
}, g3 = {
  icon: [512, 512, [], "e07a", "M508.5 249.8l-21.8-13.5c-.2-2-.3-3.9-.5-5.9l18.7-17.5c.9-.9 1.6-1.9 2-3.1s.5-2.5 .2-3.7-.8-2.4-1.6-3.3-1.8-1.7-3-2.1l-24-9c-.5-1.9-1.1-3.8-1.7-5.6l15-20.8c.7-1 1.2-2.2 1.3-3.4s0-2.5-.5-3.7-1.2-2.2-2.2-2.9-2.1-1.3-3.4-1.5l-25.4-4.2c-.9-1.7-1.8-3.4-2.7-5.2l10.7-23.4c.5-1.1 .7-2.4 .6-3.6s-.5-2.4-1.2-3.5-1.6-1.9-2.8-2.5-2.4-.8-3.6-.8l-25.8 .9c-1.2-1.5-2.4-2.9-3.6-4.4L439 81.8c.3-1.2 .3-2.5-.1-3.7s-1-2.3-1.9-3.2-2-1.5-3.2-1.9-2.5-.4-3.7-.1L405 78.9c-1.4-1.2-2.9-2.4-4.4-3.6l.9-25.8c.1-1.3-.2-2.5-.8-3.6s-1.4-2.1-2.5-2.8-2.2-1.1-3.5-1.2-2.5 .1-3.7 .6L367.7 53.2c-1.7-.9-3.4-1.8-5.1-2.7l-4.2-25.4c-.2-1.2-.7-2.4-1.5-3.4s-1.8-1.7-2.9-2.2-2.4-.7-3.7-.5-2.4 .6-3.4 1.3L326 35.3c-1.9-.6-3.8-1.1-5.6-1.7l-9-24c-.4-1.2-1.2-2.2-2.1-3s-2.1-1.4-3.3-1.6-2.5-.2-3.7 .2-2.3 1.1-3.1 2L281.6 25.9c-2-.2-3.9-.4-5.9-.5L262.3 3.5c-.7-1.1-1.6-1.9-2.7-2.6s-2.3-.9-3.6-.9-2.5 .3-3.6 .9-2 1.5-2.7 2.6L236.2 25.3c-2 .2-3.9 .3-5.9 .6L212.9 7.1c-.9-.9-1.9-1.6-3.1-2s-2.5-.5-3.7-.2-2.4 .8-3.3 1.6-1.7 1.8-2.1 3l-9 24c-1.9 .6-3.8 1.1-5.7 1.7l-20.8-15c-1-.7-2.2-1.2-3.4-1.3s-2.5 0-3.7 .5-2.2 1.2-2.9 2.2-1.3 2.1-1.5 3.4l-4.2 25.4c-1.7 .9-3.4 1.8-5.2 2.7L120.9 42.6c-1.1-.5-2.4-.7-3.7-.6s-2.5 .5-3.5 1.2-1.9 1.7-2.5 2.8-.8 2.4-.8 3.6l.9 25.8c-1.5 1.2-3 2.4-4.4 3.6L81.8 73c-1.2-.3-2.5-.3-3.7 .1s-2.3 1-3.2 1.9-1.5 2-1.9 3.2-.4 2.5-.1 3.7L78.9 107c-1.2 1.4-2.4 2.9-3.6 4.4l-25.8-.9c-1.3 0-2.5 .2-3.6 .8s-2.1 1.4-2.8 2.4-1.1 2.2-1.2 3.5 .1 2.5 .6 3.6l10.7 23.4c-.9 1.7-1.8 3.4-2.7 5.2l-25.4 4.1c-1.2 .2-2.4 .7-3.4 1.5s-1.7 1.8-2.2 2.9-.7 2.4-.5 3.7 .6 2.4 1.3 3.4l15 20.8c-.6 1.9-1.1 3.8-1.7 5.7l-24 9c-1.2 .4-2.2 1.2-3 2.1s-1.4 2.1-1.6 3.3-.2 2.5 .2 3.7 1.1 2.3 2 3.1l18.7 17.5c-.2 2-.4 3.9-.6 5.9L3.5 249.8c-1.1 .7-1.9 1.6-2.6 2.7s-.9 2.3-.9 3.6 .3 2.5 .9 3.6 1.5 2 2.6 2.7l21.8 13.5c.2 2 .3 3.9 .6 5.9L7.1 299.1c-.9 .9-1.6 1.9-2 3.1s-.5 2.5-.2 3.7 .8 2.4 1.6 3.3 1.8 1.7 3 2.1l24 9c.6 1.9 1.1 3.8 1.7 5.6l-15 20.8c-.7 1-1.2 2.2-1.3 3.4s0 2.5 .5 3.7 1.2 2.2 2.2 2.9 2.1 1.3 3.4 1.5l25.4 4.2c.9 1.7 1.8 3.4 2.7 5.1L42.6 391.1c-.5 1.1-.7 2.4-.6 3.6s.5 2.5 1.2 3.5c.7 1.1 1.6 1.9 2.7 2.5s2.4 .8 3.6 .8l25.8-.9c1.2 1.5 2.4 2.9 3.6 4.4L73 430.2c-.3 1.2-.3 2.5 .1 3.7s1 2.3 1.9 3.2 2 1.5 3.2 1.9 2.5 .4 3.7 .1l25.2-5.9c1.5 1.2 2.9 2.4 4.4 3.6l-.9 25.8c0 1.3 .2 2.5 .8 3.6s1.4 2.1 2.5 2.8 2.2 1.1 3.5 1.2 2.5-.1 3.6-.6l23.4-10.7c1.7 .9 3.4 1.8 5.1 2.7l4.2 25.4c.2 1.2 .7 2.4 1.5 3.4s1.8 1.8 2.9 2.2 2.4 .7 3.7 .5 2.4-.6 3.4-1.3l20.8-15c1.9 .6 3.8 1.1 5.6 1.7l9 24c.4 1.2 1.2 2.2 2.1 3s2.1 1.4 3.3 1.6 2.5 .2 3.7-.2 2.3-1.1 3.1-2l17.5-18.7c2 .2 3.9 .4 5.9 .6l13.5 21.8c.7 1.1 1.6 1.9 2.7 2.6s2.3 .9 3.6 .9 2.5-.3 3.6-.9 2-1.5 2.7-2.6l13.5-21.8c2-.2 3.9-.3 5.9-.6l17.5 18.7c.9 .9 1.9 1.6 3.1 2s2.5 .5 3.7 .2 2.4-.8 3.3-1.6 1.7-1.8 2.1-3l9-24c1.9-.6 3.8-1.1 5.6-1.7l20.8 15c1 .7 2.2 1.2 3.4 1.3s2.5 0 3.7-.5 2.2-1.2 2.9-2.2 1.3-2.1 1.5-3.4l4.2-25.4c1.7-.9 3.4-1.8 5.1-2.7l23.4 10.7c1.1 .5 2.4 .7 3.6 .6s2.4-.5 3.5-1.2 1.9-1.6 2.5-2.8 .8-2.4 .8-3.6l-.9-25.8c1.5-1.2 2.9-2.4 4.4-3.6l25.2 5.9c1.2 .3 2.5 .3 3.7-.1s2.3-1 3.2-1.9 1.5-2 1.9-3.2 .4-2.5 .1-3.7L433.1 405c1.2-1.4 2.4-2.9 3.6-4.4l25.8 .9c1.3 .1 2.5-.2 3.6-.8s2.1-1.4 2.8-2.5c.7-1 1.1-2.2 1.2-3.5s-.1-2.5-.6-3.6l-10.7-23.4c.9-1.7 1.8-3.4 2.7-5.1l25.4-4.2c1.2-.2 2.4-.7 3.4-1.5s1.8-1.8 2.2-2.9 .7-2.4 .5-3.7-.6-2.4-1.3-3.4l-15-20.8c.6-1.9 1.1-3.8 1.7-5.6l24-9c1.2-.4 2.2-1.2 3-2.1s1.4-2.1 1.6-3.3 .2-2.5-.2-3.7-1.1-2.3-2-3.1l-18.7-17.5c.2-1.9 .4-3.9 .6-5.9l21.8-13.5c1.1-.7 1.9-1.6 2.6-2.7s.9-2.3 .9-3.6-.3-2.5-.9-3.6-1.5-2-2.6-2.7l0 0zm-151 129.1c-3.6-.8-7.4-.1-10.5 1.9s-5.3 5.2-6 8.8l-7.6 35.7c-24.6 11.1-51.3 16.8-78.3 16.7s-53.6-6.1-78.1-17.4l-7.6-35.7c-.4-1.8-1.1-3.5-2.1-5s-2.4-2.8-3.9-3.8-3.2-1.7-5-2-3.6-.3-5.4 .1l-31.5 6.8c-5.8-6-11.3-12.5-16.3-19.2l153.2 0c1.7 0 2.9-.3 2.9-1.9l0-54.2c0-1.6-1.2-1.9-2.9-1.9l-44.8 0 0-34.4 48.5 0c4.4 0 23.7 1.3 29.8 25.9 1.9 7.5 6.2 32.1 9.1 40 2.9 8.8 14.6 26.5 27.1 26.5l79 0c-5.3 7.1-11.1 13.8-17.3 20.1l-32.1-6.9zm25.8 34.5c0 3-.9 6-2.6 8.5s-4 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .8-8.8 3.1-5.2 5.6-6.9 5.4-2.6 8.5-2.6l.4 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zm-225.6-.7c0 3-.9 6-2.6 8.5s-4.1 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .9-8.8 3.1-5.2 5.6-6.8 5.4-2.6 8.5-2.6l.5 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zM69.6 234.2l32.8-14.6c1.7-.7 3.2-1.8 4.4-3.1s2.2-2.9 2.9-4.6 1-3.5 .9-5.3-.5-3.6-1.2-5.3l-6.8-15.2 26.6 0 0 119.7-53.6 0c-6.6-23.2-8.7-47.6-6.1-71.6zM58.3 198.1c0-2 .4-4 1.2-5.8s1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.5 0c3 .1 5.9 1 8.3 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4.1-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4l0 0zm155.2 24.5l0-35.3 63.3 0c3.3 0 23.1 3.8 23.1 18.6 0 12.3-15.2 16.7-27.7 16.7l-58.7 0zM399 306.7c-9.8 1.1-20.6-4.1-22-10.1-5.8-32.5-15.4-39.4-30.6-51.4 18.9-12 38.5-29.6 38.5-53.3 0-25.5-17.5-41.6-29.4-49.5-16.8-11-35.3-13.2-40.3-13.2l-198.9 0c27.5-30.7 64.4-51.5 104.9-59.2l23.5 24.6c1.3 1.3 2.8 2.4 4.4 3.1s3.5 1.1 5.3 1.2 3.6-.3 5.3-.9 3.2-1.7 4.6-2.9l26.3-25c26.8 5 52.1 15.8 74.3 31.6s40.6 36.2 54.1 59.9l-18 40.6c-1.5 3.4-1.5 7.2-.2 10.6s3.9 6.2 7.3 7.7l34.6 15.3c1.1 10.8 1.2 21.7 .4 32.5l-19.3 0c-1.9 0-2.7 1.3-2.7 3.1l0 8.8c0 20.8-11.7 25.3-22 26.5zM240 60.2c0-4 1.6-7.9 4.5-10.7s6.7-4.5 10.7-4.5l.4 0c3 .1 5.9 1 8.4 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4zM436.8 214c-2 0-4-.4-5.8-1.2s-3.5-1.9-4.9-3.3-2.5-3.1-3.3-4.9-1.2-3.8-1.2-5.8 .4-4 1.2-5.8 1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.4 0c4 .1 7.9 1.7 10.7 4.6s4.4 6.8 4.3 10.8-1.7 7.9-4.6 10.7-6.8 4.4-10.8 4.3z"]
}, y3 = {
  icon: [640, 512, [], "f457", "M320 104.5c171.4 0 303.2 72.2 303.2 151.5S491.3 407.5 320 407.5C148.6 407.5 16.8 335.3 16.8 256S148.7 104.5 320 104.5zm0-16.8C143.3 87.7 0 163 0 256S143.3 424.3 320 424.3 640 349 640 256 496.7 87.7 320 87.7zM218.2 242.5c-7.9 40.5-35.8 36.3-70.1 36.3l13.7-70.6c38 0 63.8-4.1 56.4 34.3zM97.4 350.3l36.7 0 8.7-44.8c41.1 0 66.6 3 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.7 168.7zM283.1 136.7l36.5 0-8.7 44.8c31.5 0 60.7-2.3 74.8 10.7 14.8 13.6 7.7 31-8.3 113.1l-37 0c15.4-79.4 18.3-86 12.7-92-5.4-5.8-17.7-4.6-47.4-4.6l-18.8 96.6-36.5 0 32.7-168.6zM505 242.5c-8 41.1-36.7 36.3-70.1 36.3l13.7-70.6c38.2 0 63.8-4.1 56.4 34.3zM384.2 350.3l36.8 0 8.7-44.8c43.2 0 67.1 2.5 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.8 168.7z"]
}, b3 = {
  icon: [448, 512, [], "f3d3", "M224.5 508c-6.7 0-13.5-1.8-19.4-5.2l-61.7-36.5c-9.2-5.2-4.7-7-1.7-8 12.3-4.3 14.8-5.2 27.9-12.7 1.4-.8 3.2-.5 4.6 .4l47.4 28.1c1.7 1 4.1 1 5.7 0L412 367.5c1.7-1 2.8-3 2.8-5l0-213.2c0-2.1-1.1-4-2.9-5.1L227.3 37.7c-1.7-1-4-1-5.7 0L37.1 144.3c-1.8 1-2.9 3-2.9 5.1l0 213.1c0 2 1.1 4 2.9 4.9l50.6 29.2c27.5 13.7 44.3-2.4 44.3-18.7l0-210.4c0-3 2.4-5.3 5.4-5.3l23.4 0c2.9 0 5.4 2.3 5.4 5.3l0 210.5c0 36.6-20 57.6-54.7 57.6-10.7 0-19.1 0-42.5-11.6L20.6 396.1c-12-6.9-19.4-19.8-19.4-33.7l0-213.1c0-13.8 7.4-26.8 19.4-33.7L205.1 9c11.7-6.6 27.2-6.6 38.8 0L428.6 115.7c12 6.9 19.4 19.8 19.4 33.7l0 213.1c0 13.8-7.4 26.7-19.4 33.7L243.9 502.8c-5.9 3.4-12.6 5.2-19.4 5.2zM373.6 297.9c0-39.9-27-50.5-83.7-58-57.4-7.6-63.2-11.5-63.2-24.9 0-11.1 4.9-25.9 47.4-25.9 37.9 0 51.9 8.2 57.7 33.8 .5 2.4 2.7 4.2 5.2 4.2l24 0c1.5 0 2.9-.6 3.9-1.7s1.5-2.6 1.4-4.1c-3.7-44.1-33-64.6-92.2-64.6-52.7 0-84.1 22.2-84.1 59.5 0 40.4 31.3 51.6 81.8 56.6 60.5 5.9 65.2 14.8 65.2 26.7 0 20.6-16.6 29.4-55.5 29.4-48.9 0-59.6-12.3-63.2-36.6-.4-2.6-2.6-4.5-5.3-4.5l-23.9 0c-3 0-5.3 2.4-5.3 5.3 0 31.1 16.9 68.2 97.8 68.2 58.4-.1 92-23.2 92-63.4z"]
}, w3 = {
  icon: [640, 512, [], "e40f", "M400.1 194.8c-10.9 2.8-19.9 4.3-29.1 7.6-7.3 1.9-14.7 3.9-23.2 6.1l-.6 .1c-4.2 1.2-4.6 1.3-8.5-3.2-4.7-5.3-8.1-8.7-14.6-11.9-19.7-9.6-38.7-6.8-56.4 4.7-21.2 13.7-32.1 34-31.8 59.2 .3 25 17.4 45.5 41.2 48.9 22 2.8 39.8-4.6 53.8-20.5 2.1-2.6 4-5.3 6.1-8.3 .8-1 1.5-2.1 2.3-3.3l-60.1 0c-6.5 0-8.1-4-5.9-9.3 4-9.7 11.5-25.9 15.9-34 .9-1.8 3.1-5.8 6.9-5.8l101.1 0c4.5-13.4 11.8-26.9 21.6-39.7 22.7-29.9 49.3-45.5 87.2-52 31.8-5.6 61.7-2.5 88.9 15.9 24.6 16.8 39.8 39.6 43.9 69.5 5.3 42.1-6.9 76.3-36.7 105.6-19.7 20.9-44.9 34-73.9 39.9-5.6 1-11.1 1.5-16.5 2-2.9 .2-5.7 .5-8.5 .8-28.3-.6-54.2-8.7-76-27.4-15.3-13.3-25.9-29.6-31.1-48.5-3.7 7.3-8 14.4-14 21.1-21.6 29.6-50.9 48-87.9 52.9-30.6 4.1-58.9-1.8-83.9-20.5-23-17.5-36.1-40.5-39.5-69.2-4.1-34 5.9-65.4 26.4-91.3 22.2-29 51.5-47.4 87.3-53.9 29.3-6.2 57.3-1.9 82.6 15.3 16.5 10.9 28.3 25.8 36.1 43.9 1.9 2.8 .6 4.4-3.1 5.3zM48.3 200.4c-1.3 0-1.6-.6-.9-1.6l6.6-8.4c.6-.9 2.2-1.5 3.4-1.5l111.3 0c1.2 0 1.5 .9 .9 1.8l-5.3 8.1c-.6 1-2.2 1.9-3.1 1.9l-112.8-.3zM1.2 229.1c-1.2 0-1.6-.7-.9-1.6l6.5-8.4c.6-.9 2.2-1.6 3.4-1.6l142.1 0c1.2 0 1.8 1 1.5 1.9l-2.5 7.5c-.3 1.2-1.5 1.9-2.8 1.9L1.2 229.1zm74.5 26.8c-.6 .9-.3 1.8 .9 1.8l68 .3c.9 0 2.2-.9 2.2-2.1l.6-7.5c0-1.3-.6-2.2-1.9-2.2l-62.3 0c-1.2 0-2.5 .9-3.1 1.9l-4.4 7.8zm501.5-18c-.2-2.6-.3-4.8-.7-7-5.6-30.8-34-48.3-63.6-41.4-29 6.5-47.7 24.9-54.5 54.2-5.6 24.3 6.2 48.9 28.6 58.9 17.2 7.5 34.3 6.6 50.8-1.9 24.6-13.6 38-32.7 39.6-59.5-.1-1.2-.1-2.3-.2-3.3z"]
};
const Hl = "Font Awesome Free 7.3.1 by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Brand glyphs scaled and colored for identification.";
function Oe(e, t, n, o, s = "") {
  const [i, a, , , l] = o.icon;
  return { id: e, name: t, ink: n, path: l, width: i, height: a, aliases: s, brand: !0 };
}
const k3 = [
  Oe("kubernetes", "Kubernetes", "#326ce5", B4, "k8s pods cluster container"),
  Oe("docker", "Docker", "#086dd7", i3, "container registry"),
  Oe("postgresql", "PostgreSQL", "#336791", s3, "postgres db sql database"),
  Oe("github", "GitHub", "#24292f", U4, "git repository"),
  Oe("linux", "Linux", "#22272f", d3, "os kernel"),
  Oe("aws", "AWS", "#263651", o3, "amazon cloud s3 ec2 lambda"),
  Oe("nextcloud", "Nextcloud", "#0082c9", V4, "files storage cloud"),
  Oe("cloudflare", "Cloudflare", "#ec7625", A4, "cdn firewall edge"),
  Oe("gitlab", "GitLab", "#e24329", W4, "git repository"),
  Oe("digitalocean", "DigitalOcean", "#0069ff", Z4, "droplet cloud"),
  Oe("windows", "Windows", "#0078d4", D4, "microsoft os"),
  Oe("ubuntu", "Ubuntu", "#e95420", T4, "linux os"),
  Oe("debian", "Debian", "#a80030", Q4, "linux os"),
  Oe("redhat", "Red Hat", "#ee0000", h3, "linux os rhel"),
  Oe("android", "Android", "#238358", l3, "mobile os"),
  Oe("apple", "Apple", "#303844", J4, "mac ios os"),
  Oe("raspberry", "Raspberry Pi", "#bd164b", K4, "iot device"),
  Oe("chrome", "Chrome", "#246cd1", Y4, "google browser")
], x3 = [
  Oe("git", "Git", "#e34c2d", a3, "repository"),
  Oe("bitbucket", "Bitbucket", "#0052cc", H4, "git repository"),
  Oe("jenkins", "Jenkins", "#b83934", X4, "pipeline CI CD"),
  Oe("nodejs", "Node.js", "#337f39", b3, "javascript api runtime"),
  Oe("python", "Python", "#2f6d9d", p3, "api worker"),
  Oe("react", "React", "#087ca8", c3, "frontend web application"),
  Oe("vue", "Vue.js", "#248462", q4, "frontend web application"),
  Oe("php", "PHP", "#626aa0", y3, "server"),
  Oe("java", "Java", "#dc4b26", t3, "jvm server"),
  Oe("go", "Go", "#0087a2", w3, "golang server"),
  Oe("rust", "Rust", "#3b3634", g3, "systems"),
  Oe("npm", "npm", "#cb3837", n3, "registry javascript")
], $3 = [
  Oe("microsoft", "Microsoft", "#176cc8", F4, "azure office 365"),
  Oe("google", "Google", "#2876d6", R4, "gcp cloud"),
  Oe("slack", "Slack", "#501949", r3, "chat"),
  Oe("google-drive", "Google Drive", "#218958", L4, "files"),
  Oe("dropbox", "Dropbox", "#0061ff", e3, "files"),
  Oe("jira", "Jira", "#0052cc", I4, "atlassian tickets"),
  Oe("confluence", "Confluence", "#0052cc", N4, "wiki"),
  Oe("notion", "Notion", "#25272b", v3, "notes"),
  Oe("figma", "Figma", "#833cce", f3, "design"),
  Oe("salesforce", "Salesforce", "#0074a9", m3, "crm"),
  Oe("stripe", "Stripe", "#635bff", G4, "payment"),
  Oe("wordpress", "WordPress", "#21759b", u3, "cms"),
  Oe("openai", "OpenAI", "#121619", P4, "llm ai")
], w1 = [
  { name: d("Platforms en infrastructuur"), items: k3 },
  { name: d("Ontwikkeltools"), items: x3 },
  { name: d("Apps en diensten"), items: $3 }
], tn = "#1768db", na = "#087ea7", Vn = "#087d74", Jn = "#7344d1", D2 = "#bf3670", R2 = "#ca4541", Uo = "#b75a10", oa = "#334f74", N2 = "#24804d";
function Ce(e, t, n, o, s = "") {
  return { id: e, name: t, ink: n, path: o, width: 24, height: 24, aliases: s, brand: !1 };
}
const M3 = [
  Ce(
    "cloud",
    d("Cloud"),
    tn,
    "M6 19a4.5 4.5 0 0 1-.7-8.94A6.8 6.8 0 0 1 18.5 9 5 5 0 1 1 18 19Z",
    "saas public private"
  ),
  Ce("api", d("API"), Jn, "M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16", "rest graphql endpoint application service"),
  Ce(
    "server",
    d("Server"),
    tn,
    "M4 3h16q1 0 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h1m-1 11h1M14 6.5h4m-4 11h4",
    "host rack compute"
  ),
  Ce("gateway", d("Gateway"), tn, "M8 3H4v18h4m8-18h4v18h-4M2 12h14m-4-4 4 4-4 4", "ingress api proxy"),
  Ce(
    "cluster",
    d("Cluster"),
    tn,
    "M9 3h6v6H9ZM2 15h7v6H2Zm13 0h7v6h-7ZM12 9v3m-6.5 3v-3h13v3",
    "compute pods orchestration"
  ),
  Ce(
    "container",
    d("Container"),
    na,
    "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-5-17 9 5",
    "docker image vm"
  ),
  Ce("function", d("Functie"), Jn, "M17 4q-6-4-7 4L8 17q-.8 6-6 3M5 10h10m0 4 6 6m0-6-6 6", "lambda serverless"),
  Ce("app", d("Applicatie"), Vn, "M3 4h18v16H3ZM3 9h18M6 6.5h.2M9 6.5h.2M8 13h8m-8 3h5", "web browser client"),
  Ce(
    "worker",
    d("Achtergrondtaak"),
    Jn,
    "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M5.5 12a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "job worker service process"
  ),
  Ce(
    "cpu",
    d("Processor"),
    oa,
    "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
    "cpu gpu compute chip"
  ),
  Ce(
    "ai",
    d("AI-model"),
    Jn,
    "M10 3q0 7 8 8-8 1-8 9-1-7-8-9 7-1 8-8Zm8 0v5m-2.5-2.5h5m-1.5 10v5m-2.5-2.5h5",
    "model machine learning llm"
  ),
  Ce(
    "balance",
    d("Loadbalancer"),
    Vn,
    "M3 9h6v6H3Zm12-7h6v6h-6Zm0 14h6v6h-6ZM9 12h3m3-7h-3v14h3",
    "load balancer reverse proxy"
  )
], _3 = [
  Ce(
    "database",
    d("Database"),
    tn,
    "M4 6a8 3.5 0 1 1 16 0A8 3.5 0 1 1 4 6ZM4 6v12a8 3.5 0 1 0 16 0V6M4 12a8 3.5 0 1 0 16 0",
    "sql mysql oracle"
  ),
  Ce(
    "storage",
    d("Objectopslag"),
    Vn,
    "M3 5q9-4 18 0l-2 14q-7 4-14 0ZM3 5q9 5 18 0M5 14q7 6 14 0",
    "storage bucket blob s3"
  ),
  Ce(
    "redis",
    "Redis",
    R2,
    "M2 6.5 12 2l10 4.5L12 11ZM2 11.5 12 16l10-4.5M2 16.5 12 21l10-4.5",
    "cache memory key-value data"
  ),
  Ce("cache", d("Cache"), Uo, "M4 4h16v16H4Zm9 3-4 6h5l-3 4", "memory key-value"),
  Ce(
    "queue",
    d("Wachtrij"),
    Uo,
    "M3 5h18M3 19h18M3 9h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4Z",
    "jobs events rabbitmq queue"
  ),
  Ce(
    "events",
    d("Gebeurtenissen"),
    D2,
    "M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7.5 7.5q-5 4.5 0 9M16.5 7.5q5 4.5 0 9M4.6 4.5q-7 7.5 0 15M19.4 4.5q7 7.5 0 15",
    "kafka streaming topic pubsub events"
  ),
  Ce(
    "warehouse",
    d("Datawarehouse"),
    na,
    "M3 21V8l9-5 9 5v13ZM7 21V11h10v10M7 15h10m-10 3h10",
    "analytics warehouse"
  ),
  Ce("table", d("Tabel"), N2, "M3 4h18v16H3ZM3 9h18M3 15h18M10 9v11", "table entity relation sql"),
  Ce("folder", d("Map"), Uo, "M3 5h7l2 3h9v12H3ZM3 11h18", "folder files"),
  Ce("backup", d("Back-up"), Vn, "M4 7a9 9 0 1 1-1 8m1-12v5h5m3-1v6l4 2", "restore history archive"),
  Ce("search", d("Zoeken"), tn, "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6", "elasticsearch index search"),
  Ce("metrics", d("Monitoring"), Vn, "M2 12h5l3-8 4 16 3-8h5", "observability logs prometheus grafana telemetry")
], z3 = [
  Ce(
    "internet",
    d("Internet"),
    tn,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 2q-9 10 0 20 9-10 0-20ZM2 12h20",
    "web public world dns"
  ),
  Ce(
    "firewall",
    d("Firewall"),
    R2,
    "M2 5h20v14H2ZM2 10h20M2 14h20M7 5v5m9-5v5m-4 0v4M7 14v5m9-5v5",
    "waf network security"
  ),
  Ce(
    "identity",
    d("Identiteit"),
    Jn,
    "M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM8 12l3 3 5-6",
    "identity login user authentication oidc sso oauth"
  ),
  Ce("key", d("Sleutel"), Uo, "M14 11a5 5 0 1 0-1-1L3 20v1h4v-3h3v-3Zm3-4h.3", "key encryption secret vault"),
  Ce("lock", d("Beveiliging"), Vn, "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3", "lock vpn tls secure"),
  Ce("router", d("Router"), na, "M3 13h18v7H3ZM6 16.5h1m3 0h1m3 0h4M5 13V4m14 9V4", "router network lan wan"),
  Ce("wifi", d("Wifi"), tn, "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0m-4 4h.2", "wireless access point"),
  Ce("switch", d("Switch"), Jn, "M3 6h18v12H3ZM6 10h2m2 0h2m2 0h2m-10 4h2m2 0h2m2 0h2", "network lan hub"),
  Ce(
    "desktop",
    d("Werkstation"),
    oa,
    "M2 4h20v13H2ZM12 17v4M8 21h8M2 14h20",
    "desktop windows computer pc display"
  ),
  Ce("laptop", d("Laptop"), na, "M5 5h14v11H5ZM5 16l-3 3h20l-3-3", "notebook computer"),
  Ce(
    "phone",
    d("Telefoon"),
    Vn,
    "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM10 5h4m-3 14h2",
    "mobile smartphone device app"
  ),
  Ce(
    "building",
    d("Kantoor"),
    oa,
    "M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-6h4v6",
    "office company datacenter"
  )
], C3 = [
  Ce("person", d("Persoon"), tn, "M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21q0-7 8-7t8 7", "user customer actor role"),
  Ce(
    "team",
    d("Team"),
    Jn,
    "M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM2 20q0-6 6-6t6 6M15 4q5 3 0 6m2 4q5 0 5 6",
    "users people department group"
  ),
  Ce("inbox", d("Postvak IN"), tn, "M3 13 6 4h12l3 9v7H3ZM3 13h6q3 6 6 0h6", "request ticket inbox"),
  Ce("review", d("Beoordeling"), Jn, "M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4", "checklist review approval"),
  Ce(
    "check",
    d("Goedgekeurd"),
    N2,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm5 0 3 3 7-7",
    "approved done success"
  ),
  Ce("alert", d("Waarschuwing"), Uo, "M12 3 2 21h20ZM12 9v5m0 3h.1", "warning issue error"),
  Ce("message", d("Bericht"), D2, "M3 4h18v13H10l-5 4v-4H3ZM7 9h10m-10 4h6", "comment chat feedback"),
  Ce("email", d("E-mail"), tn, "M3 5h18v14H3ZM3 6l9 7 9-7", "email notification message smtp"),
  Ce("calendar", d("Agenda"), Uo, "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m5 0h1m-7 3h1", "calendar schedule"),
  Ce("payment", d("Betaling"), Vn, "M2 5h20v14H2ZM2 10h20M6 15h3", "credit card finance payment"),
  Ce(
    "order",
    d("Bestelling"),
    Vn,
    "M3 3h3l3 12h10l3-8H7M11 19a1 1 0 1 0 0 .1m7-.1a1 1 0 1 0 0 .1",
    "cart checkout order shop"
  ),
  Ce(
    "delivery",
    d("Levering"),
    oa,
    "M2 5h12v12H2Zm12 4h5l3 4v4h-8M5 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm11 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "shipping delivery"
  )
], S3 = [
  { name: d("Cloud en rekenkracht"), items: M3 },
  { name: d("Data en berichten"), items: _3 },
  { name: d("Netwerk en beveiliging"), items: z3 },
  { name: d("Mensen en werkstromen"), items: C3 }
], sa = [w1[0], ...S3, ...w1.slice(1)], vt = new Map(sa.flatMap((e) => e.items.map((t) => [t.id, t]))), B2 = (e) => e.shapes.some((t) => vt.get(t.icon)?.brand);
function E3(e, t = 0.1) {
  return "#" + e.slice(1).match(/../g).map((o) => Math.round(255 + (parseInt(o, 16) - 255) * t)).map((o) => o.toString(16).padStart(2, "0")).join("");
}
function V2(e, t = !1) {
  const n = vt.get(e);
  if (!n) return null;
  const s = (t ? 44 : n.brand ? 32 : 27) / Math.max(n.width, n.height), i = `translate(${24 - n.width * s / 2} ${24 - n.height * s / 2}) scale(${s})`;
  return {
    path: n.path,
    transform: i,
    fill: n.brand ? n.ink : "none",
    stroke: n.brand ? "none" : n.ink,
    background: E3(n.ink, n.brand ? 0.07 : 0.105)
  };
}
function F2(e, t = !1, n = 48) {
  const o = V2(e, t);
  if (!o) return "";
  const s = vt.get(e).brand ? "<metadata>" + Hl + "</metadata>" : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '" viewBox="0 0 48 48">' + s + (t ? "" : `<rect width="48" height="48" rx="12" fill="${o.background}"/>`) + `<path d="${o.path}" transform="${o.transform}" fill="${o.fill}" stroke="${o.stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const gr = /* @__PURE__ */ new Map();
function q2(e) {
  if (gr.has(e)) return gr.get(e);
  const t = F2(e);
  if (!t) return "";
  const n = "data:image/svg+xml," + btoa(t);
  return gr.set(e, n), n;
}
const je = {
  source: 12 * 1024 * 1024,
  expanded: 24 * 1024 * 1024,
  pages: 24,
  perPage: 1200,
  total: 4e3,
  side: 12e3,
  label: 1024
}, Dn = 24, Ue = (e, t, n) => Math.min(n, Math.max(t, e)), $n = (e, t = !0) => Math.round(e / (t ? 10 : 1)) * (t ? 10 : 1), Mn = /^#[a-f\d]{6}$/i, yn = (e) => typeof e == "string" && /^[a-zA-Z0-9._:-]{1,80}$/.test(e);
function ds(e) {
  return String(e).replace(/\r\n?/g, `
`).replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").toWellFormed();
}
const on = (e) => e.shapes.concat(e.connectors), Xr = (e) => e.shapes.length + e.connectors.length;
function ns(e) {
  if (!e.length || e.length > je.pages || e.some((t) => Xr(t) > je.perPage) || e.reduce((t, n) => t + Xr(n), 0) > je.total || // Leave room for escaped text and markup when reopening our own XML.
  e.reduce(
    (t, n) => on(n).reduce(
      (o, s) => o + 6 * (s.label.length + (s.detail?.length || 0)) + q2(s.icon).length,
      t
    ),
    0
  ) > 9e6)
    throw Error(d("Dit diagram heeft te veel pagina’s, vormen of verbindingen."));
}
function qn(e = "p1", t = d("Pagina {number}", { number: 1 })) {
  return { id: e, name: t, width: 1200, height: 800, shapes: [], connectors: [] };
}
function H2(e) {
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
  } : e === "text" ? { fill: "none", stroke: "none", color: "#1e354f" } : e === "lane" ? { ...Ro(5), fill: "#f6f8fb", stroke: "#c2d0e0", bold: !0 } : Ro(e === "note" || e === "decision" ? 2 : e === "terminator" ? 1 : e === "database" || e === "server" ? 4 : 0);
}
function fs(e, t, n = {}) {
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
    ...H2(t),
    ...n
  };
}
function li(e, t, n, o = {}) {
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
    ...ta,
    ...o
  };
}
function wo(e, t) {
  const n = new Set(e.map(({ id: s }) => s));
  let o = n.size + 1;
  for (; n.has(t + o); ) o++;
  return t + o;
}
function Ko(e, t) {
  const n = Ue(Math.round(e.w), Dn, t.width), o = Ue(Math.round(e.h), Dn, t.height);
  return {
    ...e,
    w: n,
    h: o,
    x: Ue(Math.round(e.x), 0, t.width - n),
    y: Ue(Math.round(e.y), 0, t.height - o)
  };
}
function O3(e, t, n = {}, o) {
  const s = fs(wo(on(e), "s"), t, n);
  if (n.x != null || n.y != null) return Ko(s, e);
  const i = $n((o?.x || e.width / 2) - s.w / 2), a = $n((o?.y || e.height / 2) - s.h / 2), l = e.shapes.filter((u) => u.type !== "lane" && u.type !== "zone");
  let c;
  for (let u = 0; u < 80; u++) {
    const h = Math.round(Math.sqrt(u)), p = u - h * h, v = p < 0 ? -p : p - h, m = p < 0 ? h + p : -p;
    if (c = Ko({ ...s, x: i + v * (s.w + 30), y: a + m * (s.h + 30) }, e), !l.some((y) => Ws(c, y))) return c;
  }
  const f = Xr(e) % 12 * 20;
  return Ko({ ...s, x: i + f, y: a + f }, e);
}
function Ws(e, t) {
  return e.x < t.x + t.w && e.x + e.w > t.x && e.y < t.y + t.h && e.y + e.h > t.y;
}
function j3(e, t) {
  const n = new Set(t);
  return {
    ...e,
    shapes: e.shapes.filter((o) => !n.has(o.id)),
    connectors: e.connectors.filter(
      (o) => !n.has(o.id) && !n.has(o.from) && !n.has(o.to)
    )
  };
}
function Zr(e, t, n) {
  const o = new Set(t), s = (i) => {
    if (!o.has(i.id)) return i;
    const a = typeof n == "function" ? n(i) : n, l = { ...i, ...a };
    return i.type ? Ko(l, e) : l;
  };
  return { ...e, shapes: e.shapes.map(s), connectors: e.connectors.map(s) };
}
function k1(e, t) {
  const n = new Set(t), o = e.shapes.filter((i) => n.has(i.id)), s = e.connectors.filter((i) => n.has(i.from) && n.has(i.to));
  return { shapes: o, connectors: s };
}
function L3(e, { shapes: t, connectors: n }, o = 30) {
  const s = { ...e, shapes: [...e.shapes], connectors: [...e.connectors] }, i = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = wo(on(s), "s");
    i.set(a.id, l), s.shapes.push(Ko({ ...a, id: l, x: a.x + o, y: a.y + o }, e));
  }
  for (const a of n) {
    const l = i.get(a.from), c = i.get(a.to);
    l && c && s.connectors.push({
      ...Da(a, e, o, o),
      id: wo(on(s), "c"),
      from: l,
      to: c
    });
  }
  return { page: s, selection: [...i.values()] };
}
const zo = { fill: "#f2f7ff", stroke: "#9ebce9", color: "#24558e" }, Ra = { fill: "#f8fafc", stroke: "#b9c9dc", color: "#405875" }, ci = { fill: "#f0faf7", stroke: "#8dcabf", color: "#14665d" }, A3 = { fill: "#f7f5ff", stroke: "#b8a8ed", color: "#5d4297" }, U2 = { fill: "#e5f8ee", stroke: "#7fc3a5", color: "#146241" }, T3 = { fill: "#fff1ef", stroke: "#e9a29e", color: "#8a3633" }, Ul = { stroke: "#7990aa", dashed: !0 };
function P3({ title: e, zone: t, system: n, link: o }) {
  e(d("Architectuur van de webwinkel")), t("edge", d("Toegang"), "internet", 24, 108, 264, 584, Ra), t("apps", d("Kubernetes-cluster"), "kubernetes", 316, 108, 568, 584, zo), t("managed", d("Beheerde diensten"), "cloud", 912, 108, 264, 584, ci), n("web", "app", d("Webwinkel"), d("Browser"), 49, 190), n("front", "cloudflare", "Cloudflare", d("Firewall en TLS"), 49, 372), n("mobile", "phone", d("Mobiele app"), "iOS / Android", 49, 554), n("auth", "identity", d("Identiteit"), "OpenID Connect", 341, 190), n("gateway", "gateway", d("API-gateway"), d("Verkeer regelen"), 341, 372), n("metrics", "metrics", d("Monitoring"), d("Logs en metingen"), 341, 554), n("catalog", "nodejs", d("Catalogus-API"), "Node.js", 645, 190), n("orders", "order", d("Bestel-API"), d("Winkelwagen"), 645, 372), n("queue", "queue", d("Wachtrij"), d("Bestelberichten"), 645, 554), n("cache", "redis", "Redis", d("Productcache"), 937, 190), n("db", "postgresql", "PostgreSQL", d("Bestellingen"), 937, 372), n("mail", "email", d("E-maildienst"), d("Ontvangstbewijzen"), 937, 554), o("web", "front", "HTTPS"), o("mobile", "front", "HTTPS"), o("front", "gateway", "TLS"), o("gateway", "auth", "OIDC", "both"), o("gateway", "metrics", d("Loggen"), "end", Ul), o("gateway", "orders", "POST"), o("orders", "catalog", "GET"), o("catalog", "cache", d("Lezen")), o("orders", "db", "SQL"), o("orders", "queue", d("Publiceren")), o("queue", "mail", d("Taak"));
}
function I3({ title: e, system: t, add: n, link: o }) {
  e(d("Aanvragen goedkeuren")), t("a", "inbox", d("Nieuw verzoek"), d("Webformulier"), 36, 190, 224, zo), t("b", "review", d("Controleer gegevens"), d("Servicedesk"), 328, 190, 248), n("c", "decision", d("Compleet?"), 650, 157, 184, 154, { fontSize: 20, bold: !0 }), t("d", "worker", d("Verwerk verzoek"), d("Operaties"), 924, 190, 236, ci), t("e", "message", d("Vraag aanvulling"), d("Aanvrager"), 328, 492, 248, T3), t("f", "check", d("Afgerond"), d("Bevestiging verstuurd"), 924, 492, 236, U2), o("a", "b"), o("b", "c"), o("c", "d", d("Ja"), "end", { stroke: "#17856b" }), o("c", "e", d("Nee"), "end", { stroke: "#c44c5a" }), o("e", "b", d("Opnieuw indienen"), "end", Ul), o("d", "f", d("Bevestigen"));
}
function D3({ title: e, zone: t, system: n, link: o }) {
  e(d("Bedrijfsnetwerk")), t("private", d("Privénetwerk"), "lock", 310, 112, 868, 572, zo), t("servers", d("Datacenter"), "building", 623, 168, 534, 454, Ra), n("internet", "internet", d("Internet"), d("Openbaar netwerk"), 42, 182), n("branch", "building", d("Vestiging"), "VPN", 42, 378), n("work", "laptop", d("Thuiswerkplek"), d("Medewerkers"), 42, 564), n("wall", "firewall", d("Firewall"), "WAN", 338, 182), n("switch", "switch", d("Switch"), "LAN", 338, 378), n("remote", "lock", d("VPN-gateway"), "IPsec", 338, 564), n("a", "linux", d("Webserver"), "Linux", 648, 255), n("b", "server", d("Bestandsserver"), "SMB", 648, 462), n("c", "postgresql", "PostgreSQL", d("Database"), 922, 255), n("d", "backup", d("Back-up"), d("Nachtelijke kopie"), 922, 462), o("internet", "wall", "TLS", "both"), o("wall", "switch", "", "both"), o("branch", "switch", "VPN", "both"), o("work", "remote", "", "both"), o("remote", "switch", "", "both"), o("switch", "a", "", "both"), o("switch", "b", "", "both"), o("a", "c", "SQL", "both"), o("b", "d"), o("c", "d", "", "end", Ul);
}
function R3({ title: e, zone: t, system: n, add: o, link: s }) {
  e(d("Van broncode naar productie")), t("build", d("Bouwen en testen"), "git", 24, 108, 1152, 230, Ra), t("deploy", d("Uitrollen"), "cloud", 24, 394, 1152, 284, zo), n("code", "github", "GitHub", d("Wijzigingsvoorstel"), 54, 194), n("ci", "jenkins", "Jenkins", d("Unit-tests"), 346, 194), n("image", "docker", "Docker", d("Container bouwen"), 638, 194), n("repo", "container", d("Register"), d("Versie opslaan"), 908, 194), n("stage", "kubernetes", d("Testomgeving"), "Kubernetes", 908, 492), o("qa", "decision", d("Test geslaagd?"), 657, 465, 176, 142, { fontSize: 18, bold: !0 }), n("prod", "kubernetes", d("Productie"), d("Gefaseerde uitrol"), 346, 492, 214, ci), n("observe", "metrics", d("Monitoring"), d("Fouten en snelheid"), 54, 492), s("code", "ci"), s("ci", "image"), s("image", "repo"), s("repo", "stage"), s("stage", "qa"), s("qa", "prod", d("Ja"), "end", { stroke: "#17856b" }), s("qa", "image", d("Nee"), "end", { stroke: "#c44c5a", dashed: !0 }), s("prod", "observe");
}
function N3({ title: e, system: t, link: n }) {
  e(d("Productorganisatie")), t("a", "team", "Maya Chen", d("Directie"), 480, 106, 240, zo), [
    ["Alex Kim", d("Product"), "Omar Ali", d("Ontwerp"), "Eva Vos", d("Onderzoek"), A3],
    ["Noah Santos", d("Techniek"), "Lin Yu", d("Platform"), "Iris Bakker", d("Data"), zo],
    ["Sara Park", d("Operaties"), "Elio Diaz", d("Planning"), "Sam Lewis", d("Service"), ci]
  ].forEach(([s, i, a, l, c, f, u], h) => {
    const p = 216 + 384 * h, v = "manager" + h;
    t(v, "team", s, i, p - 108, 322, 216, u), t(v + "a", "person", a, l, p - 184, 538, 180), t(v + "b", "person", c, f, p + 4, 538, 180), n("a", v, "", "none"), n(v, v + "a", "", "none"), n(v, v + "b", "", "none");
  });
}
function B3({ title: e, zone: t, system: n, link: o }) {
  e(d("Incidenten oplossen")), t("requester", d("Aanvrager"), "person", 24, 106, 1152, 180, Ra), t("support", d("Servicedesk"), "team", 24, 302, 1152, 180, zo), t("ops", d("Technisch team"), "worker", 24, 498, 1152, 180, ci), n("a", "inbox", d("Melden"), d("Nieuw incident"), 119, 174, 208), n("b", "review", d("Beoordelen"), d("Prioriteit kiezen"), 240, 370, 208), n("c", "search", d("Onderzoeken"), d("Oorzaak vinden"), 441, 566, 208), n("d", "worker", d("Oplossen"), d("Herstel testen"), 738, 566, 208), n("e", "email", d("Terugkoppelen"), d("Oplossing delen"), 738, 370, 208), n("f", "check", d("Bevestigen"), d("Incident sluiten"), 894, 174, 208, U2), o("a", "b"), o("b", "c"), o("c", "d"), o("d", "e"), o("e", "f");
}
const x1 = new Map(Object.entries({ architecture: P3, flowchart: I3, network: D3, delivery: R3, organization: N3, swimlane: B3 }));
function Kl(e, t) {
  if (!x1.has(t) || e.shapes.length || e.connectors.length)
    throw Error(d("Kies een sjabloon voor een lege pagina."));
  const n = [], o = [];
  function s(f, u, h, p, v, m, y, w = {}) {
    n.push(fs(f, u, { x: p, y: v, w: m, h: y, label: h, ...w }));
  }
  function i(f) {
    s("title", "heading", f, 36, 21, 1060, 61);
  }
  function a(f, u, h, p, v, m, y = 214, w = {}) {
    s(f, "system", h, v, m, y, 88, { ...w, icon: u, detail: p });
  }
  function l(f, u, h, p, v, m, y, w) {
    s(f, "zone", u, p, v, m, y, { ...w, icon: h });
  }
  function c(f, u, h = "", p = "end", v = {}) {
    o.push(li("link" + o.length, f, u, { label: h, arrows: p, ...v }));
  }
  return x1.get(t)({ title: i, system: a, zone: l, add: s, link: c }), { ...e, width: 1200, height: 740, shapes: n, connectors: o };
}
const V3 = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], ft = (e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
function $1(e, t) {
  return {
    x: t.includes("w") ? e.x : t.includes("e") ? e.x + e.w : ft(e).x,
    y: t.includes("n") ? e.y : t.includes("s") ? e.y + e.h : ft(e).y
  };
}
function Ao(e) {
  if (!e.length) return null;
  const t = Math.min(...e.map((o) => o.x)), n = Math.min(...e.map((o) => o.y));
  return {
    x: t,
    y: n,
    w: Math.max(...e.map((o) => o.x + o.w)) - t,
    h: Math.max(...e.map((o) => o.y + o.h)) - n
  };
}
function F3(e, t, n, o, s) {
  let { x: i, y: a, w: l, h: c } = e;
  const f = $n(n.x, s), u = $n(n.y, s);
  if (t.includes("e") && (l = Ue(f - i, Dn, o.width - i)), t.includes("s") && (c = Ue(u - a, Dn, o.height - a)), t.includes("w")) {
    const h = i + l;
    i = Ue(f, 0, h - Dn), l = h - i;
  }
  if (t.includes("n")) {
    const h = a + c;
    a = Ue(u, 0, h - Dn), c = h - a;
  }
  return { x: i, y: a, w: l, h: c };
}
function M1(e, t, n, o, s) {
  let i = 4, a = null;
  for (const l of n)
    for (const c of [0, 0.5, 1]) {
      const f = l[o] + c * l[s], u = f - (e + c * t);
      Math.abs(u) < Math.abs(i) && (i = u, a = f);
    }
  return { value: a == null ? e : Math.round(e + i), guide: a };
}
function K2(e, t, n, o) {
  const s = Ao(e.shapes.filter((m) => t.has(m.id))), i = e.shapes.filter((m) => !t.has(m.id)), a = $n(s.x + n.x, o), l = $n(s.y + n.y, o), c = M1(a, s.w, o ? i : [], "x", "w"), f = M1(l, s.h, o ? i : [], "y", "h"), u = Ue(c.value, 0, e.width - s.w) - s.x, h = Ue(f.value, 0, e.height - s.h) - s.y, p = e.shapes.map((m) => t.has(m.id) ? { ...m, x: m.x + u, y: m.y + h } : m), v = e.connectors.map(
    (m) => t.has(m.from) && t.has(m.to) ? Da(m, e, u, h) : m
  );
  return { page: { ...e, shapes: p, connectors: v }, guides: { x: c.guide, y: f.guide } };
}
function _1(e, t, n, o) {
  const s = e.toSorted((c, f) => c[n] - f[n]), i = (t[o] - e.reduce((c, f) => c + f[o], 0)) / (s.length - 1);
  let a = t[n];
  const l = /* @__PURE__ */ new Map();
  for (const c of s)
    l.set(c.id, Math.round(a)), a += c[o] + i;
  return (c) => ({
    ...c,
    [n]: Ue(l.get(c.id), t[n], t[n] + t[o] - c[o])
  });
}
function q3(e, t, n) {
  const o = new Set(t), s = e.shapes.filter(({ id: h }) => o.has(h)), i = Ao(s);
  if (!i) return e;
  if (["back", "front"].includes(n)) {
    const h = e.shapes.filter(({ id: p }) => !o.has(p));
    return { ...e, shapes: n === "back" ? [...s, ...h] : [...h, ...s] };
  }
  const { x: a, y: l, w: c, h: f } = i, u = {
    left: (h) => ({ ...h, x: a }),
    center: (h) => ({ ...h, x: a + Math.round((c - h.w) / 2) }),
    right: (h) => ({ ...h, x: a + c - h.w }),
    top: (h) => ({ ...h, y: l }),
    middle: (h) => ({ ...h, y: l + Math.round((f - h.h) / 2) }),
    bottom: (h) => ({ ...h, y: l + f - h.h })
  };
  return s.length >= 3 && (u.horizontal = _1(s, i, "x", "w"), u.vertical = _1(s, i, "y", "h")), Object.hasOwn(u, n) ? { ...e, shapes: e.shapes.map((h) => o.has(h.id) ? u[n](h) : h) } : e;
}
const ln = (e) => e.type === "zone" || e.type === "lane", ia = (e) => e.w * e.h, Na = (e, t) => e.id !== t.id && t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h && (!ln(t) || ia(e) > ia(t));
function z1(e, t) {
  return e.shapes.filter((n) => Na(t, n)).map((n) => n.id);
}
function W2(e, t) {
  const n = new Set(t), o = e.shapes.filter((s) => n.has(s.id) && ln(s));
  if (o.length)
    for (const s of e.shapes)
      o.some((i) => Na(i, s)) && n.add(s.id);
  return n;
}
function G2(e) {
  const t = e.filter(ln).sort((s, i) => ia(s) - ia(i)), n = new Map(t.map((s) => [s.id, []])), o = [];
  for (const s of e) {
    const i = t.find((a) => Na(a, s));
    i ? n.get(i.id).push(s) : o.push(s);
  }
  return { children: n, roots: o };
}
const Ba = '"Source Sans 3", "Segoe UI", Arial, sans-serif';
let yr;
function H3(e, t) {
  return typeof document > "u" ? (n) => [...n].length * e * 0.55 : (yr ||= document.createElement("canvas").getContext("2d"), yr.font = (t ? "bold " : "") + e + "px " + Ba, (n) => yr.measureText(n).width);
}
function U3(e, t, n, o) {
  const s = [];
  for (const i of e.split(`
`)) {
    let a = "";
    for (const l of i.split(/\s+/)) {
      let c = a ? a + " " + l : l;
      if (a && n(c) > t && (s.push(a), c = l), s.length > o) return s;
      if (n(c) <= t) {
        a = c;
        continue;
      }
      a = "";
      for (const f of l) {
        if (a && n(a + f) > t && (s.push(a), a = ""), s.length > o) return s;
        a += f;
      }
    }
    if (s.push(a), s.length > o) break;
  }
  return s;
}
function aa(e, t, n, o) {
  const s = H3(n, o), i = n * 1.18, a = Math.max(1, Math.floor(t.h / i)), l = U3(e, t.w, s, a);
  if (l.length > a) {
    l.length = a;
    const c = [...l.at(-1)];
    for (; c.length && s(c.join("") + "…") > t.w; ) c.pop();
    l[a - 1] = c.join("") + "…";
  }
  return {
    lines: l,
    step: i,
    x: t.x,
    y: t.y - (l.length - 1) * i / 2,
    width: Math.max(...l.map(s)),
    height: l.length * i
  };
}
function K3(e) {
  return e.slice(1).map((t, n) => {
    const o = e[n], s = t.x - o.x, i = t.y - o.y;
    return { x: o.x + s / 2, y: o.y + i / 2, dx: s, dy: i, length: Math.hypot(s, i) };
  }).sort((t, n) => n.length - t.length);
}
function* W3(e, t, n) {
  const o = K3(e).slice(0, 4);
  for (const { x: s, y: i, dx: a, dy: l } of o)
    yield { x: s, y: i }, yield { x: s + a / 4, y: i + l / 4 }, yield { x: s - a / 4, y: i - l / 4 };
  for (const { x: s, y: i, dx: a, dy: l } of o) {
    const c = Math.abs(a) >= Math.abs(l);
    for (const f of [-1, 1])
      c ? yield { x: s, y: i + f * (n / 2 + 5) } : yield { x: s + f * (t / 2 + 5), y: i };
  }
}
function G3(e, t, n) {
  const o = (l) => aa(e, { ...n, w: l, h: 55 }, 15, !1), s = o(200);
  if (t.some((l) => l.y !== n.y)) return s;
  const i = Math.abs(t.at(-1).x - t[0].x) - 30;
  if (i < 30 || i >= s.width) return s;
  const a = o(i);
  return a.lines.at(-1).endsWith("…") ? s : a;
}
function X3(e, t, n, o) {
  if (!e) return { label: n };
  const s = G3(e, t, n), i = s.width + 16, a = s.height + 10, l = ({ x: u, y: h }) => ({ x: u - i / 2, y: h - a / 2, w: i, h: a }), c = (u) => {
    const h = l(u);
    return h.x >= 0 && h.y >= 0 && h.x + i <= o.width && h.y + a <= o.height && !o.occupied.some((p) => Ws(h, p));
  };
  let f = n;
  if (!c(n)) {
    for (const u of W3(t, i, a))
      if (c(u)) {
        f = u;
        break;
      }
  }
  return o.occupied.push(l(f)), { label: f, caption: { ...s, x: f.x, y: s.y + f.y - n.y } };
}
const Qn = 20, Si = 7, C1 = 30, S1 = (e, t) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
function Wl(e, t, n) {
  return Math.min(e.x, t.x) < n.x + n.w + Si && Math.max(e.x, t.x) > n.x - Si && Math.min(e.y, t.y) < n.y + n.h + Si && Math.max(e.y, t.y) > n.y - Si;
}
function Z3(e, t) {
  for (let n = 1; n < e.length; n++)
    if (Wl(e[n - 1], e[n], t)) return !0;
  return !1;
}
function E1(e, t, n) {
  const o = ft(e);
  return [
    { x: o.x, y: e.y - Qn, axis: "y" },
    { x: e.x + e.w + Qn, y: o.y, axis: "x" },
    { x: o.x, y: e.y + e.h + Qn, axis: "y" },
    { x: e.x - Qn, y: o.y, axis: "x" }
  ].filter(
    (i) => i.x >= 4 && i.y >= 4 && i.x <= n.width - 4 && i.y <= n.height - 4 && !t.some((a) => a !== e && Wl(o, i, a))
  );
}
function O1(e, t, n, o, s, i) {
  const a = /* @__PURE__ */ new Set([4, i - 4, t[o], n[o]]);
  for (const l of e)
    a.add(Math.max(4, Math.floor(l[o]) - Qn)), a.add(Math.min(i - 4, Math.ceil(l[o] + l[s]) + Qn));
  return [...a].sort((l, c) => l - c);
}
function Y3(e, t) {
  let n = 0, o = e.length;
  for (; n < o; ) {
    const s = n + o >> 1;
    e[s].score <= t.score ? o = s : n = s + 1;
  }
  e.splice(n, 0, t);
}
function J3(e, t) {
  const n = [t];
  for (; e; ) {
    const { x: o, y: s } = e, i = n.at(-1), a = n.at(-2);
    a && (o === i.x && o === a.x || s === i.y && s === a.y) && n.pop(), n.push({ x: o, y: s }), e = e.previous;
  }
  return n.reverse();
}
function Q3(e, t, n, o, s, i) {
  const a = O1(s, e, t, "x", "w", i.width), l = O1(s, e, t, "y", "h", i.height), c = /* @__PURE__ */ new Map(), f = [];
  function u(v, m, y, w) {
    const k = a[v], x = l[m];
    if (k == null || x == null) return;
    const _ = { x: k, y: x, i: v, j: m, axis: y, previous: w }, C = w.cost + S1(w, _) + (w.axis !== y ? C1 : 0), O = (m * a.length + v) * 2 + +(y === "y");
    c.get(O) <= C || w.previous && s.some((S) => Wl(w, _, S)) || (c.set(O, C), Y3(f, { ..._, cost: C, id: O, score: C + S1(_, t) }));
  }
  for (const v of n)
    u(a.indexOf(v.x), l.indexOf(v.y), v.axis, { ...e, axis: v.axis, cost: 0 });
  let h, p = 1 / 0;
  for (let v = 0; f.length && v < 400 && i.remaining > 0; v++) {
    i.remaining--;
    const m = f.pop();
    if (m.score >= p) break;
    if (c.get(m.id) < m.cost) continue;
    const y = o.find((w) => w.x === m.x && w.y === m.y);
    if (y) {
      const w = m.score + (y.axis !== m.axis ? C1 : 0);
      w < p && (h = m, p = w);
    }
    u(m.i + 1, m.j, "x", m), u(m.i - 1, m.j, "x", m), u(m.i, m.j + 1, "y", m), u(m.i, m.j - 1, "y", m);
  }
  return h && J3(h, t);
}
function ep(e, t, n, o, s) {
  const i = ft(e), a = ft(t);
  if (i.x !== a.x && i.y !== a.y) return;
  const l = i.y === a.y ? "y" : "x", c = Ao([e, t, ...n]), f = l === "y" ? "h" : "w", u = l === "y" ? o.height : o.width, h = Math.floor(c[l]) - Qn, p = Math.ceil(c[l] + c[f]) + Qn, v = i[l] - h > p - i[l] ? [p, h] : [h, p];
  for (const m of v) {
    if (m < 4 || m > u - 4) continue;
    const y = [i, { ...i, [l]: m }, { ...a, [l]: m }, a];
    if (s(y)) return y;
  }
}
function j1(e, t, n, o, s) {
  if (!o.remaining) return;
  const i = (x, _) => _ !== e && _ !== t && Z3(x, _), a = s.filter((x) => i(n, x));
  if (!a.length) return n;
  const l = (x) => !s.some((_) => i(x, _)), c = ep(e, t, a, o, l);
  if (c) return c;
  const f = E1(e, s, o), u = E1(t, s, o);
  if (!f.length || !u.length) return;
  const { x: h, y: p, w: v, h: m } = Ao([e, t]), y = { x: h - 140, y: p - 140, w: v + 280, h: m + 280 }, w = /* @__PURE__ */ new Set([e, t, ...a.slice(0, 18)]);
  for (const x of s) {
    if (w.size >= 20) break;
    Ws(x, y) && w.add(x);
  }
  const k = Q3(ft(e), ft(t), f, u, [...w], o);
  if (k && l(k)) return k;
}
function tp(e, t, n, o) {
  const s = j1(e, t, n, o, o.occupied);
  return s || o.occupied.length === o.shapes.length ? s : j1(e, t, n, o, o.shapes);
}
function zt(e, t) {
  const { x: n, y: o } = ft(e), s = t.x - n, i = t.y - o, a = Math.abs(s) * 2 / e.w, l = Math.abs(i) * 2 / e.h;
  let c = Math.max(a, l);
  return e.type === "decision" && (c = a + l), e.type === "ellipse" && (c = Math.hypot(a, l)), e.type === "data" && (c = Math.max(l, a / 0.86)), e.type === "document" && i > 0 && (c = Math.max(a, l / 0.72)), { x: n + s / (c || 1), y: o + i / (c || 1) };
}
function np(e, t, n) {
  const o = ft(e), s = ft(t), i = Math.abs(s.x - o.x) - (e.w + t.w) / 2, a = Math.abs(s.y - o.y) - (e.h + t.h) / 2;
  if (i > 35 && a > 35 && e.type === "decision") {
    const u = { x: o.x, y: s.y };
    return [zt(e, u), u, zt(t, u)];
  }
  if (i < 10 && a < 10) {
    const u = Math.max(e.x + e.w, t.x + t.w) + 22, h = u <= n - 4 ? u : Math.max(4, Math.min(e.x, t.x) - 22), p = { x: h, y: o.y }, v = { x: h, y: s.y };
    return [zt(e, p), p, v, zt(t, v)];
  }
  if (a >= 10 && (i < 10 || a > 50)) {
    const u = (s.y > o.y ? e.y + e.h + t.y : t.y + t.h + e.y) / 2, h = { x: o.x, y: u }, p = { x: s.x, y: u };
    return [zt(e, h), h, p, zt(t, p)];
  }
  const l = (s.x > o.x ? e.x + e.w + t.x : t.x + t.w + e.x) / 2, c = { x: l, y: o.y }, f = { x: l, y: s.y };
  return [zt(e, c), c, f, zt(t, f)];
}
function op(e, t, n, o) {
  if (o) return [zt(e, n), n, zt(t, n)];
  const s = ft(e), i = ft(t), a = (y, w, k) => y >= Math.min(w, k) && y <= Math.max(w, k), l = (y) => Math.abs(n.y - ft(y).y) >= y.h / 2, c = a(n.x, s.x, i.x) && l(e) && l(t), f = !c && a(n.y, s.y, i.y), u = c || !f && l(e), h = c || !f && !u, p = (y, w) => w ? { x: y.x, y: n.y } : { x: n.x, y: y.y }, v = p(s, u), m = p(i, h);
  return [zt(e, v), v, n, m, zt(t, m)];
}
function sp(e) {
  const t = e.slice(1).map((o, s) => Math.hypot(o.x - e[s].x, o.y - e[s].y));
  let n = t.reduce((o, s) => o + s, 0) / 2;
  for (const [o, s] of t.entries()) {
    if (n <= s && s > 0) {
      const i = n / s;
      return {
        x: e[o].x + i * (e[o + 1].x - e[o].x),
        y: e[o].y + i * (e[o + 1].y - e[o].y)
      };
    }
    n -= s;
  }
  return e[0];
}
function L1(e, t, n) {
  if (!t) return "";
  const o = Math.atan2(e.y - t.y, e.x - t.x), s = n + 7, i = Math.cos(o) * s, a = Math.sin(o) * s;
  return `M${e.x} ${e.y}l${-i - a * 0.45} ${-a + i * 0.45}l${a * 0.9} ${-i * 0.9}Z`;
}
function ip(e) {
  const t = (o) => o.x + " " + o.y;
  let n = "M" + t(e[0]);
  for (let o = 1; o < e.length; o++) {
    const s = e[o], i = e[o - 1], a = e[o + 1];
    if (!a || i.x === a.x || i.y === a.y) {
      n += "L" + t(s);
      continue;
    }
    const l = (u) => Math.hypot(s.x - u.x, s.y - u.y), c = Math.min(13, l(i) / 2, l(a) / 2), f = (u) => t({
      x: s.x + (u.x - s.x) * c / l(u),
      y: s.y + (u.y - s.y) * c / l(u)
    });
    n += "L" + f(i) + "Q" + t(s) + " " + f(a);
  }
  return n;
}
function X2(e, t = 12e3, n = 12e3) {
  const o = [...e.values()].filter((s) => !ln(s));
  return { shapes: o, occupied: [...o], width: t, height: n, remaining: 12e3 };
}
function ap(e, t, n) {
  const o = np(e, t, n.width), s = tp(e, t, o, n);
  return !s || s === o ? o : (s[0] = zt(e, s[1]), s[s.length - 1] = zt(t, s.at(-2)), s);
}
function rp(e, t, n = X2(t)) {
  const o = t.get(e.from), s = t.get(e.to), i = e.bendX != null ? { x: e.bendX, y: e.bendY } : null, a = e.route === "straight", l = i ? op(o, s, i, a) : a ? [zt(o, ft(s)), zt(s, ft(o))] : ap(o, s, n), c = l.filter((u, h) => h === 0 || u.x !== l[h - 1].x || u.y !== l[h - 1].y), f = sp(c);
  return {
    path: ip(c),
    points: c,
    arrows: (e.arrows === "both" ? L1(c[0], c[1], e.strokeWidth) : "") + (e.arrows !== "none" ? L1(c.at(-1), c.at(-2), e.strokeWidth) : ""),
    ...X3(e.label, c, f, n),
    bend: i || f
  };
}
const br = /* @__PURE__ */ new WeakMap();
function Gs(e) {
  if (br.has(e)) return br.get(e);
  const t = new Map(e.shapes.map((s) => [s.id, s])), n = X2(t, e.width, e.height), o = new Map(e.connectors.map((s) => [s.id, rp(s, t, n)]));
  return br.set(e, o), o;
}
const lp = ["width", "height"], cp = ["fill"], up = ["d", "transform", "fill", "stroke"], Va = {
  __name: "SystemGlyph",
  props: {
    name: { type: String, required: !0 },
    size: { type: Number, default: 40 },
    plain: Boolean
  },
  setup(e) {
    const t = e, n = U(() => V2(t.name, t.plain));
    return (o, s) => n.value ? (g(), $("svg", {
      key: 0,
      width: e.size,
      height: e.size,
      viewBox: "0 0 48 48",
      "aria-hidden": "true"
    }, [
      e.plain ? L("", !0) : (g(), $("rect", {
        key: 0,
        width: "48",
        height: "48",
        rx: "12",
        fill: n.value.background
      }, null, 8, cp)),
      b("path", {
        d: n.value.path,
        transform: n.value.transform,
        fill: n.value.fill,
        stroke: n.value.stroke,
        "stroke-width": "1.8",
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }, null, 8, up)
    ], 8, lp)) : L("", !0);
  }
}, dp = ["font-family", "fill", "text-anchor"], fp = ["font-size", "font-weight"], hp = ["x", "y"], pp = ["font-size", "x", "y"], vp = {
  __name: "NodeCaption",
  props: { item: { type: Object, required: !0 } },
  setup(e) {
    const t = e;
    function n(s, i, a) {
      const { w: l, h: c, fontSize: f, type: u, icon: h } = s;
      return vt.has(h) ? u === "symbol" ? Math.max(1, Math.min(80, l - 8, c - f - 10)) : Math.max(1, Math.min(u === "zone" ? 30 : 46, l - 2 * i, c * (a ? 0.42 : 0.64))) : 0;
    }
    const o = U(() => {
      const { w: s, h: i, type: a, icon: l, label: c, detail: f, fontSize: u, bold: h } = t.item, p = a === "heading", v = a === "zone", m = vt.has(l), y = p ? 0 : v ? 17 : Math.min(15, Math.round(s * 0.07)), w = a === "symbol", k = m && (s < 126 || w), x = n(t.item, y, k), C = y + (m && !k ? x + (v ? 9 : 13) : 0), O = Math.max(12, s - y - C), S = Math.max(10, Math.round(u * 0.83)), j = !!(f && !v && !k && i >= u * 1.95), B = v ? Math.min(32, i / 2) : i / 2, A = k ? B + x / 2 + 4 : B, N = u * 1.18, q = v ? N : i - (k ? x + 6 : 0) - (j ? S + 8 : 0) - 6, I = aa(c, { x: C, y: A, w: O, h: Math.max(N, q) }, u, h), H = j ? (S + 6) / 2 : 0, R = j ? aa(f, { x: C, y: A + I.height / 2 + 3, w: O, h: S * 1.2 }, S, !1) : null;
      return {
        x: k ? s / 2 : C,
        y: I.y - H,
        title: I,
        extra: R,
        detailSize: S,
        glyphX: k ? (s - x) / 2 : y,
        glyphY: k ? Math.max(1, (i - x - u - 5) / 2) : B - x / 2,
        size: x,
        stacked: k,
        plain: v || p || w
      };
    });
    return (s, i) => (g(), $("g", {
      "font-family": r(Ba),
      fill: e.item.color,
      "text-anchor": o.value.stacked ? "middle" : "start",
      "dominant-baseline": "central"
    }, [
      o.value.size ? (g(), se(Va, {
        key: 0,
        name: e.item.icon,
        size: o.value.size,
        x: o.value.glyphX,
        y: o.value.glyphY,
        plain: o.value.plain
      }, null, 8, ["name", "size", "x", "y", "plain"])) : L("", !0),
      b("text", {
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 470
      }, [
        (g(!0), $(Z, null, ye(o.value.title.lines, (a, l) => (g(), $("tspan", {
          key: l,
          x: o.value.x,
          y: o.value.y + l * o.value.title.step
        }, M(a), 9, hp))), 128))
      ], 8, fp),
      o.value.extra ? (g(), $("text", {
        key: 1,
        "font-size": o.value.detailSize,
        x: o.value.x,
        y: o.value.extra.y,
        "fill-opacity": ".72",
        "font-weight": "440"
      }, M(o.value.extra.lines[0]), 9, pp)) : L("", !0)
    ], 8, dp));
  }
};
function Gl(e, t, n) {
  const o = t / 2, s = n / 2, i = Math.min(t * 0.14, n * 0.33), a = Math.min(n * 0.14, t * 0.24), l = `M0 0 H${t} V${n} H0Z`;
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
      return [`M0 0H${t}V${n - a}C${t * 0.65} ${n - 3 * a} ${t * 0.35} ${n + a} 0 ${n - a}Z`];
    case "data":
      return [`M${i} 0H${t}L${t - i} ${n}H0Z`];
    case "database":
      return [
        `M0 ${a}A${o} ${a} 0 0 1 ${t} ${a}V${n - a}A${o} ${a} 0 0 1 0 ${n - a}Z`,
        `M0 ${a}A${o} ${a} 0 0 0 ${t} ${a}`
      ];
    case "preparation":
      return [`M${i} 0H${t - i}L${t} ${s} ${t - i} ${n}H${i}L0 ${s}Z`];
    case "subprocess":
      return [l, `M${i * 0.66} 0V${n}M${t - i * 0.66} 0V${n}`];
    case "delay": {
      const c = Math.min(t * 0.5, s);
      return [`M0 0H${t - c}A${c} ${s} 0 0 1 ${t - c} ${n}H0Z`];
    }
    case "cloud":
      return [mp(t, n)];
    case "server":
      return [
        l,
        `M0 ${n * 0.24}H${t}M0 ${n * 0.76}H${t} M${i * 0.5} ${n * 0.12}h${i * 0.4}m${i * 0.3} 0h${i * 0.4} M${i * 0.5} ${n * 0.88}h${i * 0.4}m${i * 0.3} 0h${i * 0.4}`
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
      return [`M0 0H${t - i}L${t} ${i}V${n}H0Z`, `M${t - i} 0V${i}H${t}`];
    case "lane":
      return [l, `M0 ${Math.min(32, n / 2)}H${t}`];
    default:
      return [l];
  }
}
function mp(e, t) {
  const n = (o, s) => e * o + " " + t * s;
  return `M${n(0.24, 0.92)} C${n(-0.06, 0.96)} ${n(-0.07, 0.42)} ${n(0.14, 0.36)}
    C${n(0.11, 0.12)} ${n(0.34, 0.02)} ${n(0.43, 0.14)}
    C${n(0.56, -0.1)} ${n(0.8, 0.02)} ${n(0.8, 0.29)}
    C${n(1.09, 0.29)} ${n(1.04, 0.89)} ${n(0.82, 0.86)}
    C${n(0.76, 1.05)} ${n(0.58, 1.01)} ${n(0.51, 0.91)}
    C${n(0.46, 1.01)} ${n(0.32, 1.04)} ${n(0.24, 0.92)}Z`;
}
function Z2({ type: e, w: t, h: n }) {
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
    const l = Math.min(n / 2, 32);
    return { x: t / 2, y: l / 2, w: t - 12, h: l };
  }
  const [s, i, a] = o[e] || [0.9, 0.86, 0.5];
  return { x: t / 2, y: n * a, w: t * s, h: n * i };
}
const gp = ["transform", "data-item"], yp = ["d"], bp = ["width", "height"], wp = ["d", "stroke", "fill", "pointer-events", "stroke-width", "stroke-dasharray"], kp = ["d", "stroke", "stroke-width"], xp = ["fill", "font-size", "font-weight", "font-family"], $p = ["x", "y"], A1 = {
  __name: "ShapeNode",
  props: { item: { type: Object, required: !0 }, interactive: Boolean },
  setup(e) {
    const t = e, n = U(() => Gl(t.item.type, t.item.w, t.item.h)), o = U(
      () => ["system", "zone", "heading"].includes(t.item.type) || t.item.icon || t.item.detail
    ), s = U(() => aa(t.item.label, Z2(t.item), t.item.fontSize, t.item.bold));
    return (i, a) => (g(), $("g", {
      transform: "translate(" + e.item.x + " " + e.item.y + ")",
      "data-item": e.interactive ? e.item.id : null
    }, [
      b("title", null, M(e.item.detail ? e.item.label + " · " + e.item.detail : e.item.label), 1),
      e.item.type === "system" && e.item.fill !== "none" ? (g(), $("path", {
        key: 0,
        d: n.value[0],
        transform: "translate(0 3)",
        fill: "#233f69",
        "fill-opacity": ".07"
      }, null, 8, yp)) : L("", !0),
      e.interactive ? (g(), $("rect", {
        key: 1,
        width: e.item.w,
        height: r(ln)(e.item) ? Math.min(48, e.item.h) : e.item.h,
        fill: "transparent"
      }, null, 8, bp)) : L("", !0),
      b("path", {
        d: n.value[0],
        stroke: e.item.stroke,
        fill: e.item.fill,
        "pointer-events": r(ln)(e.item) ? "stroke" : null,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, wp),
      n.value[1] ? (g(), $("path", {
        key: 2,
        d: n.value[1],
        stroke: e.item.stroke,
        fill: "none",
        "stroke-width": e.item.strokeWidth
      }, null, 8, kp)) : L("", !0),
      o.value ? (g(), se(vp, {
        key: 3,
        item: e.item
      }, null, 8, ["item"])) : e.item.label ? (g(), $("text", {
        key: 4,
        fill: e.item.color,
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 510,
        "font-family": r(Ba),
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, [
        (g(!0), $(Z, null, ye(s.value.lines, (l, c) => (g(), $("tspan", {
          key: c,
          x: s.value.x,
          y: s.value.y + c * s.value.step
        }, M(l), 9, $p))), 128))
      ], 8, xp)) : L("", !0)
    ], 8, gp));
  }
}, Mp = ["data-item"], _p = { key: 0 }, zp = ["d", "stroke", "stroke-width"], Cp = ["d", "stroke", "stroke-width", "stroke-dasharray"], Sp = ["d", "fill"], Ep = { key: 3 }, Op = ["x", "y", "width", "height"], jp = ["font-family"], Lp = ["x", "y"], Ap = {
  __name: "ConnectorNode",
  props: {
    item: { type: Object, required: !0 },
    line: { type: Object, required: !0 },
    interactive: Boolean,
    selected: Boolean
  },
  setup(e) {
    const t = e, n = U(() => t.line.caption);
    return (o, s) => (g(), $("g", {
      "data-item": e.interactive ? e.item.id : null,
      fill: "none"
    }, [
      e.item.label ? (g(), $("title", _p, M(e.item.label), 1)) : L("", !0),
      e.interactive ? (g(), $("path", {
        key: 1,
        d: e.line.path,
        stroke: e.selected ? "#9cc7ff" : "transparent",
        "stroke-width": e.selected ? e.item.strokeWidth + 6 : 16
      }, null, 8, zp)) : L("", !0),
      b("path", {
        d: e.line.path,
        stroke: e.item.stroke,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, Cp),
      e.line.arrows ? (g(), $("path", {
        key: 2,
        d: e.line.arrows,
        fill: e.item.stroke
      }, null, 8, Sp)) : L("", !0),
      e.item.label ? (g(), $("g", Ep, [
        b("rect", {
          x: e.line.label.x - n.value.width / 2 - 5,
          y: e.line.label.y - n.value.height / 2 - 2,
          width: n.value.width + 10,
          height: n.value.height + 4,
          fill: "#ffffff",
          rx: "4"
        }, null, 8, Op),
        b("text", {
          fill: "#445c78",
          "font-size": "15",
          "font-weight": "540",
          "font-family": r(Ba),
          "text-anchor": "middle",
          "dominant-baseline": "central"
        }, [
          (g(!0), $(Z, null, ye(n.value.lines, (i, a) => (g(), $("tspan", {
            key: a,
            x: n.value.x,
            y: n.value.y + a * n.value.step
          }, M(i), 9, Lp))), 128))
        ], 8, jp)
      ])) : L("", !0)
    ], 8, Mp));
  }
}, Tp = {
  "stroke-linejoin": "round",
  "stroke-linecap": "round"
}, Fa = {
  __name: "DiagramScene",
  props: {
    page: { type: Object, required: !0 },
    interactive: Boolean,
    selection: { type: Array, default: () => [] }
  },
  setup(e) {
    const t = e, n = U(() => Gs(t.page)), o = U(() => new Set(t.selection)), s = U(() => t.page.shapes.filter((a) => a.type === "lane" || a.type === "zone")), i = U(() => t.page.shapes.filter((a) => a.type !== "lane" && a.type !== "zone"));
    return (a, l) => (g(), $("g", Tp, [
      (g(!0), $(Z, null, ye(s.value, (c) => (g(), se(A1, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128)),
      (g(!0), $(Z, null, ye(e.page.connectors, (c) => (g(), se(Ap, {
        key: c.id,
        item: c,
        line: n.value.get(c.id),
        interactive: e.interactive,
        selected: o.value.has(c.id)
      }, null, 8, ["item", "line", "interactive", "selected"]))), 128)),
      (g(!0), $(Z, null, ye(i.value, (c) => (g(), se(A1, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128))
    ]));
  }
}, qa = 4 * 1024 * 1024, lo = 2e3, Xl = 4096, Xs = 4e3, dt = 1e6, No = ["#ffe589", "#ffc8dc", "#deceff", "#c6e6ff", "#bcf1d7", "#ffcfad", "#fffefb"], Mo = ["#273650", "#0b64ca", "#ad3164", "#7451c5", "#117457", "#b75020", "#ffffff"], Zl = {
  note: [184, 176, No[0], 21],
  text: [260, 56, Mo[0], 26],
  rectangle: [200, 104, No[3], 20],
  ellipse: [180, 122, No[4], 20],
  diamond: [192, 154, No[2], 19],
  frame: [580, 400, "#7391b7", 22],
  pen: [1, 1, Mo[0], 20],
  comment: [24, 24, "#194fd1", 16],
  arrow: [154, 1, Mo[0], 20]
}, Y2 = Object.keys(Zl), Pp = (e) => Zl[e][2];
function hs() {
  return crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join("");
}
const Ip = ["id", "type", "x", "y", "w", "h", "color", "text", "fontSize", "bold", "locked", "votes", "z"], Dp = {
  pen: ["points"],
  arrow: ["flipX", "flipY", "from", "to"],
  comment: ["author", "by", "at", "parent", "resolved"]
};
function J2() {
  throw Error(d("Ongeldige whiteboardgegevens. Controleer het bestand of de invoer."));
}
function Me(e) {
  e || J2();
}
const ui = (e) => !!e && typeof e == "object" && !Array.isArray(e), _n = (e) => typeof e == "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(e) && !["__proto__", "constructor", "prototype"].includes(e), Ha = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), go = (e, t, n) => Number.isFinite(e) && e >= t && e <= n, Cs = (e) => (Me(typeof e == "boolean"), e), Rp = (e) => (Me(Array.isArray(e) && e.length >= 2 && e.length <= Xl), e.map((t) => (Me(Array.isArray(t) && t.length === 2 && t.every((n) => go(n, 0, 1))), [...t])));
function Np(e) {
  Me(ui(e) && Object.keys(e).length <= 1e3);
  const t = {};
  for (const n of Object.keys(e).sort())
    Me(_n(n) && e[n] === !0), t[n] = !0;
  return t;
}
function Bp(e) {
  const { author: t, by: n, at: o, parent: s, resolved: i } = e;
  return Me(typeof t == "string" && t.length <= 100 && !new RegExp("\\p{Cs}", "u").test(t) && _n(n)), Me(Number.isSafeInteger(o) && go(o, 0, 864e13)), Me(s === null || _n(s) && s !== e.id), { author: t, by: n, at: o, parent: s, resolved: Cs(i) };
}
function Yl(e) {
  Me(ui(e) && _n(e.id) && Y2.includes(e.type));
  const { id: t, type: n, x: o, y: s, w: i, h: a, color: l, text: c, fontSize: f, bold: u, locked: h, votes: p, z: v } = e;
  Me(Object.keys(e).every((y) => Ip.includes(y) || Dp[n]?.includes(y))), Me(go(o, -dt, dt) && go(s, -dt, dt)), Me(go(i, 1, 2e4) && go(a, 1, 2e4)), Me(Ha(l) && go(f, 10, 96) && Number.isSafeInteger(v)), Me(typeof c == "string" && c.length <= Xs && !new RegExp("\\p{Cs}", "u").test(c));
  const m = {
    id: t,
    type: n,
    x: o,
    y: s,
    w: i,
    h: a,
    color: l,
    text: c,
    fontSize: f,
    bold: Cs(u),
    locked: Cs(h),
    votes: Np(p),
    z: v
  };
  if (n === "arrow") {
    m.flipX = Cs(e.flipX), m.flipY = Cs(e.flipY);
    for (const y of ["from", "to"])
      Object.hasOwn(e, y) && (Me(_n(e[y]) && e[y] !== t), m[y] = e[y]);
  }
  return n === "comment" && Object.assign(m, Bp(e)), n === "pen" && (m.points = Rp(e.points)), m;
}
function co(e, t = {}) {
  Me(Y2.includes(e));
  const [n, o, s, i] = Zl[e];
  return Yl({
    id: hs(),
    x: 0,
    y: 0,
    w: n,
    h: o,
    color: s,
    fontSize: i,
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
function ra(e) {
  const t = new Blob([JSON.stringify({ version: 1, items: e })], { type: "application/json" });
  if (t.size > qa || e.length > lo)
    throw Error(d("Het whiteboard is te groot. Verwijder enkele objecten."));
  return t;
}
function Ua(e) {
  Me(ui(e) && e.version === 1 && Array.isArray(e.items)), Me(Object.keys(e).every((n) => ["version", "items"].includes(n))), Me(e.items.length <= lo);
  const t = e.items.map(Yl);
  return Me(new Set(t.map((n) => n.id)).size === t.length), ra(t), { version: 1, items: t };
}
async function Q2(e) {
  if (e == null || e.size === 0) return { version: 1, items: [] };
  Me(e.size <= qa);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    J2();
  }
  return Ua(t);
}
const tt = (e, t, n) => Math.min(n, Math.max(t, e)), Ft = (e) => Math.round(e * 100) / 100, At = (e) => tt(Ft(e), -dt, dt), Bi = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Wt = ({ x: e, y: t, w: n, h: o }) => ({ x: e + n / 2, y: t + o / 2 }), la = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y, ca = (e, t) => t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h;
function Et(e, t = 0) {
  if (!e.length) return null;
  let n = 1 / 0, o = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const { x: a, y: l, w: c = 0, h: f = 0 } of e)
    n = Math.min(n, a), o = Math.min(o, l), s = Math.max(s, a + c), i = Math.max(i, l + f);
  return { x: n - t, y: o - t, w: s - n + t * 2, h: i - o + t * 2 };
}
function zn(e, t, n) {
  return { ...e, x: At(e.x + t), y: At(e.y + n) };
}
function Jl(e, t) {
  const n = Wt(e);
  return zn(e, t.x - n.x, t.y - n.y);
}
function Ql(e, t) {
  const n = (o) => o.type === "frame" ? 0 : o.type === "arrow" ? 1 : 2;
  return n(e) - n(t) || e.z - t.z || (e.id < t.id ? -1 : 1);
}
function Ds(e, t) {
  const n = e.filter((s) => s.type === "frame");
  if (!n.length) return e;
  const o = new Set(e.map((s) => s.id));
  return t.filter((s) => o.has(s.id) || n.some((i) => ca(i, s)));
}
function Vp(e, t) {
  return {
    x: At(e.x),
    y: At(e.y),
    w: tt(Ft(e.w), t, 2e4),
    h: tt(Ft(e.h), t, 2e4)
  };
}
function ec(e, t, n, o, s = [], i = !1) {
  const a = o ? { color: o } : {};
  if (n !== "pen" && i) return Jl(co(n, a), e);
  const l = n === "arrow", c = Vp(Et(n === "pen" ? s : [e, t]), l || n === "pen" ? 1 : 44);
  if (l && Object.assign(a, { flipX: t.x < e.x, flipY: t.y < e.y }), n === "pen") {
    const f = (u) => tt(Math.round(u * 1e4) / 1e4, 0, 1);
    a.points = s.map((u) => [f((u.x - c.x) / c.w), f((u.y - c.y) / c.h)]), a.points.length === 1 && a.points.push([1, 1]);
  }
  return co(n, { ...c, ...a });
}
function Fp(e, t, n, o) {
  const s = ["pen", "arrow"].includes(e.type) ? 1 : 40, i = t.includes("w"), a = t.includes("n"), l = tt(Ft(e.w + (i ? -n : n)), s, 2e4), c = tt(Ft(e.h + (a ? -o : o)), s, 2e4), f = At(e.x + (i ? e.w - l : 0)), u = At(e.y + (a ? e.h - c : 0));
  return { ...e, x: f, y: u, w: l, h: c };
}
function qp(e, t) {
  const n = Et(e), o = Wt(n);
  if (t === "center") return e.map((l) => ({ ...l, x: At(o.x - l.w / 2) }));
  if (t === "left") return e.map((l) => ({ ...l, x: n.x }));
  if (t === "top") return e.map((l) => ({ ...l, y: n.y }));
  const s = e.toSorted((l, c) => l.x - c.x), i = (n.w - s.reduce((l, c) => l + c.w, 0)) / (s.length - 1);
  let a = n.x;
  return s.map((l) => {
    const c = { ...l, x: At(a) };
    return a += l.w + i, c;
  });
}
const mn = (e) => e && ["note", "text", "rectangle", "ellipse", "diamond"].includes(e.type), di = (e) => e.type === "arrow" && !!(e.from || e.to);
function T1(e, t, n = "") {
  return e.findLast(
    (o) => mn(o) && o.id !== n && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h
  );
}
function P1(e, t) {
  const n = Wt(e), o = t.x - n.x, s = t.y - n.y, i = Math.abs(o) / (e.w / 2), a = Math.abs(s) / (e.h / 2), l = e.type === "ellipse" ? Math.hypot(i, a) : e.type === "diamond" ? i + a : Math.max(i, a), c = Math.min(1, 1 / l + 7 / Math.max(1, Bi(n, t)));
  return { x: n.x + o * c, y: n.y + s * c };
}
function Hp(e) {
  const { x: t, y: n, w: o, h: s, flipX: i, flipY: a } = e;
  return [
    { x: t + (i ? o : 0), y: n + (a ? s : 0) },
    { x: t + (i ? 0 : o), y: n + (a ? 0 : s) }
  ];
}
function oo(e, t) {
  if (!di(e)) return e;
  const n = t.get(e.from), o = t.get(e.to), [s, i] = Hp(e), a = mn(n) ? P1(n, mn(o) ? Wt(o) : i) : s, l = mn(o) ? P1(o, mn(n) ? Wt(n) : s) : i;
  return {
    ...e,
    x: Ft(Math.min(a.x, l.x)),
    y: Ft(Math.min(a.y, l.y)),
    w: Math.max(1, Ft(Math.abs(l.x - a.x))),
    h: Math.max(1, Ft(Math.abs(l.y - a.y))),
    flipX: l.x < a.x,
    flipY: l.y < a.y
  };
}
function tc(e) {
  return {
    ...e,
    x: At(e.x),
    y: At(e.y),
    w: tt(e.w, 1, 2e4),
    h: tt(e.h, 1, 2e4)
  };
}
function ed(e, t, n) {
  const o = /* @__PURE__ */ new Map(), s = { ...e };
  return mn(t) && (s.from = t.id, o.set(t.id, t)), mn(n) && (s.to = n.id, o.set(n.id, n)), tc(oo(s, o));
}
function nc(e, t, n = "#617295") {
  return ed(ec(Wt(e), Wt(t), "arrow", n), e, t);
}
function td(e, t) {
  const n = tc(oo(e, t));
  return delete n.from, delete n.to, n;
}
function Up(e, t, n) {
  const o = new Map(e.map((s) => [s.id, hs()]));
  return e.map((s) => {
    const i = zn({ ...tc(s), id: o.get(s.id), votes: {}, locked: !1 }, t, n);
    for (const a of ["from", "to"])
      o.has(s[a]) ? i[a] = o.get(s[a]) : delete i[a];
    return i;
  });
}
const oc = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif', Kp = 'Arial, "Liberation Sans", sans-serif', Ei = typeof document > "u" ? null : document.createElement("canvas").getContext("2d");
function Yr(e) {
  const t = e.slice(1).match(/../g).map((a) => Number.parseInt(a, 16) / 255), [n, o, s] = t.map((a) => a <= 0.04045 ? a / 12.92 : ((a + 0.055) / 1.055) ** 2.4), i = 0.2126 * n + 0.7152 * o + 0.0722 * s;
  return i >= 0.28 ? "#1b2840" : i >= 0.18 ? "#000000" : "#ffffff";
}
function Wp(e, t, n, o) {
  let s = "";
  for (const i of e) {
    if (s && !o(s + i) && (t.push(s), s = ""), t.length >= n) break;
    s += i;
  }
  return s;
}
function Gp(e, t, n, o, s, i) {
  Ei && (Ei.font = (s ? "bold " : "") + o + "px " + i);
  const a = (c) => (Ei ? Ei.measureText(c).width : c.length * o * 0.56) <= t, l = [];
  for (const c of e.split(`
`)) {
    let f = "";
    for (const u of c.split(/\s+/)) {
      if (f && !a(f + " " + u) && (l.push(f), f = ""), a(u))
        f = f ? f + " " + u : u;
      else if (f = Wp(u, l, n, a), l.length >= n) return { lines: l, clipped: !0 };
      if (l.length >= n) return { lines: l, clipped: !0 };
    }
    if (l.length >= n) return { lines: l, clipped: !0 };
    l.push(f);
  }
  return { lines: l, clipped: !1 };
}
function Xp({ type: e, text: t, w: n, h: o, fontSize: s, bold: i }, a = oc) {
  if (!t || ["pen", "arrow"].includes(e)) return null;
  const l = e === "frame", c = l || e === "text", f = e === "diamond" ? 0.49 : e === "ellipse" ? 0.72 : 1, u = e === "text" ? 0 : f < 1 ? 3 : 14, h = n * f - (l ? 54 : u * 2), p = l ? Math.min(o, 59) : o * f - u * 2;
  if (h < 10 || p < 10) return null;
  let v = Math.min(s, Math.floor(p / 1.22)), m;
  for (; ; ) {
    const k = l ? 1 : tt(Math.floor(p / (v * 1.22)), 1, 200);
    if (m = Gp(t, h, k, v, i, a), !m.clipped || v <= 12) break;
    v = Math.max(12, Math.floor(v * 0.85));
  }
  if (m.clipped) {
    const k = m.lines.length - 1;
    m.lines[k] = Array.from(m.lines[k]).slice(0, -2).join("") + "…";
  }
  const y = v * 1.22, w = l ? p / 2 : o / 2;
  return {
    lines: m.lines,
    x: l ? 38 : c ? u : n / 2,
    y: w - (m.lines.length - 1) * y / 2 + v * 0.34,
    anchor: c ? "start" : "middle",
    size: v,
    step: y
  };
}
function Zp({ w: e, h: t, flipX: n, flipY: o }) {
  t === 1 && e > 1 && (t = 0), e === 1 && t > 1 && (e = 0);
  const s = n ? 0 : e, i = o ? 0 : t, a = Math.atan2(2 * i - t, 2 * s - e), l = Math.min(16, 0.45 * Math.hypot(e, t)), c = (f) => [Ft(s - l * Math.cos(f)), Ft(i - l * Math.sin(f))];
  return "M" + [e - s, t - i] + "L" + [s, i] + "M" + c(a - 0.49) + "L" + [s, i] + " " + c(a + 0.49);
}
function Yp({ w: e, h: t, points: n }) {
  return "M" + n.map(([o, s]) => [Ft(o * e), Ft(s * t)]).join("L");
}
const Jp = ["transform"], Qp = {
  key: 0,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  fill: "none"
}, e5 = ["d"], t5 = ["d", "stroke", "stroke-width"], n5 = { key: 1 }, o5 = ["width", "height"], s5 = ["width", "height", "fill"], i5 = ["width", "height", "stroke"], a5 = ["width", "height", "fill"], r5 = ["fill"], l5 = { key: 2 }, c5 = ["d"], u5 = ["d"], d5 = ["d", "fill"], f5 = ["d"], h5 = ["width", "height"], p5 = ["fill", "stroke"], v5 = ["cx", "cy", "rx", "ry"], m5 = ["points"], g5 = ["width", "height", "rx"], y5 = ["font-family", "font-size", "font-weight", "text-anchor", "fill"], b5 = ["x", "y"], w5 = ["transform"], k5 = ["font-family"], x5 = ["transform"], sc = {
  __name: "BoardItem",
  props: { item: { type: Object, required: !0 }, editing: Boolean, exporting: Boolean },
  setup(e) {
    const t = e, n = U(() => t.item), o = U(() => ["arrow", "pen"].includes(n.value.type)), s = U(() => n.value.type === "arrow" ? Zp(n.value) : Yp(n.value)), i = U(() => Math.min(17, n.value.h / 7, n.value.w / 7)), a = U(() => {
      const { w: p, h: v } = n.value, m = Math.min(6, p / 4, v / 4);
      return `M${m} 0H${p - m}Q${p} 0 ${p} ${m}V${v - i.value}L${p - i.value} ${v}H${m}Q0 ${v} 0 ${v - m}V${m}Q0 0 ${m} 0Z`;
    }), l = U(() => t.exporting ? Kp : oc), c = U(() => t.editing ? null : Xp(n.value, l.value)), f = U(() => {
      const p = n.value.color;
      return t.exporting ? p : p === "#566987" ? "var(--wb-sub)" : p === Mo[0] ? "var(--wb-ink)" : p;
    }), u = U(() => n.value.type === "frame" ? t.exporting ? Mo[0] : "var(--wb-ink)" : n.value.type === "text" ? f.value : Yr(n.value.color)), h = U(() => Object.keys(n.value.votes).length);
    return (p, v) => (g(), $("g", {
      transform: "translate(" + n.value.x + " " + n.value.y + ")"
    }, [
      o.value ? (g(), $("g", Qp, [
        e.exporting ? L("", !0) : (g(), $("path", {
          key: 0,
          d: s.value,
          stroke: "transparent",
          "stroke-width": "16",
          "pointer-events": "stroke"
        }, null, 8, e5)),
        b("path", {
          d: s.value,
          stroke: f.value,
          "stroke-width": n.value.type === "pen" ? 3 : 3.5
        }, null, 8, t5)
      ])) : n.value.type === "frame" ? (g(), $("g", n5, [
        b("rect", {
          y: "3",
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "#263d65",
          opacity: ".055",
          "pointer-events": "none"
        }, null, 8, o5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: e.exporting ? "#ffffff" : "var(--wb-paper)",
          "pointer-events": "none"
        }, null, 8, s5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "none",
          stroke: e.exporting ? "#d9e0ed" : "var(--wb-line)",
          "stroke-width": "1.5"
        }, null, 8, i5),
        b("rect", {
          width: n.value.w,
          height: Math.min(59, n.value.h),
          rx: "17",
          fill: n.value.color,
          "fill-opacity": ".065"
        }, null, 8, a5),
        n.value.w > 30 && n.value.h > 42 ? (g(), $("rect", {
          key: 0,
          x: "19",
          y: "18",
          width: "7",
          height: "24",
          rx: "3.5",
          fill: n.value.color
        }, null, 8, r5)) : L("", !0)
      ])) : n.value.type === "note" ? (g(), $("g", l5, [
        b("path", {
          d: a.value,
          transform: "translate(0 4)",
          fill: "#193561",
          opacity: ".055"
        }, null, 8, c5),
        b("path", {
          d: a.value,
          transform: "translate(0 2)",
          fill: "#193561",
          opacity: ".08"
        }, null, 8, u5),
        b("path", {
          d: a.value,
          fill: n.value.color,
          stroke: "#1b2840",
          "stroke-opacity": ".04"
        }, null, 8, d5),
        b("path", {
          d: "M" + [n.value.w - i.value, n.value.h] + "v-" + i.value + "h" + i.value + "Z",
          fill: "#172339",
          opacity: ".14"
        }, null, 8, f5)
      ])) : n.value.type === "text" ? (g(), $("rect", {
        key: 3,
        width: n.value.w,
        height: n.value.h,
        fill: "transparent"
      }, null, 8, h5)) : (g(), $("g", {
        key: 4,
        fill: n.value.color,
        stroke: r(Yr)(n.value.color),
        "stroke-opacity": ".12",
        "stroke-width": "2",
        "stroke-linejoin": "round"
      }, [
        n.value.type === "ellipse" ? (g(), $("ellipse", {
          key: 0,
          cx: n.value.w / 2,
          cy: n.value.h / 2,
          rx: n.value.w / 2,
          ry: n.value.h / 2
        }, null, 8, v5)) : n.value.type === "diamond" ? (g(), $("polygon", {
          key: 1,
          points: [n.value.w / 2, 0, n.value.w, n.value.h / 2, n.value.w / 2, n.value.h, 0, n.value.h / 2].join(" ")
        }, null, 8, m5)) : (g(), $("rect", {
          key: 2,
          width: n.value.w,
          height: n.value.h,
          rx: n.value.h <= 50 ? n.value.h / 2 : 16
        }, null, 8, g5))
      ], 8, p5)),
      c.value ? (g(), $("text", {
        key: 5,
        "font-family": l.value,
        "font-size": c.value.size,
        "font-weight": n.value.bold ? 700 : 400,
        "text-anchor": c.value.anchor,
        fill: u.value,
        "pointer-events": "none"
      }, [
        (g(!0), $(Z, null, ye(c.value.lines, (m, y) => (g(), $("tspan", {
          key: y,
          x: c.value.x,
          y: c.value.y + y * c.value.step
        }, M(m), 9, b5))), 128))
      ], 8, y5)) : L("", !0),
      h.value ? (g(), $("g", {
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
          "font-family": l.value,
          "font-size": "12",
          "font-weight": "700",
          fill: "#fff",
          "text-anchor": "middle"
        }, M(h.value), 9, k5)
      ], 8, w5)) : L("", !0),
      n.value.locked && !e.exporting ? (g(), $("g", {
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
      ])], 8, x5)) : L("", !0)
    ], 8, Jp));
  }
}, $5 = ["viewBox"], Ka = {
  __name: "BoardPreview",
  props: {
    items: { type: Array, required: !0 },
    frame: Object,
    padding: { type: Number, default: 24 }
  },
  setup(e) {
    const t = e, n = U(() => {
      const s = new Map(t.items.map((i) => [i.id, i]));
      return t.items.filter((i) => i.type !== "comment").map((i) => oo(i, s)).filter((i) => !t.frame || la(t.frame, i)).sort(Ql);
    }), o = U(() => {
      const s = Et(t.frame ? [t.frame] : n.value, t.padding);
      return s ? [s.x, s.y, s.w, s.h].join(" ") : "0 0 1 1";
    });
    return (s, i) => (g(), $("svg", {
      viewBox: o.value,
      class: "wb-preview",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      (g(!0), $(Z, null, ye(n.value, (a) => (g(), se(sc, {
        key: a.id,
        item: a,
        exporting: ""
      }, null, 8, ["item"]))), 128))
    ], 8, $5));
  }
}, nd = "#273650", ic = "#566987", os = "#ffeb99", ss = "#baf2dc", is = "#c5e3ff", Zs = "#ffcbda", ac = "#ddd4ff", M5 = "#ffd6ae", fi = "#15966d", hi = "#2872d7", od = "#8055ce", Wa = "#d75674", rc = "#e68d29";
function pi(e, t, n, o, s, i, a, l, c = !1) {
  return co(e, { x: t, y: n, w: o, h: s, text: i, color: a, fontSize: l, bold: c });
}
const Ys = (e, t, n, o, s, i = 20, a = nd, l = !1) => pi("text", e, t, n, o, s, a, i, l), vi = (e, t, n, o, s, i) => pi("frame", e, t, n, o, s, i, 24, !0), so = (e, t, n, o, s, i, a = 22) => pi("note", e, t, n, o, s, i, a), sd = (e, t, n, o, s, i, a = 21) => pi("rectangle", e, t, n, o, s, i, a, !0);
function mi(e, t, n, o) {
  return [
    Ys(0, 0, 908, 58, e, 44, nd, !0),
    Ys(1, 63, 998, 34, t, 21, ic),
    sd(1036, 12, 204, 44, n, o, 17)
  ];
}
function _5() {
  const e = mi(
    d("De eerste week in Orbit"),
    d("Van een eerste bezoek tot het eerste gedeelde project. Waar loopt een nieuw team vast?"),
    d("Klantreis"),
    ac
  ), t = [
    [
      d("Ontdekken"),
      d("Een eerste indruk"),
      d("“Kan ik mijn eigen bestanden meenemen?”"),
      d("Toon een voorbeeldproject met geïmporteerde bestanden."),
      is,
      hi
    ],
    [
      d("Instellen"),
      d("Een leeg scherm"),
      d("“Ik weet niet met welk sjabloon ik moet beginnen.”"),
      d("Stel een sjabloon voor op basis van het teamdoel."),
      os,
      rc
    ],
    [
      d("Uitnodigen"),
      d("De eerste collega"),
      d("“Wat kan mijn collega straks zien?”"),
      d("Laat de toegangsrechten zien voordat de uitnodiging vertrekt."),
      Zs,
      Wa
    ],
    [
      d("Terugkomen"),
      d("Een nieuw ritme"),
      d("“Ik wil meteen zien wat er is veranderd.”"),
      d("Begin de volgende sessie met een overzicht van nieuwe reacties."),
      ss,
      fi
    ]
  ];
  let n;
  for (const [o, [s, i, a, l, c, f]] of t.entries()) {
    const u = o * 318, h = sd(u + 24, 142, 238, 66, o + 1 + "   " + s, c, 23);
    n && e.push(nc(n, h)), e.push(
      h,
      vi(u, 242, 286, 372, i, f),
      so(u + 22, 316, 242, 147, a, c, 22),
      Ys(u + 23, 485, 232, 27, d("Experiment"), 17, ic, !0),
      Ys(u + 23, 519, 237, 72, l, 19)
    ), n = h;
  }
  return e;
}
function z5() {
  const e = mi(
    d("Terugblik op de sprint"),
    d("Denk terug aan de afgelopen twee weken. Stem op de verandering die het meeste oplevert."),
    d("Teamoverleg"),
    ss
  ), t = [
    [
      d("Starten"),
      d("Wat willen we proberen?"),
      fi,
      ss,
      d("Test de eerste versie met twee klanten"),
      d("Spreek af wie de release begeleidt"),
      d("Reserveer tijd voor kleine verbeteringen")
    ],
    [
      d("Stoppen"),
      d("Wat kost te veel energie?"),
      Wa,
      Zs,
      d("Vergaderen zonder besluit of eigenaar"),
      d("Alle controles tot vrijdag uitstellen"),
      d("Dezelfde update in drie kanalen zetten")
    ],
    [
      d("Doorgaan"),
      d("Wat werkt al goed?"),
      hi,
      is,
      d("Samen lastige fouten uitzoeken"),
      d("Demo’s van vijf minuten op donderdag"),
      d("Ontwerp en techniek samen laten starten")
    ]
  ];
  for (const [n, [o, s, i, a, l, c, f]] of t.entries()) {
    const u = n * 424;
    e.push(
      vi(u, 140, 392, 454, o, i),
      Ys(u + 24, 204, 350, 34, s, 19, ic),
      so(u + 22, 259, 164, 162, l, a, 20),
      so(u + 207, 259, 164, 162, c, n === 1 ? M5 : os, 20),
      so(u + 22, 444, 349, 123, f, a, 21)
    );
  }
  return e;
}
function C5() {
  const e = mi(
    d("Een warm welkom"),
    d("Hoe helpen we nieuwe collega’s zich al op de eerste dag thuis te voelen?"),
    d("Brainstorm"),
    os
  ), t = pi("ellipse", 497, 287, 246, 168, d("Mijn eerste werkdag"), os, 28, !0), n = [
    [
      0,
      140,
      d("Vooraf"),
      hi,
      is,
      d("Stuur een persoonlijk welkomstbericht"),
      d("Deel een korte rondleiding op video")
    ],
    [824, 140, d("Kennismaken"), od, ac, d("Koppel een vast aanspreekpunt"), d("Plan een lunch met het team")],
    [0, 410, d("Aan de slag"), fi, ss, d("Geef één kleine, haalbare opdracht"), d("Werk het eerste uur samen")],
    [824, 410, d("Terugblikken"), Wa, Zs, d("Vraag wat nog onduidelijk is"), d("Sluit af met een eerste succes")]
  ];
  e.push(t);
  for (const [o, s, i, a, l, c, f] of n) {
    const u = so(o + 22, s + 72, 176, 146, c, l, 20), h = so(o + 219, s + 72, 176, 146, f, l, 20);
    e.push(vi(o, s, 416, 239, i, a), u, h, nc(t, o === 0 ? h : u, a));
  }
  return e;
}
function S5() {
  const e = mi(
    d("Vernieuwing van de website"),
    d("Van concept tot publicatie. Verplaats een kaart zodra de volgende stap kan beginnen."),
    d("Projectbord"),
    is
  ), t = [
    [
      d("Te doen"),
      hi,
      is,
      d("Mobiele navigatie testen"),
      d("Nieuwe productfoto’s uitzoeken"),
      d("Prijzen vergelijken op kleine schermen")
    ],
    [d("Bezig"), rc, os, d("Klantverhalen inkorten"), d("Een nieuwe aanmeldknop ontwerpen")],
    [d("Ter beoordeling"), od, ac, d("Contrast van de huisstijl controleren")],
    [d("Klaar"), fi, ss, d("Oude pagina’s doorverwijzen"), d("Nieuwe structuur afstemmen")]
  ];
  for (const [n, [o, s, i, ...a]] of t.entries()) {
    const l = n * 318;
    e.push(vi(l, 140, 286, 466, o, s));
    for (const [c, f] of a.entries()) e.push(so(l + 20, 211 + c * 128, 246, 109, f, i, 21));
  }
  return e;
}
function E5() {
  const e = mi(
    d("Lancering van de mobiele app"),
    d("Wat helpt of belemmert ons bij de introductie bij zakelijke klanten?"),
    d("SWOT-analyse"),
    Zs
  ), t = [
    [
      d("Sterktes"),
      fi,
      ss,
      d("Vaste groep actieve testers"),
      d("Bestaande koppelingen"),
      d("Ervaren supportteam")
    ],
    [d("Zwaktes"), Wa, Zs, d("Lange insteltijd"), d("Beperkte offline toegang"), d("Weinig trainingsmateriaal")],
    [
      d("Kansen"),
      hi,
      is,
      d("Nieuwe partnerkanalen"),
      d("Vraag vanuit buitendienst"),
      d("Pilot met drie organisaties")
    ],
    [
      d("Bedreigingen"),
      rc,
      os,
      d("Nieuwe inkoopeisen"),
      d("Twee grote concurrenten"),
      d("Krappe planning voor de zomer")
    ]
  ];
  for (const [n, [o, s, i, ...a]] of t.entries()) {
    const l = n % 2 * 634, c = 141 + Math.floor(n / 2) * 259;
    e.push(vi(l, c, 606, 234, o, s));
    for (const [f, u] of a.entries()) e.push(so(l + 20 + f * 193, c + 71, 179, 141, u, i, 20));
  }
  return e;
}
const ua = {
  journey: { title: d("Klantreis"), hint: d("Breng belangrijke momenten en knelpunten in kaart."), build: _5 },
  brainstorm: { title: d("Brainstorm"), hint: d("Verzamel ideeën en kies samen een richting."), build: C5 },
  retro: { title: d("Terugblik"), hint: d("Bespreek wat je wilt starten, stoppen en behouden."), build: z5 },
  kanban: { title: d("Kanbanbord"), hint: d("Verplaats werk van idee naar voltooiing."), build: S5 },
  swot: { title: d("SWOT-analyse"), hint: d("Leg interne en externe factoren naast elkaar."), build: E5 }
};
function lc(e, t) {
  Me(Object.hasOwn(ua, e));
  const n = ua[e].build(), o = Wt(Et(n));
  return n.map((s) => zn(s, t.x - o.x, t.y - o.y));
}
const id = Object.entries(ua).map(([e, { title: t, hint: n }]) => ({
  name: e,
  title: t,
  hint: n,
  items: lc(e, { x: 0, y: 0 })
}));
function Bo(e, t, n, o) {
  const s = e.createLinearGradient(0, t, 0, n);
  return o.forEach((i, a) => s.addColorStop(a / (o.length - 1), i)), s;
}
function en(e, t, n) {
  e.fillStyle = t, e.beginPath();
  for (const [o, s] of n) e.lineTo(o, s);
  e.closePath(), e.fill();
}
function Oi(e, t, n, o, s, i) {
  const a = [];
  for (let l = 1; l < n.length; l++) {
    const [c, f] = n[l - 1], [u, h] = n[l];
    for (let p = c; p < u; p += 4) {
      const v = f + (h - f) * (p - c) / (u - c);
      a.push([p, v + (Math.sin(p * 0.038) + Math.sin(p * 0.16) * 0.45 + t()) * i]);
    }
  }
  en(e, s, [[0, o], ...a, [1800, o]]);
}
function Jr(e, t, n, o, s, i) {
  e.fillStyle = i, e.fillRect(n - s * 0.014, o - s, s * 0.028, s);
  for (let a = 1; a < 13; a++) {
    const l = (0.035 + 0.012 * a) * s, c = o - s + a * s * 0.064;
    en(e, i, [
      [n, c - s * 0.08],
      [n + l * (0.7 + t() * 0.46), c + s * 0.09],
      [n, c + s * 0.014],
      [n - l * (0.7 + t() * 0.46), c + s * 0.1]
    ]);
  }
}
function O5(e, t) {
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
  Oi(e, t, n, 705, Bo(e, 350, 667, ["#ce7778", "#ffc398"]), 3), Oi(e, t, o, 705, Bo(e, 277, 660, ["#835c76", "#da9195"]), 3.5), en(e, "#efa68c", [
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
  ]), Oi(e, t, s, 705, Bo(e, 420, 667, ["#4a4b70", "#987687"]), 2.4), Oi(e, t, [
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
  ], 705, Bo(e, 445, 700, ["#1a3954", "#524968"]), 3);
  for (let a = 0; a < 1800; a += 3) {
    const l = 692 - 76 * Math.pow(Math.abs(a - 890) / 890, 1.56);
    Jr(e, t, a, l, 5 + t() * 44 * Math.abs(a - 890) / 890, "#283851"), e.fillRect(a, l - 1, 4, 706 - l);
  }
}
function j5(e, t) {
  e.fillStyle = Bo(e, 700, 1200, ["#f9b294", "#cc8385", "#796883", "#384466"]), e.fillRect(0, 700, 1800, 500);
  for (let n = 0; n < 5600; n++) {
    const o = t() * 1800, s = t() * 500, i = Math.pow(s / 500, 0.92), a = Math.abs(o - 1180) < 40 + t() * (105 + s * 0.35);
    e.fillStyle = a ? "#ffe9b680" : t() > 0.5 ? "#69476733" : "#ffc09744", e.fillRect(o, 700 + s, (8 + t() * 84) * (0.25 + i), 0.6 + i * 2);
  }
  for (const [n, o] of [
    [0, 770],
    [1316, 484]
  ])
    for (let s = 0; s < 520; s++) {
      const i = o * t(), a = 700 + t() * 170 * (1 - i / o);
      e.fillStyle = "#2838512b", e.fillRect(n ? 1800 - i : 0, a, i, t() * 2);
    }
}
function L5(e) {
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
function A5(e, t) {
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
    const s = t() * 695, i = 741 + s * 0.68;
    Jr(e, t, s, i, (60 + t() * 206) * (1.04 - s / 1055), n);
  }
  en(e, "#0c2135", [
    [1228, 1200],
    [1410, 1123],
    [1570, 1054],
    [1800, 934],
    [1800, 1200]
  ]);
  for (let o = 0; o < 78; o++) {
    const s = 1275 + t() * 540, i = 1210 - (s - 1275) * 0.46;
    Jr(e, t, s, i, (85 + t() * 240) * ((s - 1275) / 490), "#0c2135");
  }
}
function ad() {
  const e = document.createElement("canvas");
  e.width = 1800, e.height = 1200;
  const t = e.getContext("2d");
  let n = 9034;
  const o = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0, n / 4294967296);
  t.fillStyle = Bo(t, 0, 656, ["#55587c", "#c07689", "#ffac85", "#ffdb95"]), t.fillRect(0, 0, 1800, 700);
  const s = t.createRadialGradient(1180, 338, 82, 1180, 338, 500);
  s.addColorStop(0, "#ffca82cd"), s.addColorStop(1, "#ffbb7200"), t.fillStyle = s, t.fillRect(0, 0, 1800, 700), t.fillStyle = "#fff3c4", t.beginPath(), t.arc(1180, 338, 93, 0, 2 * Math.PI), t.fill(), O5(t, o), j5(t, o), L5(t), A5(t, o);
  const i = t.getImageData(0, 0, e.width, e.height);
  for (let a = 0; a < i.data.length; a += 4) {
    const l = (o() - 0.5) * 8;
    for (let c = 0; c < 3; c++) i.data[a + c] += l;
  }
  return t.putImageData(i, 0, 0), e;
}
const Io = {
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
const I1 = (...e) => {
  const t = /* @__PURE__ */ new Set();
  for (const n of e)
    if (typeof n == "string")
      for (const o of n.split(/\s+/))
        o && t.add(o);
  return [...t].join(" ");
};
function wr(e) {
  return e != null;
}
function T5(e, t = {}) {
  const n = t.attributeNames ?? {}, o = (p) => n[p] ?? p, s = e.size ?? e.width ?? Io.width, i = e.size ?? e.height ?? Io.height, a = e.aliases?.filter((p) => typeof p == "string" && p.trim() !== "").map((p) => `lucide-${p}`) ?? [], l = [...e.name ? [`lucide-${e.name}`] : [], ...a], c = t.className?.split(" ").filter(Boolean) ?? [], f = t.includeDefaultClasses === !1 ? I1(...c) : I1("lucide", ...l, ...c);
  let u = t.strokeWidth ?? Io["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const p = Number(u) * Number(e.size ?? e.width ?? Io.width) / Number(t.size ?? t.width ?? Io.width);
    Number.isFinite(p) && (u = p);
  }
  return [
    "svg",
    {
      ...Object.entries(Io).reduce((p, [v, m]) => (p[o(v)] = m, p), {}),
      ..."color" in t && t.color && {
        [o("stroke")]: t.color
      },
      ..."size" in t && wr(t.size) && {
        [o("width")]: t.size,
        [o("height")]: t.size
      },
      ..."width" in t && wr(t.width) && {
        [o("width")]: t.width
      },
      ..."height" in t && wr(t.height) && {
        [o("height")]: t.height
      },
      [o("stroke-width")]: u,
      ...f && {
        [o("class")]: f
      },
      [o("viewBox")]: `0 0 ${s} ${i}`,
      ...t.hasA11yProp === !1 ? {
        [o("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    e.node.map((p) => {
      const [v, m, y] = p, w = t.nonScalingStroke ? { [o("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return y ? [v, w, y] : [v, w];
    })
  ];
}
const P5 = (e) => {
  if (e == null || typeof e != "object")
    return !1;
  for (const t in e)
    if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null)
      return !0;
  return !1;
};
const I5 = (e) => e === "";
const D5 = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
const R5 = /* @__PURE__ */ Symbol("lucide-icons");
function N5() {
  return $o(R5, {});
}
const D1 = (...e) => {
  const t = e.find((n) => n != null);
  return I5(t) || t === !0;
}, B5 = ({
  name: e,
  iconNode: t,
  "icon-node": n,
  icon: o = {
    name: e && D5(e),
    node: t ?? n ?? [],
    size: 24,
    aliases: []
  },
  absoluteStrokeWidth: s,
  "absolute-stroke-width": i,
  nonScalingStroke: a,
  "non-scaling-stroke": l,
  strokeWidth: c,
  "stroke-width": f,
  size: u,
  width: h = u,
  height: p = u,
  color: v,
  ...m
}, { slots: y }) => {
  const {
    size: w,
    color: k,
    strokeWidth: x = 2,
    absoluteStrokeWidth: _ = !1,
    nonScalingStroke: C = !1,
    class: O = ""
  } = N5(), S = D1(
    s,
    i,
    _
  ), j = D1(
    a,
    l,
    C
  );
  delete m.class;
  const B = y.default?.(), [, A, N = []] = T5(o, {
    color: v ?? k,
    width: h ?? u ?? w,
    height: p ?? u ?? w,
    strokeWidth: c ?? f ?? x,
    absoluteStrokeWidth: S,
    nonScalingStroke: j,
    className: O,
    hasA11yProp: P5(m),
    attributes: m
  });
  return Xt("svg", A, [
    ...N.map(([q, I]) => Xt(q, I)),
    ...B ?? []
  ]);
};
function ee(e, t = []) {
  const n = typeof e == "string" ? {
    name: e,
    node: t
  } : e;
  return (o, { slots: s }) => Xt(
    B5,
    {
      ...o,
      icon: n
    },
    s.default ? { default: s.default } : void 0
  );
}
const V5 = {
  name: "align-center-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4", key: "14d6g8" }],
    ["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4", key: "1e2lrw" }],
    ["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1", key: "1fkdwx" }],
    ["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1", key: "1euafb" }]
  ]
}, F5 = ee(V5);
const q5 = {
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
}, H5 = ee(q5);
const U5 = {
  name: "align-horizontal-justify-center",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M12 2v20", key: "t6zp3m" }]
  ]
}, K5 = ee(U5);
const W5 = {
  name: "align-horizontal-justify-end",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "12", y: "7", rx: "2", key: "1ht384" }],
    ["path", { d: "M22 2v20", key: "40qfg1" }]
  ]
}, G5 = ee(W5);
const X5 = {
  name: "align-horizontal-justify-start",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "6", y: "5", rx: "2", key: "hsirpf" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, Z5 = ee(X5);
const Y5 = {
  name: "align-horizontal-space-between",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "3", y: "5", rx: "2", key: "j77dae" }],
    ["rect", { width: "6", height: "10", x: "15", y: "7", rx: "2", key: "bq30hj" }],
    ["path", { d: "M3 2v20", key: "1d2pfg" }],
    ["path", { d: "M21 2v20", key: "p059bm" }]
  ]
}, J5 = ee(Y5);
const Q5 = {
  name: "align-start-horizontal",
  size: 24,
  node: [
    ["rect", { width: "6", height: "16", x: "4", y: "6", rx: "2", key: "1n4dg1" }],
    ["rect", { width: "6", height: "9", x: "14", y: "6", rx: "2", key: "17khns" }],
    ["path", { d: "M22 2H2", key: "fhrpnj" }]
  ]
}, ev = ee(Q5);
const tv = {
  name: "align-start-vertical",
  size: 24,
  node: [
    ["rect", { width: "9", height: "6", x: "6", y: "14", rx: "2", key: "lpm2y7" }],
    ["rect", { width: "16", height: "6", x: "6", y: "4", rx: "2", key: "rdj6ps" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, nv = ee(tv);
const ov = {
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
}, sv = ee(ov);
const iv = {
  name: "align-vertical-justify-center",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 12h20", key: "9i4pu4" }]
  ]
}, av = ee(iv);
const rv = {
  name: "align-vertical-justify-end",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "12", rx: "2", key: "4l4tp2" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 22h20", key: "272qi7" }]
  ]
}, lv = ee(rv);
const cv = {
  name: "align-vertical-justify-start",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "6", rx: "2", key: "13squh" }],
    ["path", { d: "M2 2h20", key: "1ennik" }]
  ]
}, uv = ee(cv);
const dv = {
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
}, fv = ee(dv);
const hv = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
}, pv = ee(hv);
const vv = {
  name: "arrow-left-right",
  size: 24,
  node: [
    ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
    ["path", { d: "M4 7h16", key: "6tx8e3" }],
    ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
    ["path", { d: "M20 17H4", key: "h6l3hr" }]
  ]
}, mv = ee(vv);
const gv = {
  name: "arrow-left",
  size: 24,
  node: [
    ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
    ["path", { d: "M19 12H5", key: "x3x0zl" }]
  ]
}, rd = ee(gv);
const yv = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
}, Qr = ee(yv);
const bv = {
  name: "arrow-up-right",
  size: 24,
  node: [
    ["path", { d: "M7 7h10v10", key: "1tivn9" }],
    ["path", { d: "M7 17 17 7", key: "1vkiza" }]
  ]
}, Ga = ee(bv);
const wv = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
}, kv = ee(wv);
const xv = {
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
}, $v = ee(xv);
const Mv = {
  name: "bring-to-front",
  size: 24,
  node: [
    ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "2", key: "yj20xf" }],
    ["path", { d: "M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2", key: "1ltk23" }],
    ["path", { d: "M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2", key: "1q24h9" }]
  ]
}, _v = ee(Mv);
const zv = {
  name: "chart-column-increasing",
  size: 24,
  node: [
    ["path", { d: "M13 17V9", key: "1fwyjl" }],
    ["path", { d: "M18 17V5", key: "sfb6ij" }],
    ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
    ["path", { d: "M8 17v-3", key: "17ska0" }]
  ],
  aliases: ["bar-chart-4"]
}, el = ee(zv);
const Cv = {
  name: "check-check",
  size: 24,
  node: [
    ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
    ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
  ]
}, Sv = ee(Cv);
const Ev = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
}, Xa = ee(Ev);
const Ov = {
  name: "chevron-down",
  size: 24,
  node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
}, cc = ee(Ov);
const jv = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
}, ld = ee(jv);
const Lv = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
}, as = ee(Lv);
const Av = {
  name: "chevrons-down",
  size: 24,
  node: [
    ["path", { d: "m7 6 5 5 5-5", key: "1lc07p" }],
    ["path", { d: "m7 13 5 5 5-5", key: "1d48rs" }]
  ]
}, Tv = ee(Av);
const Pv = {
  name: "chevrons-left-right",
  size: 24,
  node: [
    ["path", { d: "m9 7-5 5 5 5", key: "j5w590" }],
    ["path", { d: "m15 7 5 5-5 5", key: "1bl6da" }]
  ]
}, Iv = ee(Pv);
const Dv = {
  name: "chevrons-up",
  size: 24,
  node: [
    ["path", { d: "m17 11-5-5-5 5", key: "e8nh98" }],
    ["path", { d: "m17 18-5-5-5 5", key: "2avn1x" }]
  ]
}, Rv = ee(Dv);
const Nv = {
  name: "circle",
  size: 24,
  node: [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]]
}, Bv = ee(Nv);
const Vv = {
  name: "cloud-check",
  size: 24,
  node: [
    ["path", { d: "m17 15-5.5 5.5L9 18", key: "15q87x" }],
    ["path", { d: "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327", key: "1xtj56" }]
  ]
}, Fv = ee(Vv);
const qv = {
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
}, Hv = ee(qv);
const Uv = {
  name: "cloud",
  size: 24,
  node: [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9", key: "1dankx" }]]
}, Kv = ee(Uv);
const Wv = {
  name: "columns-2",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M12 3v18", key: "108xh3" }]
  ],
  aliases: ["columns"]
}, cd = ee(Wv);
const Gv = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
}, gi = ee(Gv);
const Xv = {
  name: "corner-down-right",
  size: 24,
  node: [
    ["path", { d: "m15 10 5 5-5 5", key: "qqa56n" }],
    ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12", key: "z08zvw" }]
  ]
}, Zv = ee(Xv);
const Yv = {
  name: "corner-left-up",
  size: 24,
  node: [
    ["path", { d: "M14 9 9 4 4 9", key: "1af5af" }],
    ["path", { d: "M20 20h-7a4 4 0 0 1-4-4V4", key: "1blwi3" }]
  ]
}, Jv = ee(Yv);
const Qv = {
  name: "credit-card",
  size: 24,
  node: [
    ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2", key: "ynyp8z" }],
    ["line", { x1: "2", x2: "22", y1: "10", y2: "10", key: "1b3vmo" }],
    ["path", { d: "M6 14h2", key: "mk7k0u" }]
  ]
}, e6 = ee(Qv);
const t6 = {
  name: "crop",
  size: 24,
  node: [
    ["path", { d: "M6 2v14a2 2 0 0 0 2 2h14", key: "ron5a4" }],
    ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2", key: "7s9ehn" }]
  ]
}, n6 = ee(t6);
const o6 = {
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
}, s6 = ee(o6);
const i6 = {
  name: "download",
  size: 24,
  node: [
    ["path", { d: "M12 15V3", key: "m9g1x1" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
    ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
  ]
}, Co = ee(i6);
const a6 = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
}, ud = ee(a6);
const r6 = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
}, dd = ee(r6);
const l6 = {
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
}, c6 = ee(l6);
const u6 = {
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
}, d6 = ee(u6);
const f6 = {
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
}, h6 = ee(f6);
const p6 = {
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
}, v6 = ee(p6);
const m6 = {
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
}, g6 = ee(m6);
const y6 = {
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
}, fd = ee(y6);
const b6 = {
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
}, w6 = ee(b6);
const k6 = {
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
}, x6 = ee(k6);
const $6 = {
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
}, M6 = ee($6);
const _6 = {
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
}, z6 = ee(_6);
const C6 = {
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
}, hd = ee(C6);
const S6 = {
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
}, E6 = ee(S6);
const O6 = {
  name: "frame",
  size: 24,
  node: [
    ["line", { x1: "22", x2: "2", y1: "6", y2: "6", key: "15w7dq" }],
    ["line", { x1: "22", x2: "2", y1: "18", y2: "18", key: "1ip48p" }],
    ["line", { x1: "6", x2: "6", y1: "2", y2: "22", key: "a2lnyx" }],
    ["line", { x1: "18", x2: "18", y1: "2", y2: "22", key: "8vb6jd" }]
  ]
}, Za = ee(O6);
const j6 = {
  name: "gallery-horizontal-end",
  size: 24,
  node: [
    ["path", { d: "M2 7v10", key: "a2pl2d" }],
    ["path", { d: "M6 5v14", key: "1kq3d7" }],
    ["rect", { width: "12", height: "18", x: "10", y: "3", rx: "2", key: "13i7bc" }]
  ]
}, L6 = ee(j6);
const A6 = {
  name: "grid-2x2",
  size: 24,
  node: [
    ["path", { d: "M12 3v18", key: "108xh3" }],
    ["path", { d: "M3 12h18", key: "1i2n21" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ],
  aliases: ["grid-2-x-2"]
}, T6 = ee(A6);
const P6 = {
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
}, I6 = ee(P6);
const D6 = {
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
}, pd = ee(D6);
const R6 = {
  name: "image",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
    ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
    ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
  ]
}, Rs = ee(R6);
const N6 = {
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
}, B6 = ee(N6);
const V6 = {
  name: "layout-grid",
  size: 24,
  node: [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
    ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
  ]
}, F6 = ee(V6);
const q6 = {
  name: "layout-template",
  size: 24,
  node: [
    ["rect", { width: "18", height: "7", x: "3", y: "3", rx: "1", key: "f1a2em" }],
    ["rect", { width: "9", height: "7", x: "3", y: "14", rx: "1", key: "jqznyg" }],
    ["rect", { width: "5", height: "7", x: "16", y: "14", rx: "1", key: "q5h2i8" }]
  ]
}, vd = ee(q6);
const H6 = {
  name: "letter-b",
  size: 24,
  node: [
    [
      "path",
      { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
    ]
  ],
  aliases: ["bold"]
}, md = ee(H6);
const U6 = {
  name: "letter-h",
  size: 24,
  node: [
    ["path", { d: "M18 20V4", key: "o2hl4u" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["path", { d: "M6 20V4", key: "1w1bmo" }]
  ],
  aliases: ["heading"]
}, K6 = ee(U6);
const W6 = {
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
}, G6 = ee(W6);
const X6 = {
  name: "link",
  size: 24,
  node: [
    ["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13", key: "ql50fw" }],
    ["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11", key: "sxqmtf" }],
    ["path", { d: "m9 15 6-6", key: "1ygkhp" }]
  ]
}, Z6 = ee(X6);
const Y6 = {
  name: "list-plus",
  size: 24,
  node: [
    ["path", { d: "M16 5H3", key: "m91uny" }],
    ["path", { d: "M11 12H3", key: "51ecnj" }],
    ["path", { d: "M16 19H3", key: "zzsher" }],
    ["path", { d: "M18 9v6", key: "1twb98" }],
    ["path", { d: "M21 12h-6", key: "bt1uis" }]
  ]
}, gd = ee(Y6);
const J6 = {
  name: "loader-circle",
  size: 24,
  node: [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]],
  aliases: ["loader-2"]
}, Ya = ee(J6);
const Q6 = {
  name: "lock-keyhole-open",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { width: "18", height: "12", x: "3", y: "10", rx: "2", key: "l0tzu3" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 9.33-2.5", key: "car5b7" }]
  ],
  aliases: ["unlock-keyhole"]
}, e8 = ee(Q6);
const t8 = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
}, yi = ee(t8);
const n8 = {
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
}, o8 = ee(n8);
const s8 = {
  name: "maximize",
  size: 24,
  node: [
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
    ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
    ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
    ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]
  ]
}, yd = ee(s8);
const i8 = {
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
}, a8 = ee(i8);
const r8 = {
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
}, tl = ee(r8);
const l8 = {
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
}, c8 = ee(l8);
const u8 = {
  name: "minus",
  size: 24,
  node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
}, da = ee(u8);
const d8 = {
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
}, f8 = ee(d8);
const h8 = {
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
}, Ja = ee(h8);
const p8 = {
  name: "network",
  size: 24,
  node: [
    ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
    ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
    ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
    ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
    ["path", { d: "M12 12V8", key: "2874zd" }]
  ]
}, v8 = ee(p8);
const m8 = {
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
}, bd = ee(m8);
const g8 = {
  name: "panel-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }]
  ],
  aliases: ["sidebar"]
}, y8 = ee(g8);
const b8 = {
  name: "panel-right",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M15 3v18", key: "14nvp0" }]
  ]
}, wd = ee(b8);
const w8 = {
  name: "panels-top-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M9 21V9", key: "1oto5p" }]
  ],
  aliases: ["layout"]
}, k8 = ee(w8);
const x8 = {
  name: "pause",
  size: 24,
  node: [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
  ]
}, nl = ee(x8);
const $8 = {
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
}, M8 = ee($8);
const _8 = {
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
}, kd = ee(_8);
const z8 = {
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
}, Js = ee(z8);
const C8 = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
}, uo = ee(C8);
const S8 = {
  name: "radio",
  size: 24,
  node: [
    ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
    ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
    ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
    ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
    ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
  ]
}, R1 = ee(S8);
const E8 = {
  name: "redo-2",
  size: 24,
  node: [
    ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
    ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13", key: "130331" }]
  ]
}, uc = ee(E8);
const O8 = {
  name: "refresh-cw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
    ["path", { d: "M8 16H3v5", key: "1cv678" }]
  ]
}, ol = ee(O8);
const j8 = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
}, xd = ee(j8);
const L8 = {
  name: "rotate-ccw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
  ]
}, So = ee(L8);
const A8 = {
  name: "rotate-cw",
  size: 24,
  node: [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
  ]
}, T8 = ee(A8);
const P8 = {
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
}, $d = ee(P8);
const I8 = {
  name: "scan",
  size: 24,
  node: [
    ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
    ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
    ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
    ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }]
  ]
}, dc = ee(I8);
const D8 = {
  name: "screen-share-off",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m22 3-5 5", key: "12jva0" }],
    ["path", { d: "m17 3 5 5", key: "k36vhe" }]
  ]
}, R8 = ee(D8);
const N8 = {
  name: "screen-share",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m17 8 5-5", key: "fqif7o" }],
    ["path", { d: "M17 3h5v5", key: "1o3tu8" }]
  ]
}, B8 = ee(N8);
const V8 = {
  name: "search",
  size: 24,
  node: [
    ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
  ]
}, To = ee(V8);
const F8 = {
  name: "send-to-back",
  size: 24,
  node: [
    ["rect", { x: "14", y: "14", width: "8", height: "8", rx: "2", key: "1b0bso" }],
    ["rect", { x: "2", y: "2", width: "8", height: "8", rx: "2", key: "1x09vl" }],
    ["path", { d: "M7 14v1a2 2 0 0 0 2 2h1", key: "pao6x6" }],
    ["path", { d: "M14 7h1a2 2 0 0 1 2 2v1", key: "19tdru" }]
  ]
}, q8 = ee(F8);
const H8 = {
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
}, Md = ee(H8);
const U8 = {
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
}, K8 = ee(U8);
const W8 = {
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
}, G8 = ee(W8);
const X8 = {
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
}, Z8 = ee(X8);
const Y8 = {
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
}, J8 = ee(Y8);
const Q8 = {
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
}, em = ee(Q8);
const tm = {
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
}, _d = ee(tm);
const nm = {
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
}, om = ee(nm);
const sm = {
  name: "square",
  size: 24,
  node: [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]]
}, bi = ee(sm);
const im = {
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
}, am = ee(im);
const rm = {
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
}, lm = ee(rm);
const cm = {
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
}, sl = ee(cm);
const um = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
}, zd = ee(um);
const dm = {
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
}, rs = ee(dm);
const fm = {
  name: "type",
  size: 24,
  node: [
    ["path", { d: "M12 4v16", key: "1654pz" }],
    ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }],
    ["path", { d: "M9 20h6", key: "s66wpe" }]
  ]
}, Cd = ee(fm);
const hm = {
  name: "undo-2",
  size: 24,
  node: [
    ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11", key: "1hiwst" }]
  ]
}, fc = ee(hm);
const pm = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
}, vm = ee(pm);
const mm = {
  name: "user-round-plus",
  size: 24,
  node: [
    ["path", { d: "M2 21a8 8 0 0 1 13.292-6", key: "bjp14o" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M19 16v6", key: "tddt3s" }],
    ["path", { d: "M22 19h-6", key: "vcuq98" }]
  ],
  aliases: ["user-plus-2"]
}, gm = ee(mm);
const ym = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
}, bm = ee(ym);
const wm = {
  name: "users-round",
  size: 24,
  node: [
    ["path", { d: "M18 21a8 8 0 0 0-16 0", key: "3ypg7q" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3", key: "10s06x" }]
  ],
  aliases: ["users-2"]
}, km = ee(wm);
const xm = {
  name: "users",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
    ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
  ]
}, $m = ee(xm);
const Mm = {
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
}, _m = ee(Mm);
const zm = {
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
}, il = ee(zm);
const Cm = {
  name: "workflow",
  size: 24,
  node: [
    ["rect", { width: "8", height: "8", x: "3", y: "3", rx: "2", key: "by2w9f" }],
    ["path", { d: "M7 11v4a2 2 0 0 0 2 2h4", key: "xkn7yn" }],
    ["rect", { width: "8", height: "8", x: "13", y: "13", rx: "2", key: "1cgmvn" }]
  ]
}, Sm = ee(Cm);
const Em = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
}, _t = ee(Em);
function Om(e, t = "") {
  return (e === "bookings" ? "calendar/bookings" : e) + (t ? "/" + t : "");
}
function kr(e) {
  if (typeof e != "string" || !e) return null;
  try {
    const t = new URL(e, location.href);
    if (t.protocol === location.protocol && t.origin === location.origin && !t.username && !t.password)
      return t;
  } catch {
  }
  return null;
}
function ji(e, t = "", n = !1) {
  const o = new CustomEvent("wp:navigate", {
    detail: { app: e, path: String(t || "").replace(/^\/+/, ""), replace: n },
    cancelable: !0
  });
  if (window.dispatchEvent(o)) {
    const s = "#/" + Om(e, o.detail.path);
    n ? location.replace(s) : location.hash = s;
  }
}
function cn(e) {
  return typeof e != "string" && !Number.isSafeInteger(e) ? "" : /^[1-9]\d{0,18}$/.test(e) ? String(e) : "";
}
function jm(e) {
  return typeof e != "string" ? "" : /\.(?:drawio(?:\.svg)?|vsdx|graphml)$/i.test(e) ? "diagrams" : /\.(?:png|jpe?g|webp)$/i.test(e) ? "photoeditor" : /\.osboard$/i.test(e) ? "whiteboards" : "";
}
function Qs(e) {
  return d(e === "diagrams" ? "Diagrammen" : e === "photoeditor" ? "Fotobewerker" : "Whiteboards");
}
const Lm = (e) => "/remote.php/" + e;
function Sd(e, t) {
  return hc(t), Ed() + Lm(e);
}
function Am(e, t, n) {
  const o = { ocsVersion: 2 };
  hc(o);
  const s = o.ocsVersion === 1 ? 1 : 2;
  return Ed() + "/ocs/v" + s + ".php" + al(e, t, n);
}
function al(e, t, n) {
  const o = { escape: !0, ...n || {} }, s = function(i, a) {
    return a = a || {}, i.replace(/{([^{}]*)}/g, function(l, c) {
      const f = a[c];
      return o.escape ? encodeURIComponent(typeof f == "string" || typeof f == "number" ? f.toString() : l) : typeof f == "string" || typeof f == "number" ? f.toString() : l;
    });
  };
  return e.charAt(0) !== "/" && (e = "/" + e), s(e, t || {});
}
function ps(e, t, n) {
  const o = { noRewrite: !1, ...n || {} };
  hc(o);
  const s = n?.baseURL ?? Od();
  return !o.noRewrite && typeof window < "u" && window.OC?.config?.modRewriteWorking === !0 ? s + al(e, t, n) : s + "/index.php" + al(e, t, n);
}
function Ed() {
  return jd(), window.location.protocol + "//" + window.location.host + Od();
}
function Od() {
  jd();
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
function jd() {
  if (typeof window > "u")
    throw new Error("This function is only available in a DOM environment");
}
function hc(e) {
  if (typeof window > "u" && !e?.baseURL)
    throw new Error("This function requires baseURL option to be provided in non-DOM environments");
}
function Ld(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var xr, N1;
function Ad() {
  return N1 || (N1 = 1, xr = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...t) => console.error("SEMVER", ...t) : () => {
  }), xr;
}
var $r, B1;
function Td() {
  if (B1) return $r;
  B1 = 1;
  const e = "2.0.0", t = 256, n = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
  9007199254740991, o = 16, s = t - 6;
  return $r = {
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
  }, $r;
}
var Li = { exports: {} }, V1;
function Tm() {
  return V1 || (V1 = 1, (function(e, t) {
    const {
      MAX_SAFE_COMPONENT_LENGTH: n,
      MAX_SAFE_BUILD_LENGTH: o,
      MAX_LENGTH: s
    } = Td(), i = Ad();
    t = e.exports = {};
    const a = t.re = [], l = t.safeRe = [], c = t.src = [], f = t.safeSrc = [], u = t.t = {};
    let h = 0;
    const p = "[a-zA-Z0-9-]", v = [
      ["\\s", 1],
      ["\\d", s],
      [p, o]
    ], m = (w) => {
      for (const [k, x] of v)
        w = w.split(`${k}*`).join(`${k}{0,${x}}`).split(`${k}+`).join(`${k}{1,${x}}`);
      return w;
    }, y = (w, k, x) => {
      const _ = m(k), C = h++;
      i(w, C, k), u[w] = C, c[C] = k, f[C] = _, a[C] = new RegExp(k, x ? "g" : void 0), l[C] = new RegExp(_, x ? "g" : void 0);
    };
    y("NUMERICIDENTIFIER", "0|[1-9]\\d*"), y("NUMERICIDENTIFIERLOOSE", "\\d+"), y("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), y("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), y("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), y("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), y("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), y("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), y("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), y("BUILDIDENTIFIER", `${p}+`), y("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), y("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), y("FULL", `^${c[u.FULLPLAIN]}$`), y("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), y("LOOSE", `^${c[u.LOOSEPLAIN]}$`), y("GTLT", "((?:<|>)?=?)"), y("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), y("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), y("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), y("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), y("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), y("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), y("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), y("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), y("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), y("COERCERTL", c[u.COERCE], !0), y("COERCERTLFULL", c[u.COERCEFULL], !0), y("LONETILDE", "(?:~>?)"), y("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", y("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), y("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), y("LONECARET", "(?:\\^)"), y("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", y("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), y("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), y("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), y("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), y("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", y("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), y("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), y("STAR", "(<|>)?=?\\s*\\*"), y("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), y("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  })(Li, Li.exports)), Li.exports;
}
var Mr, F1;
function Pm() {
  if (F1) return Mr;
  F1 = 1;
  const e = Object.freeze({ loose: !0 }), t = Object.freeze({});
  return Mr = (o) => o ? typeof o != "object" ? e : o : t, Mr;
}
var _r, q1;
function Im() {
  if (q1) return _r;
  q1 = 1;
  const e = /^[0-9]+$/, t = (o, s) => {
    if (typeof o == "number" && typeof s == "number")
      return o === s ? 0 : o < s ? -1 : 1;
    const i = e.test(o), a = e.test(s);
    return i && a && (o = +o, s = +s), o === s ? 0 : i && !a ? -1 : a && !i ? 1 : o < s ? -1 : 1;
  };
  return _r = {
    compareIdentifiers: t,
    rcompareIdentifiers: (o, s) => t(s, o)
  }, _r;
}
var zr, H1;
function Pd() {
  if (H1) return zr;
  H1 = 1;
  const e = Ad(), { MAX_LENGTH: t, MAX_SAFE_INTEGER: n } = Td(), { safeRe: o, t: s } = Tm(), i = Pm(), { compareIdentifiers: a } = Im(), l = (f, u) => {
    const h = u.split(".");
    if (h.length > f.length)
      return !1;
    for (let p = 0; p < h.length; p++)
      if (a(f[p], h[p]) !== 0)
        return !1;
    return !0;
  };
  class c {
    constructor(u, h) {
      if (h = i(h), u instanceof c) {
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
        return a(p, v);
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
        return a(p, v);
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
            if (p === !1 && (m = [h]), l(this.prerelease, h)) {
              const y = this.prerelease[h.split(".").length];
              isNaN(y) && (this.prerelease = m);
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
  return zr = c, zr;
}
var Cr, U1;
function Dm() {
  if (U1) return Cr;
  U1 = 1;
  const e = Pd();
  return Cr = (n, o) => new e(n, o).major, Cr;
}
var Rm = Dm();
const K1 = /* @__PURE__ */ Ld(Rm);
var Sr, W1;
function Nm() {
  if (W1) return Sr;
  W1 = 1;
  const e = Pd();
  return Sr = (n, o, s = !1) => {
    if (n instanceof e)
      return n;
    try {
      return new e(n, o);
    } catch (i) {
      if (!s)
        return null;
      throw i;
    }
  }, Sr;
}
var Er, G1;
function Bm() {
  if (G1) return Er;
  G1 = 1;
  const e = Nm();
  return Er = (n, o) => {
    const s = e(n, o);
    return s ? s.version : null;
  }, Er;
}
var Vm = Bm();
const Fm = /* @__PURE__ */ Ld(Vm);
class qm {
  bus;
  constructor(t) {
    typeof t.getVersion != "function" || !Fm(t.getVersion()) ? console.warn("Proxying an event bus with an unknown or invalid version") : K1(t.getVersion()) !== K1(this.getVersion()) && console.warn(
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
class Hm {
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
      } catch (i) {
        console.error("could not invoke event listener", i);
      }
    });
  }
}
let ks = null;
function Id() {
  return ks !== null ? ks : typeof window > "u" ? new Proxy({}, {
    get: () => () => console.error(
      "Window not available, EventBus can not be established!"
    )
  }) : (window.OC?._eventBus && typeof window._nc_event_bus > "u" && (console.warn(
    "found old event bus instance at OC._eventBus. Update your version!"
  ), window._nc_event_bus = window.OC._eventBus), typeof window?._nc_event_bus < "u" ? ks = new qm(window._nc_event_bus) : ks = window._nc_event_bus = new Hm(), ks);
}
function Um(e, t) {
  Id().subscribe(e, t);
}
function Km(e, ...t) {
  Id().emit(e, ...t);
}
class fa {
  static GLOBAL_SCOPE_VOLATILE = "nextcloud_vol";
  static GLOBAL_SCOPE_PERSISTENT = "nextcloud_per";
  scope;
  wrapped;
  constructor(t, n, o) {
    this.scope = `${o ? fa.GLOBAL_SCOPE_PERSISTENT : fa.GLOBAL_SCOPE_VOLATILE}_${btoa(t)}_`, this.wrapped = n;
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
class Wm {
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
    return new fa(this.appId, this.persisted ? window.localStorage : window.sessionStorage, !this.clearedOnLogout);
  }
}
function Gm(e) {
  return new Wm(e);
}
Ym();
function Xm() {
  return globalThis._nc_auth_requestToken ? globalThis._nc_auth_requestToken : globalThis.document ? document.head.dataset.requesttoken ?? null : null;
}
function Dd(e) {
  if (!e || typeof e != "string")
    throw new Error("Invalid CSRF token given", { cause: { token: e } });
  globalThis._nc_auth_requestToken !== e && (globalThis._nc_auth_requestToken = e, globalThis.document && (document.head.dataset.requesttoken = e), Km("csrf-token-update", { token: e, _internal: !0 }));
}
async function Zm() {
  const e = ps("/csrftoken"), t = await fetch(e);
  if (!t.ok)
    throw new Error("Could not fetch CSRF token from API", { cause: t });
  try {
    const { token: n } = await t.json();
    return Dd(n), n;
  } catch (n) {
    throw new Error("Could not parse CSRF token from API response", { cause: n });
  }
}
function Ym() {
  Um("csrf-token-update", ({ token: e, _internal: t }) => {
    t || Dd(e);
  });
}
Gm("public").persist().build();
const Cn = Vl("home"), Jm = Vl("navigation"), Qa = (e) => ps("/apps/" + L2 + "/" + e);
async function Sn(e, t = "GET", n, o = {}, { signal: s, retry: i = !0 } = {}) {
  const a = n && typeof n == "object" && !(n instanceof Blob || n instanceof FormData), l = await fetch(e, {
    method: t,
    signal: s,
    headers: {
      requesttoken: Xm(),
      Accept: "application/json",
      ...a && { "Content-Type": "application/json" },
      ...o
    },
    credentials: "same-origin",
    mode: "same-origin",
    cache: "no-store",
    body: a ? JSON.stringify(n) : n
  });
  if (i && [401, 412].includes(l.status) && /CSRF/i.test(await l.clone().text()))
    return await Zm(), Sn(e, t, n, o, { signal: s, retry: !1 });
  if (!l.ok || l.redirected) throw new Error(d("Verzoek mislukt"), { cause: l.status });
  return l;
}
function Wn(e, t = 15e3) {
  const n = AbortSignal.timeout(t);
  return e ? AbortSignal.any([e, n]) : n;
}
async function wi(e, t, n, o, s) {
  const i = { "X-OneSpace-Actor": Cn.editors?.actor || "" };
  try {
    return await Sn(Qa("editors/" + e + "/" + t), n, o, i, {
      signal: Wn(s, n === "PUT" || o?.snapshot && !o.since ? 6e4 : 15e3)
    });
  } catch (a) {
    throw (a.cause === 200 || a.cause === 412 && !await ha(s)) && (a.cause = 401), a;
  }
}
async function ha(e) {
  try {
    return (await (await Sn(Qa("editors/session"), "POST", {}, {}, { signal: Wn(e) })).json()).account === Cn.editors?.actor;
  } catch {
    return !1;
  }
}
const Hn = {
  diagrams: { extensions: ".drawio,.vsdx,.graphml,.xml,.drawio.svg", suffix: ".drawio", max: 12 * 1024 * 1024 },
  whiteboards: { extensions: ".osboard", suffix: ".osboard", max: 4 * 1024 * 1024 },
  photoeditor: { extensions: ".png,.jpg,.jpeg,.webp", suffix: ".png", max: 32 * 1024 * 1024 }
};
function pc(e, t) {
  return typeof t == "string" && (e === jm(t) || e === "diagrams" && /\.xml$/i.test(t));
}
function rl(e) {
  return d(e === "diagrams" ? "Nieuw diagram" : e === "photoeditor" ? "Bewerkte foto" : "Nieuw whiteboard");
}
function vs(e, t, n) {
  if (!pc(e, t)) throw new Error(d("Kies een ondersteund bestand voor deze bewerker."));
  if (!Number.isSafeInteger(n) || n < 0 || n > Hn[e].max)
    throw new Error(d("Kies een bestand van maximaal {max} MB.", { max: Hn[e].max / 1024 / 1024 }));
}
function Rd(e) {
  return e.replace(/\.(?:drawio\.svg|drawio|vsdx|graphml|xml|png|jpe?g|webp|osboard)$/i, "");
}
function Qm(e, t) {
  let n = t.trim();
  const o = Hn[e].suffix;
  return n.toLowerCase().endsWith(o) && (n = n.slice(0, -o.length).trim()), !er(n) || n.startsWith(".") || n.endsWith(".") || /[<>:"|?*]/.test(n) || new TextEncoder().encode(n + o).byteLength > 255 ? "" : n + o;
}
function er(e) {
  return typeof e == "string" && e.length > 0 && e !== "." && e !== ".." && !/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(e);
}
function vc(e) {
  if (typeof e != "string" || e !== "/" && (!e.startsWith("/") || !e.slice(1).split("/").every(er)))
    throw new Error(d("De bestandslocatie is niet geldig."));
  return e;
}
const pa = (e) => e?.slice(0, e.lastIndexOf("/")) || "/", X1 = (e, t) => vc((e === "/" ? "" : e) + "/" + t);
function mc(e, t) {
  if (!cn(t) || cn(e?.id) !== String(t) || !er(e.name) || !vc(e.path).endsWith("/" + e.name) || typeof e.etag != "string" || !/^[^\s"\p{Cc}]{1,256}$/u.test(e.etag) || typeof e.editable != "boolean")
    throw new Error(d("Bestandsgegevens zijn gewijzigd. Open het bestand opnieuw."));
  return e;
}
function Eo(e) {
  const t = e?.cause;
  return [401, 403, 404].includes(t) ? d("Geen toegang meer. Controleer of het bestand nog wordt gedeeld.") : [409, 412].includes(t) ? d("Het bestand bestaat al of is gewijzigd. Sla een kopie met een andere naam op.") : [413, 507].includes(t) ? d("Het bestand is te groot of er is onvoldoende opslagruimte.") : t === 423 ? d("Het bestand is in gebruik. Probeer het zo opnieuw.") : t === 422 ? d("Het document kon niet worden gevalideerd. Controleer de inhoud en probeer het opnieuw.") : e?.name === "Error" && !t && e.message ? e.message : d("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw.");
}
const eg = Sd("dav/files/") + encodeURIComponent(Cn.user) + "/";
function gc(e) {
  return eg + vc(e).split("/").filter(Boolean).map(encodeURIComponent).join("/");
}
const tg = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:resourcetype/><d:getetag/><d:getcontentlength/><d:getlastmodified/><oc:permissions/></d:prop></d:propfind>', Ss = (e, t, n = "DAV:") => e.getElementsByTagNameNS(n, t)[0]?.textContent || "", Nd = (e, t) => Ss(e, t, "http://owncloud.org/ns"), yc = (e) => e?.replace(/^"|"$/g, "") || "", Fn = () => new Error(d("Het bestand is gewijzigd."), { cause: 412 });
async function tr(e, t) {
  if (Number(e.headers.get("content-length")) > t) throw new Error("", { cause: 413 });
  const n = e.body?.getReader();
  if (!n) throw new Error(d("Er zijn geen gegevens ontvangen."));
  const o = [];
  let s = 0;
  for (; ; ) {
    const { done: i, value: a } = await n.read();
    if (i) break;
    if (s += a.byteLength, s > t)
      throw await n.cancel(), new Error("", { cause: 413 });
    o.push(a);
  }
  return new Blob(o, { type: e.headers.get("content-type")?.split(";")[0] || "application/octet-stream" });
}
async function Bd(e, t, n) {
  const o = await Sn(
    gc(e) + (t && e !== "/" ? "/" : ""),
    "PROPFIND",
    tg,
    { Depth: String(t), Accept: "application/xml", "Content-Type": "application/xml" },
    { signal: Wn(n, 6e4) }
  ), s = new DOMParser().parseFromString(await (await tr(o, 16 * 1024 * 1024)).text(), "application/xml");
  if (s.documentElement.localName !== "multistatus") throw new Error(d("De bestandslijst kon niet worden gelezen."));
  return Array.from(s.getElementsByTagNameNS("DAV:", "response"));
}
function ll(e) {
  const t = cn(Nd(e, "fileid")), n = Ss(e, "href").replace(/\/$/, ""), o = decodeURIComponent(n.slice(n.lastIndexOf("/") + 1)), s = !!e.getElementsByTagNameNS("DAV:", "collection").length, i = Number(Ss(e, "getcontentlength"));
  return {
    id: t,
    name: o,
    folder: s,
    bytes: i,
    mtime: Date.parse(Ss(e, "getlastmodified")) / 1e3,
    etag: yc(Ss(e, "getetag"))
  };
}
async function ng(e, t, n) {
  const [o, ...s] = await Bd(t, 1, n);
  if (!o || !ll(o).folder) throw new Error("", { cause: 404 });
  const i = [], a = [];
  for (const f of s) {
    const u = ll(f);
    !u.id || !er(u.name) || u.name.startsWith(".") || (u.folder ? i.push(u) : pc(e, u.name) && a.push(u));
  }
  const l = (f, u) => f.name.localeCompare(u.name, void 0, { numeric: !0 }), c = Nd(o, "permissions");
  return {
    items: [...i.sort(l), ...a.sort(l)],
    writable: !c || c.includes("C")
  };
}
async function og(e, t, n = !1) {
  const o = await Sn(
    Qa(n ? "items/shared" : "items/recent"),
    "GET",
    void 0,
    {},
    { signal: Wn(t) }
  ), { items: s } = await o.json();
  return s.filter((i) => !i.folder && cn(i.id) && pc(e, i.name)).slice(0, 12);
}
async function sg(e, t, n) {
  for (let o = 0; ; o++)
    try {
      return await wi(e, "open", "POST", t, n);
    } catch (s) {
      if (t.join || t.leave || o >= 2 || ![409, 423].includes(s.cause)) throw s;
      await new Promise((i) => setTimeout(i, 120 * (o + 1))), n?.throwIfAborted();
    }
}
async function Oo(e, t = {}, n) {
  if (!cn(e)) throw new Error("", { cause: 404 });
  const o = await sg(e, t, n), s = mc(await o.json(), e);
  if (s.account !== Cn.editors?.actor) throw new Error("", { cause: 401 });
  return s;
}
async function ig(e, t, n) {
  vs(e, t.name, t.bytes);
  const o = await Sn(
    gc(t.path),
    "GET",
    void 0,
    { Accept: "*/*", "If-Match": '"' + t.etag + '"' },
    { signal: Wn(n, 6e4) }
  ), s = yc(o.headers.get("etag"));
  if (s && s !== t.etag) throw Fn();
  const i = await tr(o, Hn[e].max);
  if (i.size !== t.bytes) throw Fn();
  return i;
}
async function ag(e, t, n) {
  if (e === "whiteboards") {
    const { content: a, ...l } = await Oo(t, { snapshot: !0 }, n);
    return { file: l, source: Vd(l, a) };
  }
  const { content: o, ...s } = await Oo(t, e === "diagrams" ? { snapshot: !0 } : {}, n);
  if (e === "diagrams" && s.name.toLowerCase().endsWith(".drawio")) {
    if (vs(e, s.name, s.bytes), !s.revision || typeof o != "string") throw Fn();
    const a = new Blob([o], { type: "application/xml" });
    if (a.size !== s.bytes) throw Fn();
    return { file: s, source: a };
  }
  const i = await ig(e, s, n);
  return { file: s, source: i };
}
async function rg(e, t, n, o) {
  const s = { "Content-Type": t.type || "application/octet-stream" };
  if (n) {
    if (!n.revision || !n.editable || !n.name.toLowerCase().endsWith(".drawio")) throw Fn();
    const u = await wi(
      n.id,
      "diagram",
      "PUT",
      { revision: n.revision, path: e, content: await t.text() },
      o
    );
    return mc(await u.json(), n.id);
  }
  s["If-None-Match"] = "*";
  const i = await Sn(gc(e), "PUT", t, s, { signal: Wn(o, 12e4), retry: !1 }), a = yc(i.headers.get("etag")), [l] = await Bd(e, 0, o), c = ll(l);
  if (!c.id || c.folder || a && c.etag !== a) throw Fn();
  const f = await Oo(c.id, {}, o);
  if (f.etag !== c.etag || f.path !== e || f.bytes !== t.size) throw Fn();
  return f;
}
function Vd(e, t) {
  if (vs("whiteboards", e.name, e.bytes), !e.revision || typeof t != "string") throw Fn();
  const n = new Blob([t], { type: "application/json" });
  if (n.size !== e.bytes) throw Fn();
  return n;
}
async function lg(e, t, n, o, s) {
  return (await (await wi(e, "timer", "POST", { action: t, seconds: n, revision: o }, s)).json()).timer;
}
async function cg(e, t, n) {
  const o = await wi(e.id, "board", "PUT", { revision: e.revision, ...t }, n);
  return mc(await o.json(), e.id);
}
const ug = '<d:propfind xmlns:d="DAV:" xmlns:nc="http://nextcloud.org/ns"><d:prop><d:getlastmodified/><d:getcontentlength/><d:resourcetype/><nc:version-label/></d:prop></d:propfind>';
function Fd(e) {
  if (!Cn.editors?.versions || !cn(e)) throw new Error("", { cause: 404 });
  return Sd("dav/versions/") + encodeURIComponent(Cn.user) + "/versions/" + e + "/";
}
async function dg(e, t) {
  const n = await Sn(
    Fd(e),
    "PROPFIND",
    ug,
    {
      Depth: "1",
      Accept: "application/xml",
      "Content-Type": "application/xml"
    },
    { signal: Wn(t) }
  ), o = new DOMParser().parseFromString(await (await tr(n, 4 * 1024 * 1024)).text(), "application/xml");
  if (o.documentElement.localName !== "multistatus") throw new Error("", { cause: 422 });
  const s = [];
  for (const i of o.getElementsByTagNameNS("DAV:", "response")) {
    if (i.getElementsByTagNameNS("DAV:", "collection").length) continue;
    const a = (u, h = "DAV:") => i.getElementsByTagNameNS(h, u)[0]?.textContent || "", l = cn(a("href").split("/").pop()), c = Date.parse(a("getlastmodified")), f = Number(a("getcontentlength"));
    l && Number.isFinite(c) && s.push({
      revision: l,
      time: c,
      size: f,
      label: a("version-label", "http://nextcloud.org/ns").slice(0, 160)
    });
  }
  return s.sort((i, a) => a.time - i.time);
}
async function fg(e, t, n) {
  const [o, s, i, ...a] = t.split("/");
  if (a.length || s !== "versions" || !cn(o) || !cn(i)) throw new Error("", { cause: 404 });
  const l = Fd(o) + i, c = await Oo(o, {}, n);
  vs(e, c.name, 0);
  const f = await Sn(l, "GET", void 0, { Accept: "*/*" }, { signal: Wn(n, 6e4) }), u = await tr(f, Hn[e].max), h = Rd(c.name), p = new Date(f.headers.get("Last-Modified") || ""), v = Number.isFinite(p.getTime()) ? p.toISOString().slice(0, 19).replace("T", " ").replaceAll(":", ".") + " UTC" : i, m = new File([u], h + " - " + v + c.name.slice(h.length), { type: u.type });
  return { file: null, archived: c, history: t, source: m };
}
const hg = ["aria-label"], pg = ["aria-label", "disabled"], ki = {
  __name: "EditorDialog",
  props: { title: { type: String, required: !0 }, busy: Boolean },
  emits: ["close"],
  setup(e) {
    const t = /* @__PURE__ */ F(null);
    return ct(() => t.value?.showModal()), st(() => t.value?.close()), (n, o) => (g(), $("dialog", {
      ref_key: "dialog",
      ref: t,
      class: "oe-dialog",
      "aria-label": e.title,
      onCancel: o[1] || (o[1] = Be((s) => !e.busy && n.$emit("close"), ["prevent"]))
    }, [
      b("header", null, [
        b("h2", null, M(e.title), 1),
        b("button", {
          type: "button",
          class: "oe-btn oe-square",
          "aria-label": r(d)("Sluiten"),
          disabled: e.busy,
          onClick: o[0] || (o[0] = (s) => n.$emit("close"))
        }, [
          P(r(_t))
        ], 8, pg)
      ]),
      n2(n.$slots, "default")
    ], 40, hg));
  }
}, vg = ["disabled"], mg = {
  key: 0,
  class: "oe-save-row"
}, gg = { for: "oe-filename" }, yg = ["aria-label"], bg = ["aria-label"], wg = ["title", "onClick"], kg = {
  key: 1,
  class: "oe-filter"
}, xg = ["placeholder", "aria-label"], $g = ["aria-busy"], Mg = {
  key: 0,
  role: "status"
}, _g = { key: 1 }, zg = { role: "alert" }, Cg = { key: 2 }, Sg = ["disabled", "title", "onClick"], Eg = {
  key: 0,
  class: "oe-hint",
  "aria-live": "polite"
}, Og = {
  key: 0,
  role: "alert"
}, jg = { key: 1 }, Lg = { key: 2 }, Ag = { key: 3 }, Tg = { key: 4 }, Pg = { key: 5 }, Ig = ["disabled"], Dg = ["disabled"], qd = {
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
    const n = e, o = t, s = /* @__PURE__ */ F(n.location), i = /* @__PURE__ */ F(n.name), a = /* @__PURE__ */ F(""), l = /* @__PURE__ */ Ne([]), c = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = !!n.name, p = U(() => Qm(n.kind, i.value)), v = U(() => l.value.some((O) => O.name.toLowerCase() === p.value.toLowerCase())), m = U(() => !n.busy && !c.value && p.value && !v.value && u.value), y = U(
      () => l.value.filter((O) => O.name.toLowerCase().includes(a.value.toLowerCase().trim()))
    ), w = U(() => {
      const O = s.value.split("/").filter(Boolean);
      return O.map((S, j) => ({ name: S, path: "/" + O.slice(0, j + 1).join("/") })).slice(-3);
    });
    let k;
    async function x() {
      k?.abort(), k = new AbortController();
      const { signal: O } = k;
      l.value = [], a.value = "", f.value = "", u.value = !1, c.value = !0, o("reset");
      try {
        const S = await ng(n.kind, s.value, O);
        if (O.aborted) return;
        l.value = S.items, u.value = S.writable;
      } catch (S) {
        O.aborted || (f.value = Eo(S));
      } finally {
        O.aborted || (c.value = !1);
      }
    }
    _e(s, x, { immediate: !0 }), st(() => k?.abort());
    function _(O) {
      O.folder ? s.value = X1(s.value, O.name) : h || o("open", O.id);
    }
    function C() {
      h && m.value && o("save", X1(s.value, p.value));
    }
    return (O, S) => (g(), se(ki, {
      title: h ? r(d)("Opslaan in Bestanden") : r(d)("Openen vanuit Bestanden"),
      busy: e.busy,
      onClose: S[7] || (S[7] = (j) => O.$emit("close"))
    }, {
      default: Le(() => [
        b("form", {
          onSubmit: Be(C, ["prevent"])
        }, [
          b("fieldset", { disabled: e.busy }, [
            h ? (g(), $("div", mg, [
              b("label", gg, M(r(d)("Bestandsnaam")), 1),
              b("div", null, [
                Tt(b("input", {
                  id: "oe-filename",
                  "onUpdate:modelValue": S[0] || (S[0] = (j) => i.value = j),
                  autofocus: "",
                  spellcheck: "false",
                  maxlength: "255",
                  onInput: S[1] || (S[1] = (j) => O.$emit("reset")),
                  onFocus: S[2] || (S[2] = (j) => j.target.select())
                }, null, 544), [
                  [xn, i.value]
                ]),
                b("span", null, M(r(Hn)[e.kind].suffix), 1)
              ])
            ])) : L("", !0),
            b("nav", {
              class: "oe-crumbs",
              "aria-label": r(d)("Locatie")
            }, [
              s.value !== "/" ? (g(), $("button", {
                key: 0,
                type: "button",
                class: "oe-btn oe-square",
                "aria-label": r(d)("Map omhoog"),
                onClick: S[3] || (S[3] = (j) => s.value = r(pa)(s.value))
              }, [
                P(r(Jv))
              ], 8, bg)) : L("", !0),
              b("button", {
                type: "button",
                class: "oe-btn",
                onClick: S[4] || (S[4] = (j) => s.value = "/")
              }, [
                P(r(Kv)),
                re(M(r(d)("Mijn bestanden")), 1)
              ]),
              (g(!0), $(Z, null, ye(w.value, (j) => (g(), $(Z, {
                key: j.path
              }, [
                P(r(as)),
                b("button", {
                  type: "button",
                  class: "oe-btn",
                  title: j.name,
                  onClick: (B) => s.value = j.path
                }, [
                  b("span", null, M(j.name), 1)
                ], 8, wg)
              ], 64))), 128))
            ], 8, yg),
            l.value.length > 8 ? (g(), $("label", kg, [
              P(r(To)),
              Tt(b("input", {
                "onUpdate:modelValue": S[5] || (S[5] = (j) => a.value = j),
                type: "search",
                placeholder: r(d)("Zoeken in deze map"),
                "aria-label": r(d)("Zoeken in deze map")
              }, null, 8, xg), [
                [xn, a.value]
              ])
            ])) : L("", !0),
            b("div", {
              class: "oe-picker",
              "aria-busy": c.value
            }, [
              c.value ? (g(), $("p", Mg, M(r(d)("Laden…")), 1)) : f.value ? (g(), $("div", _g, [
                b("p", zg, M(f.value), 1),
                b("button", {
                  class: "oe-btn",
                  type: "button",
                  onClick: x
                }, M(r(d)("Opnieuw proberen")), 1)
              ])) : y.value.length ? (g(!0), $(Z, { key: 3 }, ye(y.value, (j) => (g(), $("button", {
                key: j.id,
                class: "oe-btn",
                type: "button",
                disabled: h && !j.folder,
                title: j.name,
                onClick: (B) => _(j)
              }, [
                j.folder ? (g(), se(r(E6), {
                  key: 0,
                  class: "oe-folder"
                })) : (g(), se(r(M6), { key: 1 })),
                b("span", null, M(j.name), 1),
                j.folder ? (g(), se(r(as), { key: 2 })) : L("", !0)
              ], 8, Sg))), 128)) : (g(), $("p", Cg, M(h ? r(d)("Geen andere bestanden van dit type in deze map.") : r(d)("Geen geschikte bestanden gevonden.")), 1))
            ], 8, $g)
          ], 8, vg),
          h ? (g(), $("div", Eg, [
            e.error ? (g(), $("span", Og, M(e.error), 1)) : p.value ? v.value ? (g(), $("span", Lg, M(r(d)("Deze naam bestaat al. Kies een andere naam.")), 1)) : !u.value && !c.value && !f.value ? (g(), $("span", Ag, M(r(d)("Kies een map waarin je mag schrijven.")), 1)) : e.kind === "whiteboards" ? (g(), $("span", Tg, M(r(d)("Na het opslaan worden wijzigingen automatisch gesynchroniseerd.")), 1)) : (g(), $("span", Pg, M(r(d)("Het oorspronkelijke bestand blijft behouden.")), 1)) : (g(), $("span", jg, M(r(d)("Gebruik een geldige naam zonder schuine strepen.")), 1))
          ])) : L("", !0),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              type: "button",
              disabled: e.busy,
              onClick: S[6] || (S[6] = (j) => O.$emit("close"))
            }, M(r(d)("Annuleren")), 9, Ig),
            h ? (g(), $("button", {
              key: 0,
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: !m.value
            }, [
              e.busy ? (g(), se(r(Ya), {
                key: 0,
                class: "oe-spin"
              })) : (g(), se(r($d), { key: 1 })),
              re(M(e.busy ? r(d)("Opslaan…") : r(d)("Opslaan")), 1)
            ], 8, Dg)) : L("", !0)
          ])
        ], 32)
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, Rg = { class: "oe-library-inner" }, Ng = { class: "oe-titleblock" }, Bg = { class: "oe-open" }, Vg = ["accept"], Fg = {
  key: 0,
  role: "alert"
}, qg = {
  key: 2,
  class: "oe-templates"
}, Hg = { class: "oe-thumb" }, Ug = ["onClick"], Kg = { class: "oe-thumb" }, Wg = {
  key: 0,
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Gg = { class: "oe-tabs" }, Xg = ["aria-pressed"], Zg = ["aria-pressed"], Yg = ["aria-label", "disabled"], Jg = {
  key: 0,
  class: "oe-empty",
  role: "status"
}, Qg = {
  key: 1,
  class: "oe-empty",
  role: "alert"
}, ey = {
  key: 2,
  class: "oe-empty"
}, ty = ["title", "onClick"], ny = {
  key: 0,
  class: "oe-preview"
}, oy = ["src"], sy = { class: "oe-filename" }, iy = {
  key: 2,
  class: "oe-location"
}, ay = { key: 3 }, ry = {
  key: 0,
  class: "oe-drop"
}, ly = {
  __name: "EditorLibrary",
  props: { kind: { type: String, required: !0 }, active: Boolean },
  emits: ["open", "create", "import"],
  setup(e, { emit: t }) {
    const n = e, o = t, { DiagramScene: s, BoardPreview: i, previews: a, samplePhoto: l } = $o("library"), c = a(n.kind), f = n.kind === "photoeditor", u = U(() => f ? d("Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.") : n.kind === "diagrams" ? d("Open en exporteer draw.io-, GraphML- en Visio-diagrammen (.vsdx).") : d("Verzamel ideeën, teken en stem samen op een gedeeld bord.")), h = f ? Rs : n.kind === "whiteboards" ? k8 : Sm, p = /* @__PURE__ */ F(null), v = /* @__PURE__ */ F(null), m = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(!1), k = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F(!1), _ = /* @__PURE__ */ F(!1), C = /* @__PURE__ */ Ne([]), O = new Intl.DateTimeFormat(ts, { year: "numeric", month: "short", day: "numeric" });
    let S;
    function j(q) {
      return ps("/core/preview") + "?" + new URLSearchParams({ fileId: q.id, x: 440, y: 240, mode: "cover", a: 1, etag: q.etag });
    }
    async function B() {
      if (S?.abort(), !n.active) return;
      S = new AbortController();
      const { signal: q } = S;
      x.value = !1, w.value = !0, C.value = [];
      try {
        const I = await og(n.kind, q, _.value);
        q.aborted || (C.value = I);
      } catch {
        q.aborted || (x.value = !0);
      } finally {
        q.aborted || (w.value = !1);
      }
    }
    function A(q) {
      m.value = !1, o("open", q);
    }
    function N(q) {
      if (y.value = !1, k.value = "", !q?.length) return;
      if (q.length !== 1) {
        k.value = d("Open één bestand tegelijk.");
        return;
      }
      const I = q[0];
      try {
        vs(n.kind, I.name, I.size), o("import", I);
      } catch (H) {
        k.value = Eo(H);
      } finally {
        v.value && (v.value.value = "");
      }
    }
    return _e([() => n.active, _], B, { immediate: !0 }), st(() => S?.abort()), ct(() => {
      if (p.value) {
        const q = p.value;
        q.getContext("2d").drawImage(l(), 0, 0, q.width, q.height);
      }
    }), (q, I) => (g(), $("div", {
      class: Qe(["oe-library", { "oe-dropping": y.value }]),
      onDragover: I[9] || (I[9] = Be((H) => y.value = !0, ["prevent"])),
      onDragleave: I[10] || (I[10] = Be((H) => y.value = !1, ["self"])),
      onDrop: I[11] || (I[11] = Be((H) => N(H.dataTransfer.files), ["prevent"]))
    }, [
      b("div", Rg, [
        b("div", Ng, [
          b("div", null, [
            b("h1", null, M(r(Qs)(e.kind)), 1),
            b("p", null, M(u.value), 1)
          ]),
          b("div", Bg, [
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: I[0] || (I[0] = (H) => v.value.click())
            }, [
              P(r(vm)),
              re(M(r(d)("Van apparaat")), 1)
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              onClick: I[1] || (I[1] = (H) => m.value = !0)
            }, [
              P(r(hd)),
              re(M(r(d)("Bestanden openen")), 1)
            ]),
            b("input", {
              ref_key: "input",
              ref: v,
              type: "file",
              hidden: "",
              accept: r(Hn)[e.kind].extensions,
              onChange: I[2] || (I[2] = (H) => N(H.target.files))
            }, null, 40, Vg)
          ])
        ]),
        k.value ? (g(), $("p", Fg, M(k.value), 1)) : L("", !0),
        f ? (g(), $("button", {
          key: 1,
          type: "button",
          class: "oe-sample",
          onClick: I[3] || (I[3] = (H) => o("create"))
        }, [
          b("canvas", {
            ref_key: "sample",
            ref: p,
            width: "1440",
            height: "960",
            "aria-hidden": "true"
          }, null, 512),
          b("span", null, [
            P(r(Rs)),
            re(M(r(d)("Probeer een voorbeeldfoto")), 1),
            P(r(Ga))
          ])
        ])) : (g(), $("div", qg, [
          b("button", {
            class: "oe-create",
            onClick: I[4] || (I[4] = (H) => o("create"))
          }, [
            b("span", Hg, [
              P(r(uo), { size: 32 })
            ]),
            b("span", null, M(r(rl)(e.kind)), 1)
          ]),
          (g(!0), $(Z, null, ye(r(c), (H) => (g(), $("button", {
            key: H.id,
            onClick: (R) => o("create", H.id)
          }, [
            b("span", Kg, [
              H.page ? (g(), $("svg", Wg, [
                P(r(s), {
                  page: H.page
                }, null, 8, ["page"])
              ])) : (g(), se(r(i), {
                key: 1,
                items: H.items
              }, null, 8, ["items"]))
            ]),
            b("span", null, M(H.name), 1)
          ], 8, Ug))), 128))
        ])),
        b("section", null, [
          b("div", Gg, [
            b("button", {
              class: "oe-btn",
              "aria-pressed": !_.value,
              onClick: I[5] || (I[5] = (H) => _.value = !1)
            }, M(r(d)("Recent")), 9, Xg),
            b("button", {
              class: "oe-btn",
              "aria-pressed": _.value,
              onClick: I[6] || (I[6] = (H) => _.value = !0)
            }, M(r(d)("Gedeeld met mij")), 9, Zg),
            b("button", {
              class: "oe-btn oe-square",
              "aria-label": r(d)("Vernieuwen"),
              disabled: w.value,
              onClick: B
            }, [
              P(r(ol), {
                class: Qe({ "oe-spin": w.value })
              }, null, 8, ["class"])
            ], 8, Yg)
          ]),
          w.value ? (g(), $("p", Jg, M(r(d)("Laden…")), 1)) : x.value ? (g(), $("p", Qg, [
            re(M(r(d)("Bestanden laden is mislukt.")) + " ", 1),
            b("button", {
              class: "oe-btn",
              onClick: B
            }, M(r(d)("Opnieuw proberen")), 1)
          ])) : C.value.length ? (g(), $("div", {
            key: 3,
            class: Qe(f ? "oe-gallery" : "oe-list")
          }, [
            (g(!0), $(Z, null, ye(C.value, (H) => (g(), $("button", {
              key: H.id,
              title: H.path,
              onClick: (R) => o("open", H.id)
            }, [
              f ? (g(), $("span", ny, [
                P(r(Rs)),
                H.preview ? (g(), $("img", {
                  key: 0,
                  loading: "lazy",
                  src: j(H),
                  alt: "",
                  onError: I[7] || (I[7] = (R) => R.target.hidden = !0)
                }, null, 40, oy)) : L("", !0)
              ])) : (g(), se(Gt(r(h)), {
                key: 1,
                class: "oe-symbol"
              })),
              b("span", sy, M(H.name), 1),
              f ? L("", !0) : (g(), $("span", iy, M(r(pa)(H.path) === "/" ? r(d)("Mijn bestanden") : r(pa)(H.path)), 1)),
              H.mtime ? (g(), $("time", ay, M(r(O).format(H.mtime * 1e3)), 1)) : L("", !0),
              f ? L("", !0) : (g(), se(r(as), {
                key: 4,
                size: 16
              }))
            ], 8, ty))), 128))
          ], 2)) : (g(), $("div", ey, [
            P(r(z6)),
            re(M(_.value ? r(d)("Hier zie je bestanden die anderen met je delen.") : r(d)("Je recente bestanden verschijnen hier.")), 1)
          ]))
        ])
      ]),
      y.value ? (g(), $("div", ry, M(r(d)("Laat los om te openen")), 1)) : L("", !0),
      m.value && e.active ? (g(), se(qd, {
        key: 1,
        kind: e.kind,
        onOpen: A,
        onClose: I[8] || (I[8] = (H) => m.value = !1)
      }, null, 8, ["kind"])) : L("", !0)
    ], 34));
  }
}, cy = {
  key: 0,
  class: "oe-center",
  role: "alert"
}, uy = {
  key: 1,
  role: "alert",
  class: "oe-center"
}, dy = ["href"], fy = ["disabled"], hy = {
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
    return (o, s) => e.revoked || e.failed ? (g(), $("div", cy, [
      P(r(fd)),
      b("span", null, M(e.revoked ? r(d)("Je hebt geen toegang meer tot dit bestand.") : e.failed), 1),
      b("div", null, [
        b("button", {
          class: "oe-btn oe-primary",
          onClick: s[0] || (s[0] = (i) => n("back"))
        }, M(r(Qs)(e.kind)), 1),
        e.retry ? (g(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: s[1] || (s[1] = (i) => n("reload"))
        }, M(r(d)("Opnieuw proberen")), 1)) : L("", !0)
      ])
    ])) : (g(), $("div", uy, [
      P(r(yi)),
      b("span", null, M(r(d)(
        "Meld je in een nieuw tabblad opnieuw aan met hetzelfde account. Laat dit tabblad open om je wijzigingen te behouden."
      )), 1),
      b("div", null, [
        b("a", {
          class: "oe-btn oe-secondary",
          href: r(ps)("/login"),
          target: "_blank",
          rel: "noopener noreferrer"
        }, M(r(d)("Aanmelden")), 9, dy),
        b("button", {
          class: "oe-btn oe-primary",
          disabled: e.busy,
          onClick: s[2] || (s[2] = (i) => n("resume"))
        }, M(r(d)("Opnieuw proberen")), 9, fy)
      ])
    ]));
  }
};
function py(e) {
  if (typeof e?.title != "string") return;
  const t = {
    title: e.title.replace(/[\r\n]+/g, " ").trim().slice(0, 512)
  }, n = cn(e.fileId);
  return n && t.title && (t.fileId = n), t;
}
function vy(e, t) {
  const n = py({ title: e, fileId: t });
  return n?.fileId ? !window.dispatchEvent(
    new CustomEvent("wp:navigate", {
      detail: { app: "tasks", path: "nieuw", draft: n },
      cancelable: !0
    })
  ) : !1;
}
const my = {
  class: "oe-warning",
  role: "alert"
}, gy = { class: "oe-review" }, yy = {
  key: 0,
  role: "status"
}, by = {
  key: 1,
  class: "oe-review-pages"
}, wy = ["aria-label", "disabled"], ky = { "aria-live": "polite" }, xy = ["aria-label", "disabled"], $y = { key: 1 }, My = {
  key: 2,
  dir: "auto",
  tabindex: "0"
}, _y = { key: 3 }, zy = { key: 4 }, Cy = { key: 1 }, Sy = { key: 2 }, Ey = { key: 3 }, Oy = ["aria-pressed"], jy = ["aria-pressed"], Ly = ["disabled"], Ay = {
  __name: "BoardConflict",
  props: { conflict: { type: Object, required: !0 }, readOnly: Boolean },
  emits: ["copy", "resolve"],
  setup(e, { emit: t }) {
    const n = e, o = t, { BoardPreview: s } = $o("library"), i = /* @__PURE__ */ F(0), a = U(() => n.conflict.entries), l = U(() => a.value.length), c = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), f = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), h = U(() => a.value[i.value]), p = U(() => {
      const { ours: x, shared: _ } = h.value;
      return x && _ && ["x", "y", "w", "h"].some((C) => x[C] !== _[C]);
    }), v = U(() => [
      { title: d("Jouw versie"), item: h.value.ours },
      { title: d("Gedeelde versie"), item: h.value.shared }
    ]);
    function m() {
      c.value.clear(), i.value = 0;
    }
    _e(a, (x, _) => {
      JSON.stringify(x) !== JSON.stringify(_) && (m(), u.value = f.value);
    }), _e(
      () => n.readOnly,
      () => {
        f.value = !1, m();
      }
    );
    function y() {
      f.value = !0, u.value = !1;
    }
    function w(x) {
      if (l.value === 1) {
        f.value = !1, o("resolve", x, a.value);
        return;
      }
      c.value.set(h.value.id, x);
      const _ = a.value.findIndex(({ id: C }) => !c.value.has(C));
      _ >= 0 && (i.value = _);
    }
    function k() {
      c.value.size === l.value && (f.value = !1, o("resolve", new Map(c.value), a.value));
    }
    return (x, _) => (g(), $(Z, null, [
      b("div", my, [
        b("span", null, M(r(A2)("Jullie hebben hetzelfde object gewijzigd.", "Jullie hebben {count} dezelfde objecten gewijzigd.", l.value)), 1),
        b("button", {
          class: "oe-btn oe-secondary",
          onClick: y
        }, [
          P(r(cd)),
          re(M(r(d)("Vergelijken")), 1)
        ]),
        e.readOnly ? L("", !0) : (g(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: _[0] || (_[0] = (C) => o("resolve", "both"))
        }, M(r(d)("Beide behouden")), 1)),
        b("button", {
          class: "oe-btn",
          onClick: _[1] || (_[1] = (C) => o("resolve", "remote"))
        }, M(r(d)("Gedeelde versie gebruiken")), 1),
        b("button", {
          class: "oe-btn",
          onClick: _[2] || (_[2] = (C) => o("copy"))
        }, M(r(d)("Kopie opslaan")), 1)
      ]),
      f.value ? (g(), se(ki, {
        key: 0,
        title: r(d)("Wijzigingen vergelijken"),
        onClose: _[7] || (_[7] = (C) => f.value = !1)
      }, {
        default: Le(() => [
          b("div", gy, [
            u.value ? (g(), $("p", yy, M(r(d)("Er zijn nieuwe wijzigingen. Controleer de versies opnieuw.")), 1)) : L("", !0),
            l.value > 1 ? (g(), $("div", by, [
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": r(d)("Vorige"),
                disabled: i.value === 0,
                onClick: _[3] || (_[3] = (C) => i.value--)
              }, [
                P(r(ld))
              ], 8, wy),
              b("span", ky, M(r(d)("Object {index} van {total}", { index: i.value + 1, total: l.value })), 1),
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": r(d)("Volgende"),
                disabled: i.value === l.value - 1,
                onClick: _[4] || (_[4] = (C) => i.value++)
              }, [
                P(r(as))
              ], 8, xy)
            ])) : L("", !0),
            (g(), $("div", {
              class: "oe-review-pair",
              key: h.value.id
            }, [
              (g(!0), $(Z, null, ye(v.value, ({ item: C, title: O }) => (g(), $("section", { key: O }, [
                b("h3", null, M(O), 1),
                C ? (g(), $(Z, { key: 0 }, [
                  C.type !== "comment" ? (g(), se(r(s), {
                    key: 0,
                    items: [C]
                  }, null, 8, ["items"])) : (g(), $("strong", $y, M(C.by), 1)),
                  C.text ? (g(), $("p", My, M(C.text), 1)) : L("", !0),
                  C.locked ? (g(), $("small", _y, [
                    P(r(yi)),
                    re(M(r(d)("Vergrendeld")), 1)
                  ])) : L("", !0),
                  p.value ? (g(), $("small", zy, M(r(d)("Positie")) + " " + M(Math.round(C.x)) + ", " + M(Math.round(C.y)) + " · " + M(Math.round(C.w)) + " × " + M(Math.round(C.h)), 1)) : L("", !0)
                ], 64)) : (g(), $("p", Cy, M(r(d)("Verwijderd")), 1))
              ]))), 128))
            ])),
            !h.value.ours || !h.value.shared ? (g(), $("p", Sy, M(r(d)("Met beide behouden blijft het overgebleven object op het bord.")), 1)) : e.readOnly ? L("", !0) : (g(), $("p", Ey, M(r(d)("Als je beide versies behoudt, komt jouw versie als kopie naast de gedeelde versie te staan.")), 1)),
            b("footer", null, [
              e.readOnly ? L("", !0) : (g(), $("button", {
                key: 0,
                class: Qe(["oe-btn", l.value === 1 ? "oe-primary" : "oe-secondary"]),
                "aria-pressed": l.value > 1 ? c.value.get(h.value.id) === "both" : void 0,
                onClick: _[5] || (_[5] = (C) => w("both"))
              }, M(r(d)("Beide behouden")), 11, Oy)),
              b("button", {
                class: "oe-btn oe-secondary",
                "aria-pressed": l.value > 1 ? c.value.get(h.value.id) === "remote" : void 0,
                onClick: _[6] || (_[6] = (C) => w("remote"))
              }, M(r(d)("Gedeelde versie gebruiken")), 9, jy),
              l.value > 1 ? (g(), $("button", {
                key: 1,
                class: "oe-btn oe-primary",
                disabled: c.value.size !== l.value,
                onClick: k
              }, M(r(d)("Keuzes toepassen")) + " (" + M(c.value.size) + "/" + M(l.value) + ") ", 9, Ly)) : L("", !0)
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : L("", !0)
    ], 64));
  }
};
function Ty(e) {
  if (e < 0) return "—";
  const t = Math.min(4, Math.floor(Math.log(Math.max(e, 1)) / Math.log(1024)));
  return (e / 1024 ** t).toLocaleString(ts, { maximumFractionDigits: 1 }) + " " + ["B", "kB", "MB", "GB", "TB"][t];
}
function Hd(e, t) {
  const n = new URL(Qa(""), location.href);
  return n.hash = "/" + e + "/" + t, n.href;
}
async function Py(e, t) {
  const n = Am("/apps/files_sharing/api/v1/" + e), o = await Sn(
    n,
    "GET",
    void 0,
    { "OCS-APIRequest": "true" },
    { signal: Wn(t), retry: !1 }
  ), { ocs: s } = await o.json();
  if (s?.meta?.status !== "ok") throw new Error(d("Delen is niet gelukt. Controleer je rechten."));
  return s.data;
}
async function Iy(e, t) {
  const n = new URLSearchParams({
    search: e,
    itemType: "file",
    format: "json",
    "shareType[]": "0",
    perPage: "10"
  }), o = await Py("sharees?" + n, t), s = /* @__PURE__ */ new Map();
  for (const { value: i, label: a } of [...o.exact?.users || [], ...o.users || []])
    i?.shareType !== 0 || !i.shareWith || i.shareWith === Cn.user || s.set(i.shareWith, { uid: i.shareWith, label: a || i.shareWith });
  return [...s.values()].slice(0, 10);
}
async function Dy({ id: e, path: t, etag: n }, o, s, i) {
  await wi(e, "invite", "POST", { path: t, etag: n, recipient: o, edit: s }, i);
}
const Ry = { class: "oe-history" }, Ny = {
  key: 0,
  role: "status"
}, By = { key: 1 }, Vy = { role: "alert" }, Fy = {
  key: 2,
  role: "status"
}, qy = ["href"], Hy = { key: 0 }, Uy = ["datetime"], Ky = {
  __name: "HistoryDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(!0), o = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ Ne([]), i = new AbortController(), a = new Intl.DateTimeFormat(ts, { dateStyle: "medium", timeStyle: "medium" });
    async function l() {
      n.value = !0, o.value = !1;
      try {
        const c = await dg(t.file.id, i.signal);
        s.value = c.filter((f) => f.revision !== String(t.file.modified));
      } catch {
        o.value = !0;
      } finally {
        n.value = !1;
      }
    }
    return ct(l), st(() => i.abort()), (c, f) => (g(), se(ki, {
      title: r(d)("Versiegeschiedenis"),
      onClose: f[0] || (f[0] = (u) => c.$emit("close"))
    }, {
      default: Le(() => [
        b("div", Ry, [
          b("strong", null, [
            P(r(xd), { "aria-hidden": "true" }),
            b("bdi", null, M(e.file.name), 1)
          ]),
          n.value ? (g(), $("p", Ny, [
            P(r(Ya), { class: "oe-spin" }),
            re(M(r(d)("Versies ophalen…")), 1)
          ])) : o.value ? (g(), $("div", By, [
            b("p", Vy, M(r(d)("Kan eerdere versies niet ophalen. Controleer je toegang of probeer het opnieuw.")), 1),
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: l
            }, M(r(d)("Opnieuw proberen")), 1)
          ])) : s.value.length ? (g(), $(Z, { key: 3 }, [
            b("p", null, M(r(d)("Open een eerdere versie als kopie in een nieuw tabblad. Het huidige bestand blijft ongewijzigd.")), 1),
            b("ul", null, [
              (g(!0), $(Z, null, ye(s.value, (u) => (g(), $("li", {
                key: u.revision
              }, [
                b("a", {
                  class: "oe-btn",
                  href: r(Hd)(e.kind, e.file.id) + "/versions/" + u.revision,
                  target: "_blank",
                  rel: "noopener noreferrer"
                }, [
                  b("span", null, [
                    u.label ? (g(), $("bdi", Hy, M(u.label), 1)) : L("", !0),
                    b("time", {
                      datetime: new Date(u.time).toISOString()
                    }, M(r(a).format(u.time)), 9, Uy)
                  ]),
                  b("small", null, M(r(Ty)(u.size)), 1),
                  P(r(dd), { "aria-hidden": "true" })
                ], 8, qy)
              ]))), 128))
            ])
          ], 64)) : (g(), $("p", Fy, M(r(d)("Nextcloud heeft nog geen eerdere versies van dit bestand.")), 1))
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
};
function Wy(e = Date.now) {
  let t = 0, n = 0, o = "";
  function s() {
    const c = e(), f = c >= t;
    return t = c + 3500, f;
  }
  function i(c, f) {
    n = e();
    const u = JSON.stringify(c), h = u !== o;
    return o = u, (h || f) && s(), h;
  }
  function a(c, f) {
    return c ? !f && e() >= t ? c < 10 ? 1400 : 2400 : c < 4 ? 520 : c < 12 ? 820 : Math.min(2600, 1e3 + (c - 12) * 25) : 2650;
  }
  function l(c, f) {
    return e() - n >= a(c, f);
  }
  return { activity: s, received: i, interval: a, overdue: l };
}
const eo = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), Wo = (e) => new Map(e.map((t) => [t.id, t])), Gy = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function Ud(e, { upserts: t, deletes: n }) {
  const o = Wo(e);
  for (const s of n) o.delete(s);
  for (const s of t) o.set(s.id, s);
  return Array.from(o.values());
}
function Xy(e, t, n) {
  if (!e || !t || !n || t.type !== e.type || n.type !== e.type || n.locked !== t.locked && (t.locked || n.locked)) return null;
  const o = { ...n, votes: { ...n.votes } }, s = (i, a) => Gy.some((l) => !eo(i[l], a[l]));
  if (s(t, e) && s(n, e) && s(t, n)) return null;
  for (const i of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]))
    if (!(i === "votes" || eo(e[i], t[i]))) {
      if (!eo(e[i], n[i]) && !eo(t[i], n[i])) return null;
      Object.hasOwn(t, i) ? o[i] = t[i] : delete o[i];
    }
  for (const i of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(e.votes)]))
    e.votes[i] !== t.votes[i] && (t.votes[i] ? o.votes[i] = !0 : delete o.votes[i]);
  return o;
}
function Zy(e, t) {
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
  for (const [s, i] of o) {
    const a = e.x + s * (e.w + 20), l = e.y + i * (e.h + 20);
    if (Math.abs(a) > dt || Math.abs(l) > dt) continue;
    let c = !0;
    for (const f of t.values())
      if (!(f.type === "frame" && e.type !== "frame" || f.type === "arrow") && a < f.x + f.w && a + e.w > f.x && l < f.y + f.h && l + e.h > f.y) {
        c = !1;
        break;
      }
    if (c) return { x: a, y: l };
  }
  return { x: e.x + (e.x > 0 ? -20 : 20), y: e.y + (e.y > 0 ? -20 : 20) };
}
function Yy(e, t, n) {
  const o = Wo(t), s = Wo(n);
  return e.map((i) => ({ id: i, ours: o.get(i), shared: s.get(i) }));
}
function Jy(e, t, n, o = "pause") {
  const s = Wo(e), i = Wo(t), a = Wo(n), l = [];
  for (const f of /* @__PURE__ */ new Set([...s.keys(), ...i.keys()])) {
    const u = s.get(f), h = i.get(f), p = a.get(f);
    if (eo(h, u) || eo(h, p)) continue;
    if (eo(p, u)) {
      h ? a.set(f, h) : a.delete(f);
      continue;
    }
    const v = Xy(u, h, p);
    if (v) {
      a.set(f, v);
      continue;
    }
    const m = o instanceof Map ? o.get(f) : o;
    if (m !== "both" && m !== "remote" && l.push(f), m === "both" && h) {
      const y = hs();
      a.set(y, { ...h, id: y, votes: {}, ...Zy(h, a) });
    }
  }
  if (l.length) return { conflicts: l, items: t, pending: !0 };
  const { items: c } = Ua({ version: 1, items: Array.from(a.values()) });
  return { conflicts: [], items: c, pending: !eo(c, n) };
}
const cl = 128, Kd = 192 * 1024;
function Qy(e, t) {
  const n = () => ({ content: JSON.stringify({ version: 1, items: t }) });
  if (e.length < 12) return n();
  const o = new Map(e.map((u) => [u.id, u])), s = [], i = /* @__PURE__ */ new Set();
  for (const u of t) {
    i.add(u.id);
    const h = o.get(u.id);
    if (h !== u && JSON.stringify(h) !== JSON.stringify(u) && s.push(u), s.length > cl) return n();
    o.delete(u.id);
  }
  const a = [...o.keys()], l = a.length + s.length;
  if (!l || l > cl || l * 2 >= t.length) return n();
  let c = 0;
  for (const u of e)
    if (i.has(u.id) && u.id !== t[c++]?.id) return n();
  const f = JSON.stringify({ upserts: s, deletes: a });
  return new Blob([f]).size <= Kd ? { changes: f } : n();
}
function e7(e, t) {
  if (typeof t != "string" || new Blob([t]).size > Kd) throw new Error("", { cause: 422 });
  const n = JSON.parse(t);
  if (!Array.isArray(n?.upserts) || !Array.isArray(n.deletes) || n.upserts.length + n.deletes.length > cl)
    throw new Error("", { cause: 422 });
  const o = Ud(e, n);
  return Ua({ version: 1, items: o }).items;
}
function t7({ active: e, file: t, surface: n, dirty: o, busy: s, revoked: i, suspended: a, signal: l }) {
  const c = Wy(), f = /* @__PURE__ */ Ne([]), u = /* @__PURE__ */ Ne(null), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(!0);
  let y = null;
  function w(Y) {
    y = Y;
  }
  function k(Y) {
    p.value = !1, v.value = Y?.id || "", n.value?.follow(Y?.view || null);
  }
  function x(Y) {
    k(null), p.value = Y, y = n.value?.viewport(), ce(0);
  }
  _e(m, () => {
    N = {}, ce(0);
  });
  const _ = /* @__PURE__ */ Ne(null), C = /* @__PURE__ */ F(""), O = /* @__PURE__ */ F(!1), S = /* @__PURE__ */ F(!document.hidden), j = U(() => e.value && S.value);
  let B = null, A = [], N = {}, q = 0, I = 0, H = 0, R, T, D = "", G = null;
  const ne = () => B !== null && !!t.value && !l.aborted && !i.value && !a.value;
  function ae() {
    B = A = n.value.snapshot(), ce(0);
  }
  function te(Y, ie) {
    fe(), t.value = Y, B = A = ie, _.value = null, q = 0, G = null, C.value = "", be(), ce(0);
  }
  function W(Y) {
    A = Ud(A, Y), o.value = !0, c.activity(), I ||= Date.now() + 1800, H = Math.min(I, Date.now() + (f.value.length ? 300 : 450)), q || ce(H - Date.now());
  }
  function le(Y) {
    N = Y || {}, m.value && f.value.length && c.activity() && !q && !o.value && !T && ce(180);
  }
  function be() {
    o.value = !1, H = I = 0, n.value?.saved();
  }
  function ce(Y) {
    clearTimeout(R), !(!ne() || !j.value && (!o.value || _.value || !t.value.editable)) && (R = setTimeout(() => {
      K();
    }, Math.max(0, Y)));
  }
  function fe() {
    const Y = D;
    f.value = [], c.received([], !1), p.value = !1, u.value = null, v.value && k(null), D = "", N = {}, Y && Oo(Y, { leave: !0 }).catch(() => {
    });
  }
  function he(Y, ie, de) {
    const oe = Jy(B, A, ie, de);
    if (oe.conflicts.length) {
      _.value = { latest: Y, incoming: ie, entries: Yy(oe.conflicts, A, ie) };
      return;
    }
    n.value.applyRemote(oe.items), B = ie, A = oe.items, _.value = null, t.value = Y, oe.pending ? (o.value = !0, H = Date.now()) : be();
  }
  function xe(Y, ie) {
    if (!_.value || ie && ie !== _.value.entries || Y !== "remote" && !t.value.editable || Y !== "both" && Y !== "remote" && !(Y instanceof Map)) return;
    const { latest: de, incoming: oe } = _.value;
    try {
      he(de, oe, Y), C.value = "", ce(0);
    } catch (we) {
      C.value = Eo(we);
    }
  }
  function X(Y, ie, de, oe, we) {
    if (h.value = !!de, c.received(Y || [], we) && (f.value = Y || []), u.value = ie ? { ...ie, received: Date.now() } : null, oe || (p.value = !1), v.value) {
      const pe = f.value.find((ke) => ke.id === v.value);
      pe?.view ? n.value?.follow(pe.view) : k(null);
    }
  }
  async function ue() {
    const Y = t.value.id, ie = j.value;
    ie && (D = Y);
    const de = _.value?.latest.revision || t.value.revision, oe = _.value?.incoming || B, we = { snapshot: !0, since: de, changes: !0 };
    ie && Object.assign(we, { join: ie, point: m.value ? N : {}, present: p.value ? y || {} : {} });
    const {
      peers: pe,
      timer: ke,
      live: ze,
      content: Ae,
      changes: Ve,
      ...Ee
    } = await Oo(Y, we, l);
    if (!ne()) return;
    if (ie && j.value && X(pe, ke, ze, Ee.editable, Ee.revision !== de), Ee.revision === t.value.revision) {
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
    const et = Ve !== void 0 ? e7(oe, Ve) : (await Q2(Vd(Ee, Ae))).items;
    ne() && (G && JSON.stringify(G) === JSON.stringify(et) && (B = G), G = null, he(Ee, et));
  }
  async function ve() {
    O.value = !0;
    const Y = A;
    G = Y;
    const ie = await cg(t.value, Qy(B, Y), l);
    ne() && (t.value = ie, B = Y, G = null, A === Y && be());
  }
  async function z(Y) {
    if (!l.aborted) {
      if (Y.cause === 401) {
        a.value = !0;
        return;
      }
      if (Y.cause === 404 || Y.cause === 403 && !O.value) {
        await ha(l) ? i.value = !0 : a.value = !0, fe();
        return;
      }
      Y.cause === 403 && (t.value = { ...t.value, editable: !1 }), q = Math.min(q + 1, 7), (![409, 412, 423].includes(Y.cause) || q > 3) && (C.value = Eo(Y));
    }
  }
  async function E(Y) {
    try {
      const ie = j.value && c.overdue(f.value.length, p.value || v.value);
      (Y || q || ie || !o.value || _.value || !t.value.editable || H > Date.now()) && await ue(), ne() && o.value && t.value.editable && !_.value && (Y || Date.now() >= H) && await ve(), ne() && (C.value = o.value && !t.value.editable ? d("Je kunt dit bord nu alleen bekijken. Sla je wijzigingen op als kopie.") : "", q = 0);
    } catch (ie) {
      await z(ie);
    } finally {
      O.value = !1;
    }
  }
  function K(Y = !1) {
    return T ? Y ? T.then(() => K(!0)) : T : ne() ? s.value ? (ce(400), Promise.resolve()) : (T = E(Y).finally(() => {
      T = null;
      const ie = c.interval(f.value.length, p.value || v.value), de = o.value && t.value?.editable && !_.value ? H - Date.now() : ie;
      ce(q ? Math.min(150 * 2 ** q, 15e3) + Math.random() * 180 : Math.min(ie, de));
    }), T) : Promise.resolve();
  }
  async function Q() {
    T && await T;
  }
  function V() {
    S.value = !document.hidden;
  }
  function J() {
    ce(0);
  }
  return _e(j, (Y) => {
    Y || fe(), ce(0);
  }), ct(() => {
    document.addEventListener("visibilitychange", V), window.addEventListener("online", J);
  }), st(() => {
    clearTimeout(R), fe(), document.removeEventListener("visibilitychange", V), window.removeEventListener("online", J);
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
    problem: C,
    saving: O,
    conflict: _,
    initialize: ae,
    patch: W,
    pointer: le,
    resolve: xe,
    flush: K,
    idle: Q,
    reset: te
  };
}
function n7({ active: e, board: t, file: n, archived: o, revoked: s, suspended: i, problem: a, signal: l, busy: c }) {
  let f;
  async function u(m, y, w) {
    if (!(l.aborted || n.value !== y))
      if (m.cause === 401) i.value = !0;
      else if ([403, 404].includes(m.cause)) {
        const k = await ha(l);
        !l.aborted && n.value === y && (k ? s.value = !0 : i.value = !0);
      } else (!t || w || !y) && (a.value = d("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw."));
  }
  async function h({ copy: m = !1 } = {}) {
    const y = n.value;
    if (l.aborted || s.value) return !1;
    if (i.value) {
      if (!await ha(l)) return !1;
      y || (i.value = !1);
    }
    if (!y && !o) return !0;
    try {
      const w = await Oo((y || o).id, {}, l);
      if (l.aborted || n.value !== y) return !1;
      if (i.value = !1, !y || ((w.editable !== y.editable || w.shareable !== y.shareable) && (n.value = { ...y, editable: w.editable, shareable: w.shareable }), m)) return !0;
      const k = w.etag === y.etag && w.path === y.path && w.revision === y.revision;
      return !k && !t && (a.value = d("Het bestand is ergens anders aangepast of verplaatst. Bewaar je werk als kopie.")), k;
    } catch (w) {
      return await u(w, y, m), !1;
    }
  }
  const p = () => t && !!n.value;
  function v() {
    clearTimeout(f), !(p() || l.aborted || !e.value || s.value || document.hidden) && (c.value || h(), f = setTimeout(v, 3e4));
  }
  return _e(e, v), ct(() => {
    document.addEventListener("visibilitychange", v), p() || (f = setTimeout(v, 3e4));
  }), st(() => {
    clearTimeout(f), document.removeEventListener("visibilitychange", v);
  }), h;
}
function o7(e) {
  const t = e?.panel;
  if (!t || e.enabled === !1 || !["provider", "id", "alias", "name"].every((a) => typeof t[a] == "string") || !/^[a-z][a-z0-9_]{0,63}$/.test(t.provider) || !/^[a-zA-Z0-9_-]{1,128}$/.test(t.id) || !/^[a-z][a-z0-9_-]{0,63}$/.test(t.alias) || !t.name.trim() || !Array.isArray(e.apps))
    return null;
  const n = e.apps.find((a) => a?.id === t.id);
  if (!n || typeof n.app != "string" || !n.app || n.href !== e.links?.[t.id]) return null;
  const o = kr(n.href), s = kr(t.icon), i = kr(t.script);
  return !o || o.search || o.hash || !s || !i || i.hash || !i.pathname.endsWith("/" + t.provider + "/js/assistant.js") || !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(i.search) ? null : { ...t, app: n.app, href: o.href, icon: s.href, script: i.href };
}
const s7 = {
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
    "photo.undo",
    "photo.redo",
    "photo.reset"
  ]
}, i7 = /* @__PURE__ */ new Set(["diagram.select", "diagram.openPage", "board.focus", "board.fit"]);
function a7(e, t) {
  return t.pending || t.ready === !1 ? [] : s7[e].filter((n) => t.readOnly && !i7.has(n) ? !1 : n.endsWith(".undo") ? t.canUndo : n.endsWith(".redo") ? t.canRedo : n === "diagram.template" ? !t.shapeCount && !t.connectorCount : n === "diagram.deleteSelection" ? !!t.selectionCount : n === "board.arrange" ? !!t.canArrange : n === "board.delete" ? !!t.selected?.length : !0);
}
function r7(e, t, n) {
  if (["board.delete", "board.update", "board.vote", "board.focus"].includes(t))
    return t === "board.delete" && !e.selected?.includes(n.id) ? !1 : e.items.some((s) => s.id === n.id);
  if (!t.startsWith("diagram.")) return !0;
  if (t === "diagram.openPage") return e.pages.some((s) => s.id === n.id);
  const o = new Set(e.items.map((s) => s.id));
  return t === "diagram.addConnector" ? o.has(n.from) && o.has(n.to) : t === "diagram.select" || t === "diagram.deleteSelection" ? Array.isArray(n.ids) && n.ids.every((s) => o.has(s)) : t.startsWith("diagram.update") ? o.has(n.id) && (!n.from || o.has(n.from)) && (!n.to || o.has(n.to)) : !0;
}
function l7({ kind: e, anchor: t, editor: n, alive: o, readOnly: s, filename: i, verify: a, signal: l }) {
  if (!o7(Jm)) return () => {
  };
  let c = !1, f = 0, u = "";
  const h = () => {
    f++, u = "";
  };
  return _e(o, h, { flush: "sync" }), _e(
    t,
    (p, v, m) => {
      if (!p) return;
      function y() {
        if (l.aborted || !o.value || !n.value || !p.isConnected || !p.getClientRects().length || !document.body.classList.contains("wp-assistant-ready") || document.hidden || p.closest("[inert]") || document.querySelector("dialog[open],.oe-more[open],.oe-workshop"))
          return null;
        const x = e === "photoeditor" ? n.value.context() : n.value.visibleContext?.();
        if (!x || x.ready === !1 || x.pending) return null;
        x.readOnly = !!x.readOnly || s.value;
        const _ = JSON.stringify([i.value, x]);
        return _ !== u && (f++, u = _), {
          revision: f,
          title: i.value,
          commands: a7(e, x),
          state: JSON.parse(JSON.stringify(x))
        };
      }
      async function w(x, _, C, O) {
        if (c || O?.aborted || typeof _ != "string" || _.length > 500) return !1;
        const S = y();
        if (!S || C !== S.revision || !S.commands.includes(x)) return !1;
        c = !0;
        try {
          const j = JSON.parse(_);
          if (!j || Array.isArray(j) || typeof j != "object" || !r7(S.state, x, j) || !await a() || O?.aborted || l.aborted) return !1;
          const B = y();
          if (!B || B.revision !== C || !B.commands.includes(x)) return !1;
          const A = await n.value.execute(x, j);
          return h(), !!A && A.ok !== !1 && A.changed !== !1;
        } catch {
          return !1;
        } finally {
          c = !1;
        }
      }
      const k = Object.freeze({ version: 1, kind: e, snapshot: y, execute: w });
      Object.defineProperty(p, "oneSpaceEditor", { value: k, configurable: !0 }), m(() => {
        p.oneSpaceEditor === k && delete p.oneSpaceEditor;
      });
    },
    { flush: "post" }
  ), h;
}
const c7 = ["onKeydown"], u7 = ["aria-label", "title"], d7 = ["disabled"], f7 = ["disabled"], h7 = ["href"], p7 = {
  __name: "DocumentMenu",
  props: { id: { type: String, required: !0 }, canCopy: Boolean, busy: Boolean },
  emits: ["copy", "history"],
  setup(e, { emit: t }) {
    const n = t;
    function o(l) {
      i(), n(l);
    }
    const s = /* @__PURE__ */ F(null);
    function i() {
      s.value?.open && (s.value.open = !1, s.value.querySelector("summary")?.focus());
    }
    function a(l) {
      s.value?.open && !s.value.contains(l.target) && (s.value.open = !1);
    }
    return ct(() => {
      document.addEventListener("pointerdown", a, !0), document.addEventListener("focusin", a);
    }), st(() => {
      document.removeEventListener("pointerdown", a, !0), document.removeEventListener("focusin", a);
    }), (l, c) => (g(), $("details", {
      ref_key: "details",
      ref: s,
      class: "oe-more",
      onKeydown: Pt(Be(i, ["stop"]), ["esc"])
    }, [
      b("summary", {
        class: "oe-btn oe-square",
        "aria-label": r(d)("Meer opties"),
        title: r(d)("Meer opties")
      }, [
        P(r(ud))
      ], 8, u7),
      b("div", null, [
        e.canCopy ? (g(), $("button", {
          key: 0,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[0] || (c[0] = (f) => o("copy"))
        }, [
          P(r(gi)),
          re(M(r(d)("Kopie opslaan")), 1)
        ], 8, d7)) : L("", !0),
        r(Cn).editors?.versions ? (g(), $("button", {
          key: 1,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[1] || (c[1] = (f) => o("history"))
        }, [
          P(r(xd)),
          re(M(r(d)("Versiegeschiedenis")), 1)
        ], 8, f7)) : L("", !0),
        b("a", {
          class: "oe-btn",
          href: r(ps)("/f/{id}", { id: e.id }) + "?openfile=false",
          rel: "noopener noreferrer",
          target: "_blank",
          onClick: i
        }, [
          P(r(hd)),
          re(M(r(d)("Tonen in Bestanden")), 1),
          P(r(as))
        ], 8, h7)
      ])
    ], 40, c7));
  }
}, v7 = ["aria-label", "aria-expanded", "title"], m7 = {
  key: 2,
  role: "timer"
}, g7 = {
  key: 1,
  role: "status",
  class: "oe-clock-notice"
}, y7 = ["aria-expanded", "aria-label", "title"], b7 = {
  key: 1,
  class: "oe-peers"
}, w7 = ["title"], k7 = { key: 0 }, x7 = ["aria-label"], $7 = { class: "oe-session-heading" }, M7 = ["aria-label"], _7 = {
  key: 0,
  class: "oe-actions"
}, z7 = ["disabled"], C7 = ["disabled"], S7 = { class: "oe-presets" }, E7 = ["aria-pressed", "onClick"], O7 = { class: "oe-actions" }, j7 = ["aria-label"], L7 = ["disabled"], A7 = { key: 2 }, T7 = {
  key: 3,
  role: "alert"
}, P7 = { key: 1 }, I7 = {
  key: 2,
  class: "oe-guests"
}, D7 = { class: "oe-peers" }, R7 = ["onClick"], N7 = { key: 3 }, B7 = {
  __name: "BoardWorkshop",
  props: {
    session: { type: Object, required: !0 },
    file: { type: Object, required: !0 },
    active: Boolean
  },
  setup(e) {
    const t = e, { peers: n, presenting: o, following: s, broadcast: i, clock: a, available: l } = t.session, c = /* @__PURE__ */ F(null), f = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(5), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(Date.now()), m = /* @__PURE__ */ F(null), y = /* @__PURE__ */ F(null), w = /* @__PURE__ */ F(""), k = U(() => n.value.find((te) => te.id === s.value)), x = U(() => n.value.length + 1), _ = U(() => A2("Eén deelnemer", "{count} deelnemers", x.value)), C = U(() => i.value ? d("Mijn cursor verbergen") : d("Mijn cursor tonen")), O = U(
      () => k.value ? d("Je volgt {name}", { name: k.value.name }) : o.value ? d("Je presenteert") : _.value
    ), S = d("Gezamenlijke timer"), j = U(() => {
      const te = a.value;
      if (!te) return 0;
      const W = te.running ? Math.max(0, Math.floor((v.value - te.received) / 1e3)) : 0;
      return Math.max(0, te.remaining - W);
    }), B = U(
      () => [Math.floor(j.value / 60), j.value % 60].map((te) => String(te).padStart(2, "0")).join(":")
    ), A = U(() => Number.isInteger(u.value) && u.value >= 1 && u.value <= 90), N = new AbortController();
    let q, I;
    function H() {
      v.value = Date.now(), a.value?.running && j.value === 0 && (w.value = d("De tijd is om"), clearTimeout(I), I = setTimeout(() => {
        w.value = "";
      }, 5e3), a.value = null);
    }
    _e(
      [a, () => t.active],
      () => {
        if (clearInterval(q), !t.active) {
          R();
          return;
        }
        H(), a.value?.running && (q = setInterval(H, 500));
      },
      { immediate: !0 }
    );
    function R(te = !1) {
      te && (f.value === "timer" ? m : y).value?.focus(), f.value = "", p.value = "";
    }
    function T(te) {
      p.value = "", f.value = f.value === te ? "" : te;
    }
    async function D(te) {
      if (!(h.value || !t.active || !t.file.editable || te === "start" && !A.value)) {
        p.value = w.value = "", h.value = !0;
        try {
          const W = await lg(
            t.file.id,
            te,
            te === "start" ? u.value * 60 : 0,
            a.value?.revision || "",
            N.signal
          );
          if (N.signal.aborted) return;
          a.value = W ? { ...W, received: Date.now() } : null, R(!0);
        } catch (W) {
          if (N.signal.aborted) return;
          p.value = W.cause === 409 ? d("De timer is al gewijzigd. Controleer de nieuwe tijd.") : d("De timer kon niet worden bijgewerkt.");
        } finally {
          h.value = !1, N.signal.aborted || t.session.flush(!0);
        }
      }
    }
    function G(te) {
      f.value && !c.value?.contains(te.target) && R();
    }
    function ne() {
      t.session.present(!o.value), R(!0);
    }
    function ae(te) {
      t.session.follow(te), R(!0);
    }
    return ct(() => {
      document.addEventListener("pointerdown", G, !0), document.addEventListener("focusin", G);
    }), st(() => {
      N.abort(), clearInterval(q), clearTimeout(I), document.removeEventListener("pointerdown", G, !0), document.removeEventListener("focusin", G);
    }), (te, W) => r(l) ? (g(), $("div", {
      key: 0,
      ref_key: "root",
      ref: c,
      class: "oe-session",
      onKeydown: W[8] || (W[8] = Pt(Be((le) => R(!0), ["stop"]), ["esc"]))
    }, [
      r(a) || e.file.editable ? (g(), $("button", {
        key: 0,
        ref_key: "panelButton",
        ref: m,
        class: Qe(["oe-btn oe-clock", { "oe-running": r(a) }]),
        "aria-label": r(S),
        "aria-expanded": f.value === "timer",
        title: r(S),
        onClick: W[0] || (W[0] = (le) => T("timer"))
      }, [
        r(a) && !r(a).running ? (g(), se(r(nl), { key: 0 })) : (g(), se(r(zd), { key: 1 })),
        r(a) ? (g(), $("span", m7, M(B.value), 1)) : L("", !0)
      ], 10, v7)) : L("", !0),
      w.value ? (g(), $("span", g7, M(w.value), 1)) : L("", !0),
      b("button", {
        ref_key: "peopleButton",
        ref: y,
        class: "oe-btn oe-people",
        "aria-expanded": f.value === "members",
        "aria-label": O.value,
        title: O.value,
        onClick: W[1] || (W[1] = (le) => T("members"))
      }, [
        k.value || r(o) ? (g(), $(Z, { key: 0 }, [
          P(r(R1)),
          b("span", null, M(O.value), 1)
        ], 64)) : r(n).length ? (g(), $("span", b7, [
          (g(!0), $(Z, null, ye(r(n).slice(0, 3), (le) => (g(), $("span", {
            key: le.id,
            style: Ie({ "--peer": le.color }),
            title: le.name
          }, M(Array.from(le.name)[0]?.toUpperCase()), 13, w7))), 128)),
          r(n).length > 3 ? (g(), $("span", k7, "+" + M(r(n).length - 3), 1)) : L("", !0),
          r(n).some((le) => le.view) ? (g(), se(r(R1), { key: 1 })) : L("", !0)
        ])) : (g(), $(Z, { key: 2 }, [
          P(r(km)),
          b("span", null, M(x.value), 1)
        ], 64))
      ], 8, y7),
      f.value ? (g(), $("section", {
        key: 2,
        class: "oe-workshop",
        "aria-label": f.value === "timer" ? r(S) : _.value
      }, [
        b("div", $7, [
          b("strong", null, M(f.value === "timer" ? r(S) : _.value), 1),
          b("button", {
            class: "oe-btn oe-square",
            "aria-label": r(d)("Sluiten"),
            onClick: W[2] || (W[2] = (le) => R(!0))
          }, [
            P(r(_t))
          ], 8, M7)
        ]),
        f.value === "timer" ? (g(), $(Z, { key: 0 }, [
          r(a) ? (g(), $(Z, { key: 0 }, [
            b("div", {
              class: "oe-countdown",
              style: Ie({ "--fraction": j.value / r(a).duration * 100 + "%" })
            }, [
              b("span", null, M(B.value), 1)
            ], 4),
            b("p", null, M(r(d)("Gestart door {name}", { name: r(a).owner })), 1),
            e.file.editable ? (g(), $("div", _7, [
              b("button", {
                class: "oe-btn oe-primary",
                disabled: h.value,
                onClick: W[3] || (W[3] = (le) => D(r(a).running ? "pause" : "resume"))
              }, [
                r(a).running ? (g(), se(r(nl), { key: 0 })) : (g(), se(r(Js), { key: 1 })),
                re(M(r(a).running ? r(d)("Pauzeren") : r(d)("Hervatten")), 1)
              ], 8, z7),
              b("button", {
                class: "oe-btn oe-secondary",
                disabled: h.value,
                onClick: W[4] || (W[4] = (le) => D("stop"))
              }, [
                P(r(bi)),
                re(M(r(d)("Stoppen")), 1)
              ], 8, C7)
            ])) : L("", !0)
          ], 64)) : e.file.editable ? (g(), $("form", {
            key: 1,
            onSubmit: W[6] || (W[6] = Be((le) => D("start"), ["prevent"]))
          }, [
            b("p", null, M(r(d)("De tijd is zichtbaar voor iedereen op dit bord.")), 1),
            b("div", S7, [
              (g(), $(Z, null, ye([3, 5, 10, 15], (le) => b("button", {
                key: le,
                class: "oe-btn",
                type: "button",
                "aria-pressed": u.value === le,
                onClick: (be) => u.value = le
              }, M(r(d)("{minutes} min", { minutes: le })), 9, E7)), 64))
            ]),
            b("div", O7, [
              b("label", null, [
                Tt(b("input", {
                  "onUpdate:modelValue": W[5] || (W[5] = (le) => u.value = le),
                  "aria-label": r(d)("Minuten"),
                  type: "number",
                  min: "1",
                  max: "90",
                  step: "1",
                  required: ""
                }, null, 8, j7), [
                  [
                    xn,
                    u.value,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                re(M(r(d)("Minuten")), 1)
              ]),
              b("button", {
                class: "oe-btn oe-primary",
                type: "submit",
                disabled: !A.value || h.value
              }, [
                P(r(Js)),
                re(M(r(d)("Timer starten")), 1)
              ], 8, L7)
            ])
          ], 32)) : (g(), $("p", A7, M(r(d)("De timer is gestopt.")), 1)),
          p.value ? (g(), $("p", T7, M(p.value), 1)) : L("", !0)
        ], 64)) : (g(), $(Z, { key: 1 }, [
          e.file.editable ? (g(), $("button", {
            key: 0,
            class: Qe(["oe-btn oe-session-action", r(o) ? "oe-secondary" : "oe-primary"]),
            onClick: ne
          }, [
            r(o) ? (g(), se(r(R8), { key: 0 })) : (g(), se(r(B8), { key: 1 })),
            re(M(r(o) ? r(d)("Presentatie stoppen") : r(d)("Mijn bordweergave presenteren")), 1)
          ], 2)) : L("", !0),
          e.file.editable ? (g(), $("p", P7, M(r(d)("Anderen kunnen ervoor kiezen om jouw weergave van dit bord te volgen.")), 1)) : L("", !0),
          r(n).length ? (g(), $("div", I7, [
            (g(!0), $(Z, null, ye(r(n), (le) => (g(), $("div", {
              key: le.id,
              class: "oe-guest"
            }, [
              b("div", D7, [
                b("span", {
                  style: Ie({ "--peer": le.color })
                }, M(Array.from(le.name)[0]?.toUpperCase()), 5)
              ]),
              b("div", null, [
                b("strong", null, M(le.name), 1),
                b("span", null, M(le.view ? r(d)("Presenteert") : le.editable ? r(d)("Kan bewerken") : r(d)("Kan bekijken")), 1)
              ]),
              le.view ? (g(), $("button", {
                key: 0,
                class: "oe-btn oe-secondary",
                onClick: (be) => ae(le.id === r(s) ? null : le)
              }, [
                P(r(d6)),
                re(M(le.id === r(s) ? r(d)("Niet meer volgen") : r(d)("Volgen")), 1)
              ], 8, R7)) : L("", !0)
            ]))), 128))
          ])) : (g(), $("p", N7, M(r(d)("Deel het whiteboard om samen te werken.")), 1)),
          b("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: W[7] || (W[7] = (le) => i.value = !r(i))
          }, [
            r(i) ? (g(), se(r(c6), { key: 0 })) : (g(), se(r(Ja), { key: 1 })),
            re(M(C.value), 1)
          ])
        ], 64))
      ], 8, x7)) : L("", !0)
    ], 544)) : L("", !0);
  }
}, V7 = { class: "oe-filetitle" }, F7 = {
  key: 0,
  class: "oe-invite"
}, q7 = { class: "oe-filter" }, H7 = ["aria-label", "placeholder"], U7 = {
  key: 0,
  class: "oe-results"
}, K7 = {
  key: 0,
  role: "status"
}, W7 = { key: 1 }, G7 = ["onClick"], X7 = { key: 0 }, Z7 = {
  key: 1,
  class: "oe-recipient"
}, Y7 = ["disabled", "aria-label"], J7 = ["aria-label", "disabled"], Q7 = { value: !1 }, e9 = {
  key: 0,
  value: !0
}, t9 = ["disabled"], n9 = {
  key: 1,
  role: "alert"
}, o9 = {
  key: 2,
  role: "status"
}, s9 = ["value", "aria-label"], i9 = ["href"], a9 = ["disabled"], r9 = {
  __name: "ShareDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = U(() => Hd(t.kind, t.file.id)), o = U(() => ps("/f/{id}", { id: t.file.id }) + "?openfile=false&opendetails=true"), s = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(""), l = /* @__PURE__ */ F(""), c = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ Ne([]), u = /* @__PURE__ */ Ne(null), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), v = new AbortController();
    _e(s, (x, _, C) => {
      const O = new AbortController();
      if (h.value = !1, f.value = [], x.trim().length < 2 || u.value) return;
      h.value = !0;
      const S = setTimeout(async () => {
        try {
          const j = await Iy(x.trim(), O.signal);
          O.signal.aborted || (f.value = j);
        } catch {
          O.signal.aborted || (l.value = d("Kan geen personen zoeken. Probeer het opnieuw."));
        } finally {
          O.signal.aborted || (h.value = !1);
        }
      }, 280);
      C(() => {
        clearTimeout(S), O.abort();
      });
    }), st(() => v.abort());
    function m() {
      a.value = l.value = "", p.value = !1;
    }
    function y(x) {
      m(), u.value = x, s.value = "", c.value = !1;
    }
    async function w() {
      if (!u.value || i.value || !t.file.shareable) return;
      i.value = !0;
      const { uid: x, label: _ } = u.value;
      m();
      try {
        await Dy(t.file, x, c.value, v.signal), y(null), a.value = d("Gedeeld met {name}.", { name: _ });
      } catch {
        l.value = d("Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft.");
      } finally {
        i.value = !1;
      }
    }
    async function k() {
      m();
      try {
        await navigator.clipboard.writeText(n.value), a.value = d("Link gekopieerd");
      } catch {
        p.value = !0;
      }
    }
    return (x, _) => (g(), se(ki, {
      title: r(d)("Delen"),
      busy: i.value,
      onClose: _[5] || (_[5] = (C) => x.$emit("close"))
    }, {
      default: Le(() => [
        b("p", V7, M(e.file.name), 1),
        e.file.shareable ? (g(), $("form", {
          key: 0,
          onSubmit: Be(w, ["prevent"])
        }, [
          u.value ? (g(), $("div", Z7, [
            b("div", null, [
              b("span", null, M(u.value.label), 1),
              b("button", {
                type: "button",
                class: "oe-btn oe-square",
                disabled: i.value,
                "aria-label": r(d)("Andere persoon kiezen"),
                onClick: _[1] || (_[1] = (C) => y(null))
              }, [
                P(r(_t))
              ], 8, Y7)
            ]),
            Tt(b("select", {
              "onUpdate:modelValue": _[2] || (_[2] = (C) => c.value = C),
              "aria-label": r(d)("Rechten"),
              disabled: i.value
            }, [
              b("option", Q7, M(r(d)("Kan bekijken")), 1),
              e.file.editable ? (g(), $("option", e9, M(r(d)("Kan bewerken")), 1)) : L("", !0)
            ], 8, J7), [
              [O2, c.value]
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: i.value
            }, [
              P(r(gm)),
              re(M(r(d)("Delen")), 1)
            ], 8, t9)
          ])) : (g(), $("div", F7, [
            b("label", q7, [
              P(r(To)),
              Tt(b("input", {
                "onUpdate:modelValue": _[0] || (_[0] = (C) => s.value = C),
                type: "search",
                "aria-label": r(d)("Zoek een persoon"),
                placeholder: r(d)("Zoek een persoon"),
                autocomplete: "off",
                autofocus: "",
                maxlength: "125",
                onInput: m
              }, null, 40, H7), [
                [xn, s.value]
              ])
            ]),
            s.value.trim().length >= 2 ? (g(), $("div", U7, [
              h.value ? (g(), $("p", K7, M(r(d)("Zoeken…")), 1)) : !f.value.length && !l.value ? (g(), $("p", W7, M(r(d)("Geen personen gevonden.")), 1)) : L("", !0),
              (g(!0), $(Z, null, ye(f.value, (C) => (g(), $("button", {
                key: C.uid,
                class: "oe-btn",
                type: "button",
                onClick: (O) => y(C)
              }, [
                P(r(bm)),
                b("span", null, M(C.label), 1),
                _[6] || (_[6] = re()),
                C.label !== C.uid ? (g(), $("small", X7, M(C.uid), 1)) : L("", !0)
              ], 8, G7))), 128))
            ])) : L("", !0)
          ]))
        ], 32)) : L("", !0),
        l.value ? (g(), $("p", n9, M(l.value), 1)) : L("", !0),
        a.value ? (g(), $("p", o9, M(a.value), 1)) : L("", !0),
        b("p", null, M(r(d)("De link werkt alleen voor mensen die al toegang hebben.")), 1),
        p.value ? (g(), $("input", {
          key: 3,
          readonly: "",
          value: n.value,
          "aria-label": r(d)("Link"),
          onFocus: _[3] || (_[3] = (C) => C.target.select()),
          onClick: _[4] || (_[4] = (C) => C.target.select())
        }, null, 40, s9)) : L("", !0),
        b("footer", null, [
          b("a", {
            class: "oe-btn",
            href: o.value,
            target: "_blank",
            rel: "noopener noreferrer"
          }, [
            re(M(r(d)("Rechten beheren")), 1),
            P(r(dd))
          ], 8, i9),
          b("button", {
            class: "oe-btn oe-secondary",
            disabled: i.value,
            type: "button",
            onClick: k
          }, [
            P(r(Z6)),
            re(M(r(d)("Link kopiëren")), 1)
          ], 8, a9)
        ])
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, l9 = {
  key: 0,
  class: "oe-bar"
}, c9 = ["disabled", "aria-label", "title"], u9 = ["title"], d9 = { role: "status" }, f9 = ["disabled", "aria-label", "title"], h9 = ["aria-label", "disabled"], p9 = {
  key: 2,
  class: "oe-warning",
  role: "alert"
}, v9 = {
  key: 3,
  class: "oe-warning",
  role: "alert"
}, m9 = ["aria-label"], g9 = ["inert"], y9 = {
  __name: "DocumentDesk",
  props: {
    kind: { type: String, required: !0 },
    active: Boolean,
    opened: { type: Object, required: !0 },
    surface: { type: Object, required: !0 }
  },
  emits: ["back", "saved", "reload"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, i = o.kind === "whiteboards", a = o.kind === "photoeditor", l = new AbortController(), { signal: c } = l, f = /* @__PURE__ */ Ne(o.opened.file), u = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(null), p = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ A0(o, "active"), y = U(() => m.value && !p.value), w = /* @__PURE__ */ F(!1), k = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F(!1), _ = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(""), O = /* @__PURE__ */ F(!1), S = /* @__PURE__ */ F(""), j = /* @__PURE__ */ F(""), B = o.opened.archived, A = /* @__PURE__ */ F(
      !!B || a || !!f.value && !f.value.name.toLowerCase().endsWith(Hn[o.kind].suffix)
    ), N = U(
      () => f.value?.name || o.opened.source?.name || rl(o.kind) + Hn[o.kind].suffix
    ), q = U(() => {
      const Q = Rd(N.value) || rl(o.kind);
      return f.value ? d("{name} - kopie", { name: Q }) : Q;
    }), I = { active: y, file: f, surface: u, dirty: x, busy: k, revoked: O, suspended: p, signal: c }, H = t7(I), { peers: R, saving: T, conflict: D } = H, G = n7({ ...I, board: i, archived: B, problem: _ }), ne = U(() => !!f.value && !f.value.editable), ae = U(() => f.value?.id || o.opened.history || "new"), te = U(() => a && ne.value && x.value), W = U(() => i && !!f.value), le = U(() => !O.value && (x.value || v.value)), be = U(() => ne.value ? d("Alleen-lezen") : k.value || T.value ? d("Opslaan…") : w.value ? D.value || H.problem.value ? d("Synchronisatie gepauzeerd") : f.value ? x.value ? d("Niet opgeslagen") : W.value ? d("Automatisch opgeslagen") : A.value ? d("Origineel behouden") : d("Opgeslagen") : d(B ? "Kopie van eerdere versie" : "Nog niet opgeslagen") : d("Bestand openen…")), ce = U(
      () => w.value && y.value && !v.value && !S.value && !k.value && !C.value && !O.value && !D.value && !H.problem.value
    ), fe = l7({ kind: o.kind, anchor: h, editor: u, alive: ce, readOnly: ne, filename: N, verify: G, signal: c });
    async function he() {
      if (await yt(), !(!u.value || c.aborted) && (i && H.initialize(), w.value = !0, o.opened.template))
        try {
          const Q = await u.value.execute(i ? "board.template" : "diagram.template", {
            name: o.opened.template
          });
          Q?.ok === !1 && (_.value = Q.error);
        } catch (Q) {
          _.value = Eo(Q);
        }
    }
    function xe(Q) {
      x.value = Q, fe();
    }
    function X() {
      k.value || (S.value = "", j.value = "", _.value = "");
    }
    function ue(Q = !1, V = "") {
      if (!(!w.value || !y.value || k.value || O.value)) {
        if (a && u.value.context().pending) {
          _.value = d("Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.");
          return;
        }
        j.value = V, _.value = "", Q || !f.value || A.value || ne.value || D.value ? S.value = "save" : i ? H.flush(!0) : ve(f.value.path);
      }
    }
    async function ve(Q) {
      if (!(!y.value || !w.value || k.value || O.value)) {
        k.value = !0, _.value = "";
        try {
          if (i && await H.idle(), c.aborted || O.value || S.value === "save" && (f.value || B) && !await G({ copy: !0 })) return;
          const V = await (i ? u.value.serializeCopy() : u.value.serialize());
          vs(o.kind, Q.split("/").pop(), V.size);
          const J = await rg(Q, V, S.value === "save" ? null : f.value, c);
          if (c.aborted) return;
          i ? H.reset(J, u.value.acceptCopy()) : (f.value = J, x.value = !1, u.value.saved()), A.value = a, S.value = j.value, j.value = "", s("saved", J.id);
        } catch (V) {
          c.aborted || (V.cause === 401 ? (_.value = "", p.value = !0) : _.value = Eo(V));
        } finally {
          k.value = !1;
        }
      }
    }
    async function z() {
      if (!f.value || x.value && !i || a && u.value.context().pending) {
        ue(!0, "share");
        return;
      }
      i && (x.value || T.value) && await H.flush(!0), !(!y.value || k.value || x.value || D.value || H.problem.value || O.value) && await G() && (S.value = "share");
    }
    async function E() {
      if (!(k.value || !p.value)) {
        k.value = !0;
        try {
          await G(), !p.value && i && await yt();
        } finally {
          k.value = !1;
        }
        !p.value && i && H.flush(!0);
      }
    }
    function K(Q) {
      !y.value || !w.value || S.value || Q.defaultPrevented || (Q.ctrlKey || Q.metaKey) && Q.key.toLowerCase() === "s" && !Q.altKey && (Q.preventDefault(), !ne.value && !D.value && ue(Q.shiftKey));
    }
    return _e(y, (Q) => {
      Q || X();
    }), ct(() => window.addEventListener("keydown", K)), st(() => {
      l.abort(), window.removeEventListener("keydown", K);
    }), t({ path: ae, unsaved: le, busy: k }), (Q, V) => (g(), $(Z, null, [
      O.value || C.value || p.value ? (g(), se(hy, {
        key: 0,
        kind: e.kind,
        revoked: O.value,
        failed: C.value,
        busy: k.value,
        retry: !!f.value && !x.value,
        onBack: V[0] || (V[0] = (J) => s("back")),
        onReload: V[1] || (V[1] = (J) => s("reload", ae.value)),
        onResume: E
      }, null, 8, ["kind", "revoked", "failed", "busy", "retry"])) : L("", !0),
      !O.value && !C.value ? (g(), $(Z, { key: 1 }, [
        p.value ? L("", !0) : (g(), $("div", l9, [
          b("button", {
            class: "oe-btn oe-square",
            disabled: k.value,
            "aria-label": r(d)("Terug naar {app}", { app: r(Qs)(e.kind) }),
            title: r(Qs)(e.kind),
            onClick: V[2] || (V[2] = (J) => s("back"))
          }, [
            P(r(rd))
          ], 8, c9),
          b("div", {
            ref_key: "title",
            ref: h,
            class: "oe-identity",
            title: N.value + " · " + be.value
          }, [
            b("strong", null, M(N.value), 1),
            b("span", d9, [
              ne.value ? (g(), se(r(yi), { key: 0 })) : k.value || r(T) ? (g(), se(r(Ya), {
                key: 1,
                class: "oe-spin"
              })) : r(D) || r(H).problem.value ? (g(), se(r(Hv), { key: 2 })) : f.value && !x.value && w.value && !A.value ? (g(), se(r(Fv), { key: 3 })) : L("", !0),
              re(" " + M(be.value), 1)
            ])
          ], 8, u9),
          W.value ? (g(), se(B7, {
            key: 0,
            session: r(H),
            file: f.value,
            active: y.value
          }, null, 8, ["session", "file", "active"])) : L("", !0),
          w.value ? (g(), $("button", {
            key: 1,
            class: Qe(["oe-btn", W.value ? "oe-primary" : "oe-secondary"]),
            disabled: k.value || te.value || !!r(D) || !!r(H).problem.value,
            "aria-label": r(d)("Delen"),
            title: f.value ? r(d)("Delen") : r(d)("Eerst opslaan en daarna delen"),
            onClick: z
          }, [
            P(r($m)),
            b("span", null, M(r(d)("Delen")), 1)
          ], 10, f9)) : L("", !0),
          !W.value && !ne.value ? (g(), $("button", {
            key: 2,
            class: "oe-btn oe-primary",
            "aria-label": A.value ? r(d)("Kopie opslaan") : r(d)("Opslaan"),
            disabled: !w.value || k.value || f.value && !x.value && !A.value,
            onClick: V[3] || (V[3] = (J) => ue())
          }, [
            A.value ? (g(), se(r(gi), { key: 0 })) : (g(), se(r($d), { key: 1 })),
            b("span", null, M(A.value ? r(d)("Kopie opslaan") : r(d)("Opslaan")), 1)
          ], 8, h9)) : L("", !0),
          w.value && f.value && y.value ? (g(), se(p7, {
            key: 3,
            id: f.value.id,
            "can-copy": !ne.value && (W.value || !A.value) || !a && ne.value && (x.value || v.value),
            busy: k.value,
            onCopy: V[4] || (V[4] = (J) => ue(!0)),
            onHistory: V[5] || (V[5] = (J) => S.value = "history")
          }, null, 8, ["id", "can-copy", "busy"])) : L("", !0)
        ])),
        y.value && r(D) ? (g(), se(Ay, {
          key: 1,
          conflict: r(D),
          "read-only": ne.value,
          onResolve: r(H).resolve,
          onCopy: V[6] || (V[6] = (J) => ue(!0))
        }, null, 8, ["conflict", "read-only", "onResolve"])) : L("", !0),
        y.value && te.value ? (g(), $("div", p9, [
          b("span", null, M(r(d)(
            "Je kunt deze foto nu alleen bekijken. Laat het tabblad open om je wijzigingen te behouden tot je weer mag bewerken."
          )), 1),
          b("button", {
            class: "oe-btn",
            onClick: V[7] || (V[7] = (J) => r(G)())
          }, [
            P(r(ol)),
            re(M(r(d)("Opnieuw proberen")), 1)
          ])
        ])) : L("", !0),
        !p.value && (r(H).problem.value || _.value && !S.value) ? (g(), $("div", v9, [
          b("span", null, M(r(H).problem.value || _.value), 1),
          r(H).problem.value ? (g(), $("button", {
            key: 0,
            class: "oe-btn",
            onClick: V[8] || (V[8] = (J) => r(H).flush(!0))
          }, [
            P(r(ol)),
            re(M(r(d)("Opnieuw proberen")), 1)
          ])) : L("", !0),
          f.value && x.value && !a ? (g(), $("button", {
            key: 1,
            class: "oe-btn",
            onClick: V[9] || (V[9] = (J) => ue(!0))
          }, M(r(d)("Kopie opslaan")), 1)) : L("", !0),
          r(H).problem.value ? L("", !0) : (g(), $("button", {
            key: 2,
            class: "oe-btn oe-square",
            "aria-label": r(d)("Sluiten"),
            onClick: V[10] || (V[10] = (J) => _.value = "")
          }, [
            P(r(_t))
          ], 8, m9))
        ])) : L("", !0),
        Tt(b("div", {
          class: "oe-workarea",
          inert: k.value || p.value
        }, [
          (g(), se(Gt(e.surface), Ho(
            {
              ref_key: "editor",
              ref: u,
              source: e.opened.source,
              filename: N.value,
              "read-only": ne.value || !!r(D),
              active: y.value
            },
            i ? {
              peers: r(R),
              actor: r(Cn).editors?.actor,
              displayName: r(Cn).name,
              canCreateTask: ce.value && !!f.value,
              facilitated: W.value && r(H).available.value
            } : {},
            {
              onReady: he,
              onTask: V[11] || (V[11] = (J) => i && f.value && ce.value && r(vy)(J, f.value.id)),
              onDraft: V[12] || (V[12] = (J) => v.value = J),
              onDirty: xe,
              onError: V[13] || (V[13] = (J) => C.value = J),
              onConverted: V[14] || (V[14] = (J) => A.value = !0),
              onPatch: r(H).patch,
              onViewport: r(H).viewport,
              onUnfollow: V[15] || (V[15] = (J) => r(H).follow(null)),
              onPointer: r(H).pointer
            }
          ), null, 16, ["source", "filename", "read-only", "active", "onPatch", "onViewport", "onPointer"]))
        ], 8, g9), [
          [Bl, !p.value]
        ]),
        S.value === "save" && y.value ? (g(), se(qd, {
          key: 4,
          kind: e.kind,
          name: q.value,
          location: r(pa)(f.value?.path),
          error: _.value,
          busy: k.value,
          onClose: X,
          onSave: ve,
          onReset: V[16] || (V[16] = (J) => _.value = "")
        }, null, 8, ["kind", "name", "location", "error", "busy"])) : S.value === "history" && f.value && y.value ? (g(), se(Ky, {
          key: 5,
          kind: e.kind,
          file: f.value,
          onClose: X
        }, null, 8, ["kind", "file"])) : S.value === "share" && f.value && y.value ? (g(), se(r9, {
          key: 6,
          kind: e.kind,
          file: f.value,
          onClose: X
        }, null, 8, ["kind", "file"])) : L("", !0)
      ], 64)) : L("", !0)
    ], 64));
  }
}, b9 = ["data-kind"], w9 = {
  key: 0,
  class: "oe-center",
  role: "status"
}, k9 = {
  key: 1,
  class: "oe-center",
  role: "alert"
}, x9 = {
  __name: "DocumentWindow",
  props: {
    kind: { type: String, required: !0 },
    surface: { type: Object, required: !0 },
    active: Boolean,
    path: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Ne(null), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(null);
    let l, c, f = 0;
    function u(k = null, x = "") {
      l = { file: null, source: k, template: x }, ji(t.kind, "new");
    }
    function h(k) {
      t.active && ji(t.kind, k, !0);
    }
    function p() {
      o.value?.busy || ji(t.kind);
    }
    async function v(k) {
      c?.abort(), c = new AbortController();
      const { signal: x } = c;
      if (i.value = "", s.value = !1, n.value = null, !!k) {
        if (k === "new") {
          n.value = { key: ++f, ...l || { source: null, file: null } }, l = null;
          return;
        }
        s.value = !0;
        try {
          const _ = cn(k) ? await ag(t.kind, k, x) : await fg(t.kind, k, x);
          x.aborted || (n.value = { key: ++f, ..._ });
        } catch (_) {
          x.aborted || (i.value = Eo(_));
        } finally {
          x.aborted || (s.value = !1);
        }
      }
    }
    function m() {
      const k = a.value;
      a.value = null, k !== null && v(k);
    }
    function y() {
      a.value = null, h(o.value?.path || "new");
    }
    _e(
      () => [t.active, t.path],
      ([k, x], _) => {
        if (!k) return;
        const C = o.value?.path;
        if (C) {
          if (C === x) return;
          if (!x && !_?.[0] || o.value.busy) {
            h(C);
            return;
          }
          if (o.value.unsaved) {
            a.value = x;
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
    return ct(() => window.addEventListener("beforeunload", w)), st(() => {
      c?.abort(), window.removeEventListener("beforeunload", w);
    }), (k, x) => (g(), $("div", {
      class: "oe-window",
      "data-kind": e.kind
    }, [
      s.value ? (g(), $("div", w9, [
        P(r(Ya), { class: "oe-spin" }),
        re(M(r(d)("Bestand openen…")), 1)
      ])) : i.value ? (g(), $("div", k9, [
        P(r(fd)),
        b("span", null, M(i.value), 1),
        b("div", null, [
          b("button", {
            class: "oe-btn",
            onClick: p
          }, M(r(Qs)(e.kind)), 1),
          b("button", {
            class: "oe-btn oe-primary",
            onClick: x[0] || (x[0] = (_) => v(e.path))
          }, M(r(d)("Opnieuw proberen")), 1)
        ])
      ])) : n.value ? (g(), se(y9, {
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
      }, null, 8, ["kind", "active", "opened", "surface"])) : (g(), se(ly, {
        key: 3,
        kind: e.kind,
        active: e.active,
        onOpen: x[2] || (x[2] = (_) => r(ji)(e.kind, _)),
        onCreate: x[3] || (x[3] = (_) => u(null, _)),
        onImport: x[4] || (x[4] = (_) => u(_))
      }, null, 8, ["kind", "active"])),
      a.value !== null && e.active ? (g(), se(ki, {
        key: 4,
        title: r(d)("Niet-opgeslagen wijzigingen"),
        onClose: y
      }, {
        default: Le(() => [
          b("p", null, M(r(d)("Als je dit bestand sluit, gaan je niet-opgeslagen wijzigingen verloren.")), 1),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              onClick: m
            }, M(r(d)("Wijzigingen weggooien")), 1),
            b("button", {
              autofocus: "",
              class: "oe-btn oe-primary",
              onClick: y
            }, M(r(d)("Verder bewerken")), 1)
          ])
        ]),
        _: 1
      }, 8, ["title"])) : L("", !0)
    ], 8, b9));
  }
};
function $9(e) {
  const { roots: t, children: n } = G2(e.shapes), o = /* @__PURE__ */ new Map(), s = [];
  let i = 36;
  function a(l, c) {
    o.set(l.id, c);
    for (const f of n.get(l.id) || []) a(f, c);
  }
  for (const l of t) {
    if (l.type === "heading") {
      i = Math.max(i, l.y + l.h + 24);
      continue;
    }
    const c = { item: l, before: /* @__PURE__ */ new Set(), after: /* @__PURE__ */ new Set(), depth: 0, rank: s.length };
    s.push(c), a(l, c);
  }
  for (const l of e.connectors) {
    const c = o.get(l.from), f = o.get(l.to);
    !c || !f || c === f || (f.before.add(c), c.after.add(f));
  }
  return { nodes: s, owners: o, top: i };
}
function M9(e) {
  const t = Math.ceil(Math.sqrt(e.length)), n = [];
  for (let o = 0; o < e.length; o += t) n.push(e.slice(o, o + t));
  return n;
}
function _9(e) {
  const t = new Map(e.map((s) => [s, s.before.size])), n = e.filter((s) => !s.before.size), o = [];
  for (; t.size; ) {
    if (!n.length) {
      let a;
      for (const l of t.keys()) (!a || l.depth > a.depth) && (a = l);
      n.push(a);
    }
    const s = n.shift();
    t.delete(s), (o[s.depth] ||= []).push(s);
    for (const a of s.after) {
      if (!t.has(a)) continue;
      a.depth = Math.max(a.depth, s.depth + 1);
      const l = t.get(a) - 1;
      t.set(a, l), l || n.push(a);
    }
  }
  return o;
}
function Or(e, t) {
  for (const n of e) {
    const o = (s) => [...s[t]].filter((i) => t === "before" ? i.depth < s.depth : i.depth > s.depth);
    for (const s of n) {
      const i = o(s);
      i.length && (s.rank = i.reduce((a, l) => a + l.rank, 0) / i.length);
    }
    n.sort((s, i) => s.rank - i.rank), n.forEach((s, i) => s.rank = i);
  }
}
function z9(e, t, n) {
  let o = 0;
  return e.map((s) => {
    const i = Math.max(...s.map(({ item: c }) => t ? c.w : c.h)), a = s.reduce((c, { item: f }) => c + (t ? f.h : f.w), 0) + (s.length - 1) * 38, l = { level: s, offset: o, span: i, breadth: a };
    return o += i + n, l;
  });
}
function C9(e, t, n, o) {
  const s = n + e.offset + e.span / 2;
  let i = o - e.breadth / 2;
  for (const a of e.level) {
    const { w: l, h: c, x: f, y: u } = a.item;
    a.dx = Math.round(t ? s - l / 2 : i) - f, a.dy = Math.round(t ? i : s - c / 2) - u, i += (t ? c : l) + 38;
  }
}
function S9(e, t) {
  const { nodes: n, owners: o, top: s } = $9(e);
  if (n.length < 2) throw Error(d("Kies een pagina met ten minste twee losse vormen of groepen."));
  const i = t === "grid" || !n.some((x) => x.after.size), a = t === "horizontal" && !i, l = i ? M9(n) : _9(n);
  i || (Or(l, "before"), Or(l.toReversed(), "after"), Or(l, "before"));
  const c = z9(l, a, i ? 38 : 94), f = c.at(-1).offset + c.at(-1).span, u = Math.max(...c.map((x) => x.breadth)), h = Math.max(e.width, 72 + (a ? f : u)), p = Math.max(e.height, s + 36 + (a ? u : f));
  if (Math.max(h, p) > je.side)
    throw Error(d("Deze indeling is te groot. Probeer een andere richting of verdeel de vormen over meer pagina’s."));
  const v = h / 2, m = s + (p - s - 36) / 2, y = (a ? v : m) - f / 2;
  for (const x of c) C9(x, a, y, a ? m : v);
  const w = e.shapes.map((x) => {
    const _ = o.get(x.id);
    return _ ? { ...x, x: x.x + _.dx, y: x.y + _.dy } : x;
  }), k = e.connectors.map((x) => {
    const _ = o.get(x.from), C = o.get(x.to);
    return _ && C ? Da(x, { width: h, height: p }, (_.dx + C.dx) / 2, (_.dy + C.dy) / 2) : x;
  });
  return { ...e, width: h, height: p, shapes: w, connectors: k };
}
const E9 = ["title", "aria-label"], O9 = {
  key: 0,
  class: "od-caption"
}, Ge = {
  __name: "ToolButton",
  props: {
    name: { type: String, required: !0 },
    icon: { type: [Object, Function], required: !0 },
    caption: Boolean
  },
  setup(e) {
    return (t, n) => (g(), $("button", {
      type: "button",
      class: "od-button",
      title: e.name,
      "aria-label": e.name
    }, [
      (g(), se(Gt(e.icon), {
        "aria-hidden": "true",
        size: 17
      })),
      e.caption ? (g(), $("span", O9, M(e.name), 1)) : L("", !0)
    ], 8, E9));
  }
}, j9 = ["onKeydown"], L9 = {
  key: 0,
  class: "od-export-list od-layout-menu"
}, A9 = ["onClick"], T9 = { class: "od-hint" }, P9 = {
  __name: "LayoutMenu",
  props: { editor: { type: Object, required: !0 } },
  emits: ["fit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(null), a = [
      ["horizontal", d("Van links naar rechts"), Qr],
      ["vertical", d("Van boven naar beneden"), pv],
      ["grid", d("In een raster"), F6]
    ];
    function l(u) {
      u.currentTarget.contains(u.relatedTarget) || (s.value = !1);
    }
    function c() {
      s.value = !1, i.value?.$el.focus();
    }
    function f(u) {
      const h = n.editor;
      c();
      try {
        h.replace(S9(h.page, u), []) && o("fit");
      } catch (p) {
        h.notice = p.message;
      }
    }
    return (u, h) => (g(), $("div", {
      class: "od-export",
      onFocusout: l,
      onKeydown: Pt(Be(c, ["stop"]), ["esc"])
    }, [
      P(Ge, {
        ref_key: "trigger",
        ref: i,
        icon: r(v8),
        name: r(d)("Automatisch indelen"),
        "aria-expanded": s.value,
        disabled: e.editor.page.shapes.length < 2,
        caption: "",
        onClick: h[0] || (h[0] = (p) => s.value = !s.value)
      }, null, 8, ["icon", "name", "aria-expanded", "disabled"]),
      s.value ? (g(), $("div", L9, [
        b("h4", null, M(r(d)("Hele pagina indelen")), 1),
        (g(), $(Z, null, ye(a, ([p, v, m]) => b("button", {
          key: p,
          onClick: (y) => f(p)
        }, [
          (g(), se(Gt(m), { size: 17 })),
          re(M(v), 1)
        ], 8, A9)), 64)),
        b("p", T9, M(r(d)("Groepen blijven bij elkaar. De pagina groeit mee als dat nodig is.")), 1)
      ])) : L("", !0)
    ], 40, j9));
  }
}, I9 = ["aria-label"], D9 = { class: "od-tools" }, R9 = {
  key: 1,
  class: "od-separator"
}, N9 = ["onKeydown"], B9 = {
  key: 0,
  class: "od-export-list"
}, V9 = ["onClick"], F9 = {
  __name: "DiagramToolbar",
  props: { editor: { type: Object, required: !0 }, shelf: Boolean, panel: Boolean },
  emits: ["shelf", "panel", "download", "focus", "fit"],
  setup(e, { emit: t }) {
    const o = e.editor, s = t, i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(null), l = [
      ["drawio", d("Draw.io · alle pagina’s"), h6],
      ["vsdx", d("Visio (.vsdx) · alle pagina’s"), v6],
      ["graphml", d("GraphML · huidige pagina"), il],
      ["svg", d("SVG · huidige pagina"), g6],
      ["png", d("PNG · huidige pagina"), w6]
    ];
    function c(p) {
      o.tool = p, s("focus");
    }
    function f(p) {
      h(), s("download", p);
    }
    function u(p) {
      p.currentTarget.contains(p.relatedTarget) || (i.value = !1);
    }
    function h() {
      i.value = !1, a.value?.$el.focus();
    }
    return (p, v) => (g(), $("div", {
      class: "od-toolbar",
      role: "group",
      "aria-label": r(d)("Diagramgereedschap")
    }, [
      b("div", D9, [
        r(o).editable ? (g(), se(Ge, {
          key: 0,
          icon: r(Md),
          name: r(d)("Bibliotheek"),
          "aria-pressed": e.shelf,
          caption: "",
          onClick: v[0] || (v[0] = (m) => p.$emit("shelf"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : L("", !0),
        r(o).editable ? (g(), $("span", R9)) : L("", !0),
        P(Ge, {
          class: "od-active",
          icon: r(Ja),
          name: r(d)("Selecteren"),
          "aria-pressed": r(o).tool === "select",
          onClick: v[1] || (v[1] = (m) => c("select"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        P(Ge, {
          class: "od-active",
          icon: r(pd),
          name: r(d)("Canvas verschuiven"),
          "aria-pressed": r(o).tool === "pan",
          onClick: v[2] || (v[2] = (m) => c("pan"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        r(o).editable ? (g(), se(Ge, {
          key: 2,
          class: "od-active",
          icon: r(il),
          name: r(d)("Verbinden"),
          "aria-pressed": r(o).tool === "connect",
          caption: "",
          onClick: v[3] || (v[3] = (m) => c(r(o).tool === "connect" ? "select" : "connect"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : L("", !0),
        v[14] || (v[14] = b("span", { class: "od-separator" }, null, -1)),
        r(o).editable ? (g(), $(Z, { key: 3 }, [
          P(Ge, {
            icon: r(fc),
            name: r(d)("Ongedaan maken"),
            disabled: !r(o).canUndo,
            onClick: v[4] || (v[4] = (m) => r(o).history())
          }, null, 8, ["icon", "name", "disabled"]),
          P(Ge, {
            icon: r(uc),
            name: r(d)("Opnieuw uitvoeren"),
            disabled: !r(o).canRedo,
            onClick: v[5] || (v[5] = (m) => r(o).history(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          v[12] || (v[12] = b("span", { class: "od-separator" }, null, -1)),
          P(Ge, {
            class: "od-selection-action",
            icon: r(gi),
            name: r(d)("Selectie dupliceren"),
            disabled: !r(o).selected.some((m) => m.type),
            onClick: v[6] || (v[6] = (m) => r(o).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          P(Ge, {
            class: "od-selection-action",
            icon: r(rs),
            name: r(d)("Selectie verwijderen"),
            disabled: !r(o).selection.length,
            onClick: v[7] || (v[7] = (m) => r(o).remove())
          }, null, 8, ["icon", "name", "disabled"]),
          v[13] || (v[13] = b("span", { class: "od-separator" }, null, -1))
        ], 64)) : L("", !0),
        P(Ge, {
          icon: r(I6),
          name: r(d)("Raster en uitlijnen"),
          "aria-pressed": r(o).grid,
          onClick: v[8] || (v[8] = (m) => r(o).grid = !r(o).grid)
        }, null, 8, ["icon", "name", "aria-pressed"])
      ]),
      r(o).editable ? (g(), se(P9, {
        key: 0,
        editor: r(o),
        onFit: v[9] || (v[9] = (m) => p.$emit("fit"))
      }, null, 8, ["editor"])) : L("", !0),
      P(Ge, {
        icon: r(wd),
        name: r(d)("Eigenschappen"),
        "aria-pressed": e.panel,
        caption: "",
        onClick: v[10] || (v[10] = (m) => p.$emit("panel"))
      }, null, 8, ["icon", "name", "aria-pressed"]),
      b("div", {
        class: "od-export",
        onFocusout: u,
        onKeydown: Pt(Be(h, ["stop"]), ["esc"])
      }, [
        P(Ge, {
          ref_key: "exportButton",
          ref: a,
          icon: r(Co),
          name: r(d)("Exporteren"),
          "aria-expanded": i.value,
          caption: "",
          onClick: v[11] || (v[11] = (m) => i.value = !i.value)
        }, null, 8, ["icon", "name", "aria-expanded"]),
        i.value ? (g(), $("div", B9, [
          (g(), $(Z, null, ye(l, ([m, y, w]) => b("button", {
            key: m,
            onClick: (k) => f(m)
          }, [
            (g(), se(Gt(w), { size: 17 })),
            re(M(y), 1)
          ], 8, V9)), 64))
        ])) : L("", !0)
      ], 40, N9)
    ], 8, I9));
  }
}, Wd = "application/x-onespace-shape";
function Ns(e, t, n) {
  const o = e.getBoundingClientRect();
  return {
    x: (t - o.left) * e.viewBox.baseVal.width / o.width,
    y: (n - o.top) * e.viewBox.baseVal.height / o.height
  };
}
function ul(e, t, n = !1) {
  if (e.tool === "connect" && e.editable) {
    if (!e.page.shapes.some((o) => o.id === t)) return;
    e.single?.type && e.single.id !== t ? e.connect(e.single.id, t) : e.select([t]);
    return;
  }
  n ? e.select(
    e.selection.includes(t) ? e.selection.filter((o) => o !== t) : [...e.selection, t]
  ) : e.select([t]);
}
function q9(e, t) {
  return {
    x: Math.min(e.x, t.x),
    y: Math.min(e.y, t.y),
    w: Math.abs(e.x - t.x),
    h: Math.abs(e.y - t.y)
  };
}
function H9(e, t, n) {
  const o = /* @__PURE__ */ Ne(null), s = /* @__PURE__ */ Ne({}), i = /* @__PURE__ */ Ne(null), a = /* @__PURE__ */ Ne(null), l = /* @__PURE__ */ Ne(null), c = U(() => o.value || e.page), f = (k) => Ns(t.value, k.clientX, k.clientY), u = U(() => l.value?.kind === "pan");
  function h(k, x, _) {
    (_ || !e.selection.includes(x)) && ul(e, x, _), e.editable && e.page.shapes.some((C) => C.id === x) && e.selection.includes(x) && (k.kind = "move", k.ids = W2(e.page, e.selection));
  }
  function p(k, x) {
    ul(e, x), e.single?.type && (k.kind = "link", k.item = e.single, e.tool = "connect");
  }
  function v(k) {
    if (l.value || k.button > 1 || !k.isPrimary) return;
    t.value.focus({ preventScroll: !0 });
    const x = k.target.closest("[data-item],[data-handle],[data-origin],[data-bend]")?.dataset || {}, _ = k.shiftKey || k.ctrlKey || k.metaKey, C = f(k), O = e.page, S = { start: C, clientX: k.clientX, clientY: k.clientY, id: k.pointerId, page: O };
    e.tool === "pan" || k.button === 1 ? (S.kind = "pan", S.scrollX = n.value.scrollLeft, S.scrollY = n.value.scrollTop) : x.bend && e.editable ? (S.kind = "bend", S.item = e.single, S.bend = { x: Number(x.x), y: Number(x.y) }) : x.handle && e.single?.type && e.editable ? (S.kind = "resize", S.handle = x.handle, S.item = e.single) : e.editable && (x.origin || e.tool === "connect" && x.item) ? p(S, x.origin || x.item) : x.item ? h(S, x.item, _) : (_ || e.select([]), e.tool = "select", S.kind = "marquee", S.ids = e.selection), S.kind && (l.value = S, t.value.setPointerCapture(k.pointerId));
  }
  function m(k) {
    const x = l.value;
    if (!x || x.id !== k.pointerId) return;
    if (x.page !== e.page) return y();
    const _ = k.clientX - x.clientX, C = k.clientY - x.clientY;
    if (Math.hypot(_, C) < 3 && !x.moved) return;
    x.moved = !0;
    const O = f(k), S = e.grid && !k.altKey;
    if (x.kind === "pan")
      n.value.scrollLeft = x.scrollX - _, n.value.scrollTop = x.scrollY - C;
    else if (x.kind === "move") {
      const j = K2(x.page, x.ids, { x: O.x - x.start.x, y: O.y - x.start.y }, S);
      o.value = j.page, s.value = j.guides;
    } else if (x.kind === "bend") {
      const j = $n(x.bend.x + O.x - x.start.x, S), B = $n(x.bend.y + O.y - x.start.y, S);
      o.value = Zr(x.page, [x.item.id], Fl(x.page, j, B));
    } else if (x.kind === "resize") {
      const j = F3(x.item, x.handle, O, x.page, S);
      o.value = Zr(x.page, [x.item.id], j);
    } else x.kind === "link" ? a.value = { start: ft(x.item), end: O } : x.kind === "marquee" && (i.value = q9(x.start, O));
  }
  function y() {
    const k = l.value?.id;
    l.value = null, k != null && t.value?.hasPointerCapture(k) && t.value.releasePointerCapture(k), o.value = null, i.value = null, s.value = {}, a.value = null;
  }
  function w(k) {
    const x = l.value;
    if (!(!x || x.id !== k.pointerId)) {
      if (e.page !== x.page) return y();
      if (o.value && e.editable && e.replace(o.value), i.value) {
        const _ = x.page.shapes.filter(
          (C) => ln(C) ? Na(i.value, C) : Ws(i.value, C)
        );
        e.select([.../* @__PURE__ */ new Set([...x.ids, ..._.map((C) => C.id)])]);
      }
      if (a.value && e.editable) {
        const _ = f(k), C = x.page.shapes.findLast(
          (O) => O.type !== "lane" && O.type !== "zone" && Ws(O, { ..._, w: 1, h: 1 })
        );
        (!C || !e.connect(x.item.id, C.id)) && (e.tool = "select");
      }
      y();
    }
  }
  return { scene: c, area: i, guides: s, line: a, panning: u, start: v, progress: m, end: w, cancel: y, pending: l };
}
function U9(e, t, n, o, s = {}) {
  if (!e.editable || !o) return;
  const i = Ns(t, n.clientX, n.clientY);
  e.addShape(o.type, {
    ...s,
    x: $n(i.x - (o.w || 150) / 2, e.grid),
    y: $n(i.y - (o.h || 70) / 2, e.grid)
  }), t.focus();
}
function K9(e, t) {
  const n = on(e.page);
  if (!n.length) return;
  const o = n.findIndex((s) => e.selection.includes(s.id));
  e.select([n[(o + t + n.length) % n.length].id]);
}
const W9 = ["aria-label"], G9 = { class: "od-shelf-top" }, X9 = { class: "od-pane-head" }, Z9 = ["aria-label"], Y9 = { class: "od-search" }, J9 = ["placeholder", "aria-label"], Q9 = ["aria-label"], eb = ["aria-label"], tb = ["aria-pressed"], nb = ["aria-pressed"], ob = {
  key: 0,
  class: "od-insert-mode"
}, sb = ["title", "aria-label", "aria-pressed"], ib = ["title", "aria-label", "aria-pressed"], ab = {
  key: 0,
  class: "od-hint"
}, rb = ["data-stencil", "title", "aria-label", "onDragstart", "onClick"], lb = {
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
}, cb = ["stroke-width"], ub = ["d", "fill", "stroke-dasharray"], db = {
  key: 0,
  d: "M9 13h17v18H9ZM34 16h26m-26 8h20"
}, fb = { key: 0 }, hb = {
  __name: "StencilShelf",
  props: { editor: { type: Object, required: !0 } },
  emits: ["insert", "close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(!0), s = /* @__PURE__ */ F(!1), i = [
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
    ].map(({ name: h, keys: p }) => ({ name: h, items: p.map((v) => Kt.get(v)) })), a = U(() => n.value.trim().toLocaleLowerCase()), l = U(() => a.value ? [...sa, ...i].map((h) => ({
      ...h,
      items: h.items.filter(
        (p) => [p.name, p.id, p.type, p.aliases].join(" ").toLocaleLowerCase().includes(a.value)
      )
    })).filter((h) => h.items.length) : o.value ? sa : i), c = U(() => s.value ? "symbol" : "system");
    function f(h) {
      n.value = "", o.value = h;
    }
    function u(h, p) {
      const v = p.type || c.value + ":" + p.id;
      h.dataTransfer.setData(Wd, v), h.dataTransfer.effectAllowed = "copy";
    }
    return _e(
      () => t.editor.page.id,
      () => {
        n.value = "", o.value = t.editor.page.shapes.some((h) => h.icon) || !t.editor.page.shapes.length;
      }
    ), (h, p) => (g(), $("aside", {
      class: "od-shelf od-pane",
      "aria-label": r(d)("Vormen")
    }, [
      b("div", G9, [
        b("div", X9, [
          b("h3", null, M(r(d)("Bibliotheek")), 1),
          b("button", {
            "aria-label": r(d)("Vormen sluiten"),
            onClick: p[0] || (p[0] = (v) => h.$emit("close"))
          }, [
            P(r(y8))
          ], 8, Z9)
        ]),
        b("div", Y9, [
          P(r(To), {
            size: 16,
            "aria-hidden": "true"
          }),
          Tt(b("input", {
            "onUpdate:modelValue": p[1] || (p[1] = (v) => n.value = v),
            type: "search",
            placeholder: r(d)("Vormen en iconen zoeken"),
            "aria-label": r(d)("Vormen en iconen zoeken")
          }, null, 8, J9), [
            [xn, n.value]
          ]),
          n.value ? (g(), $("button", {
            key: 0,
            "aria-label": r(d)("Zoekveld wissen"),
            onClick: p[2] || (p[2] = (v) => n.value = "")
          }, [
            P(r(_t), { size: 15 })
          ], 8, Q9)) : L("", !0)
        ]),
        b("div", {
          class: "od-browse",
          role: "group",
          "aria-label": r(d)("Bibliotheekweergave")
        }, [
          b("button", {
            "aria-pressed": o.value && !a.value,
            onClick: p[3] || (p[3] = (v) => f(!0))
          }, [
            P(r($v), { size: 15 }),
            re(M(r(d)("Systemen")), 1)
          ], 8, tb),
          b("button", {
            "aria-pressed": !o.value && !a.value,
            onClick: p[4] || (p[4] = (v) => f(!1))
          }, [
            P(r(Md), { size: 15 }),
            re(M(r(d)("Basisvormen")), 1)
          ], 8, nb)
        ], 8, eb),
        o.value || a.value ? (g(), $("div", ob, [
          b("span", null, M(r(d)("{number} iconen", { number: r(vt).size })), 1),
          b("button", {
            title: r(d)("Systeemkaart"),
            "aria-label": r(d)("Systeemkaart"),
            "aria-pressed": !s.value,
            onClick: p[5] || (p[5] = (v) => s.value = !1)
          }, [
            P(r(e6), { size: 16 })
          ], 8, sb),
          b("button", {
            title: r(d)("Los icoon"),
            "aria-label": r(d)("Los icoon"),
            "aria-pressed": s.value,
            onClick: p[6] || (p[6] = (v) => s.value = !0)
          }, [
            P(r(Rs), { size: 16 })
          ], 8, ib)
        ])) : L("", !0)
      ]),
      (g(), $("div", {
        key: String(o.value) + a.value,
        class: "od-library-list"
      }, [
        l.value.length ? L("", !0) : (g(), $("p", ab, M(r(d)("Geen vormen gevonden.")), 1)),
        (g(!0), $(Z, null, ye(l.value, (v) => (g(), $("details", {
          key: v.name,
          open: ""
        }, [
          b("summary", null, [
            P(r(cc), {
              size: 14,
              "aria-hidden": "true"
            }),
            re(M(v.name), 1)
          ]),
          b("div", {
            class: Qe(v.items[0].type ? "od-symbols" : "od-system-grid")
          }, [
            (g(!0), $(Z, null, ye(v.items, (m) => (g(), $("button", {
              key: m.id || m.type,
              draggable: "true",
              "data-stencil": m.type || m.id,
              title: m.name,
              "aria-label": m.name,
              onDragstart: (y) => u(y, m),
              onClick: (y) => h.$emit("insert", m.type || c.value, m.id)
            }, [
              m.id ? (g(), se(Va, {
                key: 0,
                name: m.id,
                size: 30,
                plain: ""
              }, null, 8, ["name"])) : (g(), $("svg", lb, [
                m.type === "text" || m.type === "heading" ? (g(), $("path", {
                  key: 0,
                  d: "M15 10V5H53V10M34 5V38M25 38H43",
                  "stroke-width": m.type === "heading" ? 5 : 3
                }, null, 8, cb)) : (g(), $(Z, { key: 1 }, [
                  (g(!0), $(Z, null, ye(r(Gl)(m.type, 68, 44), (y, w) => (g(), $("path", {
                    key: w,
                    d: y,
                    fill: w ? "none" : "var(--od-symbol)",
                    "stroke-dasharray": m.type === "zone" ? "5 4" : null
                  }, null, 8, ub))), 128)),
                  m.type === "system" ? (g(), $("path", db)) : L("", !0)
                ], 64))
              ])),
              b("span", null, [
                (g(!0), $(Z, null, ye(m.name.split(new RegExp("(?<=[a-z])(?=[A-Z][a-z])")), (y, w) => (g(), $(Z, { key: w }, [
                  w ? (g(), $("wbr", fb)) : L("", !0),
                  re(M(y), 1)
                ], 64))), 128))
              ])
            ], 40, rb))), 128))
          ], 2)
        ]))), 128))
      ]))
    ], 8, W9));
  }
}, pb = { class: "od-settings" }, vb = ["value", "readonly"], mb = { class: "od-fields" }, gb = ["max", "readonly", "value"], yb = ["max", "readonly", "value"], bb = { class: "od-row" }, wb = {
  __name: "PageSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ F(!1), s = U(() => Ao(n.page.shapes));
    function i(l) {
      const c = ds(l.target.value).trim();
      c && c !== n.page.name && n.replace({ ...n.page, name: c }), l.target.value = n.page.name;
    }
    function a(l, c) {
      const f = s.value, u = f ? c === "width" ? f.x + f.w : f.y + f.h : 0, h = c === "width" ? "bendX" : "bendY", p = Math.max(200, u, ...n.page.connectors.map((m) => m[h] || 0)), v = Ue(Math.round(Number(l.target.value)), p, je.side);
      v !== n.page[c] && n.replace({ ...n.page, [c]: v }), l.target.value = n.page[c];
    }
    return _e(
      () => n.page.id,
      () => o.value = !1
    ), (l, c) => (g(), $("section", pb, [
      b("label", null, [
        re(M(r(d)("Paginanaam")), 1),
        b("input", {
          type: "text",
          maxlength: "100",
          value: r(n).page.name,
          readonly: !r(n).editable,
          onChange: i
        }, null, 40, vb)
      ]),
      b("div", mb, [
        b("label", null, [
          re(M(r(d)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: r(je).side,
            readonly: !r(n).editable,
            value: r(n).page.width,
            onChange: c[0] || (c[0] = (f) => a(f, "width"))
          }, null, 40, gb)
        ]),
        b("label", null, [
          re(M(r(d)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: r(je).side,
            readonly: !r(n).editable,
            value: r(n).page.height,
            onChange: c[1] || (c[1] = (f) => a(f, "height"))
          }, null, 40, yb)
        ])
      ]),
      r(n).editable ? (g(), $("button", {
        key: 0,
        class: "od-alt",
        onClick: c[2] || (c[2] = (f) => r(n).duplicatePage())
      }, M(r(d)("Pagina dupliceren")), 1)) : L("", !0),
      r(n).editable && r(n).pages.length > 1 ? (g(), $(Z, { key: 1 }, [
        o.value ? (g(), $(Z, { key: 1 }, [
          b("p", null, M(r(d)("Deze pagina met alle objecten verwijderen?")), 1),
          b("div", bb, [
            b("button", {
              class: "od-alt",
              onClick: c[4] || (c[4] = (f) => o.value = !1)
            }, M(r(d)("Annuleren")), 1),
            b("button", {
              class: "od-danger",
              onClick: c[5] || (c[5] = (f) => r(n).removePage())
            }, M(r(d)("Verwijderen")), 1)
          ])
        ], 64)) : (g(), $("button", {
          key: 0,
          class: "od-danger",
          onClick: c[3] || (c[3] = (f) => o.value = !0)
        }, M(r(d)("Pagina verwijderen")), 1))
      ], 64)) : L("", !0)
    ]));
  }
}, kb = { class: "od-fields" }, xb = ["max", "value"], $b = ["max", "value"], Mb = {
  __name: "BendSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = U(() => n.single), s = U(() => Gs(n.page).get(o.value.id).bend);
    function i(a, l) {
      n.update(Fl(n.page, Number(a), Number(l)));
    }
    return (a, l) => o.value.bendX == null ? (g(), se(Ge, {
      key: 0,
      class: "od-alt",
      icon: r(Zv),
      name: r(d)("Buigpunt toevoegen"),
      caption: "",
      onClick: l[0] || (l[0] = (c) => i(s.value.x, s.value.y))
    }, null, 8, ["icon", "name"])) : (g(), $(Z, { key: 1 }, [
      b("div", kb, [
        b("label", null, [
          re(M(r(d)("Buigpunt X")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: r(n).page.width,
            value: o.value.bendX,
            onChange: l[1] || (l[1] = (c) => i(c.target.value, o.value.bendY))
          }, null, 40, xb)
        ]),
        b("label", null, [
          re(M(r(d)("Buigpunt Y")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: r(n).page.height,
            value: o.value.bendY,
            onChange: l[2] || (l[2] = (c) => i(o.value.bendX, c.target.value))
          }, null, 40, $b)
        ])
      ]),
      P(Ge, {
        class: "od-alt",
        icon: r(So),
        name: r(d)("Automatische route herstellen"),
        caption: "",
        onClick: l[3] || (l[3] = (c) => r(n).update(r(ta)))
      }, null, 8, ["icon", "name"])
    ], 64));
  }
}, _b = { class: "od-settings" }, zb = { class: "od-arrange" }, Cb = {
  __name: "ArrangeTools",
  props: { total: { type: Number, required: !0 } },
  emits: ["arrange"],
  setup(e) {
    const t = [
      ["back", d("Naar achtergrond"), q8, 1],
      ["front", d("Naar voorgrond"), _v, 1],
      ["horizontal", d("Horizontaal verdelen"), H5, 3],
      ["vertical", d("Verticaal verdelen"), sv, 3],
      ["left", d("Links uitlijnen"), Z5, 2],
      ["center", d("Horizontaal centreren"), K5, 2],
      ["right", d("Rechts uitlijnen"), G5, 2],
      ["top", d("Boven uitlijnen"), uv, 2],
      ["middle", d("Verticaal centreren"), av, 2],
      ["bottom", d("Onder uitlijnen"), lv, 2]
    ];
    return (n, o) => (g(), $("section", _b, [
      b("h4", null, M(r(d)("Schikken")), 1),
      b("div", zb, [
        (g(), $(Z, null, ye(t, ([s, i, a, l]) => P(Ge, {
          key: s,
          icon: a,
          name: i,
          disabled: e.total < l,
          onClick: (c) => n.$emit("arrange", s)
        }, null, 8, ["icon", "name", "disabled", "onClick"])), 64))
      ])
    ]));
  }
}, Sb = { class: "od-settings" }, Eb = {
  key: 0,
  class: "od-row"
}, Ob = { key: 3 }, jb = ["value", "readonly"], Lb = { key: 4 }, Ab = ["value", "readonly"], Tb = { key: 5 }, Pb = { class: "od-icon-picker" }, Ib = ["value", "disabled"], Db = ["disabled"], Rb = ["label"], Nb = ["value"], Bb = ["value", "disabled", "onChange"], Vb = ["value", "disabled"], Fb = { class: "od-fields" }, qb = ["value", "disabled"], Hb = { value: "orthogonal" }, Ub = { value: "straight" }, Kb = ["value", "disabled"], Wb = { value: "end" }, Gb = { value: "both" }, Xb = { value: "none" }, Zb = { key: 7 }, Yb = ["value", "disabled"], Jb = ["value"], Qb = {
  key: 0,
  class: "od-settings"
}, ew = { class: "od-palette" }, tw = ["aria-label", "aria-pressed", "onClick"], nw = { class: "od-fields" }, ow = ["value"], sw = { class: "od-colors" }, iw = ["value", "onInput"], aw = { class: "od-fields" }, rw = ["value"], lw = ["aria-pressed"], cw = {
  key: 1,
  class: "od-settings"
}, uw = { class: "od-fields" }, dw = ["value", "min", "readonly", "onChange"], fw = {
  __name: "ItemSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = U(() => n.selected[0]), s = U(() => n.selected.filter((m) => m.type)), i = U(() => s.value.length === n.selected.length), a = [
      ["x", d("X-positie")],
      ["y", d("Y-positie")],
      ["w", d("Breedte")],
      ["h", d("Hoogte")]
    ], l = [
      ["from", d("Van"), "to"],
      ["to", d("Naar"), "from"]
    ], c = [
      ["fill", d("Vulling")],
      ["stroke", d("Lijn")],
      ["color", d("Tekstkleur")]
    ];
    function f(m) {
      n.update(
        { detail: ds(m.target.value).slice(0, 120).toWellFormed() },
        n.selection,
        "detail-" + o.value.id
      );
    }
    function u(m) {
      const y = m.target.value, w = { type: y, icon: "", detail: "", ...H2(y) };
      ro(y) && (w.icon = o.value.icon || "server", y === "system" && (w.detail = o.value.detail)), n.update(w);
    }
    function h(m) {
      const y = m.target.value, w = { icon: y };
      o.value.label === vt.get(o.value.icon)?.name && y && (w.label = vt.get(y).name), n.update(w);
    }
    function p(m, y, w, k) {
      const x = Ue(Math.round(Number(m.target.value)), w, k);
      x !== o.value[y] && n.update({ [y]: x }), m.target.value = o.value[y];
    }
    function v(m, y) {
      n.update({ [y]: m.target.value }, n.selection, "color-" + y);
    }
    return (m, y) => (g(), $(Z, null, [
      b("section", Sb, [
        r(n).editable ? (g(), $("div", Eb, [
          P(Ge, {
            icon: r(gi),
            name: r(d)("Dupliceren"),
            disabled: !s.value.length,
            caption: "",
            onClick: y[0] || (y[0] = (w) => r(n).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          P(Ge, {
            icon: r(rs),
            name: r(d)("Verwijderen"),
            class: "od-danger",
            caption: "",
            onClick: y[1] || (y[1] = (w) => r(n).remove())
          }, null, 8, ["icon", "name"])
        ])) : L("", !0),
        s.value.length >= 2 && r(n).editable ? (g(), se(Ge, {
          key: 1,
          icon: r(Za),
          name: r(d)("Selectie omkaderen"),
          caption: "",
          class: "od-alt",
          onClick: y[2] || (y[2] = (w) => r(n).frame())
        }, null, 8, ["icon", "name"])) : L("", !0),
        r(n).single && r(ln)(o.value) ? (g(), se(Ge, {
          key: 2,
          icon: r(om),
          name: r(d)("Inhoud selecteren"),
          caption: "",
          class: "od-alt",
          disabled: !r(z1)(r(n).page, o.value).length,
          onClick: y[3] || (y[3] = (w) => r(n).select(r(z1)(r(n).page, o.value)))
        }, null, 8, ["icon", "name", "disabled"])) : L("", !0),
        r(n).single ? (g(), $("label", Ob, [
          re(M(r(d)("Label")) + " ", 1),
          b("textarea", {
            maxlength: "1024",
            rows: "2",
            value: o.value.label,
            readonly: !r(n).editable,
            onInput: y[4] || (y[4] = (w) => r(n).label(o.value, w.target.value))
          }, null, 40, jb)
        ])) : L("", !0),
        r(n).single && r(us)(o.value.type) ? (g(), $("label", Lb, [
          re(M(r(d)("Ondertitel")) + " ", 1),
          b("input", {
            type: "text",
            maxlength: "120",
            value: o.value.detail,
            readonly: !r(n).editable,
            onInput: f
          }, null, 40, Ab)
        ])) : L("", !0),
        r(n).single && r(ro)(o.value.type) ? (g(), $("label", Tb, [
          re(M(r(d)("Icoon")) + " ", 1),
          b("span", Pb, [
            o.value.icon ? (g(), se(Va, {
              key: 0,
              name: o.value.icon,
              size: 34
            }, null, 8, ["name"])) : L("", !0),
            b("select", {
              value: o.value.icon,
              disabled: !r(n).editable,
              onChange: h
            }, [
              b("option", {
                value: "",
                disabled: o.value.type === "symbol"
              }, M(r(d)("Geen")), 9, Db),
              (g(!0), $(Z, null, ye(r(sa), (w) => (g(), $("optgroup", {
                key: w.name,
                label: w.name
              }, [
                (g(!0), $(Z, null, ye(w.items, (k) => (g(), $("option", {
                  key: k.id,
                  value: k.id
                }, M(k.name), 9, Nb))), 128))
              ], 8, Rb))), 128))
            ], 40, Ib)
          ])
        ])) : L("", !0),
        r(n).single && !o.value.type ? (g(), $(Z, { key: 6 }, [
          (g(), $(Z, null, ye(l, ([w, k, x]) => b("label", { key: w }, [
            re(M(k) + " ", 1),
            b("select", {
              value: o.value[w],
              disabled: !r(n).editable,
              onChange: (_) => r(n).update({ [w]: _.target.value })
            }, [
              (g(!0), $(Z, null, ye(r(n).page.shapes, (_) => (g(), $("option", {
                key: _.id,
                value: _.id,
                disabled: _.id === o.value[x]
              }, M(_.label || r(Kt).get(_.type).name) + " · " + M(_.id), 9, Vb))), 128))
            ], 40, Bb)
          ])), 64)),
          b("div", Fb, [
            b("label", null, [
              re(M(r(d)("Route")) + " ", 1),
              b("select", {
                value: o.value.route,
                disabled: !r(n).editable,
                onChange: y[5] || (y[5] = (w) => r(n).update({ route: w.target.value }))
              }, [
                b("option", Hb, M(r(d)("Haaks")), 1),
                b("option", Ub, M(r(d)("Recht")), 1)
              ], 40, qb)
            ]),
            b("label", null, [
              re(M(r(d)("Pijlen")) + " ", 1),
              b("select", {
                value: o.value.arrows,
                disabled: !r(n).editable,
                onChange: y[6] || (y[6] = (w) => r(n).update({ arrows: w.target.value }))
              }, [
                b("option", Wb, M(r(d)("Einde")), 1),
                b("option", Gb, M(r(d)("Beide")), 1),
                b("option", Xb, M(r(d)("Geen")), 1)
              ], 40, Kb)
            ])
          ]),
          r(n).editable ? (g(), se(Mb, {
            key: 0,
            editor: r(n)
          }, null, 8, ["editor"])) : L("", !0)
        ], 64)) : L("", !0),
        r(n).single && o.value.type ? (g(), $("label", Zb, [
          re(M(r(d)("Vorm")) + " ", 1),
          b("select", {
            value: o.value.type,
            disabled: !r(n).editable,
            onChange: u
          }, [
            (g(!0), $(Z, null, ye(r(T2), (w) => (g(), $("option", {
              key: w.type,
              value: w.type
            }, M(w.name), 9, Jb))), 128))
          ], 40, Yb)
        ])) : L("", !0)
      ]),
      r(n).editable ? (g(), $("section", Qb, [
        b("h4", null, M(r(d)("Opmaak")), 1),
        i.value ? (g(), $(Z, { key: 0 }, [
          b("div", ew, [
            (g(!0), $(Z, null, ye(r(P2), ([w, k], x) => (g(), $("button", {
              key: w,
              "aria-label": r(d)("Kleurenschema {number}", { number: x + 1 }),
              "aria-pressed": o.value.fill === w && o.value.stroke === k,
              onClick: (_) => r(n).update(r(Ro)(x))
            }, [
              b("span", {
                style: Ie({ background: w, borderColor: k })
              }, null, 4)
            ], 8, tw))), 128))
          ]),
          b("div", nw, [
            b("label", null, [
              re(M(r(d)("Tekstgrootte")), 1),
              b("input", {
                type: "number",
                min: "8",
                max: "48",
                value: o.value.fontSize,
                onChange: y[7] || (y[7] = (w) => p(w, "fontSize", 8, 48))
              }, null, 40, ow)
            ]),
            P(Ge, {
              icon: r(md),
              name: r(d)("Vet"),
              "aria-pressed": o.value.bold,
              onClick: y[8] || (y[8] = (w) => r(n).update({ bold: !o.value.bold }))
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 64)) : L("", !0),
        b("div", sw, [
          (g(!0), $(Z, null, ye(i.value ? c : [c[1]], ([w, k]) => (g(), $("label", { key: w }, [
            b("input", {
              type: "color",
              value: o.value[w] === "none" ? "#ffffff" : o.value[w],
              onInput: (x) => v(x, w)
            }, null, 40, iw),
            re(" " + M(k), 1)
          ]))), 128))
        ]),
        b("div", aw, [
          b("label", null, [
            re(M(r(d)("Lijndikte")), 1),
            b("input", {
              type: "number",
              min: "1",
              max: "8",
              value: o.value.strokeWidth,
              onChange: y[9] || (y[9] = (w) => p(w, "strokeWidth", 1, 8))
            }, null, 40, rw)
          ]),
          b("button", {
            class: "od-alt",
            "aria-pressed": o.value.dashed,
            onClick: y[10] || (y[10] = (w) => r(n).update({ dashed: !o.value.dashed }))
          }, M(r(d)("Gestreept")), 9, lw)
        ])
      ])) : L("", !0),
      r(n).single && o.value.type ? (g(), $("section", cw, [
        b("h4", null, M(r(d)("Positie en grootte")), 1),
        b("div", uw, [
          (g(), $(Z, null, ye(a, ([w, k]) => b("label", { key: w }, [
            re(M(k) + " ", 1),
            b("input", {
              type: "number",
              value: o.value[w],
              min: ["x", "y"].includes(w) ? 0 : r(Dn),
              readonly: !r(n).editable,
              onChange: (x) => p(x, w, 0, 12e3)
            }, null, 40, dw)
          ])), 64))
        ])
      ])) : L("", !0),
      s.value.length && r(n).editable ? (g(), se(Cb, {
        key: 2,
        total: s.value.length,
        onArrange: r(n).arrange
      }, null, 8, ["total", "onArrange"])) : L("", !0)
    ], 64));
  }
}, hw = ["aria-label"], pw = { class: "od-pane-head" }, vw = ["aria-label"], mw = { class: "od-settings" }, gw = {
  key: 0,
  class: "od-hint"
}, yw = {
  key: 0,
  class: "od-search"
}, bw = ["placeholder", "aria-label"], ww = { class: "od-objects" }, kw = ["title", "aria-pressed", "onClick"], xw = { key: 2 }, $w = {
  __name: "InspectorPanel",
  props: { editor: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ F(""), s = U(() => o.value.trim().toLocaleLowerCase()), i = U(() => n.single ? n.single.type ? Kt.get(n.single.type).name : d("Verbinding") : n.selection.length ? d("{number} geselecteerd", { number: n.selection.length }) : d("Pagina")), a = (f) => f.label || Kt.get(f.type).name, l = U(() => {
      const { shapes: f, connectors: u } = n.page, h = new Map(f.map((k) => [k.id, k])), { roots: p, children: v } = G2(f), m = [];
      function y(k, x, _ = a(k), C = 0) {
        const O = [_, k.id, k.detail, k.icon, vt.get(k.icon)?.name].join(" ").toLocaleLowerCase();
        (!s.value || O.includes(s.value)) && m.push({ item: k, display: _, kind: x, depth: C });
      }
      function w(k, x = 0) {
        const _ = k.type === "heading" ? "heading" : ln(k) ? "container" : "node";
        y(k, _, a(k), x);
        for (const C of v.get(k.id) || []) w(C, x + 1);
      }
      for (const k of p) w(k);
      for (const k of u) {
        const x = a(h.get(k.from)) + " → " + a(h.get(k.to));
        y(k, "connector", k.label ? k.label + " · " + x : x);
      }
      return m;
    });
    function c(f, u) {
      ul(n, f.id, u.shiftKey || u.ctrlKey || u.metaKey), u.currentTarget.closest(".od-inspector")?.scrollTo({ top: 0 });
    }
    return (f, u) => (g(), $("aside", {
      class: "od-inspector od-pane",
      "aria-label": r(d)("Eigenschappen")
    }, [
      b("div", pw, [
        b("h3", null, M(i.value), 1),
        b("button", {
          "aria-label": r(d)("Eigenschappen sluiten"),
          onClick: u[0] || (u[0] = (h) => f.$emit("close"))
        }, [
          P(r(wd))
        ], 8, vw)
      ]),
      r(n).selection.length ? (g(), se(fw, {
        key: 1,
        editor: r(n)
      }, null, 8, ["editor"])) : (g(), se(wb, {
        key: 0,
        editor: r(n)
      }, null, 8, ["editor"])),
      b("section", mw, [
        b("h4", null, M(r(d)("Objecten")), 1),
        r(n).page.shapes.length ? (g(), $(Z, { key: 1 }, [
          r(n).page.shapes.length > 5 || o.value ? (g(), $("div", yw, [
            P(r(To), {
              size: 15,
              "aria-hidden": "true"
            }),
            Tt(b("input", {
              "onUpdate:modelValue": u[1] || (u[1] = (h) => o.value = h),
              type: "search",
              placeholder: r(d)("Object zoeken"),
              "aria-label": r(d)("Object zoeken")
            }, null, 8, bw), [
              [xn, o.value]
            ])
          ])) : L("", !0),
          b("div", ww, [
            (g(!0), $(Z, null, ye(l.value, ({ item: h, display: p, kind: v, depth: m }) => (g(), $("button", {
              key: h.id,
              class: Qe("od-" + v),
              style: Ie({ paddingInlineStart: 4 + Math.min(3, m) * 14 + "px" }),
              title: p + " · " + h.id,
              "aria-pressed": r(n).selection.includes(h.id),
              onClick: (y) => c(h, y)
            }, [
              h.icon ? (g(), se(Va, {
                key: 0,
                size: 20,
                name: h.icon
              }, null, 8, ["name"])) : (g(), se(Gt(v === "heading" ? r(K6) : h.type ? r(bi) : r(il)), {
                key: 1,
                size: 16,
                color: h.stroke === "none" ? "currentColor" : h.stroke
              }, null, 8, ["color"])),
              b("span", null, M(p), 1),
              h.detail ? (g(), $("small", xw, M(h.detail), 1)) : L("", !0)
            ], 14, kw))), 128))
          ])
        ], 64)) : (g(), $("p", gw, M(r(d)("Kies een vorm of sleep deze naar het canvas.")), 1))
      ])
    ], 8, hw));
  }
};
function Mw(e) {
  const [t, n] = e;
  return {
    clientX: (t.clientX + n.clientX) / 2,
    clientY: (t.clientY + n.clientY) / 2,
    distance: Math.max(1, Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY))
  };
}
function _w(e, t, n) {
  const o = /* @__PURE__ */ F(0), s = /* @__PURE__ */ F(0), i = /* @__PURE__ */ F(null), a = U(
    () => Math.min((o.value - 48) / e.page.width, (s.value - 48) / e.page.height)
  ), l = U(() => i.value || Ue(a.value, 0.02, 1.3)), c = U(() => i.value == null), f = () => i.value = null;
  function u() {
    const { left: x, top: _, width: C, height: O } = n.value.getBoundingClientRect();
    return Ns(t.value, x + C / 2, _ + O / 2);
  }
  async function h(x, _) {
    if (await yt(), !t.value) return;
    const C = _ ? Ns(t.value, _.clientX, _.clientY) : u();
    n.value.scrollBy((x.x - C.x) * l.value, (x.y - C.y) * l.value);
  }
  function p(x, _, C = _) {
    const O = _ ? Ns(t.value, _.clientX, _.clientY) : u();
    return i.value = Ue(l.value * x, 0.02, 4), h(O, C);
  }
  function v() {
    const x = Ao(e.selected.filter((C) => C.type));
    if (!x) return;
    const _ = Math.min(96, o.value * 0.2, s.value * 0.2);
    return i.value = Ue(Math.min((o.value - _) / x.w, (s.value - _) / x.h), 0.02, 2), h(ft(x));
  }
  function m(x) {
    !x.ctrlKey && !x.metaKey || (x.preventDefault(), p(x.deltaY > 0 ? 0.9 : 1 / 0.9, x));
  }
  let y;
  function w(x, _) {
    if (x.touches.length !== 2) {
      y = null;
      return;
    }
    x.cancelable && x.preventDefault(), y || _();
    const C = Mw(x.touches);
    y && p(C.distance / y.distance, y, C), y = C;
  }
  let k;
  return ct(() => {
    k = new ResizeObserver(([x]) => {
      o.value = x.contentRect.width, s.value = x.contentRect.height;
    }), k.observe(n.value);
  }), st(() => k?.disconnect()), _e(() => e.page.id, f), { zoom: l, fitted: c, fit: f, zoomBy: p, zoomSelection: v, center: u, wheel: m, pinch: w };
}
const zw = { class: "od-desk" }, Cw = { class: "od-paper" }, Sw = ["width", "height", "viewBox", "aria-label", "aria-describedby"], Ew = ["id"], Ow = ["fill"], jw = ["x", "y", "width", "height", "stroke-width"], Lw = { key: 1 }, Aw = ["data-handle", "x", "y", "width", "height", "rx", "stroke-width"], Tw = ["transform", "data-origin"], Pw = ["transform", "data-bend", "data-x", "data-y"], Iw = ["d"], Dw = ["transform"], Rw = ["stroke-width"], Nw = ["x", "y", "width", "height"], Bw = ["x1", "x2", "y1", "y2"], Vw = ["d"], Fw = ["d"], qw = ["aria-label", "value"], Hw = ["id"], Uw = {
  __name: "DiagramCanvas",
  props: { editor: { type: Object, required: !0 } },
  setup(e, { expose: t }) {
    const o = e.editor, s = Z0(), i = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(null), {
      zoom: f,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: v,
      pinch: m,
      center: y,
      wheel: w
    } = _w(o, i, a), { scene: k, area: x, guides: _, line: C, panning: O, start: S, progress: j, end: B, cancel: A, pending: N } = H9(o, i, a), q = U(() => !!(c.value || N.value)), I = U(() => {
      const be = new Set(o.selection);
      return k.value.shapes.filter((ce) => be.has(ce.id));
    }), H = U(() => o.editable && o.single?.type && I.value[0]), R = U(() => Math.min(3, 1 / f.value)), T = U(() => {
      if (!o.editable || o.tool !== "select" || !o.single || o.single.type) return null;
      const be = k.value.connectors.find((he) => he.id === o.single.id);
      if (!be) return null;
      const ce = Gs(k.value).get(be.id).bend, fe = be.label ? Math.min(22, ce.y / R.value - 8) : 0;
      return { ...ce, offset: fe };
    }), D = U(() => {
      const be = o.single, ce = be.type ? ft(be) : Gs(k.value).get(be.id).label;
      return {
        left: ce.x * f.value + "px",
        top: ce.y * f.value + "px",
        width: Math.max(172, Math.min(320, (be.w || 180) * f.value)) + "px"
      };
    });
    function G() {
      i.value?.focus({ preventScroll: !0 });
    }
    async function ne() {
      !o.editable || !o.single || (c.value = { id: o.single.id, value: o.single.label }, await yt(), l.value?.select());
    }
    function ae(be = !1) {
      c.value && (be && o.single?.id === c.value.id && o.label(o.single, c.value.value), c.value = null, G());
    }
    function te(be) {
      be.shiftKey || be.isComposing || (be.preventDefault(), ae());
    }
    function W(be) {
      const ce = document.elementFromPoint(be.clientX, be.clientY)?.closest("[data-item],[data-bend]");
      !ce || !i.value.contains(ce) || !o.editable || (o.select([ce.dataset.item || ce.dataset.bend]), ne());
    }
    function le(be) {
      const [ce, fe] = be.dataTransfer.getData(Wd).split(":");
      if (fe && (!ro(ce) || !vt.has(fe))) return;
      const he = fe ? { icon: fe, label: vt.get(fe).name } : {};
      U9(o, i.value, be, Kt.get(ce), he);
    }
    return _e(
      () => [o.single?.id, o.editable],
      () => {
        (!o.editable || c.value?.id !== o.single?.id) && (c.value = null);
      }
    ), t({ busy: q, center: y, zoom: f, fitted: u, fit: h, zoomBy: p, zoomSelection: v, focus: G, edit: ne, cancel: A }), (be, ce) => (g(), $("div", {
      ref_key: "viewport",
      ref: a,
      class: "od-viewport",
      onWheel: ce[9] || (ce[9] = (...fe) => r(w) && r(w)(...fe)),
      onTouchstart: ce[10] || (ce[10] = (fe) => r(m)(fe, r(A))),
      onTouchmove: ce[11] || (ce[11] = (fe) => r(m)(fe, r(A))),
      onTouchend: ce[12] || (ce[12] = (fe) => r(m)(fe, r(A))),
      onTouchcancel: ce[13] || (ce[13] = (fe) => r(m)(fe, r(A)))
    }, [
      b("div", zw, [
        b("div", Cw, [
          (g(), $("svg", {
            ref_key: "svg",
            ref: i,
            class: Qe(["od-sheet", ["od-tool-" + r(o).tool, { "od-panning": r(O) }]]),
            width: r(k).width * r(f),
            height: r(k).height * r(f),
            viewBox: "0 0 " + r(k).width + " " + r(k).height,
            tabindex: "0",
            role: "application",
            "aria-label": r(d)("Diagramcanvas"),
            "aria-describedby": r(s) + "-hint",
            onPointerdown: ce[0] || (ce[0] = (...fe) => r(S) && r(S)(...fe)),
            onPointermove: ce[1] || (ce[1] = (...fe) => r(j) && r(j)(...fe)),
            onPointerup: ce[2] || (ce[2] = (...fe) => r(B) && r(B)(...fe)),
            onPointercancel: ce[3] || (ce[3] = (...fe) => r(A) && r(A)(...fe)),
            onLostpointercapture: ce[4] || (ce[4] = (...fe) => r(A) && r(A)(...fe)),
            onDblclick: W,
            onDragover: ce[5] || (ce[5] = Be(() => {
            }, ["prevent"])),
            onDrop: Be(le, ["prevent"])
          }, [
            b("defs", null, [
              b("pattern", {
                id: r(s) + "-dots",
                width: "20",
                height: "20",
                patternUnits: "userSpaceOnUse"
              }, [...ce[14] || (ce[14] = [
                b("circle", {
                  cx: "1",
                  cy: "1",
                  r: "1",
                  fill: "#c5d0df"
                }, null, -1)
              ])], 8, Ew)
            ]),
            r(o).grid && r(f) > 0.28 ? (g(), $("rect", {
              key: 0,
              width: "100%",
              height: "100%",
              fill: "url(#" + r(s) + "-dots)"
            }, null, 8, Ow)) : L("", !0),
            P(Fa, {
              page: r(k),
              selection: r(o).selection,
              interactive: ""
            }, null, 8, ["page", "selection"]),
            (g(!0), $(Z, null, ye(I.value, (fe) => (g(), $("g", {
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
                "stroke-width": 1.7 * R.value
              }, null, 8, jw)
            ]))), 128)),
            H.value && r(o).tool === "select" ? (g(), $("g", Lw, [
              (g(!0), $(Z, null, ye(r(V3), (fe) => (g(), $("rect", {
                key: fe,
                "data-handle": fe,
                style: Ie({ cursor: fe + "-resize" }),
                x: r($1)(H.value, fe).x - 5 * R.value,
                y: r($1)(H.value, fe).y - 5 * R.value,
                width: 10 * R.value,
                height: 10 * R.value,
                rx: 2 * R.value,
                fill: "#fff",
                stroke: "#1468d7",
                "stroke-width": 1.5 * R.value
              }, null, 12, Aw))), 128)),
              b("g", {
                transform: "translate(" + (H.value.x + H.value.w + 23 * R.value) + " " + r(ft)(H.value).y + ") scale(" + R.value + ")",
                "data-origin": H.value.id,
                style: { cursor: "crosshair" }
              }, [
                b("title", null, M(r(d)("Sleep naar een andere vorm om te verbinden")), 1),
                ce[15] || (ce[15] = b("circle", {
                  r: "10",
                  fill: "#145fc3"
                }, null, -1)),
                ce[16] || (ce[16] = b("path", {
                  d: "M-5 0H5 M1 -4L5 0L1 4",
                  stroke: "#fff",
                  "stroke-width": "1.8",
                  fill: "none",
                  "stroke-linecap": "round"
                }, null, -1))
              ], 8, Tw)
            ])) : L("", !0),
            T.value ? (g(), $("g", {
              key: 2,
              transform: "translate(" + T.value.x + " " + T.value.y + ") scale(" + R.value + ")",
              "data-bend": r(o).single.id,
              "data-x": T.value.x,
              "data-y": T.value.y,
              style: { cursor: "move" }
            }, [
              b("title", null, M(r(d)("Sleep om de route aan te passen")), 1),
              T.value.offset ? (g(), $("path", {
                key: 0,
                d: "M0 -7V" + -T.value.offset,
                stroke: "#1468d7",
                "stroke-width": "1.5"
              }, null, 8, Iw)) : L("", !0),
              b("g", {
                transform: "translate(0 " + -T.value.offset + ")"
              }, [...ce[17] || (ce[17] = [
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
              ])], 8, Dw)
            ], 8, Pw)) : L("", !0),
            b("g", {
              fill: "none",
              stroke: "#1164c6",
              "stroke-width": 1.5 * R.value,
              "pointer-events": "none"
            }, [
              r(x) ? (g(), $("rect", {
                key: 0,
                x: r(x).x,
                y: r(x).y,
                width: r(x).w,
                height: r(x).h,
                fill: "#176ad622",
                "stroke-dasharray": "5 3"
              }, null, 8, Nw)) : L("", !0),
              r(C) ? (g(), $("line", {
                key: 1,
                x1: r(C).start.x,
                x2: r(C).end.x,
                y1: r(C).start.y,
                y2: r(C).end.y,
                "stroke-dasharray": "5 3"
              }, null, 8, Bw)) : L("", !0),
              r(_).x != null ? (g(), $("path", {
                key: 2,
                d: "M" + r(_).x + " 0V" + r(k).height,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Vw)) : L("", !0),
              r(_).y != null ? (g(), $("path", {
                key: 3,
                d: "M0 " + r(_).y + "H" + r(k).width,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Fw)) : L("", !0)
            ], 8, Rw)
          ], 42, Sw)),
          c.value && r(o).single ? (g(), $("textarea", {
            key: 0,
            ref_key: "input",
            ref: l,
            class: "od-edit-label",
            style: Ie(D.value),
            "aria-label": r(d)("Tekst bewerken"),
            maxlength: "1024",
            rows: "3",
            value: r(o).single.label,
            onInput: ce[6] || (ce[6] = (fe) => r(o).label(r(o).single, fe.target.value)),
            onBlur: ce[7] || (ce[7] = (fe) => ae()),
            onKeydown: [
              Pt(te, ["enter"]),
              ce[8] || (ce[8] = Pt(Be((fe) => ae(!0), ["stop", "prevent"]), ["esc"]))
            ]
          }, null, 44, qw)) : L("", !0),
          b("span", {
            id: r(s) + "-hint",
            class: "od-sr"
          }, M(r(d)("Gebruik [ en ] om objecten te kiezen, Enter om tekst te bewerken en de pijltjestoetsen om te verplaatsen.")), 9, Hw)
        ])
      ])
    ], 544));
  }
}, Kw = { class: "od-picker-wrap" }, Ww = ["aria-label"], Gw = { class: "od-row" }, Xw = { class: "od-template-grid" }, Zw = ["onClick"], Yw = {
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Jw = {
  __name: "TemplatePicker",
  emits: ["choose", "dismiss"],
  setup(e) {
    const t = I2.map((n) => ({ ...n, page: Kl(qn(), n.id) }));
    return (n, o) => (g(), $("div", Kw, [
      b("section", {
        class: "od-picker",
        "aria-label": r(d)("Sjablonen")
      }, [
        b("div", Gw, [
          b("h3", null, M(r(d)("Begin met een sjabloon")), 1),
          b("button", {
            class: "od-alt",
            onClick: o[0] || (o[0] = (s) => n.$emit("dismiss"))
          }, [
            P(r(uo), { size: 16 }),
            re(M(r(d)("Leeg canvas")), 1)
          ])
        ]),
        b("div", Xw, [
          (g(!0), $(Z, null, ye(r(t), (s) => (g(), $("button", {
            key: s.id,
            onClick: (i) => n.$emit("choose", s.id)
          }, [
            (g(), $("svg", Yw, [
              P(Fa, {
                page: s.page
              }, null, 8, ["page"])
            ])),
            b("span", null, M(s.name), 1)
          ], 8, Zw))), 128))
        ])
      ], 8, Ww)
    ]));
  }
};
var He = Uint8Array, qt = Uint16Array, bc = Int32Array, nr = new He([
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
]), or = new He([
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
]), dl = new He([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Gd = function(e, t) {
  for (var n = new qt(31), o = 0; o < 31; ++o)
    n[o] = t += 1 << e[o - 1];
  for (var s = new bc(n[30]), o = 1; o < 30; ++o)
    for (var i = n[o]; i < n[o + 1]; ++i)
      s[i] = i - n[o] << 5 | o;
  return { b: n, r: s };
}, Xd = Gd(nr, 2), Zd = Xd.b, fl = Xd.r;
Zd[28] = 258, fl[258] = 28;
var Yd = Gd(or, 0), Qw = Yd.b, Z1 = Yd.r, hl = new qt(32768);
for (var Ye = 0; Ye < 32768; ++Ye) {
  var Xn = (Ye & 43690) >> 1 | (Ye & 21845) << 1;
  Xn = (Xn & 52428) >> 2 | (Xn & 13107) << 2, Xn = (Xn & 61680) >> 4 | (Xn & 3855) << 4, hl[Ye] = ((Xn & 65280) >> 8 | (Xn & 255) << 8) >> 1;
}
var bn = (function(e, t, n) {
  for (var o = e.length, s = 0, i = new qt(t); s < o; ++s)
    e[s] && ++i[e[s] - 1];
  var a = new qt(t);
  for (s = 1; s < t; ++s)
    a[s] = a[s - 1] + i[s - 1] << 1;
  var l;
  if (n) {
    l = new qt(1 << t);
    var c = 15 - t;
    for (s = 0; s < o; ++s)
      if (e[s])
        for (var f = s << 4 | e[s], u = t - e[s], h = a[e[s] - 1]++ << u, p = h | (1 << u) - 1; h <= p; ++h)
          l[hl[h] >> c] = f;
  } else
    for (l = new qt(o), s = 0; s < o; ++s)
      e[s] && (l[s] = hl[a[e[s] - 1]++] >> 15 - e[s]);
  return l;
}), fo = new He(288);
for (var Ye = 0; Ye < 144; ++Ye)
  fo[Ye] = 8;
for (var Ye = 144; Ye < 256; ++Ye)
  fo[Ye] = 9;
for (var Ye = 256; Ye < 280; ++Ye)
  fo[Ye] = 7;
for (var Ye = 280; Ye < 288; ++Ye)
  fo[Ye] = 8;
var ei = new He(32);
for (var Ye = 0; Ye < 32; ++Ye)
  ei[Ye] = 5;
var ek = /* @__PURE__ */ bn(fo, 9, 0), tk = /* @__PURE__ */ bn(fo, 9, 1), nk = /* @__PURE__ */ bn(ei, 5, 0), ok = /* @__PURE__ */ bn(ei, 5, 1), jr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Jt = function(e, t, n) {
  var o = t / 8 | 0;
  return (e[o] | e[o + 1] << 8) >> (t & 7) & n;
}, Lr = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, wc = function(e) {
  return (e + 7) / 8 | 0;
}, jo = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new He(e.subarray(t, n));
}, sk = [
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
], Ze = function(e, t, n) {
  var o = new Error(t || sk[e]);
  if (o.code = e, Error.captureStackTrace && Error.captureStackTrace(o, Ze), !n)
    throw o;
  return o;
}, Jd = function(e, t, n, o) {
  var s = e.length, i = o ? o.length : 0, a = s * 8, l = !n, c = t.i, f = l || c != 2, u = t.f || 0, h = t.p || 0, p = t.b || 0, v = t.l, m = t.d, y = t.m, w = t.n;
  if (!s || u && !v)
    return l ? new He(0) : n.subarray(0, t.b || 0);
  l && (n = new He(s * 3));
  var k = function(z) {
    var E = n.length;
    if (z > E) {
      var K = new He(Math.max(E * 2, z));
      K.set(n), n = K;
    }
  };
  do {
    if (!v) {
      u = Jt(e, h, 1);
      var x = Jt(e, h + 1, 3);
      if (h += 3, x)
        if (x == 1)
          v = tk, m = ok, y = 9, w = 5;
        else if (x == 2) {
          var S = Jt(e, h, 31) + 257, j = Jt(e, h + 10, 15) + 4, B = S + Jt(e, h + 5, 31) + 1;
          h += 14;
          for (var A = new He(B), N = new He(19), q = 0; q < j; ++q)
            N[dl[q]] = Jt(e, h + q * 3, 7);
          h += j * 3;
          for (var I = jr(N), H = (1 << I) - 1, R = bn(N, I, 1), q = 0; q < B; ) {
            var T = R[Jt(e, h, H)];
            h += T & 15;
            var _ = T >> 4;
            if (_ < 16)
              A[q++] = _;
            else {
              var D = 0, G = 0;
              for (_ == 16 ? (G = 3 + Jt(e, h, 3), h += 2, D = A[q - 1]) : _ == 17 ? (G = 3 + Jt(e, h, 7), h += 3) : _ == 18 && (G = 11 + Jt(e, h, 127), h += 7); G--; )
                A[q++] = D;
            }
          }
          var ne = A.subarray(0, S), ae = A.subarray(S);
          y = jr(ne), w = jr(ae), v = bn(ne, y, 1), m = bn(ae, w, 1);
        } else
          Ze(1);
      else {
        var _ = wc(h) + 4, C = e[_ - 4] | e[_ - 3] << 8, O = _ + C;
        if (O > s) {
          c && Ze(0);
          break;
        }
        f && k(p + C), n.set(e.subarray(_, Math.min(O, _ + n.length - p)), p), t.b = p += C, t.p = h = O * 8, t.f = u;
        continue;
      }
      if (h > a) {
        c && Ze(0);
        break;
      }
    }
    f && k(p + 131072);
    for (var te = (1 << y) - 1, W = (1 << w) - 1, le = h; ; le = h) {
      var D = v[Lr(e, h) & te], be = D >> 4;
      if (h += D & 15, h > a) {
        c && Ze(0);
        break;
      }
      if (D || Ze(2), be < 256)
        n[p++] = be;
      else if (be == 256) {
        le = h, v = null;
        break;
      } else {
        var ce = be - 254;
        if (be > 264) {
          var q = be - 257, fe = nr[q];
          ce = Jt(e, h, (1 << fe) - 1) + Zd[q], h += fe;
        }
        var he = m[Lr(e, h) & W], xe = he >> 4;
        he || Ze(3), h += he & 15;
        var ae = Qw[xe];
        if (xe > 3) {
          var fe = or[xe];
          ae += Lr(e, h) & (1 << fe) - 1, h += fe;
        }
        if (h > a) {
          c && Ze(0);
          break;
        }
        f && k(p + 131072);
        var X = p + ce;
        if (p < ae) {
          var ue = i - ae, ve = Math.min(ae, X);
          for (ue + p < 0 && Ze(3); p < ve; ++p)
            n[p] = o[ue + p];
        }
        for (; p < X; ++p)
          n[p] = n[p - ae];
      }
    }
    t.l = v, t.p = le, t.b = p, t.f = u, v && (u = 1, t.m = y, t.d = m, t.n = w);
  } while (!u && (f || p < n.length));
  return p != n.length && l ? jo(n, 0, p) : n.subarray(0, p);
}, jn = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8;
}, xs = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8, e[o + 2] |= n >> 16;
}, Ar = function(e, t) {
  for (var n = [], o = 0; o < e.length; ++o)
    e[o] && n.push({ s: o, f: e[o] });
  var s = n.length, i = n.slice();
  if (s <= 1) {
    var a = s && n[0].s, l = new He(a + 1);
    return l[a] = 1, { t: l, l: 1 };
  }
  n.sort(function(S, j) {
    return S.f - j.f;
  }), n.push({ s: -1, f: 25001 });
  var c = n[0], f = n[1], u = 0, h = 1, p = 2;
  for (n[0] = { s: -1, f: c.f + f.f, l: c, r: f }; h != s - 1; )
    c = n[n[u].f < n[p].f ? u++ : p++], f = n[u != h && n[u].f < n[p].f ? u++ : p++], n[h++] = { s: -1, f: c.f + f.f, l: c, r: f };
  for (var v = i[0].s, o = 1; o < s; ++o)
    i[o].s > v && (v = i[o].s);
  var m = new qt(v + 1), y = pl(n[h - 1], m, 0);
  if (y > t) {
    var o = 0, w = 0, k = y - t, x = 1 << k;
    for (i.sort(function(j, B) {
      return m[B.s] - m[j.s] || j.f - B.f;
    }); o < s; ++o) {
      var _ = i[o].s;
      if (m[_] > t)
        w += x - (1 << y - m[_]), m[_] = t;
      else
        break;
    }
    for (w >>= k; w > 0; ) {
      var C = i[o].s;
      m[C] < t ? w -= 1 << t - m[C]++ - 1 : ++o;
    }
    for (; o >= 0 && w; --o) {
      var O = i[o].s;
      m[O] == t && (--m[O], ++w);
    }
    y = t;
  }
  return { t: new He(m), l: y };
}, pl = function(e, t, n) {
  return e.s == -1 ? Math.max(pl(e.l, t, n + 1), pl(e.r, t, n + 1)) : t[e.s] = n;
}, Y1 = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new qt(++t), o = 0, s = e[0], i = 1, a = function(c) {
    n[o++] = c;
  }, l = 1; l <= t; ++l)
    if (e[l] == s && l != t)
      ++i;
    else {
      if (!s && i > 2) {
        for (; i > 138; i -= 138)
          a(32754);
        i > 2 && (a(i > 10 ? i - 11 << 5 | 28690 : i - 3 << 5 | 12305), i = 0);
      } else if (i > 3) {
        for (a(s), --i; i > 6; i -= 6)
          a(8304);
        i > 2 && (a(i - 3 << 5 | 8208), i = 0);
      }
      for (; i--; )
        a(s);
      i = 1, s = e[l];
    }
  return { c: n.subarray(0, o), n: t };
}, $s = function(e, t) {
  for (var n = 0, o = 0; o < t.length; ++o)
    n += e[o] * t[o];
  return n;
}, Qd = function(e, t, n) {
  var o = n.length, s = wc(t + 2);
  e[s] = o, e[s + 1] = o >> 8, e[s + 2] = e[s] ^ 255, e[s + 3] = e[s + 1] ^ 255;
  for (var i = 0; i < o; ++i)
    e[s + i + 4] = n[i];
  return (s + 4 + o) * 8;
}, J1 = function(e, t, n, o, s, i, a, l, c, f, u) {
  jn(t, u++, n), ++s[256];
  for (var h = Ar(s, 15), p = h.t, v = h.l, m = Ar(i, 15), y = m.t, w = m.l, k = Y1(p), x = k.c, _ = k.n, C = Y1(y), O = C.c, S = C.n, j = new qt(19), B = 0; B < x.length; ++B)
    ++j[x[B] & 31];
  for (var B = 0; B < O.length; ++B)
    ++j[O[B] & 31];
  for (var A = Ar(j, 7), N = A.t, q = A.l, I = 19; I > 4 && !N[dl[I - 1]]; --I)
    ;
  var H = f + 5 << 3, R = $s(s, fo) + $s(i, ei) + a, T = $s(s, p) + $s(i, y) + a + 14 + 3 * I + $s(j, N) + 2 * j[16] + 3 * j[17] + 7 * j[18];
  if (c >= 0 && H <= R && H <= T)
    return Qd(t, u, e.subarray(c, c + f));
  var D, G, ne, ae;
  if (jn(t, u, 1 + (T < R)), u += 2, T < R) {
    D = bn(p, v, 0), G = p, ne = bn(y, w, 0), ae = y;
    var te = bn(N, q, 0);
    jn(t, u, _ - 257), jn(t, u + 5, S - 1), jn(t, u + 10, I - 4), u += 14;
    for (var B = 0; B < I; ++B)
      jn(t, u + 3 * B, N[dl[B]]);
    u += 3 * I;
    for (var W = [x, O], le = 0; le < 2; ++le)
      for (var be = W[le], B = 0; B < be.length; ++B) {
        var ce = be[B] & 31;
        jn(t, u, te[ce]), u += N[ce], ce > 15 && (jn(t, u, be[B] >> 5 & 127), u += be[B] >> 12);
      }
  } else
    D = ek, G = fo, ne = nk, ae = ei;
  for (var B = 0; B < l; ++B) {
    var fe = o[B];
    if (fe > 255) {
      var ce = fe >> 18 & 31;
      xs(t, u, D[ce + 257]), u += G[ce + 257], ce > 7 && (jn(t, u, fe >> 23 & 31), u += nr[ce]);
      var he = fe & 31;
      xs(t, u, ne[he]), u += ae[he], he > 3 && (xs(t, u, fe >> 5 & 8191), u += or[he]);
    } else
      xs(t, u, D[fe]), u += G[fe];
  }
  return xs(t, u, D[256]), u + G[256];
}, ik = /* @__PURE__ */ new bc([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Es = /* @__PURE__ */ new He(0), ak = function(e, t, n, o, s, i) {
  var a = i.z == null ? e.length : i.z, l = new He(o + a + 5 * (1 + Math.ceil(a / 7e3)) + s), c = l.subarray(o, l.length - s), f = i.l, u = (i.r || 0) & 7, h = i.w || 0;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var p = ik[t - 1], v = p >> 13, m = p & 8191, y = (1 << n) - 1, w = i.p || new qt(32768), k = i.h || new qt(y + 1), x = Math.ceil(n / 3), _ = 2 * x, C = function(V) {
      return (e[V] ^ e[V + 1] << x ^ e[V + 2] << _) & y;
    }, O = new bc(25e3), S = new qt(288), j = new qt(32), B = 0, A = 0, N = i.i || 0, q = 0, I = h; N + 2 < a; ++N) {
      var H = C(N), R = N & 32767, T = k[H];
      if (w[R] = T, k[H] = R, h <= N) {
        var D = a - N;
        if ((B > 7e3 || q > 24576) && (D > 423 || !f)) {
          u = J1(e, c, 0, O, S, j, A, q, I, N - I, u), q = B = A = 0, I = N;
          for (var G = 0; G < 286; ++G)
            S[G] = 0;
          for (var G = 0; G < 30; ++G)
            j[G] = 0;
        }
        var ne = 2, ae = 0, te = m, W = R - T & 32767;
        if (D > 2 && H == C(N - W))
          for (var le = Math.min(v, D) - 1, be = Math.min(32767, N), ce = Math.min(258, D); W <= be && --te && R != T; ) {
            if (e[N + ne] == e[N + ne - W]) {
              for (var fe = 0; fe < ce && e[N + fe] == e[N + fe - W]; ++fe)
                ;
              if (fe > ne) {
                if (ne = fe, ae = W, fe > le)
                  break;
                for (var he = Math.min(W, fe - 2), xe = 0, G = 0; G < he; ++G) {
                  var X = N - W + G & 32767, ue = w[X], ve = X - ue & 32767;
                  ve > xe && (xe = ve, T = X);
                }
              }
            }
            R = T, T = w[R], W += R - T & 32767;
          }
        if (ae) {
          O[q++] = 268435456 | fl[ne] << 18 | Z1[ae];
          var z = fl[ne] & 31, E = Z1[ae] & 31;
          A += nr[z] + or[E], ++S[257 + z], ++j[E], h = N + ne, ++B;
        } else
          O[q++] = e[N], ++S[e[N]];
      }
    }
    for (N = Math.max(N, h); N < a; ++N)
      O[q++] = e[N], ++S[e[N]];
    u = J1(e, c, f, O, S, j, A, q, I, N - I, u), f || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = w, i.i = N);
  } else {
    for (var K = Math.max(a, h + f), N = h; N < K; N += 65535) {
      var Q = N + 65535;
      Q >= a && (c[u / 8 | 0] = f, Q = a), u = Qd(c, u + 1, e.subarray(N, Q));
    }
    i.i = a;
  }
  return jo(l, 0, o + wc(u) + s);
}, rk = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, o = 9; --o; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), lk = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, o = 0; o < t.length; ++o)
        n = rk[n & 255 ^ t[o]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, ck = function(e, t, n, o, s) {
  if (!s && (s = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), a = new He(i.length + e.length);
    a.set(i), a.set(e, i.length), e = a, s.w = i.length;
  }
  return ak(e, t.level == null ? 6 : t.level, t.mem == null ? s.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, o, s);
}, kc = function(e, t) {
  var n = {};
  for (var o in e)
    n[o] = e[o];
  for (var o in t)
    n[o] = t[o];
  return n;
}, Dt = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, $t = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, Bs = function(e, t) {
  return $t(e, t) + $t(e, t + 4) * 4294967296;
}, ut = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Yn = function(e, t, n) {
  for (; n; ++t)
    n -= e[t] = n % 256, n /= 256;
};
function uk(e, t) {
  return ck(e, t || {}, 0, 0);
}
var ef = /* @__PURE__ */ (function() {
  function e(t, n) {
    typeof t == "function" && (n = t, t = {}), this.ondata = n;
    var o = t && t.dictionary && t.dictionary.subarray(-32768);
    this.s = { i: 0, b: o ? o.length : 0 }, this.o = new He(32768), this.p = new He(0), o && this.o.set(o);
  }
  return e.prototype.e = function(t) {
    if (this.ondata || Ze(5), this.d && Ze(4), !this.p.length)
      this.p = t;
    else if (t.length) {
      var n = new He(this.p.length + t.length);
      n.set(this.p), n.set(t, this.p.length), this.p = n;
    }
  }, e.prototype.c = function(t) {
    this.s.i = +(this.d = t || !1);
    var n = this.s.b, o = Jd(this.p, this.s, this.o);
    if (this.ondata(jo(o, n, this.s.b), this.d), this.o = new He(o.buffer, o.byteOffset), this.s.b > 262144) {
      var s = this.o.subarray(this.s.b - 32768, this.s.b);
      this.o.length > 1048575 && (this.o = new He(524288)), this.o.set(s), this.s.b = 32768;
    }
    this.p = jo(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  }, e.prototype.push = function(t, n) {
    this.e(t), this.c(n);
  }, e;
})();
function dk(e, t) {
  return Jd(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var tf = function(e, t, n, o) {
  for (var s in e) {
    var i = e[s], a = t + s, l = o;
    Array.isArray(i) && (l = kc(o, i[1]), i = i[0]), ArrayBuffer.isView(i) ? n[a] = [i, l] : (n[a += "/"] = [new He(0), l], tf(i, a, n, o));
  }
}, Q1 = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), vl = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), fk = 0;
try {
  vl.decode(Es, { stream: !0 }), fk = 1;
} catch {
}
var hk = function(e) {
  for (var t = "", n = 0; ; ) {
    var o = e[n++], s = (o > 127) + (o > 223) + (o > 239);
    if (n + s > e.length)
      return { s: t, r: jo(e, n - 1) };
    s ? s == 3 ? (o = ((o & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : s & 1 ? t += String.fromCharCode((o & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((o & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(o);
  }
};
function ml(e, t) {
  var n;
  if (Q1)
    return Q1.encode(e);
  for (var o = e.length, s = new He(e.length + (e.length >> 1)), i = 0, a = function(f) {
    s[i++] = f;
  }, n = 0; n < o; ++n) {
    if (i + 5 > s.length) {
      var l = new He(i + 8 + (o - n << 1));
      l.set(s), s = l;
    }
    var c = e.charCodeAt(n);
    c < 128 || t ? a(c) : c < 2048 ? (a(192 | c >> 6), a(128 | c & 63)) : c > 55295 && c < 57344 ? (c = 65536 + ((c & 1023) << 10) | e.charCodeAt(++n) & 1023, a(240 | c >> 18), a(128 | c >> 12 & 63), a(128 | c >> 6 & 63), a(128 | c & 63)) : (a(224 | c >> 12), a(128 | c >> 6 & 63), a(128 | c & 63));
  }
  return jo(s, 0, i);
}
function eu(e, t) {
  if (t) {
    for (var n = "", o = 0; o < e.length; o += 16384)
      n += String.fromCharCode.apply(null, e.subarray(o, o + 16384));
    return n;
  } else {
    if (vl)
      return vl.decode(e);
    var s = hk(e), i = s.s, n = s.r;
    return n.length && Ze(8), i;
  }
}
var pk = function(e, t) {
  return t + 30 + Dt(e, t + 26) + Dt(e, t + 28);
}, nf = function(e, t, n) {
  return t ? eu(e) : n ? n(e) : eu(e, !0);
}, of = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, vk = function(e, t, n) {
  var o = Dt(e, t + 28), s = Dt(e, t + 30), i = nf(e.subarray(t + 46, t + 46 + o), Dt(e, t + 8) & 2048, n), a = t + 46 + o, l = sf(e, a, s, $t(e, t + 20), $t(e, t + 24), $t(e, t + 42)), c = l[0], f = l[1], u = l[2];
  return [Dt(e, t + 10), of($t(e, t + 12)), c, f, i, a + s + Dt(e, t + 32), $t(e, t + 38), u];
}, sf = function(e, t, n, o, s, i) {
  var a = o == 4294967295, l = s == 4294967295, c = i == 4294967295, f = t + n, u = a + l + c;
  if (u) {
    for (; t + 4 < f; t += 4 + Dt(e, t + 2))
      if (Dt(e, t) == 1)
        return [
          a ? Bs(e, t + 4 + 8 * l) : o,
          l ? Bs(e, t + 4) : s,
          c ? Bs(e, t + 4 + 8 * (l + a)) : i,
          1
        ];
  }
  return [o, s, i, 0];
}, af = function(e) {
  var t = 0;
  if (e)
    for (var n in e) {
      var o = e[n].length;
      t += o + 4;
    }
  return t > 65535 && Ze(9), t;
}, gl = function(e, t, n) {
  return Math.max(e, t, n) > 4294967295 ? n < 0 ? 20 : 28 : 0;
}, tu = function(e, t, n, o, s, i, a, l) {
  var c = o.length, f = l && l.length, u = n.extra, h = n.size;
  u && u[1] && Ze(9), ut(e, t, a >= 0 ? 33639248 : 67324752), t += 4, a >= 0 && (e[t++] = 20, e[t++] = n.os), e[t] = 20, t += 2, e[t++] = n.flag << 1 | (i < 0 && 8), e[t++] = s && 8, e[t++] = n.compression, e[t++] = n.compression >> 8;
  var p = new Date(n.mtime == null ? Date.now() : n.mtime), v = p.getFullYear() - 1980;
  if ((v < 0 || v > 119) && Ze(10), ut(e, t, v << 25 | p.getMonth() + 1 << 21 | p.getDate() << 16 | p.getHours() << 11 | p.getMinutes() << 5 | p.getSeconds() >> 1), t += 4, i >= 0) {
    var m = gl(h, i, a);
    if (m) {
      var y = new He(m - 4);
      u = kc(u || {}, { 1: y }), Yn(y, 0, h), Yn(y, 8, i), a >= 0 && (Yn(y, 16, a), a = 4294967295), h = i = 4294967295;
    }
    ut(e, t, n.crc), ut(e, t + 4, i), ut(e, t + 8, h);
  }
  ut(e, t + 12, c), ut(e, t + 14, af(u)), t += 16, a >= 0 && (ut(e, t, f), ut(e, t + 6, n.attrs), ut(e, t + 10, a), t += 14), e.set(o, t), t += c;
  for (var w in u) {
    var k = u[w], x = k.length;
    ut(e, t, +w), ut(e, t + 2, x), e.set(k, t + 4), t += 4 + x;
  }
  return f && (e.set(l, t), t += f), t;
}, mk = function(e, t) {
  return e > 65535 || t > 4294967295 ? 98 : 22;
}, gk = function(e, t, n, o, s, i) {
  (o > 65535 || i > 4294967295) && (ut(e, t, 101075792), e[t + 4] = 44, e[t + 12] = e[t + 14] = 45, Yn(e, t + 24, o), Yn(e, t + 32, o), Yn(e, t + 40, s), Yn(e, t + 48, i), ut(e, t + 56, 117853008), Yn(e, t + 64, t + n), e[t + 72] = 1, o = 65535, s = i = 4294967295, t += 76), ut(e, t, 101010256), ut(e, t + 8, o), ut(e, t + 10, o), ut(e, t + 12, s), ut(e, t + 16, i);
};
function yk(e, t) {
  t || (t = {});
  var n = /* @__PURE__ */ Object.create(null), o = [];
  tf(e, "", n, t);
  var s = 0, i = 0;
  for (var a in n) {
    var l = n[a], c = l[0], f = l[1], u = f.level == 0 ? 0 : 8, h = ml(a), p = h.length, v = f.comment, m = v && ml(v), y = m ? m.length : 0, w = af(f.extra);
    p > 65535 && Ze(11), y > 65535 && Ze(15);
    var k = u ? uk(c, f) : c, x = k.length, _ = lk();
    _.p(c), o.push(kc(f, {
      size: c.length,
      crc: _.d(),
      c: k,
      f: h,
      m,
      u: p != a.length || m && v.length != y,
      o: s,
      compression: u
    }));
    var C = 30 + p + w + gl(c.length, x, -1) + x;
    i += C + 46 + p + w + gl(c.length, x, s) + y, s += C;
  }
  for (var O = new He(i + mk(o.length, s)), S = s, j = i - s, B = 0; B < o.length; ++B) {
    var h = o[B];
    O.set(h.c, tu(O, h.o, h, h.f, h.u, h.c.length, -1)), s = tu(O, s, h, h.f, h.u, h.c.length, h.o, h.m);
  }
  return gk(O, s, 0, o.length, j, S), O;
}
var bk = /* @__PURE__ */ (function() {
  function e() {
  }
  return e.prototype.push = function(t, n) {
    this.ondata(null, t, n);
  }, e.compression = 0, e;
})(), wk = /* @__PURE__ */ (function() {
  function e() {
    var t = this;
    this.i = new ef(function(n, o) {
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
})(), kk = /* @__PURE__ */ (function() {
  function e(t) {
    this.onfile = t, this.k = [[]], this.o = {
      0: bk
    }, this.c = 0, this.p = Es;
  }
  return e.prototype.push = function(t, n) {
    var o = this;
    for (this.onfile || Ze(5), this.p || Ze(4); ; )
      if (this.c > 0) {
        var s = Math.min(this.c, t.length), i = t.subarray(0, s);
        if (this.c -= s, this.d ? this.d.push(i, !this.c) : this.k[0].push(i), t = t.subarray(s), !t.length)
          break;
      } else {
        var a = 0, l = 0, c = void 0, f = void 0;
        this.p.length ? t.length ? (f = new He(this.p.length + t.length), f.set(this.p), f.set(t, this.p.length)) : f = this.p : f = t;
        for (var u = f.length, h = this.c, p = h && this.d, v = function() {
          var k = $t(f, l);
          if (k == 67324752) {
            a = 1, c = l, m.d = null, m.c = 0;
            var x = Dt(f, l + 6), _ = Dt(f, l + 8), C = x & 2048, O = x & 8, S = Dt(f, l + 26), j = Dt(f, l + 28);
            if (u > l + 30 + S + j) {
              var B = [];
              m.k[1] = m.k[0], m.k[0] = B, a = 2;
              var A = of($t(f, l + 10)), N = $t(f, l + 18), q = $t(f, l + 22), I = nf(f.subarray(l + 30, l += 30 + S), C, m.filenameDecoder), H = sf(f, l, j, N, q, 0), R = H[0], T = H[1], D = H[3];
              O && (R = -1 - D), l += j, m.c = R;
              var G, ne = {
                name: I,
                compression: _,
                mtime: A,
                start: function() {
                  if (ne.ondata || Ze(5), !R)
                    ne.ondata(null, Es, !0);
                  else {
                    var ae = o.o[_];
                    ae || ne.ondata(Ze(14, "unknown compression type " + _, 1), null, null), G = R < 0 ? new ae(I) : new ae(I, R, T), G.ondata = function(be, ce, fe) {
                      ne.ondata(be, ce, fe);
                    };
                    for (var te = 0, W = B; te < W.length; te++) {
                      var le = W[te];
                      G.push(le, !1);
                    }
                    o.k[0] == B && o.c ? o.d = G : G.push(Es, !0);
                  }
                },
                terminate: function() {
                  G && G.terminate && G.terminate();
                }
              };
              R >= 0 && (ne.size = R, ne.originalSize = T), m.onfile(ne);
            }
            return "break";
          } else if (h) {
            if (k == 134695760)
              return c = l += 12 + (h == -2 && 8), a = 3, m.c = 0, "break";
            if (k == 33639248)
              return c = l, a = 3, m.c = 0, "break";
          }
        }, m = this; l < u - 4; ++l) {
          var y = v();
          if (y === "break")
            break;
        }
        if (this.p = Es, h < 0) {
          var w = a ? f.subarray(0, c - 12 - (h == -2 && 8) - ($t(f, c - 16) == 134695760 && 4)) : f.subarray(0, l);
          p ? p.push(w, !!a) : this.k[+(a == 2)].push(w);
        }
        if (t = f.subarray(l), a < 2) {
          this.p = t;
          break;
        }
      }
    n && (this.c && Ze(13), this.p = null);
  }, e.prototype.register = function(t) {
    this.o[t.compression] = t;
  }, e;
})();
function xk(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), o = e.length, s = o - 22; $t(e, s) != 101010256; --s)
    (s < 0 || o - s > 65558) && Ze(13);
  var i = Dt(e, s + 8), a = $t(e, s + 16);
  if ($t(e, s - 20) == 117853008) {
    var l = Bs(e, s - 12);
    $t(e, l) == 101075792 && (i = $t(e, l + 32), a = Bs(e, l + 48));
  }
  if (!i)
    return n;
  for (var c = t && t.filter, f = t && t.filenameDecoder, u = 0; u < i; ++u) {
    var h = vk(e, a, f), p = h[0], v = h[1], m = h[2], y = h[3], w = h[4], k = h[5], x = h[6], _ = h[7], C = pk(e, _);
    a = k, (a > o || C + m > o || p == 8 && y > m * 1032) && Ze(13), (!c || c({
      name: w,
      compression: p,
      mtime: v,
      attrs: x,
      size: m,
      originalSize: y
    })) && (p ? p == 8 ? n[w] = dk(e.subarray(C, C + m), { out: new He(y) }) : Ze(14, "unknown compression type " + p) : n[w] = jo(e, C, C + m));
  }
  return n;
}
const $k = new TextDecoder("utf-8", { fatal: !0 }), yl = (e) => $k.decode(e), bt = (e, t) => [...e?.children || []].filter((n) => n.localName === t), ht = (e, t) => bt(e, t)[0], me = (e, t) => e?.getAttribute(t) ?? "", Xe = (e, t = 0) => {
  const n = Number(e);
  return e != null && e !== "" && Number.isFinite(n) && Math.abs(n) < 1e7 ? n : t;
};
function Fe() {
  throw Error(d("Ongeldig of niet-ondersteund diagram. Kies een draw.io-bestand of een Visio-tekening (.vsdx)."));
}
function lt() {
  throw Error(d("Het diagram is te groot of te complex om veilig te openen."));
}
const Mk = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;", "	": "&#9;", "\n": "&#10;" }, gt = (e) => ds(e).replace(/[&<>"'\t\n]/g, (t) => Mk[t]);
function Gn(e, t = !1, n = je.label) {
  if (e.length > 32768 && lt(), t) {
    const o = new Map(Object.entries({ amp: "&", lt: "<", gt: ">", nbsp: " ", quot: '"', apos: "'" }));
    e = e.replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, `
`).replace(/<[^<>]*>/g, "").replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (s, i) => {
      if (i[0] !== "#") return o.get(i) || s;
      const a = i[1] === "x" ? parseInt(i.slice(2), 16) : Number(i.slice(1));
      return a > 0 && a <= 1114111 ? String.fromCodePoint(a) : "";
    }).trim();
  }
  return ds(e).slice(0, n).toWellFormed();
}
function sn(e) {
  (e.length > je.expanded || (e.match(/</g)?.length || 0) > 16e4) && lt(), /<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(e) && Fe();
  const t = new DOMParser().parseFromString(e, "application/xml");
  return (!t.documentElement || t.getElementsByTagNameNS("*", "parsererror").length) && Fe(), t.documentElement;
}
function rf(e) {
  const t = [];
  let n = 0;
  return {
    add(o) {
      n += o.byteLength, e.remaining -= o.byteLength, (e.remaining < 0 || n > je.source) && lt(), t.push(o);
    },
    finish() {
      const o = new Uint8Array(n);
      let s = 0;
      for (const i of t)
        o.set(i, s), s += i.length;
      return yl(o);
    }
  };
}
function lf(e, t) {
  for (let n = 0; n < t.length; n += 2048)
    e.push(t.subarray(n, n + 2048), n + 2048 >= t.length);
}
function _k(e, t) {
  const n = Uint8Array.from(atob(e), (s) => s.charCodeAt(0)), o = rf(t);
  return lf(new ef(o.add), n), decodeURIComponent(o.finish());
}
const zk = /^visio\/(?:pages\/(?:pages|page\d+)\.xml|pages\/_rels\/pages\.xml\.rels|masters\/(?:masters|master\d+)\.xml|masters\/_rels\/masters\.xml\.rels)$/;
function Ck(e) {
  e.length > je.source && lt(), (e[0] !== 80 || e[1] !== 75 || e[2] !== 3 || e[3] !== 4) && Fe();
  const t = /* @__PURE__ */ new Map();
  xk(e, {
    filter(a) {
      return t.has(a.name) && Fe(), (t.size >= 1536 || a.name.length > 512) && lt(), t.set(a.name, a.originalSize), !1;
    }
  });
  const n = { remaining: je.expanded }, o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), i = new kk((a) => {
    const l = a.name;
    if ((!t.has(l) || s.has(l)) && Fe(), s.add(l), !zk.test(l)) return;
    (t.get(l) > n.remaining || t.get(l) > je.source) && lt();
    const c = rf(n);
    let f = 0;
    a.ondata = (u, h, p) => {
      u && Fe(), f += h.length, c.add(h), p && (f !== t.get(l) && Fe(), o.set(l, c.finish()));
    }, a.start();
  });
  return i.register(wk), lf(i, e), (s.size !== t.size || !o.has("visio/pages/pages.xml")) && Fe(), o;
}
function cf(e) {
  return `strokeColor=${e.stroke};strokeWidth=${e.strokeWidth};dashed=${Number(e.dashed)};html=0;`;
}
function Sk(e) {
  const t = q2(e.icon), n = e.detail ? "osDetail=1;" : "";
  if (!t) return n;
  if (e.type === "symbol") return n + "osIcon=" + e.icon + ";image=" + t + ";";
  const o = e.type === "zone" ? 30 : 46, s = e.type === "zone" ? "top" : "middle";
  return n + "shape=label;imageAlign=left;imageVerticalAlign=" + s + ";imageWidth=" + o + ";imageHeight=" + o + ";spacingLeft=" + (o + 12) + ";osIcon=" + e.icon + ";image=" + t + ";";
}
function Ek(e) {
  const { id: t, label: n, type: o, fill: s, color: i, fontSize: a, bold: l, x: c, y: f, w: u, h } = e, p = e.detail ? n + `
` + e.detail : n, v = Kt.get(o).style + ";whiteSpace=wrap;" + cf(e) + Sk(e) + `fillColor=${s};fontColor=${i};fontSize=${a};fontStyle=${Number(l)};`;
  return `<mxCell id="${gt(t)}" value="${gt(p)}" style="${v}" vertex="1" parent="1"><mxGeometry x="${c}" y="${f}" width="${u}" height="${h}" as="geometry"/></mxCell>`;
}
function Ok(e) {
  const { id: t, label: n, from: o, to: s, route: i, arrows: a } = e, l = (i === "orthogonal" ? "edgeStyle=orthogonalEdgeStyle;" : "noEdgeStyle=1;") + `startArrow=${a === "both" ? "block" : "none"};endArrow=${a === "none" ? "none" : "block"};` + cf(e);
  return `<mxCell id="${gt(t)}" value="${gt(n)}" style="${l}" edge="1" parent="1" source="${gt(o)}" target="${gt(s)}">` + (e.bendX == null ? '<mxGeometry relative="1" as="geometry"/>' : '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="' + e.bendX + '" y="' + e.bendY + '"/></Array></mxGeometry>') + "</mxCell>";
}
function jk(e) {
  return `<diagram id="${gt(e.id)}" name="${gt(e.name)}"><mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="${e.width}" pageHeight="${e.height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` + e.shapes.map(Ek).join("") + e.connectors.map(Ok).join("") + "</root></mxGraphModel></diagram>";
}
function xc(e) {
  return '<mxfile host="OneSpace" compressed="false">' + e.map(jk).join("") + "</mxfile>";
}
function Lk(e) {
  e.length > 65536 && lt();
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(";", 256)) {
    if (!n) continue;
    const o = n.indexOf("=");
    o < 0 ? t.shape = n : t[n.slice(0, o)] = n.slice(o + 1);
  }
  return t;
}
const Ak = new Map(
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
function Tk(e) {
  const t = e.localName === "mxCell" ? e : ht(e, "mxCell");
  if (!t) return null;
  const n = Lk(me(t, "style")), o = ht(t, "mxGeometry");
  return {
    key: me(e, "id") || me(t, "id"),
    parent: me(t, "parent"),
    node: t,
    style: n,
    geometry: o,
    hidden: me(t, "visible") === "0",
    label: Gn(
      me(e, "label") || me(t, "value"),
      n.html === "1",
      n.osDetail === "1" ? 1145 : 1024
    ),
    x: Xe(me(o, "x")),
    y: Xe(me(o, "y"))
  };
}
function Pk(e) {
  const t = ht(e, "root");
  t || Fe(), t.childElementCount > je.perPage * 3 && lt();
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(["0", "1"]);
  let s = 0;
  for (const i of t.children) {
    const a = Tk(i);
    if (!a) continue;
    if ((!a.key || n.has(a.key)) && Fe(), a.id = a.key, !((a.id === "0" || a.id === "1") && !me(a.node, "vertex") && !me(a.node, "edge")) && (!yn(a.id) || o.has(a.id)))
      do
        a.id = "item" + ++s;
      while (o.has(a.id));
    o.add(a.id), n.set(a.key, a);
  }
  return n;
}
function Ik(e, t) {
  let { x: n, y: o, hidden: s } = e, i = t.get(e.parent), a = 0;
  for (; i; )
    ++a > 48 && Fe(), n += i.x, o += i.y, s ||= i.hidden, i = t.get(i.parent);
  return { x: n, y: o, hidden: s };
}
function uf(e, t) {
  return {
    stroke: Mn.test(e.strokeColor) ? e.strokeColor : t,
    strokeWidth: Ue(Math.round(Xe(e.strokeWidth, 2)), 1, 8),
    dashed: e.dashed === "1"
  };
}
function Dk(e) {
  const t = ["system", "heading", "zone", "process", "symbol"].includes(e.osType) ? e.osType : "", n = e.rounded === "1" && Number(e.arcSize) >= 70;
  return t || Ak.get(e.shape) || (n ? "terminator" : "process");
}
function Rk(e, t) {
  const { id: n, style: o, geometry: s, label: i } = e, a = Dk(o), l = us(a) && o.osDetail === "1" ? i.lastIndexOf(`
`) : -1, c = a === "text" ? "none" : "#ffffff";
  return fs(n, a, {
    x: Math.round(t.x),
    y: Math.round(t.y),
    w: Ue(Math.round(Xe(me(s, "width"), 140)), 24, je.side),
    h: Ue(Math.round(Xe(me(s, "height"), 64)), 24, je.side),
    label: (l < 0 ? i : i.slice(0, l)).slice(0, 1024).toWellFormed(),
    detail: l < 0 ? "" : i.slice(l + 1, l + 121).toWellFormed(),
    icon: ro(a) && vt.has(o.osIcon) ? o.osIcon : "",
    fill: Mn.test(o.fillColor) || o.fillColor === "none" ? o.fillColor : c,
    color: Mn.test(o.fontColor) ? o.fontColor : "#25364d",
    bold: !!(Xe(o.fontStyle) & 1),
    fontSize: Ue(Math.round(Xe(o.fontSize, 15)), 8, 48),
    ...uf(o, o.strokeColor === "none" || a === "text" ? "none" : "#536579")
  });
}
function Nk(e) {
  const t = bt(e, "Array").find((o) => me(o, "as") === "points");
  if (!t || t.childElementCount !== 1) return {};
  const n = ht(t, "mxPoint");
  return ql(me(n, "x"), me(n, "y"));
}
function Bk({ node: e, id: t, style: n, label: o, geometry: s }, i) {
  const a = i.get(me(e, "source")), l = i.get(me(e, "target"));
  if (!a || !l || a === l) return null;
  const c = !!(n.startArrow && n.startArrow !== "none"), f = n.endArrow !== "none", u = c && !f;
  return li(t, u ? l : a, u ? a : l, {
    label: o,
    ...uf(n, "#506783"),
    ...Nk(s),
    route: n.noEdgeStyle === "1" || !n.edgeStyle ? "straight" : "orthogonal",
    arrows: c && f ? "both" : c || f ? "end" : "none"
  });
}
function $c(e, t, n) {
  const o = Math.min(0, ...e.shapes.map((l) => l.x)), s = Math.min(0, ...e.shapes.map((l) => l.y)), i = Math.max(0, ...e.shapes.map((l) => l.x + l.w)), a = Math.max(0, ...e.shapes.map((l) => l.y + l.h));
  return (i - o > je.side || a - s > je.side) && lt(), e.width = Ue(Math.max(Math.round(t), i - o), 200, je.side), e.height = Ue(Math.max(Math.round(n), a - s), 200, je.side), e.connectors = e.connectors.map((l) => Da(l, e, -o, -s)), e.shapes = e.shapes.map((l) => Ko({ ...l, x: l.x - o, y: l.y - s }, e)), e;
}
function nu(e, t) {
  e.localName !== "mxGraphModel" && Fe();
  const n = Pk(e), o = /* @__PURE__ */ new Map(), s = [];
  for (const l of n.values()) {
    const c = Ik(l, n);
    c.hidden || (me(l.node, "edge") === "1" && s.push(l), !(me(l.node, "vertex") !== "1" || l.style.shape === "group") && (t.shapes.push(Rk(l, c)), o.set(l.key, l.id)));
  }
  t.connectors = s.map((l) => Bk(l, o)).filter(Boolean);
  const i = Xe(me(e, "pageWidth"), t.width), a = Xe(me(e, "pageHeight"), t.height);
  return $c(t, i, a);
}
function Vk(e, t) {
  const n = ht(e, "mxGraphModel");
  if (n) return n;
  const o = e.textContent.trim();
  return o || Fe(), o.startsWith("<") ? sn(o) : o.startsWith("%3C") ? sn(decodeURIComponent(o)) : sn(_k(o, t));
}
function Fk(e) {
  if (e.localName === "mxGraphModel") return [nu(e, qn())];
  e.localName !== "mxfile" && Fe();
  const t = [], n = { remaining: je.expanded };
  for (const o of bt(e, "diagram")) {
    t.length >= je.pages && lt();
    const s = t.length + 1, i = Gn(me(o, "name")).slice(0, 100).toWellFormed() || d("Pagina {number}", { number: s });
    let a = me(o, "id");
    yn(a) || (a = "p" + s), t.some((l) => l.id === a) && Fe(), t.push(nu(Vk(o, n), qn(a, i))), ns(t);
  }
  return t.length || Fe(), t;
}
function qk(e) {
  let t = sn(e);
  if (t.localName === "svg") {
    const o = me(t, "content").trim();
    o || Fe(), t = sn(o.startsWith("%3C") ? decodeURIComponent(o) : o);
  }
  const n = Fk(t);
  return { pages: n, converted: xc(n) !== e.trim() };
}
const df = "http://graphml.graphdrawing.org/xmlns", Hk = "http://www.yworks.com/xml/graphml", ff = ["name", "width", "height"], hf = ["label", "stroke", "strokeWidth", "dashed"], pf = [...hf, "icon", "detail", "type", "x", "y", "w", "h", "fill", "color", "fontSize", "bold"], vf = [...hf, "route", "arrows", "bendX", "bendY"], Uk = [
  ["graph", ff],
  ["node", pf],
  ["edge", vf]
], Kk = (e) => ["bold", "dashed"].includes(e) ? "boolean" : ["width", "height", "strokeWidth", "x", "y", "w", "h", "fontSize", "bendX", "bendY"].includes(e) ? "int" : "string";
function Tr(e, t, n) {
  return n.filter((o) => e[o] != null).map((o) => `<data key="${t}-${o}">${gt(e[o])}</data>`).join("");
}
function Wk(e) {
  const t = Uk.flatMap(
    ([i, a]) => a.map(
      (l) => `<key id="${i}-${l}" for="${i}" attr.name="${l}" attr.type="${Kk(l)}"/>`
    )
  ), n = e.shapes.map(
    (i) => `<node id="${gt(i.id)}">${Tr(i, "node", pf)}</node>`
  ), o = e.connectors.some((i) => i.arrows !== "none"), s = e.connectors.map(
    (i) => `<edge id="${gt(i.id)}" source="${gt(i.from)}" target="${gt(i.to)}"${o && i.arrows === "none" ? ' directed="false"' : ""}>${Tr(i, "edge", vf)}</edge>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?><graphml xmlns="${df}">` + t.join("") + `<graph id="${gt(e.id)}" edgedefault="${o ? "directed" : "undirected"}">` + Tr(e, "graph", ff) + n.join("") + s.join("") + "</graph></graphml>";
}
class Go extends Error {
  constructor() {
    super(d("Kies een GraphML-bestand met één vlakke graaf, zonder poorten, hyperverbindingen of lussen."));
  }
}
function Gk(e) {
  (e.localName !== "graphml" || e.namespaceURI && e.namespaceURI !== df) && Fe();
  const t = e.getElementsByTagNameNS("*", "graph");
  if (t.length !== 1 || t[0].parentElement !== e) throw new Go();
  const n = t[0];
  ["directed", "undirected"].includes(me(n, "edgedefault")) || Fe();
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
    if (e.getElementsByTagNameNS("*", o).length) throw new Go();
  for (const o of ["node", "edge"])
    if (e.getElementsByTagNameNS("*", o).length !== bt(n, o).length) throw new Go();
  return n.childElementCount > je.perPage + 128 && lt(), n;
}
function Xk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of bt(e, "key")) {
    t.size >= 512 && lt();
    const o = me(n, "id");
    (!o || t.has(o)) && Fe();
    const s = me(n, "for") || "all", i = me(n, "attr.name") || o;
    if (/^(?:layer|layers|layerId|parent|parentId)$/i.test(i)) throw new Go();
    const a = ht(n, "default")?.textContent;
    a?.length > je.label && lt(), t.set(o, { scope: s, name: i, fallback: a });
  }
  return t;
}
function Mc(e, t) {
  const n = /* @__PURE__ */ Object.create(null), o = (s) => s.scope === "all" || s.scope === e.localName;
  for (const s of t.values())
    s.fallback != null && o(s) && (n[s.name] = s.fallback);
  for (const s of bt(e, "data")) {
    const i = t.get(me(s, "key"));
    i && o(i) && !s.childElementCount && (n[i.name] = Gn(s.textContent));
  }
  return n;
}
const Lo = (e, t) => e.getElementsByTagNameNS(Hk, t)[0], Zk = new Map(
  Object.entries({
    rectangle: "process",
    roundrectangle: "terminator",
    diamond: "decision",
    parallelogram: "data",
    hexagon: "preparation"
  })
), Vo = (e, t) => Math.round(Xe(e, t)), va = (e) => e === "true" || e === "1";
function mf(e, t, n) {
  const o = Lo(e, n), s = t.stroke || me(o, "color"), i = {
    strokeWidth: Ue(Vo(t.strokeWidth || me(o, "width"), 2), 1, 8),
    dashed: va(t.dashed) || ["dashed", "dotted", "dashed_dotted"].includes(me(o, "type"))
  };
  return (Mn.test(s) || s === "none" && n === "BorderStyle") && (i.stroke = s), i;
}
function Yk(e, t) {
  const n = Lo(e, "Fill"), o = Lo(e, "NodeLabel"), s = t.fill || me(n, "color"), i = t.color || me(o, "textColor"), a = {
    ...mf(e, t, "BorderStyle"),
    label: Gn(t.label ?? t.name ?? o?.textContent ?? me(e, "id")),
    bold: va(t.bold) || me(o, "fontStyle").includes("bold"),
    fontSize: Ue(Vo(t.fontSize || me(o, "fontSize"), 15), 8, 48)
  };
  return (Mn.test(s) || s === "none") && (a.fill = s), va(me(n, "transparent")) && (a.fill = "none"), Mn.test(i) && (a.color = i), a;
}
function Jk(e, t, n, o) {
  const s = Mc(e, t), i = Lo(e, "Geometry"), a = s.type || s.shape || me(Lo(e, "Shape"), "type"), l = Kt.has(a) ? a : Zk.get(a) || "process";
  return fs(o, l, {
    ...Yk(e, s),
    icon: ro(l) && vt.has(s.icon) ? s.icon : "",
    detail: us(l) ? (s.detail || "").replaceAll(`
`, " ").slice(0, 120).toWellFormed() : "",
    x: Vo(s.x || me(i, "x"), n.x),
    y: Vo(s.y || me(i, "y"), n.y),
    w: Ue(Vo(s.w || s.width || me(i, "width"), 150), 24, je.side),
    h: Ue(Vo(s.h || s.height || me(i, "height"), 70), 24, je.side)
  });
}
function Qk(e, t, n, o, s) {
  const i = o.get(me(e, "source")), a = o.get(me(e, "target"));
  if ((!i || !a) && Fe(), i === a || e.hasAttribute("sourceport") || e.hasAttribute("targetport")) throw new Go();
  const l = Mc(e, t), c = Lo(e, "Arrows"), f = c && me(c, "source") !== "none", u = c ? me(c, "target") !== "none" : e.hasAttribute("directed") ? va(me(e, "directed")) : s, h = f && u ? "both" : f || u ? "end" : "none", p = f && !u;
  return li(n, p ? a : i, p ? i : a, {
    ...mf(e, l, "LineStyle"),
    ...ql(l.bendX, l.bendY),
    route: l.route === "straight" ? "straight" : "orthogonal",
    arrows: ["none", "end", "both"].includes(l.arrows) ? l.arrows : h,
    label: Gn(l.label ?? l.name ?? Lo(e, "EdgeLabel")?.textContent ?? "")
  });
}
function ou(e, t) {
  let n = t.size, o = e;
  if (!yn(o) || t.has(o))
    do
      o = "i" + ++n;
    while (t.has(o));
  return t.add(o), o;
}
function ex(e) {
  const t = sn(e), n = Gk(t), o = Xk(t), s = Mc(n, o), i = qn();
  yn(me(n, "id")) && (i.id = me(n, "id")), s.name && (i.name = s.name.slice(0, 100).toWellFormed());
  const a = bt(n, "node"), l = bt(n, "edge");
  a.length + l.length > je.perPage && lt();
  const c = Math.max(1, Math.ceil(Math.sqrt(a.length))), f = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(["0", "1"]);
  for (const [p, v] of a.entries()) {
    const m = me(v, "id");
    (!m || f.has(m)) && Fe();
    const y = ou(m, u);
    f.set(m, y);
    const w = { x: 40 + p % c * 210, y: 40 + Math.floor(p / c) * 130 };
    i.shapes.push(Jk(v, o, w, y));
  }
  const h = me(n, "edgedefault") === "directed";
  for (const p of l) {
    const v = ou(me(p, "id"), u);
    i.connectors.push(Qk(p, o, v, f, h));
  }
  return $c(i, Xe(s.width, i.width), Xe(s.height, i.height)), ns([i]), { pages: [i], converted: !0 };
}
const to = 96, tx = /* @__PURE__ */ new Set([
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
function sr(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of bt(e, "Cell")) {
    const o = me(n, "N"), s = me(n, "V");
    tx.has(o) && s.length <= 80 && t.set(o, s);
  }
  return t;
}
function nx(e, t) {
  return /decision|diamond|rhombus/i.test(e) ? "decision" : /database|cylinder|stored data/i.test(e) ? "database" : /\b(?:start|end|terminator)\b/i.test(e) ? "terminator" : /preparation|hexagon/i.test(e) ? "preparation" : /document/i.test(e) ? "document" : /subprocess|predefined/i.test(e) ? "subprocess" : /input|output|parallelogram|^data\b/i.test(e) ? "data" : /cloud\b|\bazure\b/i.test(e) ? "cloud" : /server|\bec2\b/i.test(e) ? "server" : /desktop|workstation|computer/i.test(e) ? "screen" : /actor|person/i.test(e) ? "actor" : /circle|ellipse|oval/i.test(e) ? "ellipse" : /swimlane/i.test(e) ? "lane" : /note|annotation/i.test(e) ? "note" : /delay/i.test(e) ? "delay" : /text/i.test(e) || t.get("FillPattern") === "0" && t.get("LinePattern") === "0" ? "text" : "process";
}
function gf(e) {
  const t = e.get("LineColor");
  return {
    stroke: Mn.test(t) ? t : "#465d76",
    strokeWidth: Ue(Math.round(to * Xe(e.get("LineWeight"), 0.02)), 1, 8),
    dashed: Xe(e.get("LinePattern")) > 1
  };
}
function ox(e, t) {
  const n = t.get("FillForegnd"), o = bt(e, "Section").find((l) => me(l, "N") === "Character"), s = sr(ht(o, "Row")), i = s.get("Color"), a = gf(t);
  return {
    ...a,
    stroke: t.get("LinePattern") === "0" ? "none" : a.stroke,
    fill: t.get("FillPattern") === "0" ? "none" : Mn.test(n) ? n : "#ffffff",
    color: Mn.test(i) ? i : "#25364d",
    bold: !!(Xe(s.get("Style")) & 1),
    fontSize: Ue(Math.round(to * Xe(s.get("Size"), 0.16)), 8, 48)
  };
}
function sx(e, t) {
  const n = Xe(e.get("Width"), 1.5), o = Xe(e.get("Height"), 0.75);
  return {
    x: t.x + Xe(e.get("PinX")) - Xe(e.get("LocPinX"), n / 2),
    y: t.y + Xe(e.get("PinY")) - Xe(e.get("LocPinY"), o / 2),
    w: n,
    h: o
  };
}
function yf(e) {
  const t = bt(e, "Section").find((o) => me(o, "N") === "User"), n = /* @__PURE__ */ Object.create(null);
  for (const o of bt(t, "Row")) {
    const s = me(o, "N");
    if (!/^OneSpace(Type|Icon|Role|Route|BendX|BendY)$/.test(s)) continue;
    const i = me(ht(o, "Cell"), "V");
    i.length <= 60 && (n[s.slice(8)] = i);
  }
  return n;
}
function ix(e) {
  const t = bt(ht(e, "Shapes"), "Shape").find((n) => yf(n).Role === "Subtitle");
  return Gn(ht(t, "Text")?.textContent || "", !1, 120).replaceAll(`
`, " ");
}
function ax(e, t, n, o) {
  const s = Kt.has(o.Type) ? o.Type : nx([t?.name, me(e, "NameU"), me(e, "Name")].join(" ").trim(), n), i = ro(s) && vt.has(o.Icon) ? o.Icon : "", a = us(s) ? ix(e) : "";
  return { type: s, icon: i, detail: a };
}
function rx(e, t, n) {
  const o = Gn(ht(e, "Text")?.textContent ?? t?.label ?? "");
  return n.Type || n.Route ? o : o.trim();
}
function bf(e, t, n, o = 0) {
  o > 24 && lt();
  for (const s of bt(ht(e, "Shapes"), "Shape")) {
    if (me(s, "Del") === "1") continue;
    const i = me(s, "ID");
    (!/^\d{1,20}$/.test(i) || t.keys.has(i)) && Fe(), t.keys.add(i), t.keys.size > je.perPage * 2 && lt();
    const a = t.masters.get(me(s, "Master")), l = new Map([...a?.data || [], ...sr(s)]);
    if (l.get("NoShow") === "1") continue;
    const c = yf(s), f = rx(s, a, c);
    if (l.has("BeginX") || l.has("EndX") || l.get("OneD") === "1") {
      t.lines.set(i, { data: l, label: f, info: c });
      continue;
    }
    const u = sx(l, n), { x: h, y: p, w: v, h: m } = u;
    if (!Kt.has(c.Type) && ht(s, "Shapes")?.childElementCount && !f) {
      const _ = t.page.shapes.length;
      bf(s, t, u, o + 1), t.page.shapes[_] && t.mapping.set(i, t.page.shapes[_].id);
      continue;
    }
    const { type: y, icon: w, detail: k } = ax(s, a, l, c), x = "s" + i;
    Kt.has(c.Type) && t.native.add(x), t.mapping.set(i, x), t.page.shapes.push(
      fs(x, y, {
        icon: w,
        detail: k,
        label: f,
        ...ox(s, l),
        x: Math.round(to * h),
        y: Math.round(t.page.height - to * (p + m)),
        w: Math.max(24, Math.round(to * v)),
        h: Math.max(24, Math.round(to * m))
      })
    );
  }
}
function lx(e, t) {
  for (const n of bt(ht(e, "Connects"), "Connect")) {
    const o = t.lines.get(me(n, "FromSheet")), s = t.mapping.get(me(n, "ToSheet"));
    if (!o || !s) continue;
    const i = me(n, "FromCell");
    (i === "BeginX" || i === "BeginY") && (o.from = s), (i === "EndX" || i === "EndY") && (o.to = s);
  }
  for (const [n, { data: o, from: s, to: i, label: a, info: l }] of t.lines) {
    if (!s || !i || s === i) continue;
    const c = Xe(o.get("BeginArrow")) > 0, f = Xe(o.get("EndArrow")) > 0, u = c && !f;
    t.page.connectors.push(
      li("c" + n, u ? i : s, u ? s : i, {
        ...gf(o),
        ...ql(l.BendX, l.BendY),
        route: l.Route === "straight" ? "straight" : "orthogonal",
        label: a,
        arrows: c && f ? "both" : c || f ? "end" : "none"
      })
    );
  }
}
function wf(e, t, n, o = "page") {
  const s = ht(e, "Rel"), i = me(s, "r:id") || me(s, "id") || s?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"), a = "visio/" + o + "s/";
  if (!i || !t.size) return a + o + n + ".xml";
  const l = t.get(i), f = me(l, "Target").replace(/^\//, ""), u = f.startsWith(a) ? f.slice(a.length) : f;
  return (me(l, "TargetMode") === "External" || !u.startsWith(o) || !/^(?:page|master)\d+\.xml$/.test(u)) && Fe(), a + u;
}
function kf(e, t) {
  const n = t + "s", o = e.get("visio/" + n + "/_rels/" + n + ".xml.rels"), s = /* @__PURE__ */ new Map();
  if (o) for (const i of bt(sn(o), "Relationship")) s.set(me(i, "Id"), i);
  return s;
}
function cx(e) {
  const t = e.get("visio/masters/masters.xml"), n = /* @__PURE__ */ new Map();
  if (!t) return n;
  const o = kf(e, "master"), s = /* @__PURE__ */ new Set();
  for (const i of bt(sn(t), "Master")) {
    n.size > 1024 && lt();
    const a = wf(i, o, n.size + 1, "master");
    s.has(a) && Fe(), s.add(a);
    const l = e.get(a), c = l && ht(ht(sn(l), "Shapes"), "Shape"), f = (me(i, "NameU") || me(i, "Name")).slice(0, 200), u = Gn(ht(c, "Text")?.textContent || "").trim(), h = sr(c);
    for (const p of ["PinX", "PinY", "LocPinX", "LocPinY"]) h.delete(p);
    n.set(me(i, "ID"), { name: f, label: u, data: h });
  }
  return n;
}
function ux(e, t) {
  for (const n of e.shapes) {
    if (t.has(n.id) || n.type !== "process" || n.w < 150 || n.h < 120) continue;
    e.shapes.some(
      (s) => s.x > n.x && s.y > n.y && s.x + s.w < n.x + n.w && s.y + s.h < n.y + n.h
    ) && (n.type = "lane");
  }
}
function dx(e) {
  const t = Ck(e), n = cx(t), o = kf(t, "page"), s = /* @__PURE__ */ new Set(), i = [];
  for (const a of bt(sn(t.get("visio/pages/pages.xml")), "Page")) {
    i.length >= je.pages && lt();
    const l = i.length + 1, c = wf(a, o, l);
    s.has(c) && Fe(), s.add(c);
    const f = t.get(c);
    f || Fe();
    const u = sn(f);
    u.localName !== "PageContents" && Fe();
    const h = Gn(me(a, "Name") || me(a, "NameU")).slice(0, 100).toWellFormed(), p = qn("p" + l, h || d("Pagina {number}", { number: l })), v = sr(ht(a, "PageSheet"));
    p.width = Math.round(to * Xe(v.get("PageWidth"), 12.5)), p.height = Math.round(to * Xe(v.get("PageHeight"), 8.5));
    const m = { page: p, native: /* @__PURE__ */ new Set(), masters: n, mapping: /* @__PURE__ */ new Map(), keys: /* @__PURE__ */ new Set(), lines: /* @__PURE__ */ new Map() };
    bf(u, m, { x: 0, y: 0 }), lx(u, m), p.shapes.length + p.connectors.length > je.perPage && lt(), ux(p, m.native), i.push($c(p, p.width, p.height)), ns(i);
  }
  return i.length || Fe(), { pages: i, converted: !0 };
}
async function fx(e, t) {
  if (!e) return { pages: [qn()], converted: !1 };
  e.size > je.source && lt();
  const n = new Uint8Array(await e.arrayBuffer());
  if (/\.vsdx$/i.test(t) || n[0] === 80 && n[1] === 75) return dx(n);
  if (n.length === 0 && Fe(), /\.graphml$/i.test(t)) return ex(yl(n));
  const o = qk(yl(n));
  return /\.drawio$/i.test(t) || (o.converted = !0), o;
}
const xi = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', xf = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Pr = "http://schemas.microsoft.com/visio/2010/relationships", _c = ' xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="' + xf + '"', ms = ' LineStyle="0" FillStyle="0" TextStyle="0"', ti = (e) => Number(e.toFixed(7)), Re = (e) => ti(e / 96);
function mt(e, t, n = "", o = "") {
  return '<Cell N="' + e + '" V="' + gt(t) + '"' + (n ? ' F="' + gt(n) + '"' : "") + (o ? ' U="' + o + '"' : "") + "/>";
}
function It(e) {
  return Object.entries(e).map(([t, n]) => mt(t, n)).join("");
}
function zc(e) {
  return '<Section N="User">' + Object.entries(e).filter(([, n]) => n != null && n !== "").map(([n, o]) => '<Row N="OneSpace' + n + '">' + mt("Value", o, "", "STR") + "</Row>").join("") + "</Section>";
}
function Cc(e, t, n, o) {
  return It({ PinX: Re(e), PinY: Re(t), Width: Re(n), Height: Re(o) }) + mt("LocPinX", Re(n / 2), "Width*0.5") + mt("LocPinY", Re(o / 2), "Height*0.5") + It({ Angle: 0, FlipX: 0, FlipY: 0 });
}
function $f(e) {
  const t = e.fill && e.fill !== "none", n = e.stroke !== "none";
  return It({
    LineWeight: Re(e.strokeWidth),
    LineColor: n ? e.stroke : "#000000",
    LinePattern: n ? e.dashed ? 2 : 1 : 0,
    LineCap: 0,
    FillForegnd: t ? e.fill : "#ffffff",
    FillBkgnd: "#ffffff",
    FillPattern: t ? 1 : 0,
    ShdwPattern: 0
  });
}
function Sc(e, t, n, o) {
  return It({
    TxtPinX: Re(e),
    TxtPinY: Re(t),
    TxtWidth: Re(n),
    TxtHeight: Re(o),
    TxtLocPinX: Re(n / 2),
    TxtLocPinY: Re(o / 2),
    TxtAngle: 0,
    LeftMargin: 0,
    TopMargin: 0,
    RightMargin: 0,
    BottomMargin: 0,
    VerticalAlign: 1
  });
}
function Ec(e, t = !1) {
  return '<Section N="Character">' + ((o, s, i) => '<Row IX="' + o + '">' + It({ Font: "Arial", Color: e.color, Style: Number(i) }) + mt("Size", Re(s), "", "PT") + "</Row>")(0, e.fontSize, e.bold) + '</Section><Section N="Paragraph"><Row IX="0">' + It({ HorzAlign: t ? 0 : 1, SpLine: -1.1, SpBefore: 0, SpAfter: 0 }) + "</Row></Section>";
}
function Oc(e) {
  return '<Text><cp IX="0"/><pp IX="0"/>' + gt(e.label) + "</Text>";
}
function hx(e, t, n, o, s, i) {
  const [a, l] = e, c = t - a, f = n - l, u = Math.abs(c) < 1e-8 || Math.abs(f) < 1e-8, h = i ? Math.PI / 2 : -Math.PI / 2, p = 4 * Math.tan(h / 4) / 3, v = c * f > 0 == !!i, m = u ? (t + a) / 2 : v ? a : t, y = u ? (n + l) / 2 : v ? n : l, w = Math.atan2((l - y) / s, (a - m) / o);
  return Array.from({ length: u ? 2 : 1 }, (k, x) => {
    const _ = w + x * h, C = _ + h, O = m + o * Math.cos(_), S = y + s * Math.sin(_), j = m + o * Math.cos(C), B = y + s * Math.sin(C);
    return [
      "RelCubBezTo",
      j,
      B,
      O - p * o * Math.sin(_),
      S + p * s * Math.cos(_),
      j + p * o * Math.sin(C),
      B - p * s * Math.cos(C)
    ];
  });
}
function px(e) {
  const t = e.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|[a-z]/gi), n = [];
  let o = 0, s, i = 0, a = 0, l;
  const c = () => Number(t[o++]);
  for (; o < t.length; ) {
    /^[a-z]$/i.test(t[o]) && (s = t[o++]);
    const f = s === s.toLowerCase() ? i : 0, u = s === s.toLowerCase() ? a : 0, h = s.toUpperCase(), p = [i, a];
    if (h === "Z") [i, a] = l;
    else if (h === "H") i = c() + f;
    else if (h === "V") a = c() + u;
    else if (h === "A") {
      const m = c(), y = c();
      o += 2;
      const w = c();
      i = c() + f, a = c() + u, n.push(...hx(p, i, a, m, y, w));
      continue;
    } else if (h === "C" || h === "Q") {
      const m = [c() + f, c() + u];
      h === "C" && m.push(c() + f, c() + u), i = c() + f, a = c() + u, n.push([h === "C" ? "RelCubBezTo" : "RelQuadBezTo", i, a, ...m]);
      continue;
    } else
      i = c() + f, a = c() + u;
    const v = h === "M";
    v && (l = [i, a], s = s === "m" ? "l" : "L"), (v || p[0] !== i || p[1] !== a) && n.push([v ? "RelMoveTo" : "RelLineTo", i, a]);
  }
  return n;
}
function vx([e, ...t], n, o, s) {
  const i = ["X", "Y", "A", "B", "C", "D"], a = t.map((l, c) => [i[c], ti(c % 2 === 0 ? l / o : 1 - l / s)]);
  return '<Row T="' + e + '" IX="' + (n + 1) + '">' + It(Object.fromEntries(a)) + "</Row>";
}
function mx(e) {
  const { w: t, h: n, type: o } = e;
  return Gl(o, t, n).map((s, i) => {
    const a = px(s).map((c, f) => vx(c, f, t, n)).join(""), l = It({
      NoFill: +(i > 0 || e.fill === "none"),
      NoLine: +(e.stroke === "none"),
      NoShow: 0,
      NoSnap: 0
    });
    return '<Section N="Geometry" IX="' + i + '">' + l + a + "</Section>";
  }).join("");
}
const jc = (e) => e.icon + (e.type === "system" ? ":tile" : ":plain");
function gx(e, t) {
  const { w: n, h: o, type: s, fontSize: i } = e, a = s === "heading", l = s === "zone", c = a ? 0 : l ? 17 : Math.min(15, Math.round(n * 0.07)), f = t && (s === "symbol" || n < 126), u = t ? Math.max(1, Math.min(s === "symbol" ? 80 : l ? 30 : 46, n - 2 * c, o * (f ? 0.5 : 0.64))) : 0, h = f ? n / 2 : c + u / 2, p = l ? o - Math.min(32, o / 2) : f ? o / 2 + i / 2 + 3 : o / 2, v = { size: u, iconX: h, iconY: p };
  if (!["system", "symbol", "zone", "heading"].includes(s)) {
    const w = Z2(e);
    return { x: w.x, y: o - w.y, w: w.w, h: w.h, left: !1 };
  }
  if (f)
    return { x: n / 2, y: o / 2 - u / 2 - 3, w: n - 4, h: Math.max(1, o - u - 4), left: !1, picture: v };
  const m = c + (t ? u + (l ? 9 : 13) : 0), y = Math.max(1, n - m - c);
  return { x: m + y / 2, y: p, w: y, h: l ? Math.min(o, 40) : o, left: !0, picture: v };
}
function yx({ size: e, iconX: t, iconY: n }, o, s) {
  return '<Shape ID="' + s + '" NameU="Icon.' + s + '" Type="Foreign"' + ms + ">" + Cc(t, n, e, e) + It({
    LinePattern: 0,
    FillPattern: 0,
    ImgWidth: Re(e),
    ImgHeight: Re(e),
    ImgOffsetX: 0,
    ImgOffsetY: 0
  }) + '<ForeignData ForeignType="Bitmap" CompressionType="PNG" CompressionLevel="1"><Rel r:id="rId' + o + '"/></ForeignData></Shape>';
}
function bx(e, t, n) {
  const o = Math.max(9, Math.round(e.fontSize * 0.78)), s = { label: e.detail, color: e.color, fontSize: o, bold: !1 }, i = Math.min(t.h / 2, o * 1.6);
  return '<Shape ID="' + n + '" NameU="Subtitle.' + n + '" Type="Shape"' + ms + ">" + Cc(t.x, t.y - e.fontSize * 0.68, t.w, i) + It({ LinePattern: 0, FillPattern: 0 }) + Sc(t.w / 2, i / 2, t.w, i) + zc({ Role: "Subtitle" }) + Ec(s, t.left) + Oc(s) + "</Shape>";
}
function wx(e, t, n) {
  const o = n.images.get(jc(e)), { x: s, y: i, w: a, h: l, type: c, icon: f, detail: u } = e, h = o || u ? "Group" : "Shape", p = gx(e, o), v = { ...e }, m = p.y + (u ? e.fontSize * 0.55 : 0), y = (o ? yx(p.picture, o, n.nextId++) : "") + (u ? bx(e, p, n.nextId++) : "");
  return '<Shape ID="' + t + '" NameU="OneSpace.' + t + '" Type="' + h + '"' + ms + ">" + Cc(s + a / 2, n.page.height - i - l / 2, a, l) + $f(e) + Sc(p.x, m, p.w, p.h) + zc({ Type: c, Icon: f }) + (n.ports.get(e.id) || "") + Ec(v, p.left) + mx(e) + Oc(v) + (y ? "<Shapes>" + y + "</Shapes>" : "") + "</Shape>";
}
function su(e, t, n, o, s) {
  const i = e.indices.get(t), a = e.nodes.get(t), l = n.x - a.x, c = a.y + a.h - n.y, f = e.connections.get(t) || [], u = f.length;
  f.push(
    '<Row T="Connection" IX="' + u + '">' + mt("X", Re(l), "Width*" + ti(l / a.w)) + mt("Y", Re(c), "Height*" + ti(c / a.h)) + It({ DirX: 0, DirY: 0, Type: 0 }) + "</Row>"
  ), e.connections.set(t, f);
  const h = u + 1, p = "Sheet." + i + "!Connections.", v = s ? "Begin" : "End";
  e.links.push(
    '<Connect FromSheet="' + o + '" FromCell="' + v + 'X" FromPart="' + (s ? 9 : 12) + '" ToSheet="' + i + '" ToCell="Connections.X' + h + '" ToPart="' + (100 + u) + '"/>'
  );
  const m = "PAR(PNT(" + p + "X" + h + "," + p + "Y" + h + "))";
  return mt(v + "X", Re(n.x), m) + mt(v + "Y", Re(e.page.height - n.y), m) + mt(s ? "BegTrigger" : "EndTrigger", 2, "_XFTRIGGER(Sheet." + i + "!EventXFMod)");
}
function kx(e, t, n, o) {
  function s(a, l, c, f) {
    const u = c ? f + "*" + ti(l / c) : "";
    return mt(a, Re(l), u);
  }
  const i = e.map(
    ({ x: a, y: l }, c) => '<Row T="' + (c ? "LineTo" : "MoveTo") + '" IX="' + (c + 1) + '">' + s("X", a - t.x, n, "Width") + s("Y", t.y - l, o, "Height") + "</Row>"
  );
  return '<Section N="Geometry" IX="0">' + It({ NoFill: 1, NoLine: 0, NoShow: 0 }) + i.join("") + "</Section>";
}
function xx(e, t, n) {
  const o = t[0], s = Math.min(210, Math.max(28, e.label.length * 9 + 5)), i = t.some((c, f) => {
    const u = t[f - 1];
    return !u || Math.abs(c.x - u.x) > Math.abs(c.y - u.y) ? !1 : (n.x - u.x) * (n.x - c.x) <= 0 && (n.y - u.y) * (n.y - c.y) <= 0;
  }), a = n.x - o.x + (i ? s / 2 + 8 : 0), l = o.y - n.y + (i ? -5 : 7);
  return Sc(a, l, s, 50);
}
function $x(e, t, n) {
  const { points: o, label: s } = Gs(n.page).get(e.id), i = o[0], a = o.at(-1), l = a.x - i.x, c = i.y - a.y, f = n.page.height, u = mt("PinX", Re(i.x + l / 2), "(BeginX+EndX)*0.5") + mt("PinY", Re(f - i.y + c / 2), "(BeginY+EndY)*0.5") + mt("Width", Re(l), "GUARD(EndX-BeginX)") + mt("Height", Re(c), "GUARD(EndY-BeginY)") + mt("LocPinX", Re(l / 2), "Width*0.5") + mt("LocPinY", Re(c / 2), "Height*0.5") + mt("Angle", 0, "GUARD(0 deg)"), h = { label: e.label, fontSize: 15, bold: !1, color: "#445c78" };
  return '<Shape ID="' + t + '" Type="Shape" NameU="Connector.' + t + '"' + ms + ">" + u + su(n, e.from, i, t, !0) + su(n, e.to, a, t, !1) + $f(e) + It({
    BeginArrow: e.arrows === "both" ? 4 : 0,
    EndArrow: e.arrows === "none" ? 0 : 4,
    BeginArrowSize: 1,
    EndArrowSize: 1,
    ObjType: 2,
    ShapeRouteStyle: e.route === "straight" ? 2 : 1
  }) + xx(e, o, s) + zc({ Route: e.route, BendX: e.bendX, BendY: e.bendY }) + Ec(h) + kx(o, i, l, c) + (e.label ? Oc(h) : "") + "</Shape>";
}
function Ai(e) {
  const t = e.map(
    ([n, o, s]) => '<Relationship Id="rId' + n + '" Type="' + o + '" Target="' + s + '"/>'
  );
  return xi + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + t.join("") + "</Relationships>";
}
function Mx(e) {
  const t = e.map(
    (n, o) => '<Override PartName="/visio/pages/page' + (o + 1) + '.xml" ContentType="application/vnd.ms-visio.page+xml"/>'
  );
  return xi + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/visio/document.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/><Override PartName="/visio/pages/pages.xml" ContentType="application/vnd.ms-visio.pages+xml"/>' + t.join("") + "</Types>";
}
function _x() {
  return xi + "<VisioDocument" + _c + '><DocumentSettings TopPage="0" DefaultTextStyle="0" DefaultLineStyle="0" DefaultFillStyle="0" DefaultGuideStyle="0"/><FaceNames><FaceName NameU="Arial"/></FaceNames><StyleSheets><StyleSheet ID="0" NameU="Normal" Name="Normal">' + It({
    LineColor: "#617997",
    LineWeight: Re(2),
    LinePattern: 1,
    FillForegnd: "#ffffff",
    FillPattern: 1,
    ShdwPattern: 0
  }) + "</StyleSheet></StyleSheets><DocumentSheet" + ms + "/></VisioDocument>";
}
function zx(e, t) {
  return '<Page ID="' + t + '" Name="' + gt(e.name) + '" NameU="Page-' + (t + 1) + '" ViewScale="-1" ViewCenterX="' + Re(e.width / 2) + '" ViewCenterY="' + Re(e.height / 2) + '"><PageSheet' + ms + ">" + It({
    PageWidth: Re(e.width),
    PageHeight: Re(e.height),
    PageScale: 1,
    DrawingScale: 1,
    DrawingSizeType: 0,
    DrawingScaleType: 0,
    DrawingResizeType: 0,
    PageShapeSplit: 1
  }) + '</PageSheet><Rel r:id="rId' + (t + 1) + '"/></Page>';
}
function Cx(e, t) {
  const n = {
    page: e,
    images: t,
    connections: /* @__PURE__ */ new Map(),
    links: [],
    nodes: new Map(e.shapes.map((l) => [l.id, l])),
    indices: new Map(e.shapes.map((l, c) => [l.id, c + 1])),
    nextId: e.shapes.length + e.connectors.length + 1
  }, o = e.connectors.map((l, c) => $x(l, e.shapes.length + c + 1, n));
  n.ports = new Map(
    [...n.connections].map(([l, c]) => [l, '<Section N="Connection">' + c.join("") + "</Section>"])
  );
  const s = (l) => wx(l, n.indices.get(l.id), n), i = e.shapes.filter(ln).map(s), a = e.shapes.filter((l) => !ln(l)).map(s);
  return xi + "<PageContents" + _c + "><Shapes>" + i.join("") + a.join("") + o.join("") + "</Shapes>" + (n.links.length ? "<Connects>" + n.links.join("") + "</Connects>" : "") + "</PageContents>";
}
class Mf extends Error {
}
function iu() {
  throw new Mf(d("Deze Visio-tekening is te groot. Exporteer als draw.io of splits het diagram."));
}
function Sx(e, t = /* @__PURE__ */ new Map()) {
  ns(e);
  const n = {};
  let o = je.expanded;
  function s(l, c) {
    const f = typeof c == "string" ? ml(c) : c;
    o -= f.length, (f.length > je.source || o < 0 || typeof c == "string" && (c.match(/</g)?.length || 0) > 16e4) && iu(), n[l] = f;
  }
  s("[Content_Types].xml", Mx(e)), s("_rels/.rels", Ai([[1, Pr + "/document", "visio/document.xml"]])), s("visio/document.xml", _x()), s("visio/_rels/document.xml.rels", Ai([[1, Pr + "/pages", "pages/pages.xml"]])), s("visio/pages/pages.xml", xi + "<Pages" + _c + ">" + e.map(zx).join("") + "</Pages>"), s(
    "visio/pages/_rels/pages.xml.rels",
    Ai(e.map((l, c) => [c + 1, Pr + "/page", "page" + (c + 1) + ".xml"]))
  );
  const i = /* @__PURE__ */ new Map();
  for (const [l, c] of t) {
    const f = i.size + 1;
    s("visio/media/icon" + f + ".png", c), i.set(l, f);
  }
  e.forEach((l, c) => {
    const f = "page" + (c + 1) + ".xml";
    s("visio/pages/" + f, Cx(l, i));
    const u = new Set(l.shapes.map((h) => i.get(jc(h))).filter(Boolean));
    u.size && s(
      "visio/pages/_rels/" + f + ".rels",
      Ai([...u].map((h) => [h, xf + "/image", "../media/icon" + h + ".png"]))
    );
  });
  const a = yk(n, { level: 4 });
  return a.length > je.source && iu(), a;
}
function _f(e) {
  return new Blob([xc(e)], { type: "application/xml;charset=utf-8" });
}
function zf(e, t = !0, n = 1) {
  const o = document.createElement("div"), { width: s, height: i } = e, a = Xt(
    "svg",
    {
      width: Math.round(s * n),
      height: Math.round(i * n),
      viewBox: `0 0 ${s} ${i}`,
      role: "img",
      content: t ? xc([e]) : null
    },
    [
      Xt("title", e.name),
      B2(e) ? Xt("metadata", Hl) : null,
      Xt("rect", { width: s, height: i, fill: "#fff" }),
      Xt(Fa, { page: e })
    ]
  );
  ea(a, o);
  const l = new XMLSerializer().serializeToString(o.firstElementChild);
  return ea(null, o), new Blob([l], { type: "image/svg+xml" });
}
function Ex(e) {
  const t = new TextEncoder().encode("tEXtCopyright\0" + Hl), n = new Uint8Array(t.length + 8), o = new DataView(n.buffer);
  o.setUint32(0, t.length - 4), n.set(t, 4);
  let s = -1;
  for (const i of t) {
    s ^= i;
    for (let a = 0; a < 8; a++) s = s >>> 1 ^ (s & 1 ? 3988292384 : 0);
  }
  return o.setUint32(t.length + 4, ~s), new Blob([e.slice(0, 33), n, e.slice(33)], { type: "image/png" });
}
async function Cf(e, t, n, o) {
  const s = URL.createObjectURL(e);
  try {
    const i = new Image();
    await new Promise((c, f) => {
      i.onload = c, i.onerror = f, i.src = s;
    });
    const a = document.createElement("canvas");
    a.width = Math.round(t), a.height = Math.round(n), a.getContext("2d").drawImage(i, 0, 0, a.width, a.height);
    const l = await new Promise((c) => a.toBlob(c, "image/png"));
    if (!l) throw Error(d("De afbeelding kan niet worden geëxporteerd."));
    return o ? Ex(l) : l;
  } finally {
    URL.revokeObjectURL(s);
  }
}
function Ox(e) {
  const t = Math.min(2, 4096 / e.width, 4096 / e.height);
  return Cf(zf(e, !1, t), e.width * t, e.height * t, B2(e));
}
async function jx(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const o of n.shapes) {
      if (!o.icon) continue;
      const s = jc(o);
      if (t.has(s)) continue;
      const i = new Blob([F2(o.icon, o.type !== "system", 144)], { type: "image/svg+xml" }), a = await Cf(i, 144, 144, vt.get(o.icon).brand);
      t.set(s, new Uint8Array(await a.arrayBuffer()));
    }
  return new Blob([Sx(e, t)], { type: "application/vnd.ms-visio.drawing" });
}
async function Lx(e, t, n) {
  const o = e.page, s = t.replace(/\.(?:drawio(?:\.svg)?|xml|vsdx|graphml)$/i, "").replace(/[/\\]/g, "-") || "Diagram", i = n === "svg" ? "drawio.svg" : n, l = await {
    drawio: () => _f(e.pages),
    vsdx: () => jx(e.pages),
    graphml: () => new Blob([Wk(o)], { type: "application/graphml+xml;charset=utf-8" }),
    svg: () => zf(o),
    png: () => Ox(o)
  }[n](), c = document.createElement("a");
  c.download = s + "." + i, c.href = URL.createObjectURL(l), c.click(), setTimeout(() => URL.revokeObjectURL(c.href), 3e4);
}
const rt = () => {
  throw Error(d("Ongeldige diagramopdracht of selectie."));
}, In = (e, t) => (n) => Number.isInteger(n) && n >= e && n <= t, ma = (e) => (t) => typeof t == "string" && t.length <= e && ds(t) === t, bl = (e) => typeof e == "string" && Mn.test(e), Sf = (e) => typeof e == "boolean", au = (e) => Array.isArray(e) && e.length <= je.perPage && e.every(yn) && new Set(e).size === e.length, Ef = {
  label: ma(je.label),
  stroke: bl,
  strokeWidth: In(1, 8),
  dashed: Sf
}, ru = {
  ...Ef,
  type: (e) => Kt.has(e),
  icon: (e) => e === "" || vt.has(e),
  detail: (e) => ma(120)(e) && !e.includes(`
`),
  x: In(0, je.side),
  y: In(0, je.side),
  w: In(Dn, je.side),
  h: In(Dn, je.side),
  fill: (e) => e === "none" || bl(e),
  color: bl,
  fontSize: In(8, 48),
  bold: Sf
}, lu = {
  ...Ef,
  bendX: (e) => e === null || In(0, je.side)(e),
  bendY: (e) => e === null || In(0, je.side)(e),
  from: yn,
  to: yn,
  route: (e) => ["orthogonal", "straight"].includes(e),
  arrows: (e) => ["none", "end", "both"].includes(e)
}, Ir = {
  read: { offset: In(0, je.perPage) },
  openPage: { id: yn },
  select: { ids: au },
  addShape: ru,
  addConnector: lu,
  updateShape: { id: yn, ...ru },
  updateConnector: { id: yn, ...lu },
  deleteSelection: { ids: au },
  undo: {},
  redo: {},
  addPage: { name: ma(100) },
  template: { name: ma(30) }
};
function Ax(e, t) {
  (!Object.hasOwn(Ir, e) || !t || typeof t != "object" || Array.isArray(t)) && rt(), [Object.prototype, null].includes(Object.getPrototypeOf(t)) || rt();
  for (const [n, o] of Object.entries(t))
    (!Object.hasOwn(Ir[e], n) || !Ir[e][n](o)) && rt();
}
function Tx(e, t) {
  (e.x + e.w > t.width || e.y + e.h > t.height) && rt();
}
function Of({ type: e, icon: t, detail: n }) {
  (t && !ro(e) || n && !us(e)) && rt(), e === "symbol" && t === "" && rt();
}
function Px(e, t) {
  t.type || rt(), Of(t);
  const n = { ...t };
  t.icon && t.label == null && (n.label = vt.get(t.icon).name);
  const o = Kt.get(t.type);
  return (t.w > e.page.width || t.h > e.page.height) && rt(), t.x != null && t.x + (t.w || o.w || 150) > e.page.width && rt(), t.y != null && t.y + (t.h || o.h || 70) > e.page.height && rt(), e.addShape(n.type, n);
}
function jf(e, t) {
  (e.bendX == null != (e.bendY == null) || e.bendX > t.width || e.bendY > t.height) && rt();
}
function cu(e, { id: t, ...n }, o) {
  const s = e.page, i = (o ? s.shapes : s.connectors).find((l) => l.id === t);
  (!i || !Object.keys(n).length) && rt(), o && n.type && n.type !== i.type && (ro(n.type) || (n.icon ??= ""), us(n.type) || (n.detail ??= ""), n.type === "symbol" && !i.icon && (n.icon ??= "server"));
  const a = { ...i, ...n };
  if (o)
    Tx(a, s), Of(a);
  else {
    jf(a, s);
    const l = new Set(s.shapes.map((c) => c.id));
    (a.from === a.to || !l.has(a.from) || !l.has(a.to)) && rt();
  }
  return e.update(n, [t]);
}
function Ix(e, t, n) {
  switch (t) {
    case "addPage":
      return n.name?.trim() || rt(), e.addPage(n.name.trim());
    case "template":
      return e.template(n.name);
    case "addShape":
      return Px(e, n);
    case "addConnector":
      return jf(n, e.page), e.connect(n.from, n.to, n);
    case "updateShape":
      return cu(e, n, !0);
    case "updateConnector":
      return cu(e, n, !1);
    case "deleteSelection": {
      const o = new Set(e.selection);
      return (!n.ids?.length || n.ids.length !== o.size || n.ids.some((s) => !o.has(s))) && rt(), e.remove();
    }
    case "undo":
    case "redo":
      return e.history(t === "redo");
    default:
      rt();
  }
}
function Lc(e, t = 0, n = null) {
  if (!e.ready) return { ready: !1 };
  const { id: o, name: s, width: i, height: a, shapes: l, connectors: c } = e.page, f = n ? e.selection.filter((v) => n.ids.has(v)) : e.selection, u = new Set(f), p = on(e.page).filter((v) => !n || n.ids.has(v.id)).sort((v, m) => Number(u.has(m.id)) - Number(u.has(v.id))).slice(t, t + 40);
  return {
    ready: !0,
    readOnly: !e.editable,
    page: { id: o, name: s, width: i, height: a },
    pages: e.pages.filter((v) => !n || n.pages.has(v.id)).map(({ id: v, name: m }) => ({ id: v, name: m })),
    shapeCount: l.length,
    connectorCount: c.length,
    selection: f.slice(0, 40),
    selectionCount: f.length,
    items: p.map((v) => ({
      ...v,
      label: v.label.slice(0, 160).toWellFormed(),
      labelTruncated: v.label.length > 160
    })),
    offset: t,
    truncated: t + p.length < l.length + c.length,
    canUndo: e.canUndo,
    canRedo: e.canRedo
  };
}
async function Dx(e, t, n = {}) {
  try {
    (!e.ready || typeof t != "string" || !t.startsWith("diagram.")) && rt();
    const o = t.slice(8);
    if (Ax(o, n), o === "read") return { ok: !0, ...Lc(e, n.offset) };
    if (o === "openPage")
      e.openPage(n.id) || rt();
    else if (o === "select") {
      const s = new Set(on(e.page).map((i) => i.id));
      (!n.ids || !n.ids.every((i) => s.has(i))) && rt(), e.select([...n.ids]);
    } else {
      if (!e.editable) throw Error(d("Dit diagram is alleen-lezen."));
      Ix(e, o, n) || rt();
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
function Lf(e) {
  const t = e.getBoundingClientRect(), n = Math.max(0, t.left), o = Math.max(0, t.top), s = Math.min(window.innerWidth, t.right), i = Math.min(window.innerHeight, t.bottom);
  return (a) => {
    const l = a.getBoundingClientRect();
    return Math.max(l.left, n) < Math.min(l.right, s) && Math.max(l.top, o) < Math.min(l.bottom, i);
  };
}
function Rx(e, t) {
  const n = /* @__PURE__ */ new Set(), o = t.querySelector(".od-viewport");
  if (!o || t.querySelector(".od-curtain")) return n;
  const s = Lf(o);
  for (const i of o.querySelectorAll(".od-sheet [data-item]")) {
    if (!s(i)) continue;
    const a = i.querySelector("text");
    a?.textContent && !s(a) || n.add(i.dataset.item);
  }
  for (const i of e.page.connectors)
    (!n.has(i.from) || !n.has(i.to)) && n.delete(i.id);
  return n;
}
function Af(e, t) {
  return !!(t?.busy || e?.querySelector('.od-inspector :is(input:not([type="search"]),select,textarea):focus:not([readonly]):enabled'));
}
function Nx(e, t, n) {
  if (!e.ready || !t?.isConnected || !t.getClientRects().length) return { ready: !1 };
  const o = t.querySelector(".od-tabs");
  if (!o) return { ready: !1 };
  const s = Lf(o), i = new Set([...o.querySelectorAll("[data-page]")].filter(s).map((c) => c.dataset.page)), a = Af(t, n), l = a ? /* @__PURE__ */ new Set() : Rx(e, t);
  return { ...Lc(e, 0, { ids: l, pages: i }), pending: a };
}
function Bx(e, t) {
  const n = /* @__PURE__ */ Ne([qn()]), o = /* @__PURE__ */ F(0), s = /* @__PURE__ */ Ne([]), i = U(() => n.value[o.value]), a = U(() => {
    const he = new Set(s.value);
    return on(i.value).filter((xe) => he.has(xe.id));
  }), l = U(() => a.value.length === 1 ? a.value[0] : null), c = /* @__PURE__ */ F(!1), f = U(() => c.value && e.active && !e.readOnly), u = /* @__PURE__ */ Ne([]), h = /* @__PURE__ */ Ne([]), p = U(() => f.value && !!u.value.length), v = U(() => f.value && !!h.value.length), m = /* @__PURE__ */ F(""), y = /* @__PURE__ */ F("select"), w = /* @__PURE__ */ F(!0);
  let k = n.value, x = "", _ = null, C = 0;
  function O(he) {
    ns(he.pages), k = n.value = he.pages, he.converted && t("converted"), c.value = !0, t("ready");
  }
  function S() {
    k = n.value, x = "";
  }
  function j(he) {
    s.value = he, x = "";
  }
  function B() {
    return { pages: n.value, index: o.value, selection: s.value };
  }
  function A(he) {
    n.value = he.pages, o.value = he.index, j(he.selection), m.value = "", y.value = "select", t("dirty", n.value !== k);
  }
  function N(he, xe = s.value, X = "", ue = o.value) {
    if (!f.value) return !1;
    try {
      ns(he);
    } catch (ve) {
      return m.value = ve.message, !1;
    }
    return (!X || x !== X) && (u.value = [...u.value.slice(-59), B()]), h.value = [], A({ pages: he, index: ue, selection: xe }), x = X, !0;
  }
  function q(he, xe, X) {
    return i.value === he ? !1 : N(n.value.with(o.value, he), xe, X);
  }
  function I(he = !1) {
    const [xe, X] = he ? [h, u] : [u, h];
    return !f.value || !xe.value.length ? !1 : (X.value = [...X.value, B()], A(xe.value.at(-1)), xe.value = xe.value.slice(0, -1), !0);
  }
  function H(he) {
    const xe = n.value.findIndex((X) => X.id === he);
    return xe < 0 ? !1 : (o.value = xe, y.value = "select", j([]), !0);
  }
  function R(he) {
    const xe = n.value.length + 1, X = qn(wo(n.value, "p"), he || d("Pagina {number}", { number: xe }));
    return N([...n.value, X], [], "", xe - 1);
  }
  function T() {
    const he = d("Kopie van {name}", { name: i.value.name }).slice(0, 100).toWellFormed(), xe = { ...i.value, id: wo(n.value, "p"), name: he };
    return N(n.value.toSpliced(o.value + 1, 0, xe), [], "", o.value + 1);
  }
  function D() {
    const he = Ao(a.value.filter((E) => E.type));
    if (!he) return !1;
    const xe = Math.max(0, he.x - 20), X = Math.max(0, he.y - 62), ue = Math.min(i.value.width, he.x + he.w + 20) - xe, ve = Math.min(i.value.height, he.y + he.h + 20) - X, z = fs(wo(on(i.value), "s"), "zone", { x: xe, y: X, w: ue, h: ve });
    return q({ ...i.value, shapes: [z, ...i.value.shapes] }, [z.id]);
  }
  function G() {
    if (n.value.length === 1) return !1;
    const he = n.value.filter((xe, X) => X !== o.value);
    return N(he, [], "", Math.min(o.value, he.length - 1));
  }
  function ne(he, xe, X) {
    const ue = O3(i.value, he, xe, X);
    return q({ ...i.value, shapes: [...i.value.shapes, ue] }, [ue.id]);
  }
  function ae(he, xe, X) {
    const ue = (z) => i.value.shapes.some((E) => E.id === z);
    if (!ue(he) || !ue(xe) || he === xe) return !1;
    const ve = li(wo(on(i.value), "c"), he, xe, X);
    return q({ ...i.value, connectors: [...i.value.connectors, ve] }, [ve.id]);
  }
  function te(he, xe = s.value, X = "") {
    return q(Zr(i.value, xe, he), xe, X);
  }
  function W(he, xe) {
    const X = ds(xe).slice(0, 1024).toWellFormed();
    return X !== he.label && te({ label: X }, [he.id], "label-" + he.id);
  }
  function le() {
    _ = k1(i.value, s.value), C = 0;
  }
  function be(he = !1) {
    const xe = he ? k1(i.value, s.value) : _;
    if (!xe?.shapes.length) return !1;
    const X = L3(i.value, xe, he ? 30 : 30 * ++C);
    return q(X.page, X.selection);
  }
  function ce() {
    return !!s.value.length && q(j3(i.value, s.value), []);
  }
  function fe(he) {
    if (!a.value.some((X) => X.type)) return !1;
    const xe = K2(i.value, W2(i.value, s.value), he, !1);
    return q(xe.page, s.value, "nudge");
  }
  return Ll({
    pages: n,
    index: o,
    page: i,
    selection: s,
    selected: a,
    single: l,
    ready: c,
    editable: f,
    notice: m,
    tool: y,
    grid: w,
    canUndo: p,
    canRedo: v,
    initialize: O,
    saved: S,
    select: j,
    replace: q,
    history: I,
    openPage: H,
    addPage: R,
    removePage: G,
    duplicatePage: T,
    frame: D,
    addShape: ne,
    connect: ae,
    update: te,
    label: W,
    copy: le,
    paste: be,
    remove: ce,
    nudge: fe,
    arrange: (he) => q(q3(i.value, s.value, he)),
    template: (he) => q(Kl(i.value, he), [])
  });
}
function Vx(e, t) {
  const n = t.shiftKey ? 10 : 1, o = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
  if (!Object.hasOwn(o, t.key) || !e.selected.some((a) => a.type)) return !1;
  const [s, i] = o[t.key];
  return e.nudge({ x: s, y: i }), !0;
}
function Fx(e, t, n) {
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
function qx(e, t, n) {
  if (n.defaultPrevented || n.isComposing || n.target.closest("input,textarea,select,[contenteditable]"))
    return;
  const o = n.key.toLowerCase();
  if (o === "escape") {
    t.cancel(), e.tool = "select", e.select([]);
    return;
  }
  if (!n.altKey) {
    if (n.ctrlKey || n.metaKey) {
      Fx(e, n, o);
      return;
    }
    if (!n.target.closest("button")) {
      if (o === "[" || o === "]") K9(e, o === "[" ? -1 : 1);
      else if (o === "0") t.fit();
      else if (o === "+" || o === "=") t.zoomBy(1.2);
      else if (o === "-") t.zoomBy(1 / 1.2);
      else if (e.editable) {
        if (o === "enter" || o === "f2") t.edit();
        else if (o === "delete" || o === "backspace") e.remove();
        else if (o === "c") e.tool = "connect";
        else if (o === "v") e.tool = "select";
        else if (!Vx(e, n)) return;
      } else return;
      n.preventDefault();
    }
  }
}
const Hx = ["aria-label"], Ux = { class: "od-body" }, Kx = ["aria-label"], Wx = { class: "od-stage" }, Gx = {
  key: 1,
  class: "od-notice",
  role: "alert"
}, Xx = { class: "od-foot" }, Zx = ["aria-label"], Yx = ["data-page", "aria-current", "title", "onClick"], Jx = {
  class: "od-summary",
  role: "status"
}, Qx = { class: "od-zoom" }, e$ = {
  key: 1,
  role: "status",
  class: "od-loading"
}, t$ = /* @__PURE__ */ Object.assign({ name: "DiagramEditor" }, {
  __name: "Diagrams",
  props: {
    active: Boolean,
    source: { type: Blob, default: null },
    filename: { type: String, default: "Diagram.drawio" },
    readOnly: Boolean
  },
  emits: ["ready", "error", "dirty", "converted"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, i = Bx(o, s), a = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(!0), f = /* @__PURE__ */ F(!0), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(""), v = U(
      () => i.editable && !i.page.shapes.length && h.value !== i.page.id
    ), m = U(() => i.tool === "connect" ? i.single?.type ? d("Kies een doelvorm") : d("Kies een beginvorm") : i.selection.length ? d("{number} geselecteerd", { number: i.selection.length }) : d("{shapes} vormen · {links} verbindingen", {
      shapes: i.page.shapes.length,
      links: i.page.connectors.length
    }));
    let y, w = !1, k = "";
    function x(q) {
      if (q < 1) return;
      const I = q < 760 ? "narrow" : q < 1110 ? "medium" : "wide";
      I !== k && (k = I, u.value = k === "narrow", c.value = !u.value, f.value = k === "wide");
    }
    function _() {
      c.value = !c.value, c.value && k !== "wide" && (f.value = !1);
    }
    function C() {
      f.value = !f.value, f.value && k !== "wide" && (c.value = !1);
    }
    function O() {
      c.value = f.value = !1;
    }
    function S() {
      u.value && O(), l.value?.focus();
    }
    function j(q, I) {
      const H = vt.has(I) ? { icon: I, label: vt.get(I).name } : {};
      i.addShape(q, H, l.value?.center()), S();
    }
    function B(q) {
      q ? i.template(q) : h.value = i.page.id, S();
    }
    async function A(q) {
      try {
        await Lx(i, o.filename, q);
      } catch (I) {
        i.notice = I instanceof Mf ? I.message : d("Het diagram kan niet worden geëxporteerd.");
      }
    }
    function N(q) {
      !o.active || !l.value || (u.value && q.key === "Escape" && O(), qx(i, l.value, q));
    }
    return _e(
      () => o.active,
      (q) => {
        q || l.value?.cancel();
      }
    ), _e(
      () => i.page.id,
      async () => {
        await yt(), a.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    ), ct(async () => {
      y = new ResizeObserver(([q]) => x(q.contentRect.width)), y.observe(a.value), x(a.value.clientWidth);
      try {
        const q = await fx(o.source, o.filename);
        w || i.initialize(q);
      } catch (q) {
        if (w) return;
        p.value = q instanceof Go ? q.message : d("Kan dit diagram niet openen. Controleer het bestandsformaat, de grootte en de inhoud."), s("error", p.value);
      }
    }), st(() => {
      w = !0, y?.disconnect();
    }), t({
      async serialize() {
        if (!i.ready) throw Error(d("Het diagram is nog niet klaar."));
        return _f(i.pages);
      },
      saved: i.saved,
      context: () => o.active ? Lc(i) : { ready: !1 },
      visibleContext: () => o.active ? Nx(i, a.value, l.value) : { ready: !1 },
      async execute(q, I) {
        return o.active ? Af(a.value, l.value) ? { ok: !1, error: d("Rond de huidige bewerking eerst af.") } : Dx(i, q, I) : { ok: !1, error: d("Dit diagram is niet actief.") };
      }
    }), (q, I) => (g(), $("section", {
      ref_key: "root",
      ref: a,
      class: "os-diagrams",
      "aria-label": r(d)("Diagrameditor"),
      onKeydown: N
    }, [
      r(i).ready ? (g(), $(Z, { key: 0 }, [
        P(F9, {
          editor: r(i),
          shelf: c.value,
          panel: f.value,
          onShelf: _,
          onPanel: C,
          onFocus: S,
          onDownload: A,
          onFit: I[0] || (I[0] = (H) => l.value?.fit())
        }, null, 8, ["editor", "shelf", "panel"]),
        b("div", Ux, [
          u.value && (c.value && r(i).editable || f.value) ? (g(), $("button", {
            key: 0,
            class: "od-curtain",
            "aria-label": r(d)("Zijpanelen sluiten"),
            onClick: O
          }, null, 8, Kx)) : L("", !0),
          c.value && r(i).editable ? (g(), se(hb, {
            key: 1,
            editor: r(i),
            onInsert: j,
            onClose: I[1] || (I[1] = (H) => c.value = !1)
          }, null, 8, ["editor"])) : L("", !0),
          b("div", Wx, [
            P(Uw, {
              ref_key: "canvas",
              ref: l,
              editor: r(i)
            }, null, 8, ["editor"]),
            v.value ? (g(), se(Jw, {
              key: 0,
              onChoose: B,
              onDismiss: I[2] || (I[2] = (H) => B())
            })) : L("", !0),
            r(i).notice ? (g(), $("div", Gx, [
              re(M(r(i).notice), 1),
              P(Ge, {
                icon: r(_t),
                name: r(d)("Sluiten"),
                onClick: I[3] || (I[3] = (H) => r(i).notice = "")
              }, null, 8, ["icon", "name"])
            ])) : L("", !0)
          ]),
          f.value ? (g(), se($w, {
            key: 2,
            editor: r(i),
            onClose: I[4] || (I[4] = (H) => f.value = !1)
          }, null, 8, ["editor"])) : L("", !0)
        ]),
        b("div", Xx, [
          b("div", {
            class: "od-tabs",
            role: "group",
            "aria-label": r(d)("Pagina’s")
          }, [
            (g(!0), $(Z, null, ye(r(i).pages, (H) => (g(), $("button", {
              key: H.id,
              "data-page": H.id,
              "aria-current": H.id === r(i).page.id ? "page" : null,
              title: H.name,
              onClick: (R) => r(i).openPage(H.id)
            }, [
              b("span", null, M(H.name), 1)
            ], 8, Yx))), 128))
          ], 8, Zx),
          r(i).editable ? (g(), se(Ge, {
            key: 0,
            icon: r(uo),
            name: r(d)("Pagina toevoegen"),
            onClick: I[5] || (I[5] = (H) => r(i).addPage())
          }, null, 8, ["icon", "name"])) : L("", !0),
          b("div", Jx, M(m.value), 1),
          b("div", Qx, [
            r(i).selected.some((H) => H.type) ? (g(), se(Ge, {
              key: 0,
              icon: r(dc),
              name: r(d)("Inzoomen op selectie"),
              onClick: I[6] || (I[6] = (H) => l.value.zoomSelection())
            }, null, 8, ["icon", "name"])) : L("", !0),
            P(Ge, {
              icon: r(da),
              name: r(d)("Uitzoomen"),
              disabled: l.value?.zoom <= 0.02,
              onClick: I[7] || (I[7] = (H) => l.value.zoomBy(1 / 1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            b("output", null, M(Math.round((l.value?.zoom || 1) * 100)) + "%", 1),
            P(Ge, {
              icon: r(uo),
              name: r(d)("Inzoomen"),
              disabled: l.value?.zoom >= 4,
              onClick: I[8] || (I[8] = (H) => l.value.zoomBy(1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            P(Ge, {
              icon: r(yd),
              name: r(d)("Pagina passend maken"),
              "aria-pressed": l.value?.fitted,
              onClick: I[9] || (I[9] = (H) => l.value.fit())
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ])
      ], 64)) : (g(), $("p", e$, M(p.value || r(d)("Diagram laden…")), 1))
    ], 40, Hx));
  }
}), Je = (e, t, n) => Math.min(n, Math.max(t, e));
function Tf({ width: e, height: t }) {
  return { x: 0, y: 0, width: e, height: t };
}
function ls([e, t, n, o, s, i], [a, l, c, f, u, h]) {
  return [e * a + n * l, t * a + o * l, e * c + n * f, t * c + o * f, e * u + n * h + s, t * u + o * h + i];
}
function Pf(e, t) {
  const [n, o, s, i, a, l] = ls(e, t.matrix), c = a + n * t.width + s * t.height, f = l + o * t.width + i * t.height, u = Math.floor(Math.min(a, c)), h = Math.floor(Math.min(l, f));
  return [u, h, Math.ceil(Math.max(a, c)) - u, Math.ceil(Math.max(l, f)) - h];
}
function ga(e, t, n, o) {
  const s = e.layers.map((i) => ({ ...i, matrix: ls(t, i.matrix) }));
  return { ...e, matrix: ls(t, e.matrix), layers: s, width: n, height: o };
}
function n$(e, t) {
  const { width: n, height: o } = e;
  return t === 180 ? ga(e, [-1, 0, 0, -1, n, o], n, o) : ga(e, t === 90 ? [0, 1, -1, 0, o, 0] : [0, -1, 1, 0, 0, n], o, n);
}
function o$(e, t) {
  const { width: n, height: o } = e;
  return ga(e, t === "horizontal" ? [-1, 0, 0, 1, n, 0] : [1, 0, 0, -1, 0, o], n, o);
}
function gs(e, t, n) {
  return n ? e > t * n ? { width: Math.max(1, Math.round(t * n)), height: t } : { width: e, height: Math.max(1, Math.round(e / n)) } : { width: e, height: t };
}
function If(e, t) {
  const { width: n, height: o } = gs(e.width, e.height, t);
  return { x: Math.floor((e.width - n) / 2), y: Math.floor((e.height - o) / 2), width: n, height: o };
}
function ya(e, t, n, o) {
  return {
    ...e,
    x: Je(Math.round(e.x + n), 0, t.width - e.width),
    y: Je(Math.round(e.y + o), 0, t.height - e.height)
  };
}
function s$(e, t, n, o, s) {
  if (n === "x" || n === "y")
    return ya(e, t, n === "x" ? o - e.x : 0, n === "y" ? o - e.y : 0);
  const i = t.width - e.x, a = t.height - e.y;
  let l = n === "width" ? Je(o, 1, i) : e.width, c = n === "height" ? Je(o, 1, a) : e.height;
  return s && (n === "width" ? c = a : l = i), { ...e, ...gs(l, c, s) };
}
function i$(e, t, n, o) {
  const s = Je(Math.round(t.x), 0, n.width) - e.x, i = Je(Math.round(t.y), 0, n.height) - e.y, { width: a, height: l } = gs(Math.max(1, Math.abs(s)), Math.max(1, Math.abs(i)), o);
  return ya({ x: e.x, y: e.y, width: a, height: l }, n, s < 0 ? -a : 0, i < 0 ? -l : 0);
}
const Ac = { exposure: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0 }, wl = ["original", "vivid", "warm", "cool", "mono", "fade"], uu = 80, Df = 120, a$ = 60;
function r$({ width: e, height: t }) {
  return { width: e, height: t, matrix: [1, 0, 0, 1, 0, 0], adjustments: { ...Ac }, filter: "original", layers: [] };
}
function ni(e) {
  return e.filter !== "original" || Object.values(e.adjustments).some(Boolean);
}
function Rt(e) {
  if (!e) throw new Error(d("Ongeldige fotobewerking. Controleer de waarden en afmetingen."));
}
function Rn(e, t, n) {
  return Number.isInteger(e) && e >= t && e <= n;
}
function Xo(e, t, n = []) {
  Rt(t.every((o) => Object.hasOwn(e, o))), Rt(Object.keys(e).every((o) => t.includes(o) || n.includes(o)));
}
function du(e, t) {
  Xo(t, ["x", "y", "width", "height"]);
  const { x: n, y: o, width: s, height: i } = t;
  return Rt(Rn(s, 1, e.width) && Rn(i, 1, e.height)), Rt(Rn(n, 0, e.width - s) && Rn(o, 0, e.height - i)), { x: n, y: o, width: s, height: i };
}
function Rf(e, t) {
  if (e.layers.length >= uu)
    throw new Error(d("Je kunt maximaal {count} teksten en afschermingen toevoegen.", { count: uu }));
  return { ...e, layers: [...e.layers, t] };
}
function Nf(e, t) {
  Xo(t, ["x", "y", "text", "size"], ["color", "opacity"]);
  const { x: n, y: o, text: s, size: i, color: a = "#ffffff", opacity: l = 100 } = t;
  return Rt(typeof s == "string" && s.length <= Df && s.trim()), Rt(!/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(s)), Rt(Rn(i, 1, Math.min(e.height, 2048)) && Rn(l, 1, 100)), Rt(Rn(n, 0, e.width - 1) && Rn(o, 0, e.height - i)), Rt(a === "#ffffff" || a === "#000000"), Rf(e, {
    kind: "text",
    text: s,
    size: i,
    color: a,
    opacity: l,
    maxWidth: e.width - n,
    matrix: [1, 0, 0, 1, n, o]
  });
}
function Bf({ x: e, y: t, width: n, height: o }) {
  return { kind: "mask", width: n, height: o, matrix: [1, 0, 0, 1, e, t] };
}
function l$(e, t, n) {
  switch (t) {
    case "photo.adjust": {
      const o = Object.keys(n);
      return Rt(o.length && o.every((s) => Object.hasOwn(Ac, s) && Rn(n[s], -100, 100))), { ...e, adjustments: { ...e.adjustments, ...n } };
    }
    case "photo.filter":
      return Xo(n, ["name"]), Rt(wl.includes(n.name)), { ...e, filter: n.name };
    case "photo.rotate":
      return Xo(n, ["degrees"]), Rt([-90, 90, 180].includes(n.degrees)), n$(e, n.degrees);
    case "photo.flip":
      return Xo(n, ["axis"]), Rt(["horizontal", "vertical"].includes(n.axis)), o$(e, n.axis);
    case "photo.crop": {
      const { x: o, y: s, width: i, height: a } = du(e, n);
      return ga(e, [1, 0, 0, 1, -o, -s], i, a);
    }
    case "photo.redact":
      return Rf(e, Bf(du(e, n)));
    case "photo.text":
      return Nf(e, n);
    default:
      throw new Error(d("Onbekende fotobewerking."));
  }
}
function Ti(e, t) {
  return e === t || JSON.stringify(e) === JSON.stringify(t);
}
function c$(e) {
  const t = r$(e);
  let n = t, o = t, s = null;
  const i = [], a = [], l = () => {
    s = null;
  }, c = () => {
    l(), o = n;
  };
  function f(h, p = {}, v = null) {
    if (Rt(p && typeof p == "object" && [Object.prototype, null].includes(Object.getPrototypeOf(p))), ["photo.undo", "photo.redo", "photo.reset"].includes(h) && Xo(p, []), h === "photo.undo" || h === "photo.redo") {
      l();
      const [y, w] = h === "photo.undo" ? [i, a] : [a, i];
      return y.length ? (w.push(n), n = y.pop(), !0) : !1;
    }
    const m = h === "photo.reset" ? t : l$(n, h, p);
    return Ti(n, m) ? !1 : ((!v || v !== s) && (i.push(n), i.length > a$ && i.shift()), s = v, n = m, a.length = 0, v && Ti(n, i.at(-1)) && (i.pop(), l()), !0);
  }
  function u() {
    return {
      canUndo: !!i.length,
      canRedo: !!a.length,
      changed: !Ti(n, t),
      dirty: !Ti(n, o)
    };
  }
  return {
    commit: f,
    saved: c,
    status: u,
    end: l,
    get current() {
      return n;
    }
  };
}
const Vf = 32 * 1024 * 1024, u$ = 24e6, fu = 8192, Tc = 16384;
function Ke(e) {
  if (!e) throw new Error(d("Kies een geldige JPEG-, PNG- of WebP-afbeelding."));
}
function kl(e) {
  if (!e) throw new Error(d("Animaties worden niet ondersteund. Kies een stilstaande foto."));
}
function oi(e, t) {
  if (Ke(e > 0 && t > 0), e > fu || t > fu || e * t > u$)
    throw new Error(d("Gebruik een foto van maximaal 24 megapixel en maximaal 8192 pixels per zijde."));
  return { width: e, height: t };
}
function si(e, t) {
  return String.fromCharCode(
    e.getUint8(t),
    e.getUint8(t + 1),
    e.getUint8(t + 2),
    e.getUint8(t + 3)
  );
}
function d$(e) {
  Ke(e.getUint32(4) === 218765834 && e.getUint32(8) === 13 && si(e, 12) === "IHDR");
  const t = oi(e.getUint32(16), e.getUint32(20));
  let n = 33, o = !1;
  for (let s = 0; s < Tc && n + 12 <= e.byteLength; s++) {
    const i = e.getUint32(n), a = si(e, n + 4);
    if (n += i + 12, Ke(n <= e.byteLength && a !== "IHDR"), kl(!["acTL", "fcTL", "fdAT"].includes(a)), a === "IDAT" && (o = !0), a === "IEND")
      return Ke(o && !i && n === e.byteLength), t;
  }
  Ke(!1);
}
function f$(e, t) {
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
function h$(e) {
  const t = new Uint8Array(e.buffer);
  let n = 2, o, s = !1;
  for (let i = 0; i < Tc && n + 2 <= e.byteLength; i++) {
    for (Ke(e.getUint8(n++) === 255); n < e.byteLength && e.getUint8(n) === 255; ) n++;
    Ke(n < e.byteLength);
    const a = e.getUint8(n++);
    if (a === 217)
      return Ke(s && o), o;
    Ke(n + 2 <= e.byteLength && a !== 216);
    const l = e.getUint16(n);
    if (Ke(l >= 2 && n + l <= e.byteLength), a >= 192 && a <= 195 && (Ke(!o && l >= 8), o = oi(e.getUint16(n + 5), e.getUint16(n + 3)), Ke(l === 8 + 3 * e.getUint8(n + 7) && l > 8)), a === 218) {
      Ke(o && l >= 8 && l === 6 + 2 * e.getUint8(n + 2));
      const c = f$(t, n + l);
      Ke(c > n + l), s = !0, n = c;
    } else
      n += l;
  }
  Ke(!1);
}
function p$(e, t, n, o) {
  if (o === "VP8L") {
    Ke(n >= 5 && e.getUint8(t) === 47);
    const s = e.getUint32(t + 1, !0);
    return oi((s & 16383) + 1, (s >>> 14 & 16383) + 1);
  }
  return Ke(n >= 10 && (e.getUint32(t + 2) & 16777215) === 10289450), oi(e.getUint16(t + 6, !0) & 16383, e.getUint16(t + 8, !0) & 16383);
}
function v$(e) {
  Ke(si(e, 8) === "WEBP" && e.getUint32(4, !0) === e.byteLength - 8);
  let t = 12, n, o;
  for (let s = 0; s < Tc && t + 8 <= e.byteLength; s++) {
    const i = si(e, t), a = e.getUint32(t + 4, !0);
    if (t += 8, Ke(t + a <= e.byteLength), kl(i !== "ANIM" && i !== "ANMF"), i === "VP8X") {
      Ke(a === 10 && !n && !o), kl(!(e.getUint8(t) & 2));
      const l = e.getUint32(t + 4, !0) & 16777215, c = e.getUint32(t + 6, !0) >>> 8;
      n = oi(l + 1, c + 1);
    }
    (i === "VP8 " || i === "VP8L") && (Ke(!o), o = p$(e, t, a, i)), t += a + a % 2;
  }
  return Ke(o && t === e.byteLength), Ke(!n || o.width === n.width && o.height === n.height), o;
}
function m$(e) {
  if (e.byteLength > Vf) throw new Error(d("Kies een foto van maximaal 32 MiB."));
  Ke(e.byteLength >= 24);
  const t = new DataView(e);
  return t.getUint32(0) === 2303741511 ? { ...d$(t), type: "image/png" } : t.getUint16(0) === 65496 ? { ...h$(t), type: "image/jpeg" } : (Ke(si(t, 0) === "RIFF"), { ...v$(t), type: "image/webp" });
}
async function g$(e) {
  if (e.size > Vf) throw new Error(d("Kies een foto van maximaal 32 MiB."));
  const t = await e.arrayBuffer(), { width: n, height: o, type: s } = m$(t);
  let i;
  try {
    i = await createImageBitmap(new Blob([t], { type: s }), { imageOrientation: "from-image" });
  } catch {
    throw new Error(d("De browser kan deze afbeelding niet openen. Probeer een andere foto."));
  }
  const a = i.width === n && i.height === o, l = i.width === o && i.height === n;
  return !a && !l && (i.close(), Ke(!1)), i;
}
const y$ = {
  original: {},
  vivid: { contrast: 16, saturation: 22 },
  warm: { warmth: 60, saturation: 8, shadows: 12 },
  cool: { warmth: -55, contrast: 6, highlights: 12 },
  mono: { contrast: 16, saturation: -100 },
  fade: { shadows: 40, highlights: -32, saturation: -22, warmth: 18 }
};
function Ff({ filter: e, adjustments: t }) {
  const n = y$[e], o = (h) => t[h] + (n[h] || 0), s = Math.pow(2, t.exposure / 50), i = Math.pow(2, o("contrast") / 80), a = o("highlights") * 0.85, l = o("shadows") * 0.85, c = e === "mono" ? 0 : Math.max(0, 1 + o("saturation") / 100), f = c === 0 ? 0 : o("warmth") * 0.26, u = new Float32Array(256);
  for (let h = 0; h < 256; h++) {
    const p = Math.min(1, h * s / 255), v = l * (1 - p) ** 3 + a * p ** 3;
    u[h] = (h * s - 127.5) * i + 127.5 + v;
  }
  return (h) => {
    for (let p = 0; p < h.length; p += 4) {
      const v = u[h[p]] + f, m = u[h[p + 1]] + f * 0.12, y = u[h[p + 2]] - f, w = (0.2126 * v + 0.7152 * m + 0.0722 * y) * (1 - c);
      h[p] = w + v * c, h[p + 1] = w + m * c, h[p + 2] = w + y * c;
    }
  };
}
function ba(e, t, n) {
  e.width = t, e.height = n;
  const o = e.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function wa(e, t, n, o, s = !0) {
  e.setTransform(...ls(o, n.matrix)), e.imageSmoothingEnabled = s && (o[0] < 1 || o[3] < 1), e.imageSmoothingQuality = "high", e.drawImage(t, 0, 0);
}
function b$(e, t) {
  e.globalAlpha = t.opacity / 100, e.font = "600 " + t.size + "px sans-serif", e.textAlign = "left", e.textBaseline = "middle", e.lineJoin = "round", e.lineWidth = t.size * 0.065, e.strokeStyle = t.color === "#ffffff" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)", e.strokeText(t.text, 0, t.size / 2, t.maxWidth), e.fillStyle = t.color, e.fillText(t.text, 0, t.size / 2, t.maxWidth), e.globalAlpha = 1;
}
function qf(e, t, n) {
  for (const o of t.layers)
    o.kind === "text" && (e.setTransform(...ls(n, o.matrix)), b$(e, o));
  xl(e, t, n);
}
function xl(e, t, n) {
  e.resetTransform(), e.fillStyle = "#000";
  for (const o of t.layers)
    o.kind === "mask" && e.fillRect(...Pf(n, o));
}
function w$(e, t, n, o) {
  const { width: s, height: i } = e.canvas, a = Math.min(4, Math.sqrt(2e6 / (s * i)), 4096 / Math.max(s, i)), l = Math.min(Math.floor(a), Math.ceil(1 / Math.min(o[0], o[3])));
  if (l <= 1) {
    wa(e, t, n, o, !1), xl(e, n, o);
    return;
  }
  const c = document.createElement("canvas");
  try {
    const f = ba(c, s * l, i * l), u = o.map((h) => h * l);
    wa(f, t, n, u, !1), xl(f, n, u), e.imageSmoothingQuality = "high", e.drawImage(c, 0, 0, s, i);
  } finally {
    c.width = 0;
  }
}
function k$(e, t, n, o) {
  const s = e.getImageData(0, n, e.canvas.width, o);
  t(s.data), e.putImageData(s, 0, n);
}
function ka() {
  let e = null;
  return (t, n, o, s, i = !1) => {
    const { width: a, height: l, area: c = Tf(o) } = s, f = a / c.width, u = l / c.height, h = [f, 0, 0, u, -c.x * f, -c.y * u], p = o.layers.filter((w) => w.kind === "mask"), v = JSON.stringify([a, l, h, o.matrix, p]), m = ba(t, a, l), y = !i && ni(o);
    if (e?.image === n && e.key === v)
      e.output.data.set(e.original);
    else if (e = null, p.length ? w$(m, n, o, h) : wa(m, n, o, h), y) {
      const w = m.getImageData(0, 0, a, l);
      e = { image: n, key: v, output: w, original: w.data.slice() };
    }
    return e && (y && Ff(o)(e.output.data), m.putImageData(e.output, 0, 0)), qf(m, o, h), m;
  };
}
function x$(e, t, n) {
  return new Promise((o, s) => {
    e.toBlob(
      (i) => {
        !i || i.type !== t ? s(new Error(d("Dit formaat kon niet worden geëxporteerd. Probeer PNG."))) : o(i);
      },
      t,
      n
    );
  });
}
async function $$(e, t) {
  if (!ni(t)) return;
  const n = Ff(t), o = Math.max(1, Math.floor(262144 / t.width));
  let s = performance.now();
  for (let i = 0; i < t.height; i += o)
    k$(e, n, i, Math.min(o, t.height - i)), performance.now() - s > 24 && (await new Promise((a) => setTimeout(a, 0)), s = performance.now());
}
async function M$(e, t, n = {}) {
  const { type: o = "image/png", quality: s = 0.92, width: i = t.width, height: a = t.height } = n;
  if (!["image/png", "image/jpeg", "image/webp"].includes(o) || !Number.isInteger(i) || !Number.isInteger(a) || i < 1 || a < 1 || i > t.width || a > t.height || !Number.isFinite(s) || s < 0.1 || s > 1)
    throw new Error(d("Ongeldige exportinstellingen."));
  const l = document.createElement("canvas");
  let c = l;
  try {
    let f = ba(l, t.width, t.height);
    const u = [1, 0, 0, 1, 0, 0];
    if (wa(f, e, t, u), await $$(f, t), qf(f, t, u), f.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
    if ((i !== t.width || a !== t.height) && (c = document.createElement("canvas"), f = ba(c, i, a), f.imageSmoothingQuality = "high", f.drawImage(l, 0, 0, i, a), l.width = 0), o === "image/jpeg" && (f.globalCompositeOperation = "destination-over", f.fillStyle = "#fff", f.fillRect(0, 0, i, a)), f.isContextLost?.()) throw new Error(d("Te weinig geheugen voor deze afbeelding."));
    return await x$(c, o, s);
  } finally {
    l.width = 0, c.width = 0;
  }
}
function Hf(e, t) {
  const { width: n, height: o } = gs(
    Math.min(224, t.width),
    Math.min(224, t.height),
    t.width / t.height
  ), s = [n / t.width, 0, 0, o / t.height, 0, 0], i = document.createElement("canvas");
  try {
    i.width = n, i.height = o;
    const a = i.getContext("2d", { willReadFrequently: !0 });
    a.imageSmoothingEnabled = !1, a.setTransform(...ls(s, t.matrix)), a.drawImage(e, 0, 0), a.resetTransform();
    for (const l of t.layers)
      l.kind === "mask" && a.clearRect(...Pf(s, l));
    return a.getImageData(0, 0, n, o).data;
  } finally {
    i.width = 0;
  }
}
function Pi(e, t) {
  let n = 0;
  for (let o = 0; o < e.length; o++)
    if (n += e[o], n >= t) return o;
  return 255;
}
function Uf(e) {
  const t = new Uint32Array(256), n = new Uint32Array(256);
  let o = 0;
  for (let w = 0; w < e.length; w += 4) {
    if (e[w + 3] < 128) continue;
    const k = e[w], x = e[w + 1], _ = e[w + 2];
    t[Math.round(k * 0.2126 + x * 0.7152 + _ * 0.0722)]++, n[Math.max(k, x, _)]++, o++;
  }
  if (!o) return null;
  const s = Pi(t, o * 0.04), i = Pi(t, o * 0.5), a = Pi(t, o * 0.96);
  if (a < 4 || s > 251) return null;
  const l = Pi(n, o * 0.985), c = (s + 2 * i + a) / 4, f = (Je(c, 110, 142) / c) ** 0.72, u = Math.round(50 * Math.log2(Math.min(1.7, f, 270 / l))), h = 2 ** (u / 50), p = Math.round(Je((176 - (a - s) * h) * 0.14, 0, 16)), v = (w) => (w * h - 127.5) * 2 ** (p / 80) + 127.5, m = Math.round(Je((18 - v(s)) * 0.9 + (106 - i * h) * 0.35, 0, 32)), y = Math.round(Je((244 - v(l)) * 1.12, -38, 0));
  return { exposure: u, contrast: p, highlights: y, shadows: m };
}
function _$(e, t) {
  const n = /* @__PURE__ */ Ne(null), o = /* @__PURE__ */ F(0), s = /* @__PURE__ */ Ne(null), i = U(() => n.value || (t.value === "crop" && e.value ? Tf(e.value) : null)), a = U(() => !!n.value || !!s.value?.text.trim());
  function l(u) {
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
  _e([t, e], c, { flush: "sync" });
  const f = U(() => {
    if (t.value === "redact" && n.value)
      return { ...e.value, layers: [...e.value.layers, Bf(n.value)] };
    if (!s.value?.text.trim()) return e.value;
    try {
      return Nf(e.value, s.value);
    } catch {
      return e.value;
    }
  });
  return { box: n, caption: s, selection: i, select: l, pending: a, clear: c, ratio: o, preview: f };
}
function z$(e, t) {
  const n = /* @__PURE__ */ Ne(null), o = /* @__PURE__ */ Ne(null), s = /* @__PURE__ */ F(""), i = /* @__PURE__ */ Ne({}), a = /* @__PURE__ */ Ne(null);
  let l = 0;
  function c() {
    l++, o.value = null, a.value = null, n.value?.close?.(), n.value = null, i.value = {};
  }
  async function f(u) {
    c();
    const h = l;
    s.value = "";
    try {
      const p = u ? await g$(u) : ad();
      if (h !== l) {
        p.close?.();
        return;
      }
      n.value = p, a.value = c$(p), o.value = a.value.current, i.value = a.value.status(), await yt(), h === l && t("ready");
    } catch (p) {
      if (h !== l) return;
      s.value = p.constructor === Error ? p.message : d("Deze foto kan niet worden geopend."), t("error", s.value);
    }
  }
  return st(c), { image: n, model: o, message: s, status: i, history: a, load: f };
}
function C$(e, t) {
  const n = /* @__PURE__ */ F(e.readOnly ? "export" : "adjust"), o = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(!1);
  let i = 0;
  const a = z$(e, t), { image: l, model: c, message: f, status: u, history: h } = a, p = _$(c, n), { pending: v, clear: m } = p, y = U(() => s.value || !e.active || e.readOnly), w = d("Pas de selectie toe of annuleer deze voordat je doorgaat.");
  function k() {
    if (!c.value) return { ready: !1, readOnly: !0 };
    const { width: I, height: H, adjustments: R, filter: T, layers: D } = c.value, G = D.filter((ne) => ne.kind === "mask").length;
    return {
      ready: !0,
      width: I,
      height: H,
      adjustments: { ...R },
      filter: T,
      redactionCount: G,
      textCount: D.length - G,
      canUndo: u.value.canUndo,
      canRedo: u.value.canRedo,
      readOnly: y.value,
      pending: v.value
    };
  }
  function x() {
    u.value = h.value.status(), c.value = h.value.current, ni(c.value) || (o.value = !1), f.value = "", t("dirty", u.value.dirty || v.value);
  }
  function _(I = !1) {
    if (!c.value || y.value) throw new Error(d("Je kunt deze foto nu niet bewerken."));
    if (!I && v.value) throw new Error(w);
  }
  function C(I, H, R, T = !1) {
    _(T);
    const D = h.value.commit(I, H, R);
    return D && x(), D;
  }
  async function O(I, H = {}) {
    if (I === "photo.autoLight") {
      if (_(), Object.keys(H).length) return { changed: !1 };
      const T = Uf(Hf(l.value, c.value));
      return { changed: !!T && C("photo.adjust", T), ...k() };
    }
    return { changed: C(I, H), ...k() };
  }
  function S(I, H, R) {
    try {
      C(I, H, R);
    } catch (T) {
      f.value = T.message;
    }
  }
  function j() {
    if (!v.value) return;
    const I = n.value;
    try {
      C("photo." + I, I === "text" ? p.caption.value : p.box.value, null, !0), I === "crop" && (n.value = "adjust");
    } catch (H) {
      f.value = H.message;
    }
  }
  function B() {
    h.value && (h.value.saved(), u.value = h.value.status(), t("dirty", v.value));
  }
  async function A(I) {
    _(), s.value = !0;
    const H = l.value, R = i;
    try {
      const T = await M$(H, c.value, I);
      if (R !== i || e.readOnly) throw new Error(d("Je kunt deze foto nu niet bewerken."));
      if (l.value !== H) throw new Error(d("De actieve foto is gewijzigd."));
      return T;
    } catch (T) {
      throw T.constructor === Error ? T : new Error(d("De foto kon niet worden geëxporteerd."));
    } finally {
      s.value = !1;
    }
  }
  function N() {
    m(), f.value = "";
  }
  function q(I) {
    if (I !== n.value) {
      if (v.value) {
        f.value = w;
        return;
      }
      o.value = !1, n.value = I, f.value = "";
    }
  }
  return _e(
    v,
    () => {
      v.value && (o.value = !1), t("dirty", u.value.dirty || v.value);
    },
    { flush: "sync" }
  ), _e(
    () => e.readOnly,
    (I) => {
      I && (i++, o.value = !1), v.value || (n.value = I ? "export" : "adjust");
    },
    { flush: "sync" }
  ), _e(
    () => e.source,
    (I) => {
      o.value = !1, n.value = e.readOnly ? "export" : "adjust", a.load(I);
    },
    { immediate: !0 }
  ), {
    ...a,
    ...p,
    tool: n,
    compare: o,
    busy: s,
    locked: y,
    saved: B,
    context: k,
    execute: O,
    edit: S,
    apply: j,
    serialize: A,
    switchTool: q,
    cancel: N
  };
}
function S$(e, t, n, o, s) {
  const i = t.width * n, a = t.height * n, l = (e.width - i) / 2, c = (e.height - a) / 2, f = Math.max(0, -l), u = Math.max(0, -c), h = l + Je(o.x, -f, f), p = c + Je(o.y, -u, u), v = Math.max(0, -h), m = Math.max(0, -p), y = Math.min(e.width, i), w = Math.min(e.height, a), k = Math.min(s, Math.sqrt(2e6 / (y * w)), 4096 / Math.max(y, w));
  return {
    x: h,
    y: p,
    width: i,
    height: a,
    dx: f,
    dy: u,
    paper: { left: h + "px", top: p + "px", width: i + "px", height: a + "px" },
    canvas: { left: v + "px", top: m + "px", width: y + "px", height: w + "px" },
    view: {
      width: Math.max(1, Math.round(y * k)),
      height: Math.max(1, Math.round(w * k)),
      area: { x: v / n, y: m / n, width: y / n, height: w / n }
    }
  };
}
function E$(e, t) {
  const n = /* @__PURE__ */ F(null);
  let o = ka();
  const s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null), a = /* @__PURE__ */ Ne({ width: 1, height: 1 }), l = /* @__PURE__ */ Ne({ x: 0, y: 0 }), c = /* @__PURE__ */ F(0), f = U(() => {
    const { width: C, height: O } = a.value, S = Math.min(56, C * 0.12, O * 0.18);
    return Math.min(8, (C - S) / e.model.width, (O - S) / e.model.height);
  }), u = U(() => c.value || f.value), h = U(() => S$(a.value, e.model, u.value, l.value, window.devicePixelRatio || 1)), p = U(() => Math.min(0.1, f.value)), v = U(() => Math.max(8, f.value * 2));
  function m(C, O) {
    const { dx: S, dy: j } = h.value;
    l.value = { x: Je(C, -S, S), y: Je(O, -j, j) };
  }
  function y(C, O = 0, S = 0) {
    const j = u.value;
    c.value = C ? Je(C, p.value, v.value) : 0;
    const B = u.value / j;
    C ? m(O - (O - l.value.x) * B, S - (S - l.value.y) * B) : m(0, 0);
  }
  function w(C) {
    if (!e.active || !C.deltaY) return;
    const O = n.value.getBoundingClientRect(), S = Math.exp(-Je(C.deltaY, -150, 150) * 2e-3);
    y(u.value * S, C.clientX - O.x - O.width / 2, C.clientY - O.y - O.height / 2);
  }
  let k = 0, x;
  function _() {
    if (cancelAnimationFrame(k), !e.active) {
      o = ka();
      return;
    }
    k = requestAnimationFrame(() => {
      if (s.value)
        try {
          o(s.value, e.image, e.model, h.value.view), i.value && o(i.value, e.image, e.model, h.value.view, !0);
        } catch {
          t("error", d("De voorvertoning kon niet worden getekend."));
        }
    });
  }
  return _e([h, () => e.model, () => e.image, () => e.compare, () => e.active], _, {
    flush: "post"
  }), _e([() => e.model.width, () => e.model.height], () => y(0)), ct(() => {
    x = new ResizeObserver(([C]) => {
      const { width: O, height: S } = C.contentRect;
      O < 1 || S < 1 || (a.value = { width: O, height: S }, m(l.value.x, l.value.y));
    }), x.observe(n.value), _();
  }), st(() => {
    x?.disconnect(), cancelAnimationFrame(k);
  }), { surface: n, canvas: s, before: i, pan: l, zoom: c, scale: u, layout: h, minimum: p, maximum: v, position: m, changeZoom: y, wheel: w };
}
const O$ = ["aria-label", "aria-valuenow", "aria-valuetext"], j$ = ["aria-pressed"], L$ = ["aria-pressed"], A$ = {
  __name: "PhotoCompare",
  props: /* @__PURE__ */ dh({ layout: { type: Object, required: !0 } }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = e, n = bh(e, "modelValue"), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), i = U(() => ({
      left: Math.max(0, t.layout.x) + "px",
      top: Math.max(0, t.layout.y) + "px",
      width: t.layout.canvas.width,
      height: t.layout.canvas.height,
      "--pe-cut": n.value + "%"
    }));
    function a(f) {
      if (!f.currentTarget.hasPointerCapture(f.pointerId)) return;
      const u = o.value.getBoundingClientRect();
      n.value = Je(Math.round(100 * (f.clientX - u.left) / u.width), 0, 100);
    }
    function l(f) {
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
      else if (Object.hasOwn(h, f.key)) n.value = Je(n.value + h[f.key], 0, 100);
      else return;
      f.stopPropagation(), f.preventDefault();
    }
    return (f, u) => (g(), $("div", {
      ref_key: "track",
      ref: o,
      class: "pe-comparison",
      style: Ie(i.value),
      onPointerdown: u[6] || (u[6] = Be(() => {
      }, ["stop"])),
      onPointermove: u[7] || (u[7] = Be(() => {
      }, ["stop"]))
    }, [
      b("div", {
        role: "slider",
        class: Qe(["pe-separator", { "pe-moving": s.value }]),
        tabindex: "0",
        "aria-label": r(d)("Vergelijkingslijn"),
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": n.value,
        "aria-valuetext": r(d)("{before}% vóór en {after}% na kleuraanpassingen", { before: n.value, after: 100 - n.value }),
        onPointerdown: Be(l, ["prevent"]),
        onPointermove: a,
        onLostpointercapture: u[0] || (u[0] = (h) => s.value = !1),
        onDblclick: u[1] || (u[1] = (h) => n.value = 50),
        onKeydown: c
      }, [
        b("span", null, [
          P(r(Iv))
        ])
      ], 42, O$),
      b("button", {
        type: "button",
        class: "pe-label pe-label-before",
        "aria-pressed": n.value === 100,
        onClick: u[2] || (u[2] = (h) => n.value = n.value === 100 ? 50 : 100),
        onKeydown: u[3] || (u[3] = Pt(Be(() => {
        }, ["stop"]), ["space"]))
      }, M(r(d)("Vóór kleuraanpassingen")), 41, j$),
      b("button", {
        type: "button",
        class: "pe-label pe-label-after",
        "aria-pressed": n.value === 0,
        onClick: u[4] || (u[4] = (h) => n.value = n.value === 0 ? 50 : 0),
        onKeydown: u[5] || (u[5] = Pt(Be(() => {
        }, ["stop"]), ["space"]))
      }, M(r(d)("Na kleuraanpassingen")), 41, L$)
    ], 36));
  }
}, T$ = { class: "pe-stage" }, P$ = ["aria-label"], I$ = ["aria-label"], D$ = ["aria-label"], R$ = {
  key: 1,
  class: "pe-trim"
}, N$ = ["data-corner"], B$ = { class: "pe-foot" }, V$ = { class: "pe-dimensions" }, F$ = { key: 0 }, q$ = ["aria-label"], H$ = ["title", "aria-label", "disabled"], U$ = ["title"], K$ = ["title", "aria-label", "disabled"], W$ = ["title", "aria-label", "aria-pressed"], G$ = ["title", "aria-pressed"], X$ = {
  __name: "PhotoStage",
  props: {
    active: Boolean,
    locked: Boolean,
    image: { type: Object, required: !0 },
    model: { type: Object, required: !0 },
    compare: Boolean,
    tool: String,
    selection: Object,
    ratio: Number,
    caption: Object,
    sample: Boolean
  },
  emits: ["select", "place", "error"],
  setup(e, { emit: t }) {
    const n = e, o = t, { surface: s, canvas: i, before: a, pan: l, zoom: c, scale: f, layout: u, minimum: h, maximum: p, position: v, changeZoom: m, wheel: y } = E$(n, o), w = /* @__PURE__ */ F(50), k = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F(!1), _ = U(() => !n.locked && !n.compare && ["crop", "redact"].includes(n.tool)), C = U(() => !n.locked && !n.compare && n.tool === "text"), O = U(() => u.value.dx > 0 || u.value.dy > 0), S = U(() => {
      const { x: R, y: T, width: D, height: G } = n.selection;
      return {
        left: R * f.value + "px",
        top: T * f.value + "px",
        width: D * f.value + "px",
        height: G * f.value + "px"
      };
    });
    function j(R) {
      const T = s.value.getBoundingClientRect();
      return {
        x: Je(Math.round((R.clientX - T.left - u.value.x) / f.value), 0, n.model.width),
        y: Je(Math.round((R.clientY - T.top - u.value.y) / f.value), 0, n.model.height)
      };
    }
    function B(R) {
      if (x.value || R.button === 1) return "pan";
      if (R.target.dataset.corner) return R.target.dataset.corner;
      if (R.target === s.value) return "pan";
      if (C.value) return "place";
      if (!_.value) return "pan";
      const T = n.selection, D = T && T.width === n.model.width && T.height === n.model.height;
      return R.target.dataset.move && !D ? "move" : "draw";
    }
    let A;
    function N(R) {
      if (A || !R.isPrimary || ![0, 1].includes(R.button)) return;
      const T = B(R);
      if (s.value.focus({ preventScroll: !0 }), T === "pan" && !O.value) return;
      s.value.setPointerCapture(R.pointerId);
      const D = j(R), G = n.selection;
      let ne = D;
      R.target.dataset.corner && G && (ne = { x: G.x + (T.endsWith("w") ? G.width : 0), y: G.y + (T.startsWith("n") ? G.height : 0) }), A = { kind: T, box: G, point: D, anchor: ne, id: R.pointerId, x: R.clientX, y: R.clientY, pan: l.value }, k.value = T === "pan", T === "place" && q(R);
    }
    function q(R) {
      if (!A || A.id !== R.pointerId) return;
      if (A.kind === "pan") {
        v(A.pan.x + R.clientX - A.x, A.pan.y + R.clientY - A.y);
        return;
      }
      if (n.locked) return;
      const T = j(R);
      if (A.kind === "place")
        o("place", T);
      else if (A.kind === "move")
        o("select", ya(A.box, n.model, T.x - A.point.x, T.y - A.point.y));
      else {
        if (A.kind === "draw" && Math.abs(R.clientX - A.x) + Math.abs(R.clientY - A.y) < 3) return;
        o("select", i$(A.anchor, T, n.model, n.ratio));
      }
    }
    function I() {
      k.value = !1, A = null;
    }
    function H(R) {
      if (R.ctrlKey || R.metaKey || R.altKey) return;
      const T = R.key;
      if (T === " ") x.value = !0;
      else if (["+", "="].includes(T)) m(f.value * 1.25);
      else if (T === "-") m(f.value / 1.25);
      else if (T === "0" || T === "1") m(Number(T));
      else if (T.startsWith("Arrow")) {
        const D = R.shiftKey ? 10 : 1, G = (T === "ArrowLeft" ? -1 : +(T === "ArrowRight")) * D, ne = (T === "ArrowUp" ? -1 : +(T === "ArrowDown")) * D;
        _.value && n.selection ? o("select", ya(n.selection, n.model, G, ne)) : C.value ? o("place", { x: n.caption.x + G, y: n.caption.y + ne }) : v(l.value.x - G * 20, l.value.y - ne * 20);
      } else return;
      R.preventDefault();
    }
    return _e([() => n.tool, () => n.active, () => n.locked, () => n.compare], I), _e(
      () => n.compare,
      (R) => {
        !R && s.value?.querySelector(".pe-comparison")?.contains(document.activeElement) && s.value.focus({ preventScroll: !0 }), w.value = 50;
      }
    ), (R, T) => (g(), $("div", T$, [
      b("div", {
        ref_key: "surface",
        ref: s,
        class: Qe(["pe-viewport", {
          "pe-cross": _.value || C.value,
          "pe-grab": O.value && (x.value || !(_.value || C.value)),
          "pe-drag": k.value
        }]),
        tabindex: "0",
        role: "group",
        "aria-label": r(d)("Fotovoorbeeld. Gebruik plus of min om te zoomen en de pijltjestoetsen om te verplaatsen."),
        onPointerdown: Be(N, ["prevent"]),
        onPointermove: q,
        onPointerup: I,
        onPointercancel: I,
        onLostpointercapture: I,
        onWheel: T[1] || (T[1] = Be((...D) => r(y) && r(y)(...D), ["prevent"])),
        onKeydown: H,
        onKeyup: T[2] || (T[2] = Pt((D) => x.value = !1, ["space"])),
        onBlur: T[3] || (T[3] = (D) => x.value = !1)
      }, [
        b("div", {
          class: Qe(["pe-paper", { "pe-split": e.compare }]),
          style: Ie([r(u).paper, { "--pe-cut": w.value + "%" }])
        }, [
          b("canvas", {
            ref_key: "canvas",
            ref: i,
            class: "pe-edited",
            style: Ie(r(u).canvas),
            "aria-label": r(d)("Bewerkte foto")
          }, null, 12, I$),
          e.compare ? (g(), $("canvas", {
            key: 0,
            ref_key: "before",
            ref: a,
            class: "pe-original",
            style: Ie(r(u).canvas),
            "aria-label": r(d)("Vóór kleuraanpassingen")
          }, null, 12, D$)) : L("", !0),
          _.value && e.selection && e.tool === "crop" ? (g(), $("div", R$, [
            b("span", {
              style: Ie(S.value)
            }, null, 4)
          ])) : L("", !0),
          _.value && e.selection ? (g(), $("div", {
            key: 2,
            class: Qe(["pe-rect", { "pe-veil": e.tool === "redact" }]),
            style: Ie(S.value),
            "data-move": "true"
          }, [
            (g(), $(Z, null, ye(["nw", "ne", "sw", "se"], (D) => b("span", {
              key: D,
              "data-corner": D
            }, null, 8, N$)), 64))
          ], 6)) : L("", !0)
        ], 6),
        e.compare ? (g(), se(A$, {
          key: 0,
          modelValue: w.value,
          "onUpdate:modelValue": T[0] || (T[0] = (D) => w.value = D),
          layout: r(u)
        }, null, 8, ["modelValue", "layout"])) : L("", !0)
      ], 42, P$),
      b("div", B$, [
        b("div", V$, [
          P(r(Rs)),
          e.sample ? (g(), $("span", F$, M(r(d)("Voorbeeldafbeelding")), 1)) : L("", !0),
          re(M(r(d)("{width} × {height} px", e.model)), 1)
        ]),
        b("div", {
          class: "pe-zoom",
          role: "group",
          "aria-label": r(d)("Zoomniveau")
        }, [
          b("button", {
            type: "button",
            class: "pe-icon",
            title: r(d)("Uitzoomen"),
            "aria-label": r(d)("Uitzoomen"),
            disabled: r(f) <= r(h),
            onClick: T[4] || (T[4] = (D) => r(m)(r(f) / 1.25))
          }, [
            P(r(da))
          ], 8, H$),
          b("button", {
            type: "button",
            title: r(d)("Ware grootte"),
            onClick: T[5] || (T[5] = (D) => r(m)(1))
          }, M(Math.max(1, Math.round(r(f) * 100))) + "% ", 9, U$),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: r(d)("Inzoomen"),
            "aria-label": r(d)("Inzoomen"),
            disabled: r(f) >= r(p),
            onClick: T[6] || (T[6] = (D) => r(m)(r(f) * 1.25))
          }, [
            P(r(uo))
          ], 8, K$),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: r(d)("Passend maken"),
            "aria-label": r(d)("Passend maken"),
            "aria-pressed": !r(c),
            onClick: T[7] || (T[7] = (D) => r(m)(0))
          }, [
            P(r(yd))
          ], 8, W$),
          b("button", {
            class: "pe-actual",
            type: "button",
            title: r(d)("Ware grootte"),
            "aria-pressed": r(c) === 1,
            onClick: T[8] || (T[8] = (D) => r(m)(1))
          }, [
            P(r(dc)),
            T[9] || (T[9] = re("1:1 ", -1))
          ], 8, G$)
        ], 8, q$)
      ])
    ]));
  }
}, Z$ = { class: "pe-controls" }, Y$ = { class: "pe-transforms" }, J$ = ["disabled", "title", "aria-label", "onClick"], Q$ = { class: "pe-title" }, eM = ["disabled"], tM = { class: "pe-ratios" }, nM = ["aria-pressed", "onClick"], oM = { class: "pe-fields" }, sM = ["value", "min", "max", "onChange"], iM = {
  key: 2,
  class: "pe-note"
}, aM = {
  __name: "PhotoFrame",
  props: {
    model: { type: Object, required: !0 },
    selection: Object,
    ratio: Number,
    redact: Boolean,
    pending: Boolean
  },
  emits: ["select", "ratio", "edit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      [So, d("Linksom draaien"), "photo.rotate", { degrees: -90 }],
      [T8, d("Rechtsom draaien"), "photo.rotate", { degrees: 90 }],
      [em, d("Horizontaal spiegelen"), "photo.flip", { axis: "horizontal" }],
      [J8, d("Verticaal spiegelen"), "photo.flip", { axis: "vertical" }]
    ], i = [
      [d("Vrij"), 0],
      ["1:1", 1],
      ["4:3", 4 / 3],
      ["3:2", 3 / 2],
      ["16:9", 16 / 9]
    ], a = [
      ["width", d("Breedte")],
      ["height", d("Hoogte")],
      ["x", d("Links")],
      ["y", d("Boven")]
    ], l = U(() => n.model.width / n.model.height), c = U(
      () => n.selection || {
        x: 0,
        y: 0,
        width: Math.ceil(n.model.width * 0.3),
        height: Math.ceil(n.model.height * 0.12)
      }
    );
    function f(p) {
      return p === "x" ? n.model.width - c.value.width : p === "y" ? n.model.height - c.value.height : p === "width" ? n.model.width - c.value.x : n.model.height - c.value.y;
    }
    function u(p, v) {
      const m = v.target.valueAsNumber;
      if (!Number.isFinite(m)) {
        v.target.value = c.value[p];
        return;
      }
      const y = s$(c.value, n.model, p, Math.round(m), n.ratio);
      v.target.value = y[p], o("select", y);
    }
    function h(p) {
      o("ratio", p), p && o("select", If(n.model, p));
    }
    return (p, v) => (g(), $("div", Z$, [
      e.redact ? (g(), $(Z, { key: 0 }, [
        b("h3", null, M(r(d)("Afschermen")), 1),
        b("p", null, M(r(d)("Sleep over persoonlijke gegevens of voer hieronder de positie en afmetingen in.")), 1)
      ], 64)) : (g(), $(Z, { key: 1 }, [
        b("h3", null, M(r(d)("Bijsnijden en draaien")), 1),
        b("div", Y$, [
          (g(), $(Z, null, ye(s, ([m, y, w, k]) => b("button", {
            type: "button",
            key: y,
            disabled: e.pending,
            title: y,
            "aria-label": y,
            onClick: (x) => o("edit", w, k)
          }, [
            (g(), se(Gt(m)))
          ], 8, J$)), 64))
        ]),
        b("div", Q$, [
          b("h4", null, M(r(d)("Verhouding")), 1),
          b("button", {
            type: "button",
            class: "pe-link",
            disabled: !e.ratio || e.ratio === 1,
            onClick: v[0] || (v[0] = (m) => h(1 / e.ratio))
          }, [
            P(r(mv)),
            re(M(r(d)("Omdraaien")), 1)
          ], 8, eM)
        ]),
        b("div", tM, [
          (g(), $(Z, null, ye(i, ([m, y]) => b("button", {
            type: "button",
            key: m,
            "aria-pressed": e.ratio === y || e.ratio > 0 && e.ratio < 1 && 1 / e.ratio === y,
            onClick: (w) => h(y > 1 && e.ratio > 0 && e.ratio < 1 ? 1 / y : y)
          }, M(y > 1 && e.ratio > 0 && e.ratio < 1 ? m.split(":").reverse().join(":") : m), 9, nM)), 64)),
          b("button", {
            type: "button",
            onClick: v[1] || (v[1] = (m) => h(l.value))
          }, M(r(d)("Origineel")), 1)
        ]),
        b("p", null, M(r(d)("Sleep de hoeken om de uitsnede te wijzigen. Sleep binnen de selectie om deze te verplaatsen.")), 1)
      ], 64)),
      b("h4", null, M(r(d)("Selectie in pixels")), 1),
      b("div", oM, [
        (g(), $(Z, null, ye(a, ([m, y]) => b("label", { key: m }, [
          re(M(y) + " ", 1),
          b("input", {
            type: "number",
            value: c.value[m],
            min: ["x", "y"].includes(m) ? 0 : 1,
            max: f(m),
            onChange: (w) => u(m, w)
          }, null, 40, sM)
        ])), 64))
      ]),
      e.redact ? (g(), $("div", iM, [
        P(r(K8)),
        b("p", null, M(r(d)(
          "Toegepaste vlakken zijn zwart in de opgeslagen kopie. Het origineel bevat nog steeds de verborgen informatie."
        )), 1)
      ])) : L("", !0)
    ]));
  }
}, rM = { class: "pe-controls" }, lM = { class: "pe-title" }, cM = ["disabled"], uM = ["aria-label"], dM = { class: "pe-section-heading" }, fM = ["aria-expanded", "onClick"], hM = ["title"], pM = { class: "pe-line" }, vM = ["aria-label", "title", "onClick"], mM = ["aria-label", "value", "onChange"], gM = ["aria-label", "value", "onDblclick", "onInput"], yM = {
  __name: "PhotoAdjust",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit", "end"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      {
        name: d("Licht"),
        icon: lm,
        controls: [
          ["exposure", d("Belichting")],
          ["contrast", d("Contrast")],
          ["highlights", d("Hooglichten")],
          ["shadows", d("Schaduwen")]
        ]
      },
      {
        name: d("Kleur"),
        icon: bd,
        controls: [
          ["saturation", d("Verzadiging")],
          ["warmth", d("Warmte")]
        ]
      }
    ], i = U(() => Object.values(n.model.adjustments).some(Boolean)), a = /* @__PURE__ */ F([!0, !0]), l = /* @__PURE__ */ F(null), c = {}, f = /* @__PURE__ */ F(null), u = /* @__PURE__ */ F(""), h = (S) => Object.entries(S).every(([j, B]) => n.model.adjustments[j] === B), p = U(() => f.value && h(f.value));
    function v() {
      a.value[0] = !0;
      try {
        const S = Uf(Hf(n.image, n.model));
        if (f.value = S, !S) {
          u.value = d("Er zijn geen geschikte pixels voor automatische aanpassing.");
          return;
        }
        u.value = h(S) ? d("Het licht is al in balans.") : d("Het licht is automatisch aangepast."), o("edit", "photo.adjust", S);
      } catch {
        u.value = d("De voorvertoning kon niet worden getekend.");
      }
    }
    function m(S) {
      o("edit", "photo.adjust", { [S]: 0 }), c[S]?.focus({ preventScroll: !0 });
    }
    const y = ka();
    function w() {
      const S = Array.from({ length: 3 }, () => new Uint32Array(128)), { width: j, height: B } = gs(256, 144, n.model.width / n.model.height), A = document.createElement("canvas"), N = y(A, n.image, n.model, { width: j, height: B }), { data: q } = N.getImageData(0, 0, j, B);
      for (let I = 0; I < q.length; I += 4)
        if (q[I + 3])
          for (let H = 0; H < 3; H++) S[H][q[I + H] >> 1]++;
      return A.width = 0, S;
    }
    function k() {
      if (!l.value?.clientWidth) return;
      const S = l.value.getContext("2d");
      S.clearRect(0, 0, 512, 100);
      const j = w(), B = Math.max(1, ...j.map((N) => Math.max(...N))), A = ["#ed525d", "#30dc93", "#3c8aff"];
      S.globalCompositeOperation = "screen", j.forEach((N, q) => {
        S.beginPath(), S.moveTo(0, 100);
        for (let I = 0; I < 128; I++) S.lineTo(I * 4 + 2, 100 - 94 * Math.sqrt(N[I] / B));
        S.lineTo(512, 100), S.fillStyle = A[q] + "a4", S.fill(), S.strokeStyle = A[q] + "ac", S.lineWidth = 1.6, S.stroke();
      });
    }
    let x = 0;
    function _() {
      cancelAnimationFrame(x), x = requestAnimationFrame(k);
    }
    let C;
    ct(() => {
      C = new ResizeObserver(_), C.observe(l.value);
    }), _e(
      () => n.model,
      (S, j) => {
        (S.layers !== j.layers || S.matrix !== j.matrix || S.width !== j.width || S.height !== j.height) && (f.value = null), p.value || (u.value = ""), _();
      }
    ), st(() => {
      C?.disconnect(), cancelAnimationFrame(x);
    });
    function O(S, j, B = null) {
      const A = Je(Math.round(j.target.valueAsNumber || 0), -100, 100);
      j.target.value = A, o("edit", "photo.adjust", { [S]: A }, B);
    }
    return (S, j) => (g(), $("div", rM, [
      b("div", lM, [
        b("h3", null, M(r(d)("Aanpassingen")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: !i.value,
          onClick: j[0] || (j[0] = (B) => o("edit", "photo.adjust", r(Ac)))
        }, [
          P(r(So)),
          re(M(r(d)("Herstellen")), 1)
        ], 8, cM)
      ]),
      b("canvas", {
        class: "pe-histogram",
        ref_key: "histogram",
        ref: l,
        width: "512",
        height: "100",
        "aria-label": r(d)("Histogram van rood, groen en blauw")
      }, null, 8, uM),
      (g(), $(Z, null, ye(s, (B, A) => b("div", {
        class: "pe-group",
        key: B.name
      }, [
        b("div", dM, [
          b("button", {
            type: "button",
            class: "pe-section",
            "aria-expanded": a.value[A],
            onClick: (N) => a.value[A] = !a.value[A]
          }, [
            (g(), se(Gt(B.icon))),
            re(M(B.name), 1),
            P(r(cc))
          ], 8, fM),
          A === 0 ? (g(), $("button", {
            key: 0,
            type: "button",
            class: "pe-auto",
            title: r(d)("Belichting, contrast, hooglichten en schaduwen automatisch aanpassen"),
            onClick: v
          }, [
            p.value ? (g(), se(r(Xa), { key: 0 })) : (g(), se(r(_m), { key: 1 })),
            re(M(r(d)("Licht automatisch aanpassen")), 1)
          ], 8, hM)) : L("", !0)
        ]),
        A === 0 ? (g(), $("p", {
          key: 0,
          role: "status",
          class: Qe(["pe-feedback", { "pe-quiet": p.value }])
        }, M(u.value), 3)) : L("", !0),
        (g(!0), $(Z, null, ye(B.controls, ([N, q]) => Tt((g(), $("div", {
          key: N,
          class: "pe-control"
        }, [
          b("div", pM, [
            b("span", null, M(q), 1),
            e.model.adjustments[N] ? (g(), $("button", {
              key: 0,
              type: "button",
              class: "pe-reset",
              "aria-label": r(d)("{name} herstellen", { name: q }),
              title: r(d)("{name} herstellen", { name: q }),
              onClick: (I) => m(N)
            }, [
              P(r(So))
            ], 8, vM)) : L("", !0),
            b("input", {
              type: "number",
              min: "-100",
              max: "100",
              "aria-label": r(d)("Waarde voor {name}", { name: q }),
              value: e.model.adjustments[N],
              onChange: (I) => O(N, I)
            }, null, 40, mM)
          ]),
          b("input", {
            type: "range",
            ref_for: !0,
            ref: (I) => c[N] = I,
            min: "-100",
            max: "100",
            class: Qe("pe-" + N),
            "aria-label": q,
            style: Ie({ "--pe-level": 50 + e.model.adjustments[N] / 2 + "%" }),
            value: e.model.adjustments[N],
            onDblclick: (I) => o("edit", "photo.adjust", { [N]: 0 }),
            onInput: (I) => O(N, I, N),
            onChange: j[1] || (j[1] = (I) => o("end")),
            onBlur: j[2] || (j[2] = (I) => o("end"))
          }, null, 46, gM)
        ])), [
          [Bl, a.value[A]]
        ])), 128))
      ])), 64))
    ]));
  }
}, bM = { class: "pe-controls" }, wM = { class: "pe-filters" }, kM = ["aria-pressed", "onClick"], xM = {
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
    }, i = {}, a = ka();
    function l() {
      const c = If(n.model, 1.5);
      for (const f of wl)
        a(i[f], n.image, { ...n.model, filter: f }, { width: 270, height: 180, area: c });
    }
    return ct(l), _e(() => n.model, l, { flush: "post" }), (c, f) => (g(), $("div", bM, [
      b("h3", null, M(r(d)("Filters")), 1),
      b("div", wM, [
        (g(!0), $(Z, null, ye(r(wl), (u) => (g(), $("button", {
          type: "button",
          key: u,
          "aria-pressed": e.model.filter === u,
          onClick: (h) => o("edit", "photo.filter", { name: u })
        }, [
          b("canvas", {
            ref_for: !0,
            ref: (h) => i[u] = h,
            "aria-hidden": "true"
          }, null, 512),
          b("span", null, M(s[u]), 1),
          e.model.filter === u ? (g(), se(r(Xa), { key: 0 })) : L("", !0)
        ], 8, kM))), 128))
      ])
    ]));
  }
}, $M = { class: "pe-controls" }, MM = ["maxlength", "value", "placeholder"], _M = { class: "pe-colors" }, zM = ["aria-pressed", "onClick"], CM = { class: "pe-fields" }, SM = ["value", "min", "max", "onChange"], EM = ["aria-label", "value"], OM = {
  __name: "PhotoText",
  props: { model: { type: Object, required: !0 }, caption: { type: Object, required: !0 } },
  emits: ["caption"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = U(() => ({
      x: n.model.width - 1,
      y: n.model.height - n.caption.size,
      size: Math.min(n.model.height, 2048),
      opacity: 100
    })), i = [
      ["#ffffff", d("Wit")],
      ["#000000", d("Zwart")]
    ], a = [
      ["x", d("Links")],
      ["y", d("Boven")],
      ["size", d("Grootte")],
      ["opacity", d("Dekking (%)")]
    ];
    function l(f, u) {
      const h = { ...n.caption, [f]: u };
      h.y = Math.min(n.model.height - h.size, h.y), o("caption", h);
    }
    function c(f, u) {
      const h = u.target.valueAsNumber, p = ["size", "opacity"].includes(f) ? 1 : 0, v = Number.isFinite(h) ? Je(Math.round(h), p, s.value[f]) : n.caption[f];
      u.target.value = v, l(f, v);
    }
    return (f, u) => (g(), $("div", $M, [
      b("h3", null, M(r(d)("Tekst en watermerk")), 1),
      b("label", null, [
        re(M(r(d)("Tekst")) + " ", 1),
        b("input", {
          type: "text",
          maxlength: r(Df),
          value: e.caption.text,
          autocomplete: "off",
          spellcheck: "false",
          placeholder: r(d)("Bijschrift of naam"),
          onInput: u[0] || (u[0] = (h) => l("text", h.target.value))
        }, null, 40, MM)
      ]),
      b("div", _M, [
        (g(), $(Z, null, ye(i, ([h, p]) => b("button", {
          type: "button",
          key: h,
          "aria-pressed": e.caption.color === h,
          onClick: (v) => l("color", h)
        }, [
          b("span", {
            style: Ie({ background: h })
          }, null, 4),
          re(M(p), 1)
        ], 8, zM)), 64))
      ]),
      b("div", CM, [
        (g(), $(Z, null, ye(a, ([h, p]) => b("label", { key: h }, [
          re(M(p) + " ", 1),
          b("input", {
            type: "number",
            value: e.caption[h],
            min: ["x", "y"].includes(h) ? 0 : 1,
            max: s.value[h],
            onChange: (v) => c(h, v)
          }, null, 40, SM)
        ])), 64))
      ]),
      b("input", {
        type: "range",
        min: "1",
        max: "100",
        "aria-label": r(d)("Dekking (%)"),
        value: e.caption.opacity,
        style: Ie({ "--pe-level": e.caption.opacity + "%" }),
        onInput: u[1] || (u[1] = (h) => c("opacity", h))
      }, null, 44, EM),
      b("p", null, M(r(d)("Klik of sleep op de foto om de tekst te plaatsen. Lange regels worden smaller gemaakt.")), 1)
    ]));
  }
}, jM = { class: "pe-controls" }, LM = { class: "pe-formats" }, AM = ["aria-pressed", "onClick"], TM = {
  key: 0,
  class: "pe-control"
}, PM = { class: "pe-line" }, IM = ["value", "aria-label"], DM = { key: 1 }, RM = { class: "pe-title" }, NM = ["disabled"], BM = { class: "pe-fields" }, VM = ["max", "value"], FM = ["max", "value"], qM = { class: "pe-formats" }, HM = ["aria-pressed", "onClick"], UM = { class: "pe-note" }, KM = { class: "pe-filename" }, WM = {
  __name: "PhotoExport",
  props: { model: { type: Object, required: !0 }, filename: String, busy: Boolean },
  emits: ["download"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"), i = [
      ["image/png", "PNG", "png"],
      ["image/jpeg", "JPEG", "jpg"],
      ...s ? [["image/webp", "WebP", "webp"]] : []
    ], a = /* @__PURE__ */ F("image/png"), l = /* @__PURE__ */ F(92), c = /* @__PURE__ */ F(n.model.width), f = /* @__PURE__ */ F(n.model.height), u = U(() => {
      const y = (n.filename || "").replace(/\.(png|jpe?g|webp)$/i, "").replace(/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "").trim(), w = i.find(([k]) => a.value === k)[2];
      return (y || d("Foto")) + "." + w;
    });
    function h(y, w) {
      const k = gs(y, w, n.model.width / n.model.height);
      c.value = k.width, f.value = k.height;
    }
    function p(y, w) {
      const k = w ? n.model.width : n.model.height, x = Je(Math.round(y.target.valueAsNumber || k), 1, k);
      h(w ? x : n.model.width, w ? n.model.height : x), y.target.value = w ? c.value : f.value;
    }
    function v() {
      h(n.model.width, n.model.height);
    }
    _e([() => n.model.width, () => n.model.height], v);
    function m() {
      o(
        "download",
        { type: a.value, width: c.value, height: f.value, quality: l.value / 100 },
        u.value
      );
    }
    return (y, w) => (g(), $("div", jM, [
      b("h3", null, M(r(d)("Downloaden")), 1),
      b("div", LM, [
        (g(), $(Z, null, ye(i, ([k, x]) => b("button", {
          type: "button",
          key: k,
          "aria-pressed": a.value === k,
          onClick: (_) => a.value = k
        }, M(x), 9, AM)), 64))
      ]),
      a.value !== "image/png" ? (g(), $("div", TM, [
        b("div", PM, [
          b("span", null, M(r(d)("Kwaliteit")), 1),
          b("span", null, M(l.value) + "%", 1)
        ]),
        b("input", {
          type: "range",
          min: "10",
          max: "100",
          value: l.value,
          "aria-label": r(d)("Kwaliteit"),
          style: Ie({ "--pe-level": (l.value - 10) / 0.9 + "%" }),
          onInput: w[0] || (w[0] = (k) => l.value = k.target.valueAsNumber)
        }, null, 44, IM)
      ])) : L("", !0),
      a.value === "image/jpeg" ? (g(), $("p", DM, M(r(d)("Transparante delen krijgen een witte achtergrond.")), 1)) : L("", !0),
      b("div", RM, [
        b("h4", null, M(r(d)("Afmetingen in pixels")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: c.value === e.model.width && f.value === e.model.height,
          onClick: v
        }, M(r(d)("Origineel")), 9, NM)
      ]),
      b("div", BM, [
        b("label", null, [
          re(M(r(d)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.width,
            value: c.value,
            onChange: w[1] || (w[1] = (k) => p(k, !0))
          }, null, 40, VM)
        ]),
        b("label", null, [
          re(M(r(d)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.height,
            value: f.value,
            onChange: w[2] || (w[2] = (k) => p(k, !1))
          }, null, 40, FM)
        ])
      ]),
      b("div", qM, [
        (g(), $(Z, null, ye([1, 0.75, 0.5, 0.25], (k) => b("button", {
          type: "button",
          key: k,
          "aria-pressed": c.value === Math.max(1, Math.round(e.model.width * k)) && f.value === Math.max(1, Math.round(e.model.height * k)),
          onClick: (x) => h(Math.max(1, Math.round(e.model.width * k)), Math.max(1, Math.round(e.model.height * k)))
        }, M(k * 100) + "% ", 9, HM)), 64))
      ]),
      b("div", UM, [
        P(r(yi)),
        b("p", null, M(r(d)(
          "De download bevat geen originele cameragegevens of gps-locatie. Opslaan in Nextcloud maakt een PNG op volledige grootte."
        )), 1)
      ]),
      b("button", {
        class: "pe-primary",
        type: "button",
        onClick: m
      }, [
        P(r(Co)),
        re(M(e.busy ? r(d)("Bezig met exporteren…") : r(d)("Bestand downloaden")), 1)
      ]),
      b("p", KM, M(u.value), 1)
    ]));
  }
}, GM = ["aria-label"], XM = {
  key: 0,
  class: "pe-loading",
  role: "status"
}, ZM = {
  key: 0,
  class: "pe-top"
}, YM = { class: "pe-group-actions" }, JM = ["disabled", "title", "aria-label"], QM = ["disabled", "title", "aria-label"], e_ = ["disabled", "title", "aria-label"], t_ = { class: "pe-group-actions" }, n_ = ["disabled", "aria-pressed", "title"], o_ = ["disabled", "aria-pressed"], s_ = {
  key: 1,
  class: "pe-inspector"
}, i_ = ["aria-label"], a_ = ["title", "aria-label", "disabled", "aria-pressed", "onClick"], r_ = ["disabled"], l_ = {
  key: 0,
  class: "pe-alert",
  role: "alert"
}, c_ = ["aria-label"], u_ = {
  key: 0,
  class: "pe-apply"
}, d_ = ["disabled"], f_ = ["disabled"], h_ = {
  __name: "PhotoEditor",
  props: { active: Boolean, source: Blob, filename: String, readOnly: Boolean },
  emits: ["dirty", "ready", "error"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, {
      image: i,
      model: a,
      preview: l,
      message: c,
      status: f,
      history: u,
      tool: h,
      compare: p,
      busy: v,
      locked: m,
      pending: y,
      ratio: w,
      selection: k,
      caption: x,
      apply: _,
      cancel: C,
      select: O,
      switchTool: S,
      saved: j,
      context: B,
      execute: A,
      edit: N,
      serialize: q
    } = C$(o, s);
    t({ saved: j, context: B, execute: A, serialize: () => q() });
    const I = [
      ["adjust", Z8, d("Aanpassen")],
      ["filters", bd, d("Filters")],
      ["crop", n6, d("Bijsnijden")],
      ["text", Cd, d("Tekst")],
      ["redact", G8, d("Afschermen")]
    ], H = { crop: d("Bijsnijden"), text: d("Tekst toevoegen"), redact: d("Afschermen") }, R = U(() => Object.hasOwn(H, h.value)), T = /* @__PURE__ */ F(null);
    _e(h, () => T.value?.scrollTo(0, 0), { flush: "post" }), _e(
      c,
      (te) => {
        te && T.value?.scrollTo(0, 0);
      },
      { flush: "post" }
    );
    function D({ x: te, y: W }) {
      x.value = {
        ...x.value,
        x: Je(te, 0, a.value.width - 1),
        y: Je(W, 0, a.value.height - x.value.size)
      };
    }
    function G(te, W) {
      W !== "enter" && !(W === "s" && (te.ctrlKey || te.metaKey)) || (te.target.blur(), W === "enter" && (te.preventDefault(), te.target.focus({ preventScroll: !0 })));
    }
    function ne(te) {
      if (m.value || !a.value || te.isComposing || te.defaultPrevented) return;
      const W = te.key.toLowerCase();
      if (te.target.type === "number" && G(te, W), W === "escape" && p.value) {
        te.preventDefault(), p.value = !1;
        return;
      }
      if (W === "escape" && y.value) {
        te.preventDefault(), C();
        return;
      }
      if (!te.target.closest("input:not([type=range]),textarea,select,[contenteditable=true]")) {
        if (W === "b" && !te.altKey && !te.metaKey && !te.ctrlKey && !te.repeat && !y.value && ni(a.value)) {
          p.value = !p.value, te.preventDefault();
          return;
        }
        if (!(!(te.ctrlKey || te.metaKey) || te.altKey || !["y", "z"].includes(W))) {
          if (te.preventDefault(), te.stopPropagation(), y.value) {
            C();
            return;
          }
          N(W === "y" || te.shiftKey ? "photo.redo" : "photo.undo");
        }
      }
    }
    async function ae(te, W) {
      c.value = "";
      try {
        const le = await q(te);
        if (!o.active || o.readOnly) return;
        const be = document.createElement("a");
        be.href = URL.createObjectURL(le), be.download = W, be.click(), setTimeout(() => URL.revokeObjectURL(be.href), 3e4);
      } catch (le) {
        c.value = le.message;
      }
    }
    return (te, W) => (g(), $("div", {
      class: "pe-editor",
      "aria-label": r(d)("Fotobewerker"),
      role: "region",
      onKeydown: ne
    }, [
      r(a) ? (g(), $("div", {
        key: 1,
        class: Qe(["pe-layout", { "pe-view-only": e.readOnly }])
      }, [
        e.readOnly ? L("", !0) : (g(), $("div", ZM, [
          b("div", YM, [
            b("button", {
              type: "button",
              disabled: r(m) || !r(y) && !r(f).canUndo,
              class: "pe-icon",
              title: r(d)("Ongedaan maken"),
              "aria-label": r(d)("Ongedaan maken"),
              onClick: W[0] || (W[0] = (le) => r(y) ? r(C)() : r(N)("photo.undo"))
            }, [
              P(r(fc))
            ], 8, JM),
            b("button", {
              type: "button",
              disabled: r(m) || r(y) || !r(f).canRedo,
              class: "pe-icon",
              title: r(d)("Opnieuw uitvoeren"),
              "aria-label": r(d)("Opnieuw uitvoeren"),
              onClick: W[1] || (W[1] = (le) => r(N)("photo.redo"))
            }, [
              P(r(uc))
            ], 8, QM),
            b("button", {
              type: "button",
              disabled: r(m) || r(y) || !r(f).changed,
              title: r(d)("Alle bewerkingen herstellen"),
              "aria-label": r(d)("Alle bewerkingen herstellen"),
              onClick: W[2] || (W[2] = (le) => r(N)("photo.reset"))
            }, [
              P(r(So)),
              b("span", null, M(r(d)("Herstellen")), 1)
            ], 8, e_)
          ]),
          b("div", t_, [
            b("button", {
              type: "button",
              disabled: r(m) || r(y) || !r(ni)(r(a)),
              "aria-pressed": r(p),
              title: r(d)("Vergelijk kleuren met behoud van uitsnede en afschermingen"),
              onClick: W[3] || (W[3] = (le) => p.value = !r(p))
            }, [
              P(r(cd)),
              re(M(r(d)("Vergelijken")), 1)
            ], 8, n_),
            b("button", {
              type: "button",
              class: "pe-secondary",
              disabled: r(m),
              "aria-pressed": r(h) === "export",
              onClick: W[4] || (W[4] = (le) => r(S)(r(h) === "export" ? "adjust" : "export"))
            }, [
              P(r(Co)),
              re(M(r(d)("Exporteren")), 1)
            ], 8, o_)
          ])
        ])),
        P(X$, {
          image: r(i),
          model: r(l),
          sample: !e.source,
          active: e.active,
          locked: r(m),
          compare: r(p),
          tool: r(h),
          selection: r(k),
          ratio: r(w),
          caption: r(x),
          onSelect: r(O),
          onPlace: D,
          onError: W[5] || (W[5] = (le) => c.value = le)
        }, null, 8, ["image", "model", "sample", "active", "locked", "compare", "tool", "selection", "ratio", "caption", "onSelect"]),
        e.readOnly ? L("", !0) : (g(), $("div", s_, [
          b("div", {
            class: "pe-tools",
            role: "group",
            "aria-label": r(d)("Fotogereedschap")
          }, [
            (g(), $(Z, null, ye(I, ([le, be, ce]) => b("button", {
              type: "button",
              key: le,
              title: ce,
              "aria-label": ce,
              disabled: r(m),
              "aria-pressed": r(h) === le,
              onClick: (fe) => r(S)(le)
            }, [
              (g(), se(Gt(be))),
              b("span", null, M(ce), 1)
            ], 8, a_)), 64))
          ], 8, i_),
          b("fieldset", {
            class: "pe-panel",
            ref_key: "panel",
            ref: T,
            disabled: r(m)
          }, [
            r(c) ? (g(), $("div", l_, [
              b("span", null, M(r(c)), 1),
              b("button", {
                type: "button",
                class: "pe-icon",
                "aria-label": r(d)("Sluiten"),
                onClick: W[6] || (W[6] = (le) => c.value = "")
              }, [
                P(r(_t))
              ], 8, c_)
            ])) : L("", !0),
            r(h) === "adjust" ? (g(), se(yM, {
              key: 1,
              model: r(a),
              image: r(i),
              onEdit: r(N),
              onEnd: W[7] || (W[7] = (le) => r(u).end())
            }, null, 8, ["model", "image", "onEdit"])) : r(h) === "filters" ? (g(), se(xM, {
              key: 2,
              model: r(a),
              image: r(i),
              onEdit: r(N)
            }, null, 8, ["model", "image", "onEdit"])) : r(h) === "crop" || r(h) === "redact" ? (g(), se(aM, {
              key: 3,
              selection: r(k),
              ratio: r(w),
              model: r(a),
              pending: r(y),
              redact: r(h) === "redact",
              onSelect: r(O),
              onRatio: W[8] || (W[8] = (le) => w.value = le),
              onEdit: r(N)
            }, null, 8, ["selection", "ratio", "model", "pending", "redact", "onSelect", "onEdit"])) : r(h) === "text" ? (g(), se(OM, {
              key: 4,
              model: r(a),
              caption: r(x),
              onCaption: W[9] || (W[9] = (le) => x.value = le)
            }, null, 8, ["model", "caption"])) : (g(), se(WM, {
              key: 5,
              model: r(a),
              filename: e.filename,
              busy: r(v),
              onDownload: ae
            }, null, 8, ["model", "filename", "busy"]))
          ], 8, r_),
          R.value ? (g(), $("div", u_, [
            b("button", {
              type: "button",
              disabled: r(m),
              onClick: W[10] || (W[10] = (le) => r(y) ? r(C)() : r(S)("adjust"))
            }, M(r(d)("Annuleren")), 9, d_),
            b("button", {
              type: "button",
              class: "pe-primary",
              disabled: r(m) || !r(y),
              onClick: W[11] || (W[11] = (...le) => r(_) && r(_)(...le))
            }, [
              P(r(Xa)),
              re(M(H[r(h)]), 1)
            ], 8, f_)
          ])) : L("", !0)
        ]))
      ], 2)) : (g(), $("div", XM, M(r(c) || r(d)("Foto laden…")), 1))
    ], 40, GM));
  }
}, wt = {
  select: { label: d("Selecteren"), key: "V", icon: Ja },
  hand: { label: d("Verschuiven"), key: "H", icon: pd },
  note: { label: d("Plaknotitie"), key: "N", icon: am },
  text: { label: d("Tekst"), key: "T", icon: Cd },
  rectangle: { label: d("Rechthoek"), key: "R", icon: bi },
  ellipse: { label: d("Ellips"), key: "O", icon: Bv },
  diamond: { label: d("Ruit"), key: "D", icon: s6 },
  arrow: { label: d("Pijl"), key: "A", icon: Ga },
  pen: { label: d("Pen"), key: "P", icon: M8 },
  comment: { label: d("Opmerking"), key: "C", icon: tl },
  frame: { label: d("Kader"), key: "F", icon: Za }
}, Dr = ["rectangle", "ellipse", "diamond"], p_ = [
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
function xa(e, t, n) {
  e.select([]), e.tool.value = n, t.stage.value.focus({ preventScroll: !0 });
}
function v_(e, t, n, o, s, i) {
  const a = () => t.selected.value.length > 0;
  function l(p, v) {
    const m = {
      z: () => !e.readOnly && t.reverse(v.shiftKey),
      y: () => !e.readOnly && t.reverse(!0),
      d: () => !e.readOnly && a() && s.run("duplicate"),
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
      i.place({ x: n.camera.x, y: n.camera.y });
      return;
    }
    ["select", "hand", "pen"].includes(p) ? t.selected.value.length === 1 && t.edit(t.selected.value[0]) : t.create(p);
  }
  function f() {
    o.cancel(), t.panel.value ? t.panel.value = "" : t.draft.value ? t.draft.value = null : t.select([]), n.stage.value.focus({ preventScroll: !0 });
  }
  function u(p, v) {
    const m = v ? 10 : 1, y = (+(p === "arrowright") - +(p === "arrowleft")) * m, w = (+(p === "arrowdown") - +(p === "arrowup")) * m;
    if (a() && !e.readOnly) s.shift(y, w);
    else {
      const k = n.middle();
      n.place(n.camera, { x: k.x - y * 40, y: k.y - w * 40 });
    }
  }
  function h(p) {
    const v = p.key.toLowerCase();
    if (v === "escape") return f;
    if (p.ctrlKey || p.metaKey) return l(v, p);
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
    if (p.shiftKey && p.code === "Digit2" && a())
      return () => n.fit(t.displayedSelection.value, 2, "selection");
    if (v.startsWith("arrow")) return () => u(v, p.shiftKey);
    if (v === "enter") return c;
    if (e.readOnly && !["h", "v"].includes(v)) return null;
    if (["delete", "backspace"].includes(v) && a()) return () => s.run("delete");
    const m = Object.keys(wt).find((y) => wt[y].key.toLowerCase() === v);
    if (m) return () => xa(t, n, m);
  }
  return (p) => {
    if (!e.active || !t.ready.value || p.isComposing || p.target.matches("input,textarea,select") && p.key !== "Escape") return;
    const v = h(p);
    v && (p.preventDefault(), p.stopPropagation(), t.safely(v));
  };
}
function m_() {
  const e = /* @__PURE__ */ F(null), t = /* @__PURE__ */ Jo({ width: 0, height: 0 }), n = /* @__PURE__ */ Jo({ x: 0, y: 0, zoom: 1 }), o = () => ({ x: t.width / 2, y: t.height / 2 }), s = (w) => {
    const k = e.value.getBoundingClientRect();
    return { x: w.clientX - k.left, y: w.clientY - k.top };
  }, i = (w) => ({
    x: At(n.x + (w.x - t.width / 2) / n.zoom),
    y: At(n.y + (w.y - t.height / 2) / n.zoom)
  }), a = (w) => ({
    x: t.width / 2 + (w.x - n.x) * n.zoom,
    y: t.height / 2 + (w.y - n.y) * n.zoom
  }), l = U(() => {
    const w = a({ x: 0, y: 0 });
    return "translate(" + [w.x, w.y] + ") scale(" + n.zoom + ")";
  }), c = U(() => {
    const w = a({ x: 0, y: 0 });
    let k = 24 * n.zoom;
    for (; k < 16; ) k *= 2;
    for (; k > 36; ) k /= 2;
    return {
      backgroundSize: k + "px " + k + "px",
      backgroundPosition: w.x - k / 2 + "px " + (w.y - k / 2) + "px"
    };
  }), f = U(() => {
    const w = (t.width + 140) / n.zoom, k = (t.height + 140) / n.zoom;
    return { x: n.x - w / 2, y: n.y - k / 2, w, h: k };
  });
  function u(w, k, x = n.zoom) {
    n.zoom = tt(x, 5e-5, 5), n.x = At(w.x - (k.x - t.width / 2) / n.zoom), n.y = At(w.y - (k.y - t.height / 2) / n.zoom);
  }
  function h(w, k = o()) {
    u(i(k), k, w);
  }
  function p(w) {
    const k = w.deltaMode ? 22 : 1;
    if (w.shiftKey || Math.abs(w.deltaX) > Math.abs(w.deltaY)) {
      n.x = At(n.x + (w.deltaX || w.deltaY) * k / n.zoom);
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
    const _ = Et(w, 14), C = x !== "presentation" && (t.width <= 760 || t.height <= 580), O = t.width <= 760 || C ? 38 : 186, S = Math.max(100, t.width - O), j = x === "selection" ? 146 : C ? 78 : 92, B = C ? 126 : 92, A = Math.max(100, t.height - j - B), N = o();
    N.y += (j - B) / 2, u(Wt(_), N, Math.min(k, S / _.w, A / _.h));
  }
  let y;
  return ct(() => {
    const w = () => {
      t.width = e.value.clientWidth, t.height = e.value.clientHeight, t.width && t.height && v?.();
    };
    y = new ResizeObserver(w), y.observe(e.value), w();
  }), st(() => y?.disconnect()), { stage: e, size: t, camera: n, middle: o, local: s, world: i, screen: a, transform: l, grid: c, visible: f, place: u, zoom: h, wheel: p, fit: m };
}
const Zo = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), Pc = (e) => new Map(e.map((t) => [t.id, t]));
function Rr(e, { upserts: t = [], deletes: n = [] }) {
  Me(Array.isArray(t) && Array.isArray(n)), Me(t.length <= lo && n.length <= lo && n.every(_n));
  const o = t.map(Yl), s = /* @__PURE__ */ new Set([...n, ...o.map((f) => f.id)]);
  Me(s.size === t.length + n.length);
  const i = Pc(e), a = new Map(i);
  for (const f of n) a.delete(f);
  for (const f of o) a.set(f.id, f);
  const l = [];
  for (const f of s)
    Zo(i.get(f), a.get(f)) || l.push({ id: f, from: i.get(f), to: a.get(f) });
  if (!l.length) return null;
  const c = [...a.values()];
  return ra(c), { next: c, edits: l, size: JSON.stringify(l).length };
}
const hu = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function g_(e, t, n) {
  const o = { ...e, votes: { ...e.votes } }, s = hu.every((i) => Zo(e[i], n[i]));
  for (const i of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    i === "votes" || Zo(t[i], n[i]) || (hu.includes(i) ? s : Zo(e[i], n[i])) && (Object.hasOwn(t, i) ? o[i] = t[i] : delete o[i]);
  for (const i of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(n.votes)]))
    t.votes[i] === n.votes[i] || e.votes[i] !== n.votes[i] || (t.votes[i] ? o.votes[i] = !0 : delete o.votes[i]);
  return o;
}
function y_(e, t) {
  const n = Pc(e), o = { upserts: [], deletes: [] }, s = new Set(e.filter((i) => i.type === "comment").map((i) => i.parent));
  for (const { id: i, from: a, to: l } of t) {
    const c = n.get(i);
    Zo(c, l) ? a ? o.upserts.push(a) : s.has(i) || o.deletes.push(i) : c && a && l && c.type === l.type && !c.locked && o.upserts.push(g_(c, a, l));
  }
  return o;
}
function b_(e, t) {
  e.push(t);
  let n = 0;
  for (let o = e.length - 1; o >= 0; --o)
    if (n += e[o].size, e.length - o > 100 || n > 12 * 1024 * 1024) {
      e.splice(0, o + 1);
      break;
    }
}
function $l(e = []) {
  let t = e;
  const n = [], o = [];
  function s(l, c) {
    if (!l) return null;
    const { next: f, edits: u, size: h } = l;
    return c && b_(c, { edits: u, size: h }), t = f, {
      upserts: u.filter((p) => p.to).map((p) => p.to),
      deletes: u.filter((p) => !p.to).map((p) => p.id)
    };
  }
  const i = (l) => l.at(-1)?.edits.every(({ from: c, to: f }) => (f ?? c).type !== "comment") ?? !1;
  function a(l, c, f) {
    for (; l.length; ) {
      if (f && !i(l)) return null;
      const u = Rr(t, y_(t, l.at(-1).edits));
      if (l.pop(), u) return s(u, c);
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
    canReverse(l) {
      return i(l ? o : n);
    },
    commit(l) {
      const c = s(Rr(t, l), n);
      return c && (o.length = 0), c;
    },
    undo(l = !1) {
      return a(n, o, l);
    },
    redo(l = !1) {
      return a(o, n, l);
    },
    applyPatch(l) {
      s(Rr(t, l));
    },
    replace(l) {
      const c = Pc(t);
      t = Ua({ version: 1, items: l }).items.map((u) => {
        const h = c.get(u.id);
        return Zo(u, h) ? h : u;
      });
    }
  };
}
function w_({ base: e, text: t, fresh: n }, o, s) {
  const i = Math.max(0, ...s.map((a) => a.z)) + 1;
  return n ? t.trim() || e.type !== "text" ? { ...e, text: t, z: i } : null : t === e.text || o?.text === t ? null : !o || o.locked || o.text !== e.text ? zn({ ...e, text: t, id: hs(), votes: {}, z: i }, e.w + 24, 0) : { ...o, text: t };
}
function k_(e, { ready: t, draft: n, index: o, items: s, commit: i, accept: a, select: l, notice: c }) {
  let f;
  const u = () => n.value && w_(n.value, o.value.get(n.value.base.id), s.value);
  function h(w) {
    w && n.value && ((n.value.fresh || w.id !== n.value.base.id) && l([w]), !n.value.fresh && w.id !== n.value.base.id && c(d("Iemand anders heeft dit object gewijzigd. Jouw tekst staat in een kopie."))), n.value = null;
  }
  function p() {
    if (!n.value || e.readOnly) return;
    const w = u();
    w && i([w]), h(w);
  }
  async function v() {
    return Me(t.value), p(), ra(s.value);
  }
  async function m() {
    Me(t.value), f = null;
    const w = u(), k = $l(s.value);
    w && k.commit({ upserts: [w] });
    const x = ra(k.items);
    return f = { base: s.value, draft: n.value, text: n.value?.text, entry: w }, x;
  }
  function y() {
    return Me(f && s.value === f.base && n.value === f.draft && n.value?.text === f.text), f.entry && a(f.entry), h(f.entry), f = null, s.value;
  }
  return { finish: p, serialize: v, serializeCopy: m, acceptCopy: y };
}
function x_(e, t, n) {
  const o = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ Ne([]), i = U(() => s.value.filter((X) => X.type !== "comment")), a = U(() => new Map(i.value.map((X) => [X.id, X]))), l = U(() => i.value.map((X) => oo(X, a.value)).sort(Ql)), c = U(() => l.value.filter((X) => X.type === "frame")), f = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F([]), p = U(() => h.value.map((X) => a.value.get(X)).filter(Boolean)), v = U(() => p.value.map((X) => oo(X, a.value))), m = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(null), k = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F("select"), _ = /* @__PURE__ */ F({}), C = /* @__PURE__ */ F("");
  let O = $l(), S, j = !1;
  function B(X) {
    clearTimeout(S), k.value = X, S = setTimeout(() => {
      k.value = "";
    }, 5e3);
  }
  function A(X) {
    try {
      return X();
    } catch (ue) {
      B(ue.message);
    }
  }
  function N() {
    if (Me(o.value && e.active), e.readOnly) throw Error(d("Dit whiteboard is alleen-lezen."));
  }
  function q(X) {
    return s.value = O.items, h.value = h.value.filter((ue) => a.value.has(ue)), !h.value.length && C.value === "detail" && (C.value = ""), m.value = O.canUndo, y.value = O.canRedo, X && (t("patch", X), t("dirty", !0)), !!X;
  }
  function I(X, ue = []) {
    return N(), q(O.commit({ upserts: X, deletes: ue }));
  }
  function H(X = !1, ue = !1) {
    N();
    const ve = X ? O.redo(ue) : O.undo(ue);
    return q(ve);
  }
  function R(X) {
    O.replace(X), q();
  }
  function T(X) {
    O.applyPatch(X), q();
  }
  function D(X) {
    h.value = X.map((ue) => ue.id), x.value = "select", C.value = "";
  }
  function G(X, ue = !0) {
    const ve = Math.max(0, ...s.value.map((z) => z.z)) + 1;
    return I(X.map((z, E) => ({ ...z, z: ve + E }))), ue && D(X), X.map((z) => z.id);
  }
  function ne(X) {
    const ue = new Set(X.map((E) => E.id)), z = i.value.filter(
      (E) => E.type === "arrow" && !ue.has(E.id) && (ue.has(E.from) || ue.has(E.to))
    ).map((E) => {
      const K = td(E, a.value);
      return E.from && !ue.has(E.from) && (K.from = E.from), E.to && !ue.has(E.to) && (K.to = E.to), K;
    });
    I(z, [...ue]);
  }
  function ae(X) {
    Me(mn(X));
    const ue = zn({ ...X, id: hs(), votes: {}, text: "", locked: !1 }, X.w + 90, 0);
    G([nc(X, ue), ue], !1), be(a.value.get(ue.id));
  }
  function te(X) {
    const ue = Et(l.value), ve = Et(X), z = Wt(ve), E = ue ? { x: ue.x + ue.w + 100 + ve.w / 2, y: ue.y + ve.h / 2 } : n.camera, K = X.map((V) => zn(V, E.x - z.x, E.y - z.y)), Q = G(K, !1);
    return D([]), n.fit(K), Q;
  }
  function W(X, ue = !1) {
    const ve = lc(X, { x: 0, y: 0 });
    if (ue) for (const z of ve) z.type === "note" && (z.text = "");
    return te(ve);
  }
  function le(X) {
    Me(X), D([X]), n.fit([oo(X, a.value)], 1.4, e.readOnly ? "artwork" : "selection"), n.stage.value.focus({ preventScroll: !0 });
  }
  function be(X, ue = !1) {
    if (!(!X || ["pen", "arrow"].includes(X.type))) {
      if (e.readOnly || X.locked) {
        !ue && X.text && (D([X]), C.value = "detail");
        return;
      }
      D(ue ? [] : [X]), w.value = { base: X, text: X.text, fresh: ue };
    }
  }
  function ce(X, ue = n.camera) {
    const ve = _.value[X], z = Jl(co(X, ve ? { color: ve } : {}), ue);
    fe(z);
  }
  function fe(X) {
    ["note", "text", "frame"].includes(X.type) ? be(X, !0) : G([X], X.type !== "pen");
  }
  const he = k_(e, {
    ready: o,
    draft: w,
    index: a,
    items: s,
    commit: I,
    select: D,
    notice: B,
    accept(X) {
      O.commit({ upserts: [X] }), q();
    }
  });
  function xe(X) {
    Me(X && _n(e.actor));
    const ue = { ...X.votes };
    return Object.hasOwn(ue, e.actor) ? delete ue[e.actor] : ue[e.actor] = !0, I([{ ...X, votes: ue }]), Object.hasOwn(ue, e.actor);
  }
  return _e(
    () => e.readOnly,
    (X) => {
      X && (w.value?.text === w.value?.base.text && (w.value = null), C.value !== "comments" && D([]));
    }
  ), ct(async () => {
    try {
      const X = await Q2(e.source);
      if (j) return;
      O = $l(X.items), q(), o.value = !0, n.fit(l.value), t("ready");
    } catch (X) {
      j || t("error", X.message);
    }
  }), st(() => {
    j = !0, clearTimeout(S);
  }), {
    items: s,
    sorted: l,
    index: a,
    artwork: i,
    frames: c,
    presenting: f,
    commenting: u,
    canReverse: (X) => O.canReverse(X),
    ids: h,
    selected: p,
    displayedSelection: v,
    canUndo: m,
    canRedo: y,
    draft: w,
    message: k,
    tool: x,
    palette: _,
    panel: C,
    ready: o,
    notice: B,
    safely: A,
    writable: N,
    commit: I,
    reverse: H,
    applyRemote: R,
    applyPatch: T,
    select: D,
    insert: G,
    extend: ae,
    remove: ne,
    append: te,
    template: W,
    focus: le,
    edit: be,
    create: ce,
    placeItem: fe,
    ...he,
    vote: xe,
    saved: () => t("dirty", !1)
  };
}
function $_(e, t, n, o) {
  let s, i = !1, a = !1;
  const l = () => ({ ...o.camera });
  function c(u) {
    if (!u) {
      a = !1;
      return;
    }
    const { x: h, y: p, zoom: v } = u;
    ![h, p, v].every(Number.isFinite) || Math.abs(h) > dt || Math.abs(p) > dt || v <= 0 || v > 5 || (clearTimeout(s), s = null, i = !0, a = !0, o.place({ x: h, y: p }, o.middle(), v), i = !1);
  }
  function f() {
    s = null, e.active && !a && t("viewport", l());
  }
  return _e(
    o.camera,
    () => {
      i || !e.active || !n.ready.value || (a && (a = !1, t("unfollow")), s ||= setTimeout(f, 100));
    },
    { flush: "sync" }
  ), st(() => clearTimeout(s)), { viewport: l, follow: c };
}
function M_(e) {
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
function __(e, t, n) {
  const o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(!1), l = U(() => M_(t.items.value)), c = U(() => l.value.find(({ root: j }) => j.id === o.value)), f = U(() => !!o.value && !c.value), u = U(() => l.value.filter(({ root: j }) => !j.resolved).length), h = U(() => !e.readOnly && _n(e.actor)), p = U(() => !!i.value.trim()), v = /* @__PURE__ */ Jo(/* @__PURE__ */ new Map()), m = U(() => v.size > 0 || p.value);
  function y(j, B = null) {
    p.value && o.value !== null && v.set(o.value, { text: i.value, point: s.value }), o.value = j, i.value = v.get(j)?.text || "", s.value = B || v.get(j)?.point || null, v.delete(j);
  }
  function w(j) {
    h.value && (t.select([]), y("", j), t.panel.value = "comments");
  }
  function k(j, B = !1) {
    t.select([]);
    const A = l.value.find(({ root: N }) => N.id === j)?.root;
    if (y(j, A ? { x: A.x, y: A.y } : null), t.panel.value = "comments", A && (a.value = A.resolved), B && s.value) {
      const N = n.size.width > 600 ? 320 : 0;
      n.place(
        s.value,
        { x: (n.size.width - N) / 2, y: n.size.height / 2 },
        Math.max(n.camera.zoom, 0.65)
      );
    }
  }
  function x() {
    y(null);
  }
  function _() {
    i.value = "", c.value || x();
  }
  function C(j = !1) {
    Me(h.value && p.value && f.value === j);
    const B = c.value?.root, A = B || s.value;
    Me(A && !B?.resolved);
    const N = (e.displayName?.trim() || d("Deelnemer")).slice(0, 100).replace(new RegExp("\\p{Cs}$", "u"), ""), q = co("comment", {
      x: A.x,
      y: A.y,
      text: i.value.trim(),
      author: N,
      by: e.actor,
      at: Date.now(),
      parent: B?.id || null,
      resolved: !1
    });
    t.insert([q], !1), i.value = "", k(B?.id || q.id);
  }
  function O() {
    const j = c.value.root;
    t.commit([{ ...j, resolved: !j.resolved }]), x();
  }
  function S(j) {
    Me(j.by === e.actor && (j.parent || !c.value.replies.length)), t.commit([], [j.id]), o.value === j.id && x();
  }
  return _e(
    () => t.panel.value,
    (j) => {
      j !== "comments" && x();
    }
  ), _e([p, t.panel], () => {
    t.commenting.value = t.panel.value === "comments" && p.value;
  }), {
    current: o,
    point: s,
    text: i,
    resolved: a,
    threads: l,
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
    post: C,
    toggle: O,
    remove: S
  };
}
const z_ = ["title", "aria-label"], ge = {
  __name: "BoardButton",
  props: { label: { type: String, required: !0 }, shortcut: String, icon: [Object, Function] },
  setup(e) {
    return (t, n) => (g(), $("button", {
      type: "button",
      class: Qe(["wb-button", { "wb-icon-only": e.icon && !t.$slots.default }]),
      title: e.shortcut ? e.label + " (" + e.shortcut + ")" : e.label,
      "aria-label": e.label
    }, [
      e.icon ? (g(), se(Gt(e.icon), {
        key: 0,
        "aria-hidden": "true"
      })) : L("", !0),
      n2(t.$slots, "default")
    ], 10, z_));
  }
}, C_ = { class: "wb-pins" }, S_ = ["title", "aria-label", "aria-description", "aria-pressed", "onClick"], E_ = { key: 0 }, O_ = ["aria-label"], j_ = { class: "wb-heading" }, L_ = {
  key: 0,
  class: "wb-draft-list"
}, A_ = ["onClick"], T_ = { class: "wb-tabs" }, P_ = { class: "wb-thread-list" }, I_ = ["onClick"], D_ = { class: "wb-initials" }, R_ = {
  key: 0,
  class: "wb-empty-comments"
}, N_ = { class: "wb-initials" }, B_ = {
  key: 2,
  role: "status"
}, V_ = ["maxlength", "readonly", "aria-label", "placeholder"], F_ = { class: "wb-post-row" }, q_ = { key: 1 }, H_ = {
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
      thread: i,
      point: a,
      text: l,
      threads: c,
      canWrite: f,
      pending: u,
      resolved: h,
      detached: p,
      drafts: v,
      open: m,
      back: y,
      discard: w,
      post: k,
      toggle: x,
      remove: _
    } = t.discussion, C = U(() => c.value.filter(({ root: R }) => R.resolved === h.value)), O = /* @__PURE__ */ F(null), S = /* @__PURE__ */ F(null), j = new Intl.DateTimeFormat(ts, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), B = (R) => R.split(/\s+/).slice(0, 2).map((T) => Array.from(T)[0]).join("").toUpperCase();
    function A(R) {
      const { x: T, y: D } = t.view.screen(R);
      return { left: T + "px", top: D + "px" };
    }
    const N = U(() => !f.value || !!i.value?.root.resolved), q = U(() => p.value ? d("Als nieuwe opmerking plaatsen") : i.value ? d("Antwoorden") : d("Plaatsen"));
    function I(R, T) {
      const D = T.length ? " " + T.length : "";
      return d("Opmerking van {name}", { name: R.author }) + " · " + B(R.author) + D;
    }
    function H(R = !1) {
      N.value || p.value !== R || !u.value || (o(() => k(R)), yt(() => {
        S.value && (S.value.scrollTop = S.value.scrollHeight);
      }));
    }
    return _e(a, async () => {
      await yt(), a.value && !i.value && O.value?.focus({ preventScroll: !0 });
    }), (R, T) => (g(), $(Z, null, [
      b("div", C_, [
        (g(!0), $(Z, null, ye(r(c), ({ root: D, replies: G }) => (g(), $(Z, {
          key: D.id
        }, [
          !D.resolved || r(s) === D.id ? (g(), $("button", {
            key: 0,
            type: "button",
            class: "wb-pin",
            style: Ie(A(D)),
            title: D.author + " · " + D.text.slice(0, 160),
            "aria-label": I(D, G),
            "aria-description": r(d)("Antwoorden: {count}", { count: G.length }),
            "aria-pressed": r(s) === D.id,
            onClick: (ne) => r(m)(D.id)
          }, [
            re(M(B(D.author)), 1),
            G.length ? (g(), $("small", E_, M(" " + G.length), 1)) : L("", !0)
          ], 12, S_)) : L("", !0)
        ], 64))), 128)),
        r(a) && !r(i) ? (g(), $("span", {
          key: 0,
          class: "wb-pin wb-new-pin",
          style: Ie(A(r(a)))
        }, [
          P(r(tl))
        ], 4)) : L("", !0)
      ]),
      r(n) === "comments" ? (g(), $("aside", {
        key: 0,
        class: "wb-box wb-pop wb-comments",
        "aria-label": r(d)("Opmerkingen")
      }, [
        b("div", j_, [
          r(i) || r(a) ? (g(), se(ge, {
            key: 0,
            label: r(d)("Terug"),
            icon: r(rd),
            onClick: r(y)
          }, null, 8, ["label", "icon", "onClick"])) : L("", !0),
          b("h3", null, M(r(i) ? r(d)("Gesprek") : r(a) ? r(d)("Nieuwe opmerking") : r(d)("Opmerkingen")), 1),
          P(ge, {
            icon: r(_t),
            label: r(d)("Sluiten"),
            onClick: T[0] || (T[0] = (D) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        !r(i) && !r(a) ? (g(), $(Z, { key: 0 }, [
          r(v).size ? (g(), $("div", L_, [
            (g(!0), $(Z, null, ye(r(v), ([D, G]) => (g(), $("button", {
              key: D,
              type: "button",
              class: "wb-thread",
              onClick: (ne) => r(m)(D, !0)
            }, [
              P(r(kd), { "aria-hidden": "true" }),
              b("span", null, [
                b("b", null, M(r(d)("Concept")), 1),
                b("span", null, M(G.text), 1)
              ])
            ], 8, A_))), 128))
          ])) : L("", !0),
          b("div", T_, [
            P(ge, {
              label: r(d)("Open"),
              "aria-pressed": !r(h),
              onClick: T[1] || (T[1] = (D) => h.value = !1)
            }, {
              default: Le(() => [
                re(M(r(d)("Open")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"]),
            P(ge, {
              label: r(d)("Afgehandeld"),
              "aria-pressed": r(h),
              onClick: T[2] || (T[2] = (D) => h.value = !0)
            }, {
              default: Le(() => [
                re(M(r(d)("Afgehandeld")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"])
          ]),
          b("div", P_, [
            (g(!0), $(Z, null, ye(C.value, ({ root: D, replies: G }) => (g(), $("button", {
              key: D.id,
              type: "button",
              class: "wb-thread",
              onClick: (ne) => r(m)(D.id, !0)
            }, [
              b("span", D_, M(B(D.author)), 1),
              b("span", null, [
                b("b", null, M(D.author), 1),
                b("span", null, M(D.text), 1),
                b("small", null, M(r(j).format(D.at)) + " · " + M(r(d)("Antwoorden: {count}", { count: G.length })), 1)
              ])
            ], 8, I_))), 128)),
            C.value.length ? L("", !0) : (g(), $("div", R_, [
              P(r(tl)),
              b("p", null, M(r(h) ? r(d)("Geen afgehandelde gesprekken") : r(d)("Nog geen open gesprekken")), 1)
            ]))
          ]),
          r(f) ? (g(), se(ge, {
            key: 1,
            label: r(d)("Opmerking plaatsen"),
            icon: r(a8),
            class: "wb-primary",
            onClick: T[3] || (T[3] = (D) => r(xa)(e.board, e.view, "comment"))
          }, {
            default: Le(() => [
              re(M(r(d)("Opmerking plaatsen")), 1)
            ]),
            _: 1
          }, 8, ["label", "icon"])) : L("", !0)
        ], 64)) : (g(), $(Z, { key: 1 }, [
          r(i) ? (g(), $("div", {
            key: 0,
            ref_key: "scroller",
            ref: S,
            class: "wb-thread-list"
          }, [
            (g(!0), $(Z, null, ye([r(i).root, ...r(i).replies], (D) => (g(), $("article", {
              key: D.id,
              class: "wb-thread"
            }, [
              b("span", N_, M(B(D.author)), 1),
              b("span", null, [
                b("b", null, M(D.author), 1),
                b("small", null, M(r(j).format(D.at)), 1),
                b("span", null, M(D.text), 1)
              ]),
              r(f) && e.actor === D.by && (D.parent || !r(i).replies.length) ? (g(), se(ge, {
                key: 0,
                icon: r(rs),
                label: r(d)("Opmerking verwijderen"),
                onClick: (G) => r(o)(() => r(_)(D))
              }, null, 8, ["icon", "label", "onClick"])) : L("", !0)
            ]))), 128))
          ], 512)) : L("", !0),
          r(i) && r(f) ? (g(), se(ge, {
            key: 1,
            icon: r(i).root.resolved ? r(So) : r(Sv),
            label: r(i).root.resolved ? r(d)("Heropenen") : r(d)("Afhandelen"),
            onClick: T[4] || (T[4] = (D) => r(o)(r(x)))
          }, {
            default: Le(() => [
              re(M(r(i).root.resolved ? r(d)("Heropenen") : r(d)("Afhandelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : L("", !0),
          r(p) ? (g(), $("p", B_, M(r(d)("Het oorspronkelijke gesprek is verwijderd.")), 1)) : L("", !0),
          r(u) || !N.value && !r(p) ? (g(), $("form", {
            key: 3,
            class: "wb-reply",
            onSubmit: T[9] || (T[9] = Be((D) => H(), ["prevent"]))
          }, [
            Tt(b("textarea", {
              ref_key: "editor",
              ref: O,
              "onUpdate:modelValue": T[5] || (T[5] = (D) => /* @__PURE__ */ ot(l) ? l.value = D : null),
              rows: "3",
              maxlength: r(Xs),
              readonly: N.value,
              "aria-label": r(i) ? r(d)("Antwoord") : r(d)("Opmerking"),
              placeholder: r(i) ? r(d)("Schrijf een antwoord…") : r(d)("Laat een opmerking achter…"),
              onKeydown: [
                T[6] || (T[6] = Pt(Be((D) => H(), ["ctrl", "prevent"]), ["enter"])),
                T[7] || (T[7] = Pt(Be((D) => H(), ["meta", "prevent"]), ["enter"]))
              ]
            }, null, 40, V_), [
              [xn, r(l)]
            ]),
            b("div", F_, [
              r(u) ? (g(), se(ge, {
                key: 0,
                icon: r(rs),
                label: r(d)("Concept verwijderen"),
                onClick: r(w)
              }, null, 8, ["icon", "label", "onClick"])) : L("", !0),
              N.value ? (g(), $("span", q_, M(r(d)("Alleen-lezen")), 1)) : (g(), se(ge, {
                key: 2,
                icon: r(i) ? r(kv) : r(Xa),
                label: q.value,
                class: "wb-primary",
                disabled: !r(u),
                onClick: T[8] || (T[8] = (D) => H(r(p)))
              }, {
                default: Le(() => [
                  re(M(q.value), 1)
                ]),
                _: 1
              }, 8, ["icon", "label", "disabled"]))
            ])
          ], 32)) : L("", !0)
        ], 64))
      ], 8, O_)) : L("", !0)
    ], 64));
  }
};
function U_(e, t) {
  const { frames: n, presenting: o, sorted: s } = e, i = /* @__PURE__ */ F(null), a = U(() => n.value.findIndex((w) => w.id === o.value)), l = U(() => n.value[a.value]), c = U(() => !!o.value), f = U(() => {
    const w = l.value || Et(s.value);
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
    c.value && t.fit(l.value ? [l.value] : s.value, 3, "presentation");
  }
  async function p(w) {
    u = { ...t.camera };
    const k = e.selected.value.find((x) => x.type === "frame");
    e.select([]), o.value = (w || k || n.value[0])?.id || "*", h(), await yt(), i.value?.focus({ preventScroll: !0 });
  }
  function v() {
    o.value = "", u && t.place(u, t.middle(), u.zoom), yt(() => t.stage.value?.focus({ preventScroll: !0 }));
  }
  function m(w) {
    if (!n.value.length) return;
    const k = tt(a.value + w, 0, n.value.length - 1);
    o.value = n.value[k].id, h();
  }
  function y(w) {
    const k = {
      ArrowLeft: () => m(-1),
      ArrowRight: () => m(1),
      PageUp: () => m(-1),
      PageDown: () => m(1),
      Escape: v
    };
    Object.hasOwn(k, w.key) && (w.preventDefault(), w.stopPropagation(), k[w.key]());
  }
  return _e([l, t.size], () => {
    c.value && (!l.value && o.value !== "*" ? v() : h());
  }), { root: i, current: a, frame: l, frames: n, active: c, spotlight: f, start: p, step: m, stop: v, keydown: y };
}
const K_ = ["aria-label"], W_ = { class: "wb-show-bar wb-box" }, G_ = ["aria-label"], X_ = { class: "wb-heading" }, Z_ = {
  key: 0,
  class: "wb-empty-comments"
}, Y_ = {
  key: 1,
  class: "wb-frame-list"
}, J_ = ["onClick"], Q_ = ["aria-label"], ez = { class: "wb-heading" }, tz = ["viewBox"], nz = ["x", "y", "width", "height", "fill", "opacity"], oz = {
  __name: "BoardFrames",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    show: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { root: n, frame: o, frames: s, current: i, active: a, spotlight: l, start: c, step: f, stop: u } = t.show, { panel: h, sorted: p, focus: v } = t.board, { camera: m, size: y, place: w, middle: k } = t.view, x = /* @__PURE__ */ F(8), _ = /* @__PURE__ */ F(null), C = U(() => {
      const B = Et(p.value, 36);
      return B ? [B.x, B.y, B.w, B.h].join(" ") : "0 0 1 1";
    }), O = U(() => {
      const B = y.width / m.zoom, A = y.height / m.zoom;
      return { x: m.x - B / 2, y: m.y - A / 2, width: B, height: A };
    }), S = (B) => p.value.filter((A) => la(A, B)).slice(0, 60);
    function j(B) {
      const N = new DOMPoint(B.clientX, B.clientY).matrixTransform(_.value.getScreenCTM().inverse());
      w(N, k());
    }
    return (B, A) => r(a) ? (g(), $("div", {
      key: 0,
      ref_key: "root",
      ref: n,
      class: "wb-show",
      tabindex: "-1",
      role: "region",
      "aria-label": r(d)("Presentatie")
    }, [
      b("div", {
        class: "wb-spotlight",
        style: Ie(r(l))
      }, null, 4),
      b("div", W_, [
        P(r(f8), { "aria-hidden": "true" }),
        b("b", null, M(r(o)?.text || r(d)("Whiteboard")), 1),
        r(s).length ? (g(), $(Z, { key: 0 }, [
          P(ge, {
            icon: r(ld),
            label: r(d)("Vorig kader"),
            disabled: r(i) <= 0,
            onClick: A[0] || (A[0] = (N) => r(f)(-1))
          }, null, 8, ["icon", "label", "disabled"]),
          b("span", null, M(r(i) + 1) + " / " + M(r(s).length), 1),
          P(ge, {
            icon: r(as),
            label: r(d)("Volgend kader"),
            disabled: r(i) >= r(s).length - 1,
            onClick: A[1] || (A[1] = (N) => r(f)(1))
          }, null, 8, ["icon", "label", "disabled"])
        ], 64)) : L("", !0),
        A[5] || (A[5] = b("i", { class: "wb-divider" }, null, -1)),
        P(ge, {
          icon: r(_t),
          label: r(d)("Presentatie beëindigen"),
          shortcut: "Esc",
          onClick: r(u)
        }, null, 8, ["icon", "label", "onClick"])
      ])
    ], 8, K_)) : r(h) === "frames" ? (g(), $("aside", {
      key: 1,
      class: "wb-box wb-pop wb-frames",
      "aria-label": r(d)("Kaders")
    }, [
      b("div", X_, [
        b("h3", null, M(r(d)("Kaders")), 1),
        P(ge, {
          label: r(d)("Sluiten"),
          icon: r(_t),
          onClick: A[2] || (A[2] = (N) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      r(s).length ? (g(), $("div", Y_, [
        (g(!0), $(Z, null, ye(r(s).slice(0, x.value), (N, q) => (g(), $("div", {
          key: N.id
        }, [
          b("button", {
            type: "button",
            class: "wb-frame-row",
            onClick: (I) => r(v)(N)
          }, [
            P(Ka, {
              items: S(N),
              frame: N,
              padding: 5
            }, null, 8, ["items", "frame"]),
            b("span", null, [
              b("small", null, M(r(d)("Kader {number}", { number: q + 1 })), 1),
              b("b", null, M(N.text || r(d)("Naamloos")), 1)
            ])
          ], 8, J_),
          P(ge, {
            icon: r(Js),
            label: r(d)("Presenteren vanaf kader {number}", { number: q + 1 }),
            onClick: (I) => r(c)(N)
          }, null, 8, ["icon", "label", "onClick"])
        ]))), 128)),
        x.value < r(s).length ? (g(), se(ge, {
          key: 0,
          label: r(d)("Meer laden"),
          onClick: A[3] || (A[3] = (N) => x.value += 8)
        }, {
          default: Le(() => [
            re(M(r(d)("Meer laden")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : L("", !0)
      ])) : (g(), $("div", Z_, [
        P(r(Za)),
        b("p", null, M(r(d)("Voeg een kader toe om dit deel van het bord te presenteren.")), 1)
      ]))
    ], 8, G_)) : r(h) === "map" ? (g(), $("aside", {
      key: 2,
      class: "wb-box wb-pop wb-map",
      "aria-label": r(d)("Minikaart")
    }, [
      b("div", ez, [
        b("h3", null, M(r(d)("Minikaart")), 1),
        P(ge, {
          label: r(d)("Sluiten"),
          icon: r(_t),
          onClick: A[4] || (A[4] = (N) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      (g(), $("svg", {
        ref_key: "map",
        ref: _,
        viewBox: C.value,
        width: "100%",
        height: "150",
        "aria-hidden": "true",
        onPointerdown: j
      }, [
        (g(!0), $(Z, null, ye(r(p), (N) => (g(), $("rect", {
          key: N.id,
          x: N.x,
          y: N.y,
          width: N.w,
          height: N.h,
          fill: N.color,
          opacity: N.type === "frame" ? 0.2 : 0.95
        }, null, 8, nz))), 128)),
        b("rect", Ho(O.value, {
          class: "wb-marquee",
          "vector-effect": "non-scaling-stroke"
        }), null, 16)
      ], 40, tz))
    ], 8, Q_)) : L("", !0);
  }
}, sz = ["aria-label"], iz = {
  key: 0,
  class: "wb-divider"
}, az = {
  key: 0,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round"
}, rz = {
  key: 1,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round",
  "stroke-width": "1.5"
}, lz = {
  key: 2,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "stroke-width": "1.7"
}, cz = {
  class: "wb-hover-key",
  "aria-hidden": "true"
}, uz = {
  key: 0,
  class: "wb-tool-options wb-box"
}, dz = { class: "wb-heading" }, fz = {
  key: 0,
  class: "wb-shape-picker"
}, hz = { class: "wb-swatches" }, pz = {
  key: 1,
  class: "wb-paste-hint"
}, vz = {
  __name: "BoardTools",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    readOnly: Boolean,
    canComment: Boolean
  },
  setup(e) {
    const t = e, { tool: n, palette: o, panel: s } = t.board, i = /* @__PURE__ */ F(!1), a = U(() => Dr.includes(n.value)), l = U(() => {
      const h = ["select", "hand"];
      return t.readOnly || (h.push("note", "text", a.value ? n.value : "rectangle", "arrow", "pen", "frame"), t.canComment && h.push("comment")), h;
    }), c = U(() => ["arrow", "pen", "text"].includes(n.value) ? Mo : No);
    function f(h) {
      i.value = h !== n.value || !i.value, xa(t.board, t.view, h);
    }
    function u(h) {
      o.value[n.value] = h, i.value = !1, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return (h, p) => (g(), $(Z, null, [
      b("div", {
        class: "wb-tools wb-box",
        role: "group",
        "aria-label": r(d)("Gereedschap")
      }, [
        (g(!0), $(Z, null, ye(l.value, (v) => (g(), $(Z, { key: v }, [
          v === "note" || v === "frame" ? (g(), $("i", iz)) : L("", !0),
          P(ge, {
            label: r(wt)[v].label,
            shortcut: r(wt)[v].key,
            "aria-pressed": r(n) === v,
            "data-tool": v,
            onClick: (m) => f(v)
          }, {
            default: Le(() => [
              v === "note" ? (g(), $("svg", az, [...p[1] || (p[1] = [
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
              ])])) : r(Dr).includes(v) ? (g(), $("svg", rz, [...p[2] || (p[2] = [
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
              ])])) : v === "pen" ? (g(), $("svg", lz, [...p[3] || (p[3] = [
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
              ])])) : (g(), se(Gt(r(wt)[v].icon), {
                key: 3,
                "aria-hidden": "true"
              })),
              b("span", cz, [
                re(M(r(wt)[v].label), 1),
                b("kbd", null, M(r(wt)[v].key), 1)
              ])
            ]),
            _: 2
          }, 1032, ["label", "shortcut", "aria-pressed", "data-tool", "onClick"])
        ], 64))), 128))
      ], 8, sz),
      !e.readOnly && i.value && !r(s) && !["select", "hand", "frame", "comment"].includes(r(n)) ? (g(), $("div", uz, [
        b("div", dz, [
          b("h3", null, M(a.value ? r(d)("Vormen") : r(wt)[r(n)].label), 1),
          P(ge, {
            label: r(d)("Sluiten"),
            icon: r(_t),
            onClick: p[0] || (p[0] = (v) => i.value = !1)
          }, null, 8, ["label", "icon"])
        ]),
        a.value ? (g(), $("div", fz, [
          (g(!0), $(Z, null, ye(r(Dr), (v) => (g(), se(ge, {
            key: v,
            icon: r(wt)[v].icon,
            label: r(wt)[v].label,
            "aria-pressed": r(n) === v,
            onClick: (m) => r(xa)(e.board, e.view, v)
          }, null, 8, ["icon", "label", "aria-pressed", "onClick"]))), 128))
        ])) : L("", !0),
        b("div", hz, [
          (g(!0), $(Z, null, ye(c.value, (v) => (g(), se(ge, {
            key: v,
            label: r(d)("Kleur {color}", { color: v }),
            "aria-pressed": (r(o)[r(n)] || r(Pp)(r(n))) === v,
            onClick: (m) => u(v)
          }, {
            default: Le(() => [
              b("span", {
                style: Ie({ backgroundColor: v })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ]),
        r(n) === "note" ? (g(), $("p", pz, M(r(d)("Plak een lijst op het bord om meerdere notities te maken.")), 1)) : L("", !0)
      ])) : L("", !0)
    ], 64));
  }
};
function mz(e, t) {
  const n = e.filter((o) => !o.locked);
  return Ds(n, t).filter((o) => !o.locked);
}
function gz(e, t) {
  return t && !t.locked && ["x", "y", "w", "h"].every((n) => t[n] === e[n]);
}
function yz(e, t, n, o, s) {
  const i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ Ne(null), l = /* @__PURE__ */ Ne([]), c = /* @__PURE__ */ F(""), f = U(() => o.transform.value + c.value), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ Ne(null), p = /* @__PURE__ */ new Map();
  let v = null, m = -1 / 0;
  const y = U(() => {
    const R = new Map(n.sorted.value.map((T) => [T.id, T]));
    for (const T of l.value) R.set(T.id, T);
    if (n.draft.value) {
      const T = n.draft.value.base;
      R.set(T.id, T);
    }
    return [...R.values()].map((T) => oo(T, R)).filter((T) => la(T, o.visible.value));
  }), w = U(() => {
    if (!n.selected.value.length || n.draft.value || n.tool.value !== "select") return null;
    const R = new Map(l.value.map((T) => [T.id, T]));
    return Et(n.selected.value.map((T) => R.get(T.id) || oo(T, n.index.value)));
  }), k = U(() => i.value || n.tool.value === "hand" ? u.value ? "grabbing" : "grab" : n.tool.value === "text" ? "text" : n.tool.value === "select" ? "default" : "crosshair");
  function x() {
    v = null, l.value = [], c.value = "", a.value = null, u.value = !1, h.value = null;
  }
  function _() {
    p.clear(), i.value = !1, x();
  }
  _e(() => [e.active, e.readOnly], _);
  function C() {
    const R = [...p.values()].slice(0, 2);
    return { point: Wt(Et(R)), length: Math.max(Bi(...R), 1) };
  }
  function O(R, T) {
    const D = R.target.closest("[data-item]")?.dataset.item, G = R.target.closest("[data-corner]")?.dataset.corner, ne = n.index.value.get(D);
    if (G && !e.readOnly)
      return { kind: "resize", start: T, corner: G, entries: n.selected.value };
    if (!ne)
      return R.shiftKey || n.select([]), { kind: "area", start: T, keep: [...n.selected.value] };
    const ae = n.ids.value.includes(D);
    if (R.shiftKey && ae)
      return n.select(n.selected.value.filter((W) => W.id !== D)), null;
    if (ae || n.select(R.shiftKey ? [...n.selected.value, ne] : [ne]), e.readOnly || ne.locked || di(ne) && n.selected.value.length === 1) return null;
    const te = mz(n.selected.value, n.artwork.value);
    return { kind: "move", start: T, entries: te, all: te.length === n.items.value.length ? n.items.value : null };
  }
  function S(R) {
    if (R.button > 1 || !e.active || !n.ready.value || (o.stage.value.focus({ preventScroll: !0 }), n.draft.value)) return;
    n.panel.value = "", R.preventDefault();
    const T = o.local(R), D = o.world(T);
    if (p.set(R.pointerId, T), o.stage.value.setPointerCapture(R.pointerId), p.size >= 2) {
      x();
      const ae = C();
      v = { kind: "pinch", ...ae, anchor: o.world(ae.point), zoom: o.camera.zoom };
      return;
    }
    const G = R.target.closest("[data-link]")?.dataset.link, ne = G ? "arrow" : n.tool.value;
    if (ne === "hand" || i.value || R.button === 1) v = { kind: "pan", start: D };
    else if (ne === "select") v = O(R, D);
    else if (ne === "comment") v = { kind: "comment", start: D };
    else if (!e.readOnly) {
      const ae = G ? n.index.value.get(G) : ne === "arrow" ? T1(n.sorted.value, D) : null;
      v = { kind: "draw", start: D, tool: ne, points: [D], from: ae, anchor: G };
    }
  }
  function j(R, T) {
    const { start: D, points: G, tool: ne } = v;
    ne === "pen" && G.length < Xl && Bi(G.at(-1), R) * o.camera.zoom >= 1.5 && G.push(R);
    const ae = ec(D, R, ne, n.palette.value[ne], G, T);
    if (ae.id = l.value[0]?.id || ae.id, ne === "arrow" && !T) {
      const te = n.index.value.get(v.from?.id);
      return h.value = T1(n.sorted.value, R, te?.id), ed(ae, te, h.value);
    }
    return ae;
  }
  function B(R) {
    const { kind: T, start: D, entries: G, corner: ne } = v;
    if (!u.value && Bi(D, R) * o.camera.zoom < 3) return;
    u.value = !0;
    const ae = R.x - D.x, te = R.y - D.y;
    if (T === "move") {
      if (v.all === n.items.value) {
        c.value = " translate(" + [ae, te] + ")";
        return;
      }
      c.value = "", l.value = G.map((W) => zn(W, ae, te));
    }
    T === "resize" && (l.value = [Fp(G[0], ne, ae, te)]), T === "area" && (a.value = Et([D, R])), T === "draw" && (l.value = [j(R, !1)]);
  }
  function A(R) {
    const T = o.local(R), D = o.world(T);
    if (R.timeStamp - m >= 55 && e.active && (m = R.timeStamp, t("pointer", D)), !(!p.has(R.pointerId) || !v))
      if (p.set(R.pointerId, T), v.kind === "pinch") {
        const { point: G, length: ne } = C();
        o.place(v.anchor, G, v.zoom * ne / v.length);
      } else v.kind === "pan" ? (u.value = !0, o.place(v.start, T)) : B(D);
  }
  function N(R) {
    const { start: T, entries: D } = v;
    if (!D.every((ae) => gz(ae, n.index.value.get(ae.id)))) {
      n.notice(d("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
      return;
    }
    const ne = c.value ? D.map((ae) => zn(ae, R.x - T.x, R.y - T.y)) : l.value;
    n.commit(ne.map(({ id: ae, x: te, y: W, w: le, h: be }) => ({ ...n.index.value.get(ae), x: te, y: W, w: le, h: be })));
  }
  function q(R) {
    if (v.kind === "comment" && s.place(R), v.kind === "draw" && (!u.value && v.anchor ? n.extend(n.index.value.get(v.anchor)) : n.placeItem(j(R, !u.value))), v.kind === "area" && a.value) {
      const T = new Set(v.keep.map((D) => D.id));
      for (const D of n.sorted.value)
        (D.type === "frame" ? ca(a.value, D) : la(a.value, D)) && T.add(D.id);
      n.ids.value = [...T];
    }
    ["move", "resize"].includes(v.kind) && u.value && N(R);
  }
  function I(R) {
    p.has(R.pointerId) && (v && (A(R), n.safely(() => q(o.world(o.local(R))))), p.delete(R.pointerId), x(), p.size === 1 && (v = { kind: "pan", start: o.world([...p.values()][0]) }));
  }
  function H(R) {
    if (n.tool.value !== "select" || i.value || n.draft.value) return;
    const T = document.elementFromPoint(R.clientX, R.clientY);
    if (!T || T.closest("[data-corner]")) return;
    const D = T.closest("[data-item]")?.dataset.item;
    D ? n.edit(n.index.value.get(D)) : e.readOnly || n.create("note", o.world(o.local(R)));
  }
  return { transform: f, target: h, down: S, move: A, up: I, cancel: _, doubleClick: H, space: i, scene: y, box: w, cursor: k, moving: u, marquee: a };
}
const pu = 24, Ic = (e) => e.length >= 2 && e.every((t) => !t.locked && mn(t));
function vu(e) {
  let t = 0;
  return { offsets: e.map((o) => {
    const s = t;
    return t += o + pu, s;
  }), total: t - pu };
}
function Dc(e) {
  Me(Ic(e));
  const t = e.length === 3 ? 3 : Math.ceil(Math.sqrt(e.length)), n = e.toSorted((u, h) => u.y - h.y || u.x - h.x), o = [], s = Array(t).fill(0);
  for (let u = 0; u < e.length; u += t) {
    const h = n.slice(u, u + t).sort((p, v) => p.x - v.x);
    o.push(h), h.forEach((p, v) => {
      s[v] = Math.max(s[v], p.w);
    });
  }
  const i = vu(s), a = vu(o.map((u) => Math.max(...u.map((h) => h.h)))), l = Et(e), c = tt(l.x, -dt, dt - i.total), f = tt(l.y, -dt, dt - a.total);
  return o.flatMap(
    (u, h) => u.map((p, v) => ({ ...p, x: c + i.offsets[v], y: f + a.offsets[h] }))
  );
}
function bz(e, t) {
  if (!e || e.length > qa) return null;
  const n = [];
  for (const [i] of e.matchAll(/[^\r\n]+/g)) {
    const a = i.trim();
    if (a && n.push(a), n.length > lo) break;
  }
  const o = e.length <= Xs && t > 0, s = n.length > 1 && n.length <= t && n.every((i) => i.length <= Xs);
  return { text: e, lines: n, single: o, multiple: s };
}
function wz(e, t, n, o) {
  Me(t ? e.multiple : e.single);
  const i = (t ? e.lines : [e.text]).map((u) => co("note", n ? { text: u, color: n } : { text: u })), a = t ? Dc(i) : i, l = Wt(Et(a)), c = tt(o.x - l.x, -dt, dt - l.x * 2), f = tt(o.y - l.y, -dt, dt - l.y * 2);
  return a.map((u) => zn(u, c, f));
}
function kz(e, t, n) {
  const o = "application/x-onespace-whiteboard", s = /* @__PURE__ */ Ne(null);
  _e(t.panel, (_) => {
    _ !== "paste" && (s.value = null);
  });
  let i, a = [];
  const l = () => t.selected.value.filter((_) => !_.locked), c = () => Ds(l(), t.artwork.value).filter((_) => !_.locked);
  function f(_) {
    const C = l();
    if (_.color)
      for (const O of C) t.palette.value[O.type] = _.color;
    t.commit(C.map((O) => ({ ...O, ..._ })));
  }
  function u() {
    t.remove(l());
  }
  function h(_, C) {
    t.commit(c().map((O) => zn(O, _, C)));
  }
  function p(_) {
    !t.selected.value.length || !_.clipboardData || (_.preventDefault(), a = Ds(t.displayedSelection.value, t.sorted.value), i = hs(), _.clipboardData.setData("text/plain", a.map((C) => C.text).join(`
`)), _.clipboardData.setData(o, i), _.type === "cut" && !e.readOnly && u());
  }
  function v(_, C = !1) {
    if (!_.length) return;
    const O = Wt(Et(_)), S = C && (Math.abs(n.camera.x - O.x) > 2 || Math.abs(n.camera.y - O.y) > 2), j = S ? n.camera.x - O.x : 30, B = S ? n.camera.y - O.y : 30;
    t.insert(Up(_, j, B));
  }
  function m(_ = !1) {
    const C = wz(s.value, _, t.palette.value.note, n.camera);
    t.insert(C), s.value = null, _ && n.fit(C, 1, "selection");
  }
  function y(_) {
    if (t.draft.value || e.readOnly || !e.active) return;
    if (i && _.clipboardData?.getData(o) === i) {
      _.preventDefault(), v(a, !0);
      return;
    }
    const C = _.clipboardData?.getData("text/plain");
    if (!C) return;
    _.preventDefault();
    const O = bz(C, lo - t.items.value.length);
    if (!O || !O.single && !O.multiple) {
      const S = !O || t.items.value.length + O.lines.length > lo;
      t.notice(
        d(S ? "Het whiteboard is te groot. Verwijder enkele objecten." : "Deze tekst is te lang voor één notitie.")
      );
      return;
    }
    O.lines.length && (s.value = O, O.lines.length >= 2 ? t.panel.value = "paste" : m());
  }
  function w(_) {
    const C = t.items.value.map((j) => j.z), O = l(), S = _ ? Math.max(...C) + 1 : Math.min(...C) - O.length;
    t.commit(O.map((j, B) => ({ ...j, z: S + B })));
  }
  function k() {
    const _ = t.selected.value, C = !_.every((O) => O.locked);
    t.commit(_.map((O) => ({ ...O, locked: C })));
  }
  function x(_, C) {
    const O = t.selected.value, S = O[0], j = {
      edit: () => t.edit(S),
      detach: () => di(S) && t.commit([td(S, t.index.value)]),
      duplicate: () => v(Ds(t.displayedSelection.value, t.sorted.value)),
      vote: () => t.vote(S),
      delete: u,
      font: () => f({ fontSize: C }),
      bold: () => f({ bold: !S.bold }),
      color: () => f({ color: C }),
      lock: k,
      align: () => t.commit(qp(l(), C)),
      grid: () => {
        const B = Dc(O);
        t.commit(B) && n.fit(B, 1.4, "selection");
      },
      front: () => w(!0),
      back: () => w(!1)
    };
    t.panel.value = "", t.safely(() => j[_]()), n.stage.value.focus({ preventScroll: !0 });
  }
  return { run: x, shift: h, paste: y, copy: p, insertNotes: m, clipboard: s };
}
const mu = ["text", "x", "y", "w", "h", "color", "bold", "fontSize", "flipX", "flipY", "points"];
function Ii(e) {
  const { id: t, type: n, x: o, y: s, w: i, h: a, color: l, text: c, fontSize: f, bold: u, locked: h, votes: p } = e;
  return {
    id: t,
    type: n,
    x: o,
    y: s,
    w: i,
    h: a,
    color: l,
    text: c.slice(0, 500).replace(new RegExp("\\p{Cs}$", "u"), ""),
    fontSize: f,
    bold: u,
    locked: h,
    votes: Object.keys(p).length
  };
}
function xz(e, t, n) {
  function o({ offset: p = 0, limit: v = 20 } = {}) {
    Me(Number.isSafeInteger(p) && p >= 0 && Number.isInteger(v) && v >= 1 && v <= 50);
    const m = t.sorted.value.slice(p, p + v).map(Ii);
    return { total: t.sorted.value.length, offset: p, items: m, selected: t.ids.value.slice(0, 50) };
  }
  function s(p) {
    const { width: v, height: m } = n.size;
    if (!e.active || !t.ready.value || !v || !m) return !1;
    const { x: y, y: w } = n.screen(p);
    return y < v && w < m && y + p.w * n.camera.zoom > 0 && w + p.h * n.camera.zoom > 0;
  }
  function i() {
    const p = t.selected.value;
    return !e.readOnly && p.length <= 20 && Ic(p) && p.every(s);
  }
  function a() {
    return {
      readOnly: e.readOnly,
      ready: t.ready.value,
      pending: !!(t.draft.value || t.commenting.value || t.presenting.value || t.panel.value === "paste"),
      canArrange: i(),
      canUndo: t.canReverse(!1),
      canRedo: t.canReverse(!0)
    };
  }
  function l() {
    return { ...o(), ...a(), selectedItems: t.displayedSelection.value.slice(0, 10).map(Ii) };
  }
  function c() {
    const p = t.displayedSelection.value.filter(s), v = new Set(p.map((y) => y.id)), m = t.sorted.value.filter((y) => !v.has(y.id) && s(y));
    return {
      total: p.length + m.length,
      offset: 0,
      items: [...p, ...m].slice(0, 20).map(Ii),
      selected: [...v].slice(0, 50),
      selectedItems: p.slice(0, 10).map(Ii),
      ...a()
    };
  }
  function f(p) {
    const { type: v, ...m } = p;
    Me(v !== "comment"), Me(Object.keys(m).every((x) => mu.includes(x)));
    const y = co(v, m), k = { ...Jl(y, n.camera), ...m };
    return t.insert([k]), { id: k.id };
  }
  function u(p, v) {
    const { id: m, ...y } = v, w = t.index.value.get(m);
    if (Me(w), p === "board.vote") return { id: m, voted: t.vote(w) };
    if (w.locked) throw Error(d("Dit object is vergrendeld."));
    return p === "board.delete" ? t.remove([w]) : (Me(Object.keys(y).every((k) => mu.includes(k))), t.commit([{ ...w, ...y }])), { id: m };
  }
  async function h(p, v = {}) {
    if (Me(t.ready.value && e.active && ui(v)), p === "board.list") return o(v);
    if (a().pending) throw Error(d("Rond eerst de tekstbewerking af."));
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
        Me(i() && v.mode === "grid" && Object.keys(v).length === 1);
        const m = Dc(t.selected.value), y = t.commit(m);
        return y && n.fit(m, 1.4, "selection"), { count: m.length, changed: y };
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
  return { context: l, visibleContext: c, execute: h };
}
const $z = { class: "wb-intro" }, Mz = { class: "wb-intro-actions" }, _z = { class: "wb-starters" }, zz = ["onClick"], Cz = {
  __name: "BoardIntro",
  emits: ["note", "templates", "workshop"],
  setup(e) {
    return (t, n) => (g(), $("div", $z, [
      n[2] || (n[2] = Bh('<svg viewBox="0 0 280 128" width="252" height="115" fill="none" aria-hidden="true"><g transform="translate(48 27) rotate(-13 39 38)"><path d="M4 0H72Q76 0 76 4V65L63 78H4Q0 78 0 74V4Q0 0 4 0Z" fill="#aedaff"></path><path d="M63 78V67Q63 65 65 65H76" fill="#629bd9"></path><path d="M15 22h39M15 34h27m-27 12h34" stroke="#487dc6" stroke-width="4" stroke-linecap="round"></path></g><g transform="translate(158 18) rotate(12 38 38)"><path d="M5 0H70Q75 0 75 5V64L62 77H5Q0 77 0 72V5Q0 0 5 0Z" fill="#ffb9cf"></path><path d="M62 77V66Q62 64 64 64H75" fill="#d9789a"></path><path d="m31 35 9 9 18-21" stroke="#bd517c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path></g><g transform="translate(98 29) rotate(4 42 43)"><path d="M5 0H79Q84 0 84 5V70L68 86H5Q0 86 0 81V5Q0 0 5 0Z" fill="#ffe17d"></path><path d="M68 86V73Q68 70 71 70H84" fill="#e6ad3e"></path><path d="M36 50c0-7-8-8-8-17a14 14 0 0 1 28 0c0 9-8 10-8 17Zm1 6h10m-8 6h6" stroke="#805519" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.1"></path><path d="M20 31h-5m13-13-4-4m36 4 4-4m0 17h5" stroke="#a16b20" stroke-linecap="round" stroke-width="3"></path></g><path d="M4 74c11-18 25-7 13 1C6 82 3 59 34 54l-9-5m9 5-6 10" stroke="#5870a7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><path d="m242 79 27 12-10 4 7 11-6 4-7-11-6 9Z" fill="#805ddd" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"></path><path d="m236 74-8-4m17-1 1-8m7 13 7-5" stroke="#957be1" stroke-width="2.7" stroke-linecap="round"></path></svg>', 1)),
      b("h3", null, M(r(d)("Waar wil je beginnen?")), 1),
      b("p", null, M(r(d)("Dubbelklik op een lege plek om daar een notitie te plaatsen.")), 1),
      b("div", Mz, [
        P(ge, {
          icon: r(uo),
          class: "wb-primary",
          label: r(d)("Notitie toevoegen"),
          onClick: n[0] || (n[0] = (o) => t.$emit("note"))
        }, {
          default: Le(() => [
            re(M(r(d)("Notitie toevoegen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"]),
        P(ge, {
          icon: r(vd),
          label: r(d)("Sjabloon kiezen"),
          onClick: n[1] || (n[1] = (o) => t.$emit("templates"))
        }, {
          default: Le(() => [
            re(M(r(d)("Sjabloon kiezen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"])
      ]),
      b("div", _z, [
        (g(!0), $(Z, null, ye(r(id).slice(0, 3), (o) => (g(), $("button", {
          key: o.name,
          type: "button",
          class: "wb-starter",
          onClick: (s) => t.$emit("workshop", o.name)
        }, [
          P(Ka, {
            items: o.items,
            padding: 38
          }, null, 8, ["items"]),
          b("span", null, [
            re(M(o.title), 1),
            P(r(Ga), { "aria-hidden": "true" })
          ])
        ], 8, zz))), 128))
      ])
    ]));
  }
}, Sz = {
  key: 0,
  class: "wb-box wb-retained"
}, Ez = { role: "status" }, Oz = ["readonly", "maxlength", "aria-label", "placeholder"], jz = {
  __name: "BoardDraft",
  props: {
    readOnly: Boolean,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), { draft: o, safely: s, finish: i } = t.board, a = U(() => {
      const { screen: u, camera: h, size: p } = t.view, v = o.value.base, { x: m, y } = u(v), w = v.type === "frame", k = v.type === "text", x = tt(v.w * h.zoom, 164, Math.min(640, p.width - 24)), _ = tt(
        (w ? 59 : v.h) * h.zoom,
        58,
        Math.min(480, p.height - (t.readOnly ? 120 : 24))
      );
      return {
        left: tt(m, 12, p.width - x - 12) + "px",
        top: tt(y, t.readOnly ? 100 : 12, p.height - _ - 12) + "px",
        width: x + "px",
        height: _ + "px",
        fontFamily: oc,
        fontSize: tt(v.fontSize * h.zoom, 16, 48) + "px",
        fontWeight: v.bold ? "700" : "400",
        textAlign: w || k ? "left" : "center",
        backgroundColor: k ? "var(--wb-paper)" : v.color,
        color: k ? "var(--wb-ink)" : Yr(v.color)
      };
    });
    function l(u) {
      u.isComposing || u.shiftKey || t.readOnly || o.value.base.type === "text" && !u.ctrlKey && !u.metaKey || (u.preventDefault(), s(i), t.view.stage.value.focus({ preventScroll: !0 }));
    }
    function c(u) {
      u.isComposing || u.altKey || !(u.ctrlKey || u.metaKey) || u.key.toLowerCase() === "s" && s(i);
    }
    function f() {
      o.value = null, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return _e(
      () => t.readOnly,
      async (u) => {
        u || (await yt(), n.value?.focus({ preventScroll: !0 }));
      }
    ), ct(() => {
      n.value.focus({ preventScroll: !0 }), n.value.select();
    }), (u, h) => (g(), $(Z, null, [
      e.readOnly ? (g(), $("div", Sz, [
        b("span", Ez, M(r(d)("Alleen-lezen. Kopieer de tekst of bewaar het bord als kopie.")), 1),
        P(ge, {
          icon: r(rs),
          label: r(d)("Concept verwijderen"),
          onClick: f
        }, null, 8, ["icon", "label"])
      ])) : L("", !0),
      Tt(b("textarea", {
        ref_key: "input",
        ref: n,
        "onUpdate:modelValue": h[0] || (h[0] = (p) => r(o).text = p),
        class: "wb-draft",
        style: Ie(a.value),
        readonly: e.readOnly,
        maxlength: r(Xs),
        "aria-label": r(d)("Tekst bewerken"),
        placeholder: r(d)("Typ hier…"),
        onKeydown: [
          c,
          Pt(l, ["enter"])
        ],
        onBlur: h[1] || (h[1] = (p) => r(s)(r(i)))
      }, null, 44, Oz), [
        [xn, r(o).text]
      ])
    ], 64));
  }
}, Ml = "!outside";
function Lz(e, t) {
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
function Az(e, t) {
  return t.row.score - e.row.score || e.item.y - t.item.y || e.item.x - t.item.x || (e.item.id < t.item.id ? -1 : 1);
}
function Tz(e, t, n, o) {
  const s = t.find((l) => l.id === n);
  if (n && !s && (n !== Ml || !t.length)) return null;
  const i = [];
  for (const l of e) {
    const c = Lz(l, o);
    c && (s && !ca(s, l) || n === Ml && t.some((f) => ca(f, l)) || i.push({ row: c, item: l }));
  }
  i.sort(Az);
  let a = null;
  return i.map(({ row: l }, c) => {
    const f = i[c - 1]?.row.score, u = i[c + 1]?.row.score;
    return l.score !== f && (a = l.score ? c + 1 : null), { ...l, rank: a, tied: !!a && (l.score === f || l.score === u) };
  });
}
function Pz(e, t, n) {
  const o = t.trim().toLocaleLowerCase(ts), s = (e || []).filter(
    (l) => (!n || l.score) && (!o || l.title.toLocaleLowerCase(ts).includes(o))
  ), i = s.reduce((l, c) => l + c.score, 0), a = s.filter((l) => l.mine).length;
  return { rows: s, total: i, mine: a, maximum: e?.[0]?.score || 0 };
}
function gu(e) {
  const t = String(e).replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, " ").trim(), n = t.normalize("NFKC").replace(/^[\s\p{Cf}]+/u, "");
  return '"' + (/^[=+@-]/u.test(n) ? "'" + t : t).replaceAll('"', '""') + '"';
}
function Iz(e) {
  const t = [d("Rang"), d("Idee"), d("Aantal stemmen")].map(gu).join(","), n = e.map(({ rank: o, title: s, score: i }) => [o ?? "", s, i].map(gu).join(","));
  return "\uFEFF" + [t, ...n, ""].join(`\r
`);
}
function Dz(e) {
  Me(e.length > 0);
  const { x: t, y: n, w: o, h: s } = Et(e, 44), i = Math.min(2, 4096 / Math.max(o, s)), a = Math.max(1, Math.ceil(o * i)), l = Math.max(1, Math.ceil(s * i)), c = document.createElement("div"), f = [t, n, o, s].join(" "), u = e.toSorted(Ql).map((m) => Xt(sc, { item: m, exporting: !0 })), h = Xt("rect", { x: t, y: n, width: o, height: s, fill: "#f8fafc" });
  ea(Xt("svg", { viewBox: f, width: a, height: l }, [h, ...u]), c);
  const p = new XMLSerializer().serializeToString(c.firstElementChild);
  ea(null, c);
  const v = p.replace(new RegExp("(?![\\t\\n\\r])(?:\\p{Cc}|\\ufffe|\\uffff)", "gu"), "�");
  return new Blob([v], { type: "image/svg+xml;charset=utf-8" });
}
async function Rz(e) {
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
async function Nz(e, t, n) {
  const o = Dz(e), s = n === "png" ? await Rz(o) : o;
  if (!s) throw Error(d("Exporteren mislukt. Probeer een kleinere selectie."));
  Kf(s, (t || "Whiteboard").replace(/\.osboard$/i, "") + "." + n);
}
function Kf(e, t) {
  const n = document.createElement("a");
  n.download = t, n.href = URL.createObjectURL(e), n.click(), setTimeout(() => URL.revokeObjectURL(n.href), 3e4);
}
const Bz = ["aria-label", "onKeydown"], Vz = { class: "wb-heading" }, Fz = {
  class: "wb-totals",
  role: "status",
  "aria-atomic": "true"
}, qz = { key: 0 }, Hz = { class: "wb-vote-controls" }, Uz = {
  key: 0,
  class: "wb-scope"
}, Kz = ["aria-label"], Wz = { value: "" }, Gz = ["value"], Xz = ["value"], Zz = ["value"], Yz = { class: "wb-vote-filter" }, Jz = { class: "wb-search" }, Qz = ["aria-label", "placeholder"], eC = ["aria-label"], tC = ["aria-posinset", "aria-setsize"], nC = { class: "wb-rank" }, oC = { class: "wb-sr" }, sC = { "aria-hidden": "true" }, iC = {
  key: 0,
  "aria-hidden": "true"
}, aC = ["aria-label", "title", "onClick"], rC = {
  key: 0,
  class: "wb-vote-track",
  "aria-hidden": "true"
}, lC = {
  key: 1,
  class: "wb-score"
}, cC = { class: "wb-sr" }, uC = {
  key: 1,
  class: "wb-no-results"
}, dC = { class: "wb-vote-foot" }, fC = { key: 0 }, hC = { key: 0 }, Ms = 50, pC = {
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
    const n = e, o = t, { panel: s, tool: i, selected: a, sorted: l, frames: c, index: f, vote: u, focus: h, safely: p, ready: v, draft: m } = n.board, y = /* @__PURE__ */ F(""), w = /* @__PURE__ */ F(""), k = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F(null), _ = /* @__PURE__ */ F(null), C = /* @__PURE__ */ F(Ms), O = U(() => n.active && !n.readOnly && _n(n.actor)), S = U(() => Tz(l.value, c.value, y.value, n.actor)), j = U(() => Pz(S.value, w.value, k.value)), B = U(() => j.value.rows.slice(0, C.value)), A = U(() => S.value ? w.value.trim() || k.value || y.value ? d("Geen ideeën voor deze filters.") : d("Voeg plaknotities toe om ideeën te verzamelen.") : d("Kies een ander kader om de resultaten te bekijken."));
    function N(ae, te) {
      return ae.text.trim() ? te + 1 + " · " + ae.text.trim().slice(0, 120) : d("Kader {number}", { number: te + 1 });
    }
    function q(ae) {
      if (!ae.rank) return d("Nog geen stemmen");
      const te = { number: ae.rank };
      return ae.tied ? d("Gedeelde plaats {number}", te) : d("Plaats {number}", te);
    }
    function I(ae) {
      const te = { idea: ae.title };
      return (ae.mine ? d("Trek stem op {idea} in", te) : d("Stem op {idea}", te)) + " · " + ae.score;
    }
    function H() {
      s.value = "", n.view.stage.value?.focus({ preventScroll: !0 });
    }
    function R(ae) {
      const te = f.value.get(ae);
      te && h(te);
    }
    function T(ae) {
      const te = f.value.get(ae);
      !O.value || !te || p(() => u(te));
    }
    async function D() {
      const ae = document.activeElement;
      if (!_.value?.contains(ae)) return;
      const te = ae.matches(":focus-visible");
      if (await yt(), !(document.activeElement !== document.body && document.activeElement !== ae)) {
        if (!ae.isConnected) return x.value?.focus({ preventScroll: !0 });
        document.activeElement !== ae && ae.focus({ preventScroll: !0 }), te && ae.scrollIntoView({ block: "nearest" });
      }
    }
    _e(() => s.value === "voting" && j.value.rows, D);
    async function G() {
      const ae = C.value;
      C.value += Ms, await yt(), _.value?.querySelectorAll(".wb-jump")[ae]?.focus();
    }
    function ne(ae) {
      !ae.isTrusted || !n.active || !v.value || m.value || !j.value.rows.length || p(() => {
        const te = Iz(j.value.rows);
        Kf(new Blob([te], { type: "text/csv;charset=utf-8" }), "voting-results.csv");
      });
    }
    return _e([y, w, k], () => {
      C.value = Ms, _.value && (_.value.scrollTop = 0);
    }), _e(s, async (ae) => {
      ae === "voting" && (C.value = Ms, i.value = "select", a.value.length === 1 && a.value[0].type === "frame" && (y.value = a.value[0].id), await yt(), x.value?.focus({ preventScroll: !0 }));
    }), (ae, te) => r(s) === "voting" ? (g(), $("aside", {
      key: 0,
      ref_key: "root",
      ref: x,
      class: "wb-box wb-pop wb-voting",
      tabindex: "-1",
      "aria-label": r(d)("Stemresultaten"),
      onKeydown: Pt(Be(H, ["prevent", "stop"]), ["esc"])
    }, [
      b("div", Vz, [
        P(r(el), { "aria-hidden": "true" }),
        b("h3", null, M(r(d)("Stemresultaten")), 1),
        P(ge, {
          icon: r(_t),
          label: r(d)("Sluiten"),
          onClick: H
        }, null, 8, ["icon", "label"])
      ]),
      b("div", Fz, [
        b("span", null, [
          b("b", null, M(j.value.rows.length), 1),
          re(M(r(d)("Ideeën")), 1)
        ]),
        b("span", null, [
          b("b", null, M(j.value.total), 1),
          re(M(r(d)("Aantal stemmen")), 1)
        ]),
        O.value ? (g(), $("span", qz, [
          b("b", null, M(j.value.mine), 1),
          re(M(r(d)("Mijn stemmen")), 1)
        ])) : L("", !0)
      ]),
      b("div", Hz, [
        r(c).length || y.value ? (g(), $("div", Uz, [
          P(r(Za), { "aria-hidden": "true" }),
          Tt(b("select", {
            "onUpdate:modelValue": te[0] || (te[0] = (W) => y.value = W),
            "aria-label": r(d)("Filter op kader")
          }, [
            b("option", Wz, M(r(d)("Hele bord")), 1),
            S.value ? L("", !0) : (g(), $("option", {
              key: 0,
              disabled: "",
              value: y.value
            }, M(r(d)("Kader verwijderd")), 9, Gz)),
            (g(!0), $(Z, null, ye(r(c), (W, le) => (g(), $("option", {
              key: W.id,
              value: W.id
            }, M(N(W, le)), 9, Xz))), 128)),
            r(c).length ? (g(), $("option", {
              key: 1,
              value: r(Ml)
            }, M(r(d)("Buiten kaders")), 9, Zz)) : L("", !0)
          ], 8, Kz), [
            [O2, y.value]
          ]),
          P(r(cc), { "aria-hidden": "true" })
        ])) : L("", !0),
        b("div", Yz, [
          b("div", Jz, [
            P(r(To), { "aria-hidden": "true" }),
            Tt(b("input", {
              "onUpdate:modelValue": te[1] || (te[1] = (W) => w.value = W),
              type: "search",
              "aria-label": r(d)("Zoek een idee"),
              placeholder: r(d)("Zoek een idee")
            }, null, 8, Qz), [
              [xn, w.value]
            ])
          ]),
          P(ge, {
            icon: k.value ? r(_d) : r(bi),
            label: r(d)("Alleen met stemmen"),
            "aria-pressed": k.value,
            onClick: te[2] || (te[2] = (W) => k.value = !k.value)
          }, {
            default: Le(() => [
              re(M(r(d)("Alleen met stemmen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"])
        ])
      ]),
      j.value.rows.length ? (g(), $("div", {
        key: 0,
        ref_key: "list",
        ref: _,
        class: "wb-ballots"
      }, [
        b("ol", {
          "aria-label": r(d)("Ideeën")
        }, [
          (g(!0), $(Z, null, ye(B.value, (W, le) => (g(), $("li", {
            "aria-posinset": le + 1,
            "aria-setsize": j.value.rows.length,
            key: W.id,
            class: Qe({ "wb-first": W.rank === 1 })
          }, [
            b("div", nC, [
              b("span", oC, M(q(W)), 1),
              b("b", sC, M(W.rank || "—"), 1),
              W.tied ? (g(), $("small", iC, M(r(d)("Gelijkspel")), 1)) : L("", !0)
            ]),
            b("button", {
              type: "button",
              class: "wb-jump",
              "aria-label": r(d)("Ga naar {idea}", { idea: W.title }),
              title: W.title,
              onClick: (be) => R(W.id)
            }, [
              b("span", null, [
                b("i", {
                  style: Ie({ backgroundColor: W.color })
                }, null, 4),
                re(M(W.title), 1)
              ]),
              j.value.maximum ? (g(), $("span", rC, [
                b("i", {
                  style: Ie({ width: W.score / j.value.maximum * 100 + "%" })
                }, null, 4)
              ])) : L("", !0)
            ], 8, aC),
            O.value ? (g(), se(ge, {
              key: 0,
              class: "wb-score",
              icon: r(sl),
              label: I(W),
              "aria-pressed": W.mine,
              onClick: (be) => T(W.id)
            }, {
              default: Le(() => [
                re(M(W.score), 1)
              ]),
              _: 2
            }, 1032, ["icon", "label", "aria-pressed", "onClick"])) : (g(), $("span", lC, [
              P(r(sl), { "aria-hidden": "true" }),
              b("span", cC, M(r(d)("Aantal stemmen")), 1),
              re(M(W.score), 1)
            ])),
            W.sticky && e.canCreateTask && !e.readOnly ? (g(), se(ge, {
              key: 2,
              icon: r(gd),
              label: r(d)("Taak maken van {idea}", { idea: W.title }),
              onClick: (be) => o("task", be, W.id)
            }, null, 8, ["icon", "label", "onClick"])) : L("", !0)
          ], 10, tC))), 128))
        ], 8, eC),
        C.value < j.value.rows.length ? (g(), se(ge, {
          key: 0,
          label: r(d)("Meer tonen"),
          onClick: G
        }, {
          default: Le(() => [
            re(M(r(d)("Meer tonen")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : L("", !0)
      ], 512)) : (g(), $("p", uC, M(A.value), 1)),
      b("div", dC, [
        j.value.rows.length ? (g(), $("p", fC, M(O.value ? r(d)("Eén stem per idee. Kies een idee om ernaartoe te gaan.") : r(d)("Kies een idee om het op het bord te bekijken.")), 1)) : L("", !0),
        P(ge, {
          label: r(d)("Resultaten als CSV"),
          icon: r(Co),
          disabled: !j.value.rows.length,
          "aria-description": r(d)("Alleen rang, idee en aantal stemmen worden geëxporteerd."),
          onClick: ne
        }, {
          default: Le(() => [
            re(M(r(d)("Resultaten als CSV")), 1),
            j.value.rows.length > Ms ? (g(), $("span", hC, "(" + M(j.value.rows.length) + ")", 1)) : L("", !0)
          ]),
          _: 1
        }, 8, ["label", "icon", "disabled", "aria-description"])
      ])
    ], 40, Bz)) : L("", !0);
  }
}, vC = { class: "wb-history wb-box" }, mC = { class: "wb-label" }, gC = { class: "wb-label" }, yC = {
  key: 0,
  class: "wb-badge"
}, bC = { key: 0 }, wC = {
  key: 0,
  class: "wb-box wb-pop wb-timer"
}, kC = { class: "wb-heading" }, xC = { class: "wb-timer-row" }, $C = { class: "wb-secondary wb-box" }, MC = { class: "wb-label" }, _C = {
  key: 0,
  class: "wb-badge"
}, zC = { class: "wb-label" }, CC = { class: "wb-zoom wb-box" }, SC = {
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
    const t = e, { panel: n, canUndo: o, canRedo: s, sorted: i, frames: a, reverse: l, safely: c, notice: f } = t.board, { camera: u, zoom: h, fit: p } = t.view, v = /* @__PURE__ */ F(5), m = /* @__PURE__ */ F(0), y = /* @__PURE__ */ F(!1), w = U(() => Math.floor(m.value / 60) + ":" + String(m.value % 60).padStart(2, "0")), k = U(() => (u.zoom * 100).toFixed(u.zoom < 0.1 ? 2 : 0) + "%");
    let x, _;
    function C(B) {
      n.value = n.value === B ? "" : B;
    }
    function O() {
      clearInterval(x), y.value = !1, m.value = 0;
    }
    function S() {
      m.value = Math.max(0, Math.ceil((_ - Date.now()) / 1e3)), m.value || (O(), f(d("De tijd is om.")));
    }
    function j() {
      if (y.value) {
        clearInterval(x), y.value = !1;
        return;
      }
      m.value ||= v.value * 60, _ = Date.now() + m.value * 1e3, y.value = !0, x = setInterval(S, 250), n.value = "";
    }
    return _e(
      () => t.facilitated,
      (B) => {
        B && (O(), n.value === "timer" && (n.value = ""));
      }
    ), st(O), (B, A) => (g(), $(Z, null, [
      b("div", vC, [
        e.readOnly ? L("", !0) : (g(), $(Z, { key: 0 }, [
          P(ge, {
            icon: r(fc),
            label: r(d)("Ongedaan maken"),
            shortcut: "Ctrl + Z",
            disabled: !r(o),
            onClick: A[0] || (A[0] = (N) => r(c)(() => r(l)()))
          }, null, 8, ["icon", "label", "disabled"]),
          P(ge, {
            icon: r(uc),
            label: r(d)("Opnieuw uitvoeren"),
            shortcut: "Ctrl + Shift + Z",
            disabled: !r(s),
            onClick: A[1] || (A[1] = (N) => r(c)(() => r(l)(!0)))
          }, null, 8, ["icon", "label", "disabled"]),
          A[20] || (A[20] = b("i", { class: "wb-divider" }, null, -1)),
          P(ge, {
            icon: r(vd),
            label: r(d)("Sjablonen"),
            "aria-expanded": r(n) === "templates",
            onClick: A[2] || (A[2] = (N) => C("templates"))
          }, {
            default: Le(() => [
              b("span", mC, M(r(d)("Sjablonen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-expanded"])
        ], 64)),
        P(ge, {
          icon: r(L6),
          label: r(d)("Kaders") + (r(a).length ? " " + r(a).length : ""),
          "aria-expanded": r(n) === "frames",
          onClick: A[3] || (A[3] = (N) => C("frames"))
        }, {
          default: Le(() => [
            b("span", gC, M(r(d)("Kaders")), 1),
            r(a).length ? (g(), $("small", yC, M(" " + r(a).length), 1)) : L("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ge, {
          icon: r(To),
          label: r(d)("Zoeken op bord"),
          shortcut: "Ctrl + F",
          "aria-expanded": r(n) === "find",
          onClick: A[4] || (A[4] = (N) => C("find"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        e.facilitated ? L("", !0) : (g(), se(ge, {
          key: 1,
          class: "wb-countdown",
          icon: r(zd),
          label: m.value ? r(d)("Timer") + " " + w.value : r(d)("Timer"),
          "aria-expanded": r(n) === "timer",
          onClick: A[5] || (A[5] = (N) => C("timer"))
        }, {
          default: Le(() => [
            m.value ? (g(), $("span", bC, M(w.value), 1)) : L("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]))
      ]),
      !e.facilitated && r(n) === "timer" ? (g(), $("div", wC, [
        b("div", kC, [
          b("h3", null, M(r(d)("Mijn timer")), 1),
          P(ge, {
            icon: r(_t),
            label: r(d)("Sluiten"),
            onClick: A[6] || (A[6] = (N) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        b("div", xC, [
          m.value ? (g(), $(Z, { key: 0 }, [
            P(ge, {
              icon: r(So),
              label: r(d)("Opnieuw instellen"),
              onClick: O
            }, null, 8, ["icon", "label"]),
            b("strong", null, M(w.value), 1)
          ], 64)) : (g(), $(Z, { key: 1 }, [
            P(ge, {
              icon: r(da),
              label: r(d)("Minuut eraf"),
              disabled: v.value <= 1,
              onClick: A[7] || (A[7] = (N) => v.value--)
            }, null, 8, ["icon", "label", "disabled"]),
            b("strong", null, M(r(d)("{minutes} min", { minutes: v.value })), 1),
            P(ge, {
              icon: r(uo),
              label: r(d)("Minuut erbij"),
              disabled: v.value >= 90,
              onClick: A[8] || (A[8] = (N) => v.value++)
            }, null, 8, ["icon", "label", "disabled"])
          ], 64)),
          P(ge, {
            icon: y.value ? r(nl) : r(Js),
            class: "wb-primary",
            label: y.value ? r(d)("Pauzeren") : r(d)("Starten"),
            onClick: j
          }, null, 8, ["icon", "label"])
        ])
      ])) : L("", !0),
      b("div", $C, [
        P(ge, {
          class: "wb-voting-wide",
          icon: r(el),
          label: r(d)("Stemronde"),
          "aria-expanded": r(n) === "voting",
          onClick: A[9] || (A[9] = (N) => C("voting"))
        }, {
          default: Le(() => [
            b("span", MC, M(r(d)("Stemronde")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ge, {
          icon: r(c8),
          label: r(d)("Opmerkingen") + (e.count ? " " + e.count : ""),
          "aria-expanded": r(n) === "comments",
          onClick: A[10] || (A[10] = (N) => C("comments"))
        }, {
          default: Le(() => [
            e.count ? (g(), $("small", _C, M(e.count), 1)) : L("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ge, {
          icon: r(Co),
          label: r(d)("Exporteren"),
          "aria-expanded": r(n) === "export",
          onClick: A[11] || (A[11] = (N) => C("export"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        A[21] || (A[21] = b("i", { class: "wb-divider" }, null, -1)),
        P(ge, {
          icon: r(Js),
          label: r(d)("Presenteren"),
          class: "wb-present",
          disabled: !r(i).length,
          onClick: A[12] || (A[12] = (N) => e.show.start())
        }, {
          default: Le(() => [
            b("span", zC, M(r(d)("Presenteren")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "disabled"])
      ]),
      b("div", CC, [
        P(ge, {
          class: "wb-voting-small",
          icon: r(el),
          label: r(d)("Stemronde"),
          "aria-expanded": r(n) === "voting",
          onClick: A[13] || (A[13] = (N) => C("voting"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        P(ge, {
          icon: r(B6),
          label: r(d)("Sneltoetsen"),
          shortcut: "?",
          "aria-expanded": r(n) === "shortcuts",
          onClick: A[14] || (A[14] = (N) => C("shortcuts"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        P(ge, {
          icon: r(o8),
          label: r(d)("Minikaart"),
          disabled: !r(i).length,
          "aria-expanded": r(n) === "map",
          onClick: A[15] || (A[15] = (N) => C("map"))
        }, null, 8, ["icon", "label", "disabled", "aria-expanded"]),
        A[22] || (A[22] = b("i", { class: "wb-divider" }, null, -1)),
        P(ge, {
          icon: r(da),
          label: r(d)("Uitzoomen"),
          shortcut: "−",
          disabled: r(u).zoom <= 5e-5,
          onClick: A[16] || (A[16] = (N) => r(h)(r(u).zoom / 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        P(ge, {
          label: r(d)("Terug naar 100%") + (k.value === "100%" ? "" : " · " + k.value),
          shortcut: "0",
          onClick: A[17] || (A[17] = (N) => r(h)(1))
        }, {
          default: Le(() => [
            re(M(k.value), 1)
          ]),
          _: 1
        }, 8, ["label"]),
        P(ge, {
          icon: r(uo),
          label: r(d)("Inzoomen"),
          shortcut: "+",
          disabled: r(u).zoom >= 5,
          onClick: A[18] || (A[18] = (N) => r(h)(r(u).zoom * 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        A[23] || (A[23] = b("i", { class: "wb-divider" }, null, -1)),
        P(ge, {
          icon: r(dc),
          label: r(d)("Alles in beeld"),
          shortcut: "Shift + 1",
          onClick: A[19] || (A[19] = (N) => r(p)(r(i)))
        }, null, 8, ["icon", "label"])
      ])
    ], 64));
  }
}, EC = ["rectangle", "ellipse", "diamond", "text", "arrow", "line", "freedraw", "frame"], ko = (e) => Number.isFinite(e) && Math.abs(e) <= dt;
function OC(e, t) {
  const { points: n, type: o, strokeColor: s } = e;
  Me(Array.isArray(n) && n.length >= 2 && n.length <= Xl);
  const i = n.map((l) => {
    Me(Array.isArray(l) && l.length === 2 && l.every(ko));
    const c = t.x + l[0], f = t.y + l[1];
    return Me(ko(c) && ko(f)), { x: c, y: f };
  }), a = Ha(s) ? s : void 0;
  return ec(i[0], i.at(-1), o === "arrow" ? "arrow" : "pen", a, i);
}
function jC(e) {
  const { type: t, x: n, y: o, width: s, height: i, backgroundColor: a, strokeColor: l, fontSize: c } = e;
  if (Me(ko(n) && ko(o)), ["line", "arrow", "freedraw"].includes(t)) return OC(e, { x: n, y: o });
  Me(ko(s) && ko(i) && s >= 0 && i >= 0);
  const f = { x: n, y: o, w: Math.max(1, s), h: Math.max(1, i) }, u = t === "text" ? l : a;
  return Ha(u) && (f.color = u), t === "text" && (f.text = e.text, Number.isFinite(c) && (f.fontSize = tt(c, 10, 96))), t === "frame" && (f.text = e.name || ""), co(t, f);
}
async function LC(e) {
  Me(e.size > 0 && e.size <= qa);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    throw Error(d("Dit is geen geldige Excalidraw-tekening."));
  }
  Me(t?.type === "excalidraw" && Array.isArray(t.elements) && t.elements.length <= lo);
  const n = [];
  let o = 0;
  for (const s of t.elements)
    if (Me(ui(s)), !s.isDeleted) {
      if (!EC.includes(s.type)) {
        ++o;
        continue;
      }
      n.push(jC(s));
    }
  if (!n.length) throw Error(d("Deze tekening bevat geen ondersteunde objecten."));
  return { entries: n, skipped: o };
}
const AC = ["aria-label"], TC = { class: "wb-gallery-body" }, PC = { class: "wb-gallery-top" }, IC = {
  key: 0,
  role: "alert"
}, DC = { class: "wb-samples" }, RC = ["onClick"], NC = { class: "wb-import-picture" }, BC = ["aria-label"], VC = {
  __name: "BoardGallery",
  props: { board: { type: Object, required: !0 } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(""), { panel: a, template: l, append: c, notice: f } = t.board;
    function u(p) {
      try {
        l(p, s.value);
      } catch (v) {
        i.value = v.message;
      }
    }
    async function h() {
      const p = o.value.files[0];
      if (p) {
        o.value.value = "";
        try {
          const { entries: v, skipped: m } = await LC(p);
          if (!n.value?.open) return;
          c(v), m && f(d("Niet-ondersteunde objecten overgeslagen: {count}", { count: m }));
        } catch (v) {
          i.value = v.message;
        }
      }
    }
    return ct(() => n.value.showModal()), (p, v) => (g(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-gallery",
      "aria-label": r(d)("Sjablonen"),
      onCancel: v[3] || (v[3] = Be((m) => a.value = "", ["prevent"])),
      onClick: v[4] || (v[4] = Be((m) => a.value = "", ["self"]))
    }, [
      b("div", TC, [
        b("div", PC, [
          b("h3", null, M(r(d)("Sjablonen")), 1),
          P(ge, {
            icon: s.value ? r(_d) : r(bi),
            label: r(d)("Met lege notities beginnen"),
            "aria-pressed": s.value,
            onClick: v[0] || (v[0] = (m) => s.value = !s.value)
          }, {
            default: Le(() => [
              re(M(r(d)("Met lege notities beginnen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"]),
          P(ge, {
            icon: r(_t),
            label: r(d)("Sluiten"),
            onClick: v[1] || (v[1] = (m) => a.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        i.value ? (g(), $("p", IC, M(i.value), 1)) : L("", !0),
        b("div", DC, [
          (g(!0), $(Z, null, ye(r(id), (m) => (g(), $("button", {
            key: m.name,
            type: "button",
            class: "wb-template",
            onClick: (y) => u(m.name)
          }, [
            P(Ka, {
              items: m.items,
              padding: 50
            }, null, 8, ["items"]),
            b("span", null, [
              b("b", null, M(m.title), 1),
              P(r(Ga), { "aria-hidden": "true" })
            ]),
            b("small", null, M(m.hint), 1)
          ], 8, RC))), 128)),
          b("button", {
            type: "button",
            class: "wb-import",
            onClick: v[2] || (v[2] = (m) => o.value.click())
          }, [
            b("span", NC, [
              P(r(x6), { "aria-hidden": "true" })
            ]),
            b("b", null, M(r(d)("Excalidraw importeren")), 1),
            b("small", null, M(r(d)("Alleen basisvormen, lijnen, kaders en tekst.")), 1)
          ]),
          b("input", {
            ref_key: "upload",
            ref: o,
            type: "file",
            accept: ".excalidraw",
            hidden: "",
            "aria-label": r(d)("Excalidraw-bestand"),
            onChange: h
          }, null, 40, BC)
        ])
      ])
    ], 40, AC));
  }
}, FC = ["aria-label"], qC = { class: "wb-heading" }, HC = {
  key: 0,
  class: "wb-detail-text"
}, UC = { class: "wb-search" }, KC = ["aria-label", "placeholder"], WC = {
  key: 0,
  class: "wb-results"
}, GC = ["onClick"], XC = { key: 0 }, ZC = { key: 1 }, YC = {
  key: 3,
  class: "wb-key-list"
}, JC = {
  __name: "BoardPanels",
  props: { board: { type: Object, required: !0 }, filename: String, readOnly: Boolean },
  setup(e) {
    const t = e, { sorted: n, displayedSelection: o, panel: s, focus: i, notice: a } = t.board, l = {
      shortcuts: d("Sneltoetsen"),
      find: d("Zoeken op bord"),
      export: d("Exporteren"),
      detail: d("Tekst")
    }, c = /* @__PURE__ */ F(null), f = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = (m) => Object.keys(m.votes).length, p = U(() => {
      const m = f.value.toLocaleLowerCase().trim(), y = n.value.filter(
        (w) => (w.text + " " + wt[w.type].label).toLocaleLowerCase().includes(m)
      );
      return u.value && y.sort((w, k) => h(k) - h(w)), y;
    });
    _e(
      s,
      async () => {
        await yt(), s.value === "find" && c.value?.focus();
      },
      { immediate: !0 }
    );
    async function v(m, y) {
      s.value = "";
      try {
        await Nz(m, t.filename, y);
      } catch {
        a(d("Exporteren mislukt. Probeer een kleinere selectie."));
      }
    }
    return (m, y) => r(s) === "templates" && !e.readOnly ? (g(), se(VC, {
      key: 0,
      board: e.board
    }, null, 8, ["board"])) : Object.hasOwn(l, r(s)) ? (g(), $("div", {
      key: 1,
      class: Qe(["wb-box wb-pop", "wb-" + r(s)]),
      role: "region",
      "aria-label": l[r(s)]
    }, [
      b("div", qC, [
        b("h3", null, M(l[r(s)]), 1),
        P(ge, {
          icon: r(_t),
          label: r(d)("Sluiten"),
          onClick: y[0] || (y[0] = (w) => s.value = "")
        }, null, 8, ["icon", "label"])
      ]),
      r(s) === "detail" ? (g(), $("p", HC, M(r(o)[0]?.text), 1)) : r(s) === "find" ? (g(), $(Z, { key: 1 }, [
        b("div", UC, [
          P(r(To), { "aria-hidden": "true" }),
          Tt(b("input", {
            ref_key: "search",
            ref: c,
            "onUpdate:modelValue": y[1] || (y[1] = (w) => f.value = w),
            type: "search",
            "aria-label": r(d)("Tekst of objecttype"),
            placeholder: r(d)("Tekst of objecttype")
          }, null, 8, KC), [
            [xn, f.value]
          ]),
          P(ge, {
            icon: r(fv),
            label: r(d)("Sorteren op stemmen"),
            "aria-pressed": u.value,
            onClick: y[2] || (y[2] = (w) => u.value = !u.value)
          }, null, 8, ["icon", "label", "aria-pressed"])
        ]),
        p.value.length ? (g(), $("div", WC, [
          (g(!0), $(Z, null, ye(p.value, (w) => (g(), $("button", {
            key: w.id,
            type: "button",
            onClick: (k) => r(i)(w)
          }, [
            (g(), se(Gt(r(wt)[w.type].icon), { "aria-hidden": "true" })),
            b("span", null, M(w.text || r(wt)[w.type].label), 1),
            u.value || h(w) ? (g(), $("small", XC, M(r(d)("Stemmen: {count}", { count: h(w) })), 1)) : L("", !0)
          ], 8, GC))), 128))
        ])) : (g(), $("p", ZC, M(r(d)("Geen objecten gevonden")), 1))
      ], 64)) : r(s) === "export" ? (g(), $(Z, { key: 2 }, ye(["png", "svg"], (w) => (g(), $(Z, { key: w }, [
        P(ge, {
          icon: r(Co),
          disabled: !r(n).length,
          label: r(d)("Bord als {format}", { format: w.toUpperCase() }),
          onClick: (k) => v(r(n), w)
        }, {
          default: Le(() => [
            re(M(r(d)("Bord als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "disabled", "label", "onClick"]),
        r(o).length ? (g(), se(ge, {
          key: 0,
          icon: r(Co),
          label: r(d)("Selectie als {format}", { format: w.toUpperCase() }),
          onClick: (k) => v(r(Ds)(r(o), r(n)), w)
        }, {
          default: Le(() => [
            re(M(r(d)("Selectie als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "label", "onClick"])) : L("", !0)
      ], 64))), 64)) : r(s) === "shortcuts" ? (g(), $("div", YC, [
        (g(!0), $(Z, null, ye(r(wt), (w) => (g(), $("div", {
          key: w.key
        }, [
          b("span", null, M(w.label), 1),
          b("kbd", null, M(w.key), 1)
        ]))), 128)),
        (g(!0), $(Z, null, ye(r(p_), ([w, k]) => (g(), $("div", { key: w }, [
          b("span", null, M(k), 1),
          b("kbd", null, M(w), 1)
        ]))), 128))
      ])) : L("", !0)
    ], 10, FC)) : L("", !0);
  }
}, QC = ["aria-label"], eS = { class: "wb-heading" }, tS = { class: "wb-pasted-lines" }, nS = { key: 0 }, oS = ["disabled"], sS = ["disabled"], iS = { "aria-hidden": "true" }, aS = {
  key: 0,
  role: "alert"
}, rS = {
  __name: "BoardPaste",
  props: {
    board: { type: Object, required: !0 },
    actions: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(""), { clipboard: s } = t.actions, { panel: i } = t.board;
    function a() {
      i.value = "", yt(() => t.view.stage.value?.focus({ preventScroll: !0 }));
    }
    function l(c) {
      try {
        t.actions.insertNotes(c), a();
      } catch (f) {
        o.value = f.message;
      }
    }
    return ct(() => n.value.showModal()), (c, f) => (g(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-paste",
      "aria-label": r(d)("Notities plakken"),
      onKeydown: f[2] || (f[2] = Be(() => {
      }, ["stop"])),
      onCancel: Be(a, ["prevent"]),
      onClick: Be(a, ["self"])
    }, [
      b("div", null, [
        b("div", eS, [
          b("h3", null, M(r(d)("Notities plakken")), 1),
          P(ge, {
            icon: r(_t),
            label: r(d)("Sluiten"),
            onClick: a
          }, null, 8, ["icon", "label"])
        ]),
        b("div", tS, [
          (g(!0), $(Z, null, ye(r(s).lines.slice(0, 3), (u, h) => (g(), $("p", { key: h }, M(u.slice(0, 200)), 1))), 128)),
          r(s).lines.length > 3 ? (g(), $("p", nS, "…")) : L("", !0)
        ]),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !r(s).single,
          onClick: f[0] || (f[0] = (u) => l(!1))
        }, [
          f[3] || (f[3] = b("span", { "aria-hidden": "true" }, [
            b("i")
          ], -1)),
          b("span", null, [
            b("b", null, M(r(d)("Eén plaknotitie")), 1),
            b("small", null, M(r(d)("Behoud de tekst en regeleinden.")), 1)
          ]),
          P(r(Qr), { "aria-hidden": "true" })
        ], 8, oS),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !r(s).multiple,
          onClick: f[1] || (f[1] = (u) => l(!0))
        }, [
          b("span", iS, [
            (g(), $(Z, null, ye(4, (u) => b("i", { key: u })), 64))
          ]),
          b("span", null, [
            b("b", null, M(r(d)("Eén notitie per regel")), 1),
            b("small", null, M(r(d)("Maak {count} notities in een raster.", { count: r(s).lines.length })), 1)
          ]),
          P(r(Qr), { "aria-hidden": "true" })
        ], 8, sS),
        o.value ? (g(), $("p", aS, M(o.value), 1)) : L("", !0)
      ])
    ], 40, QC));
  }
}, lS = ["aria-label"], cS = ["data-above"], uS = {
  key: 0,
  class: "wb-swatches"
}, dS = {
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
    const n = e, o = t, s = /* @__PURE__ */ F(""), i = U(() => n.selected[0]), a = U(() => n.selected.length === 1), l = U(() => n.selected.filter((w) => !w.locked)), c = U(() => !!l.value.length), f = U(() => a.value && !["pen", "arrow"].includes(i.value.type)), u = U(() => Object.hasOwn(i.value.votes, n.actor)), h = [
      ["left", nv, d("Links uitlijnen")],
      ["center", F5, d("Centreren")],
      ["top", ev, d("Boven uitlijnen")],
      ["spread", J5, d("Horizontaal verdelen")]
    ], p = U(() => {
      const { size: w, screen: k, camera: x } = n.view, { w: _, h: C } = n.box, { x: O, y: S } = k(n.box), j = S + C * x.zoom, B = O + _ * x.zoom;
      if (j < 0 || S > w.height || O > w.width || B < 0) return { display: "none" };
      const A = Math.min(196, w.width / 2), N = tt((O + B) / 2, A, w.width - A), q = w.width <= 760 || w.height <= 580 ? 118 : 76, I = S > 140 ? S - 64 : j + 68 < w.height - q ? j + 16 : 76;
      return {
        left: N + "px",
        top: I + "px",
        "--wb-menu-offset": I > 205 || I > 148 && s.value !== "more" ? "auto" : "100%"
      };
    });
    _e(i, () => {
      s.value = "";
    });
    function v(w) {
      s.value = s.value === w ? "" : w;
    }
    function m(w) {
      o("task", w, i.value.id), s.value = "";
    }
    function y(w, k) {
      s.value = "", o("run", w, k);
    }
    return (w, k) => (g(), $("div", {
      class: "wb-selected wb-box",
      style: Ie(p.value),
      role: "group",
      "aria-label": r(d)("Selectie bewerken"),
      onKeydown: k[14] || (k[14] = Pt(Be((x) => s.value = "", ["stop"]), ["esc"]))
    }, [
      c.value ? (g(), $(Z, { key: 0 }, [
        P(ge, {
          label: r(d)("Kleur"),
          "aria-expanded": s.value === "color",
          onClick: k[0] || (k[0] = (x) => v("color"))
        }, {
          default: Le(() => [
            b("span", {
              class: "wb-sample",
              style: Ie({ backgroundColor: i.value.color })
            }, null, 4)
          ]),
          _: 1
        }, 8, ["label", "aria-expanded"]),
        a.value && r(di)(i.value) ? (g(), se(ge, {
          key: 0,
          icon: r(G6),
          label: r(d)("Pijl losmaken"),
          onClick: k[1] || (k[1] = (x) => y("detach"))
        }, null, 8, ["icon", "label"])) : L("", !0),
        f.value ? (g(), $(Z, { key: 1 }, [
          P(ge, {
            icon: r(kd),
            label: r(d)("Tekst bewerken"),
            onClick: k[2] || (k[2] = (x) => y("edit"))
          }, null, 8, ["icon", "label"]),
          P(ge, {
            label: r(d)("Tekstgrootte") + " " + i.value.fontSize,
            "aria-expanded": s.value === "font",
            onClick: k[3] || (k[3] = (x) => v("font"))
          }, {
            default: Le(() => [
              re(M(i.value.fontSize), 1)
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          P(ge, {
            icon: r(md),
            label: r(d)("Vet"),
            "aria-pressed": i.value.bold,
            onClick: k[4] || (k[4] = (x) => y("bold"))
          }, null, 8, ["icon", "label", "aria-pressed"])
        ], 64)) : L("", !0),
        l.value.length > 1 ? (g(), $(Z, { key: 2 }, [
          r(Ic)(e.selected) ? (g(), se(ge, {
            key: 0,
            icon: r(T6),
            label: r(d)("In een raster plaatsen"),
            onClick: k[5] || (k[5] = (x) => y("grid"))
          }, null, 8, ["icon", "label"])) : L("", !0),
          (g(), $(Z, null, ye(h, ([x, _, C]) => P(ge, {
            key: x,
            label: C,
            icon: _,
            disabled: x === "spread" && l.value.length < 3,
            onClick: (O) => y("align", x)
          }, null, 8, ["label", "icon", "disabled", "onClick"])), 64))
        ], 64)) : L("", !0),
        k[15] || (k[15] = b("i", { class: "wb-divider" }, null, -1))
      ], 64)) : L("", !0),
      a.value && r(_n)(e.actor) ? (g(), se(ge, {
        key: 1,
        label: u.value ? r(d)("Stem intrekken") : r(d)("Stemmen"),
        "aria-pressed": u.value,
        icon: r(sl),
        onClick: k[6] || (k[6] = (x) => y("vote"))
      }, null, 8, ["label", "aria-pressed", "icon"])) : L("", !0),
      c.value ? L("", !0) : (g(), se(ge, {
        key: 2,
        icon: r(e8),
        label: r(d)("Ontgrendelen"),
        onClick: k[7] || (k[7] = (x) => y("lock"))
      }, null, 8, ["icon", "label"])),
      P(ge, {
        icon: r(gi),
        label: r(d)("Dupliceren"),
        shortcut: "Ctrl + D",
        onClick: k[8] || (k[8] = (x) => y("duplicate"))
      }, null, 8, ["icon", "label"]),
      c.value ? (g(), se(ge, {
        key: 3,
        class: "wb-danger",
        icon: r(rs),
        label: r(d)("Verwijderen"),
        onClick: k[9] || (k[9] = (x) => y("delete"))
      }, null, 8, ["icon", "label"])) : L("", !0),
      c.value ? (g(), se(ge, {
        key: 4,
        icon: r(ud),
        label: r(d)("Meer opties"),
        "aria-expanded": s.value === "more",
        onClick: k[10] || (k[10] = (x) => v("more"))
      }, null, 8, ["icon", "label", "aria-expanded"])) : L("", !0),
      s.value ? (g(), $("div", {
        key: 5,
        class: Qe(["wb-box wb-selection-pop", "wb-" + s.value]),
        "data-above": p.value["--wb-menu-offset"] === "auto"
      }, [
        s.value === "color" ? (g(), $("div", uS, [
          (g(!0), $(Z, null, ye([...r(No), ...r(Mo)], (x) => (g(), se(ge, {
            key: x,
            label: r(d)("Kleur {color}", { color: x }),
            "aria-pressed": i.value.color === x,
            onClick: (_) => y("color", x)
          }, {
            default: Le(() => [
              b("span", {
                style: Ie({ backgroundColor: x })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ])) : L("", !0),
        s.value === "font" ? (g(), $(Z, { key: 1 }, ye([12, 16, 20, 24, 32, 48, 64], (x) => P(ge, {
          key: x,
          label: String(x),
          "aria-pressed": i.value.fontSize === x,
          onClick: (_) => y("font", x)
        }, {
          default: Le(() => [
            re(M(x), 1)
          ]),
          _: 2
        }, 1032, ["label", "aria-pressed", "onClick"])), 64)) : L("", !0),
        s.value === "more" ? (g(), $(Z, { key: 2 }, [
          a.value && e.canCreateTask && i.value.type === "note" && i.value.text.trim() ? (g(), se(ge, {
            key: 0,
            icon: r(gd),
            label: r(d)("Taak maken"),
            onClick: m
          }, {
            default: Le(() => [
              re(M(r(d)("Taak maken")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : L("", !0),
          P(ge, {
            icon: r(Rv),
            label: r(d)("Naar voorgrond"),
            onClick: k[11] || (k[11] = (x) => y("front"))
          }, {
            default: Le(() => [
              re(M(r(d)("Naar voorgrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          P(ge, {
            icon: r(Tv),
            label: r(d)("Naar achtergrond"),
            onClick: k[12] || (k[12] = (x) => y("back"))
          }, {
            default: Le(() => [
              re(M(r(d)("Naar achtergrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          P(ge, {
            icon: r(yi),
            label: r(d)("Vergrendelen"),
            onClick: k[13] || (k[13] = (x) => y("lock"))
          }, {
            default: Le(() => [
              re(M(r(d)("Vergrendelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])
        ], 64)) : L("", !0)
      ], 10, cS)) : L("", !0)
    ], 44, lS));
  }
}, fS = ["aria-label"], hS = ["inert", "aria-label"], pS = {
  class: "wb-scene",
  width: "100%",
  height: "100%"
}, vS = ["transform"], mS = ["data-link", "transform"], gS = ["data-corner"], yS = ["cx", "cy", "r"], bS = ["cx", "cy", "r"], wS = {
  key: 1,
  class: "wb-empty"
}, kS = {
  key: 2,
  class: "wb-tip",
  role: "status"
}, xS = {
  key: 7,
  class: "wb-sr",
  "aria-live": "polite"
}, $S = {
  key: 1,
  class: "wb-toast",
  role: "status"
}, MS = /* @__PURE__ */ Object.assign({ name: "OneSpaceWhiteboard" }, {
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
    const o = e, s = n, i = m_(), { stage: a, screen: l, camera: c, wheel: f, grid: u } = i, h = x_(o, s, i), { items: p, selected: v, draft: m, panel: y, tool: w, ready: k, message: x, safely: _ } = h, { viewport: C, follow: O } = $_(o, s, h, i), S = __(o, h, i), { openCount: j, canWrite: B, hasDrafts: A } = S;
    _e(
      () => A.value || m.value?.text !== m.value?.base.text,
      (ue) => s("draft", ue)
    );
    const N = U_(h, i), { active: q } = N, I = yz(o, s, h, i, S), { transform: H, target: R, scene: T, box: D, cursor: G, space: ne, moving: ae, marquee: te } = I, W = kz(o, h, i);
    _e(
      () => o.active,
      (ue) => {
        !ue && ["paste", "templates"].includes(y.value) && (y.value = "");
      }
    );
    const le = v_(o, h, i, I, W, S), be = xz(o, h, i), ce = U(() => {
      if (!D.value || o.readOnly || v.value.length !== 1 || v.value[0].locked || di(v.value[0]))
        return [];
      const { x: ue, y: ve, w: z, h: E } = D.value;
      return [
        ["nw", ue, ve],
        ["ne", ue + z, ve],
        ["sw", ue, ve + E],
        ["se", ue + z, ve + E]
      ];
    }), fe = ({ x: ue, y: ve, w: z, h: E }) => ({ x: ue, y: ve, width: z, height: E }), he = U(
      () => o.peers.filter((ue) => Number.isFinite(ue.x) && Number.isFinite(ue.y)).slice(0, 100)
    ), xe = (ue) => {
      const { x: ve, y: z } = l(ue);
      return {
        transform: "translate(" + ve + "px," + z + "px)",
        "--wb-peer": Ha(ue.color) ? ue.color : "#175ab8"
      };
    };
    function X(ue, ve) {
      if (!ue?.isTrusted || ue.type !== "click" || !(ue.currentTarget instanceof HTMLButtonElement) || !o.canCreateTask || o.readOnly || !o.active || !k.value || q.value || m.value) return;
      const z = h.index.value.get(ve);
      z?.type === "note" && z.text.trim() && s("task", z.text.trim());
    }
    return t({
      viewport: C,
      follow: O,
      serialize: h.serialize,
      serializeCopy: h.serializeCopy,
      acceptCopy: h.acceptCopy,
      snapshot: () => p.value,
      saved: h.saved,
      context: be.context,
      visibleContext: be.visibleContext,
      execute: be.execute,
      applyRemote: h.applyRemote,
      applyPatch: h.applyPatch
    }), (ue, ve) => (g(), $("section", {
      class: "os-whiteboard",
      "aria-label": r(d)("Whiteboard"),
      onKeydown: ve[13] || (ve[13] = (z) => r(q) ? r(N).keydown(z) : r(le)(z)),
      onKeyup: ve[14] || (ve[14] = Pt((z) => ne.value = !1, ["space"]))
    }, [
      b("div", {
        ref_key: "stage",
        ref: a,
        inert: r(q),
        class: "wb-stage",
        tabindex: "0",
        role: "application",
        "aria-label": r(d)("Tekenbord"),
        style: Ie({ ...r(u), cursor: r(G) }),
        onPointerdown: ve[0] || (ve[0] = (...z) => r(I).down && r(I).down(...z)),
        onPointermove: ve[1] || (ve[1] = (...z) => r(I).move && r(I).move(...z)),
        onPointerup: ve[2] || (ve[2] = (...z) => r(I).up && r(I).up(...z)),
        onPointercancel: ve[3] || (ve[3] = (...z) => r(I).cancel && r(I).cancel(...z)),
        onDblclick: ve[4] || (ve[4] = (...z) => r(I).doubleClick && r(I).doubleClick(...z)),
        onWheel: ve[5] || (ve[5] = Be((...z) => r(f) && r(f)(...z), ["prevent"])),
        onBlur: ve[6] || (ve[6] = (z) => ne.value = !1),
        onCopy: ve[7] || (ve[7] = (z) => r(_)(() => r(W).copy(z))),
        onCut: ve[8] || (ve[8] = (z) => r(_)(() => r(W).copy(z))),
        onPaste: ve[9] || (ve[9] = (z) => r(_)(() => r(W).paste(z)))
      }, [
        (g(), $("svg", pS, [
          b("g", { transform: r(H) }, [
            (g(!0), $(Z, null, ye(r(T), (z) => (g(), se(sc, {
              key: z.id,
              item: z,
              editing: r(m)?.base.id === z.id,
              "data-item": z.id,
              "aria-label": z.text || r(wt)[z.type].label,
              role: "img"
            }, null, 8, ["item", "editing", "data-item", "aria-label"]))), 128)),
            r(R) ? (g(), $("rect", Ho({ key: 0 }, fe(r(R)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : L("", !0),
            ce.value.length && r(mn)(r(v)[0]) && !r(ae) && !r(y) ? (g(), $("g", {
              key: 1,
              "data-link": r(v)[0].id,
              class: "wb-anchor",
              transform: "translate(" + [r(D).x + r(D).w + 21 / r(c).zoom, r(D).y + r(D).h / 2] + ") scale(" + 1 / r(c).zoom + ")"
            }, [
              b("title", null, M(r(d)("Sleep om te verbinden of klik om een object toe te voegen.")), 1),
              ve[15] || (ve[15] = b("circle", { r: "10.5" }, null, -1)),
              ve[16] || (ve[16] = b("path", {
                d: "M-5 0H5M0 -5V5",
                stroke: "white",
                "stroke-width": "1.8",
                "stroke-linecap": "round"
              }, null, -1))
            ], 8, mS)) : L("", !0),
            r(te) ? (g(), $("rect", Ho({ key: 2 }, fe(r(te)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : L("", !0),
            r(D) ? (g(), $("rect", Ho({ key: 3 }, fe(r(D)), {
              class: "wb-outline",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : L("", !0),
            (g(!0), $(Z, null, ye(ce.value, ([z, E, K]) => (g(), $("g", {
              key: z,
              "data-corner": z,
              style: Ie({ cursor: z + "-resize" })
            }, [
              b("circle", {
                cx: E,
                cy: K,
                r: 10 / r(c).zoom,
                fill: "transparent"
              }, null, 8, yS),
              b("circle", {
                cx: E,
                cy: K,
                r: 4.3 / r(c).zoom,
                class: "wb-handle",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, bS)
            ], 12, gS))), 128))
          ], 8, vS)
        ])),
        (g(!0), $(Z, null, ye(he.value, (z) => (g(), $("div", {
          key: z.id,
          class: "wb-peer",
          style: Ie(xe(z)),
          "aria-hidden": "true"
        }, [
          P(r(Ja)),
          b("span", null, M(z.name), 1)
        ], 4))), 128))
      ], 44, hS),
      r(k) ? (g(), $(Z, { key: 0 }, [
        P(oz, {
          board: r(h),
          view: r(i),
          show: r(N)
        }, null, 8, ["board", "view", "show"]),
        Tt(b("div", null, [
          P(SC, {
            show: r(N),
            board: r(h),
            count: r(j),
            facilitated: e.facilitated,
            view: r(i),
            "read-only": e.readOnly
          }, null, 8, ["show", "board", "count", "facilitated", "view", "read-only"])
        ], 512), [
          [Bl, !r(q) && !(e.readOnly && r(m))]
        ]),
        r(q) ? L("", !0) : (g(), $(Z, { key: 0 }, [
          !r(p).length && !r(m) && !e.readOnly && r(w) === "select" && !r(y) && !r(ne) && !r(ae) ? (g(), se(Cz, {
            key: 0,
            onNote: ve[10] || (ve[10] = (z) => r(_)(() => r(h).create("note"))),
            onTemplates: ve[11] || (ve[11] = (z) => y.value = "templates"),
            onWorkshop: ve[12] || (ve[12] = (z) => r(_)(() => r(h).template(z)))
          })) : L("", !0),
          !r(p).length && e.readOnly && !r(m) ? (g(), $("p", wS, M(r(d)("Dit whiteboard is leeg.")), 1)) : L("", !0),
          !["select", "hand"].includes(r(w)) && !r(ae) && !r(y) ? (g(), $("p", kS, [
            (g(), se(Gt(r(wt)[r(w)].icon), { "aria-hidden": "true" })),
            re(" " + M(r(w) === "comment" ? r(d)("Klik op het bord om een opmerking te plaatsen.") : r(w) === "pen" ? r(d)("Sleep om te tekenen.") : r(d)("Klik of sleep op het bord om een object te plaatsen.")), 1)
          ])) : L("", !0),
          P(H_, {
            board: r(h),
            view: r(i),
            actor: e.actor,
            discussion: r(S)
          }, null, 8, ["board", "view", "actor", "discussion"]),
          !e.readOnly || !r(m) ? (g(), se(vz, {
            key: 3,
            board: r(h),
            view: r(i),
            "read-only": e.readOnly,
            "can-comment": r(B)
          }, null, 8, ["board", "view", "read-only", "can-comment"])) : L("", !0),
          r(y) === "paste" && !e.readOnly && r(W).clipboard.value ? (g(), se(rS, {
            key: 4,
            board: r(h),
            actions: r(W),
            view: r(i)
          }, null, 8, ["board", "actions", "view"])) : L("", !0),
          P(pC, {
            board: r(h),
            view: r(i),
            actor: e.actor,
            active: e.active,
            "read-only": e.readOnly,
            "can-create-task": e.canCreateTask,
            onTask: X
          }, null, 8, ["board", "view", "actor", "active", "read-only", "can-create-task"]),
          P(JC, {
            board: r(h),
            filename: e.filename,
            "read-only": e.readOnly
          }, null, 8, ["board", "filename", "read-only"]),
          r(D) && !r(ae) && !r(y) && !e.readOnly && !r(ne) ? (g(), se(dS, {
            key: 5,
            selected: r(v),
            box: r(D),
            view: r(i),
            actor: e.actor,
            "can-create-task": e.canCreateTask,
            onTask: X,
            onRun: r(W).run
          }, null, 8, ["selected", "box", "view", "actor", "can-create-task", "onRun"])) : L("", !0),
          r(m) ? (g(), se(jz, {
            key: 6,
            board: r(h),
            view: r(i),
            "read-only": e.readOnly
          }, null, 8, ["board", "view", "read-only"])) : L("", !0),
          r(v).length ? (g(), $("p", xS, M(r(d)("Geselecteerd: {count}", { count: r(v).length })), 1)) : L("", !0)
        ], 64)),
        r(x) ? (g(), $("p", $S, M(r(x)), 1)) : L("", !0)
      ], 64)) : L("", !0)
    ], 40, fS));
  }
}), _S = { diagrams: t$, photoeditor: h_, whiteboards: MS };
function zS(e) {
  return e === "diagrams" ? I2.map(({ name: t, id: n }) => ({ id: n, name: t, page: Kl(qn(), n) })) : e === "whiteboards" ? Object.entries(ua).map(([t, { title: n }]) => ({
    id: t,
    name: n,
    items: lc(t, { x: 0, y: 0 })
  })) : [];
}
function SS(e, t) {
  const n = /* @__PURE__ */ qu(t), o = _S[t.kind];
  if (!o) throw new Error("Unknown editor");
  const s = M4({ render: () => Xt(x9, { ...n, surface: o }) });
  return s.provide("library", { DiagramScene: Fa, BoardPreview: Ka, previews: zS, samplePhoto: ad }), s.mount(e), {
    update(i) {
      Object.assign(n, i);
    },
    unmount: () => s.unmount()
  };
}
export {
  SS as mount
};
