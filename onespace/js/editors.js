// @__NO_SIDE_EFFECTS__
function Hl(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Ne = {}, ko = [], yn = () => {
}, Uu = () => !1, Li = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ti = (e) => e.startsWith("onUpdate:"), mt = Object.assign, Ul = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, L0 = Object.prototype.hasOwnProperty, De = (e, t) => L0.call(e, t), $e = Array.isArray, oo = (e) => hs(e) === "[object Map]", Oo = (e) => hs(e) === "[object Set]", d1 = (e) => hs(e) === "[object Date]", Ee = (e) => typeof e == "function", at = (e) => typeof e == "string", Xt = (e) => typeof e == "symbol", Ue = (e) => e !== null && typeof e == "object", Wu = (e) => (Ue(e) || Ee(e)) && Ee(e.then) && Ee(e.catch), Ku = Object.prototype.toString, hs = (e) => Ku.call(e), T0 = (e) => hs(e).slice(8, -1), Gu = (e) => hs(e) === "[object Object]", Pi = (e) => at(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Is = /* @__PURE__ */ Hl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), P0 = 1e4, Ii = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > P0 && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, I0 = /-\w/g, St = /* @__PURE__ */ Ii((e) => e.replace(I0, (t) => t.slice(1).toUpperCase())), D0 = /\B([A-Z])/g, Kn = /* @__PURE__ */ Ii(
  (e) => e.replace(D0, "-$1").toLowerCase()
), Di = /* @__PURE__ */ Ii((e) => e.charAt(0).toUpperCase() + e.slice(1)), gr = /* @__PURE__ */ Ii((e) => e ? `on${Di(e)}` : ""), xt = (e, t) => !Object.is(e, t), Ha = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Xu = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, fa = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let f1;
const Ri = () => f1 || (f1 = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Pe(e) {
  if ($e(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = at(o) ? V0(o) : Pe(o);
      if (s)
        for (const a in s)
          t[a] = s[a];
    }
    return t;
  } else if (at(e) || Ue(e))
    return e;
}
const R0 = /;(?![^(]*\))/g, N0 = /:([^]+)/, B0 = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function V0(e) {
  const t = {};
  return e.replace(B0, (n) => n.startsWith("/*") ? "" : n).split(R0).forEach((n) => {
    if (n) {
      const o = n.split(N0);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Ye(e) {
  let t = "";
  if (at(e))
    t = e;
  else if ($e(e))
    for (let n = 0; n < e.length; n++) {
      const o = Ye(e[n]);
      o && (t += o + " ");
    }
  else if (Ue(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const F0 = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", q0 = /* @__PURE__ */ Hl(F0);
function Zu(e) {
  return !!e || e === "";
}
function H0(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = io(e[s], t[s], n);
  return o;
}
function h1(e, t, n) {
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
function U0(e, t, n) {
  let o = oo(e), s = oo(t);
  if (o || s || (o = Oo(e), s = Oo(t), o || s))
    return o && s ? h1(e, t, n) : !1;
  const a = Object.keys(e).length, i = Object.keys(t).length;
  if (a !== i)
    return !1;
  for (const r in e) {
    const c = De(e, r), d = De(t, r);
    if (c && !d || !c && d || !io(e[r], t[r], n))
      return !1;
  }
  return v1(e) === v1(t);
}
function p1(e, t, n, o) {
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
  let o = d1(e), s = d1(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = Xt(e), s = Xt(t), o || s ? e === t : (o = $e(e), s = $e(t), o || s ? o && s ? p1(e, t, n, H0) : !1 : (o = Ue(e), s = Ue(t), o || s ? !o || !s ? !1 : p1(e, t, n, U0) : String(e) === String(t))));
}
function W0(e, t) {
  return e.findIndex((n) => io(n, t));
}
function v1(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? hs(e) : String(e);
}
const Yu = (e) => !!(e && e.__v_isRef === !0), M = (e) => at(e) ? e : e == null ? "" : $e(e) || Ue(e) && (e.toString === Ku || !Ee(e.toString)) ? Yu(e) ? M(e.value) : JSON.stringify(e, Ju, 2) : String(e), Ju = (e, t) => Yu(t) ? Ju(e, t.value) : oo(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], a) => (n[yr(o, a) + " =>"] = s, n),
    {}
  )
} : Oo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => yr(n))
} : Xt(t) ? yr(t) : Ue(t) && !$e(t) && !Gu(t) ? String(t) : t, yr = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Xt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
let ct;
class Qu {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ct && (ct.active ? (this.parent = ct, this.index = (ct.scopes || (ct.scopes = [])).push(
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
      const n = ct;
      try {
        return ct = this, t();
      } finally {
        ct = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ct, ct = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ct === this)
        ct = this.prevScope;
      else {
        let t = ct;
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
function ed() {
  return ct;
}
function K0(e, t = !1) {
  ct && (ct.active ? ct.cleanups.push(e) : e());
}
let Je;
const br = /* @__PURE__ */ new WeakSet();
class td {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ct && (ct.active ? ct.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, br.has(this) && (br.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || od(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, m1(this), sd(this);
    const t = Je, n = an;
    Je = this, an = !0;
    try {
      return this.fn();
    } finally {
      ad(this), Je = t, an = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Gl(t);
      this.deps = this.depsTail = void 0, m1(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? br.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Qr(this) && this.run();
  }
  get dirty() {
    return Qr(this);
  }
}
let nd = 0, Ds, Rs;
function od(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Rs, Rs = e;
    return;
  }
  e.next = Ds, Ds = e;
}
function Wl() {
  nd++;
}
function Kl() {
  if (--nd > 0)
    return;
  if (Rs) {
    let t = Rs;
    for (Rs = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Ds; ) {
    let t = Ds;
    for (Ds = void 0; t; ) {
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
function sd(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ad(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), Gl(o), G0(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function Qr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (id(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function id(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ks) || (e.globalVersion = Ks, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Qr(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Je, o = an;
  Je = e, an = !0;
  try {
    sd(e);
    const s = e.fn(e._value);
    (t.version === 0 || xt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    Je = n, an = o, ad(e), e.flags &= -3;
  }
}
function Gl(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let a = n.computed.deps; a; a = a.nextDep)
      Gl(a, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function G0(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let an = !0;
const rd = [];
function kn() {
  rd.push(an), an = !1;
}
function xn() {
  const e = rd.pop();
  an = e === void 0 ? !0 : e;
}
function m1(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Je;
    Je = void 0;
    try {
      t();
    } finally {
      Je = n;
    }
  }
}
let Ks = 0, X0 = class {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
};
class Ni {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Je || !an || Je === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Je)
      n = this.activeLink = new X0(Je, this), Je.deps ? (n.prevDep = Je.depsTail, Je.depsTail.nextDep = n, Je.depsTail = n) : Je.deps = Je.depsTail = n, ld(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = Je.depsTail, n.nextDep = void 0, Je.depsTail.nextDep = n, Je.depsTail = n, Je.deps === n && (Je.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Ks++, this.notify(t);
  }
  notify(t) {
    Wl();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Kl();
    }
  }
}
function ld(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        ld(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Ga = /* @__PURE__ */ new WeakMap(), _o = /* @__PURE__ */ Symbol(
  ""
), el = /* @__PURE__ */ Symbol(
  ""
), os = /* @__PURE__ */ Symbol(
  ""
);
function $t(e, t, n) {
  if (an && Je) {
    let o = Ga.get(e);
    o || Ga.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Ni()), s.map = o, s.key = n), s.track();
  }
}
function Pn(e, t, n, o, s, a) {
  const i = Ga.get(e);
  if (!i) {
    Ks++;
    return;
  }
  const r = (c) => {
    c && c.trigger();
  };
  if (Wl(), t === "clear")
    i.forEach(r);
  else {
    const c = $e(e), d = c && Pi(n);
    if (c && n === "length") {
      const u = Number(o);
      i.forEach((h, p) => {
        (p === "length" || p === os || !Xt(p) && p >= u) && r(h);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && r(i.get(n)), d && r(i.get(os)), t) {
        case "add":
          c ? d && r(i.get("length")) : (r(i.get(_o)), oo(e) && r(i.get(el)));
          break;
        case "delete":
          c || (r(i.get(_o)), oo(e) && r(i.get(el)));
          break;
        case "set":
          oo(e) && r(i.get(_o));
          break;
      }
  }
  Kl();
}
function Z0(e, t) {
  const n = Ga.get(e);
  return n && n.get(t);
}
function Ho(e) {
  const t = /* @__PURE__ */ Ie(e);
  return t === e || ($t(t, "iterate", os), /* @__PURE__ */ Ft(e)) ? t : /* @__PURE__ */ ln(e) ? /* @__PURE__ */ Bn(e) ? t.map((n) => lo(Zt(n))) : t.map(lo) : t.map(Zt);
}
function Bi(e) {
  return $t(e = /* @__PURE__ */ Ie(e), "iterate", os), e;
}
const Y0 = (e) => lo(Zt(e));
function Ln(e) {
  return /* @__PURE__ */ ln(e) ? /* @__PURE__ */ Bn(e) ? Y0 : lo : Zt;
}
const J0 = {
  __proto__: null,
  [Symbol.iterator]() {
    return wr(this, Symbol.iterator, Ln(this));
  },
  concat(...e) {
    return Ho(this).concat(
      ...e.map((t) => $e(t) ? Ho(t) : t)
    );
  },
  entries() {
    const e = Ln(this);
    return wr(this, "entries", (t) => (t[1] = e(t[1]), t));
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
    return kr(this, "includes", e);
  },
  indexOf(...e) {
    return kr(this, "indexOf", e);
  },
  join(e) {
    return Ho(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return kr(this, "lastIndexOf", e);
  },
  map(e, t) {
    return On(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Ms(this, "pop");
  },
  push(...e) {
    return Ms(this, "push", e);
  },
  reduce(e, ...t) {
    return y1(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return y1(this, "reduceRight", e, t);
  },
  shift() {
    return Ms(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return On(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Ms(this, "splice", e);
  },
  toReversed() {
    return Ho(this).toReversed();
  },
  toSorted(e) {
    return Ho(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ho(this).toSpliced(...e);
  },
  unshift(...e) {
    return Ms(this, "unshift", e);
  },
  values() {
    return wr(this, "values", Ln(this));
  }
};
function wr(e, t, n) {
  const o = Bi(e), s = o[t], a = s.call(o);
  if (o !== e && !/* @__PURE__ */ Ft(e)) {
    if (a[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(a));
      return i.next = () => g1(a.next(), n), s !== cd[t] && Object.defineProperties(i, {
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
    a._next = a.next, a.next = () => g1(a._next(), n);
  }
  return a;
}
function g1(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const cd = Array.prototype;
function On(e, t, n, o, s, a) {
  const i = Bi(e), r = i !== e && !/* @__PURE__ */ Ft(e), c = i[t];
  if (c !== cd[t]) {
    const h = c.apply(e, a);
    return r ? Zt(h) : h;
  }
  let d = n;
  if (i !== e)
    if (r) {
      const h = Ln(e);
      d = function(p, m) {
        return n.call(this, h(p), m, e);
      };
    } else n.length > 2 && (d = function(h, p) {
      return n.call(this, h, p, e);
    });
  const u = c.call(i, d, o);
  return r && s ? s(u) : u;
}
function y1(e, t, n, o) {
  const s = Bi(e), a = s !== e && !/* @__PURE__ */ Ft(e);
  let i = n, r = !1;
  if (s !== e)
    if (a) {
      const d = Ln(e);
      r = o.length === 0, i = function(u, h, p) {
        return r && (r = !1, u = d(u)), n.call(this, u, d(h), p, e);
      };
    } else n.length > 3 && (i = function(d, u, h) {
      return n.call(this, d, u, h, e);
    });
  const c = s[t](i, ...o);
  return r ? Ln(e)(c) : c;
}
function kr(e, t, n) {
  const o = /* @__PURE__ */ Ie(e);
  $t(o, "iterate", os);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Vi(n[0]) ? (n[0] = /* @__PURE__ */ Ie(n[0]), o[t](...n)) : s;
}
function Ms(e, t, n = []) {
  kn(), Wl();
  const o = (/* @__PURE__ */ Ie(e))[t].apply(e, n);
  return Kl(), xn(), o;
}
const Q0 = /* @__PURE__ */ Hl("__proto__,__v_isRef,__isVue"), ud = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Xt)
);
function eh(e) {
  Xt(e) || (e = String(e));
  const t = /* @__PURE__ */ Ie(this);
  return $t(t, "has", e), t.hasOwnProperty(e);
}
class dd {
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
      return o === (s ? a ? uh : vd : a ? pd : hd).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = $e(t);
    if (!s) {
      let c;
      if (i && (c = J0[n]))
        return c;
      if (n === "hasOwnProperty")
        return eh;
    }
    const r = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ it(t) ? t : o
    );
    if ((Xt(n) ? ud.has(n) : Q0(n)) || (s || $t(t, "get", n), a))
      return r;
    if (/* @__PURE__ */ it(r)) {
      const c = i && Pi(n) ? r : r.value;
      return s && Ue(c) ? /* @__PURE__ */ nl(c) : c;
    }
    return Ue(r) ? s ? /* @__PURE__ */ nl(r) : /* @__PURE__ */ ro(r) : r;
  }
}
class fd extends dd {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let a = t[n];
    const i = $e(t) && Pi(n);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ ln(a);
      if (!/* @__PURE__ */ Ft(o) && !/* @__PURE__ */ ln(o) && (a = /* @__PURE__ */ Ie(a), o = /* @__PURE__ */ Ie(o)), !i && /* @__PURE__ */ it(a) && !/* @__PURE__ */ it(o))
        return d || (a.value = o), !0;
    }
    const r = i ? Number(n) < t.length : De(t, n), c = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ it(t) ? t : s
    );
    return t === /* @__PURE__ */ Ie(s) && c && (r ? xt(o, a) && Pn(t, "set", n, o) : Pn(t, "add", n, o)), c;
  }
  deleteProperty(t, n) {
    const o = De(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && Pn(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!Xt(n) || !ud.has(n)) && $t(t, "has", n), o;
  }
  ownKeys(t) {
    return $t(
      t,
      "iterate",
      $e(t) ? "length" : _o
    ), Reflect.ownKeys(t);
  }
}
class th extends dd {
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
const nh = /* @__PURE__ */ new fd(), oh = /* @__PURE__ */ new th(), sh = /* @__PURE__ */ new fd(!0);
const tl = (e) => e, Oa = (e) => Reflect.getPrototypeOf(e);
function ah(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, a = /* @__PURE__ */ Ie(s), i = oo(a), r = e === "entries" || e === Symbol.iterator && i, c = e === "keys" && i, d = s[e](...o), u = n ? tl : t ? lo : Zt;
    return !t && $t(
      a,
      "iterate",
      c ? el : _o
    ), mt(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: h, done: p } = d.next();
          return p ? { value: h, done: p } : {
            value: r ? [u(h[0]), u(h[1])] : u(h),
            done: p
          };
        }
      }
    );
  };
}
function ja(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function ih(e, t) {
  const n = {
    get(s) {
      const a = this.__v_raw, i = /* @__PURE__ */ Ie(a), r = /* @__PURE__ */ Ie(s);
      e || (xt(s, r) && $t(i, "get", s), $t(i, "get", r));
      const { has: c } = Oa(i), d = t ? tl : e ? lo : Zt;
      if (c.call(i, s))
        return d(a.get(s));
      if (c.call(i, r))
        return d(a.get(r));
      a !== i && a.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && $t(/* @__PURE__ */ Ie(s), "iterate", _o), s.size;
    },
    has(s) {
      const a = this.__v_raw, i = /* @__PURE__ */ Ie(a), r = /* @__PURE__ */ Ie(s);
      return e || (xt(s, r) && $t(i, "has", s), $t(i, "has", r)), s === r ? a.has(s) : a.has(s) || a.has(r);
    },
    forEach(s, a) {
      const i = this, r = i.__v_raw, c = /* @__PURE__ */ Ie(r), d = t ? tl : e ? lo : Zt;
      return !e && $t(c, "iterate", _o), r.forEach((u, h) => s.call(a, d(u), d(h), i));
    }
  };
  return mt(
    n,
    e ? {
      add: ja("add"),
      set: ja("set"),
      delete: ja("delete"),
      clear: ja("clear")
    } : {
      add(s) {
        const a = /* @__PURE__ */ Ie(this), i = Oa(a), r = /* @__PURE__ */ Ie(s), c = !t && !/* @__PURE__ */ Ft(s) && !/* @__PURE__ */ ln(s) ? r : s;
        return i.has.call(a, c) || xt(s, c) && i.has.call(a, s) || xt(r, c) && i.has.call(a, r) || (a.add(c), Pn(a, "add", c, c)), this;
      },
      set(s, a) {
        !t && !/* @__PURE__ */ Ft(a) && !/* @__PURE__ */ ln(a) && (a = /* @__PURE__ */ Ie(a));
        const i = /* @__PURE__ */ Ie(this), { has: r, get: c } = Oa(i);
        let d = r.call(i, s);
        d || (s = /* @__PURE__ */ Ie(s), d = r.call(i, s));
        const u = c.call(i, s);
        return i.set(s, a), d ? xt(a, u) && Pn(i, "set", s, a) : Pn(i, "add", s, a), this;
      },
      delete(s) {
        const a = /* @__PURE__ */ Ie(this), { has: i, get: r } = Oa(a);
        let c = i.call(a, s);
        c || (s = /* @__PURE__ */ Ie(s), c = i.call(a, s)), r && r.call(a, s);
        const d = a.delete(s);
        return c && Pn(a, "delete", s, void 0), d;
      },
      clear() {
        const s = /* @__PURE__ */ Ie(this), a = s.size !== 0, i = s.clear();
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
    n[s] = ah(s, e, t);
  }), n;
}
function Xl(e, t) {
  const n = ih(e, t);
  return (o, s, a) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    De(n, s) && s in o ? n : o,
    s,
    a
  );
}
const rh = {
  get: /* @__PURE__ */ Xl(!1, !1)
}, lh = {
  get: /* @__PURE__ */ Xl(!1, !0)
}, ch = {
  get: /* @__PURE__ */ Xl(!0, !1)
};
const hd = /* @__PURE__ */ new WeakMap(), pd = /* @__PURE__ */ new WeakMap(), vd = /* @__PURE__ */ new WeakMap(), uh = /* @__PURE__ */ new WeakMap();
function dh(e) {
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
  return /* @__PURE__ */ ln(e) ? e : Zl(
    e,
    !1,
    nh,
    rh,
    hd
  );
}
// @__NO_SIDE_EFFECTS__
function md(e) {
  return Zl(
    e,
    !1,
    sh,
    lh,
    pd
  );
}
// @__NO_SIDE_EFFECTS__
function nl(e) {
  return Zl(
    e,
    !0,
    oh,
    ch,
    vd
  );
}
function Zl(e, t, n, o, s) {
  if (!Ue(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const a = s.get(e);
  if (a)
    return a;
  const i = dh(T0(e));
  if (i === 0)
    return e;
  const r = new Proxy(
    e,
    i === 2 ? o : n
  );
  return s.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function Bn(e) {
  return /* @__PURE__ */ ln(e) ? /* @__PURE__ */ Bn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function ln(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ft(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Vi(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Ie(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Ie(t) : e;
}
function fh(e) {
  return !De(e, "__v_skip") && Object.isExtensible(e) && Xu(e, "__v_skip", !0), e;
}
const Zt = (e) => Ue(e) ? /* @__PURE__ */ ro(e) : e, lo = (e) => Ue(e) ? /* @__PURE__ */ nl(e) : e;
// @__NO_SIDE_EFFECTS__
function it(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function K(e) {
  return gd(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Le(e) {
  return gd(e, !0);
}
function gd(e, t) {
  return /* @__PURE__ */ it(e) ? e : new hh(e, t);
}
class hh {
  constructor(t, n) {
    this.dep = new Ni(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Ie(t), this._value = n ? t : Zt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Ft(t) || /* @__PURE__ */ ln(t);
    t = o ? t : /* @__PURE__ */ Ie(t), xt(t, n) && (this._rawValue = t, this._value = o ? t : Zt(t), this.dep.trigger());
  }
}
function l(e) {
  return /* @__PURE__ */ it(e) ? e.value : e;
}
const ph = {
  get: (e, t, n) => t === "__v_raw" ? e : l(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ it(s) && !/* @__PURE__ */ it(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Yl(e) {
  return /* @__PURE__ */ Bn(e) ? e : new Proxy(e, ph);
}
class vh {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Ni(), { get: o, set: s } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = o, this._set = s;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function mh(e) {
  return new vh(e);
}
class gh {
  constructor(t, n, o) {
    this._object = t, this._defaultValue = o, this.__v_isRef = !0, this._value = void 0, this._key = Xt(n) ? n : String(n), this._raw = /* @__PURE__ */ Ie(t);
    let s = !0, a = t;
    if (!$e(t) || Xt(this._key) || !Pi(this._key))
      do
        s = !/* @__PURE__ */ Vi(a) || /* @__PURE__ */ Ft(a);
      while (s && (a = a.__v_raw));
    this._shallow = s;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = l(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ it(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ it(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return Z0(this._raw, this._key);
  }
}
class yh {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function bh(e, t, n) {
  return /* @__PURE__ */ it(e) ? e : Ee(e) ? new yh(e) : Ue(e) && arguments.length > 1 ? wh(e, t, n) : /* @__PURE__ */ K(e);
}
function wh(e, t, n) {
  return new gh(e, t, n);
}
class kh {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ni(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ks - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Je !== this)
      return od(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return id(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function xh(e, t, n = !1) {
  let o, s;
  return Ee(e) ? o = e : (o = e.get, s = e.set), new kh(o, s, n);
}
const Aa = {}, Xa = /* @__PURE__ */ new WeakMap();
let yo;
function $h(e, t = !1, n = yo) {
  if (n) {
    let o = Xa.get(n);
    o || Xa.set(n, o = []), o.push(e);
  }
}
function Mh(e, t, n = Ne) {
  const { immediate: o, deep: s, once: a, scheduler: i, augmentJob: r, call: c, onStop: d } = n, u = (C) => s ? C : /* @__PURE__ */ Ft(C) || s === !1 || s === 0 ? pn(C, 1) : pn(C);
  let h, p, m, v, g = !1, w = !1;
  if (/* @__PURE__ */ it(e) ? (p = () => e.value, g = /* @__PURE__ */ Ft(e)) : /* @__PURE__ */ Bn(e) ? (p = () => u(e), g = !0) : $e(e) ? (w = !0, g = e.some((C) => /* @__PURE__ */ Bn(C) || /* @__PURE__ */ Ft(C)), p = () => e.map((C) => {
    if (/* @__PURE__ */ it(C))
      return C.value;
    if (/* @__PURE__ */ Bn(C))
      return u(C);
    if (Ee(C))
      return c ? c(C, 2) : C();
  })) : Ee(e) ? t ? p = c ? () => c(e, 2) : e : p = () => {
    if (m) {
      kn();
      try {
        m();
      } finally {
        xn();
      }
    }
    const C = yo;
    yo = h;
    try {
      return c ? c(e, 3, [v]) : e(v);
    } finally {
      yo = C;
    }
  } : p = yn, t && s) {
    const C = p, E = s === !0 ? 1 / 0 : s;
    p = () => pn(C(), w ? E + 1 : E);
  }
  const x = ed(), k = () => {
    h.stop(), x && x.active && Ul(x.effects, h);
  };
  let _ = !1;
  if (a && t) {
    const C = t;
    t = (...E) => {
      _ = !0;
      try {
        return C(...E);
      } finally {
        k();
      }
    };
  }
  let z = w ? new Array(e.length).fill(Aa) : Aa;
  const S = (C) => {
    if (!(_ || !(h.flags & 1) || !h.dirty && !C))
      if (t) {
        const E = h.run();
        if (C || s || g || (w ? E.some((B, D) => xt(B, z[D])) : xt(E, z))) {
          const B = yo;
          kn();
          try {
            m && m(), yo = h;
            const D = [
              E,
              // pass undefined as the old value when it's changed for the first time
              z === Aa ? void 0 : w && z[0] === Aa ? [] : z,
              v
            ];
            z = E, c ? c(t, 3, D) : (
              // @ts-expect-error
              t(...D)
            );
          } finally {
            yo = B, xn();
          }
        }
      } else
        h.run();
  };
  return r && r(S), h = new td(p), h.scheduler = i ? () => i(S, !1) : S, v = (C) => $h(C, !1, h), m = h.onStop = () => {
    const C = Xa.get(h);
    if (C) {
      if (c)
        c(C, 4);
      else
        for (const E of C) E();
      Xa.delete(h);
    }
  }, d && (h.onStop = () => {
    m(), d();
  }), t ? o ? S(!0) : z = h.run() : i ? i(S.bind(null, !0), !0) : h.run(), k.pause = h.pause.bind(h), k.resume = h.resume.bind(h), k.stop = k, k;
}
function pn(e, t = 1 / 0, n) {
  if (t <= 0 || !Ue(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ it(e))
    pn(e.value, t, n);
  else if ($e(e))
    if (/* @__PURE__ */ Bn(e) && !/* @__PURE__ */ ln(e) && !/* @__PURE__ */ Ft(e)) {
      const o = /* @__PURE__ */ Ie(e);
      $t(o, "iterate", os);
      for (let s = 0; s < o.length; s++) {
        const a = o[s];
        pn(/* @__PURE__ */ it(a) ? a : Zt(a), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        pn(e[o], t, n);
  else if (Oo(e) || oo(e))
    e.forEach((o) => {
      pn(o, t, n);
    });
  else if (Gu(e)) {
    for (const s in e)
      pn(e[s], t, n);
    const o = /* @__PURE__ */ Ie(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && pn(e[s], t, n);
  }
  return e;
}
function ha(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Fi(s, t, n);
  }
}
function cn(e, t, n, o) {
  if (Ee(e)) {
    const s = ha(e, t, n, o);
    return s && Wu(s) && s.catch((a) => {
      Fi(a, t, n, void 0, !0);
    }), s;
  }
  if ($e(e)) {
    const s = [];
    for (let a = 0; a < e.length; a++)
      s.push(cn(e[a], t, n, o));
    return s;
  }
}
function Fi(e, t, n, o = !0, s = !1) {
  const a = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: r } = t && t.appContext.config || Ne;
  if (t) {
    let c = t.parent;
    const d = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const h = c.ec;
      if (h && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let p = 0; p < h.length; p++)
          if (h[p](e, d, u) === !1)
            return;
      }
      c = c.parent;
    }
    if (i) {
      kn(), ha(i, null, 10, [
        e,
        d,
        u
      ]), xn();
      return;
    }
  }
  _h(e, n, a, o, r);
}
function _h(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Lt = [];
let on = -1;
const vn = [];
let Jn = null, Wo = 0;
const yd = /* @__PURE__ */ Promise.resolve();
let Za = null;
function pt(e) {
  const t = Za || yd;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ch(e) {
  let t = on + 1, n = Lt.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Lt[o], a = Gs(s);
    a < e || a === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Jl(e) {
  if (!(e.flags & 1)) {
    const t = Gs(e), n = Lt[Lt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Gs(n) ? Lt.push(e) : Lt.splice(Ch(t), 0, e), e.flags |= 1, bd();
  }
}
function bd() {
  Za || (Za = yd.then(xd));
}
function zh(e) {
  if (!$e(e))
    Jn && e.id === -1 ? Jn.splice(Wo + 1, 0, e) : e.flags & 1 || (vn.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      vn.push(e[t]);
  bd();
}
function wd(e, t, n, o = on + 1) {
  for (; o < Lt.length; o++) {
    const s = Lt[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Lt.splice(o, 1), o = e ? o - 1 : on, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function kd(e, t, n = 0) {
  if (vn.length) {
    let o = vn, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < vn.length; i++) {
        const r = vn[i];
        (r.i !== void 0 ? !r.i || r.i.uid < n : t.has(r)) ? vn[s++] = r : o.push(r);
      }
    }
    const a = [...new Set(o)].sort((i, r) => Gs(i) - Gs(r));
    if (vn.length = s, Jn) {
      for (let i = 0; i < a.length; i++)
        Jn.push(a[i]);
      return;
    }
    for (Jn = a, Wo = 0; Wo < Jn.length; Wo++) {
      const i = Jn[Wo];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Jn = null, Wo = 0;
  }
}
let xr = !1;
function Sh(e, t) {
  if (xr) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(vn);
  e(), xr = !0;
  try {
    wd(void 0, t), kd(void 0, n, t);
  } finally {
    xr = !1;
  }
}
const Gs = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function xd(e) {
  try {
    for (on = 0; on < Lt.length; on++) {
      const t = Lt[on];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ha(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; on < Lt.length; on++) {
      const t = Lt[on];
      t && (t.flags &= -2);
    }
    on = -1, Lt.length = 0, kd(), Za = null, (Lt.length || vn.length) && xd();
  }
}
let _t = null, $d = null;
function Ya(e) {
  const t = _t;
  return _t = e, $d = e && e.type.__scopeId || null, t;
}
function Ae(e, t = _t, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && ti(-1);
    const a = Ya(t), i = Vn.length;
    let r;
    try {
      r = e(...s);
    } finally {
      for (let c = Vn.length; c > i; c--) oc();
      Ya(a), o._d && ti(1);
    }
    return r;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function Pt(e, t) {
  if (_t === null)
    return e;
  const n = Wi(_t), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [a, i, r, c = Ne] = t[s];
    a && (Ee(a) && (a = {
      mounted: a,
      updated: a
    }), a.deep && pn(i), o.push({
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
function mo(e, t, n, o) {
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
    i ? c.oldValue = i[r].value : o === "mounted" && c.oldValue !== void 0 && (c = mt({}, c, { oldValue: void 0 }));
    let d = c.dir[o];
    d && (kn(), cn(d, n, 8, [
      e.el,
      c,
      s,
      t
    ]), xn());
  }
}
function Eh(e, t) {
  if (zt) {
    let n = zt.provides;
    const o = zt.parent && zt.parent.provides;
    o === n && (n = zt.provides = Object.create(o)), n[e] = t;
  }
}
function Co(e, t, n = !1) {
  const o = sc();
  if (o || Jo) {
    let s = Jo ? Jo._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && Ee(t) ? t.call(o && o.proxy) : t;
  }
}
const Oh = /* @__PURE__ */ Symbol.for("v-scx"), jh = () => Co(Oh);
function Ah(e, t) {
  return Ql(
    e,
    null,
    { flush: "sync" }
  );
}
function be(e, t, n) {
  return Ql(e, t, n);
}
function Ql(e, t, n = Ne) {
  const { immediate: o, deep: s, flush: a, once: i } = n, r = mt({}, n), c = t && o || !t && a !== "post";
  let d;
  if (Js) {
    if (a === "sync") {
      const v = jh();
      d = v.__watcherHandles || (v.__watcherHandles = []);
    } else if (!c) {
      const v = () => {
      };
      return v.stop = yn, v.resume = yn, v.pause = yn, v;
    }
  }
  let u = zt, h;
  if (u && ed() !== u.scope)
    if (u.scope.active) {
      const v = u.scope.run(() => new Qu());
      v.run(
        () => K0(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              u = null, h && (h.i = null);
            })
          )
        )
      ), r.onStop = () => v.stop();
    } else
      u = null;
  r.call = (v, g, w) => cn(v, u, g, w);
  let p = !1;
  a === "post" ? r.scheduler = (v) => {
    v.i = u, At(v, u && u.suspense);
  } : a !== "sync" && (p = !0, r.scheduler = (v, g) => {
    g ? v() : Jl(v);
  }), r.augmentJob = (v) => {
    h = v, t && (v.flags |= 4), p && (v.flags |= 2, u && (v.id = u.uid, v.i = u));
  };
  const m = Mh(e, t, r);
  return Js && (d ? d.push(m) : c && m()), m;
}
function Lh(e, t, n) {
  const o = this.proxy, s = at(e) ? e.includes(".") ? Md(o, e) : () => o[e] : e.bind(o, o);
  let a;
  Ee(t) ? a = t : (a = t.handler, n = t);
  const i = pa(this), r = Ql(s, a.bind(o), n);
  return i(), r;
}
function Md(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const Th = /* @__PURE__ */ Symbol("_vte"), qi = (e) => e.__isTeleport, $r = /* @__PURE__ */ Symbol("_leaveCb");
function Ph(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== tn) {
        t = n;
        break;
      }
  }
  return t;
}
function _d(e) {
  if (!ec(e))
    return qi(e.type) && e.children ? Ph(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Ee(n.default))
      return n.default();
  }
}
function Ns(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Ns(
      qi(n.type) && _d(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && Ns(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === J && $e(e.children)) {
    const n = Id(e.children, !1);
    n && Ns(n, t);
  }
}
function ol(e) {
  if (e.component)
    return ol(e.component.subTree);
  if (e.type === J) {
    const t = $e(e.children) && Id(e.children, !1);
    return t ? ol(t) : void 0;
  }
  if (e.type !== tn)
    return e;
}
function Ih() {
  const e = sc();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Cd(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function b1(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Ja = /* @__PURE__ */ new WeakMap();
function Bs(e, t, n, o, s = !1) {
  if ($e(e)) {
    e.forEach(
      (g, w) => Bs(
        g,
        t && ($e(t) ? t[w] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (Yo(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Bs(e, t, n, o.component.subTree);
    return;
  }
  const a = o.shapeFlag & 4 ? Wi(o.component) : o.el, i = s ? null : a, { i: r, r: c } = e, d = t && t.r, u = r.refs === Ne ? r.refs = {} : r.refs, h = r.setupState, p = /* @__PURE__ */ Ie(h), m = h === Ne ? Uu : (g) => b1(u, g) ? !1 : De(p, g), v = (g, w) => !(w && b1(u, w));
  if (d != null && d !== c) {
    if (w1(t), at(d))
      u[d] = null, m(d) && (h[d] = null);
    else if (/* @__PURE__ */ it(d)) {
      const g = t;
      v(d, g.k) && (d.value = null), g.k && (u[g.k] = null);
    }
  }
  if (Ee(c))
    ha(c, r, 12, [i, u]);
  else {
    const g = at(c), w = /* @__PURE__ */ it(c);
    if (g || w) {
      const x = () => {
        if (e.f) {
          const k = g ? m(c) ? h[c] : u[c] : v() || !e.k ? c.value : u[e.k];
          if (s)
            $e(k) && Ul(k, a);
          else if ($e(k))
            k.includes(a) || k.push(a);
          else if (g)
            u[c] = [a], m(c) && (h[c] = u[c]);
          else {
            const _ = [a];
            v(c, e.k) && (c.value = _), e.k && (u[e.k] = _);
          }
        } else g ? (u[c] = i, m(c) && (h[c] = i)) : w && (v(c, e.k) && (c.value = i), e.k && (u[e.k] = i));
      };
      if (i) {
        const k = () => {
          x(), Ja.delete(e);
        };
        k.id = -1, Ja.set(e, k), At(k, n);
      } else
        w1(e), x();
    }
  }
}
function w1(e) {
  const t = Ja.get(e);
  t && (t.flags |= 8, Ja.delete(e));
}
Ri().requestIdleCallback;
Ri().cancelIdleCallback;
const Yo = (e) => !!e.type.__asyncLoader, ec = (e) => e.type.__isKeepAlive;
function Dh(e, t) {
  zd(e, "a", t);
}
function Rh(e, t) {
  zd(e, "da", t);
}
function zd(e, t, n = zt) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Xs(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      ec(s.parent.vnode) && Nh(o, t, n, s), s = s.parent;
  }
}
function Nh(e, t, n, o) {
  const s = Xs(
    t,
    e,
    o,
    !0
    /* prepend */
  ), a = Xs(
    "um",
    () => Ul(o[t], s),
    n
  );
  a.flags = 16;
}
function Xs(e, t, n = zt, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), a = t.__weh || (t.__weh = (...i) => {
      kn();
      const r = pa(n), c = cn(t, n, e, i);
      return r(), xn(), c;
    });
    return o ? s.unshift(a) : s.push(a), a;
  }
}
const Gn = (e) => (t, n = zt) => {
  (!Js || e === "sp") && Xs(e, (...o) => t(...o), n);
}, Bh = Gn("bm"), lt = Gn("m"), Vh = Gn(
  "bu"
), Fh = Gn("u"), nt = Gn(
  "bum"
), qh = Gn("um"), Hh = Gn(
  "sp"
), Uh = Gn("rtg"), Wh = Gn("rtc");
function Kh(e, t = zt) {
  Xs("ec", e, t);
}
const Gh = "components", Sd = /* @__PURE__ */ Symbol.for("v-ndc");
function Et(e) {
  return at(e) ? Xh(Gh, e, !1) || e : e || Sd;
}
function Xh(e, t, n = !0, o = !1) {
  const s = _t || zt;
  if (s) {
    const a = s.type;
    {
      const r = T4(
        a,
        !1
      );
      if (r && (r === t || r === St(t) || r === Di(St(t))))
        return a;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      k1(s[e] || a[e], t) || // global registration
      k1(s.appContext[e], t)
    );
    return !i && o ? a : i;
  }
}
function k1(e, t) {
  return e && (e[t] || e[St(t)] || e[Di(St(t))]);
}
function me(e, t, n, o) {
  let s;
  const a = n, i = $e(e);
  if (i || at(e)) {
    const r = i && /* @__PURE__ */ Bn(e);
    let c = !1, d = !1;
    r && (c = !/* @__PURE__ */ Ft(e), d = /* @__PURE__ */ ln(e), e = Bi(e)), s = new Array(e.length);
    for (let u = 0, h = e.length; u < h; u++)
      s[u] = t(
        c ? d ? lo(Zt(e[u])) : Zt(e[u]) : e[u],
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
  else if (Ue(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (r, c) => t(r, c, void 0, a)
      );
    else {
      const r = Object.keys(e);
      s = new Array(r.length);
      for (let c = 0, d = r.length; c < d; c++) {
        const u = r[c];
        s[c] = t(e[u], u, c, a);
      }
    }
  else
    s = [];
  return s;
}
function Ed(e, t, n, o, s, a) {
  if (n == null && (n = {}), _t.ce || _t.parent && Yo(_t.parent) && _t.parent.ce) {
    const d = n, u = Object.keys(d).length > 0;
    return y(), ae(
      J,
      null,
      [N("slot", d, o)],
      u ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const r = Vn.length;
  y();
  let c;
  try {
    const d = i && Od(i(n)), u = n.key || a || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    d && d.key;
    c = ae(
      J,
      {
        key: (u && !Xt(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!d && o ? "_fb" : "")
      },
      d || (o ? o() : []),
      d && e._ === 1 ? 64 : -2
    );
  } catch (d) {
    for (let u = Vn.length; u > r; u--) oc();
    throw d;
  } finally {
    i && i._c && (i._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Od(e) {
  return e.some((t) => ss(t) ? !(t.type === tn || t.type === J && !Od(t.children)) : !0) ? e : null;
}
const sl = (e) => e ? Jd(e) ? Wi(e) : sl(e.parent) : null, Vs = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ mt(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => sl(e.parent),
    $root: (e) => sl(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Ad(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Jl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = pt.bind(e.proxy)),
    $watch: (e) => Lh.bind(e)
  })
), Mr = (e, t) => e !== Ne && !e.__isScriptSetup && De(e, t), Zh = {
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
        if (Mr(o, t))
          return i[t] = 1, o[t];
        if (s !== Ne && De(s, t))
          return i[t] = 2, s[t];
        if (De(a, t))
          return i[t] = 3, a[t];
        if (n !== Ne && De(n, t))
          return i[t] = 4, n[t];
        al && (i[t] = 0);
      }
    }
    const d = Vs[t];
    let u, h;
    if (d)
      return t === "$attrs" && $t(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (u = r.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== Ne && De(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      h = c.config.globalProperties, De(h, t)
    )
      return h[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: a } = e;
    return Mr(s, t) ? (s[t] = n, !0) : o !== Ne && De(o, t) ? (o[t] = n, !0) : De(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: a, type: i }
  }, r) {
    let c;
    return !!(n[r] || e !== Ne && r[0] !== "$" && De(e, r) || Mr(t, r) || De(a, r) || De(o, r) || De(Vs, r) || De(s.config.globalProperties, r) || (c = i.__cssModules) && c[r]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : De(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Qa(e) {
  return $e(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function Yh(e, t) {
  return !e || !t ? e || t : $e(e) && $e(t) ? e.concat(t) : mt({}, Qa(e), Qa(t));
}
let al = !0;
function Jh(e) {
  const t = Ad(e), n = e.proxy, o = e.ctx;
  al = !1, t.beforeCreate && x1(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: a,
    methods: i,
    watch: r,
    provide: c,
    inject: d,
    // lifecycle
    created: u,
    beforeMount: h,
    mounted: p,
    beforeUpdate: m,
    updated: v,
    activated: g,
    deactivated: w,
    beforeDestroy: x,
    beforeUnmount: k,
    destroyed: _,
    unmounted: z,
    render: S,
    renderTracked: C,
    renderTriggered: E,
    errorCaptured: B,
    serverPrefetch: D,
    // public API
    expose: V,
    inheritAttrs: F,
    // assets
    components: H,
    directives: Z,
    filters: ie
  } = t;
  if (d && Qh(d, o, null), i)
    for (const O in i) {
      const R = i[O];
      Ee(R) && (o[O] = R.bind(n));
    }
  if (s) {
    const O = s.call(n, n);
    Ue(O) && (e.data = /* @__PURE__ */ ro(O));
  }
  if (al = !0, a)
    for (const O in a) {
      const R = a[O], G = Ee(R) ? R.bind(n, n) : Ee(R.get) ? R.get.bind(n, n) : yn, re = !Ee(R) && Ee(R.set) ? R.set.bind(n) : yn, te = U({
        get: G,
        set: re
      });
      Object.defineProperty(o, O, {
        enumerable: !0,
        configurable: !0,
        get: () => te.value,
        set: (ue) => te.value = ue
      });
    }
  if (r)
    for (const O in r)
      jd(r[O], o, n, O);
  if (c) {
    const O = Ee(c) ? c.call(n) : c;
    Reflect.ownKeys(O).forEach((R) => {
      Eh(R, O[R]);
    });
  }
  u && x1(u, e, "c");
  function L(O, R) {
    $e(R) ? R.forEach((G) => O(G.bind(n))) : R && O(R.bind(n));
  }
  if (L(Bh, h), L(lt, p), L(Vh, m), L(Fh, v), L(Dh, g), L(Rh, w), L(Kh, B), L(Wh, C), L(Uh, E), L(nt, k), L(qh, z), L(Hh, D), $e(V))
    if (V.length) {
      const O = e.exposed || (e.exposed = {});
      V.forEach((R) => {
        Object.defineProperty(O, R, {
          get: () => n[R],
          set: (G) => n[R] = G,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  S && e.render === yn && (e.render = S), F != null && (e.inheritAttrs = F), H && (e.components = H), Z && (e.directives = Z), D && Cd(e);
}
function Qh(e, t, n = yn) {
  $e(e) && (e = il(e));
  for (const o in e) {
    const s = e[o];
    let a;
    Ue(s) ? "default" in s ? a = Co(
      s.from || o,
      s.default,
      !0
    ) : a = Co(s.from || o) : a = Co(s), /* @__PURE__ */ it(a) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => a.value,
      set: (i) => a.value = i
    }) : t[o] = a;
  }
}
function x1(e, t, n) {
  cn(
    $e(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function jd(e, t, n, o) {
  let s = o.includes(".") ? Md(n, o) : () => n[o];
  if (at(e)) {
    const a = t[e];
    Ee(a) && be(s, a);
  } else if (Ee(e))
    be(s, e.bind(n));
  else if (Ue(e))
    if ($e(e))
      e.forEach((a) => jd(a, t, n, o));
    else {
      const a = Ee(e.handler) ? e.handler.bind(n) : t[e.handler];
      Ee(a) && be(s, a, e);
    }
}
function Ad(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: a,
    config: { optionMergeStrategies: i }
  } = e.appContext, r = a.get(t);
  let c;
  return r ? c = r : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (d) => ei(c, d, i, !0)
  ), ei(c, t, i)), Ue(t) && a.set(t, c), c;
}
function ei(e, t, n, o = !1) {
  const { mixins: s, extends: a } = t;
  a && ei(e, a, n, !0), s && s.forEach(
    (i) => ei(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const r = e4[i] || n && n[i];
      e[i] = r ? r(e[i], t[i]) : t[i];
    }
  return e;
}
const e4 = {
  data: $1,
  props: M1,
  emits: M1,
  // objects
  methods: js,
  computed: js,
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
  components: js,
  directives: js,
  // watch
  watch: n4,
  // provide / inject
  provide: $1,
  inject: t4
};
function $1(e, t) {
  return t ? e ? function() {
    return mt(
      Ee(e) ? e.call(this, this) : e,
      Ee(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function t4(e, t) {
  return js(il(e), il(t));
}
function il(e) {
  if ($e(e)) {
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
function js(e, t) {
  return e ? mt(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function M1(e, t) {
  return e ? $e(e) && $e(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : mt(
    /* @__PURE__ */ Object.create(null),
    Qa(e),
    Qa(t ?? {})
  ) : t;
}
function n4(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = mt(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = jt(e[o], t[o]);
  return n;
}
function Ld() {
  return {
    app: null,
    config: {
      isNativeTag: Uu,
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
let o4 = 0;
function s4(e, t) {
  return function(o, s = null) {
    Ee(o) || (o = mt({}, o)), s != null && !Ue(s) && (s = null);
    const a = Ld(), i = /* @__PURE__ */ new WeakSet(), r = [];
    let c = !1;
    const d = a.app = {
      _uid: o4++,
      _component: o,
      _props: s,
      _container: null,
      _context: a,
      _instance: null,
      version: I4,
      get config() {
        return a.config;
      },
      set config(u) {
      },
      use(u, ...h) {
        return i.has(u) || (u && Ee(u.install) ? (i.add(u), u.install(d, ...h)) : Ee(u) && (i.add(u), u(d, ...h))), d;
      },
      mixin(u) {
        return a.mixins.includes(u) || a.mixins.push(u), d;
      },
      component(u, h) {
        return h ? (a.components[u] = h, d) : a.components[u];
      },
      directive(u, h) {
        return h ? (a.directives[u] = h, d) : a.directives[u];
      },
      mount(u, h, p) {
        if (!c) {
          const m = d._ceVNode || N(o, s);
          return m.appContext = a, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(m, u, p), c = !0, d._container = u, u.__vue_app__ = d, Wi(m.component);
        }
      },
      onUnmount(u) {
        r.push(u);
      },
      unmount() {
        c && (cn(
          r,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(u, h) {
        return a.provides[u] = h, d;
      },
      runWithContext(u) {
        const h = Jo;
        Jo = d;
        try {
          return u();
        } finally {
          Jo = h;
        }
      }
    };
    return d;
  };
}
let Jo = null;
function a4(e, t, n = Ne) {
  const o = sc(), s = St(t), a = Kn(t), i = Td(e, s), r = mh((c, d) => {
    let u, h = Ne, p;
    return Ah(() => {
      const m = e[s];
      xt(u, m) && (u = m, d());
    }), {
      get() {
        return c(), n.get ? n.get(u) : u;
      },
      set(m) {
        const v = n.set ? n.set(m) : m;
        if (!xt(v, u) && !(h !== Ne && xt(m, h)))
          return;
        const g = o.vnode.props, w = !!(g && // check if parent has passed v-model
        (t in g || s in g || a in g) && (`onUpdate:${t}` in g || `onUpdate:${s}` in g || `onUpdate:${a}` in g));
        w || (u = m, d()), o.emit(`update:${t}`, v), xt(m, h) && (xt(m, v) && !xt(v, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        w && h !== Ne && !xt(v, u)) && d(), h = m, p = v;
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
const Td = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${St(t)}Modifiers`] || e[`${Kn(t)}Modifiers`];
function i4(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || Ne;
  let s = n;
  const a = t.startsWith("update:"), i = a && Td(o, t.slice(7));
  i && (i.trim && (s = n.map((u) => at(u) ? u.trim() : u)), i.number && (s = s.map(fa)));
  let r, c = o[r = gr(t)] || // also try camelCase event handler (#2249)
  o[r = gr(St(t))];
  !c && a && (c = o[r = gr(Kn(t))]), c && cn(
    c,
    e,
    6,
    s
  );
  const d = o[r + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, cn(
      d,
      e,
      6,
      s
    );
  }
}
const r4 = /* @__PURE__ */ new WeakMap();
function Pd(e, t, n = !1) {
  const o = n ? r4 : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const a = e.emits;
  let i = {}, r = !1;
  if (!Ee(e)) {
    const c = (d) => {
      const u = Pd(d, t, !0);
      u && (r = !0, mt(i, u));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !a && !r ? (Ue(e) && o.set(e, null), null) : ($e(a) ? a.forEach((c) => i[c] = null) : mt(i, a), Ue(e) && o.set(e, i), i);
}
function Hi(e, t) {
  return !e || !Li(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), De(e, t[0].toLowerCase() + t.slice(1)) || De(e, Kn(t)) || De(e, t));
}
function _1(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [a],
    slots: i,
    attrs: r,
    emit: c,
    render: d,
    renderCache: u,
    props: h,
    data: p,
    setupState: m,
    ctx: v,
    inheritAttrs: g
  } = e, w = Ya(e);
  let x, k;
  try {
    if (n.shapeFlag & 4) {
      const z = s || o, S = z;
      x = mn(
        d.call(
          S,
          z,
          u,
          h,
          m,
          p,
          v
        )
      ), k = r;
    } else {
      const z = t;
      x = mn(
        z.length > 1 ? z(
          h,
          { attrs: r, slots: i, emit: c }
        ) : z(
          h,
          null
        )
      ), k = t.props ? r : l4(r);
    }
  } catch (z) {
    Vn.length = 0, Fi(z, e, 1), x = N(tn);
  }
  let _ = x;
  if (k && g !== !1) {
    const z = Object.keys(k), { shapeFlag: S } = _;
    z.length && S & 7 && (a && z.some(Ti) && (k = c4(
      k,
      a
    )), _ = as(_, k, !1, !0));
  }
  if (n.dirs && (_ = as(_, null, !1, !0), _.dirs = _.dirs ? _.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const z = qi(_.type) && _d(_) || _;
    Ns(z, n.transition);
  }
  return x = _, Ya(w), x;
}
function Id(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (ss(s)) {
      if (s.type !== tn || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const l4 = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Li(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, c4 = (e, t) => {
  const n = {};
  for (const o in e)
    (!Ti(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function u4(e, t, n) {
  const { props: o, children: s, component: a } = e, { props: i, children: r, patchFlag: c } = t, d = a.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? C1(o, i, d) : !!i;
    if (c & 8) {
      const u = t.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        const p = u[h];
        if (Dd(i, o, p) && !Hi(d, p))
          return !0;
      }
    }
  } else
    return (s || r) && (!r || !r.$stable) ? !0 : o === i ? !1 : o ? i ? C1(o, i, d) : !0 : !!i;
  return !1;
}
function C1(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const a = o[s];
    if (!De(e, a) || Dd(t, e, a) && !Hi(n, a))
      return !0;
  }
  return !1;
}
function Dd(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && Ue(o) && Ue(s) ? !io(o, s) : o !== s;
}
function d4({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const Rd = {}, Nd = () => Object.create(Rd), Bd = (e) => Object.getPrototypeOf(e) === Rd;
function f4(e, t, n, o = !1) {
  const s = {}, a = Nd();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Vd(e, t, s, a);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ md(s) : e.type.props ? e.props = s : e.props = a, e.attrs = a;
}
function h4(e, t, n, o) {
  const {
    props: s,
    attrs: a,
    vnode: { patchFlag: i }
  } = e, r = /* @__PURE__ */ Ie(s), [c] = e.propsOptions;
  let d = !1;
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
        if (Hi(e.emitsOptions, p))
          continue;
        const m = t[p];
        if (c)
          if (De(a, p))
            m !== a[p] && (a[p] = m, d = !0);
          else {
            const v = St(p);
            s[v] = rl(
              c,
              r,
              v,
              m,
              e,
              !1
            );
          }
        else
          m !== a[p] && (a[p] = m, d = !0);
      }
    }
  } else {
    Vd(e, t, s, a) && (d = !0);
    let u;
    for (const h in r)
      (!t || // for camelCase
      !De(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = Kn(h)) === h || !De(t, u))) && (c ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[u] !== void 0) && (s[h] = rl(
        c,
        r,
        h,
        void 0,
        e,
        !0
      )) : delete s[h]);
    if (a !== r)
      for (const h in a)
        (!t || !De(t, h)) && (delete a[h], d = !0);
  }
  d && Pn(e.attrs, "set", "");
}
function Vd(e, t, n, o) {
  const [s, a] = e.propsOptions;
  let i = !1, r;
  if (t)
    for (let c in t) {
      if (Is(c))
        continue;
      const d = t[c];
      let u;
      s && De(s, u = St(c)) ? !a || !a.includes(u) ? n[u] = d : (r || (r = {}))[u] = d : Hi(e.emitsOptions, c) || (!(c in o) || d !== o[c]) && (o[c] = d, i = !0);
    }
  if (a) {
    const c = /* @__PURE__ */ Ie(n), d = r || Ne;
    for (let u = 0; u < a.length; u++) {
      const h = a[u];
      n[h] = rl(
        s,
        c,
        h,
        d[h],
        e,
        !De(d, h)
      );
    }
  }
  return i;
}
function rl(e, t, n, o, s, a) {
  const i = e[n];
  if (i != null) {
    const r = De(i, "default");
    if (r && o === void 0) {
      const c = i.default;
      if (i.type !== Function && !i.skipFactory && Ee(c)) {
        const { propsDefaults: d } = s;
        if (n in d)
          o = d[n];
        else {
          const u = pa(s);
          o = d[n] = c.call(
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
    ] && (o === "" || o === Kn(n)) && (o = !0));
  }
  return o;
}
const p4 = /* @__PURE__ */ new WeakMap();
function Fd(e, t, n = !1) {
  const o = n ? p4 : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const a = e.props, i = {}, r = [];
  let c = !1;
  if (!Ee(e)) {
    const u = (h) => {
      c = !0;
      const [p, m] = Fd(h, t, !0);
      mt(i, p), m && r.push(...m);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!a && !c)
    return Ue(e) && o.set(e, ko), ko;
  if ($e(a))
    for (let u = 0; u < a.length; u++) {
      const h = St(a[u]);
      z1(h) && (i[h] = Ne);
    }
  else if (a)
    for (const u in a) {
      const h = St(u);
      if (z1(h)) {
        const p = a[u], m = i[h] = $e(p) || Ee(p) ? { type: p } : mt({}, p), v = m.type;
        let g = !1, w = !0;
        if ($e(v))
          for (let x = 0; x < v.length; ++x) {
            const k = v[x], _ = Ee(k) && k.name;
            if (_ === "Boolean") {
              g = !0;
              break;
            } else _ === "String" && (w = !1);
          }
        else
          g = Ee(v) && v.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = g, m[
          1
          /* shouldCastTrue */
        ] = w, (g || De(m, "default")) && r.push(h);
      }
    }
  const d = [i, r];
  return Ue(e) && o.set(e, d), d;
}
function z1(e) {
  return e[0] !== "$" && !Is(e);
}
const tc = (e) => e === "_" || e === "_ctx" || e === "$stable", nc = (e) => $e(e) ? e.map(mn) : [mn(e)], v4 = (e, t, n) => {
  if (t._n)
    return t;
  const o = Ae((...s) => nc(t(...s)), n);
  return o._c = !1, o;
}, qd = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (tc(s)) continue;
    const a = e[s];
    if (Ee(a))
      t[s] = v4(s, a, o);
    else if (a != null) {
      const i = nc(a);
      t[s] = () => i;
    }
  }
}, Hd = (e, t) => {
  const n = nc(t);
  e.slots.default = () => n;
}, Ud = (e, t, n) => {
  for (const o in t)
    (n || !tc(o)) && (e[o] = t[o]);
}, m4 = (e, t, n) => {
  const o = e.slots = Nd();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Ud(o, t, n), n && Xu(o, "_", s, !0)) : qd(t, o);
  } else t && Hd(e, t);
}, g4 = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let a = !0, i = Ne;
  if (o.shapeFlag & 32) {
    const r = t._;
    r ? n && r === 1 ? a = !1 : Ud(s, t, n) : (a = !t.$stable, qd(t, s)), i = t;
  } else t && (Hd(e, t), i = { default: 1 });
  if (a)
    for (const r in s)
      !tc(r) && i[r] == null && delete s[r];
}, At = $4;
function y4(e) {
  return b4(e);
}
function b4(e, t) {
  const n = Ri();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: a,
    createElement: i,
    createText: r,
    createComment: c,
    setText: d,
    setElementText: u,
    parentNode: h,
    nextSibling: p,
    setScopeId: m = yn,
    insertStaticContent: v
  } = e, g = (j, P, W, q = null, I = null, Q = null, de = void 0, pe = null, ne = !!P.dynamicChildren) => {
    if (j === P)
      return;
    j && !_s(j, P) && (q = X(j), ue(j, I, Q, !0), j = null), P.patchFlag === -2 && (ne = !1, P.dynamicChildren = null), P.dynamicChildren && j && j.dynamicChildren && j.dynamicChildren.hasOnce && (P.dynamicChildren === ko && (P.dynamicChildren = []), P.dynamicChildren.hasOnce = !0);
    const { type: se, ref: ye, shapeFlag: fe } = P;
    switch (se) {
      case Ui:
        w(j, P, W, q);
        break;
      case tn:
        x(j, P, W, q);
        break;
      case Ua:
        j == null && k(P, W, q, de);
        break;
      case J:
        H(
          j,
          P,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne
        );
        break;
      default:
        fe & 1 ? S(
          j,
          P,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne
        ) : fe & 6 ? Z(
          j,
          P,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne
        ) : (fe & 64 || fe & 128) && se.process(
          j,
          P,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne,
          ee
        );
    }
    ye != null && I ? Bs(ye, j && j.ref, Q, P || j, !P) : ye == null && j && j.ref != null && Bs(j.ref, null, Q, j, !0);
  }, w = (j, P, W, q) => {
    if (j == null)
      o(
        P.el = r(P.children),
        W,
        q
      );
    else {
      const I = P.el = j.el;
      P.children !== j.children && d(I, P.children);
    }
  }, x = (j, P, W, q) => {
    j == null ? o(
      P.el = c(P.children || ""),
      W,
      q
    ) : P.el = j.el;
  }, k = (j, P, W, q) => {
    [j.el, j.anchor] = v(
      j.children,
      P,
      W,
      q,
      j.el,
      j.anchor
    );
  }, _ = ({ el: j, anchor: P }, W, q) => {
    let I;
    for (; j && j !== P; )
      I = p(j), o(j, W, q), j = I;
    o(P, W, q);
  }, z = ({ el: j, anchor: P }) => {
    let W;
    for (; j && j !== P; )
      W = p(j), s(j), j = W;
    s(P);
  }, S = (j, P, W, q, I, Q, de, pe, ne) => {
    if (P.type === "svg" ? de = "svg" : P.type === "math" && (de = "mathml"), j == null)
      C(
        P,
        W,
        q,
        I,
        Q,
        de,
        pe,
        ne
      );
    else {
      const se = j.el && j.el._isVueCE ? j.el : null;
      try {
        se && se._beginPatch(), D(
          j,
          P,
          I,
          Q,
          de,
          pe,
          ne
        );
      } finally {
        se && se._endPatch();
      }
    }
  }, C = (j, P, W, q, I, Q, de, pe) => {
    let ne, se;
    const { props: ye, shapeFlag: fe, transition: we, dirs: ke } = j;
    if (ne = j.el = i(
      j.type,
      Q,
      ye && ye.is,
      ye
    ), fe & 8 ? u(ne, j.children) : fe & 16 && B(
      j.children,
      ne,
      null,
      q,
      I,
      _r(j, Q),
      de,
      pe
    ), ke && mo(j, null, q, "created"), E(ne, j, j.scopeId, de, q), ye) {
      for (const We in ye)
        We !== "value" && !Is(We) && a(ne, We, null, ye[We], Q, q);
      "value" in ye && a(ne, "value", null, ye.value, Q), (se = ye.onVnodeBeforeMount) && hn(se, q, j);
    }
    ke && mo(j, null, q, "beforeMount");
    const je = w4(I, we);
    je ? we.beforeEnter(ne) : we && !we.persisted && (ne[x4] = !0), o(ne, P, W), ((se = ye && ye.onVnodeMounted) || je || ke) && At(() => {
      se && hn(se, q, j), je && we.enter(ne), ke && mo(j, null, q, "mounted");
    }, I);
  }, E = (j, P, W, q, I) => {
    if (W && m(j, W), q)
      for (let Q = 0; Q < q.length; Q++)
        m(j, q[Q]);
    if (I) {
      let Q = I.subTree;
      if (P === Q || Gd(Q.type) && (Q.ssContent === P || Q.ssFallback === P)) {
        const de = I.vnode;
        E(
          j,
          de,
          de.scopeId,
          de.slotScopeIds,
          I.parent
        );
      }
    }
  }, B = (j, P, W, q, I, Q, de, pe, ne = 0) => {
    for (let se = ne; se < j.length; se++) {
      const ye = j[se] = pe ? Tn(j[se]) : mn(j[se]);
      g(
        null,
        ye,
        P,
        W,
        q,
        I,
        Q,
        de,
        pe
      );
    }
  }, D = (j, P, W, q, I, Q, de) => {
    const pe = P.el = j.el;
    let { patchFlag: ne, dynamicChildren: se, dirs: ye } = P;
    ne |= j.patchFlag & 16;
    const fe = j.props || Ne, we = P.props || Ne;
    let ke;
    if (W && go(W, !1), (ke = we.onVnodeBeforeUpdate) && hn(ke, W, P, j), ye && mo(P, j, W, "beforeUpdate"), W && go(W, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    se && (!j.dynamicChildren || j.dynamicChildren.length !== se.length) && (ne = 0, de = !1, se = null), (fe.innerHTML && we.innerHTML == null || fe.textContent && we.textContent == null) && u(pe, ""), se ? V(
      j.dynamicChildren,
      se,
      pe,
      W,
      q,
      _r(P, I),
      Q
    ) : de || R(
      j,
      P,
      pe,
      null,
      W,
      q,
      _r(P, I),
      Q,
      !1
    ), ne > 0) {
      if (ne & 16)
        F(pe, fe, we, W, I);
      else if (ne & 2 && fe.class !== we.class && a(pe, "class", null, we.class, I), ne & 4 && a(pe, "style", fe.style, we.style, I), ne & 8) {
        const je = P.dynamicProps;
        for (let We = 0; We < je.length; We++) {
          const qe = je[We], ot = fe[qe], Re = we[qe];
          (Re !== ot || qe === "value") && a(pe, qe, ot, Re, I, W);
        }
      }
      ne & 1 && j.children !== P.children && u(pe, P.children);
    } else !de && se == null && F(pe, fe, we, W, I);
    ((ke = we.onVnodeUpdated) || ye) && At(() => {
      ke && hn(ke, W, P, j), ye && mo(P, j, W, "updated");
    }, q);
  }, V = (j, P, W, q, I, Q, de) => {
    for (let pe = 0; pe < P.length; pe++) {
      const ne = j[pe], se = P[pe], ye = ne.el || Fs(ne), fe = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ye && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (ne.type === J || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !_s(ne, se) || // - In the case of a component, it could contain anything.
        ne.shapeFlag & 198) ? h(ye) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          W
        )
      );
      g(
        ne,
        se,
        fe,
        null,
        q,
        I,
        Q,
        de,
        !0
      );
    }
  }, F = (j, P, W, q, I) => {
    if (P !== W) {
      if (P !== Ne)
        for (const Q in P)
          !Is(Q) && !(Q in W) && a(
            j,
            Q,
            P[Q],
            null,
            I,
            q
          );
      for (const Q in W) {
        if (Is(Q)) continue;
        const de = W[Q], pe = P[Q];
        de !== pe && Q !== "value" && a(j, Q, pe, de, I, q);
      }
      "value" in W && a(j, "value", P.value, W.value, I);
    }
  }, H = (j, P, W, q, I, Q, de, pe, ne) => {
    const se = P.el = j ? j.el : r(""), ye = P.anchor = j ? j.anchor : r("");
    let { patchFlag: fe, dynamicChildren: we, slotScopeIds: ke } = P;
    ke && (pe = pe ? pe.concat(ke) : ke), j == null ? (o(se, W, q), o(ye, W, q), B(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      P.children || [],
      W,
      ye,
      I,
      Q,
      de,
      pe,
      ne
    )) : fe > 0 && fe & 64 && we && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    j.dynamicChildren && j.dynamicChildren.length === we.length ? (V(
      j.dynamicChildren,
      we,
      W,
      I,
      Q,
      de,
      pe
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (P.key != null || I && P === I.subTree) && Wd(
      j,
      P,
      !0
      /* shallow */
    )) : R(
      j,
      P,
      W,
      ye,
      I,
      Q,
      de,
      pe,
      ne
    );
  }, Z = (j, P, W, q, I, Q, de, pe, ne) => {
    P.slotScopeIds = pe, j == null ? P.shapeFlag & 512 ? I.ctx.activate(
      P,
      W,
      q,
      de,
      ne
    ) : ie(
      P,
      W,
      q,
      I,
      Q,
      de,
      ne
    ) : le(j, P, ne);
  }, ie = (j, P, W, q, I, Q, de) => {
    const pe = j.component = E4(
      j,
      q,
      I
    );
    if (ec(j) && (pe.ctx.renderer = ee), O4(pe, !1, de), pe.asyncDep) {
      if (I && I.registerDep(
        pe,
        L,
        de,
        Q
      ), !j.el) {
        const ne = pe.subTree = N(tn);
        x(null, ne, P, W), j.placeholder = ne.el;
      }
    } else
      L(
        pe,
        j,
        P,
        W,
        I,
        Q,
        de
      );
  }, le = (j, P, W) => {
    const q = P.component = j.component;
    if (u4(j, P, W))
      if (q.asyncDep && !q.asyncResolved) {
        P.el = j.el, P.placeholder = j.placeholder, O(q, P, W);
        return;
      } else
        q.next = P, q.update();
    else
      P.el = j.el, P.placeholder = j.placeholder, q.vnode = P;
  }, L = (j, P, W, q, I, Q, de) => {
    const pe = () => {
      if (j.isMounted) {
        let { next: fe, bu: we, u: ke, parent: je, vnode: We } = j;
        {
          const Ht = Kd(j);
          if (Ht) {
            fe && (fe.el = We.el, O(j, fe, de)), Ht.asyncDep.then(() => {
              const En = () => {
                j.job.flags & 8 || (I && I.pendingBranch ? At(En, I) : se());
              };
              En.flags = 48, At(En, I);
            });
            return;
          }
        }
        let qe = fe, ot;
        go(j, !1), fe ? (fe.el = We.el, O(j, fe, de)) : fe = We, we && Ha(we), (ot = fe.props && fe.props.onVnodeBeforeUpdate) && hn(ot, je, fe, We), go(j, !0);
        const Re = _1(j), Nt = j.subTree;
        j.subTree = Re, g(
          Nt,
          Re,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            Nt.el || Fs(Nt)
          ),
          // anchor may have changed if it's in a fragment
          X(Nt),
          j,
          I,
          Q
        ), fe.el = Re.el, qe === null && d4(j, Re.el), ke && At(ke, I), (ot = fe.props && fe.props.onVnodeUpdated) && At(
          () => hn(ot, je, fe, We),
          I
        );
      } else {
        let fe;
        const { el: we, props: ke } = P, { bm: je, m: We, parent: qe, root: ot, type: Re } = j, Nt = Yo(P);
        go(j, !1), je && Ha(je), !Nt && (fe = ke && ke.onVnodeBeforeMount) && hn(fe, qe, P), go(j, !0);
        {
          ot.ce && ot.ce._hasShadowRoot() && ot.ce._injectChildStyle(
            Re,
            j.parent ? j.parent.type : void 0
          );
          const Ht = j.subTree = _1(j);
          g(
            null,
            Ht,
            W,
            q,
            j,
            I,
            Q
          ), P.el = Ht.el;
        }
        if (We && At(We, I), !Nt && (fe = ke && ke.onVnodeMounted)) {
          const Ht = P;
          At(
            () => hn(fe, qe, Ht),
            I
          );
        }
        (P.shapeFlag & 256 || qe && Yo(qe.vnode) && qe.vnode.shapeFlag & 256) && j.a && At(j.a, I), j.isMounted = !0, P = W = q = null;
      }
    };
    j.scope.on();
    const ne = j.effect = new td(pe);
    j.scope.off();
    const se = j.update = ne.run.bind(ne), ye = j.job = ne.runIfDirty.bind(ne);
    ye.i = j, ye.id = j.uid, ne.scheduler = () => Jl(ye), go(j, !0), se();
  }, O = (j, P, W) => {
    P.component = j;
    const q = j.vnode.props;
    j.vnode = P, j.next = null, h4(j, P.props, q, W), g4(j, P.children, W), kn(), wd(j), xn();
  }, R = (j, P, W, q, I, Q, de, pe, ne = !1) => {
    const se = j && j.children, ye = j ? j.shapeFlag : 0, fe = P.children, { patchFlag: we, shapeFlag: ke } = P;
    if (we > 0) {
      if (we & 128) {
        re(
          se,
          fe,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne
        );
        return;
      } else if (we & 256) {
        G(
          se,
          fe,
          W,
          q,
          I,
          Q,
          de,
          pe,
          ne
        );
        return;
      }
    }
    ke & 8 ? (ye & 16 && Y(se, I, Q), fe !== se && u(W, fe)) : ye & 16 ? ke & 16 ? re(
      se,
      fe,
      W,
      q,
      I,
      Q,
      de,
      pe,
      ne
    ) : Y(se, I, Q, !0) : (ye & 8 && u(W, ""), ke & 16 && B(
      fe,
      W,
      q,
      I,
      Q,
      de,
      pe,
      ne
    ));
  }, G = (j, P, W, q, I, Q, de, pe, ne) => {
    j = j || ko, P = P || ko;
    const se = j.length, ye = P.length, fe = Math.min(se, ye);
    let we;
    for (we = 0; we < fe; we++) {
      const ke = P[we] = ne ? Tn(P[we]) : mn(P[we]);
      g(
        j[we],
        ke,
        W,
        null,
        I,
        Q,
        de,
        pe,
        ne
      );
    }
    se > ye ? Y(
      j,
      I,
      Q,
      !0,
      !1,
      fe
    ) : B(
      P,
      W,
      q,
      I,
      Q,
      de,
      pe,
      ne,
      fe
    );
  }, re = (j, P, W, q, I, Q, de, pe, ne) => {
    let se = 0;
    const ye = P.length;
    let fe = j.length - 1, we = ye - 1;
    for (; se <= fe && se <= we; ) {
      const ke = j[se], je = P[se] = ne ? Tn(P[se]) : mn(P[se]);
      if (_s(ke, je))
        g(
          ke,
          je,
          W,
          null,
          I,
          Q,
          de,
          pe,
          ne
        );
      else
        break;
      se++;
    }
    for (; se <= fe && se <= we; ) {
      const ke = j[fe], je = P[we] = ne ? Tn(P[we]) : mn(P[we]);
      if (_s(ke, je))
        g(
          ke,
          je,
          W,
          null,
          I,
          Q,
          de,
          pe,
          ne
        );
      else
        break;
      fe--, we--;
    }
    if (se > fe) {
      if (se <= we) {
        const ke = we + 1, je = ke < ye ? P[ke].el : q;
        for (; se <= we; )
          g(
            null,
            P[se] = ne ? Tn(P[se]) : mn(P[se]),
            W,
            je,
            I,
            Q,
            de,
            pe,
            ne
          ), se++;
      }
    } else if (se > we)
      for (; se <= fe; )
        ue(j[se], I, Q, !0), se++;
    else {
      const ke = se, je = se, We = /* @__PURE__ */ new Map();
      for (se = je; se <= we; se++) {
        const Ut = P[se] = ne ? Tn(P[se]) : mn(P[se]);
        Ut.key != null && We.set(Ut.key, se);
      }
      let qe, ot = 0;
      const Re = we - je + 1;
      let Nt = !1, Ht = 0;
      const En = new Array(Re);
      for (se = 0; se < Re; se++) En[se] = 0;
      for (se = ke; se <= fe; se++) {
        const Ut = j[se];
        if (ot >= Re) {
          ue(Ut, I, Q, !0);
          continue;
        }
        let fn;
        if (Ut.key != null)
          fn = We.get(Ut.key);
        else
          for (qe = je; qe <= we; qe++)
            if (En[qe - je] === 0 && _s(Ut, P[qe])) {
              fn = qe;
              break;
            }
        fn === void 0 ? ue(Ut, I, Q, !0) : (En[fn - je] = se + 1, fn >= Ht ? Ht = fn : Nt = !0, g(
          Ut,
          P[fn],
          W,
          null,
          I,
          Q,
          de,
          pe,
          ne
        ), ot++);
      }
      const l1 = Nt ? k4(En) : ko;
      for (qe = l1.length - 1, se = Re - 1; se >= 0; se--) {
        const Ut = je + se, fn = P[Ut], c1 = P[Ut + 1], u1 = Ut + 1 < ye ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          c1.el || Fs(c1)
        ) : q;
        En[se] === 0 ? g(
          null,
          fn,
          W,
          u1,
          I,
          Q,
          de,
          pe,
          ne
        ) : Nt && (qe < 0 || se !== l1[qe] ? te(fn, W, u1, 2) : qe--);
      }
    }
  }, te = (j, P, W, q, I = null) => {
    const { el: Q, type: de, transition: pe, children: ne, shapeFlag: se } = j;
    if (se & 6) {
      te(j.component.subTree, P, W, q);
      return;
    }
    if (se & 128) {
      j.suspense.move(P, W, q);
      return;
    }
    if (se & 64) {
      de.move(j, P, W, ee);
      return;
    }
    if (de === J) {
      o(Q, P, W);
      for (let fe = 0; fe < ne.length; fe++)
        te(ne[fe], P, W, q);
      o(j.anchor, P, W);
      return;
    }
    if (de === Ua) {
      _(j, P, W);
      return;
    }
    if (q !== 2 && se & 1 && pe)
      if (q === 0)
        pe.persisted && !Q[$r] ? o(Q, P, W) : (pe.beforeEnter(Q), o(Q, P, W), At(() => pe.enter(Q), I));
      else {
        const { leave: fe, delayLeave: we, afterLeave: ke } = pe, je = () => {
          j.ctx.isUnmounted ? s(Q) : o(Q, P, W);
        }, We = () => {
          const qe = Q._isLeaving || !!Q[$r];
          Q._isLeaving && Q[$r](
            !0
            /* cancelled */
          ), pe.persisted && !qe ? je() : fe(Q, () => {
            je(), ke && ke();
          });
        };
        we ? we(Q, je, We) : We();
      }
    else
      o(Q, P, W);
  }, ue = (j, P, W, q = !1, I = !1) => {
    const {
      type: Q,
      props: de,
      ref: pe,
      children: ne,
      dynamicChildren: se,
      shapeFlag: ye,
      patchFlag: fe,
      dirs: we,
      cacheIndex: ke,
      memo: je
    } = j;
    if ((fe === -2 || se && se.hasOnce) && (I = !1), pe != null && (kn(), Bs(pe, null, W, j, !0), xn()), ke != null && (!j.ctx || j.ctx === P) && (P.renderCache[ke] = void 0), ye & 256 && P.ctx.deactivate(j))
      return;
    const We = ye & 1 && we, qe = !Yo(j);
    let ot;
    if (qe && (ot = de && de.onVnodeBeforeUnmount) && hn(ot, P, j), ye & 6)
      _e(j.component, W, q);
    else {
      if (ye & 128) {
        j.suspense.unmount(W, q);
        return;
      }
      We && mo(j, null, P, "beforeUnmount"), ye & 64 ? j.type.remove(
        j,
        P,
        W,
        ee,
        q
      ) : se && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !se.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (Q !== J || fe > 0 && fe & 64) ? Y(
        se,
        P,
        W,
        !1,
        !0
      ) : (Q === J && fe & 384 || !I && ye & 16) && Y(ne, P, W), q && he(j);
    }
    const Re = je != null && ke == null;
    (qe && (ot = de && de.onVnodeUnmounted) || We || Re) && At(() => {
      ot && hn(ot, P, j), We && mo(j, null, P, "unmounted"), Re && (j.el = null);
    }, W);
  }, he = (j) => {
    const { type: P, el: W, anchor: q, transition: I } = j, Q = P === J;
    if (Q && !I) {
      xe(W, q);
      return;
    }
    if (P === Ua) {
      z(j), I && !I.persisted && I.afterLeave && I.afterLeave();
      return;
    }
    const de = Q ? ol(j) : j, pe = () => {
      Q ? h(W) && xe(W, q) : s(W), I && !I.persisted && I.afterLeave && I.afterLeave();
    };
    if (de && de.shapeFlag & 1 && I && !I.persisted) {
      const { leave: ne, delayLeave: se } = I, ye = de.el, fe = () => ne(ye, pe);
      se ? se(ye, pe, fe) : fe();
    } else
      pe();
  }, xe = (j, P) => {
    let W;
    for (; j !== P; )
      W = p(j), s(j), j = W;
    s(P);
  }, _e = (j, P, W) => {
    const { bum: q, scope: I, job: Q, subTree: de, um: pe, m: ne, a: se } = j;
    S1(ne), S1(se), q && Ha(q), I.stop(), Q ? (Q.flags |= 8, ue(de, j, P, W)) : de && (de.transition = j.vnode.transition, ue(de, j, P, W)), pe && At(pe, P);
    const ye = () => {
      j.isUnmounted = !0;
    };
    ye.flags = 16, At(ye, P);
  }, Y = (j, P, W, q = !1, I = !1, Q = 0) => {
    for (let de = Q; de < j.length; de++)
      ue(j[de], P, W, q, I);
  }, X = (j) => {
    if (j.shapeFlag & 6)
      return X(j.component.subTree);
    if (j.shapeFlag & 128)
      return j.suspense.next();
    const P = p(j.anchor || j.el), W = P && P[Th];
    return W ? p(W) : P;
  }, A = (j, P, W) => {
    const q = j && P._vnode ? void 0 : j && j.component ? j.component.uid : S4();
    Sh(() => {
      j == null ? P._vnode && ue(P._vnode, null, null, !0) : g(
        P._vnode || null,
        j,
        P,
        null,
        null,
        null,
        W
      ), P._vnode = j;
    }, q);
  }, ee = {
    p: g,
    um: ue,
    m: te,
    r: he,
    mt: ie,
    mc: B,
    pc: R,
    pbc: V,
    n: X,
    o: e
  };
  return {
    render: A,
    hydrate: void 0,
    createApp: s4(A)
  };
}
function _r({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function go({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function w4(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Wd(e, t, n = !1) {
  const o = e.children, s = t.children;
  if ($e(o) && $e(s))
    for (let a = 0; a < o.length; a++) {
      const i = o[a];
      let r = s[a];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = s[a] = Tn(s[a]), r.el = i.el), !n && r.patchFlag !== -2 && Wd(i, r)), r.type === Ui && (r.patchFlag === -1 && (r = s[a] = Tn(r)), r.el = i.el), r.type === tn && !r.el && (r.el = i.el);
    }
}
function k4(e) {
  const t = e.slice(), n = [0];
  let o, s, a, i, r;
  const c = e.length;
  for (o = 0; o < c; o++) {
    const d = e[o];
    if (d !== 0) {
      if (s = n[n.length - 1], e[s] < d) {
        t[o] = s, n.push(o);
        continue;
      }
      for (a = 0, i = n.length - 1; a < i; )
        r = a + i >> 1, e[n[r]] < d ? a = r + 1 : i = r;
      d < e[n[a]] && (a > 0 && (t[o] = n[a - 1]), n[a] = o);
    }
  }
  for (a = n.length, i = n[a - 1]; a-- > 0; )
    n[a] = i, i = t[i];
  return n;
}
function Kd(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Kd(t);
}
function S1(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Fs(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Fs(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Fs(n.activeBranch) : null;
}
const Gd = (e) => e.__isSuspense, x4 = /* @__PURE__ */ Symbol("_deferredEnter");
function $4(e, t) {
  t && t.pendingBranch ? $e(e) ? t.effects.push(...e) : t.effects.push(e) : zh(e);
}
const J = /* @__PURE__ */ Symbol.for("v-fgt"), Ui = /* @__PURE__ */ Symbol.for("v-txt"), tn = /* @__PURE__ */ Symbol.for("v-cmt"), Ua = /* @__PURE__ */ Symbol.for("v-stc"), Vn = [];
let Wt = null;
function y(e = !1) {
  Vn.push(Wt = e ? null : []);
}
function oc() {
  Vn.pop(), Wt = Vn[Vn.length - 1] || null;
}
let Zs = 1;
function ti(e, t = !1) {
  Zs += e, e < 0 && Wt && t && (Wt.hasOnce = !0);
}
function Xd(e) {
  return e.dynamicChildren = Zs > 0 ? Wt || ko : null, oc(), Zs > 0 && Wt && Wt.push(e), e;
}
function $(e, t, n, o, s, a) {
  return Xd(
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
function ae(e, t, n, o, s) {
  return Xd(
    N(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function ss(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function _s(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Zd = ({ key: e }) => e ?? null, Wa = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? at(e) || /* @__PURE__ */ it(e) || Ee(e) ? { i: _t, r: e, k: t, f: !!n } : e : null);
function b(e, t = null, n = null, o = 0, s = null, a = e === J ? 0 : 1, i = !1, r = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Zd(t),
    ref: t && Wa(t),
    scopeId: $d,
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
    ctx: _t
  };
  return r ? (ni(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= at(n) ? 8 : 16), Zs > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Wt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || a & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Wt.push(c), c;
}
const N = M4;
function M4(e, t = null, n = null, o = 0, s = null, a = !1) {
  if ((!e || e === Sd) && (e = tn), ss(e)) {
    const r = as(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && ni(r, n), Zs > 0 && !a && Wt && (r.shapeFlag & 6 ? Wt[Wt.indexOf(e)] = r : Wt.push(r)), r.patchFlag = -2, r;
  }
  if (P4(e) && (e = e.__vccOpts), t) {
    t = _4(t);
    let { class: r, style: c } = t;
    r && !at(r) && (t.class = Ye(r)), Ue(c) && (/* @__PURE__ */ Vi(c) && !$e(c) && (c = mt({}, c)), t.style = Pe(c));
  }
  const i = at(e) ? 1 : Gd(e) ? 128 : qi(e) ? 64 : Ue(e) ? 4 : Ee(e) ? 2 : 0;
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
function _4(e) {
  return e ? /* @__PURE__ */ Vi(e) ? mt({}, e) : Bd(e) ? mt({}, e[e2] || e) : e : null;
}
function as(e, t, n = !1, o = !1) {
  const { props: s, ref: a, patchFlag: i, children: r, transition: c } = e, d = t ? zo(s || {}, t) : s, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && Zd(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && a ? $e(a) ? a.concat(Wa(t)) : [a, Wa(t)] : Wa(t)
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
    patchFlag: t && e.type !== J ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && as(e.ssContent),
    ssFallback: e.ssFallback && as(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && o && Ns(
    u,
    c.clone(u)
  ), u;
}
function ce(e = " ", t = 0) {
  return N(Ui, null, e, t);
}
function C4(e, t) {
  const n = N(Ua, null, e);
  return n.staticCount = t, n;
}
function T(e = "", t = !1) {
  return t ? (y(), ae(tn, null, e)) : N(tn, null, e);
}
function mn(e) {
  return e == null || typeof e == "boolean" ? N(tn) : $e(e) ? N(
    J,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : ss(e) ? Tn(e) : N(Ui, null, String(e));
}
function Tn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : as(e);
}
function ni(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if ($e(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), ni(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Bd(t) ? t._ctx = _t : s === 3 && _t && (_t.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Ee(t)) {
    if (o & 65) {
      ni(e, { default: t });
      return;
    }
    t = { default: t, _ctx: _t }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [ce(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function zo(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Ye([t.class, o.class]));
      else if (s === "style")
        t.style = Pe([t.style, o.style]);
      else if (Li(s)) {
        const a = t[s], i = o[s];
        i && a !== i && !($e(a) && a.includes(i)) ? t[s] = a ? [].concat(a, i) : i : i == null && a == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ti(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function hn(e, t, n, o = null) {
  cn(e, t, 7, [
    n,
    o
  ]);
}
const z4 = /* @__PURE__ */ Ld();
let Yd = 0;
function S4() {
  return Yd;
}
function E4(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || z4, a = {
    uid: Yd++,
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
    scope: new Qu(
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
    propsOptions: Fd(o, s),
    emitsOptions: Pd(o, s),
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
  return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = i4.bind(null, a), e.ce && e.ce(a), a;
}
let zt = null;
const sc = () => zt || _t;
let oi, Ys;
{
  const e = Ri(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (a) => {
      s.length > 1 ? s.forEach((i) => i(a)) : s[0](a);
    };
  };
  oi = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => zt = n
  ), Ys = t(
    "__VUE_SSR_SETTERS__",
    (n) => Js = n
  );
}
const pa = (e) => {
  const t = zt;
  return oi(e), e.scope.on(), () => {
    e.scope.off(), oi(t);
  };
}, E1 = () => {
  zt && zt.scope.off(), oi(null);
};
function Jd(e) {
  return e.vnode.shapeFlag & 4;
}
let Js = !1;
function O4(e, t = !1, n = !1) {
  t && Ys(t);
  const { props: o, children: s } = e.vnode, a = Jd(e);
  f4(e, o, a, t), m4(e, s, n || t);
  const i = a ? j4(e, t) : void 0;
  return t && Ys(!1), i;
}
function j4(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Zh);
  const { setup: o } = n;
  if (o) {
    kn();
    const s = e.setupContext = o.length > 1 ? L4(e) : null, a = pa(e), i = ha(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), r = Wu(i);
    if (xn(), a(), (r || e.sp) && !Yo(e) && Cd(e), r) {
      if (i.then(E1, E1), t)
        return i.then((c) => {
          Ys(!0);
          try {
            O1(e, c, t);
          } finally {
            Ys(!1);
          }
        }).catch((c) => {
          Fi(c, e, 0, void 0, !0), e.ssrRender = (d, u) => u("<!---->");
        });
      e.asyncDep = i;
    } else
      O1(e, i);
  } else
    Qd(e);
}
function O1(e, t, n) {
  Ee(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Ue(t) && (e.setupState = Yl(t)), Qd(e);
}
function Qd(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || yn);
  {
    const s = pa(e);
    kn();
    try {
      Jh(e);
    } finally {
      xn(), s();
    }
  }
}
const e2 = /* @__PURE__ */ Symbol(), A4 = {
  get(e, t) {
    return $t(e, "get", ""), t === e2 ? e : e[t];
  }
};
function L4(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, A4),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Wi(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Yl(fh(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Vs)
        return Vs[n](e);
    },
    has(t, n) {
      return n in t || n in Vs;
    }
  })) : e.proxy;
}
function T4(e, t = !0) {
  return Ee(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function P4(e) {
  return Ee(e) && "__vccOpts" in e;
}
const U = (e, t) => /* @__PURE__ */ xh(e, t, Js);
function Jt(e, t, n) {
  try {
    ti(-1);
    const o = arguments.length;
    return o === 2 ? Ue(t) && !$e(t) ? ss(t) ? N(e, null, [t]) : N(e, t) : N(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && ss(n) && (n = [n]), N(e, t, n));
  } finally {
    ti(1);
  }
}
const I4 = "3.5.47";
let ll;
const j1 = typeof window < "u" && window.trustedTypes;
if (j1)
  try {
    ll = /* @__PURE__ */ j1.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const t2 = ll ? (e) => ll.createHTML(e) : (e) => e, D4 = "http://www.w3.org/2000/svg", R4 = "http://www.w3.org/1998/Math/MathML", An = typeof document < "u" ? document : null, A1 = An && /* @__PURE__ */ An.createElement("template"), N4 = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? An.createElementNS(D4, e) : t === "mathml" ? An.createElementNS(R4, e) : n ? An.createElement(e, { is: n }) : An.createElement(e);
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
      A1.innerHTML = t2(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const r = A1.content;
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
}, B4 = /* @__PURE__ */ Symbol("_vtc");
function V4(e, t, n) {
  const o = e[B4];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const si = /* @__PURE__ */ Symbol("_vod"), n2 = /* @__PURE__ */ Symbol("_vsh"), ac = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[si] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : Cs(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), Cs(e, !0), o.enter(e)) : o.leave(e, () => {
      Cs(e, !1);
    }) : Cs(e, t));
  },
  beforeUnmount(e, { value: t }) {
    Cs(e, t);
  }
};
function Cs(e, t) {
  e.style.display = t ? e[si] : "none", e[n2] = !t;
}
const F4 = /* @__PURE__ */ Symbol(""), q4 = /(?:^|;)\s*display\s*:/;
function H4(e, t, n) {
  const o = e.style, s = at(n);
  let a = !1;
  if (n && !s) {
    if (t)
      if (at(t))
        for (const i of t.split(";")) {
          const r = i.slice(0, i.indexOf(":")).trim();
          n[r] == null && As(o, r, "");
        }
      else
        for (const i in t)
          n[i] == null && As(o, i, "");
    for (const i in n) {
      i === "display" && (a = !0);
      const r = n[i];
      r != null ? W4(
        e,
        i,
        !at(t) && t ? t[i] : void 0,
        r
      ) || As(o, i, r) : As(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[F4];
      i && (n += ";" + i), o.cssText = n, a = q4.test(n);
    }
  } else t && e.removeAttribute("style");
  si in e && ((!s || t !== n) && (e[si] = a ? o.display : ""), e[n2] && (o.display = "none"));
}
const La = /\s*!important$/;
function As(e, t, n) {
  if ($e(n))
    n.forEach((o) => As(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    La.test(n) ? e.setProperty(t, n.replace(La, ""), "important") : e.setProperty(t, n);
  else {
    const o = U4(e, t);
    La.test(n) ? e.setProperty(
      Kn(o),
      n.replace(La, ""),
      "important"
    ) : e[o] = n;
  }
}
const L1 = ["Webkit", "Moz", "ms"], Cr = {};
function U4(e, t) {
  const n = Cr[t];
  if (n)
    return n;
  let o = St(t);
  if (o !== "filter" && o in e)
    return Cr[t] = o;
  o = Di(o);
  for (let s = 0; s < L1.length; s++) {
    const a = L1[s] + o;
    if (a in e)
      return Cr[t] = a;
  }
  return t;
}
function W4(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && at(o) && n === o;
}
const T1 = "http://www.w3.org/1999/xlink";
function P1(e, t, n, o, s, a = q0(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(T1, t.slice(6, t.length)) : e.setAttributeNS(T1, t, n) : n == null || a && !Zu(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    a ? "" : Xt(n) ? String(n) : n
  );
}
function I1(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? t2(n) : n);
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
    r === "boolean" ? n = Zu(n) : n == null && r === "string" ? (n = "", i = !0) : r === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function bo(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function K4(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const D1 = /* @__PURE__ */ Symbol("_vei");
function G4(e, t, n, o, s = null) {
  const a = e[D1] || (e[D1] = {}), i = a[t];
  if (o && i)
    i.value = o;
  else {
    const [r, c] = Y4(t);
    if (o) {
      const d = a[t] = ep(
        o,
        s
      );
      bo(e, r, d, c);
    } else i && (K4(e, r, i, c), a[t] = void 0);
  }
}
const X4 = /(Once|Passive|Capture)$/, Z4 = /^on:?(?:Once|Passive|Capture)$/;
function Y4(e) {
  let t, n;
  for (; (n = e.match(X4)) && !Z4.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Kn(e.slice(2)), t];
}
let zr = 0;
const J4 = /* @__PURE__ */ Promise.resolve(), Q4 = () => zr || (J4.then(() => zr = 0), zr = Date.now());
function ep(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const s = n.value;
    if ($e(s)) {
      const a = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        a.call(o), o._stopped = !0;
      };
      const i = s.slice(), r = [o];
      for (let c = 0; c < i.length && !o._stopped; c++) {
        const d = i[c];
        d && cn(
          d,
          t,
          5,
          r
        );
      }
    } else
      cn(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = Q4(), n;
}
const R1 = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, tp = (e, t, n, o, s, a) => {
  const i = s === "svg";
  t === "class" ? V4(e, o, i) : t === "style" ? H4(e, n, o) : Li(t) ? Ti(t) || G4(e, t, n, o, a) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : np(e, t, o, i)) ? (I1(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && P1(e, t, o, i, a, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (op(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !at(o))) ? I1(e, St(t), o, a, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), P1(e, t, o, i));
};
function np(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && R1(t) && Ee(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return R1(t) && at(n) ? !1 : t in e;
}
function op(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = St(t);
  return Array.isArray(n) ? n.some((s) => St(s) === o) : Object.keys(n).some((s) => St(s) === o);
}
const ai = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return $e(t) ? (n) => Ha(t, n) : t;
};
function sp(e) {
  e.target.composing = !0;
}
function N1(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const xo = /* @__PURE__ */ Symbol("_assign"), Ta = /* @__PURE__ */ Symbol("_initialValue");
function Sr(e, t, n) {
  return t && (e = e.trim()), n && (e = fa(e)), e;
}
const $n = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Ta] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ta] = e.defaultValue.replace(/\r\n?/g, `
`))), e[xo] = ai(s);
    const a = o || s.props && s.props.type === "number";
    bo(e, t ? "change" : "input", (i) => {
      i.target.composing || e[xo](Sr(e.value, n, a));
    }), (n || a) && bo(e, "change", () => {
      e.value = Sr(e.value, n, a);
    }), t || (bo(e, "compositionstart", sp), bo(e, "compositionend", N1), bo(e, "change", N1));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", a = e[Ta];
    delete e[Ta], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[xo](Sr(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: a } }, i) {
    if (e[xo] = ai(i), e.composing) return;
    const r = (a || e.type === "number") && !/^0\d/.test(e.value) ? fa(e.value) : e.value, c = t ?? "";
    if (r === c)
      return;
    const d = e.getRootNode();
    (d instanceof Document || d instanceof ShadowRoot) && d.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, o2 = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, o) {
    e._modelValue = t, bo(e, "change", () => {
      const s = Array.prototype.filter.call(e.options, (c) => c.selected).map(
        (c) => n ? fa(ii(c)) : ii(c)
      ), a = e.multiple, i = a ? Oo(e._modelValue) ? new Set(s) : s : s[0], r = e._pendingValue = [
        a,
        a ? $e(i) ? s.slice() : s : i
      ];
      try {
        e[xo](i);
      } finally {
        pt(() => {
          e._pendingValue === r && (e._pendingValue = void 0);
        });
      }
    }), e[xo] = ai(o);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    B1(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[xo] = ai(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const o = e._pendingValue;
    e._pendingValue = void 0, (!o || o[0] !== e.multiple || !ap(t, o[1], o[0])) && B1(e, t, n);
  }
};
function ap(e, t, n) {
  if (!n || $e(e)) return io(e, t);
  if (Oo(e)) {
    if (e.size !== t.length) return !1;
    for (const o of t)
      if (!e.has(o)) return !1;
    return !0;
  }
  return !1;
}
function B1(e, t, n = !1) {
  const o = e.multiple, s = $e(t);
  if (!(o && !s && !Oo(t))) {
    for (let a = 0, i = e.options.length; a < i; a++) {
      const r = e.options[a], c = ii(r);
      if (o)
        if (s) {
          const d = typeof c;
          d === "string" || d === "number" ? r.selected = t.some((u) => String(u) === String(c)) : r.selected = W0(t, c) > -1;
        } else
          r.selected = t.has(c) || n && typeof c == "string" && t.has(fa(c));
      else if (io(ii(r), t)) {
        e.selectedIndex !== a && (e.selectedIndex = a);
        return;
      }
    }
    !o && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function ii(e) {
  return "_value" in e ? e._value : e.value;
}
const ip = ["ctrl", "shift", "alt", "meta"], rp = {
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
  exact: (e, t) => ip.some((n) => e[`${n}Key`] && !t.includes(n))
}, Ve = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), o = t.join(".");
  return n[o] || (n[o] = ((s, ...a) => {
    for (let i = 0; i < t.length; i++) {
      const r = rp[t[i]];
      if (r && r(s, t)) return;
    }
    return e(s, ...a);
  }));
}, lp = {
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
    const r = Kn(i.key);
    if (t.some(
      (c) => c === r || lp[c] === r
    ))
      return e(i);
  });
}, cp = /* @__PURE__ */ mt({ patchProp: tp }, N4);
let V1;
function s2() {
  return V1 || (V1 = y4(cp));
}
const ri = ((...e) => {
  s2().render(...e);
}), up = ((...e) => {
  const t = s2().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = fp(o);
    if (!s) return;
    const a = t._component;
    !Ee(a) && !a.render && !a.template && (a.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, dp(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function dp(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function fp(e) {
  return at(e) ? document.querySelector(e) : e;
}
function hp(e, t, n) {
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
const a2 = "onespace";
function ic(e, ...t) {
  return hp(a2, e, ...t);
}
const pp = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
function F1(e, t) {
  return t ? e.replace(pp, (n, o) => Object.hasOwn(t, o) ? String(t[o] ?? "") : n) : e;
}
function q1(e, t) {
  if (!e || typeof e != "string") return t;
  try {
    return Intl.getCanonicalLocales(e.replaceAll("_", "-"))[0] || t;
  } catch {
    return t;
  }
}
function vp(e = {}, t) {
  const n = q1(e?.language, "nl"), o = q1(t, n === "nl" ? "nl-NL" : n), s = e?.messages || {}, a = (u) => Object.hasOwn(s, u) ? s[u] : void 0, i = new Intl.PluralRules(n), r = new Intl.NumberFormat(o);
  return { language: n, locale: o, t: (u, h) => {
    const p = a(u);
    return F1(typeof p == "string" && p ? p : u, h);
  }, n: (u, h, p, m) => {
    const v = i.select(p), g = a(u), w = a(h), x = w && typeof w == "object" ? w : {}, k = x[v] || (v === "one" ? g : x.other || w), _ = Number(p) === 1 ? u : h;
    return F1(typeof k == "string" && k ? k : _, { ...m, count: r.format(p) });
  } };
}
const mp = typeof document > "u" ? {} : ic("i18n", {}), gp = typeof document > "u" ? void 0 : document.documentElement.dataset.locale, { t: f, n: i2, locale: is } = vp(mp, gp), r2 = [
  { type: "process", name: f("Proces"), style: "rounded=1;arcSize=20;osType=process" },
  { type: "terminator", name: f("Start / einde"), style: "rounded=1;arcSize=100" },
  { type: "decision", name: f("Beslissing"), style: "rhombus", w: 160, h: 110 },
  { type: "data", name: f("Invoer / uitvoer"), style: "shape=parallelogram", w: 180 },
  { type: "database", name: f("Database"), style: "shape=cylinder3", w: 120, h: 100 },
  { type: "document", name: f("Document"), style: "shape=document" },
  { type: "subprocess", name: f("Subproces"), style: "shape=process" },
  { type: "preparation", name: f("Voorbereiding"), style: "shape=hexagon" },
  { type: "delay", name: f("Vertraging"), style: "shape=mxgraph.flowchart.delay" },
  { type: "ellipse", name: f("Ellips"), style: "ellipse" },
  { type: "cloud", name: f("Cloud"), style: "ellipse;shape=cloud", w: 170, h: 100 },
  { type: "server", name: f("Server"), style: "shape=mxgraph.networks.server", w: 120, h: 100 },
  { type: "screen", name: f("Werkstation"), style: "shape=mxgraph.networks.pc", w: 130, h: 100 },
  { type: "actor", name: f("Actor"), style: "shape=umlActor;verticalLabelPosition=bottom", w: 100, h: 120 },
  { type: "note", name: f("Notitie"), style: "shape=note", w: 160, h: 120 },
  { type: "text", name: f("Tekst"), style: "text" },
  {
    type: "system",
    name: f("Systeem"),
    style: "shape=label;rounded=1;arcSize=28;osType=system;align=left",
    w: 220,
    h: 90
  },
  {
    type: "symbol",
    name: f("Los icoon"),
    style: "shape=image;osType=symbol;verticalLabelPosition=bottom;align=center",
    w: 120,
    h: 112
  },
  { type: "heading", name: f("Titel"), style: "text;osType=heading;align=left", w: 420, h: 70 },
  {
    type: "zone",
    name: f("Systeemgroep"),
    style: "rounded=1;arcSize=8;osType=zone;align=left;verticalAlign=top;spacing=16",
    w: 460,
    h: 320
  },
  { type: "lane", name: f("Zwembaan"), style: "swimlane;startSize=32", w: 600, h: 220 }
], co = (e) => ["system", "symbol", "zone"].includes(e), ps = (e) => ["system", "heading"].includes(e), Dt = new Map(r2.map((e) => [e.type, e])), l2 = [
  ["#eef5ff", "#7aa8e8", "#173b6d"],
  ["#e2f8f2", "#51b39e", "#104d45"],
  ["#fff4d8", "#dfaa45", "#754110"],
  ["#ffedf1", "#da8196", "#8c3049"],
  ["#f3efff", "#a48ae0", "#4d307c"],
  ["#eff3f7", "#657789", "#2a394a"],
  ["#1c3859", "#1c3859", "#ffffff"],
  ["#ffffff", "#647182", "#1f2c42"]
];
function Ko(e) {
  const [t, n, o] = l2[e];
  return { fill: t, stroke: n, color: o };
}
const c2 = [
  { name: f("Cloudarchitectuur"), id: "architecture" },
  { name: f("Stroomschema"), id: "flowchart" },
  { name: f("Netwerk"), id: "network" },
  { name: f("Softwarelevering"), id: "delivery" },
  { name: f("Zwembanen"), id: "swimlane" },
  { name: f("Organigram"), id: "organization" }
], li = { bendX: null, bendY: null };
function rc(e, t, n) {
  return {
    bendX: Math.max(0, Math.min(e.width, Math.round(t))),
    bendY: Math.max(0, Math.min(e.height, Math.round(n)))
  };
}
function va(e, t, n, o) {
  return e.bendX == null ? e : { ...e, ...rc(t, e.bendX + n, e.bendY + o) };
}
function lc(e, t) {
  if (e == null || e === "" || t == null || t === "") return li;
  const n = Math.round(Number(e)), o = Math.round(Number(t));
  return !Number.isSafeInteger(n) || !Number.isSafeInteger(o) ? li : { bendX: n, bendY: o };
}
const qt = (e) => e.type === "zone" || e.type === "lane", ci = (e) => e.w * e.h, ma = (e, t) => e.id !== t.id && t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h && (!qt(t) || ci(e) > ci(t));
function H1(e, t) {
  return e.shapes.filter((n) => ma(t, n)).map((n) => n.id);
}
function cc(e, t) {
  const n = new Set(t), o = e.shapes.filter((s) => n.has(s.id) && qt(s));
  if (o.length)
    for (const s of e.shapes)
      o.some((a) => ma(a, s)) && n.add(s.id);
  return n;
}
function uc(e) {
  const t = e.filter(qt).sort((s, a) => ci(s) - ci(a)), n = new Map(t.map((s) => [s.id, []])), o = [];
  for (const s of e) {
    const a = t.find((i) => ma(i, s));
    a ? n.get(a.id).push(s) : o.push(s);
  }
  return { children: n, roots: o };
}
var yp = {
  icon: [512, 512, [], "f3aa", "M339 314.9L175.4 32 336.6 32 500.2 314.9 339 314.9zM201.5 338.5l-80.6 141.5 310.5 0 80.6-141.5-310.5 0zM154.1 67.4L0 338.5 80.6 480 237 208.8 154.1 67.4z"]
}, bp = {
  icon: [640, 512, [], "e07d", "M407.9 319.9L177.1 317c-.7 0-1.4-.2-2-.5s-1.2-.8-1.6-1.4c-.4-.6-.7-1.3-.7-2s0-1.4 .2-2.1c.4-1.1 1.1-2.1 2.1-2.8s2.1-1.2 3.3-1.2l232.9-2.9c27.6-1.3 57.5-23.6 68-50.8l13.3-34.5c.4-.9 .5-1.9 .5-2.9 0-.5-.1-1.1-.2-1.6-7.4-32.2-25-61.1-50.3-82.3s-56.7-33.7-89.7-35.5-65.6 7.3-93 25.7-48 45.3-58.8 76.5c-11.3-8.5-24.9-13.3-39-13.7s-28 3.5-39.8 11.4-20.8 19.1-25.9 32.3-5.9 27.6-2.4 41.3c-52.3 1.5-94.2 44.1-94.2 96.5 0 4.7 .3 9.3 1 14 .2 1.1 .7 2.1 1.5 2.8s1.9 1.1 2.9 1.1l426.1 .1c0 0 .1 0 .1 0 1.2 0 2.3-.4 3.3-1.1s1.6-1.7 2-2.9l3.3-11.3c3.9-13.4 2.4-25.8-4.1-34.9-6-8.4-16.1-13.3-28.2-13.9zm105.9-98.8c-2.1 0-4.3 .1-6.4 .2-.8 .1-1.5 .3-2.1 .8s-1 1.1-1.3 1.8l-9.1 31.2c-3.9 13.4-2.4 25.8 4.1 34.9 6 8.4 16.1 13.3 28.2 13.9l49.2 2.9c.7 0 1.4 .2 2 .5s1.1 .8 1.5 1.4c.4 .6 .7 1.3 .8 2s0 1.5-.2 2.1c-.4 1.1-1.1 2.1-2.1 2.8s-2.1 1.2-3.3 1.2l-51.1 2.9c-27.8 1.3-57.7 23.6-68.1 50.8l-3.7 9.6c-.2 .4-.2 .8-.2 1.3s.2 .8 .4 1.2 .6 .7 .9 .9 .8 .3 1.2 .3c0 0 .1 0 .1 0l175.9 0c1 0 2-.3 2.8-.9s1.4-1.5 1.7-2.4c3.1-11.1 4.7-22.5 4.7-34 0-69.3-56.5-125.5-126.1-125.5z"]
}, wp = {
  icon: [576, 512, [], "f7df", "M469.2 75c0-20.1-8-39.3-22.2-53.5s-33.4-22.2-53.5-22.2-39.3 8-53.5 22.2-22.2 33.4-22.2 53.5c0 20.1 8 39.3 22.1 53.5s33.4 22.1 53.5 22.1 39.3-8 53.5-22.1 22.1-33.4 22.1-53.5l.1 0zm-315 165.7a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM57 346c18.6 46.9 51 87 93 115.1s91.5 42.6 142 41.7c-14.7-18.6-22.9-41.5-23.2-65.2-6.8-.9-13.3-2.1-19.5-3.4-26.8-5.7-51.9-17.3-73.6-34s-39.3-38.1-51.7-62.5c-20.9 9.9-44.5 12.8-67.1 8.2l.1 .1zm395.1 89.8a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM444 351.6c18.5 14.8 31.6 35.2 37.2 58.2 33.3-41.3 52.6-92.2 54.8-145.2s-12.5-105.4-42.2-149.4c-8.6 21.5-24 39.6-43.8 51.6 15.4 28.6 22.9 60.8 21.9 93.2s-10.7 64-28 91.6l.1 0zM101.1 135.4c12.4 2.7 24.3 7.5 35.1 14.3 16.6-24.2 38.9-44.1 64.8-58S255.8 70.4 285.2 70c.2-5.9 .9-11.9 2-17.7 3.6-16.7 11.1-32.3 21.8-45.5-47.7-3.8-95.4 6-137.6 28.5S94.3 91.7 70.8 133.4c2.7-.2 5.3-.3 8-.3 7.5 0 15 .8 22.4 2.3l-.1 0z"]
}, kp = {
  icon: [512, 512, [], "e7cf", "M196.4 185.8l0-48.6c0-4.1 1.5-7.2 5.1-9.2l97.8-56.3c13.3-7.7 29.2-11.3 45.6-11.3 61.4 0 100.4 47.6 100.4 98.3 0 3.6 0 7.7-.5 11.8L343.3 111.1c-6.1-3.6-12.3-3.6-18.4 0L196.4 185.8zM424.7 375.2l0-116.2c0-7.2-3.1-12.3-9.2-15.9L287 168.4 329 144.3c3.6-2 6.7-2 10.2 0L437 200.7c28.2 16.4 47.1 51.2 47.1 85 0 38.9-23 74.8-59.4 89.6l0 0zM166.2 272.8l-42-24.6c-3.6-2-5.1-5.1-5.1-9.2l0-112.6c0-54.8 42-96.3 98.8-96.3 21.5 0 41.5 7.2 58.4 20L175.4 108.5c-6.1 3.6-9.2 8.7-9.2 15.9l0 148.5 0 0zm90.4 52.2l-60.2-33.8 0-71.7 60.2-33.8 60.2 33.8 0 71.7-60.2 33.8zm38.7 155.7c-21.5 0-41.5-7.2-58.4-20l100.9-58.4c6.1-3.6 9.2-8.7 9.2-15.9l0-148.5 42.5 24.6c3.6 2 5.1 5.1 5.1 9.2l0 112.6c0 54.8-42.5 96.3-99.3 96.3l0 0zM173.8 366.5L76.1 310.2c-28.2-16.4-47.1-51.2-47.1-85 0-39.4 23.6-74.8 59.9-89.6l0 116.7c0 7.2 3.1 12.3 9.2 15.9l128 74.2-42 24.1c-3.6 2-6.7 2-10.2 0zm-5.6 84c-57.9 0-100.4-43.5-100.4-97.3 0-4.1 .5-8.2 1-12.3l100.9 58.4c6.1 3.6 12.3 3.6 18.4 0l128.5-74.2 0 48.6c0 4.1-1.5 7.2-5.1 9.2l-97.8 56.3c-13.3 7.7-29.2 11.3-45.6 11.3l0 0zm127 60.9c62 0 113.7-44 125.4-102.4 57.3-14.9 94.2-68.6 94.2-123.4 0-35.8-15.4-70.7-43-95.7 2.6-10.8 4.1-21.5 4.1-32.3 0-73.2-59.4-128-128-128-13.8 0-27.1 2-40.4 6.7-23-22.5-54.8-36.9-89.6-36.9-62 0-113.7 44-125.4 102.4-57.3 14.8-94.2 68.6-94.2 123.4 0 35.8 15.4 70.7 43 95.7-2.6 10.8-4.1 21.5-4.1 32.3 0 73.2 59.4 128 128 128 13.8 0 27.1-2 40.4-6.7 23 22.5 54.8 36.9 89.6 36.9z"]
}, xp = {
  icon: [448, 512, [], "f17a", "M0 93.7l183.6-25.3 0 177.4-183.6 0 0-152.1zM0 418.3l183.6 25.3 0-175.2-183.6 0 0 149.9zm203.8 28l244.2 33.7 0-211.6-244.2 0 0 177.9zm0-380.6l0 180.1 244.2 0 0-213.8-244.2 33.7z"]
}, $p = {
  icon: [512, 512, [], "f1a0", "M500 261.8C500 403.3 403.1 504 260 504 122.8 504 12 393.2 12 256S122.8 8 260 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9c-88.3-85.2-252.5-21.2-252.5 118.2 0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9l-140.8 0 0-85.3 236.1 0c2.3 12.7 3.9 24.9 3.9 41.4z"]
}, Mp = {
  icon: [512, 512, [], "f78d", "M2.8 412.2c-4.5 7.6-2.1 17.5 5.5 22.2l105.9 65.2c7.7 4.7 17.7 2.4 22.4-5.3 0-.1 .1-.2 .1-.2 67.1-112.2 80.5-95.9 280.9-.7 8.1 3.9 17.8 .4 21.7-7.7 .1-.1 .1-.3 .2-.4l50.4-114.1c3.6-8.1-.1-17.6-8.1-21.3-22.2-10.4-66.2-31.2-105.9-50.3-247.9-120.6-330.8 45.7-373.1 112.6zM510.2 100.1c4.5-7.6 2.1-17.5-5.5-22.2L398.9 12.8c-7.5-5-17.6-3.1-22.6 4.4-.2 .3-.4 .6-.6 1-67.3 112.6-81.1 95.6-280.6 .9-8.1-3.9-17.8-.4-21.7 7.7-.1 .1-.1 .3-.2 .4L22.7 141.3c-3.6 8.1 .1 17.6 8.1 21.3 22.2 10.4 66.3 31.2 106 50.4 248 120 330.8-45.4 373.4-112.9z"]
}, _p = {
  icon: [512, 512, [], "e857", "M256 316.1c3.5-.1 7.2 2 8.9 5.1L293 371.7c-3.6 1.2-7.3 2.3-11.2 3.1-21.4 4.9-42.7 3.4-62-3.2l27.9-50.4c1.7-3.1 4.9-5 8.2-5.1zm50.5-23.4l57.2 9.7c-8.4 23.5-24.4 43.9-45.8 57.5l-22.2-53.6c-2-4.7 .1-10.4 4.8-12.6 1.9-.9 4.1-1.3 6-.9zm-89.1 7.7c.5 2.1 .3 4.2-.5 6l-21.8 53.3c-20.5-13.2-36.9-32.9-45.7-57.1l56.7-9.6c5.1-.9 10.1 2.4 11.3 7.5zm58.8-41l-3.9 17.1-15.8 7.6-15.9-7.7-4-17.1 11-13.7 17.7 0 11 13.7zm-73.7-16.7c3.9 3.4 4.4 9.5 1.2 13.6-1.3 1.7-3.1 2.8-5 3.3l-55.3 16.2c-2.8-25.7 3.3-50.7 16.1-71.6l43.1 38.6zm150.7-38.5c6.4 10.4 11.2 22 14.1 34.6 2.9 12.4 3.6 24.8 2.4 36.8l-55.6-16c-5-1.4-8.1-6.7-6.9-11.7 .5-2.1 1.6-3.8 3.1-5.1l42.9-38.5zm-113.8 4.4c-.2 5.2-4.7 9.4-9.9 9.4-2.1 0-4.1-.7-5.7-1.8l-47.3-33.4c14.5-14.3 33.1-24.8 54.5-29.7 3.9-.9 7.8-1.6 11.7-2l-3.3 57.6zm30.8-57.6c25 3.1 48.1 14.4 65.8 31.7l-47.1 33.2c-4.2 3-10 2.3-13.3-1.8-1.3-1.7-2-3.6-2.1-5.6l-3.3-57.5zM254.5-1.3c5.9-.3 11.7 .9 17 3.4L455 89.7c4.7 2.3 8.9 5.6 12.2 9.7s5.6 8.8 6.8 13.9l45.3 196.9c1.2 5.1 1.2 10.4 0 15.5s-3.5 9.9-6.8 13.9L385.6 497.6c-3.3 4.1-7.5 7.4-12.2 9.6s-10 3.4-15.2 3.4l-203.6 0c-5.3 0-10.5-1.2-15.2-3.4s-8.9-5.5-12.2-9.6L.2 339.7c-.7-.9-1.4-1.8-2-2.8-2.6-3.9-4.3-8.3-5.1-12.9s-.7-9.3 .3-13.8L38.7 113.4c1.2-5.1 3.5-9.9 6.8-13.9s7.5-7.4 12.2-9.7L241.1 2.1c4.2-2 8.8-3.2 13.4-3.4zm1.8 67c-6.1 0-11 5.5-11 12.2 0 .1 0 .2 0 .3 0 .9-.1 2 0 2.8 .1 3.9 1 6.9 1.5 10.4 .9 7.7 1.7 14 1.2 19.9-.5 2.2-2.1 4.3-3.6 5.7l-.2 4.6c-6.6 .5-13.2 1.6-19.8 3.1-28.5 6.5-53.1 21.1-71.8 41-1.2-.8-3.3-2.3-4-2.8-2 .3-4 .9-6.5-.6-4.9-3.3-9.4-7.9-14.8-13.4-2.5-2.6-4.3-5.1-7.2-7.7-.7-.6-1.7-1.4-2.4-2-2.3-1.8-5-2.8-7.7-2.9-3.4-.1-6.6 1.2-8.8 3.9-3.8 4.7-2.5 12 2.7 16.2 .1 0 .1 .1 .2 .1 .7 .6 1.6 1.3 2.3 1.8 3.1 2.3 6 3.5 9.1 5.3 6.6 4.1 12 7.4 16.3 11.5 1.7 1.8 2 4.9 2.2 6.3l3.5 3.2c-18.8 28.4-27.6 63.4-22.4 99.1l-4.6 1.3c-1.2 1.6-2.9 4-4.7 4.7-5.6 1.8-12 2.4-19.7 3.3-3.6 .3-6.7 .1-10.5 .8-.8 .2-2 .4-2.9 .7l-.1 0-.2 .1c-6.5 1.6-10.7 7.5-9.3 13.4 1.3 5.9 7.7 9.4 14.2 8l.2 0c.1 0 .1-.1 .2-.1 .9-.2 2.1-.4 2.8-.6 3.8-1 6.5-2.5 9.8-3.8 7.3-2.6 13.3-4.8 19.2-5.6 2.4-.2 5 1.5 6.3 2.2l4.8-.8c11 34.1 34.1 61.7 63.3 79.1l-2 4.8c.7 1.9 1.5 4.4 1 6.2-2.1 5.5-5.8 11.4-9.9 17.9-2 3-4.1 5.3-5.9 8.8-.4 .8-1 2.1-1.4 3-2.8 6-.8 13 4.7 15.6 5.5 2.6 12.2-.1 15.2-6.2l0 0c.4-.9 1-2 1.4-2.8 1.6-3.6 2.1-6.6 3.2-10.1 2.9-7.3 4.5-14.9 8.5-19.7 1.1-1.3 2.9-1.8 4.8-2.3l2.5-4.5c25.5 9.8 54 12.4 82.5 5.9 6.5-1.5 12.8-3.4 18.8-5.7 .7 1.2 2 3.6 2.3 4.2 1.9 .6 3.9 .9 5.6 3.4 3 5.1 5 11.2 7.5 18.5 1.1 3.4 1.6 6.5 3.2 10.1 .4 .8 1 2 1.4 2.8 2.9 6.1 9.7 8.8 15.2 6.2 5.4-2.6 7.5-9.6 4.7-15.6-.4-.9-1-2.1-1.4-3-1.8-3.4-3.9-5.7-5.9-8.7-4.2-6.5-7.6-11.9-9.8-17.4-.9-2.8 .2-4.6 .8-6.5-.4-.5-1.3-3.2-1.8-4.4 30.4-17.9 52.8-46.6 63.3-79.6 1.4 .2 3.9 .7 4.7 .8 1.7-1.1 3.2-2.5 6.2-2.3 5.9 .8 11.9 3 19.2 5.6 3.4 1.3 6.1 2.8 9.8 3.8 .8 .2 1.9 .4 2.8 .6 .1 0 .1 0 .2 .1l.2 0c6.5 1.4 12.8-2.2 14.2-8s-2.8-11.8-9.3-13.4c-.9-.2-2.3-.6-3.2-.7-3.8-.7-6.9-.5-10.5-.8-7.7-.8-14-1.4-19.7-3.2-2.3-.9-4-3.7-4.8-4.8l-4.4-1.3c2.3-16.6 1.7-33.9-2.3-51.3-4-17.5-11.1-33.5-20.6-47.6 1.1-1 3.3-2.9 3.9-3.5 .2-2 0-4 2.1-6.2 4.3-4.1 9.8-7.4 16.3-11.5 3.1-1.8 6-3 9.1-5.3 .7-.5 1.7-1.3 2.4-1.9 5.3-4.2 6.5-11.4 2.7-16.2s-11.1-5.2-16.4-1c-.7 .6-1.8 1.4-2.4 2-2.9 2.5-4.8 5-7.2 7.7-5.4 5.5-9.9 10.1-14.8 13.4-2.1 1.2-5.3 .8-6.7 .7l-4.2 3c-23.8-25-56.2-41-91.2-44.1-.1-1.5-.2-4.1-.2-4.9-1.4-1.4-3.2-2.5-3.6-5.5-.5-5.9 .3-12.3 1.3-19.9 .5-3.6 1.4-6.6 1.5-10.4 0-.9 0-2.2 0-3.1 0-6.7-4.9-12.2-11-12.2z"]
}, Cp = {
  icon: [640, 512, [], "e8b5", "M327.8 404.7c10 0 16.4 4.2 19.3 6.6 1.3 1.1 1.6 2.4 .2 4l-.8 1.3c-1.1 1.6-2.4 1.6-4 .5-2.6-1.9-7.7-5.3-14.5-5.3-12.7 0-22.7 9.5-22.7 23.5 0 13.7 10 23.2 22.7 23.3 8.2 0 13.7-3.7 16.4-6.1 1.6-1.1 2.7-.8 3.7 .8l.8 1.1c.8 1.6 .5 2.6-.8 4-2.9 2.4-10.1 7.4-20.6 7.4-17.2 0-30.4-12.4-30.4-30.4 .3-18 13.5-30.7 30.7-30.7zm-164.2 0c15.6 0 24.3 11.1 24.3 27.8 0 1.6-1.3 2.9-2.9 2.9l-42 0c.3 14.8 10.6 23.2 22.5 23.3 7.4 0 12.7-3.2 15.3-5.3 1.6-1.1 2.9-.8 3.7 .8l.8 1.3c.8 1.3 .5 2.6-.8 3.7-3.2 2.4-10 6.3-19.3 6.3-17.2 0-30.4-12.4-30.4-30.4 .3-19 13-30.4 28.8-30.4zm253.6 0c16.9 0 30.7 13 30.7 30.1 0 17.4-13.7 30.6-30.7 30.7s-30.7-13.2-30.7-30.7c0-17.2 13.8-30.1 30.7-30.1zm48.3 1.3c1.8 0 2.9 1.1 2.9 2.9l0 32c0 9 6.1 17.2 17.2 17.2 11.4 0 17.2-8.2 17.2-17.2l0-32c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.9 1.1 2.6 2.9l0 34.1c0 15.1-11.1 22.5-24.8 22.5s-24.8-7.4-24.8-22.5l0-34.1c0-1.9 .8-2.9 2.7-2.9l2.1 0zm105.8-23.2c1.8 0 4.7 1.1 4.7 2.9l0 75.3c0 1.8-.8 2.9-2.6 2.9l-1.9 0c-1.8 0-2.9-.8-2.9-2.6l0-4.5c0-2.1 .5-3.7 .5-3.7l-.3 0s-5 12.2-20.1 12.2c-15.6 0-25.4-12.4-25.4-30.4-.5-18 10.3-30.1 25.6-30.1 14 0 19 11.6 19 11.6l.3 0s-.3-1.9-.3-4.5l0-26.2c0-1.8-.8-2.9 1.1-2.9l2.1 0zM365.9 383c1.8 0 4.7 1.1 4.7 2.9l0 63.2c0 7.4 3.4 8.2 6.1 8.4 1.3 0 2.4 .8 2.4 2.7l0 1.8c0 1.8-.8 2.9-2.9 2.9-4.8 0-13.2-1.6-13.2-14.3l0-64.7c0-1.4-.6-2.3-.1-2.7l.9-.2 2.1 0zM246.2 405.6c.6-.1 1.3 .1 2 .7l1.6 1.3c1.4 1.2 1.5 2.7 .3 4.1l-6.6 7.8 0 0-13 15.5c5.6 6.7 12.1 14.5 19.6 23.3 1.2 1.4 1.3 2.7-.2 3.9l-1.6 1.3c-1.4 1.2-2.9 1.1-4.1-.3l-6.6-7.8 0 0-12.1-14.5c-4.9 5.8-11.1 13.3-18.7 22.3-1.2 1.4-2.5 1.7-3.9 .5l-1.6-1.3c-1.4-1.2-1.5-2.7-.3-4.1l6.6-7.8 0 0 13-15.5-8.8-10.6-10.7-12.7c-1.2-1.4-1.3-2.7 .2-3.9l1.6-1.4c.7-.6 1.4-.8 2.1-.8 .7 .1 1.4 .4 2 1.2 3.5 4.1 9.7 11.6 18.7 22.3 4.9-5.8 11.1-13.2 18.7-22.3 .6-.7 1.2-1.1 1.9-1.2zM271 389.9c1.9 0 2.7 1.1 2.7 2.9l0 13.8 11.9 0c1.8 0 2.9 1.1 2.9 2.9l0 .8c0 1.8-1.1 2.7-2.9 2.7l-11.9 0 0 29.1c0 13.5 8.2 15.1 12.7 15.3 2.4 .3 3.2 .8 3.2 2.9l0 1.6c0 1.8-.8 2.6-3.2 2.6-12.7 0-20.3-7.7-20.3-21.4l0-50.2c0-1.8 1.1-2.9 2.9-2.9l2.1 0zM68.8 381.7c1.1 0 1.9 .4 2.3 1.1 .2 .2 .3 .3 .5 .5l41.8 64.9 0-63.7c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.6 1.1 2.6 2.9l0 76.7c0 1.8-.8 2.9-2.6 2.9l-2.1 0c-.4 0-.6-.1-.9-.2-.1 0-.2 0-.3 0-.1 0-.2-.1-.3-.2-.2-.1-.4-.2-.6-.3-.1-.1-.1-.1-.2-.2-.2-.2-.4-.4-.6-.7l-41.8-64.9 0 63.7c0 1.8-1 2.9-2.9 2.9l-2.1 0c-1.8 0-2.7-1-2.7-2.9l0-76.7c0-1.8 .8-2.9 2.7-2.9l2.1 0zm348.4 30.1c-12.4 0-22.7 10-22.7 23 .3 13.5 10.3 23.8 22.7 23.8s22.5-10 22.5-23.8c0-13.2-10.1-23-22.5-23zm132.4 0c-10.3 0-18.7 8.5-18.7 23.2 .3 14.3 7.7 23.5 18.5 23.5 9.8 0 18.8-6.9 18.8-23.5 0-11.9-6.1-23.2-18.5-23.2zm-386.2-.5c-9.8 0-18.2 6.4-20.1 18.2l36.5 0c-.5-12.2-7.9-18.2-16.4-18.2zM320.5 46.4c65.8 0 121.8 44.3 139.7 104.5 15.4-31.6 47.8-53.6 85.1-53.6 52 0 94.7 42.7 94.7 94.7s-42.8 94.7-94.7 94.7c-37.3 0-69.7-22-85.1-53.6-17.9 60.2-73.8 104.6-139.7 104.6-66.3 0-122.6-45-140-105.9-15.1 32.3-48 55-85.8 55-52 0-94.7-42.8-94.7-94.7S42.7 97.3 94.7 97.3c37.8 0 70.6 22.6 85.8 55 17.4-60.9 73.7-105.9 140-105.9zm0 55.6a90.1 90.1 0 1 0 0 180.2 90.1 90.1 0 1 0 0-180.2zM94.7 153a39.1 39.1 0 1 0 .1 78.3 39.1 39.1 0 1 0 -.1-78.3zm450.5 0a39.1 39.1 0 1 0 0 78.3 39.1 39.1 0 1 0 0-78.3z"]
}, zp = {
  icon: [448, 512, [], "f3ca", "M0 32l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6zM0 265.4l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6z"]
}, Sp = {
  icon: [448, 512, [], "f41f", "M356.9 64.3l-76.9 0-56 88.6-48-88.6-176 0 224 383.7 224-383.7-91.1 0zM55.7 96.3l53.8 0 114.5 198.2 114.4-198.2 53.8 0-168.2 288.2-168.3-288.2z"]
}, Ep = {
  icon: [512, 512, [61810], "f171", "M22.2 32c-2.1 0-4.2 .4-6.1 1.1s-3.7 1.9-5.2 3.4-2.7 3.2-3.5 5.1-1.3 4-1.3 6.1c0 .9 .1 1.9 .2 2.8L74.1 462.7c.8 5.1 3.4 9.7 7.3 13s8.8 5.2 14 5.2l325.7 0c3.8 .1 7.5-1.3 10.5-3.7s4.9-5.9 5.5-9.7L505 50.7c.7-4.2-.3-8.4-2.8-11.9s-6.2-5.7-10.4-6.4c-.9-.1-1.9-.2-2.8-.2L22.2 32zM308.1 329.8l-104 0-28.1-147 157.3 0-25.2 147z"]
}, Op = {
  icon: [512, 512, [], "f09b", "M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"]
}, jp = {
  icon: [448, 512, [], "f7bb", "M392.5 232.5l-3.7-6.5c.1-46.4-21.4-65.3-46.5-79.7 7.6-2 15.4-3.6 17.6-13.2 13.1-3.3 15.8-9.4 17.1-15.8 3.4-2.3 14.8-8.7 13.6-19.7 6.4-4.4 10-10.1 8.1-18.1 6.9-7.5 8.7-13.7 5.8-19.4 8.3-10.3 4.6-15.6 1.1-20.9 6.2-11.2 .7-23.2-16.6-21.2-6.9-10.1-21.9-7.8-24.2-7.8-2.6-3.2-6-6-16.5-4.7-6.8-6.1-14.4-5-22.3-2.1-9.3-7.3-15.5-1.4-22.6 .8-11.3-3.6-13.9 1.3-19.4 3.4-12.3-2.6-16.1 3-22 8.9l-6.9-.1c-18.6 10.8-27.8 32.8-31.1 44.1-3.3-11.3-12.5-33.3-31.1-44.1l-6.9 .1c-5.9-5.9-9.7-11.5-22-8.9-5.6-2-8.1-7-19.4-3.4-4.6-1.4-8.9-4.4-13.9-4.3-2.6 .1-5.5 1-8.7 3.5-7.9-3-15.5-4-22.3 2.1-10.5-1.3-14 1.4-16.5 4.7-2.3 0-17.3-2.3-24.2 7.8-17.3-2-22.7 10-16.5 21.2-3.5 5.4-7.2 10.7 1.1 20.9-2.9 5.7-1.1 11.9 5.8 19.4-1.8 8 1.8 13.7 8.1 18.1-1.2 11 10.2 17.4 13.6 19.7 1.3 6.4 4 12.4 17.1 15.8 2.2 9.5 10 11.2 17.6 13.2-25.1 14.4-46.6 33.3-46.5 79.7l-3.7 6.5c-28.8 17.2-54.7 72.7-14.2 117.7 2.6 14.1 7.1 24.2 11 35.4 5.9 45.2 44.5 66.3 54.6 68.8 14.9 11.2 30.8 21.8 52.2 29.2 20.3 20.6 42.3 28.4 64.3 28.4l1 0c22.1 0 44-7.8 64.2-28.4 21.5-7.4 37.3-18 52.2-29.2 10.2-2.5 48.7-23.6 54.6-68.8 3.9-11.2 8.4-21.3 11-35.4 40.6-45.1 14.7-100.5-14-117.7zm-22.2-8c-1.5 18.7-98.9-65.1-82.1-67.9 45.7-7.5 83.6 19.2 82.1 67.9zm-43 93.1c-24.5 15.8-59.8 5.6-78.8-22.8s-14.6-64.2 9.9-80 59.8-5.6 78.8 22.8 14.6 64.2-9.9 80zM259.4 29.3c.8 4.2 1.8 6.8 2.9 7.6 5.4-5.8 9.8-11.7 16.8-17.3 0 3.3-1.7 6.8 2.5 9.4 3.7-5 8.8-9.5 15.5-13.3-3.2 5.6-.6 7.3 1.2 9.6 5.1-4.4 10-8.8 19.4-12.3-2.6 3.1-6.2 6.2-2.4 9.8 5.3-3.3 10.6-6.6 23.1-8.9-2.8 3.1-8.7 6.3-5.1 9.4 6.6-2.5 14-4.4 22.1-5.4-3.9 3.2-7.1 6.3-3.9 8.8 7.1-2.2 16.9-5.1 26.4-2.6l-6 6.1c-.7 .8 14.1 .6 23.9 .8-3.6 5-7.2 9.7-9.3 18.2 1 1 5.8 .4 10.4 0-4.7 9.9-12.8 12.3-14.7 16.6 2.9 2.2 6.8 1.6 11.2 .1-3.4 6.9-10.4 11.7-16 17.3 1.4 1 3.9 1.6 9.7 .9-5.2 5.5-11.4 10.5-18.8 15 1.3 1.5 5.8 1.5 10 1.6-6.7 6.5-15.3 9.9-23.4 14.2 4 2.7 6.9 2.1 10 2.1-5.7 4.7-15.4 7.1-24.4 10 1.7 2.7 3.4 3.4 7.1 4.1-9.5 5.3-23.2 2.9-27 5.6 .9 2.7 3.6 4.4 6.7 5.8-15.4 .9-57.3-.6-65.4-32.3 15.7-17.3 44.4-37.5 93.7-62.6-38.4 12.8-73 30-102 53.5-34.3-15.9-10.8-55.9 5.8-71.8zM225 143.9c24.2-.3 54.1 17.8 54 34.7-.1 15-21 27.1-53.8 26.9-32.1-.4-53.7-15.2-53.6-29.8 0-11.9 26.2-32.5 53.4-31.8zM102 131.1c3.7-.7 5.4-1.5 7.1-4.1-9-2.8-18.7-5.3-24.4-10 3.1 0 6 .7 10-2.1-8.1-4.3-16.7-7.7-23.4-14.2 4.2-.1 8.7 0 10-1.6-7.4-4.5-13.6-9.5-18.8-15 5.8 .7 8.3 .1 9.7-.9-5.6-5.6-12.7-10.4-16-17.3 4.3 1.5 8.3 2 11.2-.1-1.9-4.2-10-6.7-14.7-16.6 4.6 .4 9.4 1 10.4 0-2.1-8.5-5.8-13.3-9.3-18.2 9.8-.1 24.6 0 23.9-.8l-6-6.1c9.5-2.5 19.3 .4 26.4 2.6 3.2-2.5-.1-5.6-3.9-8.8 8.1 1.1 15.4 2.9 22.1 5.4 3.5-3.1-2.3-6.3-5.1-9.4 12.5 2.3 17.8 5.6 23.1 8.9 3.8-3.6 .2-6.7-2.4-9.8 9.4 3.4 14.3 7.9 19.4 12.3 1.7-2.3 4.4-4 1.2-9.6 6.7 3.8 11.8 8.3 15.5 13.3 4.1-2.6 2.5-6.2 2.5-9.4 7 5.6 11.4 11.5 16.8 17.3 1.1-.8 2-3.4 2.9-7.6 16.6 15.9 40.1 55.9 6 71.8-29-23.5-63.6-40.7-102-53.5 49.3 25 78 45.3 93.7 62.6-8 31.8-50 33.2-65.4 32.3 3.1-1.4 5.8-3.2 6.7-5.8-4-2.8-17.6-.4-27.2-5.6zm60.1 24.1c16.8 2.8-80.6 86.5-82.1 67.9-1.5-48.7 36.5-75.5 82.1-67.9zM58.7 342c-23.7-18.8-31.3-73.7 12.6-98.3 26.5-7 9 107.8-12.6 98.3zm91 98.2c-13.3 7.9-45.8 4.7-68.8-27.9-15.5-27.4-13.5-55.2-2.6-63.4 16.3-9.8 41.5 3.4 60.9 25.6 16.9 20 24.6 55.3 10.5 65.7zM123.3 320.5c-24.5-15.8-28.9-51.6-9.9-80s54.3-38.6 78.8-22.8 28.9 51.6 9.9 80c-19.1 28.4-54.4 38.6-78.8 22.8zM225.5 496c-29.4 1.2-58.2-23.7-57.8-32.3-.4-12.7 35.8-22.6 59.3-22 23.7-1 55.6 7.5 55.7 18.9 .5 11-28.8 35.9-57.2 35.4zm58.9-124.9c.2 29.7-26.2 53.8-58.8 54s-59.2-23.8-59.4-53.4l0-.6c-.2-29.7 26.2-53.8 58.8-54s59.2 23.8 59.4 53.4l0 .6zm82.2 42.7c-25.3 34.6-59.6 35.9-72.3 26.3-13.3-12.4-3.2-50.9 15.1-72 20.9-23.3 43.3-38.5 58.9-26.6 10.5 10.3 16.7 49.1-1.7 72.3zm22.9-73.2c-21.5 9.4-39-105.3-12.6-98.3 43.9 24.7 36.3 79.6 12.6 98.3z"]
}, Ap = {
  icon: [512, 512, [], "f296", "M504 204.6l-.7-1.8-69.7-181.8c-1.4-3.6-3.9-6.6-7.2-8.6-2.4-1.6-5.1-2.5-8-2.8s-5.7 .1-8.4 1.1-5.1 2.7-7.1 4.8c-1.9 2.1-3.3 4.7-4.1 7.4l-47 144-190.5 0-47.1-144c-.8-2.8-2.2-5.3-4.1-7.4-2-2.1-4.4-3.7-7.1-4.8-2.6-1-5.5-1.4-8.4-1.1s-5.6 1.2-8 2.8c-3.2 2-5.8 5.1-7.2 8.6L9.8 202.8 9 204.6c-10 26.2-11.3 55-3.5 82 7.7 26.9 24 50.7 46.4 67.6l.3 .2 .6 .4 106 79.5c38.5 29.1 66.7 50.3 84.6 63.9 3.7 1.9 8.3 4.3 13 4.3s9.3-2.4 13-4.3c17.9-13.5 46.1-34.9 84.6-63.9l106.7-79.9 .3-.3c22.4-16.9 38.7-40.6 45.6-67.5 8.6-27 7.4-55.8-2.6-82z"]
}, Lp = {
  icon: [640, 512, [], "f429", "M165 144.7l-43.3 9.2-.2 142.4c0 26.3 19.8 43.3 46.1 43.3 14.6 0 25.3-2.7 31.2-5.9l0-33.8c-5.7 2.3-33.7 10.5-33.7-15.7l0-63.2 33.7 0 0-37.8-33.7 0-.1-38.5zm89.1 51.6l-2.7-13.1-38.4 0 0 153.2 44.3 0 0-103.1c10.5-13.8 28.2-11.1 33.9-9.3l0-40.8c-6-2.1-26.7-6-37.1 13.1zM346.4 124l-44.6 9.5 0 36.2 44.6-9.5 0-36.2zM44.9 228.3c0-6.9 5.8-9.6 15.1-9.7 13.5 0 30.7 4.1 44.2 11.4l0-41.8c-14.7-5.8-29.4-8.1-44.1-8.1-36 0-60 18.8-60 50.2 0 49.2 67.5 41.2 67.5 62.4 0 8.2-7.1 10.9-17 10.9-14.7 0-33.7-6.1-48.6-14.2l0 40c16.5 7.1 33.2 10.1 48.5 10.1 36.9 0 62.3-15.8 62.3-47.8 0-52.9-67.9-43.4-67.9-63.4zM640 261.6c0-45.5-22-81.4-64.2-81.4s-67.9 35.9-67.9 81.1c0 53.5 30.3 78.2 73.5 78.2 21.2 0 37.1-4.8 49.2-11.5l0-33.4c-12.1 6.1-26 9.8-43.6 9.8-17.3 0-32.5-6.1-34.5-26.9l86.9 0c.2-2.3 .6-11.6 .6-15.9zm-87.9-16.8c0-20 12.3-28.4 23.4-28.4 10.9 0 22.5 8.4 22.5 28.4l-45.9 0zM439.2 180.2c-17.4 0-28.6 8.2-34.8 13.9l-2.3-11-39.1 0 0 204.8 44.4-9.4 .1-50.2c6.4 4.7 15.9 11.2 31.4 11.2 31.8 0 60.8-23.2 60.8-79.6 .1-51.6-29.3-79.7-60.5-79.7zM428.6 302.7c-10.4 0-16.6-3.8-20.9-8.4l-.3-66c4.6-5.1 11-8.8 21.2-8.8 16.2 0 27.4 18.2 27.4 41.4 .1 23.9-10.9 41.8-27.4 41.8zM301.9 336.4l44.6 0 0-153.2-44.6 0 0 153.2z"]
}, Tp = {
  icon: [448, 512, [], "f3b6", "M455.4 425c-1.4-11.2-19-23.1-28.2-31.9-5.1-5-29-23.1-30.4-29.9-1.4-6.6 9.7-21.5 13.3-28.9 5.1-10.7 8.8-23.7 11.3-32.6 18.8-66.1 20.7-156.9-6.2-211.2-10.2-20.6-38.6-49-56.4-62.5-42-31.7-119.6-35.3-170.1-16.6-14.1 5.2-27.8 9.8-40.1 17.1-33.1 19.4-68.3 32.5-78.1 71.6-24.2 10.8-31.5 41.8-30.3 77.8 .2 7 4.1 15.8 2.7 22.4-.7 3.3-5.2 7.6-6.1 9.8-11.6 27.7-2.3 64 11.1 83.7 8.1 11.9 21.5 22.4 39.2 25.2 .7 10.6 3.3 19.7 8.2 30.4 3.1 6.8 14.7 19 10.4 27.7-2.2 4.4-21 13.8-27.3 17.6-21.1 12.5-36.4 20.3-55.9 34.3-12.6 9-32.3 10.2-29.2 31.1 2.1 14.1 10.1 31.6 14.7 45.8 .7 2 1.4 4.1 2.1 6l422 0c4.9-15.3 9.7-30.9 14.6-47.2 3.4-11.4 10.2-27.8 8.7-39.7zM174.2 33.7c1.8-.5 3.4 .7 4.9 2.4-.2 5.2-5.4 5.1-8.9 6.8-5.4 6.7-13.4 9.8-20 17.2-6.8 7.5-14.4 27.7-23.4 30-4.5 1.1-9.7-.8-13.6-.5-10.4 .7-17.7 6-28.3 7.5 13.6-29.9 56.1-54 89.3-63.4zM69.4 127.3c13.5-14.9 32.1-24.1 54.8-25.9 11.7 29.7-8.4 65-.9 97.6 2.3 9.9 10.2 25.4-2.4 25.7 .3-28.3-34.8-46.3-61.3-29.6-1.8-21.5-4.9-51.7 9.8-67.8zm36.7 200.2c-1-4.1-2.7-12.9-2.3-15.1 1.6-8.7 17.1-12.5 11-24.7-11.3-.1-13.8 10.2-24.1 11.3-26.7 2.6-45.6-35.4-44.4-58.4 1-19.5 17.6-38.2 40.1-35.8 16 1.8 21.4 19.2 24.5 34.7 9.2 .5 22.5-.4 26.9-7.6-.6-17.5-8.8-31.6-8.2-47.7 1-30.3 17.5-57.6 4.8-87.4 13.6-30.9 53.5-55.3 83.1-70 36.6-18.3 94.9-3.7 129.3 15.8 19.7 11.1 34.4 32.7 48.3 50.7-19.5-5.8-36.1 4.2-33.1 20.3 16.3-14.9 44.2-.2 52.5 16.4 7.9 15.8 7.8 39.3 9 62.8 2.9 57-10.4 115.9-39.1 157.1-7.7 11-14.1 23-24.9 30.6-26 18.2-65.4 34.7-99.2 23.4-44.7-15-65-44.8-89.5-78.8 .7 18.7 13.8 34.1 26.8 48.4 11.3 12.5 25 26.6 39.7 32.4-12.3-2.9-31.1-3.8-36.2 7.2-28.6-1.9-55.1-4.8-68.7-24.2-10.6-15.4-21.4-41.4-26.3-61.4zm222 124.1c4.1-3 11.1-2.9 17.4-3.6-5.4-2.7-13-3.7-19.3-2.2-.1-4.2-2-6.8-3.2-10.2 10.6-3.8 35.5-28.5 49.6-20.3 6.7 3.9 9.5 26.2 10.1 37 .4 9-.8 18-4.5 22.8-18.8-.6-35.8-2.8-50.7-7 .9-6.1-1-12.1 .6-16.5zm-17.2-20c-16.8 .8-26-1.2-38.3-10.8 .2-.8 1.4-.5 1.5-1.4 18 8 40.8-3.3 59-4.9-7.9 5.1-14.6 11.6-22.2 17.1zm-12.1 33.2c-1.6-9.4-3.5-12-2.8-20.2 25-16.6 29.7 28.6 2.8 20.2zM194.3 438.6c-11.6-.7-48.1-14-38.5-23.7 9.4 6.5 27.5 4.9 41.3 7.3 .8 4.4-2.8 10.2-2.8 16.4zM26 497.1c-4.3-12.7-9.2-25.1-14.8-36.9 30.8-23.8 65.3-48.9 102.2-63.5 2.8-1.1 23.2 25.4 26.2 27.6 16.5 11.7 37 21 56.2 30.2 1.2 8.8 3.9 20.2 8.7 35.5 .7 2.3 1.4 4.7 2.2 7.2l-180.7 0 0-.1zm240.6 5.7l-.8 0c.3-.2 .5-.4 .8-.5l0 .5zm7.5-5.7c2.1-1.4 4.3-2.8 6.4-4.3 1.1 1.4 2.2 2.8 3.2 4.3l-9.6 0zm15.1-24.7c-10.8 7.3-20.6 18.3-33.3 25.2-6 3.3-27 11.7-33.4 10.2-3.6-.8-3.9-5.3-5.4-9.5-3.1-9-10.1-23.4-10.8-37-.8-17.2-2.5-46 16-42.4 14.9 2.9 32.3 9.7 43.9 16.1 7.1 3.9 11.1 8.6 21.9 9.5-.1 1.4-.1 2.8-.2 4.3-5.9 3.9-15.3 3.8-21.8 7.1 9.5 .4 17 2.7 23.5 5.9-.1 3.4-.3 7-.4 10.6zm53.4 24.7l-14 0c-.1-3.2-2.8-5.8-6.1-5.8s-5.9 2.6-6.1 5.8l-17.4 0c-2.8-4.4-5.7-8.6-8.9-12.5 2.1-2.2 4-4.7 6-6.9 9 3.7 14.8-4.9 21.7-4.2 7.9 .8 14.2 11.7 25.4 11l-.6 12.6zm8.7 0c.2-4 .4-7.8 .6-11.5 15.6-7.3 29 1.3 35.7 11.5l-36.3 0zm83.4-37c-2.3 11.2-5.8 24-9.9 37.1-.2-.1-.4-.1-.6-.1l-27.9 0c.6-1.1 1.2-2.2 1.9-3.3-2.6-6.1-9-8.7-10.9-15.5 12.1-22.7 6.5-93.4-24.2-78.5 4.3-6.3 15.6-11.5 20.8-19.3 13 10.4 20.8 20.3 33.2 31.4 6.8 6 20 13.3 21.4 23.1 .8 5.5-2.6 18.9-3.8 25.1zM190.5 130.5c5.4-14.9 27.2-34.7 45-32 7.7 1.2 18 8.2 12.2 17.7-30.2-7-45.2 12.6-54.4 33.1-8.1-2-4.9-13.1-2.8-18.8zm184.1 63.1c8.2-3.6 22.4-.7 29.6-5.3-4.2-11.5-10.3-21.4-9.3-37.7 .5 0 1 0 1.4 .1 6.8 14.2 12.7 29.2 21.4 41.7-5.7 13.5-43.6 25.4-43.1 1.2zm-96.8 2.7c-6.8-10.9-19-32.5-14.5-45.3 6.5 11.9 8.6 24.4 17.8 33.3 4.1 4 12.2 9 8.2 20.2-.9 2.7-7.8 8.6-11.7 9.7-14.4 4.3-47.9 .9-36.6-17.1 11.9 .7 27.9 7.8 36.8-.8zm27.3 70c3.8 6.6 1.4 18.7 12.1 20.6 20.2 3.4 43.6-12.3 58.1-17.8 9-15.2-.8-20.7-8.9-30.5-16.6-20-38.8-44.8-38-74.7 6.7-4.9 7.3 7.4 8.2 9.7 8.7 20.3 30.4 46.2 46.3 63.5 3.9 4.3 10.3 8.4 11 11.2 2.1 8.2-5.4 18-4.5 23.5-21.7 13.9-45.8 29.1-81.4 25.6-7.4-6.7-10.3-21.4-2.9-31.1zm-201.3-9.2c-6.8-3.9-8.4-21-16.4-21.4-11.4-.7-9.3 22.2-9.3 35.5-7.8-7.1-9.2-29.1-3.5-40.3-6.6-3.2-9.5 3.6-13.1 5.9 4.7-34.1 49.8-15.8 42.3 20.3zm299.6 28.8c-10.1 19.2-24.4 40.4-54 41-.6-6.2-1.1-15.6 0-19.4 22.7-2.2 36.6-13.7 54-21.6zM261.5 298.3c18.9 9.9 53.6 11 79.3 10.2 1.4 5.6 1.3 12.6 1.4 19.4-33 1.8-72-6.4-80.7-29.6zM353.7 345c-1.7 4.3-5.3 9.3-9.8 11.1-12.1 4.9-45.6 8.7-62.4-.3-10.7-5.7-17.5-18.5-23.4-26-2.8-3.6-16.9-12.9-.2-12.9 13.1 32.7 58 29 95.8 28.1z"]
}, Pp = {
  icon: [512, 512, [], "f391", "M87 481.8l73.7 0 0-73.6-73.7 0 0 73.6zM25.4 346.6l0 61.6 61.6 0 0-61.6-61.6 0zM491.6 176.9C468.6 102.7 409.2 43.6 335 20.3 164.9-32.8 8 93.7 8 255.9l95.8 0c0-101.8 101-180.5 208.1-141.7 39.7 14.3 71.5 46.1 85.8 85.7 39.1 107-39.7 207.8-141.4 208l0 .3-.3 0 0 95.8c162.6 0 288.8-156.8 235.6-327.1zm-235.3 231l0-95.3-95.6 0 0 95.6 95.3 0 0-.3 .3 0z"]
}, Ip = {
  icon: [512, 512, [], "f268", "M0 256c0-46.6 12.5-90.4 34.3-128.9L144.1 318.3c21.9 39.2 63.8 65.7 111.9 65.7 14.3 0 27.1-2.3 40.8-6.6L220.5 509.6C95.9 492.3 0 385.3 0 256zm365.1 65.6c12.3-19.2 18.9-42.5 18.9-65.6 0-38.2-16.8-72.5-43.3-96l152.7 0c12 29.6 18.6 62.1 18.6 96 0 141.4-114.6 255.1-256 256L365.1 321.6zM477.8 128L256 128c-62.9 0-113.7 44.1-125.5 102.7L54.2 98.5C101 38.5 174 0 256 0 350.8 0 433.5 51.5 477.8 128zM344 256a88 88 0 1 1 -176 0 88 88 0 1 1 176 0z"]
}, Dp = {
  icon: [384, 512, [], "f179", "M319.1 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7-55.8 .9-115.1 44.5-115.1 133.2 0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zM262.5 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"]
}, Rp = {
  icon: [448, 512, [], "e60b", "M380.4 245.6c3-7.6 5.5-14 5.2-24.4l-4.3 9c4.4-13.2 4-27.1 3.6-40.4-.2-6-.3-11.8 0-17.4l-1.8-.5c-1.5-45.2-40.6-93.1-75.3-109.4-30-13.8-76.1-16.2-97.3-5.8 1.3-1.1 4.2-2 6.8-2.7l.3-.1c3.3-1 6-1.7 4-2.9-19.2 1.9-24.9 5.5-31.1 9.4l-.1 0c-4.6 2.9-9.5 6-20.3 8.7-3.5 3.4 1.7 2 5.8 .9s7.2-1.9-.1 2.4c-3.5 1-6.6 1.3-9.6 1.6l-.1 0c-8.3 .8-15.8 1.6-30.7 17 .8 1.3 3.4-.2 5.3-1.3l.1-.1c2.3-1.4 3.4-2-1.7 4.4-19.1-2.4-60.3 43.7-69.1 59l4.6 .8c-3.2 8-6.8 14.8-10 20.8-4.3 8.1-7.9 14.9-8.7 21.3-.3 5.1-1 11-1.7 17.3-.1 1-.2 2-.3 3l-.1 .6c-3 27.3-6.7 60.8 3.9 73l-1.3 13c.6 1.2 1.1 2.3 1.6 3.5 .2 .4 .4 .8 .5 1.1 1 2.1 2 4.2 3.3 6.2l-3 .2c7 22.1 10.8 22.5 15.1 22.9 4.4 .4 9.3 .9 18.7 24.2-2.7-.9-5.5-1.9-9.4-7.2-.5 4.1 5.8 16.3 13.1 25.8l-3.1 3.6c2.1 3.7 4.8 6.2 7.6 8.8 1 .9 2.1 1.9 3.1 2.9-11.9-6.5 3.2 13.7 11.9 25.2 .8 1.1 1.5 2 2.2 2.9 1.4 1.9 2.5 3.4 2.9 4.1l2.4-4.2c-.3 6.1 4.3 13.9 13.1 24.7l7.3-.3c3 6 14 16.7 20.7 17.2l-4.4 5.8c8.1 2.6 10.3 4.3 12.7 6.2 2.6 2.1 5.4 4.3 16.1 8.1l-4.2-7.4c3.5 3 6.2 5.9 8.8 8.7l.1 .1c5.2 5.6 9.9 10.6 19.7 15.3 10.7 3.7 16.6 4.7 22.7 5.8 .3 0 .6 .1 .9 .1 5.4 .8 11.2 1.8 20.8 4.5-1.1-.1-2.2-.1-3.3-.1-2.3-.1-4.7-.1-7-.1-14.4-.2-29.2-.4-42.7-5.2-96.6-25.7-184.9-139-178.4-255.6-.6-9.9-.3-20.9 0-30.7 .4-13.5 .7-24.8-1.6-28.3l1-3.1c5.3-17.4 11.7-38.2 23.8-62.8l-.1-.2 0-.1c.4 .4 3.4 3.4 8.8-5.8 .8-1.8 1.6-3.7 2.4-5.6 .5-1.1 .9-2.2 1.4-3.2 2.5-6.1 5.1-12.3 8.4-17.9l2.6-.6c1.7-10.1 17-23.8 29.8-35.2l1.1-1c5.7-5.1 10.7-9.7 13.6-13.1l.7 4.4c17-15.9 44.6-27.5 65.6-36.4l.5-.2c4.8-2 9.3-3.9 13.3-5.7-3.4 3.8 2.2 2.7 10 1 4.8-1 10.4-2.1 15.3-2.4l-3.9 2.1c-2.7 1.4-5.4 2.8-8 4.6 8.1-2 11.7-1.4 15.7-.8l.3 0c3.5 .6 7.3 1.2 14.6 .2-5.6 .8-12.3 3-11.2 3.8 7.9 .9 12.8-.1 17.2-1l.2 0c5.5-1.1 10.3-2 19.3 .9l-1-4.8c7.3 2.6 12.7 4.3 17.5 5.8l.5 .1c10 3 17.6 5.3 34.2 14.1 3.2 .2 5.3-.5 7.4-1.2l.1 0c3.6-1.1 7-2.1 15.2 1.2 .3 .5 .5 1 .7 1.4 .1 .2 .2 .5 .3 .7l0 .1c1 2.6 1.8 4.6 14.6 12.1 1.7-.7-2.7-4.7-6.4-8.2l-.1-.1c-.2-.1-.3-.3-.5-.4 32.2 17.3 67.3 54.1 78 93.5-6-11.1-5.2-5.5-4.3 .5 .6 4 1.2 8.1-.2 7.5 4.5 12.1 8.1 24.5 10.4 37.4l-.8-2.9-.1-.3c-3.3-11.9-9.6-34.3-19.9-49.3-.4 4.3-2.8 3.9-5.2 3.5l-.1 0c-3.3-.6-6.2-1.1-1.9 12.6 2.6 3.8 3.1 2.4 3.5 1.1 .5-1.5 .9-2.7 4.7 5.2 .1 4.1 1 8.2 2.1 12.7l.1 .6c.1 .3 .1 .5 .2 .8l.1 .6c.6 2.6 1.3 5.4 1.8 8.4-1.1-.2-2.3-2.2-3.4-4.2-1.4-2.4-2.8-4.7-3.7-3.2 2.4 11.5 6.5 17.4 8 18.3-.3 .6-.6 .7-1.1 .7-.8 0-1.8 .1-1.9 5.3 .7 13.7 3.3 12.5 5.3 11.6 .6-.3 1.2-.6 1.7-.4-.6 2.5-1.6 5.1-2.7 7.9-2.8 7.1-6 15.4-3.4 26.1-.8-3-2-6-3.1-8.9l-.1-.4c-.2-.5-.4-1-.6-1.5-.3-.8-.6-1.6-.9-2.3-.6 4.4-.3 7.7-.1 10.6l0 .7c.4 5.3 .7 10-3 19.9 4.3-14.2 3.8-26.9-.2-20.8 1 10.9-3.7 20.4-8 28.9l-.1 .2c-3.6 7.1-6.8 13.5-5.9 19.3l-5.2-7.1c-7.5 10.9-7 13.3-6.5 15.5l0 .1c.5 1.9 1 3.8-3.4 10.8 1.7-2.9 1.3-3.6 1-4.2-.4-.8-.7-1.5 1.7-5.1-1.6 .1-5.5 3.9-10.1 8.5-3.9 3.9-8.5 8.4-12.8 11.8-37.5 30.1-82.3 34-125.6 17.8 .2-1-.2-2.1-3.1-4.1-36.8-28.2-58.5-52.1-50.9-107.5 2.1-1.6 3.6-5.8 5.3-10.8l.2-.4 .1-.3 0-.1c2.9-8.4 6.5-18.8 14.3-23.8 7.8-17.3 31.3-33.3 56.4-33.7 25.6-1.4 47.2 13.7 58.1 27.9-19.8-18.4-52.1-24-79.7-10.4-28.2 12.7-45 43.8-42.5 74.7 .3-.4 .6-.6 .9-.8l.2-.2c.6-.5 1.1-.9 1.4-3.3-.9 60.2 64.8 104.3 112.1 82l.6 1.3c12.7-3.5 15.9-6.5 20.3-10.7l.1-.1c2.2-2.1 4.7-4.5 8.9-7.3-.3 .7-1.3 1.7-2.4 2.7-2.2 2.1-4.6 4.5-1.6 4.6 5-1.3 18.5-13.4 28.5-22.3 .6-.5 1.2-1 1.7-1.5 1.5-1.3 2.8-2.5 4-3.6l.3-.3c1.9-4.2 1.6-5.6 1.3-7l0-.1c-.4-1.6-.8-3.3 2.4-9.6l7.3-3.7c.8-2.1 1.5-4.1 2.2-6 .2-.6 .5-1.2 .7-1.8l-.4-.2-.1-.1zM248 334.1c-6-3-13.7-8.9-14.8-11.4l-.4 .3c-.3 .6-.5 1.3-.2 2.2-12.2-5.7-23.4-14.3-32.6-24.9 4.9 7.1 10.1 14.1 17 19.5-6.9-2.3-15.1-11.8-21.6-19.3l-.1-.1c-4.3-5-7.9-9.1-9.7-9.5 19.8 35.5 80.5 62.3 112.3 49-14.7 .5-33.4 .3-49.9-5.8zm79.3-119.7l-.1-.2c-.5-1.5-1.1-3.1-1.7-3.4 1.4-5.8 5.4-10.7 4.4 4.6-1 3.8-1.8 1.5-2.6-1zm-4.2 22.2c-1.3 7.9-5 15.5-10.1 22.5 .2-2-1.2-2.4-2.6-2.8-2.9-.8-5.9-1.6 5.6-16.1-.5 1.9-2.1 4.6-3.7 7.3l-.3 .4c-3.6 5.9-6.7 11 4 4.3l1-1.8c2.6-4.5 5-8.8 6-13.8l.1 0zm-55.6 33.9c7.1 .6 14.1 .6 21-1.1-2.5 2.4-5.2 4.8-8.3 7.2-11.1-1.7-21.2-6-12.7-6.1zm-92.6 11.6c3.6 7.1 6.4 11.5 9 15.7l.1 .2c2.3 3.7 4.4 7.1 6.8 11.7-5.1-4.2-8.7-9.5-12.5-15l-.3-.5c-1.4-2.1-2.8-4.2-4.4-6.2l1.2-5.9 .1 0zm7.5-9.6c1.6 3.3 3.2 6.4 5.7 9.1l2.6 7.7-1.3-2.1c-3.2-5.3-6.3-10.6-8-16.7l1 2zm238.9-41.6c-2.3 17.4-7.7 34.6-16 50.3 7.6-14.9 12.5-30.9 14.8-47.2l1.2-3.1zM35.8 110.6c.4 .8 1.4 .5 2.3 .3 1.9-.5 3.6-.9-.1 7.6-.5 .3-1 .7-1.5 1-1.4 .9-2.8 1.9-3.9 3 1.9-3.8 3.5-7.4 3.2-11.9zM25.5 152.3c-.7 3.7-1.5 7.9-3.4 13.9 .2-1.9 0-3.5-.2-4.9l0-.1c-.4-3.4-.7-6.3 4.3-12.8-.3 1.2-.5 2.5-.7 3.8l0 .1z"]
}, Np = {
  icon: [576, 512, [], "f16b", "M288.4 116.3l-132 84.3 132 84.3-132 84.3-132.4-85.1 132.3-84.3-132.3-83.5 132.3-84.3 132.1 84.3zM155.6 395.7l132-84.3 132 84.3-132 84.3-132-84.3zM288.4 284.1l132-84.3-132-83.6 131.3-84.2 132.3 84.3-132.3 84.3 132.3 84.2-132.3 84.3-131.3-85z"]
}, Bp = {
  icon: [384, 512, [], "f4e4", "M277.8 312.9c9.8-6.7 23.4-12.5 23.4-12.5s-38.7 7-77.2 10.2c-47.1 3.9-97.7 4.7-123.1 1.3-60.1-8 33-30.1 33-30.1s-36.1-2.4-80.6 19c-52.5 25.4 130 37 224.5 12.1zm-85.4-32.1c-19-42.7-83.1-80.2 0-145.8 103.7-81.8 50.5-135 50.5-135 21.5 84.5-75.6 110.1-110.7 162.6-23.9 35.9 11.7 74.4 60.2 118.2zM307 104.6c.1 0-175.2 43.8-91.5 140.2 24.7 28.4-6.5 54-6.5 54s62.7-32.4 33.9-72.9C216 188.1 195.4 169.3 307 104.6zm-6.1 270.5c-.5 1-1.2 1.8-2 2.6 128.3-33.7 81.1-118.9 19.8-97.3-3.3 1.2-6.2 3.4-8.2 6.3 3.6-1.3 7.3-2.3 11-3 31-6.5 75.5 41.5-20.6 91.4zM348 437.4s14.5 11.9-15.9 21.2c-57.9 17.5-240.8 22.8-291.6 .7-18.3-7.9 16-19 26.8-21.3 11.2-2.4 17.7-2 17.7-2-20.3-14.3-131.3 28.1-56.4 40.2 204.2 33.2 372.4-14.9 319.4-38.8zM124.5 396c-78.7 22 47.9 67.4 148.1 24.5-9.8-3.8-19.2-8.4-28.2-13.8-44.7 8.5-65.4 9.1-106 4.5-33.5-3.8-13.9-15.2-13.9-15.2zm179.8 97.2c-78.7 14.8-175.8 13.1-233.3 3.6 0-.1 11.8 9.7 72.4 13.6 92.2 5.9 233.8-3.3 237.1-46.9 0 0-6.4 16.5-76.2 29.7zM260.7 353c-59.2 11.4-93.5 11.1-136.8 6.6-33.5-3.5-11.6-19.7-11.6-19.7-86.8 28.8 48.2 61.4 169.5 25.9-7.8-2.8-15-7.1-21.1-12.8z"]
}, Vp = {
  icon: [576, 512, [], "f3d4", "M288 288l-32 0 0-64 32 0 0 64zM576 160l0 192-288 0 0 32-128 0 0-32-160 0 0-192 576 0zM160 192l-128 0 0 128 64 0 0-96 32 0 0 96 32 0 0-128zm160 0l-128 0 0 160 64 0 0-32 64 0 0-128zm224 0l-192 0 0 128 64 0 0-96 32 0 0 96 32 0 0-96 32 0 0 96 32 0 0-128z"]
}, Fp = {
  icon: [640, 512, [], "f375", "M180.4 203c-.7 22.6 10.6 32.7 10.9 39-.1 1.3-.6 2.5-1.3 3.6s-1.7 2-2.8 2.6l-12.8 9c-1.7 1.2-3.6 1.8-5.6 1.9-.4 0-8.2 1.8-20.5-25.6-7.5 9.4-17 16.9-27.9 22s-22.7 7.7-34.7 7.5c-16.3 .9-60.4-9.2-58.1-56.2-1.6-38.3 34.1-62.1 70.9-60 7.1 0 21.6 .4 47 6.3l0-15.6c2.7-26.5-14.7-47-44.8-43.9-2.4 0-19.4-.5-45.8 10.1-7.4 3.4-8.3 2.8-10.8 2.8-7.4 0-4.4-21.5-2.9-24.2 5.2-6.4 35.9-18.4 65.9-18.2 20.1-1.8 40.1 4.4 55.7 17.3 6.3 7.1 11.2 15.4 14.2 24.4s4.2 18.5 3.5 28l0 69.3zM94 235.4c32.4-.5 46.2-20 49.3-30.5 2.5-10.1 2.1-16.4 2.1-27.4-9.7-2.3-23.6-4.9-39.6-4.9-15.2-1.1-42.8 5.6-41.7 32.3-1.2 16.8 11.1 31.4 30 30.5zm170.9 23.1c-7.9 .7-11.5-4.9-12.7-10.4L202.4 83.4c-1-2.8-1.6-5.6-1.9-8.6-.2-1.2 .1-2.4 .8-3.4s1.8-1.6 3-1.8c.2 0-2.1 0 22.2 0 8.8-.9 11.6 6 12.6 10.4L274.9 220.8 308.1 80c.5-3.2 2.9-11.1 12.8-10.2l17.2 0c2.2-.2 11.1-.5 12.7 10.4L384.1 222.7 421 80.1c.5-2.2 2.7-11.4 12.7-10.4l19.7 0c.9-.1 6.2-.8 5.3 8.6-.4 1.8 3.4-10.7-52.8 169.9-1.1 5.5-4.8 11.1-12.7 10.4l-18.7 0c-10.9 1.2-12.5-9.7-12.7-10.7l-33.2-137.1-32.8 137c-.2 1.1-1.7 11.9-12.7 10.7l-18.3 0 0 0zm273.5 5.6c-5.9 0-33.9-.3-57.4-12.3-2.3-1-4.3-2.6-5.7-4.8s-2.1-4.6-2.1-7.1l0-10.7c0-8.5 6.2-6.9 8.8-5.9 10 4.1 16.5 7.1 28.8 9.6 36.7 7.5 52.8-2.3 56.7-4.5 13.2-7.8 14.2-25.7 5.3-34.9-10.5-8.8-15.5-9.1-53.1-21-4.6-1.3-43.7-13.6-43.8-52.4-.6-28.2 25-56.2 69.5-56 12.7 0 46.4 4.1 55.6 15.6 1.4 2.1 2 4.6 1.9 7l0 10.1c0 4.4-1.6 6.7-4.9 6.7-7.7-.9-21.4-11.2-49.2-10.8-6.9-.4-39.9 .9-38.4 25-.4 19 26.6 26.1 29.7 26.9 36.5 11 48.6 12.8 63.1 29.6 17.1 22.2 7.9 48.3 4.3 55.4-19.1 37.5-68.4 34.4-69.3 34.4zm40.2 104.9c-70 51.7-171.7 79.2-258.5 79.2-117.1 .8-230.3-42.3-317.3-120.7-6.5-5.9-.8-14 7.2-9.5 96.5 55.2 205.7 84.2 316.9 84.1 83-.4 165.1-17.3 241.6-49.5 11.8-5 21.8 7.8 10.1 16.4zm29.2-33.3c-9-11.5-59.3-5.4-81.8-2.7-6.8 .8-7.9-5.1-1.8-9.5 40.1-28.2 105.9-20.1 113.4-10.6 7.5 9.5-2.1 75.4-39.6 106.9-5.8 4.9-11.3 2.3-8.7-4.1 8.4-21.3 27.4-68.5 18.4-80z"]
}, qp = {
  icon: [512, 512, [], "e858", "M219.8 171.3c3.9 .5 13.1 2.7 12.3 8.5-.8 5.9-9.2 9.1-14.2 8.4-4.7-.7-13.2-6.1-12.3-12.1l.3-2.1c4.2 0 8.3-3.5 13.9-2.7zm168.1-3.4c10.8 2.6-1.1 13.5-6.8 14.3-4.3 .6-12.1-2.2-12.8-7.4-1-7.4 15.7-7.9 19.7-6.9zm-22-140.8c35.7-.3 81.3 9.4 114.3 51.7 7.2 9.2 10 24 9.7 40.9-.8 49.6-26 129.4-70.7 197.4 4.5 2.9 17.6 7.4 51.1 .5 5.6-1.2 12.7-2.2 17.6 1.6 18.2 13.9-19.6 35.1-28.4 39.2-13.2 6.2-34.8 9.5-51.2 8.7-2.1-.2-4.3-.2-6.3-.6-5.1-1.1-7.4-1-8.3-.7-1.1 .3-1.4 2.9-1.6 3.8-2.8 24.9-7.7 64.7-10.7 82-2.8 16.3-7.7 29.3-17.2 39.2-9.5 9.9-22.8 15.7-40.6 19.5-22.3 4.8-37.9-.1-48.7-9.1-10.3-8.7-15.2-20.4-18-27.4-1.8-4.5-3-11.5-4-19.8-2.3-19.8-3.3-50.4-3-83.3-24.6 22.1-55 17.2-68.2 13.9-10.5-2.6-33-16.1-17.5-28.7 11.9-9.7 30.3-5.5 42.2-15 2.4-1.9 11.4-10.6 11.4-13.5-10-.3-19.6-2.9-28.1-7.5-13.5 14.5-26.4 29.5-39.3 44.6-8.3 9.9-17.4 15.8-27.4 16.2-9.9 .4-18.7-4.6-26.1-11.8-7.3-7.1-14.1-17.2-20.4-29-19-35.5-33.2-86.1-42.3-126.4-6-26.7-9.6-49.1-10.1-59-2.2-44.3 8-74.1 26-93.2 17.9-19 42.4-26 66.1-27.4 35.6-2 71 8.5 86.6 13.8l5 1.8c15.9-10.8 36.1-17.4 61.7-17 13.2 .2 25.5 2.2 36.7 4.2 18.6-7.1 39.8-9.5 59.4-9.7zm-96 20.5c-24.7-.4-42.9 6.5-56.6 16.8-.8 .6-1.8 1-2.8 1.2-14.4 11.8-23.9 28-30.3 44.8-7.2 19.1-10 38.5-11.1 51.5 7.6-4.3 17.9-8.7 28.7-11.2 10.5-2.4 22.4-3.2 32.7 .8 10.9 4.2 19 13.3 22.2 28.1 7.5 34.7 6.7 58.2 2.7 75.9-4.8 21-16.8 39.5-21.9 60.4 3.5-.9 7.1-.6 9.8 .1l7.2 2.9c7.7 4.4 12.8 13 14 21.7 2 6 .1 14.3 0 20.6 6.7 16.3 7.2 36.1 6.7 53.3-.7 25-1 40.2 3.2 51.7 2.9 7.9 4.7 16.4 10.4 22.8 2.6 3 6.1 5.5 10.9 6.8 18.5 5.1 44-4.7 56.6-18.2 7.7-8.2 12.3-19.3 13.4-33.9 1.1-13.6 4.2-27.6 6.3-41.1l2.9-8.8c1.7-14.8 3.4-29.6 5-44.4-.4-9.1 .9-16.1 3.9-21.5 3.1-5.7 7.6-8.9 11.8-10.8 1.8-.8 3.9-1.2 5.6-2-1.6-2.4-3.6-4.6-5.3-6.8-8.2-10.4-13.3-22.3-19.7-33.8-8.5-15.2-23.8-42.2-30.1-67.5-4.1-16.4-4.9-34.5 6-47 9.8-11.2 26.9-15.5 51.9-13-3.4-10-11.4-27.5-24.8-44.7-18-23-45.7-45.9-85.7-53.1-7.3-.9-15.2-1.5-23.6-1.7zm-32.2 282c-8 .7-15.5 18.2-21.7 23.1-6.2 4.9-14.5 7.6-30 10.7-4.5 .9-7.7 1.9-9.7 2.8 22.3 15.8 58.3 3.2 72.6-16.8 1.7-2.4 2.1-6 .5-10.2-1.7-4.5-6.4-10.1-11.9-9.6zM117.6 49.2c-21.6 1.2-42 7.5-56.4 22.8-14.4 15.2-24.2 40.6-22.1 82.5 .4 8.5 3.8 30 9.8 56.6 8.9 39.8 23.7 90.3 40.6 122.2 6 11.1 17.4 33 32.8 32.3 4.4-.2 10.1-2.8 17-11 12.6-14.8 25.2-29.5 38.5-43.7-17.9-15.4-28.5-40.3-24.8-67.2 3.4-24.3 .5-48.2 1.2-72.5 .4-11.9 2.3-38.7 12.6-65.8 5.9-15.5 14.5-31.3 27.4-44.2-16.4-5.4-47.1-13.5-76.6-11.9zM405.1 328.9c-3.8 1.1-6.7 2.2-8.7 5.8-1.3 2.4-2.5 6.7-2.2 14.2 4.8 3.9 14.1 3.3 19.8 3.2 13.9-.2 29.9-3.1 39.3-7.5 7.9-3.7 14.7-8.3 19-12.2-38.2 7.7-55.4 2.1-63.2-4.8-1.3 .4-2.9 .9-3.9 1.2zM225.3 164.9c-15.4-5.9-35.4 1.8-48.9 9.4-3.6 2-6.5 4-7.9 5.2 .4 8.8 2.8 36.1-1.4 66.3-5.1 36.6 21.7 66.6 52.5 66.7 5.1-20.8 17-39.2 21.8-60.1 3.5-15.3 4.5-36.6-2.7-69.7-2.3-10.5-7.4-15.4-13.4-17.7zM370.1 42.2c-15.2-.2-28.8 1.7-39.2 3.8 26 11.8 45.6 29.7 59.6 47.6 17.4 22.2 26.3 44.1 29 55 .7 2.7 1.3 5.7 .5 8.4 .6 18.9-4 31.3-4.6 49.2-.4 12.9 2.9 28.1 3.7 44.7 .8 15.7-1 32.5-11.2 49.5 .8 1 1.6 2.1 2.4 3.1 26.8-42.2 46-88.6 56.3-128.5 5.5-21.4 8.4-40.7 8.7-56.1 .2-15.2-2-25.4-5.8-30.4-28.3-36.1-66.8-45.8-99.3-46.2zm35.6 119.5c-25.3-3.2-37.3 1.5-42.8 7.7-6 6.8-6.8 18.5-2.9 34.1 5.7 22.6 20.1 48.6 28.7 64 3.6 6.4 6.4 13.1 10 19.4 5.5-11.7 6.6-23.5 6-35.5-.7-15-4.2-30.3-3.7-45.8l.4-7.4c1.2-14.3 4.1-24.6 4.2-36.5z"]
}, Hp = {
  icon: [640, 512, [], "f395", "M349.9 236.3l-66.1 0 0-59.4 66.1 0 0 59.4zm0-204.3l-66.1 0 0 60.7 66.1 0 0-60.7zm78.2 144.8l-66.1 0 0 59.4 66.1 0 0-59.4zM271.8 104.7l-66.1 0 0 60.1 66.1 0 0-60.1zm78.1 0l-66.1 0 0 60.1 66.1 0 0-60.1zm276.8 100c-14.4-9.7-47.6-13.2-73.1-8.4-3.3-24-16.7-44.9-41.1-63.7l-14-9.3-9.3 14c-18.4 27.8-23.4 73.6-3.7 103.8-8.7 4.7-25.8 11.1-48.4 10.7l-434.7 0c-8.7 50.8 5.8 116.8 44 162.1 37.1 43.9 92.7 66.2 165.4 66.2 157.4 0 273.9-72.5 328.4-204.2 21.4 .4 67.6 .1 91.3-45.2 1.5-2.5 6.6-13.2 8.5-17.1l-13.3-8.9zM115.6 176.8l-66 0 0 59.4 66.1 0 0-59.4-.1 0zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm-78.1-72.1l-66.1 0 0 60.1 66.1 0 0-60.1z"]
}, Up = {
  icon: [448, 512, [], "f841", "M439.6 236.1L244 40.5C238.6 35 231.2 32 223.6 32s-15 3-20.4 8.4l-40.7 40.6 51.5 51.5c27.1-9.1 52.7 16.8 43.4 43.7l49.7 49.7c34.2-11.8 61.2 31 35.5 56.7-26.5 26.5-70.2-2.9-56-37.3l-46.3-46.3 0 121.9c25.3 12.5 22.3 41.8 9.1 55-6.4 6.4-15.2 10.1-24.3 10.1s-17.8-3.6-24.3-10.1c-17.6-17.6-11.1-46.9 11.2-56l0-123c-20.8-8.5-24.6-30.7-18.6-45L142.6 101 8.5 235.1C3 240.6 0 247.9 0 255.5s3 15 8.5 20.4L204.1 471.6c5.4 5.4 12.7 8.4 20.4 8.4s15-3 20.4-8.4L439.6 276.9c5.4-5.4 8.4-12.8 8.4-20.4s-3-15-8.4-20.4z"]
}, Wp = {
  icon: [448, 512, [62447, "slack-hash"], "f198", "M94.1 315.1c0 25.9-21.2 47.1-47.1 47.1S0 341 0 315.1 21.2 268 47.1 268l47.1 0 0 47.1zm23.7 0c0-25.9 21.2-47.1 47.1-47.1S212 289.2 212 315.1l0 117.8c0 25.9-21.2 47.1-47.1 47.1s-47.1-21.2-47.1-47.1l0-117.8zm47.1-189c-25.9 0-47.1-21.2-47.1-47.1S139 32 164.9 32 212 53.2 212 79.1l0 47.1-47.1 0zm0 23.7c25.9 0 47.1 21.2 47.1 47.1S190.8 244 164.9 244L47.1 244C21.2 244 0 222.8 0 196.9s21.2-47.1 47.1-47.1l117.8 0zm189 47.1c0-25.9 21.2-47.1 47.1-47.1S448 171 448 196.9 426.8 244 400.9 244l-47.1 0 0-47.1zm-23.7 0c0 25.9-21.2 47.1-47.1 47.1S236 222.8 236 196.9l0-117.8C236 53.2 257.2 32 283.1 32s47.1 21.2 47.1 47.1l0 117.8zm-47.1 189c25.9 0 47.1 21.2 47.1 47.1S309 480 283.1 480 236 458.8 236 432.9l0-47.1 47.1 0zm0-23.7c-25.9 0-47.1-21.2-47.1-47.1S257.2 268 283.1 268l117.8 0c25.9 0 47.1 21.2 47.1 47.1s-21.2 47.1-47.1 47.1l-117.8 0z"]
}, Kp = {
  icon: [640, 512, [], "f17b", "M131.2 61.9c5.3-.5 10.6 .6 15.3 3s8.6 6.2 11.3 10.8c17 29.5 34.2 58.9 51.2 88.4 3.5-1.4 7-2.7 10.5-3.9 31.3-10.9 64.2-16.6 97.4-16.9 1 0 2.1 0 3.2 0 38.1 0 76.2 7 111.6 21.1L483 75.7c1.8-3.2 4.3-6 7.2-8.2s6.2-3.9 9.8-4.8c3.1-.8 6.4-1.1 9.6-.8 4.2 .4 8.3 1.7 11.9 3.8 4 2.4 7.3 5.7 9.7 9.7 2 3.4 3.3 7.2 3.8 11.2s.1 8-1.2 11.7c-.6 1.9-1.4 3.7-2.4 5.5l-49.7 85.8c19.5 12.2 37.6 26.5 53.9 42.8 12.3 12.2 23.5 25.4 33.5 39.5 8.2 11.5 15.6 23.6 22.2 36.2 17.5 33.6 28.6 70.5 32.7 108.1l-608 0c4.1-37.7 15.2-74.5 32.7-108.1 14.5-27.9 33.4-53.5 55.7-75.7 16.5-16.4 34.7-30.9 54.5-43.1l-49.5-85.4c-3.7-6.4-4.7-14.1-2.8-21.2 1.9-7.1 6.4-13.1 12.7-16.8 3.6-2.2 7.7-3.5 11.9-3.8zm67.3 215.8c-12.2-8.1-30.1-2.5-40.1 12.5s-8.2 33.8 3.9 41.9 30.1 2.5 40.1-12.5 8.2-33.8-3.9-41.9zm283.6 12.5c-10-15-27.9-20.6-40.1-12.5s-13.9 26.9-3.9 41.9c10 15 27.9 20.6 40.1 12.5s13.9-26.9 3.9-41.9z"]
}, Gp = {
  icon: [512, 512, [], "f41b", "M418.2 177.2c-5.4-1.8-10.8-3.5-16.2-5.1 .9-3.7 1.7-7.4 2.5-11.1 12.3-59.6 4.2-107.5-23.1-123.3-26.3-15.1-69.2 .6-112.6 38.4-4.3 3.7-8.5 7.6-12.5 11.5-2.7-2.6-5.5-5.2-8.3-7.7-45.5-40.4-91.1-57.4-118.4-41.5-26.2 15.2-34 60.3-23 116.7 1.1 5.6 2.3 11.1 3.7 16.7-6.4 1.8-12.7 3.8-18.6 5.9-53.4 18.5-91.7 47.7-91.7 77.9 0 31.2 40.8 62.5 96.3 81.5 4.5 1.5 9 3 13.6 4.3-1.5 6-2.8 11.9-4 18-10.5 55.5-2.3 99.5 23.9 114.6 27 15.6 72.4-.4 116.6-39.1 3.5-3.1 7-6.3 10.5-9.7 4.4 4.3 9 8.4 13.6 12.4 42.8 36.8 85.1 51.7 111.2 36.6 27-15.6 35.8-62.9 24.4-120.5-.9-4.4-1.9-8.9-3-13.5 3.2-.9 6.3-1.9 9.4-2.9 57.7-19.1 99.5-50 99.5-81.7 0-30.3-39.4-59.7-93.8-78.4zM282.9 92.3c37.2-32.4 71.9-45.1 87.7-36 16.9 9.7 23.4 48.9 12.8 100.4-.7 3.4-1.4 6.7-2.3 10-22.2-5-44.7-8.6-67.3-10.6-13-18.6-27.2-36.4-42.6-53.1 3.9-3.7 7.7-7.2 11.7-10.7zM167.2 307.5c5.1 8.7 10.3 17.4 15.8 25.9-15.6-1.7-31.1-4.2-46.4-7.5 4.4-14.4 9.9-29.3 16.3-44.5 4.6 8.8 9.3 17.5 14.3 26.1zM136.9 187.2c14.4-3.2 29.7-5.8 45.6-7.8-5.3 8.3-10.5 16.8-15.4 25.4-4.9 8.5-9.7 17.2-14.2 26-6.3-14.9-11.6-29.5-16-43.6zm27.4 68.9c6.6-13.8 13.8-27.3 21.4-40.6s15.8-26.2 24.4-38.9c15-1.1 30.3-1.7 45.9-1.7s31 .6 45.9 1.7c8.5 12.6 16.6 25.5 24.3 38.7s14.9 26.7 21.7 40.4c-6.7 13.8-13.9 27.4-21.6 40.8-7.6 13.3-15.7 26.2-24.2 39-14.9 1.1-30.4 1.6-46.1 1.6s-30.9-.5-45.6-1.4c-8.7-12.7-16.9-25.7-24.6-39s-14.8-26.8-21.5-40.6zm180.6 51.2c5.1-8.8 9.9-17.7 14.6-26.7 6.4 14.5 12 29.2 16.9 44.3-15.5 3.5-31.2 6.2-47 8 5.4-8.4 10.5-17 15.5-25.6zm14.4-76.5c-4.7-8.8-9.5-17.6-14.5-26.2-4.9-8.5-10-16.9-15.3-25.2 16.1 2 31.5 4.7 45.9 8-4.6 14.8-10 29.2-16.1 43.4zM256.2 118.3c10.5 11.4 20.4 23.4 29.6 35.8-19.8-.9-39.7-.9-59.5 0 9.8-12.9 19.9-24.9 29.9-35.8zM140.2 57c16.8-9.8 54.1 4.2 93.4 39 2.5 2.2 5 4.6 7.6 7-15.5 16.7-29.8 34.5-42.9 53.1-22.6 2-45 5.5-67.2 10.4-1.3-5.1-2.4-10.3-3.5-15.5-9.4-48.4-3.2-84.9 12.6-94zM115.7 320.6c-4.2-1.2-8.3-2.5-12.4-3.9-21.3-6.7-45.5-17.3-63-31.2-10.1-7-16.9-17.8-18.8-29.9 0-18.3 31.6-41.7 77.2-57.6 5.7-2 11.5-3.8 17.3-5.5 6.8 21.7 15 43 24.5 63.6-9.6 20.9-17.9 42.5-24.8 64.5zm116.6 98c-16.5 15.1-35.6 27.1-56.4 35.3-11.1 5.3-23.9 5.8-35.3 1.3-15.9-9.2-22.5-44.5-13.5-92 1.1-5.6 2.3-11.2 3.7-16.7 22.4 4.8 45 8.1 67.9 9.8 13.2 18.7 27.7 36.6 43.2 53.4-3.2 3.1-6.4 6.1-9.6 8.9zm24.5-24.3c-10.2-11-20.4-23.2-30.3-36.3 9.6 .4 19.5 .6 29.5 .6 10.3 0 20.4-.2 30.4-.7-9.2 12.7-19.1 24.8-29.6 36.4zm130.7 30c-.9 12.2-6.9 23.6-16.5 31.3-15.9 9.2-49.8-2.8-86.4-34.2-4.2-3.6-8.4-7.5-12.7-11.5 15.3-16.9 29.4-34.8 42.2-53.6 22.9-1.9 45.7-5.4 68.2-10.5 1 4.1 1.9 8.2 2.7 12.2 4.9 21.6 5.7 44.1 2.5 66.3zm18.2-107.5c-2.8 .9-5.6 1.8-8.5 2.6-7-21.8-15.6-43.1-25.5-63.8 9.6-20.4 17.7-41.4 24.5-62.9 5.2 1.5 10.2 3.1 15 4.7 46.6 16 79.3 39.8 79.3 58 0 19.6-34.9 44.9-84.8 61.4zM256 301.8a45.8 45.8 0 1 0 0-91.6 45.8 45.8 0 1 0 0 91.6z"]
}, Xp = {
  icon: [512, 512, [], "f19a", "M61.7 169.4l101.5 278c-71-34.4-119.9-107.2-119.9-191.4 0-30.9 6.6-60.1 18.4-86.6zm337.9 75.9c0-26.3-9.4-44.5-17.5-58.7-10.8-17.5-20.9-32.4-20.9-49.9 0-19.6 14.8-37.8 35.7-37.8 .9 0 1.8 .1 2.8 .2-37.9-34.7-88.3-55.9-143.7-55.9-74.3 0-139.7 38.1-177.8 95.9 5 .2 9.7 .3 13.7 .3 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l77.5 230.4 46.6-139.6-33.1-90.8c-11.5-.7-22.3-2-22.3-2-11.5-.7-10.1-18.2 1.3-17.5 0 0 35.1 2.7 56 2.7 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l76.9 228.7 21.2-70.9c9-29.4 16-50.5 16-68.7zM259.7 274.6L195.9 460.1c19.1 5.6 39.2 8.7 60.1 8.7 24.8 0 48.5-4.3 70.6-12.1-.6-.9-1.1-1.9-1.5-2.9L259.7 274.6zm183-120.7c.9 6.8 1.4 14 1.4 21.9 0 21.6-4 45.8-16.2 76.2l-65 187.9c63.3-36.9 105.8-105.4 105.8-183.9 0-37-9.4-71.8-26-102.1zM8 256a248 248 0 1 1 496 0 248 248 0 1 1 -496 0zm484.6 0a236.6 236.6 0 1 0 -473.2 0 236.6 236.6 0 1 0 473.2 0z"]
}, Zp = {
  icon: [448, 512, [], "f17c", "M220.9 123.3c1 .5 1.8 1.7 3 1.7 1.1 0 2.8-.4 2.9-1.5 .2-1.4-1.9-2.3-3.2-2.9-1.7-.7-3.9-1-5.5-.1-.4 .2-.8 .7-.6 1.1 .3 1.3 2.3 1.1 3.4 1.7zM199 125c1.2 0 2-1.2 3-1.7 1.1-.6 3.1-.4 3.5-1.6 .2-.4-.2-.9-.6-1.1-1.6-.9-3.8-.6-5.5 .1-1.3 .6-3.4 1.5-3.2 2.9 .1 1 1.8 1.5 2.8 1.4zM420 403.8c-3.6-4-5.3-11.6-7.2-19.7-1.8-8.1-3.9-16.8-10.5-22.4-1.3-1.1-2.6-2.1-4-2.9-1.3-.8-2.7-1.5-4.1-2 9.2-27.3 5.6-54.5-3.7-79.1-11.4-30.1-31.3-56.4-46.5-74.4-17.1-21.5-33.7-41.9-33.4-72 .5-45.9 5.1-131.2-75.8-131.3-102.4-.2-76.8 103.4-77.9 135.2-1.7 23.4-6.4 41.8-22.5 64.7-18.9 22.5-45.5 58.8-58.1 96.7-6 17.9-8.8 36.1-6.2 53.3-6.5 5.8-11.4 14.7-16.6 20.2-4.2 4.3-10.3 5.9-17 8.3s-14 6-18.5 14.5c-2.1 3.9-2.8 8.1-2.8 12.4 0 3.9 .6 7.9 1.2 11.8 1.2 8.1 2.5 15.7 .8 20.8-5.2 14.4-5.9 24.4-2.2 31.7 3.8 7.3 11.4 10.5 20.1 12.3 17.3 3.6 40.8 2.7 59.3 12.5 19.8 10.4 39.9 14.1 55.9 10.4 11.6-2.6 21.1-9.6 25.9-20.2 12.5-.1 26.3-5.4 48.3-6.6 14.9-1.2 33.6 5.3 55.1 4.1 .6 2.3 1.4 4.6 2.5 6.7l0 .1c8.3 16.7 23.8 24.3 40.3 23 16.6-1.3 34.1-11 48.3-27.9 13.6-16.4 36-23.2 50.9-32.2 7.4-4.5 13.4-10.1 13.9-18.3 .4-8.2-4.4-17.3-15.5-29.7zM223.8 87.3c9.8-22.2 34.2-21.8 44-.4 6.5 14.2 3.6 30.9-4.3 40.4-1.6-.8-5.9-2.6-12.6-4.9 1.1-1.2 3.1-2.7 3.9-4.6 4.8-11.8-.2-27-9.1-27.3-7.3-.5-13.9 10.8-11.8 23-4.1-2-9.4-3.5-13-4.4-1-6.9-.3-14.6 2.9-21.8zM183.1 75.8c10.1 0 20.8 14.2 19.1 33.5-3.5 1-7.1 2.5-10.2 4.6 1.2-8.9-3.3-20.1-9.6-19.6-8.4 .7-9.8 21.2-1.8 28.1 1 .8 1.9-.2-5.9 5.5-15.6-14.6-10.5-52.1 8.4-52.1zm-13.6 60.7c6.2-4.6 13.6-10 14.1-10.5 4.7-4.4 13.5-14.2 27.9-14.2 7.1 0 15.6 2.3 25.9 8.9 6.3 4.1 11.3 4.4 22.6 9.3 8.4 3.5 13.7 9.7 10.5 18.2-2.6 7.1-11 14.4-22.7 18.1-11.1 3.6-19.8 16-38.2 14.9-3.9-.2-7-1-9.6-2.1-8-3.5-12.2-10.4-20-15-8.6-4.8-13.2-10.4-14.7-15.3-1.4-4.9 0-9 4.2-12.3zm3.3 334c-2.7 35.1-43.9 34.4-75.3 18-29.9-15.8-68.6-6.5-76.5-21.9-2.4-4.7-2.4-12.7 2.6-26.4l0-.2c2.4-7.6 .6-16-.6-23.9-1.2-7.8-1.8-15 .9-20 3.5-6.7 8.5-9.1 14.8-11.3 10.3-3.7 11.8-3.4 19.6-9.9 5.5-5.7 9.5-12.9 14.3-18 5.1-5.5 10-8.1 17.7-6.9 8.1 1.2 15.1 6.8 21.9 16l19.6 35.6c9.5 19.9 43.1 48.4 41 68.9zm-1.4-25.9c-4.1-6.6-9.6-13.6-14.4-19.6 7.1 0 14.2-2.2 16.7-8.9 2.3-6.2 0-14.9-7.4-24.9-13.5-18.2-38.3-32.5-38.3-32.5-13.5-8.4-21.1-18.7-24.6-29.9s-3-23.3-.3-35.2c5.2-22.9 18.6-45.2 27.2-59.2 2.3-1.7 .8 3.2-8.7 20.8-8.5 16.1-24.4 53.3-2.6 82.4 .6-20.7 5.5-41.8 13.8-61.5 12-27.4 37.3-74.9 39.3-112.7 1.1 .8 4.6 3.2 6.2 4.1 4.6 2.7 8.1 6.7 12.6 10.3 12.4 10 28.5 9.2 42.4 1.2 6.2-3.5 11.2-7.5 15.9-9 9.9-3.1 17.8-8.6 22.3-15 7.7 30.4 25.7 74.3 37.2 95.7 6.1 11.4 18.3 35.5 23.6 64.6 3.3-.1 7 .4 10.9 1.4 13.8-35.7-11.7-74.2-23.3-84.9-4.7-4.6-4.9-6.6-2.6-6.5 12.6 11.2 29.2 33.7 35.2 59 2.8 11.6 3.3 23.7 .4 35.7 16.4 6.8 35.9 17.9 30.7 34.8-2.2-.1-3.2 0-4.2 0 3.2-10.1-3.9-17.6-22.8-26.1-19.6-8.6-36-8.6-38.3 12.5-12.1 4.2-18.3 14.7-21.4 27.3-2.8 11.2-3.6 24.7-4.4 39.9-.5 7.7-3.6 18-6.8 29-32.1 22.9-76.7 32.9-114.3 7.2zm257.4-11.5c-.9 16.8-41.2 19.9-63.2 46.5-13.2 15.7-29.4 24.4-43.6 25.5s-26.5-4.8-33.7-19.3c-4.7-11.1-2.4-23.1 1.1-36.3 3.7-14.2 9.2-28.8 9.9-40.6 .8-15.2 1.7-28.5 4.2-38.7 2.6-10.3 6.6-17.2 13.7-21.1 .3-.2 .7-.3 1-.5 .8 13.2 7.3 26.6 18.8 29.5 12.6 3.3 30.7-7.5 38.4-16.3 9-.3 15.7-.9 22.6 5.1 9.9 8.5 7.1 30.3 17.1 41.6 10.6 11.6 14 19.5 13.7 24.6zM173.4 148.7c2 1.9 4.7 4.5 8 7.1 6.6 5.2 15.8 10.6 27.3 10.6 11.6 0 22.5-5.9 31.8-10.8 4.9-2.6 10.9-7 14.8-10.4s5.9-6.3 3.1-6.6-2.6 2.6-6 5.1c-4.4 3.2-9.7 7.4-13.9 9.8-7.4 4.2-19.5 10.2-29.9 10.2s-18.7-4.8-24.9-9.7c-3.1-2.5-5.7-5-7.7-6.9-1.5-1.4-1.9-4.6-4.3-4.9-1.4-.1-1.8 3.7 1.7 6.5z"]
}, Yp = {
  icon: [384, 512, [], "f799", "M14 95.8C14 42.9 56.9 0 109.8 0L274.2 0c52.9 0 95.8 42.9 95.8 95.8 0 33.5-17.2 63-43.2 80.1 26 17.1 43.2 46.6 43.2 80.1 0 52.9-42.9 95.8-95.8 95.8l-2.1 0c-24.8 0-47.4-9.4-64.4-24.9l0 88.3c0 53.6-44 96.8-97.4 96.8-52.8 0-96.3-42.8-96.3-95.8 0-33.5 17.2-63 43.2-80.1-26-17.1-43.2-46.6-43.2-80.1s17.2-63 43.2-80.1C31.2 158.8 14 129.3 14 95.8zm162.3 95.8l-66.5 0c-35.6 0-64.4 28.8-64.4 64.4 0 35.4 28.6 64.2 64 64.4l66.9 0 0-128.8zM207.7 256c0 35.6 28.8 64.4 64.4 64.4l2.1 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-2.1 0c-35.6 0-64.4 28.8-64.4 64.4zm-97.9 95.8l-.4 0c-35.4 .2-64 29-64 64.4s29.2 64.4 64.9 64.4c36.3 0 66-29.4 66-65.5l0-63.4-66.5 0zm0-320.4c-35.6 0-64.4 28.8-64.4 64.4s28.8 64.4 64.4 64.4l66.5 0 0-128.8-66.5 0zm97.9 128.8l66.5 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-66.5 0 0 128.8z"]
}, Jp = {
  icon: [512, 512, [], "f7bc", "M341.5 285.6c33.7 0 82.3-6.9 82.3-47 .2-6.7 .9-1.8-20.9-96.2-4.6-19.1-8.7-27.8-42.3-44.6-26.1-13.3-82.9-35.4-99.7-35.4-15.7 0-20.2 20.2-38.9 20.2-18 0-31.3-15.1-48.1-15.1-16.1 0-26.7 11-34.8 33.6-27.5 77.6-26.3 74.3-26.1 78.3 0 24.8 97.6 106.1 228.5 106.1zM429 254.8c4.7 22 4.7 24.3 4.7 27.2 0 37.7-42.3 58.6-98 58.6-125.7 .1-235.9-73.6-235.9-122.3 0-6.8 1.4-13.5 4.1-19.7-45.2 2.3-103.8 10.3-103.8 62 0 84.7 200.6 189 359.5 189 121.8 0 152.5-55.1 152.5-98.6 0-34.2-29.6-73-82.9-96.2z"]
}, Qp = {
  icon: [448, 512, [], "f3e2", "M439.8 200.5c-7.7-30.9-22.3-54.2-53.4-54.2l-40.1 0 0 47.4c0 36.8-31.2 67.8-66.8 67.8l-106.8 0c-29.2 0-53.4 25-53.4 54.3l0 101.8c0 29 25.2 46 53.4 54.3 33.8 9.9 66.3 11.7 106.8 0 26.9-7.8 53.4-23.5 53.4-54.3l0-40.7-106.7 0 0-13.6 160.2 0c31.1 0 42.6-21.7 53.4-54.2 11.2-33.5 10.7-65.7 0-108.6zM286.2 444.7a20.4 20.4 0 1 1 0-40.7 20.4 20.4 0 1 1 0 40.7zM167.8 248.1l106.8 0c29.7 0 53.4-24.5 53.4-54.3l0-101.9c0-29-24.4-50.7-53.4-55.6-35.8-5.9-74.7-5.6-106.8 .1-45.2 8-53.4 24.7-53.4 55.6l0 40.7 106.9 0 0 13.6-147 0c-31.1 0-58.3 18.7-66.8 54.2-9.8 40.7-10.2 66.1 0 108.6 7.6 31.6 25.7 54.2 56.8 54.2l36.7 0 0-48.8c0-35.3 30.5-66.4 66.8-66.4zM161.2 64.7a20.4 20.4 0 1 1 0 40.8 20.4 20.4 0 1 1 0-40.8z"]
}, e3 = {
  icon: [512, 512, [], "e7d9", "M94.9 100.2c14.9 12.1 20.5 11.2 48.6 9.3L407.8 93.6c5.6 0 .9-5.6-.9-6.5L362.9 55.4c-8.4-6.5-19.6-14-41.1-12.1L65.9 61.9c-9.3 .9-11.2 5.6-7.5 9.3l36.4 28.9zm15.9 61.6l0 278.1c0 14.9 7.5 20.5 24.3 19.6l290.5-16.8c16.8-.9 18.7-11.2 18.7-23.3l0-276.2c0-12.1-4.7-18.7-15-17.7L125.7 143.1c-11.2 .9-14.9 6.5-14.9 18.7zm286.7 14.9c1.9 8.4 0 16.8-8.4 17.8l-14 2.8 0 205.3c-12.2 6.5-23.4 10.3-32.7 10.3-15 0-18.7-4.7-29.9-18.7l-91.5-143.7 0 139 29 6.5s0 16.8-23.4 16.8l-64.4 3.7c-1.9-3.7 0-13.1 6.5-14.9l16.8-4.7 0-183.8-23.3-1.9c-1.9-8.4 2.8-20.5 15.9-21.5l69.1-4.7 95.3 145.6 0-128.8-24.3-2.8c-1.9-10.3 5.6-17.7 14.9-18.7l64.5-3.8zM44.4 36.7L310.6 17.1c32.7-2.8 41.1-.9 61.6 14l85 59.7c14 10.3 18.7 13.1 18.7 24.3l0 327.6c0 20.5-7.5 32.7-33.6 34.5L133.2 495.8c-19.6 .9-29-1.9-39.2-14.9L31.4 399.7c-11.2-14.9-15.9-26.1-15.9-39.2l0-291.2c0-16.8 7.5-30.8 28.9-32.7z"]
}, t3 = {
  icon: [640, 512, [], "f83b", "M249.4 245.6l-26.4 0c.7-5.2 3.3-14.1 13.6-14.1 6.8 0 12 3.8 12.7 14.1zM386 231.8c-.5 0-14.1-1.8-14.1 20s13.6 20 14.1 20c13 0 14.1-13.5 14.1-20 0-21.8-13.7-20-14.1-20zM142.8 255.5c-1.1 .9-2 2-2.5 3.2s-.8 2.7-.7 4c0 4.8 2.1 6.1 3.3 7 4.7 3.7 15.1 2.1 20.9 1l0-16.9c-5.3-1.1-16.7-2-20.9 1.6zM640.5 232c0 87.6-80 154.4-165.4 136.4-18.4 33-70.7 70.8-132.2 41.6-41.2 96-177.9 92.2-213.8-5.2-119.7 23.9-178.8-138.4-75.3-199.3-34.8-79.4 22.6-173.6 114.3-173.6 19.1 0 37.9 4.4 55 12.9s32 20.7 43.6 35.8c20.7-21.4 49.4-34.8 81.1-34.8 42.3 0 79 23.5 98.8 58.6 92.8-40.7 193.8 28.2 193.8 127.5zM120.9 263.8c0-11.8-11.7-15.2-17.9-17.2-5.3-2.1-13.4-3.5-13.4-8.9 0-9.5 17-6.7 25.2-2.1 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-12.3-7.6-40.7-8.5-40.7 12.7 0 12.5 11.5 15.4 17.9 17.2 4.7 1.6 13.2 3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.3-.5-.2-1.4-.7-1.6 .7l-2.4 7.5c-.5 .9 .2 1.2 .2 1.4 1.8 1.4 10.3 6.6 22.8 6.6 13.2 0 21.4-7.1 21.4-18.1l0 0zm32-42.6c-10.1 0-18.7 3.2-21.4 5.2-.1 .1-.2 .2-.3 .3s-.1 .2-.1 .4 0 .3 0 .4 .1 .3 .2 .4l2.6 7.1c.1 .2 .2 .5 .5 .6s.5 .2 .7 .1c.6 0 6.8-4 16.9-4 4 0 7.1 .7 9.2 2.4 3.6 2.8 3.1 8.3 3.1 10.6-4.8-.3-19.1-3.4-29.4 3.8-2.3 1.6-4.3 3.8-5.5 6.3s-1.9 5.4-1.8 8.2c0 5.9 1.5 10.4 6.6 14.4 12.2 8.2 36.3 2 38.1 1.4 1.6-.3 3.5-.7 3.5-1.9l0-33.9c0-4.6 .3-21.6-22.8-21.6l0 .1zm46.6-21c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.8 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 79c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.9 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l-.1-79zm55.7 28.9c-2.1-2.3-6.8-7.5-17.6-7.5-3.5 0-14.2 .2-20.7 8.9-6.4 7.6-6.6 18.1-6.6 21.4 0 3.1 .2 14.3 7.1 21.2 2.6 2.9 9.1 8.2 22.8 8.2 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.3-6.8c-.1-.3-.3-.5-.6-.6s-.5-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.8-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.3 0 2.1-14.7-6.1-24.2l0 0zm36.7 52.7c13.2 0 21.4-7.1 21.4-18.1 0-11.8-11.7-15.2-17.9-17.2-4.1-1.7-13.4-3.4-13.4-8.9 0-3.8 3.3-6.4 8.5-6.4 5.8 .1 11.5 1.6 16.7 4.2 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-7.9-4.9-16.7-4.9-20.2-4.9-12 0-20.5 7.3-20.5 17.6 0 12.5 11.5 15.4 17.9 17.2 6.1 2 13.2 3.3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.4-.1-.1-.3-.2-.5-.2s-.4 0-.5 .1-.3 .2-.4 .3-.2 .3-.2 .5l-2.3 7.5c-.5 .9 .2 1.2 .2 1.4 1.7 1.4 10.3 6.6 22.8 6.6l0 0zM357.6 224c0-.7-.2-1.2-1.2-1.2l-11.8 0c0-.1 .9-8.9 4.5-12.5 4.2-4.2 11.8-1.6 12-1.6 1.2 .5 1.4 0 1.6-.5l2.8-7.8c.7-.9 0-1.2-.2-1.4-5.1-2-17.4-2.9-24.5 4.2-5.5 5.5-7 13.9-8 19.5l-8.5 0c-.3 0-.6 .2-.8 .4s-.3 .5-.4 .8l-1.4 7.8c0 .7 .2 1.2 1.2 1.2l8.2 0c-8.5 47.9-8.7 50.2-10.3 55.5-1.1 3.6-3.3 6.9-5.9 7.8-.1 0-3.9 1.7-9.6-.2 0 0-.9-.5-1.4 .7-.2 .7-2.6 6.8-2.8 7.5s0 1.4 .5 1.4c5.1 2 13 1.8 17.9 0 6.3-2.3 9.7-7.9 11.5-12.9 2.8-7.7 2.8-9.8 11.8-59.7l12.2 0c.3 0 .6-.2 .8-.4s.3-.5 .4-.8l1.4-7.8zM411 240c-.6-1.7-5.1-18.1-25.2-18.1-15.2 0-23 10-25.2 18.1-1 3-3.2 14 0 23.5 .1 .3 4.4 18.1 25.2 18.1 15 0 22.9-9.6 25.2-18.1 3.2-9.6 1-20.5 0-23.5zm45.4-16.7c-5-1.7-16.6-1.9-22.1 5.4l0-4.5c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.4 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 55.3c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.6 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l0-27.8c0-2.9 .1-11.4 4.5-15.1 4.9-4.9 12-3.4 13.4-3.1 .3 0 .6-.1 .8-.3s.4-.4 .6-.7c1.2-2.6 2.2-5.3 3.1-8 .1-.3 .1-.5 0-.8s-.3-.5-.5-.6l0 0zm46.8 54.1l-2.1-7.3c-.5-1.2-1.4-.7-1.4-.7-4.2 1.8-10.1 1.9-11.3 1.9-4.6 0-17.2-1.1-17.2-19.8 0-6.2 1.8-19.8 16.5-19.8 3.9-.1 7.8 .5 11.5 1.6 0 0 .9 .5 1.2-.7 .9-2.6 1.6-4.5 2.6-7.5 .2-.9-.5-1.2-.7-1.2-11.6-3.9-22.3-2.5-27.8 0-1.6 .7-16.2 6.5-16.2 27.5 0 2.9-.6 30.1 28.9 30.1 5.3 0 10.6-1 15.5-2.8 .2-.2 .4-.4 .5-.6s.1-.5 0-.8l0 0zm53.9-39.5c-.8-3-5.4-16.2-22.3-16.2-16 0-23.5 10.1-25.6 18.6-1.2 3.8-1.7 7.8-1.7 11.8 0 25.9 18.8 29.4 29.9 29.4 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.4-6.8c-.1-.3-.3-.5-.6-.6s-.6-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.9-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.2 0 .9-7.1-1.4-15.5l0 0zm-23.3-6.4c-10.3 0-13 9-13.6 14.1l26.4 0c-.9-11.9-7.6-14.1-12.7-14.1l0 0z"]
}, n3 = {
  icon: [512, 512, [], "e07a", "M508.5 249.8l-21.8-13.5c-.2-2-.3-3.9-.5-5.9l18.7-17.5c.9-.9 1.6-1.9 2-3.1s.5-2.5 .2-3.7-.8-2.4-1.6-3.3-1.8-1.7-3-2.1l-24-9c-.5-1.9-1.1-3.8-1.7-5.6l15-20.8c.7-1 1.2-2.2 1.3-3.4s0-2.5-.5-3.7-1.2-2.2-2.2-2.9-2.1-1.3-3.4-1.5l-25.4-4.2c-.9-1.7-1.8-3.4-2.7-5.2l10.7-23.4c.5-1.1 .7-2.4 .6-3.6s-.5-2.4-1.2-3.5-1.6-1.9-2.8-2.5-2.4-.8-3.6-.8l-25.8 .9c-1.2-1.5-2.4-2.9-3.6-4.4L439 81.8c.3-1.2 .3-2.5-.1-3.7s-1-2.3-1.9-3.2-2-1.5-3.2-1.9-2.5-.4-3.7-.1L405 78.9c-1.4-1.2-2.9-2.4-4.4-3.6l.9-25.8c.1-1.3-.2-2.5-.8-3.6s-1.4-2.1-2.5-2.8-2.2-1.1-3.5-1.2-2.5 .1-3.7 .6L367.7 53.2c-1.7-.9-3.4-1.8-5.1-2.7l-4.2-25.4c-.2-1.2-.7-2.4-1.5-3.4s-1.8-1.7-2.9-2.2-2.4-.7-3.7-.5-2.4 .6-3.4 1.3L326 35.3c-1.9-.6-3.8-1.1-5.6-1.7l-9-24c-.4-1.2-1.2-2.2-2.1-3s-2.1-1.4-3.3-1.6-2.5-.2-3.7 .2-2.3 1.1-3.1 2L281.6 25.9c-2-.2-3.9-.4-5.9-.5L262.3 3.5c-.7-1.1-1.6-1.9-2.7-2.6s-2.3-.9-3.6-.9-2.5 .3-3.6 .9-2 1.5-2.7 2.6L236.2 25.3c-2 .2-3.9 .3-5.9 .6L212.9 7.1c-.9-.9-1.9-1.6-3.1-2s-2.5-.5-3.7-.2-2.4 .8-3.3 1.6-1.7 1.8-2.1 3l-9 24c-1.9 .6-3.8 1.1-5.7 1.7l-20.8-15c-1-.7-2.2-1.2-3.4-1.3s-2.5 0-3.7 .5-2.2 1.2-2.9 2.2-1.3 2.1-1.5 3.4l-4.2 25.4c-1.7 .9-3.4 1.8-5.2 2.7L120.9 42.6c-1.1-.5-2.4-.7-3.7-.6s-2.5 .5-3.5 1.2-1.9 1.7-2.5 2.8-.8 2.4-.8 3.6l.9 25.8c-1.5 1.2-3 2.4-4.4 3.6L81.8 73c-1.2-.3-2.5-.3-3.7 .1s-2.3 1-3.2 1.9-1.5 2-1.9 3.2-.4 2.5-.1 3.7L78.9 107c-1.2 1.4-2.4 2.9-3.6 4.4l-25.8-.9c-1.3 0-2.5 .2-3.6 .8s-2.1 1.4-2.8 2.4-1.1 2.2-1.2 3.5 .1 2.5 .6 3.6l10.7 23.4c-.9 1.7-1.8 3.4-2.7 5.2l-25.4 4.1c-1.2 .2-2.4 .7-3.4 1.5s-1.7 1.8-2.2 2.9-.7 2.4-.5 3.7 .6 2.4 1.3 3.4l15 20.8c-.6 1.9-1.1 3.8-1.7 5.7l-24 9c-1.2 .4-2.2 1.2-3 2.1s-1.4 2.1-1.6 3.3-.2 2.5 .2 3.7 1.1 2.3 2 3.1l18.7 17.5c-.2 2-.4 3.9-.6 5.9L3.5 249.8c-1.1 .7-1.9 1.6-2.6 2.7s-.9 2.3-.9 3.6 .3 2.5 .9 3.6 1.5 2 2.6 2.7l21.8 13.5c.2 2 .3 3.9 .6 5.9L7.1 299.1c-.9 .9-1.6 1.9-2 3.1s-.5 2.5-.2 3.7 .8 2.4 1.6 3.3 1.8 1.7 3 2.1l24 9c.6 1.9 1.1 3.8 1.7 5.6l-15 20.8c-.7 1-1.2 2.2-1.3 3.4s0 2.5 .5 3.7 1.2 2.2 2.2 2.9 2.1 1.3 3.4 1.5l25.4 4.2c.9 1.7 1.8 3.4 2.7 5.1L42.6 391.1c-.5 1.1-.7 2.4-.6 3.6s.5 2.5 1.2 3.5c.7 1.1 1.6 1.9 2.7 2.5s2.4 .8 3.6 .8l25.8-.9c1.2 1.5 2.4 2.9 3.6 4.4L73 430.2c-.3 1.2-.3 2.5 .1 3.7s1 2.3 1.9 3.2 2 1.5 3.2 1.9 2.5 .4 3.7 .1l25.2-5.9c1.5 1.2 2.9 2.4 4.4 3.6l-.9 25.8c0 1.3 .2 2.5 .8 3.6s1.4 2.1 2.5 2.8 2.2 1.1 3.5 1.2 2.5-.1 3.6-.6l23.4-10.7c1.7 .9 3.4 1.8 5.1 2.7l4.2 25.4c.2 1.2 .7 2.4 1.5 3.4s1.8 1.8 2.9 2.2 2.4 .7 3.7 .5 2.4-.6 3.4-1.3l20.8-15c1.9 .6 3.8 1.1 5.6 1.7l9 24c.4 1.2 1.2 2.2 2.1 3s2.1 1.4 3.3 1.6 2.5 .2 3.7-.2 2.3-1.1 3.1-2l17.5-18.7c2 .2 3.9 .4 5.9 .6l13.5 21.8c.7 1.1 1.6 1.9 2.7 2.6s2.3 .9 3.6 .9 2.5-.3 3.6-.9 2-1.5 2.7-2.6l13.5-21.8c2-.2 3.9-.3 5.9-.6l17.5 18.7c.9 .9 1.9 1.6 3.1 2s2.5 .5 3.7 .2 2.4-.8 3.3-1.6 1.7-1.8 2.1-3l9-24c1.9-.6 3.8-1.1 5.6-1.7l20.8 15c1 .7 2.2 1.2 3.4 1.3s2.5 0 3.7-.5 2.2-1.2 2.9-2.2 1.3-2.1 1.5-3.4l4.2-25.4c1.7-.9 3.4-1.8 5.1-2.7l23.4 10.7c1.1 .5 2.4 .7 3.6 .6s2.4-.5 3.5-1.2 1.9-1.6 2.5-2.8 .8-2.4 .8-3.6l-.9-25.8c1.5-1.2 2.9-2.4 4.4-3.6l25.2 5.9c1.2 .3 2.5 .3 3.7-.1s2.3-1 3.2-1.9 1.5-2 1.9-3.2 .4-2.5 .1-3.7L433.1 405c1.2-1.4 2.4-2.9 3.6-4.4l25.8 .9c1.3 .1 2.5-.2 3.6-.8s2.1-1.4 2.8-2.5c.7-1 1.1-2.2 1.2-3.5s-.1-2.5-.6-3.6l-10.7-23.4c.9-1.7 1.8-3.4 2.7-5.1l25.4-4.2c1.2-.2 2.4-.7 3.4-1.5s1.8-1.8 2.2-2.9 .7-2.4 .5-3.7-.6-2.4-1.3-3.4l-15-20.8c.6-1.9 1.1-3.8 1.7-5.6l24-9c1.2-.4 2.2-1.2 3-2.1s1.4-2.1 1.6-3.3 .2-2.5-.2-3.7-1.1-2.3-2-3.1l-18.7-17.5c.2-1.9 .4-3.9 .6-5.9l21.8-13.5c1.1-.7 1.9-1.6 2.6-2.7s.9-2.3 .9-3.6-.3-2.5-.9-3.6-1.5-2-2.6-2.7l0 0zm-151 129.1c-3.6-.8-7.4-.1-10.5 1.9s-5.3 5.2-6 8.8l-7.6 35.7c-24.6 11.1-51.3 16.8-78.3 16.7s-53.6-6.1-78.1-17.4l-7.6-35.7c-.4-1.8-1.1-3.5-2.1-5s-2.4-2.8-3.9-3.8-3.2-1.7-5-2-3.6-.3-5.4 .1l-31.5 6.8c-5.8-6-11.3-12.5-16.3-19.2l153.2 0c1.7 0 2.9-.3 2.9-1.9l0-54.2c0-1.6-1.2-1.9-2.9-1.9l-44.8 0 0-34.4 48.5 0c4.4 0 23.7 1.3 29.8 25.9 1.9 7.5 6.2 32.1 9.1 40 2.9 8.8 14.6 26.5 27.1 26.5l79 0c-5.3 7.1-11.1 13.8-17.3 20.1l-32.1-6.9zm25.8 34.5c0 3-.9 6-2.6 8.5s-4 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .8-8.8 3.1-5.2 5.6-6.9 5.4-2.6 8.5-2.6l.4 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zm-225.6-.7c0 3-.9 6-2.6 8.5s-4.1 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .9-8.8 3.1-5.2 5.6-6.8 5.4-2.6 8.5-2.6l.5 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zM69.6 234.2l32.8-14.6c1.7-.7 3.2-1.8 4.4-3.1s2.2-2.9 2.9-4.6 1-3.5 .9-5.3-.5-3.6-1.2-5.3l-6.8-15.2 26.6 0 0 119.7-53.6 0c-6.6-23.2-8.7-47.6-6.1-71.6zM58.3 198.1c0-2 .4-4 1.2-5.8s1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.5 0c3 .1 5.9 1 8.3 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4.1-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4l0 0zm155.2 24.5l0-35.3 63.3 0c3.3 0 23.1 3.8 23.1 18.6 0 12.3-15.2 16.7-27.7 16.7l-58.7 0zM399 306.7c-9.8 1.1-20.6-4.1-22-10.1-5.8-32.5-15.4-39.4-30.6-51.4 18.9-12 38.5-29.6 38.5-53.3 0-25.5-17.5-41.6-29.4-49.5-16.8-11-35.3-13.2-40.3-13.2l-198.9 0c27.5-30.7 64.4-51.5 104.9-59.2l23.5 24.6c1.3 1.3 2.8 2.4 4.4 3.1s3.5 1.1 5.3 1.2 3.6-.3 5.3-.9 3.2-1.7 4.6-2.9l26.3-25c26.8 5 52.1 15.8 74.3 31.6s40.6 36.2 54.1 59.9l-18 40.6c-1.5 3.4-1.5 7.2-.2 10.6s3.9 6.2 7.3 7.7l34.6 15.3c1.1 10.8 1.2 21.7 .4 32.5l-19.3 0c-1.9 0-2.7 1.3-2.7 3.1l0 8.8c0 20.8-11.7 25.3-22 26.5zM240 60.2c0-4 1.6-7.9 4.5-10.7s6.7-4.5 10.7-4.5l.4 0c3 .1 5.9 1 8.4 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4zM436.8 214c-2 0-4-.4-5.8-1.2s-3.5-1.9-4.9-3.3-2.5-3.1-3.3-4.9-1.2-3.8-1.2-5.8 .4-4 1.2-5.8 1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.4 0c4 .1 7.9 1.7 10.7 4.6s4.4 6.8 4.3 10.8-1.7 7.9-4.6 10.7-6.8 4.4-10.8 4.3z"]
}, o3 = {
  icon: [640, 512, [], "f457", "M320 104.5c171.4 0 303.2 72.2 303.2 151.5S491.3 407.5 320 407.5C148.6 407.5 16.8 335.3 16.8 256S148.7 104.5 320 104.5zm0-16.8C143.3 87.7 0 163 0 256S143.3 424.3 320 424.3 640 349 640 256 496.7 87.7 320 87.7zM218.2 242.5c-7.9 40.5-35.8 36.3-70.1 36.3l13.7-70.6c38 0 63.8-4.1 56.4 34.3zM97.4 350.3l36.7 0 8.7-44.8c41.1 0 66.6 3 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.7 168.7zM283.1 136.7l36.5 0-8.7 44.8c31.5 0 60.7-2.3 74.8 10.7 14.8 13.6 7.7 31-8.3 113.1l-37 0c15.4-79.4 18.3-86 12.7-92-5.4-5.8-17.7-4.6-47.4-4.6l-18.8 96.6-36.5 0 32.7-168.6zM505 242.5c-8 41.1-36.7 36.3-70.1 36.3l13.7-70.6c38.2 0 63.8-4.1 56.4 34.3zM384.2 350.3l36.8 0 8.7-44.8c43.2 0 67.1 2.5 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.8 168.7z"]
}, s3 = {
  icon: [448, 512, [], "f3d3", "M224.5 508c-6.7 0-13.5-1.8-19.4-5.2l-61.7-36.5c-9.2-5.2-4.7-7-1.7-8 12.3-4.3 14.8-5.2 27.9-12.7 1.4-.8 3.2-.5 4.6 .4l47.4 28.1c1.7 1 4.1 1 5.7 0L412 367.5c1.7-1 2.8-3 2.8-5l0-213.2c0-2.1-1.1-4-2.9-5.1L227.3 37.7c-1.7-1-4-1-5.7 0L37.1 144.3c-1.8 1-2.9 3-2.9 5.1l0 213.1c0 2 1.1 4 2.9 4.9l50.6 29.2c27.5 13.7 44.3-2.4 44.3-18.7l0-210.4c0-3 2.4-5.3 5.4-5.3l23.4 0c2.9 0 5.4 2.3 5.4 5.3l0 210.5c0 36.6-20 57.6-54.7 57.6-10.7 0-19.1 0-42.5-11.6L20.6 396.1c-12-6.9-19.4-19.8-19.4-33.7l0-213.1c0-13.8 7.4-26.8 19.4-33.7L205.1 9c11.7-6.6 27.2-6.6 38.8 0L428.6 115.7c12 6.9 19.4 19.8 19.4 33.7l0 213.1c0 13.8-7.4 26.7-19.4 33.7L243.9 502.8c-5.9 3.4-12.6 5.2-19.4 5.2zM373.6 297.9c0-39.9-27-50.5-83.7-58-57.4-7.6-63.2-11.5-63.2-24.9 0-11.1 4.9-25.9 47.4-25.9 37.9 0 51.9 8.2 57.7 33.8 .5 2.4 2.7 4.2 5.2 4.2l24 0c1.5 0 2.9-.6 3.9-1.7s1.5-2.6 1.4-4.1c-3.7-44.1-33-64.6-92.2-64.6-52.7 0-84.1 22.2-84.1 59.5 0 40.4 31.3 51.6 81.8 56.6 60.5 5.9 65.2 14.8 65.2 26.7 0 20.6-16.6 29.4-55.5 29.4-48.9 0-59.6-12.3-63.2-36.6-.4-2.6-2.6-4.5-5.3-4.5l-23.9 0c-3 0-5.3 2.4-5.3 5.3 0 31.1 16.9 68.2 97.8 68.2 58.4-.1 92-23.2 92-63.4z"]
}, a3 = {
  icon: [640, 512, [], "e40f", "M400.1 194.8c-10.9 2.8-19.9 4.3-29.1 7.6-7.3 1.9-14.7 3.9-23.2 6.1l-.6 .1c-4.2 1.2-4.6 1.3-8.5-3.2-4.7-5.3-8.1-8.7-14.6-11.9-19.7-9.6-38.7-6.8-56.4 4.7-21.2 13.7-32.1 34-31.8 59.2 .3 25 17.4 45.5 41.2 48.9 22 2.8 39.8-4.6 53.8-20.5 2.1-2.6 4-5.3 6.1-8.3 .8-1 1.5-2.1 2.3-3.3l-60.1 0c-6.5 0-8.1-4-5.9-9.3 4-9.7 11.5-25.9 15.9-34 .9-1.8 3.1-5.8 6.9-5.8l101.1 0c4.5-13.4 11.8-26.9 21.6-39.7 22.7-29.9 49.3-45.5 87.2-52 31.8-5.6 61.7-2.5 88.9 15.9 24.6 16.8 39.8 39.6 43.9 69.5 5.3 42.1-6.9 76.3-36.7 105.6-19.7 20.9-44.9 34-73.9 39.9-5.6 1-11.1 1.5-16.5 2-2.9 .2-5.7 .5-8.5 .8-28.3-.6-54.2-8.7-76-27.4-15.3-13.3-25.9-29.6-31.1-48.5-3.7 7.3-8 14.4-14 21.1-21.6 29.6-50.9 48-87.9 52.9-30.6 4.1-58.9-1.8-83.9-20.5-23-17.5-36.1-40.5-39.5-69.2-4.1-34 5.9-65.4 26.4-91.3 22.2-29 51.5-47.4 87.3-53.9 29.3-6.2 57.3-1.9 82.6 15.3 16.5 10.9 28.3 25.8 36.1 43.9 1.9 2.8 .6 4.4-3.1 5.3zM48.3 200.4c-1.3 0-1.6-.6-.9-1.6l6.6-8.4c.6-.9 2.2-1.5 3.4-1.5l111.3 0c1.2 0 1.5 .9 .9 1.8l-5.3 8.1c-.6 1-2.2 1.9-3.1 1.9l-112.8-.3zM1.2 229.1c-1.2 0-1.6-.7-.9-1.6l6.5-8.4c.6-.9 2.2-1.6 3.4-1.6l142.1 0c1.2 0 1.8 1 1.5 1.9l-2.5 7.5c-.3 1.2-1.5 1.9-2.8 1.9L1.2 229.1zm74.5 26.8c-.6 .9-.3 1.8 .9 1.8l68 .3c.9 0 2.2-.9 2.2-2.1l.6-7.5c0-1.3-.6-2.2-1.9-2.2l-62.3 0c-1.2 0-2.5 .9-3.1 1.9l-4.4 7.8zm501.5-18c-.2-2.6-.3-4.8-.7-7-5.6-30.8-34-48.3-63.6-41.4-29 6.5-47.7 24.9-54.5 54.2-5.6 24.3 6.2 48.9 28.6 58.9 17.2 7.5 34.3 6.6 50.8-1.9 24.6-13.6 38-32.7 39.6-59.5-.1-1.2-.1-2.3-.2-3.3z"]
};
const dc = "Font Awesome Free 7.3.1 by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Brand glyphs scaled and colored for identification.";
function Oe(e, t, n, o, s = "") {
  const [a, i, , , r] = o.icon;
  return { id: e, name: t, ink: n, path: r, width: a, height: i, aliases: s, brand: !0 };
}
const i3 = [
  Oe("kubernetes", "Kubernetes", "#326ce5", _p, "k8s pods cluster container"),
  Oe("docker", "Docker", "#086dd7", Hp, "container registry"),
  Oe("postgresql", "PostgreSQL", "#336791", qp, "postgres db sql database"),
  Oe("github", "GitHub", "#24292f", Op, "git repository"),
  Oe("linux", "Linux", "#22272f", Zp, "os kernel"),
  Oe("aws", "AWS", "#263651", Fp, "amazon cloud s3 ec2 lambda"),
  Oe("nextcloud", "Nextcloud", "#0082c9", Cp, "files storage cloud"),
  Oe("cloudflare", "Cloudflare", "#ec7625", bp, "cdn firewall edge"),
  Oe("gitlab", "GitLab", "#e24329", Ap, "git repository"),
  Oe("digitalocean", "DigitalOcean", "#0069ff", Pp, "droplet cloud"),
  Oe("windows", "Windows", "#0078d4", xp, "microsoft os"),
  Oe("ubuntu", "Ubuntu", "#e95420", wp, "linux os"),
  Oe("debian", "Debian", "#a80030", Rp, "linux os"),
  Oe("redhat", "Red Hat", "#ee0000", Jp, "linux os rhel"),
  Oe("android", "Android", "#238358", Kp, "mobile os"),
  Oe("apple", "Apple", "#303844", Dp, "mac ios os"),
  Oe("raspberry", "Raspberry Pi", "#bd164b", jp, "iot device"),
  Oe("chrome", "Chrome", "#246cd1", Ip, "google browser")
], r3 = [
  Oe("git", "Git", "#e34c2d", Up, "repository"),
  Oe("bitbucket", "Bitbucket", "#0052cc", Ep, "git repository"),
  Oe("jenkins", "Jenkins", "#b83934", Tp, "pipeline CI CD"),
  Oe("nodejs", "Node.js", "#337f39", s3, "javascript api runtime"),
  Oe("python", "Python", "#2f6d9d", Qp, "api worker"),
  Oe("react", "React", "#087ca8", Gp, "frontend web application"),
  Oe("vue", "Vue.js", "#248462", Sp, "frontend web application"),
  Oe("php", "PHP", "#626aa0", o3, "server"),
  Oe("java", "Java", "#dc4b26", Bp, "jvm server"),
  Oe("go", "Go", "#0087a2", a3, "golang server"),
  Oe("rust", "Rust", "#3b3634", n3, "systems"),
  Oe("npm", "npm", "#cb3837", Vp, "registry javascript")
], l3 = [
  Oe("microsoft", "Microsoft", "#176cc8", zp, "azure office 365"),
  Oe("google", "Google", "#2876d6", $p, "gcp cloud"),
  Oe("slack", "Slack", "#501949", Wp, "chat"),
  Oe("google-drive", "Google Drive", "#218958", yp, "files"),
  Oe("dropbox", "Dropbox", "#0061ff", Np, "files"),
  Oe("confluence", "Confluence", "#0052cc", Mp, "wiki"),
  Oe("notion", "Notion", "#25272b", e3, "notes"),
  Oe("figma", "Figma", "#833cce", Yp, "design"),
  Oe("salesforce", "Salesforce", "#0074a9", t3, "crm"),
  Oe("stripe", "Stripe", "#635bff", Lp, "payment"),
  Oe("wordpress", "WordPress", "#21759b", Xp, "cms"),
  Oe("openai", "OpenAI", "#121619", kp, "llm ai")
], U1 = [
  { name: f("Platforms en infrastructuur"), items: i3 },
  { name: f("Ontwikkeltools"), items: r3 },
  { name: f("Apps en diensten"), items: l3 }
], Qt = "#1768db", ui = "#087ea7", Fn = "#087d74", eo = "#7344d1", u2 = "#bf3670", d2 = "#ca4541", Qo = "#b75a10", di = "#334f74", f2 = "#24804d";
function Ce(e, t, n, o, s = "") {
  return { id: e, name: t, ink: n, path: o, width: 24, height: 24, aliases: s, brand: !1 };
}
const c3 = [
  Ce(
    "cloud",
    f("Cloud"),
    Qt,
    "M6 19a4.5 4.5 0 0 1-.7-8.94A6.8 6.8 0 0 1 18.5 9 5 5 0 1 1 18 19Z",
    "saas public private"
  ),
  Ce("api", f("API"), eo, "M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16", "rest graphql endpoint application service"),
  Ce(
    "server",
    f("Server"),
    Qt,
    "M4 3h16q1 0 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h1m-1 11h1M14 6.5h4m-4 11h4",
    "host rack compute"
  ),
  Ce("gateway", f("Gateway"), Qt, "M8 3H4v18h4m8-18h4v18h-4M2 12h14m-4-4 4 4-4 4", "ingress api proxy"),
  Ce(
    "cluster",
    f("Cluster"),
    Qt,
    "M9 3h6v6H9ZM2 15h7v6H2Zm13 0h7v6h-7ZM12 9v3m-6.5 3v-3h13v3",
    "compute pods orchestration"
  ),
  Ce(
    "container",
    f("Container"),
    ui,
    "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-5-17 9 5",
    "docker image vm"
  ),
  Ce("function", f("Functie"), eo, "M17 4q-6-4-7 4L8 17q-.8 6-6 3M5 10h10m0 4 6 6m0-6-6 6", "lambda serverless"),
  Ce("app", f("Applicatie"), Fn, "M3 4h18v16H3ZM3 9h18M6 6.5h.2M9 6.5h.2M8 13h8m-8 3h5", "web browser client"),
  Ce(
    "worker",
    f("Achtergrondtaak"),
    eo,
    "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M5.5 12a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "job worker service process"
  ),
  Ce(
    "cpu",
    f("Processor"),
    di,
    "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
    "cpu gpu compute chip"
  ),
  Ce(
    "ai",
    f("AI-model"),
    eo,
    "M10 3q0 7 8 8-8 1-8 9-1-7-8-9 7-1 8-8Zm8 0v5m-2.5-2.5h5m-1.5 10v5m-2.5-2.5h5",
    "model machine learning llm"
  ),
  Ce(
    "balance",
    f("Loadbalancer"),
    Fn,
    "M3 9h6v6H3Zm12-7h6v6h-6Zm0 14h6v6h-6ZM9 12h3m3-7h-3v14h3",
    "load balancer reverse proxy"
  )
], u3 = [
  Ce(
    "database",
    f("Database"),
    Qt,
    "M4 6a8 3.5 0 1 1 16 0A8 3.5 0 1 1 4 6ZM4 6v12a8 3.5 0 1 0 16 0V6M4 12a8 3.5 0 1 0 16 0",
    "sql mysql oracle"
  ),
  Ce(
    "storage",
    f("Objectopslag"),
    Fn,
    "M3 5q9-4 18 0l-2 14q-7 4-14 0ZM3 5q9 5 18 0M5 14q7 6 14 0",
    "storage bucket blob s3"
  ),
  Ce(
    "redis",
    "Redis",
    d2,
    "M2 6.5 12 2l10 4.5L12 11ZM2 11.5 12 16l10-4.5M2 16.5 12 21l10-4.5",
    "cache memory key-value data"
  ),
  Ce("cache", f("Cache"), Qo, "M4 4h16v16H4Zm9 3-4 6h5l-3 4", "memory key-value"),
  Ce(
    "queue",
    f("Wachtrij"),
    Qo,
    "M3 5h18M3 19h18M3 9h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4Z",
    "jobs events rabbitmq queue"
  ),
  Ce(
    "events",
    f("Gebeurtenissen"),
    u2,
    "M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7.5 7.5q-5 4.5 0 9M16.5 7.5q5 4.5 0 9M4.6 4.5q-7 7.5 0 15M19.4 4.5q7 7.5 0 15",
    "kafka streaming topic pubsub events"
  ),
  Ce(
    "warehouse",
    f("Datawarehouse"),
    ui,
    "M3 21V8l9-5 9 5v13ZM7 21V11h10v10M7 15h10m-10 3h10",
    "analytics warehouse"
  ),
  Ce("table", f("Tabel"), f2, "M3 4h18v16H3ZM3 9h18M3 15h18M10 9v11", "table entity relation sql"),
  Ce("folder", f("Map"), Qo, "M3 5h7l2 3h9v12H3ZM3 11h18", "folder files"),
  Ce("backup", f("Back-up"), Fn, "M4 7a9 9 0 1 1-1 8m1-12v5h5m3-1v6l4 2", "restore history archive"),
  Ce("search", f("Zoeken"), Qt, "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6", "elasticsearch index search"),
  Ce("metrics", f("Monitoring"), Fn, "M2 12h5l3-8 4 16 3-8h5", "observability logs prometheus grafana telemetry")
], d3 = [
  Ce(
    "internet",
    f("Internet"),
    Qt,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 2q-9 10 0 20 9-10 0-20ZM2 12h20",
    "web public world dns"
  ),
  Ce(
    "firewall",
    f("Firewall"),
    d2,
    "M2 5h20v14H2ZM2 10h20M2 14h20M7 5v5m9-5v5m-4 0v4M7 14v5m9-5v5",
    "waf network security"
  ),
  Ce(
    "identity",
    f("Identiteit"),
    eo,
    "M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM8 12l3 3 5-6",
    "identity login user authentication oidc sso oauth"
  ),
  Ce("key", f("Sleutel"), Qo, "M14 11a5 5 0 1 0-1-1L3 20v1h4v-3h3v-3Zm3-4h.3", "key encryption secret vault"),
  Ce("lock", f("Beveiliging"), Fn, "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3", "lock vpn tls secure"),
  Ce("router", f("Router"), ui, "M3 13h18v7H3ZM6 16.5h1m3 0h1m3 0h4M5 13V4m14 9V4", "router network lan wan"),
  Ce("wifi", f("Wifi"), Qt, "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0m-4 4h.2", "wireless access point"),
  Ce("switch", f("Switch"), eo, "M3 6h18v12H3ZM6 10h2m2 0h2m2 0h2m-10 4h2m2 0h2m2 0h2", "network lan hub"),
  Ce(
    "desktop",
    f("Werkstation"),
    di,
    "M2 4h20v13H2ZM12 17v4M8 21h8M2 14h20",
    "desktop windows computer pc display"
  ),
  Ce("laptop", f("Laptop"), ui, "M5 5h14v11H5ZM5 16l-3 3h20l-3-3", "notebook computer"),
  Ce(
    "phone",
    f("Telefoon"),
    Fn,
    "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM10 5h4m-3 14h2",
    "mobile smartphone device app"
  ),
  Ce(
    "building",
    f("Kantoor"),
    di,
    "M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-6h4v6",
    "office company datacenter"
  )
], f3 = [
  Ce("person", f("Persoon"), Qt, "M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21q0-7 8-7t8 7", "user customer actor role"),
  Ce(
    "team",
    f("Team"),
    eo,
    "M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM2 20q0-6 6-6t6 6M15 4q5 3 0 6m2 4q5 0 5 6",
    "users people department group"
  ),
  Ce("inbox", f("Postvak IN"), Qt, "M3 13 6 4h12l3 9v7H3ZM3 13h6q3 6 6 0h6", "request ticket inbox"),
  Ce("review", f("Beoordeling"), eo, "M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4", "checklist review approval"),
  Ce(
    "check",
    f("Goedgekeurd"),
    f2,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm5 0 3 3 7-7",
    "approved done success"
  ),
  Ce("alert", f("Waarschuwing"), Qo, "M12 3 2 21h20ZM12 9v5m0 3h.1", "warning issue error"),
  Ce("message", f("Bericht"), u2, "M3 4h18v13H10l-5 4v-4H3ZM7 9h10m-10 4h6", "comment chat feedback"),
  Ce("email", f("E-mail"), Qt, "M3 5h18v14H3ZM3 6l9 7 9-7", "email notification message smtp"),
  Ce("calendar", f("Agenda"), Qo, "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m5 0h1m-7 3h1", "calendar schedule"),
  Ce(
    "kanban",
    f("Kanbanbord"),
    Qt,
    "M2 4h20v16H2ZM9 4v16M15 4v16M5 8h1m6 0h.1m6 0h1M5 12h1m12 0h1M5 16h1",
    "planner board cards tasks workflow"
  ),
  Ce("payment", f("Betaling"), Fn, "M2 5h20v14H2ZM2 10h20M6 15h3", "credit card finance payment"),
  Ce(
    "order",
    f("Bestelling"),
    Fn,
    "M3 3h3l3 12h10l3-8H7M11 19a1 1 0 1 0 0 .1m7-.1a1 1 0 1 0 0 .1",
    "cart checkout order shop"
  ),
  Ce(
    "delivery",
    f("Levering"),
    di,
    "M2 5h12v12H2Zm12 4h5l3 4v4h-8M5 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm11 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "shipping delivery"
  )
], h3 = [
  { name: f("Cloud en rekenkracht"), items: c3 },
  { name: f("Data en berichten"), items: u3 },
  { name: f("Netwerk en beveiliging"), items: d3 },
  { name: f("Mensen en werkstromen"), items: f3 }
], fi = [U1[0], ...h3, ...U1.slice(1)], ft = new Map(fi.flatMap((e) => e.items.map((t) => [t.id, t]))), h2 = (e) => e.shapes.some((t) => ft.get(t.icon)?.brand);
function p3(e, t = 0.1) {
  return "#" + e.slice(1).match(/../g).map((o) => Math.round(255 + (parseInt(o, 16) - 255) * t)).map((o) => o.toString(16).padStart(2, "0")).join("");
}
function p2(e, t = !1) {
  const n = ft.get(e);
  if (!n) return null;
  const s = (t ? 44 : n.brand ? 32 : 27) / Math.max(n.width, n.height), a = `translate(${24 - n.width * s / 2} ${24 - n.height * s / 2}) scale(${s})`;
  return {
    path: n.path,
    transform: a,
    fill: n.brand ? n.ink : "none",
    stroke: n.brand ? "none" : n.ink,
    background: p3(n.ink, n.brand ? 0.07 : 0.105)
  };
}
function v2(e, t = !1, n = 48) {
  const o = p2(e, t);
  if (!o) return "";
  const s = ft.get(e).brand ? "<metadata>" + dc + "</metadata>" : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '" viewBox="0 0 48 48">' + s + (t ? "" : `<rect width="48" height="48" rx="12" fill="${o.background}"/>`) + `<path d="${o.path}" transform="${o.transform}" fill="${o.fill}" stroke="${o.stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const Er = /* @__PURE__ */ new Map();
function m2(e) {
  if (Er.has(e)) return Er.get(e);
  const t = v2(e);
  if (!t) return "";
  const n = "data:image/svg+xml," + btoa(t);
  return Er.set(e, n), n;
}
const ze = {
  source: 12 * 1024 * 1024,
  expanded: 24 * 1024 * 1024,
  pages: 24,
  perPage: 1200,
  total: 4e3,
  side: 12e3,
  label: 1024
}, Rn = 24, Fe = (e, t, n) => Math.min(n, Math.max(t, e)), Mn = (e, t = !0) => Math.round(e / (t ? 10 : 1)) * (t ? 10 : 1), _n = /^#[a-f\d]{6}$/i, bn = (e) => typeof e == "string" && /^[a-zA-Z0-9._:-]{1,80}$/.test(e);
function vs(e) {
  return String(e).replace(/\r\n?/g, `
`).replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").toWellFormed();
}
const en = (e) => e.shapes.concat(e.connectors), cl = (e) => e.shapes.length + e.connectors.length;
function jo(e) {
  if (!e.length || e.length > ze.pages || e.some((t) => cl(t) > ze.perPage) || e.reduce((t, n) => t + cl(n), 0) > ze.total || // Leave room for escaped text and markup when reopening our own XML.
  e.reduce(
    (t, n) => en(n).reduce(
      (o, s) => o + 6 * (s.label.length + (s.detail?.length || 0)) + m2(s.icon).length,
      t
    ),
    0
  ) > 9e6)
    throw Error(f("Dit diagram heeft te veel pagina’s, vormen of verbindingen."));
}
function Hn(e = "p1", t = f("Pagina {number}", { number: 1 })) {
  return { id: e, name: t, width: 1200, height: 800, shapes: [], connectors: [] };
}
function g2(e) {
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
  } : e === "text" ? { fill: "none", stroke: "none", color: "#1e354f" } : e === "lane" ? { ...Ko(5), fill: "#f6f8fb", stroke: "#c2d0e0", bold: !0 } : Ko(e === "note" || e === "decision" ? 2 : e === "terminator" ? 1 : e === "database" || e === "server" ? 4 : 0);
}
function ms(e, t, n = {}) {
  const o = Dt.get(t);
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
    ...g2(t),
    ...n
  };
}
function ga(e, t, n, o = {}) {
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
    ...li,
    ...o
  };
}
function $o(e, t) {
  const n = new Set(e.map(({ id: s }) => s));
  let o = n.size + 1;
  for (; n.has(t + o); ) o++;
  return t + o;
}
function qs(e, t) {
  const n = Fe(Math.round(e.w), Rn, t.width), o = Fe(Math.round(e.h), Rn, t.height);
  return {
    ...e,
    w: n,
    h: o,
    x: Fe(Math.round(e.x), 0, t.width - n),
    y: Fe(Math.round(e.y), 0, t.height - o)
  };
}
function v3(e, t, n = {}, o) {
  const s = ms($o(en(e), "s"), t, n);
  if (n.x != null || n.y != null) return qs(s, e);
  const a = Mn((o?.x || e.width / 2) - s.w / 2), i = Mn((o?.y || e.height / 2) - s.h / 2), r = e.shapes.filter((u) => u.type !== "lane" && u.type !== "zone");
  let c;
  for (let u = 0; u < 80; u++) {
    const h = Math.round(Math.sqrt(u)), p = u - h * h, m = p < 0 ? -p : p - h, v = p < 0 ? h + p : -p;
    if (c = qs({ ...s, x: a + m * (s.w + 30), y: i + v * (s.h + 30) }, e), !r.some((g) => rs(c, g))) return c;
  }
  const d = cl(e) % 12 * 20;
  return qs({ ...s, x: a + d, y: i + d }, e);
}
function rs(e, t) {
  return e.x < t.x + t.w && e.x + e.w > t.x && e.y < t.y + t.h && e.y + e.h > t.y;
}
function W1(e, t) {
  const n = new Set(t);
  return {
    ...e,
    shapes: e.shapes.filter((o) => !n.has(o.id)),
    connectors: e.connectors.filter(
      (o) => !n.has(o.id) && !n.has(o.from) && !n.has(o.to)
    )
  };
}
function ul(e, t, n) {
  const o = new Set(t), s = (a) => {
    if (!o.has(a.id)) return a;
    const i = typeof n == "function" ? n(a) : n, r = { ...a, ...i };
    return a.type ? qs(r, e) : r;
  };
  return { ...e, shapes: e.shapes.map(s), connectors: e.connectors.map(s) };
}
function K1(e, t) {
  const n = cc(e, t), o = e.shapes.filter((a) => n.has(a.id)), s = e.connectors.filter((a) => n.has(a.from) && n.has(a.to));
  return { shapes: o, connectors: s, selection: [...t] };
}
function m3(e, t, n, o) {
  const s = n.filter((_) => _.bendX != null), a = Math.min(...t.map((_) => _.x), ...s.map((_) => _.bendX)), i = Math.min(...t.map((_) => _.y), ...s.map((_) => _.bendY)), r = Math.max(...t.map((_) => _.x + _.w), ...s.map((_) => _.bendX)) - a, c = Math.max(...t.map((_) => _.y + _.h), ...s.map((_) => _.bendY)) - i, d = Math.max(e.width, r), u = Math.max(e.height, c), h = Fe(a + o, 0, d - r), p = Fe(i + o, 0, u - c), m = { dx: h - a, dy: p - i, width: d, height: u };
  if (!t.some(qt)) return m;
  const v = Math.max(0, ...e.shapes.map((_) => _.x + _.w)), g = Math.max(0, ...e.shapes.map((_) => _.y + _.h)), w = [
    [h, p],
    [a + r + 30, i],
    [a, i + c + 30],
    [a - r - 30, i],
    [a, i - c - 30],
    [v + 30, i],
    [a, g + 30],
    [v + 30, 0],
    [0, g + 30]
  ], x = (_, z) => z > _ ? Math.min(ze.side, z + 24) : _;
  let k;
  for (const [_, z] of w) {
    if (_ < 0 || z < 0 || _ + r > ze.side || z + c > ze.side || e.shapes.some((C) => rs(C, { x: _, y: z, w: r, h: c }))) continue;
    const S = { dx: _ - a, dy: z - i, width: x(d, _ + r), height: x(u, z + c) };
    (!k || S.width * S.height < k.width * k.height) && (k = S);
  }
  return k || m;
}
function g3(e, { shapes: t, connectors: n, selection: o }, s = 30) {
  if (!t.length) return { page: e, selection: [] };
  const { dx: a, dy: i, width: r, height: c } = m3(e, t, n, s), d = { ...e, width: r, height: c, shapes: [...e.shapes], connectors: [...e.connectors] }, u = /* @__PURE__ */ new Map();
  for (const h of t) {
    const p = $o(en(d), "s");
    u.set(h.id, p), d.shapes.push({ ...h, id: p, x: h.x + a, y: h.y + i });
  }
  for (const h of n) {
    const p = u.get(h.from), m = u.get(h.to);
    p && m && d.connectors.push({
      ...va(h, d, a, i),
      id: $o(en(d), "c"),
      from: p,
      to: m
    });
  }
  return { page: d, selection: o ? o.map((h) => u.get(h)).filter(Boolean) : [...u.values()] };
}
const Ao = { fill: "#f2f7ff", stroke: "#9ebce9", color: "#24558e" }, Ki = { fill: "#f8fafc", stroke: "#b9c9dc", color: "#405875" }, ya = { fill: "#f0faf7", stroke: "#8dcabf", color: "#14665d" }, y3 = { fill: "#f7f5ff", stroke: "#b8a8ed", color: "#5d4297" }, y2 = { fill: "#e5f8ee", stroke: "#7fc3a5", color: "#146241" }, b3 = { fill: "#fff1ef", stroke: "#e9a29e", color: "#8a3633" }, fc = { stroke: "#7990aa", dashed: !0 };
function w3({ title: e, zone: t, system: n, link: o }) {
  e(f("Architectuur van de webwinkel")), t("edge", f("Toegang"), "internet", 24, 108, 264, 584, Ki), t("apps", f("Kubernetes-cluster"), "kubernetes", 316, 108, 568, 584, Ao), t("managed", f("Beheerde diensten"), "cloud", 912, 108, 264, 584, ya), n("web", "app", f("Webwinkel"), f("Browser"), 49, 190), n("front", "cloudflare", "Cloudflare", f("Firewall en TLS"), 49, 372), n("mobile", "phone", f("Mobiele app"), "iOS / Android", 49, 554), n("auth", "identity", f("Identiteit"), "OpenID Connect", 341, 190), n("gateway", "gateway", f("API-gateway"), f("Verkeer regelen"), 341, 372), n("metrics", "metrics", f("Monitoring"), f("Logs en metingen"), 341, 554), n("catalog", "nodejs", f("Catalogus-API"), "Node.js", 645, 190), n("orders", "order", f("Bestel-API"), f("Winkelwagen"), 645, 372), n("queue", "queue", f("Wachtrij"), f("Bestelberichten"), 645, 554), n("cache", "redis", "Redis", f("Productcache"), 937, 190), n("db", "postgresql", "PostgreSQL", f("Bestellingen"), 937, 372), n("mail", "email", f("E-maildienst"), f("Ontvangstbewijzen"), 937, 554), o("web", "front", "HTTPS"), o("mobile", "front", "HTTPS"), o("front", "gateway", "TLS"), o("gateway", "auth", "OIDC", "both"), o("gateway", "metrics", f("Loggen"), "end", fc), o("gateway", "orders", "POST"), o("orders", "catalog", "GET"), o("catalog", "cache", f("Lezen")), o("orders", "db", "SQL"), o("orders", "queue", f("Publiceren")), o("queue", "mail", f("Taak"));
}
function k3({ title: e, system: t, add: n, link: o }) {
  e(f("Aanvragen goedkeuren")), t("a", "inbox", f("Nieuw verzoek"), f("Webformulier"), 36, 190, 224, Ao), t("b", "review", f("Controleer gegevens"), f("Servicedesk"), 328, 190, 248), n("c", "decision", f("Compleet?"), 650, 157, 184, 154, { fontSize: 20, bold: !0 }), t("d", "worker", f("Verwerk verzoek"), f("Operaties"), 924, 190, 236, ya), t("e", "message", f("Vraag aanvulling"), f("Aanvrager"), 328, 492, 248, b3), t("f", "check", f("Afgerond"), f("Bevestiging verstuurd"), 924, 492, 236, y2), o("a", "b"), o("b", "c"), o("c", "d", f("Ja"), "end", { stroke: "#17856b" }), o("c", "e", f("Nee"), "end", { stroke: "#c44c5a" }), o("e", "b", f("Opnieuw indienen"), "end", fc), o("d", "f", f("Bevestigen"));
}
function x3({ title: e, zone: t, system: n, link: o }) {
  e(f("Bedrijfsnetwerk")), t("private", f("Privénetwerk"), "lock", 310, 112, 868, 572, Ao), t("servers", f("Datacenter"), "building", 623, 168, 534, 454, Ki), n("internet", "internet", f("Internet"), f("Openbaar netwerk"), 42, 182), n("branch", "building", f("Vestiging"), "VPN", 42, 378), n("work", "laptop", f("Thuiswerkplek"), f("Medewerkers"), 42, 564), n("wall", "firewall", f("Firewall"), "WAN", 338, 182), n("switch", "switch", f("Switch"), "LAN", 338, 378), n("remote", "lock", f("VPN-gateway"), "IPsec", 338, 564), n("a", "linux", f("Webserver"), "Linux", 648, 255), n("b", "server", f("Bestandsserver"), "SMB", 648, 462), n("c", "postgresql", "PostgreSQL", f("Database"), 922, 255), n("d", "backup", f("Back-up"), f("Nachtelijke kopie"), 922, 462), o("internet", "wall", "TLS", "both"), o("wall", "switch", "", "both"), o("branch", "switch", "VPN", "both"), o("work", "remote", "", "both"), o("remote", "switch", "", "both"), o("switch", "a", "", "both"), o("switch", "b", "", "both"), o("a", "c", "SQL", "both"), o("b", "d"), o("c", "d", "", "end", fc);
}
function $3({ title: e, zone: t, system: n, add: o, link: s }) {
  e(f("Van broncode naar productie")), t("build", f("Bouwen en testen"), "git", 24, 108, 1152, 230, Ki), t("deploy", f("Uitrollen"), "cloud", 24, 394, 1152, 284, Ao), n("code", "github", "GitHub", f("Wijzigingsvoorstel"), 54, 194), n("ci", "jenkins", "Jenkins", f("Unit-tests"), 346, 194), n("image", "docker", "Docker", f("Container bouwen"), 638, 194), n("repo", "container", f("Register"), f("Versie opslaan"), 908, 194), n("stage", "kubernetes", f("Testomgeving"), "Kubernetes", 908, 492), o("qa", "decision", f("Test geslaagd?"), 657, 465, 176, 142, { fontSize: 18, bold: !0 }), n("prod", "kubernetes", f("Productie"), f("Gefaseerde uitrol"), 346, 492, 214, ya), n("observe", "metrics", f("Monitoring"), f("Fouten en snelheid"), 54, 492), s("code", "ci"), s("ci", "image"), s("image", "repo"), s("repo", "stage"), s("stage", "qa"), s("qa", "prod", f("Ja"), "end", { stroke: "#17856b" }), s("qa", "image", f("Nee"), "end", { stroke: "#c44c5a", dashed: !0 }), s("prod", "observe");
}
function M3({ title: e, system: t, link: n }) {
  e(f("Productorganisatie")), t("a", "team", "Maya Chen", f("Directie"), 480, 106, 240, Ao), [
    ["Alex Kim", f("Product"), "Omar Ali", f("Ontwerp"), "Eva Vos", f("Onderzoek"), y3],
    ["Noah Santos", f("Techniek"), "Lin Yu", f("Platform"), "Iris Bakker", f("Data"), Ao],
    ["Sara Park", f("Operaties"), "Elio Diaz", f("Planning"), "Sam Lewis", f("Service"), ya]
  ].forEach(([s, a, i, r, c, d, u], h) => {
    const p = 216 + 384 * h, m = "manager" + h;
    t(m, "team", s, a, p - 108, 322, 216, u), t(m + "a", "person", i, r, p - 184, 538, 180), t(m + "b", "person", c, d, p + 4, 538, 180), n("a", m, "", "none"), n(m, m + "a", "", "none"), n(m, m + "b", "", "none");
  });
}
function _3({ title: e, zone: t, system: n, link: o }) {
  e(f("Incidenten oplossen")), t("requester", f("Aanvrager"), "person", 24, 106, 1152, 180, Ki), t("support", f("Servicedesk"), "team", 24, 302, 1152, 180, Ao), t("ops", f("Technisch team"), "worker", 24, 498, 1152, 180, ya), n("a", "inbox", f("Melden"), f("Nieuw incident"), 119, 174, 208), n("b", "review", f("Beoordelen"), f("Prioriteit kiezen"), 240, 370, 208), n("c", "search", f("Onderzoeken"), f("Oorzaak vinden"), 441, 566, 208), n("d", "worker", f("Oplossen"), f("Herstel testen"), 738, 566, 208), n("e", "email", f("Terugkoppelen"), f("Oplossing delen"), 738, 370, 208), n("f", "check", f("Bevestigen"), f("Incident sluiten"), 894, 174, 208, y2), o("a", "b"), o("b", "c"), o("c", "d"), o("d", "e"), o("e", "f");
}
const G1 = new Map(Object.entries({ architecture: w3, flowchart: k3, network: x3, delivery: $3, organization: M3, swimlane: _3 }));
function hc(e, t) {
  if (!G1.has(t) || e.shapes.length || e.connectors.length)
    throw Error(f("Kies een sjabloon voor een lege pagina."));
  const n = [], o = [];
  function s(d, u, h, p, m, v, g, w = {}) {
    n.push(ms(d, u, { x: p, y: m, w: v, h: g, label: h, ...w }));
  }
  function a(d) {
    s("title", "heading", d, 36, 21, 1060, 61);
  }
  function i(d, u, h, p, m, v, g = 214, w = {}) {
    s(d, "system", h, m, v, g, 88, { ...w, icon: u, detail: p });
  }
  function r(d, u, h, p, m, v, g, w) {
    s(d, "zone", u, p, m, v, g, { ...w, icon: h });
  }
  function c(d, u, h = "", p = "end", m = {}) {
    o.push(ga("link" + o.length, d, u, { label: h, arrows: p, ...m }));
  }
  return G1.get(t)({ title: a, system: i, zone: r, add: s, link: c }), { ...e, width: 1200, height: 740, shapes: n, connectors: o };
}
const C3 = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], dt = (e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
function dl(e, t) {
  return {
    x: t.includes("w") ? e.x : t.includes("e") ? e.x + e.w : dt(e).x,
    y: t.includes("n") ? e.y : t.includes("s") ? e.y + e.h : dt(e).y
  };
}
function Vo(e) {
  if (!e.length) return null;
  const t = Math.min(...e.map((o) => o.x)), n = Math.min(...e.map((o) => o.y));
  return {
    x: t,
    y: n,
    w: Math.max(...e.map((o) => o.x + o.w)) - t,
    h: Math.max(...e.map((o) => o.y + o.h)) - n
  };
}
function z3(e, t, n, o, s) {
  let { x: a, y: i, w: r, h: c } = e;
  const d = Mn(n.x, s), u = Mn(n.y, s);
  if (t.includes("e") && (r = Fe(d - a, Rn, o.width - a)), t.includes("s") && (c = Fe(u - i, Rn, o.height - i)), t.includes("w")) {
    const h = a + r;
    a = Fe(d, 0, h - Rn), r = h - a;
  }
  if (t.includes("n")) {
    const h = i + c;
    i = Fe(u, 0, h - Rn), c = h - i;
  }
  return { x: a, y: i, w: r, h: c };
}
function X1(e, t, n, o, s) {
  let a = 4, i = null;
  for (const r of n)
    for (const c of [0, 0.5, 1]) {
      const d = r[o] + c * r[s], u = d - (e + c * t);
      Math.abs(u) < Math.abs(a) && (a = u, i = d);
    }
  return { value: i == null ? e : Math.round(e + a), guide: i };
}
function b2(e, t, n, o) {
  const s = Vo(e.shapes.filter((v) => t.has(v.id))), a = e.shapes.filter((v) => !t.has(v.id)), i = Mn(s.x + n.x, o), r = Mn(s.y + n.y, o), c = X1(i, s.w, o ? a : [], "x", "w"), d = X1(r, s.h, o ? a : [], "y", "h"), u = Fe(c.value, 0, e.width - s.w) - s.x, h = Fe(d.value, 0, e.height - s.h) - s.y, p = e.shapes.map((v) => t.has(v.id) ? { ...v, x: v.x + u, y: v.y + h } : v), m = e.connectors.map(
    (v) => t.has(v.from) && t.has(v.to) ? va(v, e, u, h) : v
  );
  return { page: { ...e, shapes: p, connectors: m }, guides: { x: c.guide, y: d.guide } };
}
function Z1(e, t, n, o) {
  const s = e.toSorted((c, d) => c[n] - d[n]), a = (t[o] - e.reduce((c, d) => c + d[o], 0)) / (s.length - 1);
  let i = t[n];
  const r = /* @__PURE__ */ new Map();
  for (const c of s)
    r.set(c.id, Math.round(i)), i += c[o] + a;
  return (c) => ({
    ...c,
    [n]: Fe(r.get(c.id), t[n], t[n] + t[o] - c[o])
  });
}
function w2(e, t, n) {
  const o = n.filter(qt);
  if (!o.length) return t;
  const s = new Map(t.shapes.map((d) => [d.id, d])), a = new Set(o.map((d) => d.id)), i = /* @__PURE__ */ new Map();
  for (const d of o) {
    const u = s.get(d.id), h = { x: u.x - d.x, y: u.y - d.y };
    if (!(!h.x && !h.y))
      for (const p of e.shapes)
        (p === d || ma(d, p)) && i.set(p.id, h);
  }
  if (!i.size) return t;
  const r = t.shapes.map((d) => {
    const u = i.get(d.id);
    return !u || a.has(d.id) ? d : {
      ...d,
      x: Fe(d.x + u.x, 0, e.width - d.w),
      y: Fe(d.y + u.y, 0, e.height - d.h)
    };
  }), c = t.connectors.map((d) => {
    const u = i.get(d.from);
    return u && u === i.get(d.to) ? va(d, e, u.x, u.y) : d;
  });
  return { ...t, shapes: r, connectors: c };
}
function S3(e, t, n) {
  const o = new Set(t), s = e.shapes.filter(({ id: v }) => o.has(v));
  if (!s.length) return e;
  if (["back", "front"].includes(n)) {
    const v = e.shapes.filter(({ id: g }) => !o.has(g));
    return { ...e, shapes: n === "back" ? [...s, ...v] : [...v, ...s] };
  }
  const { roots: a } = uc(s);
  if (a.length < 2) return e;
  const i = Vo(a), { x: r, y: c, w: d, h: u } = i, h = {
    left: (v) => ({ ...v, x: r }),
    center: (v) => ({ ...v, x: r + Math.round((d - v.w) / 2) }),
    right: (v) => ({ ...v, x: r + d - v.w }),
    top: (v) => ({ ...v, y: c }),
    middle: (v) => ({ ...v, y: c + Math.round((u - v.h) / 2) }),
    bottom: (v) => ({ ...v, y: c + u - v.h })
  };
  if (a.length >= 3 && (h.horizontal = Z1(a, i, "x", "w"), h.vertical = Z1(a, i, "y", "h")), !Object.hasOwn(h, n)) return e;
  const p = new Set(a), m = e.shapes.map((v) => {
    if (!p.has(v)) return v;
    const g = h[n](v);
    return g.x === v.x && g.y === v.y ? v : g;
  });
  return w2(e, { ...e, shapes: m }, a);
}
const Gi = '"Source Sans 3", "Segoe UI", Arial, sans-serif';
let Or;
function E3(e, t) {
  return typeof document > "u" ? (n) => [...n].length * e * 0.55 : (Or ||= document.createElement("canvas").getContext("2d"), Or.font = (t ? "bold " : "") + e + "px " + Gi, (n) => Or.measureText(n).width);
}
function O3(e, t, n, o) {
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
      for (const d of r) {
        if (i && n(i + d) > t && (s.push(i), i = ""), s.length > o) return s;
        i += d;
      }
    }
    if (s.push(i), s.length > o) break;
  }
  return s;
}
function hi(e, t, n, o) {
  const s = E3(n, o), a = n * 1.18, i = Math.max(1, Math.floor(t.h / a)), r = O3(e, t.w, s, i);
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
function k2(e, t) {
  const n = e.arrows === "both" ? " ↔ " : e.arrows === "none" ? " — " : " → ", o = t(e.from) + n + t(e.to);
  return e.label ? e.label + " · " + o : o;
}
function j3(e) {
  return e.slice(1).map((t, n) => {
    const o = e[n], s = t.x - o.x, a = t.y - o.y;
    return { x: o.x + s / 2, y: o.y + a / 2, dx: s, dy: a, length: Math.hypot(s, a) };
  }).sort((t, n) => n.length - t.length);
}
function* A3(e, t, n) {
  const o = j3(e).slice(0, 4);
  for (const { x: s, y: a, dx: i, dy: r } of o)
    yield { x: s, y: a }, yield { x: s + i / 4, y: a + r / 4 }, yield { x: s - i / 4, y: a - r / 4 };
  for (const { x: s, y: a, dx: i, dy: r } of o) {
    const c = Math.abs(i) >= Math.abs(r);
    for (const d of [-1, 1])
      c ? yield { x: s, y: a + d * (n / 2 + 5) } : yield { x: s + d * (t / 2 + 5), y: a };
  }
}
function L3(e, t, n) {
  const o = (r) => hi(e, { ...n, w: r, h: 55 }, 15, !1), s = o(200);
  if (t.some((r) => r.y !== n.y)) return s;
  const a = Math.abs(t.at(-1).x - t[0].x) - 30;
  if (a < 30 || a >= s.width) return s;
  const i = o(a);
  return i.lines.at(-1).endsWith("…") ? s : i;
}
function T3(e, t, n, o, s) {
  if (!e) return { label: n };
  const a = L3(e, t, n), i = a.width + 16, r = a.height + 10, c = ({ x: h, y: p }) => ({ x: h - i / 2, y: p - r / 2, w: i, h: r }), d = (h) => {
    const p = c(h);
    return p.x >= 0 && p.y >= 0 && p.x + i <= o.width && p.y + r <= o.height && !o.occupied.some((m) => rs(p, m));
  };
  let u = n;
  if (s && (s.x ? i : r) > s.step) {
    const h = { x: n.x + s.x * (i / 2 + 5), y: n.y + s.y * (r / 2 + 5) };
    d(h) && (u = h);
  }
  if (!d(u)) {
    for (const h of A3(t, i, r))
      if (d(h)) {
        u = h;
        break;
      }
  }
  return o.occupied.push(c(u)), { label: u, caption: { ...a, x: u.x, y: a.y + u.y - n.y } };
}
const to = 20, Pa = 7, Y1 = 30, J1 = (e, t) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
function pc(e, t, n) {
  return Math.min(e.x, t.x) < n.x + n.w + Pa && Math.max(e.x, t.x) > n.x - Pa && Math.min(e.y, t.y) < n.y + n.h + Pa && Math.max(e.y, t.y) > n.y - Pa;
}
function x2(e, t) {
  for (let n = 1; n < e.length; n++)
    if (pc(e[n - 1], e[n], t)) return !0;
  return !1;
}
function Q1(e, t, n) {
  const o = dt(e);
  return [
    { x: o.x, y: e.y - to, axis: "y" },
    { x: e.x + e.w + to, y: o.y, axis: "x" },
    { x: o.x, y: e.y + e.h + to, axis: "y" },
    { x: e.x - to, y: o.y, axis: "x" }
  ].filter(
    (a) => a.x >= 4 && a.y >= 4 && a.x <= n.width - 4 && a.y <= n.height - 4 && !t.some((i) => i !== e && pc(o, a, i))
  );
}
function eu(e, t, n, o, s, a) {
  const i = /* @__PURE__ */ new Set([4, a - 4, t[o], n[o]]);
  for (const r of e)
    i.add(Math.max(4, Math.floor(r[o]) - to)), i.add(Math.min(a - 4, Math.ceil(r[o] + r[s]) + to));
  return [...i].sort((r, c) => r - c);
}
function P3(e, t) {
  let n = 0, o = e.length;
  for (; n < o; ) {
    const s = n + o >> 1;
    e[s].score <= t.score ? o = s : n = s + 1;
  }
  e.splice(n, 0, t);
}
function I3(e, t) {
  const n = [t];
  for (; e; ) {
    const { x: o, y: s } = e, a = n.at(-1), i = n.at(-2);
    i && (o === a.x && o === i.x || s === a.y && s === i.y) && n.pop(), n.push({ x: o, y: s }), e = e.previous;
  }
  return n.reverse();
}
function D3(e, t, n, o, s, a) {
  const i = eu(s, e, t, "x", "w", a.width), r = eu(s, e, t, "y", "h", a.height), c = /* @__PURE__ */ new Map(), d = [];
  function u(m, v, g, w) {
    const x = i[m], k = r[v];
    if (x == null || k == null) return;
    const _ = { x, y: k, i: m, j: v, axis: g, previous: w }, z = w.cost + J1(w, _) + (w.axis !== g ? Y1 : 0), S = (v * i.length + m) * 2 + +(g === "y");
    c.get(S) <= z || w.previous && s.some((C) => pc(w, _, C)) || (c.set(S, z), P3(d, { ..._, cost: z, id: S, score: z + J1(_, t) }));
  }
  for (const m of n)
    u(i.indexOf(m.x), r.indexOf(m.y), m.axis, { ...e, axis: m.axis, cost: 0 });
  let h, p = 1 / 0;
  for (let m = 0; d.length && m < 400 && a.remaining > 0; m++) {
    a.remaining--;
    const v = d.pop();
    if (v.score >= p) break;
    if (c.get(v.id) < v.cost) continue;
    const g = o.find((w) => w.x === v.x && w.y === v.y);
    if (g) {
      const w = v.score + (g.axis !== v.axis ? Y1 : 0);
      w < p && (h = v, p = w);
    }
    u(v.i + 1, v.j, "x", v), u(v.i - 1, v.j, "x", v), u(v.i, v.j + 1, "y", v), u(v.i, v.j - 1, "y", v);
  }
  return h && I3(h, t);
}
function R3(e, t, n, o, s) {
  const a = dt(e), i = dt(t);
  if (a.x !== i.x && a.y !== i.y) return;
  const r = a.y === i.y ? "y" : "x", c = Vo([e, t, ...n]), d = r === "y" ? "h" : "w", u = r === "y" ? o.height : o.width, h = Math.floor(c[r]) - to, p = Math.ceil(c[r] + c[d]) + to, m = a[r] - h > p - a[r] ? [p, h] : [h, p];
  for (const v of m) {
    if (v < 4 || v > u - 4) continue;
    const g = [a, { ...a, [r]: v }, { ...i, [r]: v }, i];
    if (s(g)) return g;
  }
}
function tu(e, t, n, o, s) {
  if (!o.remaining) return;
  const a = (k, _) => _ !== e && _ !== t && x2(k, _), i = s.filter((k) => a(n, k));
  if (!i.length) return n;
  const r = (k) => !s.some((_) => a(k, _)), c = R3(e, t, i, o, r);
  if (c) return c;
  const d = Q1(e, s, o), u = Q1(t, s, o);
  if (!d.length || !u.length) return;
  const { x: h, y: p, w: m, h: v } = Vo([e, t]), g = { x: h - 140, y: p - 140, w: m + 280, h: v + 280 }, w = /* @__PURE__ */ new Set([e, t, ...i.slice(0, 18)]);
  for (const k of s) {
    if (w.size >= 20) break;
    rs(k, g) && w.add(k);
  }
  const x = D3(dt(e), dt(t), d, u, [...w], o);
  if (x && r(x)) return x;
}
function N3(e, t, n, o) {
  const s = tu(e, t, n, o, o.occupied);
  return s || o.occupied.length === o.shapes.length ? s : tu(e, t, n, o, o.shapes);
}
function B3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of e) {
    if (o.route !== "orthogonal" || o.bendX != null) continue;
    const s = [o.from, o.to].sort().join("/");
    t.has(s) || t.set(s, []), t.get(s).push(o);
  }
  const n = /* @__PURE__ */ new Map();
  for (const o of t.values()) o.length > 1 && n.set(o[0].id, o);
  return n;
}
function nu(e, t) {
  return { x: Math.sign(e.y - t.y), y: Math.sign(t.x - e.x) };
}
function ou(e, t, n) {
  const o = dt(t), s = n ? "y" : "x", a = (n ? t.h : t.w) / 2, i = Math.abs(n ? e.x - o.x : e.y - o.y), r = (n ? t.w : t.h) / 2, c = i / r;
  let d = 0;
  if (t.type === "decision" && (d = a * c), t.type === "ellipse" && (d = a * (1 - Math.sqrt(1 - c * c))), t.type === "terminator") {
    const u = Math.min(r, a), h = Math.max(0, i - (r - u));
    d = u - Math.sqrt(u * u - h * h);
  }
  e[s] -= Math.sign(e[s] - o[s]) * d;
}
function V3(e, t, n, o, s) {
  const a = e.map((i, r) => {
    const c = t[r - 1], d = t[r];
    return {
      x: i.x + (c?.x || d?.x || 0) * n,
      y: i.y + (c?.y || d?.y || 0) * n
    };
  });
  return ou(a[0], o, t[0].x !== 0), ou(a.at(-1), s, t.at(-1).x !== 0), a;
}
function F3(e, t, n, o, s, a) {
  if (t.length < 2) return;
  const i = t.slice(1).map((h, p) => nu(t[p], h)), r = (h, p) => p.x ? h.w : h.h, c = Math.min(r(n, i[0]), r(o, i.at(-1))), d = Math.min(32, c * 0.5 / (e.length - 1)), u = (h) => {
    for (const [p, m] of h.entries()) {
      if (m.x < 0 || m.y < 0 || m.x > s.width || m.y > s.height) return !1;
      if (p) {
        const v = nu(h[p - 1], m);
        if (v.x !== i[p - 1].x || v.y !== i[p - 1].y) return !1;
      }
    }
    return !s.occupied.some((p) => p !== n && p !== o && x2(h, p));
  };
  for (let h = 0; h < 4; h++) {
    const p = d / 2 ** h, m = e.map((w, x) => V3(t, i, (x - (e.length - 1) / 2) * p, n, o));
    if (!m.every(u)) continue;
    const v = i[0], g = i.every((w) => w.x === v.x && w.y === v.y);
    e.forEach((w, x) => {
      const k = w.from === n.id ? m[x] : m[x].reverse(), _ = x === 0 ? -1 : x === e.length - 1 ? 1 : 0, z = g && _ ? { x: _ * v.x, y: _ * v.y, step: p } : null;
      a.set(w.id, { points: k, outside: z });
    });
    return;
  }
}
function Ct(e, t) {
  const { x: n, y: o } = dt(e), s = t.x - n, a = t.y - o, i = Math.abs(s) * 2 / e.w, r = Math.abs(a) * 2 / e.h;
  let c = Math.max(i, r);
  return e.type === "decision" && (c = i + r), e.type === "ellipse" && (c = Math.hypot(i, r)), e.type === "data" && (c = Math.max(r, i / 0.86)), e.type === "document" && a > 0 && (c = Math.max(i, r / 0.72)), { x: n + s / (c || 1), y: o + a / (c || 1) };
}
function q3(e, t, n) {
  const o = dt(e), s = dt(t), a = Math.abs(s.x - o.x) - (e.w + t.w) / 2, i = Math.abs(s.y - o.y) - (e.h + t.h) / 2;
  if (a > 35 && i > 35 && e.type === "decision") {
    const u = { x: o.x, y: s.y };
    return [Ct(e, u), u, Ct(t, u)];
  }
  if (a < 10 && i < 10) {
    const u = Math.max(e.x + e.w, t.x + t.w) + 22, h = u <= n - 4 ? u : Math.max(4, Math.min(e.x, t.x) - 22), p = { x: h, y: o.y }, m = { x: h, y: s.y };
    return [Ct(e, p), p, m, Ct(t, m)];
  }
  if (i >= 10 && (a < 10 || i > 50)) {
    const u = (s.y > o.y ? e.y + e.h + t.y : t.y + t.h + e.y) / 2, h = { x: o.x, y: u }, p = { x: s.x, y: u };
    return [Ct(e, h), h, p, Ct(t, p)];
  }
  const r = (s.x > o.x ? e.x + e.w + t.x : t.x + t.w + e.x) / 2, c = { x: r, y: o.y }, d = { x: r, y: s.y };
  return [Ct(e, c), c, d, Ct(t, d)];
}
function H3(e, t, n, o) {
  if (o) return [Ct(e, n), n, Ct(t, n)];
  const s = dt(e), a = dt(t), i = (g, w, x) => g >= Math.min(w, x) && g <= Math.max(w, x), r = (g) => Math.abs(n.y - dt(g).y) >= g.h / 2, c = i(n.x, s.x, a.x) && r(e) && r(t), d = !c && i(n.y, s.y, a.y), u = c || !d && r(e), h = c || !d && !u, p = (g, w) => w ? { x: g.x, y: n.y } : { x: n.x, y: g.y }, m = p(s, u), v = p(a, h);
  return [Ct(e, m), m, n, v, Ct(t, v)];
}
function U3(e) {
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
function su(e, t, n) {
  if (!t) return "";
  const o = Math.atan2(e.y - t.y, e.x - t.x), s = n + 7, a = Math.cos(o) * s, i = Math.sin(o) * s;
  return `M${e.x} ${e.y}l${-a - i * 0.45} ${-i + a * 0.45}l${i * 0.9} ${-a * 0.9}Z`;
}
function W3(e) {
  const t = (o) => o.x + " " + o.y;
  let n = "M" + t(e[0]);
  for (let o = 1; o < e.length; o++) {
    const s = e[o], a = e[o - 1], i = e[o + 1];
    if (!i || a.x === i.x || a.y === i.y) {
      n += "L" + t(s);
      continue;
    }
    const r = (u) => Math.hypot(s.x - u.x, s.y - u.y), c = Math.min(13, r(a) / 2, r(i) / 2), d = (u) => t({
      x: s.x + (u.x - s.x) * c / r(u),
      y: s.y + (u.y - s.y) * c / r(u)
    });
    n += "L" + d(a) + "Q" + t(s) + " " + d(i);
  }
  return n;
}
function $2(e, t = 12e3, n = 12e3) {
  const o = [...e.values()].filter((s) => !qt(s));
  return { shapes: o, occupied: [...o], width: t, height: n, remaining: 12e3 };
}
function M2(e, t, n) {
  const o = q3(e, t, n.width), s = N3(e, t, o, n);
  return !s || s === o ? o : (s[0] = Ct(e, s[1]), s[s.length - 1] = Ct(t, s.at(-2)), s);
}
function _2(e) {
  return e.filter((t, n) => n === 0 || t.x !== e[n - 1].x || t.y !== e[n - 1].y);
}
function K3(e, t, n = $2(t), o) {
  const s = t.get(e.from), a = t.get(e.to), i = e.bendX != null ? { x: e.bendX, y: e.bendY } : null, r = e.route === "straight", c = i ? H3(s, a, i, r) : r ? [Ct(s, dt(a)), Ct(a, dt(s))] : o?.points || M2(s, a, n), d = _2(c), u = U3(d);
  return {
    path: W3(d),
    points: d,
    arrows: (e.arrows === "both" ? su(d[0], d[1], e.strokeWidth) : "") + (e.arrows !== "none" ? su(d.at(-1), d.at(-2), e.strokeWidth) : ""),
    ...T3(e.label, d, u, n, o?.outside),
    bend: i || u
  };
}
const jr = /* @__PURE__ */ new WeakMap();
function Qs(e) {
  if (jr.has(e)) return jr.get(e);
  const t = new Map(e.shapes.map((i) => [i.id, i])), n = $2(t, e.width, e.height), o = B3(e.connectors), s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const i of e.connectors) {
    const r = o.get(i.id);
    if (r) {
      const c = t.get(i.from), d = t.get(i.to);
      F3(r, _2(M2(c, d, n)), c, d, n, s);
    }
    a.set(i.id, K3(i, t, n, s.get(i.id)));
  }
  return jr.set(e, a), a;
}
const G3 = ["width", "height"], X3 = ["fill"], Z3 = ["d", "transform", "fill", "stroke"], Xi = {
  __name: "SystemGlyph",
  props: {
    name: { type: String, required: !0 },
    size: { type: Number, default: 40 },
    plain: Boolean
  },
  setup(e) {
    const t = e, n = U(() => p2(t.name, t.plain));
    return (o, s) => n.value ? (y(), $("svg", {
      key: 0,
      width: e.size,
      height: e.size,
      viewBox: "0 0 48 48",
      "aria-hidden": "true"
    }, [
      e.plain ? T("", !0) : (y(), $("rect", {
        key: 0,
        width: "48",
        height: "48",
        rx: "12",
        fill: n.value.background
      }, null, 8, X3)),
      b("path", {
        d: n.value.path,
        transform: n.value.transform,
        fill: n.value.fill,
        stroke: n.value.stroke,
        "stroke-width": "1.8",
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }, null, 8, Z3)
    ], 8, G3)) : T("", !0);
  }
}, Y3 = ["font-family", "fill", "text-anchor"], J3 = ["font-size", "font-weight"], Q3 = ["x", "y"], e5 = ["font-size", "x", "y"], t5 = {
  __name: "NodeCaption",
  props: { item: { type: Object, required: !0 } },
  setup(e) {
    const t = e;
    function n(s, a, i) {
      const { w: r, h: c, fontSize: d, type: u, icon: h } = s;
      return ft.has(h) ? u === "symbol" ? Math.max(1, Math.min(80, r - 8, c - d - 10)) : Math.max(1, Math.min(u === "zone" ? 30 : 46, r - 2 * a, c * (i ? 0.42 : 0.64))) : 0;
    }
    const o = U(() => {
      const { w: s, h: a, type: i, icon: r, label: c, detail: d, fontSize: u, bold: h } = t.item, p = i === "heading", m = i === "zone", v = ft.has(r), g = p ? 0 : m ? 17 : Math.min(15, Math.round(s * 0.07)), w = i === "symbol", x = v && (s < 126 || w), k = n(t.item, g, x), z = g + (v && !x ? k + (m ? 9 : 13) : 0), S = Math.max(12, s - g - z), C = Math.max(10, Math.round(u * 0.83)), E = !!(d && !m && !x && a >= u * 1.95), B = m ? Math.min(32, a / 2) : a / 2, D = x ? B + k / 2 + 4 : B, V = u * 1.18, F = m ? V : a - (x ? k + 6 : 0) - (E ? C + 8 : 0) - 6, H = hi(c, { x: z, y: D, w: S, h: Math.max(V, F) }, u, h), Z = E ? (C + 6) / 2 : 0, ie = E ? hi(d, { x: z, y: D + H.height / 2 + 3, w: S, h: C * 1.2 }, C, !1) : null;
      return {
        x: x ? s / 2 : z,
        y: H.y - Z,
        title: H,
        extra: ie,
        detailSize: C,
        glyphX: x ? (s - k) / 2 : g,
        glyphY: x ? Math.max(1, (a - k - u - 5) / 2) : B - k / 2,
        size: k,
        stacked: x,
        plain: m || p || w
      };
    });
    return (s, a) => (y(), $("g", {
      "font-family": l(Gi),
      fill: e.item.color,
      "text-anchor": o.value.stacked ? "middle" : "start",
      "dominant-baseline": "central"
    }, [
      o.value.size ? (y(), ae(Xi, {
        key: 0,
        name: e.item.icon,
        size: o.value.size,
        x: o.value.glyphX,
        y: o.value.glyphY,
        plain: o.value.plain
      }, null, 8, ["name", "size", "x", "y", "plain"])) : T("", !0),
      b("text", {
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 470
      }, [
        (y(!0), $(J, null, me(o.value.title.lines, (i, r) => (y(), $("tspan", {
          key: r,
          x: o.value.x,
          y: o.value.y + r * o.value.title.step
        }, M(i), 9, Q3))), 128))
      ], 8, J3),
      o.value.extra ? (y(), $("text", {
        key: 1,
        "font-size": o.value.detailSize,
        x: o.value.x,
        y: o.value.extra.y,
        "fill-opacity": ".72",
        "font-weight": "440"
      }, M(o.value.extra.lines[0]), 9, e5)) : T("", !0)
    ], 8, Y3));
  }
};
function vc(e, t, n) {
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
      return [n5(t, n)];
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
function n5(e, t) {
  const n = (o, s) => e * o + " " + t * s;
  return `M${n(0.24, 0.92)} C${n(-0.06, 0.96)} ${n(-0.07, 0.42)} ${n(0.14, 0.36)}
    C${n(0.11, 0.12)} ${n(0.34, 0.02)} ${n(0.43, 0.14)}
    C${n(0.56, -0.1)} ${n(0.8, 0.02)} ${n(0.8, 0.29)}
    C${n(1.09, 0.29)} ${n(1.04, 0.89)} ${n(0.82, 0.86)}
    C${n(0.76, 1.05)} ${n(0.58, 1.01)} ${n(0.51, 0.91)}
    C${n(0.46, 1.01)} ${n(0.32, 1.04)} ${n(0.24, 0.92)}Z`;
}
function C2({ type: e, w: t, h: n }) {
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
const o5 = ["transform", "data-item"], s5 = ["d"], a5 = ["width", "height"], i5 = ["d", "stroke", "fill", "pointer-events", "stroke-width", "stroke-dasharray"], r5 = ["d", "stroke", "stroke-width"], l5 = ["fill", "font-size", "font-weight", "font-family"], c5 = ["x", "y"], au = {
  __name: "ShapeNode",
  props: { item: { type: Object, required: !0 }, interactive: Boolean },
  setup(e) {
    const t = e, n = U(() => vc(t.item.type, t.item.w, t.item.h)), o = U(
      () => ["system", "zone", "heading"].includes(t.item.type) || t.item.icon || t.item.detail
    ), s = U(() => hi(t.item.label, C2(t.item), t.item.fontSize, t.item.bold));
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
      }, null, 8, s5)) : T("", !0),
      e.interactive ? (y(), $("rect", {
        key: 1,
        width: e.item.w,
        height: l(qt)(e.item) ? Math.min(48, e.item.h) : e.item.h,
        fill: "transparent"
      }, null, 8, a5)) : T("", !0),
      b("path", {
        d: n.value[0],
        stroke: e.item.stroke,
        fill: e.item.fill,
        "pointer-events": l(qt)(e.item) ? "stroke" : null,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, i5),
      n.value[1] ? (y(), $("path", {
        key: 2,
        d: n.value[1],
        stroke: e.item.stroke,
        fill: "none",
        "stroke-width": e.item.strokeWidth
      }, null, 8, r5)) : T("", !0),
      o.value ? (y(), ae(t5, {
        key: 3,
        item: e.item
      }, null, 8, ["item"])) : e.item.label ? (y(), $("text", {
        key: 4,
        fill: e.item.color,
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 510,
        "font-family": l(Gi),
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, [
        (y(!0), $(J, null, me(s.value.lines, (r, c) => (y(), $("tspan", {
          key: c,
          x: s.value.x,
          y: s.value.y + c * s.value.step
        }, M(r), 9, c5))), 128))
      ], 8, l5)) : T("", !0)
    ], 8, o5));
  }
}, u5 = ["data-item"], d5 = { key: 0 }, f5 = ["d", "stroke", "stroke-width"], h5 = ["d", "stroke", "stroke-width", "stroke-dasharray"], p5 = ["d", "fill"], v5 = { key: 3 }, m5 = ["x", "y", "width", "height"], g5 = ["font-family"], y5 = ["x", "y"], b5 = {
  __name: "ConnectorNode",
  props: {
    item: { type: Object, required: !0 },
    line: { type: Object, required: !0 },
    interactive: Boolean,
    selected: Boolean
  },
  setup(e) {
    const t = e, n = U(() => t.line.caption);
    return (o, s) => (y(), $("g", {
      "data-item": e.interactive ? e.item.id : null,
      fill: "none"
    }, [
      e.item.label ? (y(), $("title", d5, M(e.item.label), 1)) : T("", !0),
      e.interactive ? (y(), $("path", {
        key: 1,
        d: e.line.path,
        stroke: e.selected ? "#9cc7ff" : "transparent",
        "stroke-width": e.selected ? e.item.strokeWidth + 6 : 16
      }, null, 8, f5)) : T("", !0),
      b("path", {
        d: e.line.path,
        stroke: e.item.stroke,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, h5),
      e.line.arrows ? (y(), $("path", {
        key: 2,
        d: e.line.arrows,
        fill: e.item.stroke
      }, null, 8, p5)) : T("", !0),
      e.item.label ? (y(), $("g", v5, [
        b("rect", {
          x: e.line.label.x - n.value.width / 2 - 5,
          y: e.line.label.y - n.value.height / 2 - 2,
          width: n.value.width + 10,
          height: n.value.height + 4,
          fill: "#ffffff",
          rx: "4"
        }, null, 8, m5),
        b("text", {
          fill: "#445c78",
          "font-size": "15",
          "font-weight": "540",
          "font-family": l(Gi),
          "text-anchor": "middle",
          "dominant-baseline": "central"
        }, [
          (y(!0), $(J, null, me(n.value.lines, (a, i) => (y(), $("tspan", {
            key: i,
            x: n.value.x,
            y: n.value.y + i * n.value.step
          }, M(a), 9, y5))), 128))
        ], 8, g5)
      ])) : T("", !0)
    ], 8, u5));
  }
}, w5 = {
  "stroke-linejoin": "round",
  "stroke-linecap": "round"
}, Zi = {
  __name: "DiagramScene",
  props: {
    page: { type: Object, required: !0 },
    interactive: Boolean,
    selection: { type: Array, default: () => [] }
  },
  setup(e) {
    const t = e, n = U(() => Qs(t.page)), o = U(() => new Set(t.selection)), s = U(() => t.page.shapes.filter((i) => i.type === "lane" || i.type === "zone")), a = U(() => t.page.shapes.filter((i) => i.type !== "lane" && i.type !== "zone"));
    return (i, r) => (y(), $("g", w5, [
      (y(!0), $(J, null, me(s.value, (c) => (y(), ae(au, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128)),
      (y(!0), $(J, null, me(e.page.connectors, (c) => (y(), ae(b5, {
        key: c.id,
        item: c,
        line: n.value.get(c.id),
        interactive: e.interactive,
        selected: o.value.has(c.id)
      }, null, 8, ["item", "line", "interactive", "selected"]))), 128)),
      (y(!0), $(J, null, me(a.value, (c) => (y(), ae(au, {
        key: c.id,
        item: c,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128))
    ]));
  }
}, Yi = 4 * 1024 * 1024, uo = 2e3, mc = 4096, ea = 4e3, st = 1e6, Go = ["#ffe589", "#ffc8dc", "#deceff", "#c6e6ff", "#bcf1d7", "#ffcfad", "#fffefb"], So = ["#273650", "#0b64ca", "#ad3164", "#7451c5", "#117457", "#b75020", "#ffffff"], gc = {
  note: [184, 176, Go[0], 21],
  text: [260, 56, So[0], 26],
  rectangle: [200, 104, Go[3], 20],
  ellipse: [180, 122, Go[4], 20],
  diamond: [192, 154, Go[2], 19],
  frame: [580, 400, "#7391b7", 22],
  pen: [1, 1, So[0], 20],
  comment: [24, 24, "#194fd1", 16],
  arrow: [154, 1, So[0], 20]
}, z2 = Object.keys(gc), k5 = (e) => gc[e][2];
function gs() {
  return crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join("");
}
const x5 = ["id", "type", "x", "y", "w", "h", "color", "text", "fontSize", "bold", "locked", "votes", "z"], $5 = {
  pen: ["points"],
  arrow: ["flipX", "flipY", "from", "to"],
  comment: ["author", "by", "at", "parent", "resolved"]
};
function S2() {
  throw Error(f("Ongeldige whiteboardgegevens. Controleer het bestand of de invoer."));
}
function Me(e) {
  e || S2();
}
const ba = (e) => !!e && typeof e == "object" && !Array.isArray(e), Cn = (e) => typeof e == "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(e) && !["__proto__", "constructor", "prototype"].includes(e), Ji = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), wo = (e, t, n) => Number.isFinite(e) && e >= t && e <= n, Ls = (e) => (Me(typeof e == "boolean"), e), M5 = (e) => (Me(Array.isArray(e) && e.length >= 2 && e.length <= mc), e.map((t) => (Me(Array.isArray(t) && t.length === 2 && t.every((n) => wo(n, 0, 1))), [...t])));
function _5(e) {
  Me(ba(e) && Object.keys(e).length <= 1e3);
  const t = {};
  for (const n of Object.keys(e).sort())
    Me(Cn(n) && e[n] === !0), t[n] = !0;
  return t;
}
function C5(e) {
  const { author: t, by: n, at: o, parent: s, resolved: a } = e;
  return Me(typeof t == "string" && t.length <= 100 && !new RegExp("\\p{Cs}", "u").test(t) && Cn(n)), Me(Number.isSafeInteger(o) && wo(o, 0, 864e13)), Me(s === null || Cn(s) && s !== e.id), { author: t, by: n, at: o, parent: s, resolved: Ls(a) };
}
function yc(e) {
  Me(ba(e) && Cn(e.id) && z2.includes(e.type));
  const { id: t, type: n, x: o, y: s, w: a, h: i, color: r, text: c, fontSize: d, bold: u, locked: h, votes: p, z: m } = e;
  Me(Object.keys(e).every((g) => x5.includes(g) || $5[n]?.includes(g))), Me(wo(o, -st, st) && wo(s, -st, st)), Me(wo(a, 1, 2e4) && wo(i, 1, 2e4)), Me(Ji(r) && wo(d, 10, 96) && Number.isSafeInteger(m)), Me(typeof c == "string" && c.length <= ea && !new RegExp("\\p{Cs}", "u").test(c));
  const v = {
    id: t,
    type: n,
    x: o,
    y: s,
    w: a,
    h: i,
    color: r,
    text: c,
    fontSize: d,
    bold: Ls(u),
    locked: Ls(h),
    votes: _5(p),
    z: m
  };
  if (n === "arrow") {
    v.flipX = Ls(e.flipX), v.flipY = Ls(e.flipY);
    for (const g of ["from", "to"])
      Object.hasOwn(e, g) && (Me(Cn(e[g]) && e[g] !== t), v[g] = e[g]);
  }
  return n === "comment" && Object.assign(v, C5(e)), n === "pen" && (v.points = M5(e.points)), v;
}
function fo(e, t = {}) {
  Me(z2.includes(e));
  const [n, o, s, a] = gc[e];
  return yc({
    id: gs(),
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
function pi(e) {
  const t = new Blob([JSON.stringify({ version: 1, items: e })], { type: "application/json" });
  if (t.size > Yi || e.length > uo)
    throw Error(f("Het whiteboard is te groot. Verwijder enkele objecten."));
  return t;
}
function Qi(e) {
  Me(ba(e) && e.version === 1 && Array.isArray(e.items)), Me(Object.keys(e).every((n) => ["version", "items"].includes(n))), Me(e.items.length <= uo);
  const t = e.items.map(yc);
  return Me(new Set(t.map((n) => n.id)).size === t.length), pi(t), { version: 1, items: t };
}
async function E2(e) {
  if (e == null || e.size === 0) return { version: 1, items: [] };
  Me(e.size <= Yi);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    S2();
  }
  return Qi(t);
}
const Ze = (e, t, n) => Math.min(n, Math.max(t, e)), Kt = (e) => Math.round(e * 100) / 100, Tt = (e) => Ze(Kt(e), -st, st), Ka = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Yt = ({ x: e, y: t, w: n, h: o }) => ({ x: e + n / 2, y: t + o / 2 }), vi = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y, mi = (e, t) => t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h;
function Ot(e, t = 0) {
  if (!e.length) return null;
  let n = 1 / 0, o = 1 / 0, s = -1 / 0, a = -1 / 0;
  for (const { x: i, y: r, w: c = 0, h: d = 0 } of e)
    n = Math.min(n, i), o = Math.min(o, r), s = Math.max(s, i + c), a = Math.max(a, r + d);
  return { x: n - t, y: o - t, w: s - n + t * 2, h: a - o + t * 2 };
}
function un(e, t, n) {
  return { ...e, x: Tt(e.x + t), y: Tt(e.y + n) };
}
function bc(e, t) {
  const n = Yt(e);
  return un(e, t.x - n.x, t.y - n.y);
}
function wc(e, t) {
  const n = (o) => o.type === "frame" ? 0 : o.type === "arrow" ? 1 : 2;
  return n(e) - n(t) || e.z - t.z || (e.id < t.id ? -1 : 1);
}
function ls(e, t) {
  const n = e.filter((s) => s.type === "frame");
  if (!n.length) return e;
  const o = new Set(e.map((s) => s.id));
  return t.filter((s) => o.has(s.id) || n.some((a) => mi(a, s)));
}
function z5(e, t) {
  return {
    x: Tt(e.x),
    y: Tt(e.y),
    w: Ze(Kt(e.w), t, 2e4),
    h: Ze(Kt(e.h), t, 2e4)
  };
}
function kc(e, t, n, o, s = [], a = !1) {
  const i = o ? { color: o } : {};
  if (n !== "pen" && a) return bc(fo(n, i), e);
  const r = n === "arrow", c = z5(Ot(n === "pen" ? s : [e, t]), r || n === "pen" ? 1 : 44);
  if (r && Object.assign(i, { flipX: t.x < e.x, flipY: t.y < e.y }), n === "pen") {
    const d = (u) => Ze(Math.round(u * 1e4) / 1e4, 0, 1);
    i.points = s.map((u) => [d((u.x - c.x) / c.w), d((u.y - c.y) / c.h)]), i.points.length === 1 && i.points.push([1, 1]);
  }
  return fo(n, { ...c, ...i });
}
function S5(e, t, n, o) {
  const s = ["pen", "arrow"].includes(e.type) ? 1 : 40, a = t.includes("w"), i = t.includes("n"), r = Ze(Kt(e.w + (a ? -n : n)), s, 2e4), c = Ze(Kt(e.h + (i ? -o : o)), s, 2e4), d = Tt(e.x + (a ? e.w - r : 0)), u = Tt(e.y + (i ? e.h - c : 0));
  return { ...e, x: d, y: u, w: r, h: c };
}
function E5(e, t) {
  const n = Ot(e), o = Yt(n);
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
const gn = (e) => e && ["note", "text", "rectangle", "ellipse", "diamond"].includes(e.type), ys = (e) => e.type === "arrow" && !!(e.from || e.to);
function iu(e, t, n = "") {
  return e.findLast(
    (o) => gn(o) && o.id !== n && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h
  );
}
function ru(e, t) {
  const n = Yt(e), o = t.x - n.x, s = t.y - n.y, a = Math.abs(o) / (e.w / 2), i = Math.abs(s) / (e.h / 2), r = e.type === "ellipse" ? Math.hypot(a, i) : e.type === "diamond" ? a + i : Math.max(a, i), c = Math.min(1, 1 / r + 7 / Math.max(1, Ka(n, t)));
  return { x: n.x + o * c, y: n.y + s * c };
}
function O5(e) {
  const { x: t, y: n, w: o, h: s, flipX: a, flipY: i } = e;
  return [
    { x: t + (a ? o : 0), y: n + (i ? s : 0) },
    { x: t + (a ? 0 : o), y: n + (i ? 0 : s) }
  ];
}
function so(e, t) {
  if (!ys(e)) return e;
  const n = t.get(e.from), o = t.get(e.to), [s, a] = O5(e), i = gn(n) ? ru(n, gn(o) ? Yt(o) : a) : s, r = gn(o) ? ru(o, gn(n) ? Yt(n) : s) : a;
  return {
    ...e,
    x: Kt(Math.min(i.x, r.x)),
    y: Kt(Math.min(i.y, r.y)),
    w: Math.max(1, Kt(Math.abs(r.x - i.x))),
    h: Math.max(1, Kt(Math.abs(r.y - i.y))),
    flipX: r.x < i.x,
    flipY: r.y < i.y
  };
}
function xc(e) {
  return {
    ...e,
    x: Tt(e.x),
    y: Tt(e.y),
    w: Ze(e.w, 1, 2e4),
    h: Ze(e.h, 1, 2e4)
  };
}
function O2(e, t, n) {
  const o = /* @__PURE__ */ new Map(), s = { ...e };
  return gn(t) && (s.from = t.id, o.set(t.id, t)), gn(n) && (s.to = n.id, o.set(n.id, n)), xc(so(s, o));
}
function $c(e, t, n = "#617295") {
  return O2(kc(Yt(e), Yt(t), "arrow", n), e, t);
}
function j2(e, t) {
  const n = xc(so(e, t));
  return delete n.from, delete n.to, n;
}
function j5(e, t, n) {
  const o = new Map(e.map((s) => [s.id, gs()]));
  return e.map((s) => {
    const a = un({ ...xc(s), id: o.get(s.id), votes: {}, locked: !1 }, t, n);
    for (const i of ["from", "to"])
      o.has(s[i]) ? a[i] = o.get(s[i]) : delete a[i];
    return a;
  });
}
const Mc = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif', A5 = 'Arial, "Liberation Sans", sans-serif', Ia = typeof document > "u" ? null : document.createElement("canvas").getContext("2d");
function fl(e) {
  const t = e.slice(1).match(/../g).map((i) => Number.parseInt(i, 16) / 255), [n, o, s] = t.map((i) => i <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4), a = 0.2126 * n + 0.7152 * o + 0.0722 * s;
  return a >= 0.28 ? "#1b2840" : a >= 0.18 ? "#000000" : "#ffffff";
}
function L5(e, t, n, o) {
  let s = "";
  for (const a of e) {
    if (s && !o(s + a) && (t.push(s), s = ""), t.length >= n) break;
    s += a;
  }
  return s;
}
function T5(e, t, n, o, s, a) {
  Ia && (Ia.font = (s ? "bold " : "") + o + "px " + a);
  const i = (c) => (Ia ? Ia.measureText(c).width : c.length * o * 0.56) <= t, r = [];
  for (const c of e.split(`
`)) {
    let d = "";
    for (const u of c.split(/\s+/)) {
      if (d && !i(d + " " + u) && (r.push(d), d = ""), i(u))
        d = d ? d + " " + u : u;
      else if (d = L5(u, r, n, i), r.length >= n) return { lines: r, clipped: !0 };
      if (r.length >= n) return { lines: r, clipped: !0 };
    }
    if (r.length >= n) return { lines: r, clipped: !0 };
    r.push(d);
  }
  return { lines: r, clipped: !1 };
}
function P5(e, t, n, o) {
  const s = e === "frame", a = s || e === "text", i = e === "diamond" ? 0.49 : e === "ellipse" ? 0.72 : 1, r = e === "text" ? 0 : i < 1 ? 3 : 14, c = t * i - (s ? 54 : r * 2), d = e === "note" && n >= 80 && o && Object.keys(o).length ? 22 : 0, u = e === "rectangle" && n <= 50 ? 6 : r, h = s ? Math.min(n, 59) : n * i - u * 2 - d;
  return { frame: s, left: a, margin: r, width: c, height: h, footer: d };
}
function I5({ type: e, text: t, w: n, h: o, fontSize: s, bold: a, votes: i }, r = Mc) {
  if (!t || ["pen", "arrow"].includes(e)) return null;
  const { frame: c, left: d, margin: u, width: h, height: p, footer: m } = P5(e, n, o, i);
  if (h < 10 || p < 10) return null;
  let v = Math.min(s, Math.floor(p / 1.22)), g;
  for (; ; ) {
    const k = c ? 1 : Ze(Math.floor(p / (v * 1.22)), 1, 200);
    if (g = T5(t, h, k, v, a, r), !g.clipped || v <= 12) break;
    v = Math.max(12, Math.floor(v * 0.85));
  }
  if (g.clipped) {
    const k = g.lines.length - 1;
    g.lines[k] = Array.from(g.lines[k]).slice(0, -2).join("") + "…";
  }
  const w = v * 1.22, x = c ? p / 2 : (o - m) / 2;
  return {
    lines: g.lines,
    x: c ? 38 : d ? u : n / 2,
    y: x - (g.lines.length - 1) * w / 2 + v * 0.34,
    anchor: d ? "start" : "middle",
    size: v,
    step: w
  };
}
function D5({ w: e, h: t, flipX: n, flipY: o }) {
  t === 1 && e > 1 && (t = 0), e === 1 && t > 1 && (e = 0);
  const s = n ? 0 : e, a = o ? 0 : t, i = Math.atan2(2 * a - t, 2 * s - e), r = Math.min(16, 0.45 * Math.hypot(e, t)), c = (d) => [Kt(s - r * Math.cos(d)), Kt(a - r * Math.sin(d))];
  return "M" + [e - s, t - a] + "L" + [s, a] + "M" + c(i - 0.49) + "L" + [s, a] + " " + c(i + 0.49);
}
function R5({ w: e, h: t, points: n }) {
  return "M" + n.map(([o, s]) => [Kt(o * e), Kt(s * t)]).join("L");
}
const N5 = ["transform", "aria-description"], B5 = {
  key: 0,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  fill: "none"
}, V5 = ["d"], F5 = ["d", "stroke", "stroke-width"], q5 = { key: 1 }, H5 = ["width", "height"], U5 = ["width", "height", "fill"], W5 = ["width", "height", "stroke"], K5 = ["width", "height", "fill"], G5 = ["fill"], X5 = { key: 2 }, Z5 = ["d"], Y5 = ["d"], J5 = ["d", "fill"], Q5 = ["d"], ev = ["width", "height"], tv = ["fill", "stroke"], nv = ["cx", "cy", "rx", "ry"], ov = ["points"], sv = ["width", "height", "rx"], av = ["font-family", "font-size", "font-weight", "text-anchor", "fill"], iv = ["x", "y"], rv = ["transform", "color"], lv = ["width", "fill", "stroke"], cv = ["fill"], uv = ["x", "font-family"], dv = ["transform"], _c = {
  __name: "BoardItem",
  props: {
    item: { type: Object, required: !0 },
    editing: Boolean,
    exporting: Boolean,
    voted: Boolean
  },
  setup(e) {
    const t = e, n = U(() => t.item), o = U(() => ["arrow", "pen"].includes(n.value.type)), s = U(() => n.value.type === "arrow" ? D5(n.value) : R5(n.value)), a = U(() => Math.min(17, n.value.h / 7, n.value.w / 7)), i = U(() => {
      const { w: m, h: v } = n.value, g = Math.min(6, m / 4, v / 4);
      return `M${g} 0H${m - g}Q${m} 0 ${m} ${g}V${v - a.value}L${m - a.value} ${v}H${g}Q0 ${v} 0 ${v - g}V${g}Q0 0 ${g} 0Z`;
    }), r = U(() => t.exporting ? A5 : Mc), c = U(() => t.editing ? null : I5(n.value, r.value)), d = U(() => {
      const m = n.value.color;
      return t.exporting ? m : m === "#566987" ? "var(--wb-sub)" : m === So[0] ? "var(--wb-ink)" : m;
    }), u = U(() => n.value.type === "frame" ? t.exporting ? So[0] : "var(--wb-ink)" : n.value.type === "text" ? d.value : fl(n.value.color)), h = U(() => Object.keys(n.value.votes).length), p = U(() => {
      if (t.exporting || !h.value) return;
      const m = { count: h.value };
      return t.voted ? f("Stemmen: {count}, inclusief jouw stem", m) : f("Stemmen: {count}", m);
    });
    return (m, v) => (y(), $("g", {
      transform: "translate(" + n.value.x + " " + n.value.y + ")",
      "aria-description": p.value
    }, [
      o.value ? (y(), $("g", B5, [
        e.exporting ? T("", !0) : (y(), $("path", {
          key: 0,
          d: s.value,
          stroke: "transparent",
          "stroke-width": "16",
          "pointer-events": "stroke"
        }, null, 8, V5)),
        b("path", {
          d: s.value,
          stroke: d.value,
          "stroke-width": n.value.type === "pen" ? 3 : 3.5
        }, null, 8, F5)
      ])) : n.value.type === "frame" ? (y(), $("g", q5, [
        b("rect", {
          y: "3",
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "#263d65",
          opacity: ".055",
          "pointer-events": "none"
        }, null, 8, H5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: e.exporting ? "#ffffff" : "var(--wb-paper)",
          "pointer-events": "none"
        }, null, 8, U5),
        b("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "none",
          stroke: e.exporting ? "#d9e0ed" : "var(--wb-line)",
          "stroke-width": "1.5"
        }, null, 8, W5),
        b("rect", {
          width: n.value.w,
          height: Math.min(59, n.value.h),
          rx: "17",
          fill: n.value.color,
          "fill-opacity": ".065"
        }, null, 8, K5),
        n.value.w > 30 && n.value.h > 42 ? (y(), $("rect", {
          key: 0,
          x: "19",
          y: "18",
          width: "7",
          height: "24",
          rx: "3.5",
          fill: n.value.color
        }, null, 8, G5)) : T("", !0)
      ])) : n.value.type === "note" ? (y(), $("g", X5, [
        b("path", {
          d: i.value,
          transform: "translate(0 4)",
          fill: "#193561",
          opacity: ".055"
        }, null, 8, Z5),
        b("path", {
          d: i.value,
          transform: "translate(0 2)",
          fill: "#193561",
          opacity: ".08"
        }, null, 8, Y5),
        b("path", {
          d: i.value,
          fill: n.value.color,
          stroke: "#1b2840",
          "stroke-opacity": ".04"
        }, null, 8, J5),
        b("path", {
          d: "M" + [n.value.w - a.value, n.value.h] + "v-" + a.value + "h" + a.value + "Z",
          fill: "#172339",
          opacity: ".14"
        }, null, 8, Q5)
      ])) : n.value.type === "text" ? (y(), $("rect", {
        key: 3,
        width: n.value.w,
        height: n.value.h,
        fill: "transparent"
      }, null, 8, ev)) : (y(), $("g", {
        key: 4,
        fill: n.value.color,
        stroke: l(fl)(n.value.color),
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
        }, null, 8, nv)) : n.value.type === "diamond" ? (y(), $("polygon", {
          key: 1,
          points: [n.value.w / 2, 0, n.value.w, n.value.h / 2, n.value.w / 2, n.value.h, 0, n.value.h / 2].join(" ")
        }, null, 8, ov)) : (y(), $("rect", {
          key: 2,
          width: n.value.w,
          height: n.value.h,
          rx: n.value.h <= 50 ? n.value.h / 2 : 16
        }, null, 8, sv))
      ], 8, tv)),
      c.value ? (y(), $("text", {
        key: 5,
        "font-family": r.value,
        "font-size": c.value.size,
        "font-weight": n.value.bold ? 700 : 400,
        "text-anchor": c.value.anchor,
        fill: u.value,
        "pointer-events": "none"
      }, [
        (y(!0), $(J, null, me(c.value.lines, (g, w) => (y(), $("tspan", {
          key: w,
          x: c.value.x,
          y: c.value.y + w * c.value.step
        }, M(g), 9, iv))), 128))
      ], 8, av)) : T("", !0),
      h.value ? (y(), $("g", {
        key: 6,
        transform: "translate(8 " + Math.max(3, n.value.h - 32) + ")",
        "pointer-events": "none",
        color: e.voted ? "#fff" : "#24416a"
      }, [
        b("rect", {
          width: h.value > 99 ? 65 : 52,
          height: "25",
          rx: "12.5",
          fill: e.voted ? "#155fc4" : "#fff",
          stroke: e.voted ? "#155fc4" : "#afc2d7"
        }, null, 8, lv),
        b("path", {
          d: "M11 11H7v9h4zm0 0 4-6q3 0 2 4l-.3 1H21q2 0 1.5 2l-1.6 6Q20.5 20 19 20h-8",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
          fill: e.voted ? "currentColor" : "none"
        }, null, 8, cv),
        b("text", {
          x: h.value > 99 ? 42 : 35,
          y: "17.5",
          "font-family": r.value,
          "font-size": "15",
          "font-weight": "700",
          fill: "currentColor",
          "text-anchor": "middle"
        }, M(h.value), 9, uv)
      ], 8, rv)) : T("", !0),
      n.value.locked && !e.exporting ? (y(), $("g", {
        key: 7,
        transform: "translate(" + (n.value.w - 8) + " 6)",
        "pointer-events": "none"
      }, [...v[0] || (v[0] = [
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
      ])], 8, dv)) : T("", !0)
    ], 8, N5));
  }
}, fv = ["viewBox"], er = {
  __name: "BoardPreview",
  props: {
    items: { type: Array, required: !0 },
    frame: Object,
    padding: { type: Number, default: 24 }
  },
  setup(e) {
    const t = e, n = U(() => {
      const s = new Map(t.items.map((a) => [a.id, a]));
      return t.items.filter((a) => a.type !== "comment").map((a) => so(a, s)).filter((a) => !t.frame || vi(t.frame, a)).sort(wc);
    }), o = U(() => {
      const s = Ot(t.frame ? [t.frame] : n.value, t.padding);
      return s ? [s.x, s.y, s.w, s.h].join(" ") : "0 0 1 1";
    });
    return (s, a) => (y(), $("svg", {
      viewBox: o.value,
      class: "wb-preview",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      (y(!0), $(J, null, me(n.value, (i) => (y(), ae(_c, {
        key: i.id,
        item: i,
        exporting: ""
      }, null, 8, ["item"]))), 128))
    ], 8, fv));
  }
}, A2 = "#273650", Cc = "#566987", cs = "#ffeb99", us = "#baf2dc", ds = "#c5e3ff", ta = "#ffcbda", zc = "#ddd4ff", hv = "#ffd6ae", wa = "#15966d", ka = "#2872d7", L2 = "#8055ce", tr = "#d75674", Sc = "#e68d29";
function xa(e, t, n, o, s, a, i, r, c = !1) {
  return fo(e, { x: t, y: n, w: o, h: s, text: a, color: i, fontSize: r, bold: c });
}
const na = (e, t, n, o, s, a = 20, i = A2, r = !1) => xa("text", e, t, n, o, s, i, a, r), $a = (e, t, n, o, s, a) => xa("frame", e, t, n, o, s, a, 24, !0), ao = (e, t, n, o, s, a, i = 22) => xa("note", e, t, n, o, s, a, i), T2 = (e, t, n, o, s, a, i = 21) => xa("rectangle", e, t, n, o, s, a, i, !0);
function Ma(e, t, n, o) {
  return [
    na(0, 0, 908, 58, e, 44, A2, !0),
    na(1, 63, 998, 34, t, 21, Cc),
    T2(1036, 12, 204, 44, n, o, 17)
  ];
}
function pv() {
  const e = Ma(
    f("De eerste week in Orbit"),
    f("Van een eerste bezoek tot het eerste gedeelde project. Waar loopt een nieuw team vast?"),
    f("Klantreis"),
    zc
  ), t = [
    [
      f("Ontdekken"),
      f("Een eerste indruk"),
      f("“Kan ik mijn eigen bestanden meenemen?”"),
      f("Toon een voorbeeldproject met geïmporteerde bestanden."),
      ds,
      ka
    ],
    [
      f("Instellen"),
      f("Een leeg scherm"),
      f("“Ik weet niet met welk sjabloon ik moet beginnen.”"),
      f("Stel een sjabloon voor op basis van het teamdoel."),
      cs,
      Sc
    ],
    [
      f("Uitnodigen"),
      f("De eerste collega"),
      f("“Wat kan mijn collega straks zien?”"),
      f("Laat de toegangsrechten zien voordat de uitnodiging vertrekt."),
      ta,
      tr
    ],
    [
      f("Terugkomen"),
      f("Een nieuw ritme"),
      f("“Ik wil meteen zien wat er is veranderd.”"),
      f("Begin de volgende sessie met een overzicht van nieuwe reacties."),
      us,
      wa
    ]
  ];
  let n;
  for (const [o, [s, a, i, r, c, d]] of t.entries()) {
    const u = o * 318, h = T2(u + 24, 142, 238, 66, o + 1 + "   " + s, c, 23);
    n && e.push($c(n, h)), e.push(
      h,
      $a(u, 242, 286, 372, a, d),
      ao(u + 22, 316, 242, 147, i, c, 22),
      na(u + 23, 485, 232, 27, f("Experiment"), 17, Cc, !0),
      na(u + 23, 519, 237, 72, r, 19)
    ), n = h;
  }
  return e;
}
function vv() {
  const e = Ma(
    f("Terugblik op de sprint"),
    f("Denk terug aan de afgelopen twee weken. Stem op de verandering die het meeste oplevert."),
    f("Teamoverleg"),
    us
  ), t = [
    [
      f("Starten"),
      f("Wat willen we proberen?"),
      wa,
      us,
      f("Test de eerste versie met twee klanten"),
      f("Spreek af wie de release begeleidt"),
      f("Reserveer tijd voor kleine verbeteringen")
    ],
    [
      f("Stoppen"),
      f("Wat kost te veel energie?"),
      tr,
      ta,
      f("Vergaderen zonder besluit of eigenaar"),
      f("Alle controles tot vrijdag uitstellen"),
      f("Dezelfde update in drie kanalen zetten")
    ],
    [
      f("Doorgaan"),
      f("Wat werkt al goed?"),
      ka,
      ds,
      f("Samen lastige fouten uitzoeken"),
      f("Demo’s van vijf minuten op donderdag"),
      f("Ontwerp en techniek samen laten starten")
    ]
  ];
  for (const [n, [o, s, a, i, r, c, d]] of t.entries()) {
    const u = n * 424;
    e.push(
      $a(u, 140, 392, 454, o, a),
      na(u + 24, 204, 350, 34, s, 19, Cc),
      ao(u + 22, 259, 164, 162, r, i, 20),
      ao(u + 207, 259, 164, 162, c, n === 1 ? hv : cs, 20),
      ao(u + 22, 444, 349, 123, d, i, 21)
    );
  }
  return e;
}
function mv() {
  const e = Ma(
    f("Een warm welkom"),
    f("Hoe helpen we nieuwe collega’s zich al op de eerste dag thuis te voelen?"),
    f("Brainstorm"),
    cs
  ), t = xa("ellipse", 497, 287, 246, 168, f("Mijn eerste werkdag"), cs, 28, !0), n = [
    [
      0,
      140,
      f("Vooraf"),
      ka,
      ds,
      f("Stuur een persoonlijk welkomstbericht"),
      f("Deel een korte rondleiding op video")
    ],
    [824, 140, f("Kennismaken"), L2, zc, f("Koppel een vast aanspreekpunt"), f("Plan een lunch met het team")],
    [0, 410, f("Aan de slag"), wa, us, f("Geef één kleine, haalbare opdracht"), f("Werk het eerste uur samen")],
    [824, 410, f("Terugblikken"), tr, ta, f("Vraag wat nog onduidelijk is"), f("Sluit af met een eerste succes")]
  ];
  e.push(t);
  for (const [o, s, a, i, r, c, d] of n) {
    const u = ao(o + 22, s + 72, 176, 146, c, r, 20), h = ao(o + 219, s + 72, 176, 146, d, r, 20);
    e.push($a(o, s, 416, 239, a, i), u, h, $c(t, o === 0 ? h : u, i));
  }
  return e;
}
function gv() {
  const e = Ma(
    f("Vernieuwing van de website"),
    f("Van concept tot publicatie. Verplaats een kaart zodra de volgende stap kan beginnen."),
    f("Projectbord"),
    ds
  ), t = [
    [
      f("Te doen"),
      ka,
      ds,
      f("Mobiele navigatie testen"),
      f("Nieuwe productfoto’s uitzoeken"),
      f("Prijzen vergelijken op kleine schermen")
    ],
    [f("Bezig"), Sc, cs, f("Klantverhalen inkorten"), f("Een nieuwe aanmeldknop ontwerpen")],
    [f("Ter beoordeling"), L2, zc, f("Contrast van de huisstijl controleren")],
    [f("Klaar"), wa, us, f("Oude pagina’s doorverwijzen"), f("Nieuwe structuur afstemmen")]
  ];
  for (const [n, [o, s, a, ...i]] of t.entries()) {
    const r = n * 318;
    e.push($a(r, 140, 286, 466, o, s));
    for (const [c, d] of i.entries()) e.push(ao(r + 20, 211 + c * 128, 246, 109, d, a, 21));
  }
  return e;
}
function yv() {
  const e = Ma(
    f("Lancering van de mobiele app"),
    f("Wat helpt of belemmert ons bij de introductie bij zakelijke klanten?"),
    f("SWOT-analyse"),
    ta
  ), t = [
    [
      f("Sterktes"),
      wa,
      us,
      f("Vaste groep actieve testers"),
      f("Bestaande koppelingen"),
      f("Ervaren supportteam")
    ],
    [f("Zwaktes"), tr, ta, f("Lange insteltijd"), f("Beperkte offline toegang"), f("Weinig trainingsmateriaal")],
    [
      f("Kansen"),
      ka,
      ds,
      f("Nieuwe partnerkanalen"),
      f("Vraag vanuit buitendienst"),
      f("Pilot met drie organisaties")
    ],
    [
      f("Bedreigingen"),
      Sc,
      cs,
      f("Nieuwe inkoopeisen"),
      f("Twee grote concurrenten"),
      f("Krappe planning voor de zomer")
    ]
  ];
  for (const [n, [o, s, a, ...i]] of t.entries()) {
    const r = n % 2 * 634, c = 141 + Math.floor(n / 2) * 259;
    e.push($a(r, c, 606, 234, o, s));
    for (const [d, u] of i.entries()) e.push(ao(r + 20 + d * 193, c + 71, 179, 141, u, a, 20));
  }
  return e;
}
const gi = {
  journey: { title: f("Klantreis"), hint: f("Breng belangrijke momenten en knelpunten in kaart."), build: pv },
  brainstorm: { title: f("Brainstorm"), hint: f("Verzamel ideeën en kies samen een richting."), build: mv },
  retro: { title: f("Terugblik"), hint: f("Bespreek wat je wilt starten, stoppen en behouden."), build: vv },
  kanban: { title: f("Kanbanbord"), hint: f("Verplaats werk van idee naar voltooiing."), build: gv },
  swot: { title: f("SWOT-analyse"), hint: f("Leg interne en externe factoren naast elkaar."), build: yv }
};
function Ec(e, t) {
  Me(Object.hasOwn(gi, e));
  const n = gi[e].build(), o = Yt(Ot(n));
  return n.map((s) => un(s, t.x - o.x, t.y - o.y));
}
const P2 = Object.entries(gi).map(([e, { title: t, hint: n }]) => ({
  name: e,
  title: t,
  hint: n,
  items: Ec(e, { x: 0, y: 0 })
}));
function Xo(e, t, n, o) {
  const s = e.createLinearGradient(0, t, 0, n);
  return o.forEach((a, i) => s.addColorStop(i / (o.length - 1), a)), s;
}
function sn(e, t, n) {
  e.fillStyle = t, e.beginPath();
  for (const [o, s] of n) e.lineTo(o, s);
  e.closePath(), e.fill();
}
function Da(e, t, n, o, s, a) {
  const i = [];
  for (let r = 1; r < n.length; r++) {
    const [c, d] = n[r - 1], [u, h] = n[r];
    for (let p = c; p < u; p += 4) {
      const m = d + (h - d) * (p - c) / (u - c);
      i.push([p, m + (Math.sin(p * 0.038) + Math.sin(p * 0.16) * 0.45 + t()) * a]);
    }
  }
  sn(e, s, [[0, o], ...i, [1800, o]]);
}
function hl(e, t, n, o, s, a) {
  e.fillStyle = a, e.fillRect(n - s * 0.014, o - s, s * 0.028, s);
  for (let i = 1; i < 13; i++) {
    const r = (0.035 + 0.012 * i) * s, c = o - s + i * s * 0.064;
    sn(e, a, [
      [n, c - s * 0.08],
      [n + r * (0.7 + t() * 0.46), c + s * 0.09],
      [n, c + s * 0.014],
      [n - r * (0.7 + t() * 0.46), c + s * 0.1]
    ]);
  }
}
function bv(e, t) {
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
  Da(e, t, n, 705, Xo(e, 350, 667, ["#ce7778", "#ffc398"]), 3), Da(e, t, o, 705, Xo(e, 277, 660, ["#835c76", "#da9195"]), 3.5), sn(e, "#efa68c", [
    [280, 268],
    [325, 340],
    [308, 336],
    [363, 404],
    [340, 364],
    [399, 403]
  ]), sn(e, "#c88282", [
    [1799, 242],
    [1619, 399],
    [1658, 390],
    [1614, 440],
    [1740, 339]
  ]), Da(e, t, s, 705, Xo(e, 420, 667, ["#4a4b70", "#987687"]), 2.4), Da(e, t, [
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
  ], 705, Xo(e, 445, 700, ["#1a3954", "#524968"]), 3);
  for (let i = 0; i < 1800; i += 3) {
    const r = 692 - 76 * Math.pow(Math.abs(i - 890) / 890, 1.56);
    hl(e, t, i, r, 5 + t() * 44 * Math.abs(i - 890) / 890, "#283851"), e.fillRect(i, r - 1, 4, 706 - r);
  }
}
function wv(e, t) {
  e.fillStyle = Xo(e, 700, 1200, ["#f9b294", "#cc8385", "#796883", "#384466"]), e.fillRect(0, 700, 1800, 500);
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
function kv(e) {
  e.fillStyle = "#392d47", e.fillRect(1058, 724, 3, 118), sn(e, "#ffecbf", [
    [1055, 733],
    [1055, 827],
    [994, 827]
  ]), sn(e, "#f9b68a", [
    [1065, 755],
    [1065, 827],
    [1106, 827]
  ]), sn(e, "#302d46", [
    [988, 835],
    [1120, 835],
    [1095, 850],
    [1004, 850]
  ]), sn(e, "#4e355660", [
    [998, 855],
    [1109, 855],
    [1089, 860],
    [1021, 862]
  ]), sn(e, "#ffddac55", [
    [1005, 866],
    [1056, 867],
    [1053, 951]
  ]);
}
function xv(e, t) {
  const n = "#10283e";
  sn(e, n, [
    [0, 706],
    [86, 763],
    [243, 842],
    [530, 1e3],
    [689, 1199],
    [0, 1200]
  ]);
  for (let o = 0; o < 155; o++) {
    const s = t() * 695, a = 741 + s * 0.68;
    hl(e, t, s, a, (60 + t() * 206) * (1.04 - s / 1055), n);
  }
  sn(e, "#0c2135", [
    [1228, 1200],
    [1410, 1123],
    [1570, 1054],
    [1800, 934],
    [1800, 1200]
  ]);
  for (let o = 0; o < 78; o++) {
    const s = 1275 + t() * 540, a = 1210 - (s - 1275) * 0.46;
    hl(e, t, s, a, (85 + t() * 240) * ((s - 1275) / 490), "#0c2135");
  }
}
function I2() {
  const e = document.createElement("canvas");
  e.width = 1800, e.height = 1200;
  const t = e.getContext("2d");
  let n = 9034;
  const o = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0, n / 4294967296);
  t.fillStyle = Xo(t, 0, 656, ["#55587c", "#c07689", "#ffac85", "#ffdb95"]), t.fillRect(0, 0, 1800, 700);
  const s = t.createRadialGradient(1180, 338, 82, 1180, 338, 500);
  s.addColorStop(0, "#ffca82cd"), s.addColorStop(1, "#ffbb7200"), t.fillStyle = s, t.fillRect(0, 0, 1800, 700), t.fillStyle = "#fff3c4", t.beginPath(), t.arc(1180, 338, 93, 0, 2 * Math.PI), t.fill(), bv(t, o), wv(t, o), kv(t), xv(t, o);
  const a = t.getImageData(0, 0, e.width, e.height);
  for (let i = 0; i < a.data.length; i += 4) {
    const r = (o() - 0.5) * 8;
    for (let c = 0; c < 3; c++) a.data[i + c] += r;
  }
  return t.putImageData(a, 0, 0), e;
}
const Uo = {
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
const lu = (...e) => {
  const t = /* @__PURE__ */ new Set();
  for (const n of e)
    if (typeof n == "string")
      for (const o of n.split(/\s+/))
        o && t.add(o);
  return [...t].join(" ");
};
function Ar(e) {
  return e != null;
}
function $v(e, t = {}) {
  const n = t.attributeNames ?? {}, o = (p) => n[p] ?? p, s = e.size ?? e.width ?? Uo.width, a = e.size ?? e.height ?? Uo.height, i = e.aliases?.filter((p) => typeof p == "string" && p.trim() !== "").map((p) => `lucide-${p}`) ?? [], r = [...e.name ? [`lucide-${e.name}`] : [], ...i], c = t.className?.split(" ").filter(Boolean) ?? [], d = t.includeDefaultClasses === !1 ? lu(...c) : lu("lucide", ...r, ...c);
  let u = t.strokeWidth ?? Uo["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const p = Number(u) * Number(e.size ?? e.width ?? Uo.width) / Number(t.size ?? t.width ?? Uo.width);
    Number.isFinite(p) && (u = p);
  }
  return [
    "svg",
    {
      ...Object.entries(Uo).reduce((p, [m, v]) => (p[o(m)] = v, p), {}),
      ..."color" in t && t.color && {
        [o("stroke")]: t.color
      },
      ..."size" in t && Ar(t.size) && {
        [o("width")]: t.size,
        [o("height")]: t.size
      },
      ..."width" in t && Ar(t.width) && {
        [o("width")]: t.width
      },
      ..."height" in t && Ar(t.height) && {
        [o("height")]: t.height
      },
      [o("stroke-width")]: u,
      ...d && {
        [o("class")]: d
      },
      [o("viewBox")]: `0 0 ${s} ${a}`,
      ...t.hasA11yProp === !1 ? {
        [o("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    e.node.map((p) => {
      const [m, v, g] = p, w = t.nonScalingStroke ? { [o("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return g ? [m, w, g] : [m, w];
    })
  ];
}
const Mv = (e) => {
  if (e == null || typeof e != "object")
    return !1;
  for (const t in e)
    if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null)
      return !0;
  return !1;
};
const _v = (e) => e === "";
const Cv = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
const zv = /* @__PURE__ */ Symbol("lucide-icons");
function Sv() {
  return Co(zv, {});
}
const cu = (...e) => {
  const t = e.find((n) => n != null);
  return _v(t) || t === !0;
}, Ev = ({
  name: e,
  iconNode: t,
  "icon-node": n,
  icon: o = {
    name: e && Cv(e),
    node: t ?? n ?? [],
    size: 24,
    aliases: []
  },
  absoluteStrokeWidth: s,
  "absolute-stroke-width": a,
  nonScalingStroke: i,
  "non-scaling-stroke": r,
  strokeWidth: c,
  "stroke-width": d,
  size: u,
  width: h = u,
  height: p = u,
  color: m,
  ...v
}, { slots: g }) => {
  const {
    size: w,
    color: x,
    strokeWidth: k = 2,
    absoluteStrokeWidth: _ = !1,
    nonScalingStroke: z = !1,
    class: S = ""
  } = Sv(), C = cu(
    s,
    a,
    _
  ), E = cu(
    i,
    r,
    z
  );
  delete v.class;
  const B = g.default?.(), [, D, V = []] = $v(o, {
    color: m ?? x,
    width: h ?? u ?? w,
    height: p ?? u ?? w,
    strokeWidth: c ?? d ?? k,
    absoluteStrokeWidth: C,
    nonScalingStroke: E,
    className: S,
    hasA11yProp: Mv(v),
    attributes: v
  });
  return Jt("svg", D, [
    ...V.map(([F, H]) => Jt(F, H)),
    ...B ?? []
  ]);
};
function oe(e, t = []) {
  const n = typeof e == "string" ? {
    name: e,
    node: t
  } : e;
  return (o, { slots: s }) => Jt(
    Ev,
    {
      ...o,
      icon: n
    },
    s.default ? { default: s.default } : void 0
  );
}
const Ov = {
  name: "align-center-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4", key: "14d6g8" }],
    ["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4", key: "1e2lrw" }],
    ["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1", key: "1fkdwx" }],
    ["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1", key: "1euafb" }]
  ]
}, jv = oe(Ov);
const Av = {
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
}, Lv = oe(Av);
const Tv = {
  name: "align-horizontal-justify-center",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M12 2v20", key: "t6zp3m" }]
  ]
}, Pv = oe(Tv);
const Iv = {
  name: "align-horizontal-justify-end",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "12", y: "7", rx: "2", key: "1ht384" }],
    ["path", { d: "M22 2v20", key: "40qfg1" }]
  ]
}, Dv = oe(Iv);
const Rv = {
  name: "align-horizontal-justify-start",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "6", y: "5", rx: "2", key: "hsirpf" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, Nv = oe(Rv);
const Bv = {
  name: "align-horizontal-space-between",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "3", y: "5", rx: "2", key: "j77dae" }],
    ["rect", { width: "6", height: "10", x: "15", y: "7", rx: "2", key: "bq30hj" }],
    ["path", { d: "M3 2v20", key: "1d2pfg" }],
    ["path", { d: "M21 2v20", key: "p059bm" }]
  ]
}, Vv = oe(Bv);
const Fv = {
  name: "align-start-horizontal",
  size: 24,
  node: [
    ["rect", { width: "6", height: "16", x: "4", y: "6", rx: "2", key: "1n4dg1" }],
    ["rect", { width: "6", height: "9", x: "14", y: "6", rx: "2", key: "17khns" }],
    ["path", { d: "M22 2H2", key: "fhrpnj" }]
  ]
}, qv = oe(Fv);
const Hv = {
  name: "align-start-vertical",
  size: 24,
  node: [
    ["rect", { width: "9", height: "6", x: "6", y: "14", rx: "2", key: "lpm2y7" }],
    ["rect", { width: "16", height: "6", x: "6", y: "4", rx: "2", key: "rdj6ps" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, Uv = oe(Hv);
const Wv = {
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
}, Kv = oe(Wv);
const Gv = {
  name: "align-vertical-justify-center",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 12h20", key: "9i4pu4" }]
  ]
}, Xv = oe(Gv);
const Zv = {
  name: "align-vertical-justify-end",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "12", rx: "2", key: "4l4tp2" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 22h20", key: "272qi7" }]
  ]
}, Yv = oe(Zv);
const Jv = {
  name: "align-vertical-justify-start",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "6", rx: "2", key: "13squh" }],
    ["path", { d: "M2 2h20", key: "1ennik" }]
  ]
}, Qv = oe(Jv);
const em = {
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
}, tm = oe(em);
const nm = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
}, om = oe(nm);
const sm = {
  name: "arrow-left-right",
  size: 24,
  node: [
    ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
    ["path", { d: "M4 7h16", key: "6tx8e3" }],
    ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
    ["path", { d: "M20 17H4", key: "h6l3hr" }]
  ]
}, am = oe(sm);
const im = {
  name: "arrow-left",
  size: 24,
  node: [
    ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
    ["path", { d: "M19 12H5", key: "x3x0zl" }]
  ]
}, D2 = oe(im);
const rm = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
}, pl = oe(rm);
const lm = {
  name: "arrow-up-right",
  size: 24,
  node: [
    ["path", { d: "M7 7h10v10", key: "1tivn9" }],
    ["path", { d: "M7 17 17 7", key: "1vkiza" }]
  ]
}, nr = oe(lm);
const cm = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
}, um = oe(cm);
const dm = {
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
}, fm = oe(dm);
const hm = {
  name: "bring-to-front",
  size: 24,
  node: [
    ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "2", key: "yj20xf" }],
    ["path", { d: "M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2", key: "1ltk23" }],
    ["path", { d: "M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2", key: "1q24h9" }]
  ]
}, pm = oe(hm);
const vm = {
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
}, mm = oe(vm);
const gm = {
  name: "chart-column-increasing",
  size: 24,
  node: [
    ["path", { d: "M13 17V9", key: "1fwyjl" }],
    ["path", { d: "M18 17V5", key: "sfb6ij" }],
    ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
    ["path", { d: "M8 17v-3", key: "17ska0" }]
  ],
  aliases: ["bar-chart-4"]
}, vl = oe(gm);
const ym = {
  name: "check-check",
  size: 24,
  node: [
    ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
    ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
  ]
}, bm = oe(ym);
const wm = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
}, or = oe(wm);
const km = {
  name: "chevron-down",
  size: 24,
  node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
}, sr = oe(km);
const xm = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
}, R2 = oe(xm);
const $m = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
}, Lo = oe($m);
const Mm = {
  name: "chevrons-down",
  size: 24,
  node: [
    ["path", { d: "m7 6 5 5 5-5", key: "1lc07p" }],
    ["path", { d: "m7 13 5 5 5-5", key: "1d48rs" }]
  ]
}, _m = oe(Mm);
const Cm = {
  name: "chevrons-left-right",
  size: 24,
  node: [
    ["path", { d: "m9 7-5 5 5 5", key: "j5w590" }],
    ["path", { d: "m15 7 5 5-5 5", key: "1bl6da" }]
  ]
}, zm = oe(Cm);
const Sm = {
  name: "chevrons-up",
  size: 24,
  node: [
    ["path", { d: "m17 11-5-5-5 5", key: "e8nh98" }],
    ["path", { d: "m17 18-5-5-5 5", key: "2avn1x" }]
  ]
}, Em = oe(Sm);
const Om = {
  name: "circle",
  size: 24,
  node: [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]]
}, jm = oe(Om);
const Am = {
  name: "cloud-check",
  size: 24,
  node: [
    ["path", { d: "m17 15-5.5 5.5L9 18", key: "15q87x" }],
    ["path", { d: "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327", key: "1xtj56" }]
  ]
}, Lm = oe(Am);
const Tm = {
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
}, Pm = oe(Tm);
const Im = {
  name: "cloud",
  size: 24,
  node: [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9", key: "1dankx" }]]
}, Dm = oe(Im);
const Rm = {
  name: "columns-2",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M12 3v18", key: "108xh3" }]
  ],
  aliases: ["columns"]
}, N2 = oe(Rm);
const Nm = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
}, _a = oe(Nm);
const Bm = {
  name: "corner-down-right",
  size: 24,
  node: [
    ["path", { d: "m15 10 5 5-5 5", key: "qqa56n" }],
    ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12", key: "z08zvw" }]
  ]
}, Vm = oe(Bm);
const Fm = {
  name: "corner-left-up",
  size: 24,
  node: [
    ["path", { d: "M14 9 9 4 4 9", key: "1af5af" }],
    ["path", { d: "M20 20h-7a4 4 0 0 1-4-4V4", key: "1blwi3" }]
  ]
}, qm = oe(Fm);
const Hm = {
  name: "credit-card",
  size: 24,
  node: [
    ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2", key: "ynyp8z" }],
    ["line", { x1: "2", x2: "22", y1: "10", y2: "10", key: "1b3vmo" }],
    ["path", { d: "M6 14h2", key: "mk7k0u" }]
  ]
}, Um = oe(Hm);
const Wm = {
  name: "crop",
  size: 24,
  node: [
    ["path", { d: "M6 2v14a2 2 0 0 0 2 2h14", key: "ron5a4" }],
    ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2", key: "7s9ehn" }]
  ]
}, Km = oe(Wm);
const Gm = {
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
}, Xm = oe(Gm);
const Zm = {
  name: "download",
  size: 24,
  node: [
    ["path", { d: "M12 15V3", key: "m9g1x1" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
    ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
  ]
}, To = oe(Zm);
const Ym = {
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
}, Jm = oe(Ym);
const Qm = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
}, B2 = oe(Qm);
const eg = {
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
}, tg = oe(eg);
const ng = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
}, V2 = oe(ng);
const og = {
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
}, ml = oe(og);
const sg = {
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
}, gl = oe(sg);
const ag = {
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
}, ig = oe(ag);
const rg = {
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
}, lg = oe(rg);
const cg = {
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
}, ug = oe(cg);
const dg = {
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
}, F2 = oe(dg);
const fg = {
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
}, hg = oe(fg);
const pg = {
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
}, vg = oe(pg);
const mg = {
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
}, gg = oe(mg);
const yg = {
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
}, bg = oe(yg);
const wg = {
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
}, q2 = oe(wg);
const kg = {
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
}, xg = oe(kg);
const $g = {
  name: "frame",
  size: 24,
  node: [
    ["line", { x1: "22", x2: "2", y1: "6", y2: "6", key: "15w7dq" }],
    ["line", { x1: "22", x2: "2", y1: "18", y2: "18", key: "1ip48p" }],
    ["line", { x1: "6", x2: "6", y1: "2", y2: "22", key: "a2lnyx" }],
    ["line", { x1: "18", x2: "18", y1: "2", y2: "22", key: "8vb6jd" }]
  ]
}, ar = oe($g);
const Mg = {
  name: "gallery-horizontal-end",
  size: 24,
  node: [
    ["path", { d: "M2 7v10", key: "a2pl2d" }],
    ["path", { d: "M6 5v14", key: "1kq3d7" }],
    ["rect", { width: "12", height: "18", x: "10", y: "3", rx: "2", key: "13i7bc" }]
  ]
}, _g = oe(Mg);
const Cg = {
  name: "grid-2x2",
  size: 24,
  node: [
    ["path", { d: "M12 3v18", key: "108xh3" }],
    ["path", { d: "M3 12h18", key: "1i2n21" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ],
  aliases: ["grid-2-x-2"]
}, H2 = oe(Cg);
const zg = {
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
}, Sg = oe(zg);
const Eg = {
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
}, Oc = oe(Eg);
const Og = {
  name: "image",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
    ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
    ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
  ]
}, Hs = oe(Og);
const jg = {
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
}, Ag = oe(jg);
const Lg = {
  name: "lasso",
  size: 24,
  node: [
    ["path", { d: "M3.704 14.467a10 8 0 1 1 3.115 2.375", key: "wxgc5m" }],
    ["path", { d: "M7 22a5 5 0 0 1-2-3.994", key: "1xp6a4" }],
    ["circle", { cx: "5", cy: "16", r: "2", key: "18csp3" }]
  ]
}, Tg = oe(Lg);
const Pg = {
  name: "layout-grid",
  size: 24,
  node: [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
    ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
  ]
}, Ig = oe(Pg);
const Dg = {
  name: "layout-template",
  size: 24,
  node: [
    ["rect", { width: "18", height: "7", x: "3", y: "3", rx: "1", key: "f1a2em" }],
    ["rect", { width: "9", height: "7", x: "3", y: "14", rx: "1", key: "jqznyg" }],
    ["rect", { width: "5", height: "7", x: "16", y: "14", rx: "1", key: "q5h2i8" }]
  ]
}, U2 = oe(Dg);
const Rg = {
  name: "letter-b",
  size: 24,
  node: [
    [
      "path",
      { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
    ]
  ],
  aliases: ["bold"]
}, W2 = oe(Rg);
const Ng = {
  name: "letter-h",
  size: 24,
  node: [
    ["path", { d: "M18 20V4", key: "o2hl4u" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["path", { d: "M6 20V4", key: "1w1bmo" }]
  ],
  aliases: ["heading"]
}, Bg = oe(Ng);
const Vg = {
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
}, Fg = oe(Vg);
const qg = {
  name: "link",
  size: 24,
  node: [
    ["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13", key: "ql50fw" }],
    ["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11", key: "sxqmtf" }],
    ["path", { d: "m9 15 6-6", key: "1ygkhp" }]
  ]
}, Hg = oe(qg);
const Ug = {
  name: "list-plus",
  size: 24,
  node: [
    ["path", { d: "M16 5H3", key: "m91uny" }],
    ["path", { d: "M11 12H3", key: "51ecnj" }],
    ["path", { d: "M16 19H3", key: "zzsher" }],
    ["path", { d: "M18 9v6", key: "1twb98" }],
    ["path", { d: "M21 12h-6", key: "bt1uis" }]
  ]
}, K2 = oe(Ug);
const Wg = {
  name: "loader-circle",
  size: 24,
  node: [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]],
  aliases: ["loader-2"]
}, ir = oe(Wg);
const Kg = {
  name: "lock-keyhole-open",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { width: "18", height: "12", x: "3", y: "10", rx: "2", key: "l0tzu3" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 9.33-2.5", key: "car5b7" }]
  ],
  aliases: ["unlock-keyhole"]
}, Gg = oe(Kg);
const Xg = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
}, Ca = oe(Xg);
const Zg = {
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
}, Yg = oe(Zg);
const Jg = {
  name: "maximize",
  size: 24,
  node: [
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
    ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
    ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
    ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]
  ]
}, G2 = oe(Jg);
const Qg = {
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
}, e6 = oe(Qg);
const t6 = {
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
}, yl = oe(t6);
const n6 = {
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
}, o6 = oe(n6);
const s6 = {
  name: "minus",
  size: 24,
  node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
}, oa = oe(s6);
const a6 = {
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
}, i6 = oe(a6);
const r6 = {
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
}, rr = oe(r6);
const l6 = {
  name: "network",
  size: 24,
  node: [
    ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
    ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
    ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
    ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
    ["path", { d: "M12 12V8", key: "2874zd" }]
  ]
}, c6 = oe(l6);
const u6 = {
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
}, d6 = oe(u6);
const f6 = {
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
}, X2 = oe(f6);
const h6 = {
  name: "panel-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }]
  ],
  aliases: ["sidebar"]
}, p6 = oe(h6);
const v6 = {
  name: "panel-right",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M15 3v18", key: "14nvp0" }]
  ]
}, Z2 = oe(v6);
const m6 = {
  name: "panels-top-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M9 21V9", key: "1oto5p" }]
  ],
  aliases: ["layout"]
}, g6 = oe(m6);
const y6 = {
  name: "pause",
  size: 24,
  node: [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
  ]
}, bl = oe(y6);
const b6 = {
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
}, w6 = oe(b6);
const k6 = {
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
}, Y2 = oe(k6);
const x6 = {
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
}, sa = oe(x6);
const $6 = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
}, Un = oe($6);
const M6 = {
  name: "radio",
  size: 24,
  node: [
    ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
    ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
    ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
    ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
    ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
  ]
}, uu = oe(M6);
const _6 = {
  name: "redo-2",
  size: 24,
  node: [
    ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
    ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13", key: "130331" }]
  ]
}, jc = oe(_6);
const C6 = {
  name: "refresh-cw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
    ["path", { d: "M8 16H3v5", key: "1cv678" }]
  ]
}, wl = oe(C6);
const z6 = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
}, J2 = oe(z6);
const S6 = {
  name: "rotate-ccw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
  ]
}, Po = oe(S6);
const E6 = {
  name: "rotate-cw",
  size: 24,
  node: [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
  ]
}, O6 = oe(E6);
const j6 = {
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
}, Q2 = oe(j6);
const A6 = {
  name: "scan",
  size: 24,
  node: [
    ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
    ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
    ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
    ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }]
  ]
}, Ac = oe(A6);
const L6 = {
  name: "screen-share-off",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m22 3-5 5", key: "12jva0" }],
    ["path", { d: "m17 3 5 5", key: "k36vhe" }]
  ]
}, T6 = oe(L6);
const P6 = {
  name: "screen-share",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m17 8 5-5", key: "fqif7o" }],
    ["path", { d: "M17 3h5v5", key: "1o3tu8" }]
  ]
}, I6 = oe(P6);
const D6 = {
  name: "search",
  size: 24,
  node: [
    ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
  ]
}, Fo = oe(D6);
const R6 = {
  name: "send-to-back",
  size: 24,
  node: [
    ["rect", { x: "14", y: "14", width: "8", height: "8", rx: "2", key: "1b0bso" }],
    ["rect", { x: "2", y: "2", width: "8", height: "8", rx: "2", key: "1x09vl" }],
    ["path", { d: "M7 14v1a2 2 0 0 0 2 2h1", key: "pao6x6" }],
    ["path", { d: "M14 7h1a2 2 0 0 1 2 2v1", key: "19tdru" }]
  ]
}, N6 = oe(R6);
const B6 = {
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
}, ef = oe(B6);
const V6 = {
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
}, F6 = oe(V6);
const q6 = {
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
}, H6 = oe(q6);
const U6 = {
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
}, W6 = oe(U6);
const K6 = {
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
}, yi = oe(K6);
const G6 = {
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
}, X6 = oe(G6);
const Z6 = {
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
}, Y6 = oe(Z6);
const J6 = {
  name: "square-axis-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3", key: "saxlbk" }],
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3", key: "l2me9w" }]
  ],
  aliases: ["square-split-horizontal", "split-square-horizontal"]
}, Q6 = oe(J6);
const e8 = {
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
}, tf = oe(e8);
const t8 = {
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
}, nf = oe(t8);
const n8 = {
  name: "square",
  size: 24,
  node: [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]]
}, bs = oe(n8);
const o8 = {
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
}, s8 = oe(o8);
const a8 = {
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
}, i8 = oe(a8);
const r8 = {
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
}, kl = oe(r8);
const l8 = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
}, of = oe(l8);
const c8 = {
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
}, fs = oe(c8);
const u8 = {
  name: "type",
  size: 24,
  node: [
    ["path", { d: "M12 4v16", key: "1654pz" }],
    ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }],
    ["path", { d: "M9 20h6", key: "s66wpe" }]
  ]
}, sf = oe(u8);
const d8 = {
  name: "undo-2",
  size: 24,
  node: [
    ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11", key: "1hiwst" }]
  ]
}, lr = oe(d8);
const f8 = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
}, h8 = oe(f8);
const p8 = {
  name: "user-round-plus",
  size: 24,
  node: [
    ["path", { d: "M2 21a8 8 0 0 1 13.292-6", key: "bjp14o" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M19 16v6", key: "tddt3s" }],
    ["path", { d: "M22 19h-6", key: "vcuq98" }]
  ],
  aliases: ["user-plus-2"]
}, v8 = oe(p8);
const m8 = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
}, g8 = oe(m8);
const y8 = {
  name: "users-round",
  size: 24,
  node: [
    ["path", { d: "M18 21a8 8 0 0 0-16 0", key: "3ypg7q" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3", key: "10s06x" }]
  ],
  aliases: ["users-2"]
}, b8 = oe(y8);
const w8 = {
  name: "users",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
    ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
  ]
}, k8 = oe(w8);
const x8 = {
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
}, af = oe(x8);
const $8 = {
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
}, rf = oe($8);
const M8 = {
  name: "workflow",
  size: 24,
  node: [
    ["rect", { width: "8", height: "8", x: "3", y: "3", rx: "2", key: "by2w9f" }],
    ["path", { d: "M7 11v4a2 2 0 0 0 2 2h4", key: "xkn7yn" }],
    ["rect", { width: "8", height: "8", x: "13", y: "13", rx: "2", key: "1cgmvn" }]
  ]
}, _8 = oe(M8);
const C8 = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
}, kt = oe(C8), z8 = /* @__PURE__ */ new Map([
  ["bookings", "calendar"],
  ["tasks", "planner"]
]), S8 = (e) => z8.get(e);
function E8(e, t = "") {
  const n = S8(e);
  return (n ? n + "/" : "") + e + (t ? "/" + t : "");
}
function Lr(e) {
  if (typeof e != "string" || !e) return null;
  try {
    const t = new URL(e, location.href);
    if (t.protocol === location.protocol && t.origin === location.origin && !t.username && !t.password)
      return t;
  } catch {
  }
  return null;
}
function Ra(e, t = "", n = !1) {
  const o = new CustomEvent("wp:navigate", {
    detail: { app: e, path: String(t || "").replace(/^\/+/, ""), replace: n },
    cancelable: !0
  });
  if (window.dispatchEvent(o)) {
    const s = "#/" + E8(e, o.detail.path);
    n ? location.replace(s) : location.hash = s;
  }
}
function dn(e) {
  return typeof e != "string" && !Number.isSafeInteger(e) ? "" : /^[1-9]\d{0,18}$/.test(e) ? String(e) : "";
}
function O8(e) {
  return typeof e != "string" ? "" : /\.(?:diagram\.svg|drawio(?:\.svg)?|vsdx|graphml)$/i.test(e) ? "diagrams" : /\.(?:png|jpe?g|webp)$/i.test(e) ? "photoeditor" : /\.osboard$/i.test(e) ? "whiteboards" : "";
}
function aa(e) {
  return f(e === "diagrams" ? "Diagrammen" : e === "photoeditor" ? "Fotobewerker" : "Whiteboards");
}
const j8 = (e) => "/remote.php/" + e;
function lf(e, t) {
  return Lc(t), cf() + j8(e);
}
function A8(e, t, n) {
  const o = { ocsVersion: 2 };
  Lc(o);
  const s = o.ocsVersion === 1 ? 1 : 2;
  return cf() + "/ocs/v" + s + ".php" + xl(e, t, n);
}
function xl(e, t, n) {
  const o = { escape: !0, ...n || {} }, s = function(a, i) {
    return i = i || {}, a.replace(/{([^{}]*)}/g, function(r, c) {
      const d = i[c];
      return o.escape ? encodeURIComponent(typeof d == "string" || typeof d == "number" ? d.toString() : r) : typeof d == "string" || typeof d == "number" ? d.toString() : r;
    });
  };
  return e.charAt(0) !== "/" && (e = "/" + e), s(e, t || {});
}
function ws(e, t, n) {
  const o = { noRewrite: !1, ...n || {} };
  Lc(o);
  const s = n?.baseURL ?? uf();
  return !o.noRewrite && typeof window < "u" && window.OC?.config?.modRewriteWorking === !0 ? s + xl(e, t, n) : s + "/index.php" + xl(e, t, n);
}
function cf() {
  return df(), window.location.protocol + "//" + window.location.host + uf();
}
function uf() {
  df();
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
function df() {
  if (typeof window > "u")
    throw new Error("This function is only available in a DOM environment");
}
function Lc(e) {
  if (typeof window > "u" && !e?.baseURL)
    throw new Error("This function requires baseURL option to be provided in non-DOM environments");
}
function ff(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var Tr, du;
function hf() {
  return du || (du = 1, Tr = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...t) => console.error("SEMVER", ...t) : () => {
  }), Tr;
}
var Pr, fu;
function pf() {
  if (fu) return Pr;
  fu = 1;
  const e = "2.0.0", t = 256, n = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
  9007199254740991, o = 16, s = t - 6;
  return Pr = {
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
  }, Pr;
}
var Na = { exports: {} }, hu;
function L8() {
  return hu || (hu = 1, (function(e, t) {
    const {
      MAX_SAFE_COMPONENT_LENGTH: n,
      MAX_SAFE_BUILD_LENGTH: o,
      MAX_LENGTH: s
    } = pf(), a = hf();
    t = e.exports = {};
    const i = t.re = [], r = t.safeRe = [], c = t.src = [], d = t.safeSrc = [], u = t.t = {};
    let h = 0;
    const p = "[a-zA-Z0-9-]", m = [
      ["\\s", 1],
      ["\\d", s],
      [p, o]
    ], v = (w) => {
      for (const [x, k] of m)
        w = w.split(`${x}*`).join(`${x}{0,${k}}`).split(`${x}+`).join(`${x}{1,${k}}`);
      return w;
    }, g = (w, x, k) => {
      const _ = v(x), z = h++;
      a(w, z, x), u[w] = z, c[z] = x, d[z] = _, i[z] = new RegExp(x, k ? "g" : void 0), r[z] = new RegExp(_, k ? "g" : void 0);
    };
    g("NUMERICIDENTIFIER", "0|[1-9]\\d*"), g("NUMERICIDENTIFIERLOOSE", "\\d+"), g("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), g("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), g("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), g("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), g("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), g("BUILDIDENTIFIER", `${p}+`), g("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), g("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), g("FULL", `^${c[u.FULLPLAIN]}$`), g("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), g("LOOSE", `^${c[u.LOOSEPLAIN]}$`), g("GTLT", "((?:<|>)?=?)"), g("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), g("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), g("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), g("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), g("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), g("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), g("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), g("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), g("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), g("COERCERTL", c[u.COERCE], !0), g("COERCERTLFULL", c[u.COERCEFULL], !0), g("LONETILDE", "(?:~>?)"), g("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", g("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), g("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), g("LONECARET", "(?:\\^)"), g("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", g("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), g("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), g("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), g("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), g("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", g("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), g("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), g("STAR", "(<|>)?=?\\s*\\*"), g("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), g("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  })(Na, Na.exports)), Na.exports;
}
var Ir, pu;
function T8() {
  if (pu) return Ir;
  pu = 1;
  const e = Object.freeze({ loose: !0 }), t = Object.freeze({});
  return Ir = (o) => o ? typeof o != "object" ? e : o : t, Ir;
}
var Dr, vu;
function P8() {
  if (vu) return Dr;
  vu = 1;
  const e = /^[0-9]+$/, t = (o, s) => {
    if (typeof o == "number" && typeof s == "number")
      return o === s ? 0 : o < s ? -1 : 1;
    const a = e.test(o), i = e.test(s);
    return a && i && (o = +o, s = +s), o === s ? 0 : a && !i ? -1 : i && !a ? 1 : o < s ? -1 : 1;
  };
  return Dr = {
    compareIdentifiers: t,
    rcompareIdentifiers: (o, s) => t(s, o)
  }, Dr;
}
var Rr, mu;
function vf() {
  if (mu) return Rr;
  mu = 1;
  const e = hf(), { MAX_LENGTH: t, MAX_SAFE_INTEGER: n } = pf(), { safeRe: o, t: s } = L8(), a = T8(), { compareIdentifiers: i } = P8(), r = (d, u) => {
    const h = u.split(".");
    if (h.length > d.length)
      return !1;
    for (let p = 0; p < h.length; p++)
      if (i(d[p], h[p]) !== 0)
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
      p[4] ? this.prerelease = p[4].split(".").map((m) => {
        if (/^[0-9]+$/.test(m)) {
          const v = +m;
          if (v >= 0 && v < n)
            return v;
        }
        return m;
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
        const p = this.prerelease[h], m = u.prerelease[h];
        if (e("prerelease compare", h, p, m), p === void 0 && m === void 0)
          return 0;
        if (m === void 0)
          return 1;
        if (p === void 0)
          return -1;
        if (p === m)
          continue;
        return i(p, m);
      } while (++h);
    }
    compareBuild(u) {
      u instanceof c || (u = new c(u, this.options));
      let h = 0;
      do {
        const p = this.build[h], m = u.build[h];
        if (e("build compare", h, p, m), p === void 0 && m === void 0)
          return 0;
        if (m === void 0)
          return 1;
        if (p === void 0)
          return -1;
        if (p === m)
          continue;
        return i(p, m);
      } while (++h);
    }
    // preminor will bump the version up to the next minor release, and immediately
    // down to pre-release. premajor and prepatch work the same way.
    inc(u, h, p) {
      if (u.startsWith("pre")) {
        if (!h && p === !1)
          throw new Error("invalid increment argument: identifier is empty");
        if (h) {
          const m = `-${h}`.match(this.options.loose ? o[s.PRERELEASELOOSE] : o[s.PRERELEASE]);
          if (!m || m[1] !== h)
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
          const m = Number(p) ? 1 : 0;
          if (this.prerelease.length === 0)
            this.prerelease = [m];
          else {
            let v = this.prerelease.length;
            for (; --v >= 0; )
              typeof this.prerelease[v] == "number" && (this.prerelease[v]++, v = -2);
            if (v === -1) {
              if (h === this.prerelease.join(".") && p === !1)
                throw new Error("invalid increment argument: identifier already exists");
              this.prerelease.push(m);
            }
          }
          if (h) {
            let v = [h, m];
            if (p === !1 && (v = [h]), r(this.prerelease, h)) {
              const g = this.prerelease[h.split(".").length];
              isNaN(g) && (this.prerelease = v);
            } else
              this.prerelease = v;
          }
          break;
        }
        default:
          throw new Error(`invalid increment argument: ${u}`);
      }
      return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
    }
  }
  return Rr = c, Rr;
}
var Nr, gu;
function I8() {
  if (gu) return Nr;
  gu = 1;
  const e = vf();
  return Nr = (n, o) => new e(n, o).major, Nr;
}
var D8 = I8();
const yu = /* @__PURE__ */ ff(D8);
var Br, bu;
function R8() {
  if (bu) return Br;
  bu = 1;
  const e = vf();
  return Br = (n, o, s = !1) => {
    if (n instanceof e)
      return n;
    try {
      return new e(n, o);
    } catch (a) {
      if (!s)
        return null;
      throw a;
    }
  }, Br;
}
var Vr, wu;
function N8() {
  if (wu) return Vr;
  wu = 1;
  const e = R8();
  return Vr = (n, o) => {
    const s = e(n, o);
    return s ? s.version : null;
  }, Vr;
}
var B8 = N8();
const V8 = /* @__PURE__ */ ff(B8);
class F8 {
  bus;
  constructor(t) {
    typeof t.getVersion != "function" || !V8(t.getVersion()) ? console.warn("Proxying an event bus with an unknown or invalid version") : yu(t.getVersion()) !== yu(this.getVersion()) && console.warn(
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
class q8 {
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
let zs = null;
function mf() {
  return zs !== null ? zs : typeof window > "u" ? new Proxy({}, {
    get: () => () => console.error(
      "Window not available, EventBus can not be established!"
    )
  }) : (window.OC?._eventBus && typeof window._nc_event_bus > "u" && (console.warn(
    "found old event bus instance at OC._eventBus. Update your version!"
  ), window._nc_event_bus = window.OC._eventBus), typeof window?._nc_event_bus < "u" ? zs = new F8(window._nc_event_bus) : zs = window._nc_event_bus = new q8(), zs);
}
function H8(e, t) {
  mf().subscribe(e, t);
}
function U8(e, ...t) {
  mf().emit(e, ...t);
}
class bi {
  static GLOBAL_SCOPE_VOLATILE = "nextcloud_vol";
  static GLOBAL_SCOPE_PERSISTENT = "nextcloud_per";
  scope;
  wrapped;
  constructor(t, n, o) {
    this.scope = `${o ? bi.GLOBAL_SCOPE_PERSISTENT : bi.GLOBAL_SCOPE_VOLATILE}_${btoa(t)}_`, this.wrapped = n;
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
class W8 {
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
    return new bi(this.appId, this.persisted ? window.localStorage : window.sessionStorage, !this.clearedOnLogout);
  }
}
function K8(e) {
  return new W8(e);
}
Z8();
function G8() {
  return globalThis._nc_auth_requestToken ? globalThis._nc_auth_requestToken : globalThis.document ? document.head.dataset.requesttoken ?? null : null;
}
function gf(e) {
  if (!e || typeof e != "string")
    throw new Error("Invalid CSRF token given", { cause: { token: e } });
  globalThis._nc_auth_requestToken !== e && (globalThis._nc_auth_requestToken = e, globalThis.document && (document.head.dataset.requesttoken = e), U8("csrf-token-update", { token: e, _internal: !0 }));
}
async function X8() {
  const e = ws("/csrftoken"), t = await fetch(e);
  if (!t.ok)
    throw new Error("Could not fetch CSRF token from API", { cause: t });
  try {
    const { token: n } = await t.json();
    return gf(n), n;
  } catch (n) {
    throw new Error("Could not parse CSRF token from API response", { cause: n });
  }
}
function Z8() {
  H8("csrf-token-update", ({ token: e, _internal: t }) => {
    t || gf(e);
  });
}
K8("public").persist().build();
const zn = ic("home"), Y8 = ic("navigation"), cr = (e) => ws("/apps/" + a2 + "/" + e);
async function Sn(e, t = "GET", n, o = {}, { signal: s, retry: a = !0 } = {}) {
  const i = n && typeof n == "object" && !(n instanceof Blob || n instanceof FormData), r = await fetch(e, {
    method: t,
    signal: s,
    headers: {
      requesttoken: G8(),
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
    return await X8(), Sn(e, t, n, o, { signal: s, retry: !1 });
  if (!r.ok || r.redirected) throw new Error(f("Verzoek mislukt"), { cause: r.status });
  return r;
}
function Xn(e, t = 15e3) {
  const n = AbortSignal.timeout(t);
  return e ? AbortSignal.any([e, n]) : n;
}
async function za(e, t, n, o, s) {
  const a = { "X-OneSpace-Actor": zn.editors?.actor || "" };
  try {
    return await Sn(cr("editors/" + e + "/" + t), n, o, a, {
      signal: Xn(s, n === "PUT" || o?.snapshot && !o.since ? 6e4 : 15e3)
    });
  } catch (i) {
    throw (i.cause === 200 || i.cause === 412 && !await wi(s)) && (i.cause = 401), i;
  }
}
async function wi(e) {
  try {
    return (await (await Sn(cr("editors/session"), "POST", {}, {}, { signal: Xn(e) })).json()).account === zn.editors?.actor;
  } catch {
    return !1;
  }
}
const Wn = {
  diagrams: {
    extensions: ".graphml,.vsdx,.diagram.svg,.xml,.drawio,.drawio.svg",
    suffix: ".graphml",
    max: 12 * 1024 * 1024
  },
  whiteboards: { extensions: ".osboard", suffix: ".osboard", max: 4 * 1024 * 1024 },
  photoeditor: { extensions: ".png,.jpg,.jpeg,.webp", suffix: ".png", max: 32 * 1024 * 1024 }
};
function ur(e, t) {
  return typeof t == "string" && (e === O8(t) || e === "diagrams" && /\.xml$/i.test(t));
}
function ki(e) {
  return f(e === "diagrams" ? "Nieuw diagram" : e === "photoeditor" ? "Bewerkte foto" : "Nieuw whiteboard");
}
function ks(e, t, n) {
  if (!ur(e, t)) throw new Error(f("Kies een ondersteund bestand voor deze bewerker."));
  if (!Number.isSafeInteger(n) || n < 0 || n > Wn[e].max)
    throw new Error(f("Kies een bestand van maximaal {max} MB.", { max: Wn[e].max / 1024 / 1024 }));
}
function ho(e) {
  return e.replace(/\.drawio(\.svg)?$/i, "$1") || ki("diagrams");
}
function Tc(e) {
  return e.replace(/\.(?:(?:diagram|drawio)\.svg|drawio|vsdx|graphml|xml|png|jpe?g|webp|osboard)$/i, "");
}
function J8(e, t) {
  let n = t.trim();
  e === "diagrams" && ur(e, n) && (n = Tc(n).trim());
  const o = Wn[e].suffix;
  return n.toLowerCase().endsWith(o) && (n = n.slice(0, -o.length).trim()), !dr(n) || n.startsWith(".") || n.endsWith(".") || /[<>:"|?*]/.test(n) || new TextEncoder().encode(n + o).byteLength > 255 ? "" : n + o;
}
function dr(e) {
  return typeof e == "string" && e.length > 0 && e !== "." && e !== ".." && !/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(e);
}
function Pc(e) {
  if (typeof e != "string" || e !== "/" && (!e.startsWith("/") || !e.slice(1).split("/").every(dr)))
    throw new Error(f("De bestandslocatie is niet geldig."));
  return e;
}
const xi = (e) => e?.slice(0, e.lastIndexOf("/")) || "/", ku = (e, t) => Pc((e === "/" ? "" : e) + "/" + t);
function Ic(e, t) {
  if (!dn(t) || dn(e?.id) !== String(t) || !dr(e.name) || !Pc(e.path).endsWith("/" + e.name) || typeof e.etag != "string" || !/^[^\s"\p{Cc}]{1,256}$/u.test(e.etag) || typeof e.editable != "boolean")
    throw new Error(f("Bestandsgegevens zijn gewijzigd. Open het bestand opnieuw."));
  return e;
}
function Io(e) {
  const t = e?.cause;
  return [401, 403, 404].includes(t) ? f("Geen toegang meer. Controleer of het bestand nog wordt gedeeld.") : [409, 412].includes(t) ? f("Het bestand bestaat al of is gewijzigd. Sla een kopie met een andere naam op.") : [413, 507].includes(t) ? f("Het bestand is te groot of er is onvoldoende opslagruimte.") : t === 423 ? f("Het bestand is in gebruik. Probeer het zo opnieuw.") : t === 422 ? f("Het document kon niet worden gevalideerd. Controleer de inhoud en probeer het opnieuw.") : e?.name === "Error" && !t && e.message ? e.message : f("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw.");
}
const Q8 = lf("dav/files/") + encodeURIComponent(zn.user) + "/";
function Dc(e) {
  return Q8 + Pc(e).split("/").filter(Boolean).map(encodeURIComponent).join("/");
}
const ey = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:resourcetype/><d:getetag/><d:getcontentlength/><d:getlastmodified/><oc:permissions/></d:prop></d:propfind>', Ts = (e, t, n = "DAV:") => e.getElementsByTagNameNS(n, t)[0]?.textContent || "", yf = (e, t) => Ts(e, t, "http://owncloud.org/ns"), Rc = (e) => e?.replace(/^"|"$/g, "") || "", qn = () => new Error(f("Het bestand is gewijzigd."), { cause: 412 });
async function fr(e, t) {
  if (Number(e.headers.get("content-length")) > t) throw new Error("", { cause: 413 });
  const n = e.body?.getReader();
  if (!n) throw new Error(f("Er zijn geen gegevens ontvangen."));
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
async function bf(e, t, n) {
  const o = await Sn(
    Dc(e) + (t && e !== "/" ? "/" : ""),
    "PROPFIND",
    ey,
    { Depth: String(t), Accept: "application/xml", "Content-Type": "application/xml" },
    { signal: Xn(n, 6e4) }
  ), s = new DOMParser().parseFromString(await (await fr(o, 16 * 1024 * 1024)).text(), "application/xml");
  if (s.documentElement.localName !== "multistatus") throw new Error(f("De bestandslijst kon niet worden gelezen."));
  return Array.from(s.getElementsByTagNameNS("DAV:", "response"));
}
function $l(e) {
  const t = dn(yf(e, "fileid")), n = Ts(e, "href").replace(/\/$/, ""), o = decodeURIComponent(n.slice(n.lastIndexOf("/") + 1)), s = !!e.getElementsByTagNameNS("DAV:", "collection").length, a = Number(Ts(e, "getcontentlength"));
  return {
    id: t,
    name: o,
    folder: s,
    bytes: a,
    mtime: Date.parse(Ts(e, "getlastmodified")) / 1e3,
    etag: Rc(Ts(e, "getetag"))
  };
}
async function ty(e, t, n) {
  const [o, ...s] = await bf(t, 1, n);
  if (!o || !$l(o).folder) throw new Error("", { cause: 404 });
  const a = [], i = [];
  for (const d of s) {
    const u = $l(d);
    !u.id || !dr(u.name) || u.name.startsWith(".") || (u.folder ? a.push(u) : ur(e, u.name) && i.push(u));
  }
  const r = (d, u) => d.name.localeCompare(u.name, void 0, { numeric: !0 }), c = yf(o, "permissions");
  return {
    items: [...a.sort(r), ...i.sort(r)],
    writable: !c || c.includes("C")
  };
}
async function ny(e, t, n = !1) {
  const o = await Sn(
    cr(n ? "items/shared" : "items/recent"),
    "GET",
    void 0,
    {},
    { signal: Xn(t) }
  ), { items: s } = await o.json();
  return s.filter((a) => !a.folder && dn(a.id) && ur(e, a.name)).slice(0, 12);
}
async function oy(e, t, n) {
  for (let o = 0; ; o++)
    try {
      return await za(e, "open", "POST", t, n);
    } catch (s) {
      if (t.join || t.leave || o >= 2 || ![409, 423].includes(s.cause)) throw s;
      await new Promise((a) => setTimeout(a, 120 * (o + 1))), n?.throwIfAborted();
    }
}
async function Do(e, t = {}, n) {
  if (!dn(e)) throw new Error("", { cause: 404 });
  const o = await oy(e, t, n), s = Ic(await o.json(), e);
  if (s.account !== zn.editors?.actor) throw new Error("", { cause: 401 });
  return s;
}
async function sy(e, t, n) {
  ks(e, t.name, t.bytes);
  const o = await Sn(
    Dc(t.path),
    "GET",
    void 0,
    { Accept: "*/*", "If-Match": '"' + t.etag + '"' },
    { signal: Xn(n, 6e4) }
  ), s = Rc(o.headers.get("etag"));
  if (s && s !== t.etag) throw qn();
  const a = await fr(o, Wn[e].max);
  if (a.size !== t.bytes) throw qn();
  return a;
}
async function ay(e, t, n) {
  if (e === "whiteboards") {
    const { content: i, ...r } = await Do(t, { snapshot: !0 }, n);
    return { file: r, source: wf(r, i) };
  }
  const { content: o, ...s } = await Do(t, e === "diagrams" ? { snapshot: !0 } : {}, n);
  if (e === "diagrams" && /\.(?:graphml|drawio)$/i.test(s.name)) {
    if (ks(e, s.name, s.bytes), !s.revision || typeof o != "string") throw qn();
    const i = new Blob([o], { type: "application/xml" });
    if (i.size !== s.bytes) throw qn();
    return { file: s, source: i };
  }
  const a = await sy(e, s, n);
  return { file: s, source: a };
}
async function iy(e, t, n, o) {
  const s = { "Content-Type": t.type || "application/octet-stream" };
  if (n) {
    if (!n.revision || !n.editable || !n.name.toLowerCase().endsWith(".graphml")) throw qn();
    const u = await za(
      n.id,
      "diagram",
      "PUT",
      { revision: n.revision, path: e, content: await t.text() },
      o
    );
    return Ic(await u.json(), n.id);
  }
  s["If-None-Match"] = "*";
  const a = await Sn(Dc(e), "PUT", t, s, { signal: Xn(o, 12e4), retry: !1 }), i = Rc(a.headers.get("etag")), [r] = await bf(e, 0, o), c = $l(r);
  if (!c.id || c.folder || i && c.etag !== i) throw qn();
  const d = await Do(c.id, {}, o);
  if (d.etag !== c.etag || d.path !== e || d.bytes !== t.size) throw qn();
  return d;
}
function wf(e, t) {
  if (ks("whiteboards", e.name, e.bytes), !e.revision || typeof t != "string") throw qn();
  const n = new Blob([t], { type: "application/json" });
  if (n.size !== e.bytes) throw qn();
  return n;
}
async function ry(e, t, n, o, s) {
  return (await (await za(e, "timer", "POST", { action: t, seconds: n, revision: o }, s)).json()).timer;
}
async function ly(e, t, n) {
  const o = await za(e.id, "board", "PUT", { revision: e.revision, ...t }, n);
  return Ic(await o.json(), e.id);
}
const cy = '<d:propfind xmlns:d="DAV:" xmlns:nc="http://nextcloud.org/ns"><d:prop><d:getlastmodified/><d:getcontentlength/><d:resourcetype/><nc:version-label/></d:prop></d:propfind>';
function kf(e) {
  if (!zn.editors?.versions || !dn(e)) throw new Error("", { cause: 404 });
  return lf("dav/versions/") + encodeURIComponent(zn.user) + "/versions/" + e + "/";
}
async function uy(e, t) {
  const n = await Sn(
    kf(e),
    "PROPFIND",
    cy,
    {
      Depth: "1",
      Accept: "application/xml",
      "Content-Type": "application/xml"
    },
    { signal: Xn(t) }
  ), o = new DOMParser().parseFromString(await (await fr(n, 4 * 1024 * 1024)).text(), "application/xml");
  if (o.documentElement.localName !== "multistatus") throw new Error("", { cause: 422 });
  const s = [];
  for (const a of o.getElementsByTagNameNS("DAV:", "response")) {
    if (a.getElementsByTagNameNS("DAV:", "collection").length) continue;
    const i = (u, h = "DAV:") => a.getElementsByTagNameNS(h, u)[0]?.textContent || "", r = dn(i("href").split("/").pop()), c = Date.parse(i("getlastmodified")), d = Number(i("getcontentlength"));
    r && Number.isFinite(c) && s.push({
      revision: r,
      time: c,
      size: d,
      label: i("version-label", "http://nextcloud.org/ns").slice(0, 160)
    });
  }
  return s.sort((a, i) => i.time - a.time);
}
async function dy(e, t, n) {
  const [o, s, a, ...i] = t.split("/");
  if (i.length || s !== "versions" || !dn(o) || !dn(a)) throw new Error("", { cause: 404 });
  const r = kf(o) + a, c = await Do(o, {}, n);
  ks(e, c.name, 0);
  const d = await Sn(r, "GET", void 0, { Accept: "*/*" }, { signal: Xn(n, 6e4) }), u = await fr(d, Wn[e].max), h = Tc(c.name), p = new Date(d.headers.get("Last-Modified") || ""), m = Number.isFinite(p.getTime()) ? p.toISOString().slice(0, 19).replace("T", " ").replaceAll(":", ".") + " UTC" : a, v = new File([u], h + " - " + m + c.name.slice(h.length), { type: u.type });
  return { file: null, archived: c, history: t, source: v };
}
const fy = ["aria-label"], hy = ["aria-label", "disabled"], Sa = {
  __name: "EditorDialog",
  props: { title: { type: String, required: !0 }, busy: Boolean },
  emits: ["close"],
  setup(e) {
    const t = /* @__PURE__ */ K(null);
    return lt(() => t.value?.showModal()), nt(() => t.value?.close()), (n, o) => (y(), $("dialog", {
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
          "aria-label": l(f)("Sluiten"),
          disabled: e.busy,
          onClick: o[0] || (o[0] = (s) => n.$emit("close"))
        }, [
          N(l(kt))
        ], 8, hy)
      ]),
      Ed(n.$slots, "default")
    ], 40, fy));
  }
}, py = ["disabled"], vy = {
  key: 0,
  class: "oe-save-row"
}, my = { for: "oe-filename" }, gy = ["aria-label"], yy = ["aria-label"], by = ["title", "onClick"], wy = {
  key: 1,
  class: "oe-filter"
}, ky = ["placeholder", "aria-label"], xy = ["aria-busy"], $y = {
  key: 0,
  role: "status"
}, My = { key: 1 }, _y = { role: "alert" }, Cy = { key: 2 }, zy = ["disabled", "title", "onClick"], Sy = {
  key: 0,
  class: "oe-hint",
  "aria-live": "polite"
}, Ey = {
  key: 0,
  role: "alert"
}, Oy = { key: 1 }, jy = { key: 2 }, Ay = { key: 3 }, Ly = { key: 4 }, Ty = { key: 5 }, Py = { key: 6 }, Iy = ["disabled"], Dy = ["disabled"], xf = {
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
    const n = e, o = t, s = /* @__PURE__ */ K(n.location), a = /* @__PURE__ */ K(n.name), i = /* @__PURE__ */ K(""), r = /* @__PURE__ */ Le([]), c = /* @__PURE__ */ K(!1), d = /* @__PURE__ */ K(""), u = /* @__PURE__ */ K(!1), h = !!n.name, p = U(() => J8(n.kind, a.value)), m = U(() => r.value.some((S) => S.name.toLowerCase() === p.value.toLowerCase())), v = U(() => !n.busy && !c.value && p.value && !m.value && u.value), g = U(
      () => r.value.filter((S) => S.name.toLowerCase().includes(i.value.toLowerCase().trim()))
    ), w = U(() => {
      const S = s.value.split("/").filter(Boolean);
      return S.map((C, E) => ({ name: C, path: "/" + S.slice(0, E + 1).join("/") })).slice(-3);
    });
    let x;
    async function k() {
      x?.abort(), x = new AbortController();
      const { signal: S } = x;
      r.value = [], i.value = "", d.value = "", u.value = !1, c.value = !0, o("reset");
      try {
        const C = await ty(n.kind, s.value, S);
        if (S.aborted) return;
        r.value = C.items, u.value = C.writable;
      } catch (C) {
        S.aborted || (d.value = Io(C));
      } finally {
        S.aborted || (c.value = !1);
      }
    }
    be(s, k, { immediate: !0 }), nt(() => x?.abort());
    function _(S) {
      S.folder ? s.value = ku(s.value, S.name) : h || o("open", S.id);
    }
    function z() {
      h && v.value && o("save", ku(s.value, p.value));
    }
    return (S, C) => (y(), ae(Sa, {
      title: h ? l(f)("Opslaan in Bestanden") : l(f)("Openen vanuit Bestanden"),
      busy: e.busy,
      onClose: C[7] || (C[7] = (E) => S.$emit("close"))
    }, {
      default: Ae(() => [
        b("form", {
          onSubmit: Ve(z, ["prevent"])
        }, [
          b("fieldset", { disabled: e.busy }, [
            h ? (y(), $("div", vy, [
              b("label", my, M(l(f)("Bestandsnaam")), 1),
              b("div", null, [
                Pt(b("input", {
                  id: "oe-filename",
                  "onUpdate:modelValue": C[0] || (C[0] = (E) => a.value = E),
                  autofocus: "",
                  spellcheck: "false",
                  maxlength: "255",
                  onInput: C[1] || (C[1] = (E) => S.$emit("reset")),
                  onFocus: C[2] || (C[2] = (E) => E.target.select())
                }, null, 544), [
                  [$n, a.value]
                ]),
                b("span", null, M(l(Wn)[e.kind].suffix), 1)
              ])
            ])) : T("", !0),
            b("nav", {
              class: "oe-crumbs",
              "aria-label": l(f)("Locatie")
            }, [
              s.value !== "/" ? (y(), $("button", {
                key: 0,
                type: "button",
                class: "oe-btn oe-square",
                "aria-label": l(f)("Map omhoog"),
                onClick: C[3] || (C[3] = (E) => s.value = l(xi)(s.value))
              }, [
                N(l(qm))
              ], 8, yy)) : T("", !0),
              b("button", {
                type: "button",
                class: "oe-btn",
                onClick: C[4] || (C[4] = (E) => s.value = "/")
              }, [
                N(l(Dm)),
                ce(M(l(f)("Mijn bestanden")), 1)
              ]),
              (y(!0), $(J, null, me(w.value, (E) => (y(), $(J, {
                key: E.path
              }, [
                N(l(Lo)),
                b("button", {
                  type: "button",
                  class: "oe-btn",
                  title: E.name,
                  onClick: (B) => s.value = E.path
                }, [
                  b("span", null, M(E.name), 1)
                ], 8, by)
              ], 64))), 128))
            ], 8, gy),
            r.value.length > 8 ? (y(), $("label", wy, [
              N(l(Fo)),
              Pt(b("input", {
                "onUpdate:modelValue": C[5] || (C[5] = (E) => i.value = E),
                type: "search",
                placeholder: l(f)("Zoeken in deze map"),
                "aria-label": l(f)("Zoeken in deze map")
              }, null, 8, ky), [
                [$n, i.value]
              ])
            ])) : T("", !0),
            b("div", {
              class: "oe-picker",
              "aria-busy": c.value
            }, [
              c.value ? (y(), $("p", $y, M(l(f)("Laden…")), 1)) : d.value ? (y(), $("div", My, [
                b("p", _y, M(d.value), 1),
                b("button", {
                  class: "oe-btn",
                  type: "button",
                  onClick: k
                }, M(l(f)("Opnieuw proberen")), 1)
              ])) : g.value.length ? (y(!0), $(J, { key: 3 }, me(g.value, (E) => (y(), $("button", {
                key: E.id,
                class: "oe-btn",
                type: "button",
                disabled: h && !E.folder,
                title: E.folder ? E.name : l(ho)(E.name),
                onClick: (B) => _(E)
              }, [
                E.folder ? (y(), ae(l(xg), {
                  key: 0,
                  class: "oe-folder"
                })) : (y(), ae(l(gg), { key: 1 })),
                b("span", null, M(E.folder ? E.name : l(ho)(E.name)), 1),
                E.folder ? (y(), ae(l(Lo), { key: 2 })) : T("", !0)
              ], 8, zy))), 128)) : (y(), $("p", Cy, M(h ? l(f)("Geen andere bestanden van dit type in deze map.") : l(f)("Geen geschikte bestanden gevonden.")), 1))
            ], 8, xy)
          ], 8, py),
          h ? (y(), $("div", Sy, [
            e.error ? (y(), $("span", Ey, M(e.error), 1)) : p.value ? m.value ? (y(), $("span", jy, M(l(f)("Deze naam bestaat al. Kies een andere naam.")), 1)) : !u.value && !c.value && !d.value ? (y(), $("span", Ay, M(l(f)("Kies een map waarin je mag schrijven.")), 1)) : e.kind === "whiteboards" ? (y(), $("span", Ly, M(l(f)("Na het opslaan worden wijzigingen automatisch gesynchroniseerd.")), 1)) : e.kind === "photoeditor" ? (y(), $("span", Ty, M(l(f)("Je gaat verder in de PNG-kopie met een lege bewerkingsgeschiedenis. Het origineel blijft behouden.")), 1)) : (y(), $("span", Py, M(l(f)("Het oorspronkelijke bestand blijft behouden.")), 1)) : (y(), $("span", Oy, M(l(f)("Gebruik een geldige naam zonder schuine strepen.")), 1))
          ])) : T("", !0),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              type: "button",
              disabled: e.busy,
              onClick: C[6] || (C[6] = (E) => S.$emit("close"))
            }, M(l(f)("Annuleren")), 9, Iy),
            h ? (y(), $("button", {
              key: 0,
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: !v.value
            }, [
              e.busy ? (y(), ae(l(ir), {
                key: 0,
                class: "oe-spin"
              })) : (y(), ae(l(Q2), { key: 1 })),
              ce(M(e.busy ? l(f)("Opslaan…") : l(f)("Opslaan")), 1)
            ], 8, Dy)) : T("", !0)
          ])
        ], 32)
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, Ry = { class: "oe-library-inner" }, Ny = { class: "oe-titleblock" }, By = { key: 0 }, Vy = { class: "oe-open" }, Fy = ["accept"], qy = {
  key: 0,
  role: "alert"
}, Hy = {
  key: 2,
  class: "oe-templates"
}, Uy = { class: "oe-thumb" }, Wy = ["onClick"], Ky = { class: "oe-thumb" }, Gy = {
  key: 0,
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Xy = { class: "oe-tabs" }, Zy = ["aria-pressed"], Yy = ["aria-pressed"], Jy = ["aria-label", "disabled"], Qy = {
  key: 0,
  class: "oe-empty",
  role: "status"
}, e7 = {
  key: 1,
  class: "oe-empty",
  role: "alert"
}, t7 = {
  key: 2,
  class: "oe-empty"
}, n7 = ["title", "onClick"], o7 = {
  key: 0,
  class: "oe-preview"
}, s7 = ["src"], a7 = { class: "oe-filename" }, i7 = {
  key: 2,
  class: "oe-location"
}, r7 = { key: 3 }, l7 = {
  key: 0,
  class: "oe-drop"
}, c7 = {
  __name: "EditorLibrary",
  props: { kind: { type: String, required: !0 }, active: Boolean },
  emits: ["open", "create", "import"],
  setup(e, { emit: t }) {
    const n = e, o = t, { DiagramScene: s, BoardPreview: a, previews: i, samplePhoto: r } = Co("library"), c = i(n.kind), d = n.kind === "photoeditor", u = U(() => d ? f("Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.") : n.kind === "diagrams" ? "" : f("Verzamel ideeën, teken en stem samen op een gedeeld bord.")), h = d ? Hs : n.kind === "whiteboards" ? g6 : _8, p = /* @__PURE__ */ K(null), m = /* @__PURE__ */ K(null), v = /* @__PURE__ */ K(!1), g = /* @__PURE__ */ K(!1), w = /* @__PURE__ */ K(!1), x = /* @__PURE__ */ K(""), k = /* @__PURE__ */ K(!1), _ = /* @__PURE__ */ K(!1), z = /* @__PURE__ */ Le([]), S = new Intl.DateTimeFormat(is, { year: "numeric", month: "short", day: "numeric" });
    let C;
    function E(F) {
      return ws("/core/preview") + "?" + new URLSearchParams({ fileId: F.id, x: 440, y: 240, mode: "cover", a: 1, etag: F.etag });
    }
    async function B() {
      if (C?.abort(), !n.active) return;
      C = new AbortController();
      const { signal: F } = C;
      k.value = !1, w.value = !0, z.value = [];
      try {
        const H = await ny(n.kind, F, _.value);
        F.aborted || (z.value = H);
      } catch {
        F.aborted || (k.value = !0);
      } finally {
        F.aborted || (w.value = !1);
      }
    }
    function D(F) {
      v.value = !1, o("open", F);
    }
    function V(F) {
      if (g.value = !1, x.value = "", !F?.length) return;
      if (F.length !== 1) {
        x.value = f("Open één bestand tegelijk.");
        return;
      }
      const H = F[0];
      try {
        ks(n.kind, H.name, H.size), o("import", H);
      } catch (Z) {
        x.value = Io(Z);
      } finally {
        m.value && (m.value.value = "");
      }
    }
    return be([() => n.active, _], B, { immediate: !0 }), nt(() => C?.abort()), lt(() => {
      if (p.value) {
        const F = p.value;
        F.getContext("2d").drawImage(r(), 0, 0, F.width, F.height);
      }
    }), (F, H) => (y(), $("div", {
      class: Ye(["oe-library", { "oe-dropping": g.value }]),
      onDragover: H[9] || (H[9] = Ve((Z) => g.value = !0, ["prevent"])),
      onDragleave: H[10] || (H[10] = Ve((Z) => g.value = !1, ["self"])),
      onDrop: H[11] || (H[11] = Ve((Z) => V(Z.dataTransfer.files), ["prevent"]))
    }, [
      b("div", Ry, [
        b("div", Ny, [
          b("div", null, [
            b("h1", null, M(l(aa)(e.kind)), 1),
            u.value ? (y(), $("p", By, M(u.value), 1)) : T("", !0)
          ]),
          b("div", Vy, [
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: H[0] || (H[0] = (Z) => m.value.click())
            }, [
              N(l(h8)),
              ce(M(l(f)("Van apparaat")), 1)
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              onClick: H[1] || (H[1] = (Z) => v.value = !0)
            }, [
              N(l(q2)),
              ce(M(l(f)("Bestanden openen")), 1)
            ]),
            b("input", {
              ref_key: "input",
              ref: m,
              type: "file",
              hidden: "",
              accept: l(Wn)[e.kind].extensions,
              onChange: H[2] || (H[2] = (Z) => V(Z.target.files))
            }, null, 40, Fy)
          ])
        ]),
        x.value ? (y(), $("p", qy, M(x.value), 1)) : T("", !0),
        d ? (y(), $("button", {
          key: 1,
          type: "button",
          class: "oe-sample",
          onClick: H[3] || (H[3] = (Z) => o("create"))
        }, [
          b("canvas", {
            ref_key: "sample",
            ref: p,
            width: "1440",
            height: "960",
            "aria-hidden": "true"
          }, null, 512),
          b("span", null, [
            N(l(Hs)),
            ce(M(l(f)("Probeer een voorbeeldfoto")), 1),
            N(l(nr))
          ])
        ])) : (y(), $("div", Hy, [
          b("button", {
            class: "oe-create",
            onClick: H[4] || (H[4] = (Z) => o("create"))
          }, [
            b("span", Uy, [
              N(l(Un), { size: 32 })
            ]),
            b("span", null, M(l(ki)(e.kind)), 1)
          ]),
          (y(!0), $(J, null, me(l(c), (Z) => (y(), $("button", {
            key: Z.id,
            onClick: (ie) => o("create", Z.id)
          }, [
            b("span", Ky, [
              Z.page ? (y(), $("svg", Gy, [
                N(l(s), {
                  page: Z.page
                }, null, 8, ["page"])
              ])) : (y(), ae(l(a), {
                key: 1,
                items: Z.items
              }, null, 8, ["items"]))
            ]),
            b("span", null, M(Z.name), 1)
          ], 8, Wy))), 128))
        ])),
        b("section", null, [
          b("div", Xy, [
            b("button", {
              class: "oe-btn",
              "aria-pressed": !_.value,
              onClick: H[5] || (H[5] = (Z) => _.value = !1)
            }, M(l(f)("Recent")), 9, Zy),
            b("button", {
              class: "oe-btn",
              "aria-pressed": _.value,
              onClick: H[6] || (H[6] = (Z) => _.value = !0)
            }, M(l(f)("Gedeeld met mij")), 9, Yy),
            b("button", {
              class: "oe-btn oe-square",
              "aria-label": l(f)("Vernieuwen"),
              disabled: w.value,
              onClick: B
            }, [
              N(l(wl), {
                class: Ye({ "oe-spin": w.value })
              }, null, 8, ["class"])
            ], 8, Jy)
          ]),
          w.value ? (y(), $("p", Qy, M(l(f)("Laden…")), 1)) : k.value ? (y(), $("p", e7, [
            ce(M(l(f)("Bestanden laden is mislukt.")) + " ", 1),
            b("button", {
              class: "oe-btn",
              onClick: B
            }, M(l(f)("Opnieuw proberen")), 1)
          ])) : z.value.length ? (y(), $("div", {
            key: 3,
            class: Ye(d ? "oe-gallery" : "oe-list")
          }, [
            (y(!0), $(J, null, me(z.value, (Z) => (y(), $("button", {
              key: Z.id,
              title: l(ho)(Z.path),
              onClick: (ie) => o("open", Z.id)
            }, [
              d ? (y(), $("span", o7, [
                N(l(Hs)),
                Z.preview ? (y(), $("img", {
                  key: 0,
                  loading: "lazy",
                  src: E(Z),
                  alt: "",
                  onError: H[7] || (H[7] = (ie) => ie.target.hidden = !0)
                }, null, 40, s7)) : T("", !0)
              ])) : (y(), ae(Et(l(h)), {
                key: 1,
                class: "oe-symbol"
              })),
              b("span", a7, M(l(ho)(Z.name)), 1),
              d ? T("", !0) : (y(), $("span", i7, M(l(xi)(Z.path) === "/" ? l(f)("Mijn bestanden") : l(xi)(Z.path)), 1)),
              Z.mtime ? (y(), $("time", r7, M(l(S).format(Z.mtime * 1e3)), 1)) : T("", !0),
              d ? T("", !0) : (y(), ae(l(Lo), {
                key: 4,
                size: 16
              }))
            ], 8, n7))), 128))
          ], 2)) : (y(), $("div", t7, [
            N(l(bg)),
            ce(M(_.value ? l(f)("Hier zie je bestanden die anderen met je delen.") : l(f)("Je recente bestanden verschijnen hier.")), 1)
          ]))
        ])
      ]),
      g.value ? (y(), $("div", l7, M(l(f)("Laat los om te openen")), 1)) : T("", !0),
      v.value && e.active ? (y(), ae(xf, {
        key: 1,
        kind: e.kind,
        onOpen: D,
        onClose: H[8] || (H[8] = (Z) => v.value = !1)
      }, null, 8, ["kind"])) : T("", !0)
    ], 34));
  }
}, u7 = {
  key: 0,
  class: "oe-center",
  role: "alert"
}, d7 = {
  key: 1,
  role: "alert",
  class: "oe-center"
}, f7 = ["href"], h7 = ["disabled"], p7 = {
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
    return (o, s) => e.revoked || e.failed ? (y(), $("div", u7, [
      N(l(F2)),
      b("span", null, M(e.revoked ? l(f)("Je hebt geen toegang meer tot dit bestand.") : e.failed), 1),
      b("div", null, [
        b("button", {
          class: "oe-btn oe-primary",
          onClick: s[0] || (s[0] = (a) => n("back"))
        }, M(l(aa)(e.kind)), 1),
        e.retry ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: s[1] || (s[1] = (a) => n("reload"))
        }, M(l(f)("Opnieuw proberen")), 1)) : T("", !0)
      ])
    ])) : (y(), $("div", d7, [
      N(l(Ca)),
      b("span", null, M(l(f)(
        "Meld je in een nieuw tabblad opnieuw aan met hetzelfde account. Laat dit tabblad open om je wijzigingen te behouden."
      )), 1),
      b("div", null, [
        b("a", {
          class: "oe-btn oe-secondary",
          href: l(ws)("/login"),
          target: "_blank",
          rel: "noopener noreferrer"
        }, M(l(f)("Aanmelden")), 9, f7),
        b("button", {
          class: "oe-btn oe-primary",
          disabled: e.busy,
          onClick: s[2] || (s[2] = (a) => n("resume"))
        }, M(l(f)("Opnieuw proberen")), 9, h7)
      ])
    ]));
  }
};
function v7(e) {
  if (typeof e?.title != "string") return;
  const t = {
    title: e.title.replace(/[\r\n]+/g, " ").trim().slice(0, 512)
  }, n = dn(e.fileId);
  return n && t.title && (t.fileId = n), t;
}
function m7(e, t) {
  const n = v7({ title: e, fileId: t });
  return n?.fileId ? !window.dispatchEvent(
    new CustomEvent("wp:navigate", {
      detail: { app: "tasks", path: "nieuw", draft: n },
      cancelable: !0
    })
  ) : !1;
}
const g7 = {
  class: "oe-warning",
  role: "alert"
}, y7 = { class: "oe-review" }, b7 = {
  key: 0,
  role: "status"
}, w7 = {
  key: 1,
  class: "oe-review-pages"
}, k7 = ["aria-label", "disabled"], x7 = { "aria-live": "polite" }, $7 = ["aria-label", "disabled"], M7 = { key: 1 }, _7 = {
  key: 2,
  dir: "auto",
  tabindex: "0"
}, C7 = { key: 3 }, z7 = { key: 4 }, S7 = { key: 1 }, E7 = { key: 2 }, O7 = { key: 3 }, j7 = ["aria-pressed"], A7 = ["aria-pressed"], L7 = ["disabled"], T7 = {
  __name: "BoardConflict",
  props: { conflict: { type: Object, required: !0 }, readOnly: Boolean },
  emits: ["copy", "resolve"],
  setup(e, { emit: t }) {
    const n = e, o = t, { BoardPreview: s } = Co("library"), a = /* @__PURE__ */ K(0), i = U(() => n.conflict.entries), r = U(() => i.value.length), c = /* @__PURE__ */ K(/* @__PURE__ */ new Map()), d = /* @__PURE__ */ K(!1), u = /* @__PURE__ */ K(!1), h = U(() => i.value[a.value]), p = U(() => {
      const { ours: k, shared: _ } = h.value;
      return k && _ && ["x", "y", "w", "h"].some((z) => k[z] !== _[z]);
    }), m = U(() => [
      { title: f("Jouw versie"), item: h.value.ours },
      { title: f("Gedeelde versie"), item: h.value.shared }
    ]);
    function v() {
      c.value.clear(), a.value = 0;
    }
    be(i, (k, _) => {
      JSON.stringify(k) !== JSON.stringify(_) && (v(), u.value = d.value);
    }), be(
      () => n.readOnly,
      () => {
        d.value = !1, v();
      }
    );
    function g() {
      d.value = !0, u.value = !1;
    }
    function w(k) {
      if (r.value === 1) {
        d.value = !1, o("resolve", k, i.value);
        return;
      }
      c.value.set(h.value.id, k);
      const _ = i.value.findIndex(({ id: z }) => !c.value.has(z));
      _ >= 0 && (a.value = _);
    }
    function x() {
      c.value.size === r.value && (d.value = !1, o("resolve", new Map(c.value), i.value));
    }
    return (k, _) => (y(), $(J, null, [
      b("div", g7, [
        b("span", null, M(l(i2)("Jullie hebben hetzelfde object gewijzigd.", "Jullie hebben {count} dezelfde objecten gewijzigd.", r.value)), 1),
        b("button", {
          class: "oe-btn oe-secondary",
          onClick: g
        }, [
          N(l(N2)),
          ce(M(l(f)("Vergelijken")), 1)
        ]),
        e.readOnly ? T("", !0) : (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: _[0] || (_[0] = (z) => o("resolve", "both"))
        }, M(l(f)("Beide behouden")), 1)),
        b("button", {
          class: "oe-btn",
          onClick: _[1] || (_[1] = (z) => o("resolve", "remote"))
        }, M(l(f)("Gedeelde versie gebruiken")), 1),
        b("button", {
          class: "oe-btn",
          onClick: _[2] || (_[2] = (z) => o("copy"))
        }, M(l(f)("Kopie opslaan")), 1)
      ]),
      d.value ? (y(), ae(Sa, {
        key: 0,
        title: l(f)("Wijzigingen vergelijken"),
        onClose: _[7] || (_[7] = (z) => d.value = !1)
      }, {
        default: Ae(() => [
          b("div", y7, [
            u.value ? (y(), $("p", b7, M(l(f)("Er zijn nieuwe wijzigingen. Controleer de versies opnieuw.")), 1)) : T("", !0),
            r.value > 1 ? (y(), $("div", w7, [
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": l(f)("Vorige"),
                disabled: a.value === 0,
                onClick: _[3] || (_[3] = (z) => a.value--)
              }, [
                N(l(R2))
              ], 8, k7),
              b("span", x7, M(l(f)("Object {index} van {total}", { index: a.value + 1, total: r.value })), 1),
              b("button", {
                class: "oe-btn oe-square",
                "aria-label": l(f)("Volgende"),
                disabled: a.value === r.value - 1,
                onClick: _[4] || (_[4] = (z) => a.value++)
              }, [
                N(l(Lo))
              ], 8, $7)
            ])) : T("", !0),
            (y(), $("div", {
              class: "oe-review-pair",
              key: h.value.id
            }, [
              (y(!0), $(J, null, me(m.value, ({ item: z, title: S }) => (y(), $("section", { key: S }, [
                b("h3", null, M(S), 1),
                z ? (y(), $(J, { key: 0 }, [
                  z.type !== "comment" ? (y(), ae(l(s), {
                    key: 0,
                    items: [z]
                  }, null, 8, ["items"])) : (y(), $("strong", M7, M(z.by), 1)),
                  z.text ? (y(), $("p", _7, M(z.text), 1)) : T("", !0),
                  z.locked ? (y(), $("small", C7, [
                    N(l(Ca)),
                    ce(M(l(f)("Vergrendeld")), 1)
                  ])) : T("", !0),
                  p.value ? (y(), $("small", z7, M(l(f)("Positie")) + " " + M(Math.round(z.x)) + ", " + M(Math.round(z.y)) + " · " + M(Math.round(z.w)) + " × " + M(Math.round(z.h)), 1)) : T("", !0)
                ], 64)) : (y(), $("p", S7, M(l(f)("Verwijderd")), 1))
              ]))), 128))
            ])),
            !h.value.ours || !h.value.shared ? (y(), $("p", E7, M(l(f)("Met beide behouden blijft het overgebleven object op het bord.")), 1)) : e.readOnly ? T("", !0) : (y(), $("p", O7, M(l(f)("Als je beide versies behoudt, komt jouw versie als kopie naast de gedeelde versie te staan.")), 1)),
            b("footer", null, [
              e.readOnly ? T("", !0) : (y(), $("button", {
                key: 0,
                class: Ye(["oe-btn", r.value === 1 ? "oe-primary" : "oe-secondary"]),
                "aria-pressed": r.value > 1 ? c.value.get(h.value.id) === "both" : void 0,
                onClick: _[5] || (_[5] = (z) => w("both"))
              }, M(l(f)("Beide behouden")), 11, j7)),
              b("button", {
                class: "oe-btn oe-secondary",
                "aria-pressed": r.value > 1 ? c.value.get(h.value.id) === "remote" : void 0,
                onClick: _[6] || (_[6] = (z) => w("remote"))
              }, M(l(f)("Gedeelde versie gebruiken")), 9, A7),
              r.value > 1 ? (y(), $("button", {
                key: 1,
                class: "oe-btn oe-primary",
                disabled: c.value.size !== r.value,
                onClick: x
              }, M(l(f)("Keuzes toepassen")) + " (" + M(c.value.size) + "/" + M(r.value) + ") ", 9, L7)) : T("", !0)
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : T("", !0)
    ], 64));
  }
};
function P7(e) {
  if (e < 0) return "—";
  const t = Math.min(4, Math.floor(Math.log(Math.max(e, 1)) / Math.log(1024)));
  return (e / 1024 ** t).toLocaleString(is, { maximumFractionDigits: 1 }) + " " + ["B", "kB", "MB", "GB", "TB"][t];
}
function $f(e, t) {
  const n = new URL(cr(""), location.href);
  return n.hash = "/" + e + "/" + t, n.href;
}
async function I7(e, t) {
  const n = A8("/apps/files_sharing/api/v1/" + e), o = await Sn(
    n,
    "GET",
    void 0,
    { "OCS-APIRequest": "true" },
    { signal: Xn(t), retry: !1 }
  ), { ocs: s } = await o.json();
  if (s?.meta?.status !== "ok") throw new Error(f("Delen is niet gelukt. Controleer je rechten."));
  return s.data;
}
async function D7(e, t) {
  const n = new URLSearchParams({
    search: e,
    itemType: "file",
    format: "json",
    "shareType[]": "0",
    perPage: "10"
  }), o = await I7("sharees?" + n, t), s = /* @__PURE__ */ new Map();
  for (const { value: a, label: i } of [...o.exact?.users || [], ...o.users || []])
    a?.shareType !== 0 || !a.shareWith || a.shareWith === zn.user || s.set(a.shareWith, { uid: a.shareWith, label: i || a.shareWith });
  return [...s.values()].slice(0, 10);
}
async function R7({ id: e, path: t, etag: n }, o, s, a) {
  await za(e, "invite", "POST", { path: t, etag: n, recipient: o, edit: s }, a);
}
const N7 = { class: "oe-history" }, B7 = {
  key: 0,
  role: "status"
}, V7 = { key: 1 }, F7 = { role: "alert" }, q7 = {
  key: 2,
  role: "status"
}, H7 = ["href"], U7 = { key: 0 }, W7 = ["datetime"], K7 = {
  __name: "HistoryDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(!0), o = /* @__PURE__ */ K(!1), s = /* @__PURE__ */ Le([]), a = new AbortController(), i = new Intl.DateTimeFormat(is, { dateStyle: "medium", timeStyle: "medium" });
    async function r() {
      n.value = !0, o.value = !1;
      try {
        const c = await uy(t.file.id, a.signal);
        s.value = c.filter((d) => d.revision !== String(t.file.modified));
      } catch {
        o.value = !0;
      } finally {
        n.value = !1;
      }
    }
    return lt(r), nt(() => a.abort()), (c, d) => (y(), ae(Sa, {
      title: l(f)("Versiegeschiedenis"),
      onClose: d[0] || (d[0] = (u) => c.$emit("close"))
    }, {
      default: Ae(() => [
        b("div", N7, [
          b("strong", null, [
            N(l(J2), { "aria-hidden": "true" }),
            b("bdi", null, M(l(ho)(e.file.name)), 1)
          ]),
          n.value ? (y(), $("p", B7, [
            N(l(ir), { class: "oe-spin" }),
            ce(M(l(f)("Versies ophalen…")), 1)
          ])) : o.value ? (y(), $("div", V7, [
            b("p", F7, M(l(f)("Kan eerdere versies niet ophalen. Controleer je toegang of probeer het opnieuw.")), 1),
            b("button", {
              class: "oe-btn oe-secondary",
              onClick: r
            }, M(l(f)("Opnieuw proberen")), 1)
          ])) : s.value.length ? (y(), $(J, { key: 3 }, [
            b("p", null, M(l(f)("Open een eerdere versie als kopie in een nieuw tabblad. Het huidige bestand blijft ongewijzigd.")), 1),
            b("ul", null, [
              (y(!0), $(J, null, me(s.value, (u) => (y(), $("li", {
                key: u.revision
              }, [
                b("a", {
                  class: "oe-btn",
                  href: l($f)(e.kind, e.file.id) + "/versions/" + u.revision,
                  target: "_blank",
                  rel: "noopener noreferrer"
                }, [
                  b("span", null, [
                    u.label ? (y(), $("bdi", U7, M(u.label), 1)) : T("", !0),
                    b("time", {
                      datetime: new Date(u.time).toISOString()
                    }, M(l(i).format(u.time)), 9, W7)
                  ]),
                  b("small", null, M(l(P7)(u.size)), 1),
                  N(l(V2), { "aria-hidden": "true" })
                ], 8, H7)
              ]))), 128))
            ])
          ], 64)) : (y(), $("p", q7, M(l(f)("Nextcloud heeft nog geen eerdere versies van dit bestand.")), 1))
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
};
function G7(e = Date.now) {
  let t = 0, n = 0, o = "";
  function s() {
    const c = e(), d = c >= t;
    return t = c + 3500, d;
  }
  function a(c, d) {
    n = e();
    const u = JSON.stringify(c.slice().sort((p, m) => p.id.localeCompare(m.id))), h = u !== o;
    return o = u, (h || d) && s(), h;
  }
  function i(c, d) {
    return c ? !d && e() >= t ? c < 10 ? 1400 : 2400 : c < 4 ? 520 : c < 12 ? 820 : Math.min(2600, 1e3 + (c - 12) * 25) : 2650;
  }
  function r(c, d) {
    return e() - n >= i(c, d);
  }
  return { activity: s, received: a, interval: i, overdue: r };
}
const In = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), es = (e) => new Map(e.map((t) => [t.id, t])), X7 = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function Mf(e, { upserts: t, deletes: n }) {
  const o = es(e);
  for (const s of n) o.delete(s);
  for (const s of t) o.set(s.id, s);
  return Array.from(o.values());
}
function Z7(e, t, n) {
  if (!e || !t || !n || t.type !== e.type || n.type !== e.type) return null;
  if (n.locked !== t.locked) {
    const a = e.locked === t.locked ? t : n, i = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(a)]);
    for (const r of i) if (r !== "votes" && !In(e[r], a[r])) return null;
  }
  const o = { ...n, votes: { ...n.votes } }, s = (a, i) => X7.some((r) => !In(a[r], i[r]));
  if (s(t, e) && s(n, e) && s(t, n)) return null;
  for (const a of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]))
    if (!(a === "votes" || In(e[a], t[a]))) {
      if (!In(e[a], n[a]) && !In(t[a], n[a])) return null;
      Object.hasOwn(t, a) ? o[a] = t[a] : delete o[a];
    }
  for (const a of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(e.votes)]))
    e.votes[a] !== t.votes[a] && (t.votes[a] ? o.votes[a] = !0 : delete o.votes[a]);
  return o;
}
function Y7(e, t) {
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
    if (Math.abs(i) > st || Math.abs(r) > st) continue;
    let c = !0;
    for (const d of t.values())
      if (!(d.type === "frame" && e.type !== "frame" || d.type === "arrow") && i < d.x + d.w && i + e.w > d.x && r < d.y + d.h && r + e.h > d.y) {
        c = !1;
        break;
      }
    if (c) return { x: i, y: r };
  }
  return { x: e.x + (e.x > 0 ? -20 : 20), y: e.y + (e.y > 0 ? -20 : 20) };
}
function J7(e, t, n) {
  const o = es(t), s = es(n);
  return e.map((a) => ({ id: a, ours: o.get(a), shared: s.get(a) }));
}
function Q7(e, t, n, o = "pause") {
  const s = es(e), a = es(t), i = es(n), r = [];
  for (const d of /* @__PURE__ */ new Set([...s.keys(), ...a.keys()])) {
    const u = s.get(d), h = a.get(d), p = i.get(d);
    if (In(h, u) || In(h, p)) continue;
    if (In(p, u)) {
      h ? i.set(d, h) : i.delete(d);
      continue;
    }
    const m = Z7(u, h, p);
    if (m) {
      i.set(d, m);
      continue;
    }
    const v = o instanceof Map ? o.get(d) : o;
    if (v !== "both" && v !== "remote" && r.push(d), v === "both" && h) {
      const g = gs();
      i.set(g, { ...h, id: g, votes: {}, ...Y7(h, i) });
    }
  }
  if (r.length) return { conflicts: r, items: t, pending: !0 };
  const { items: c } = Qi({ version: 1, items: Array.from(i.values()) });
  return { conflicts: [], items: c, pending: !In(c, n) };
}
const Ml = 128, _f = 192 * 1024;
function e9(e, t) {
  const n = () => ({ content: JSON.stringify({ version: 1, items: t }) });
  if (e.length < 12) return n();
  const o = new Map(e.map((u) => [u.id, u])), s = [], a = /* @__PURE__ */ new Set();
  for (const u of t) {
    a.add(u.id);
    const h = o.get(u.id);
    if (h !== u && JSON.stringify(h) !== JSON.stringify(u) && s.push(u), s.length > Ml) return n();
    o.delete(u.id);
  }
  const i = [...o.keys()], r = i.length + s.length;
  if (!r || r > Ml || r * 2 >= t.length) return n();
  let c = 0;
  for (const u of e)
    if (a.has(u.id) && u.id !== t[c++]?.id) return n();
  const d = JSON.stringify({ upserts: s, deletes: i });
  return new Blob([d]).size <= _f ? { changes: d } : n();
}
function t9(e, t) {
  if (typeof t != "string" || new Blob([t]).size > _f) throw new Error("", { cause: 422 });
  const n = JSON.parse(t);
  if (!Array.isArray(n?.upserts) || !Array.isArray(n.deletes) || n.upserts.length + n.deletes.length > Ml)
    throw new Error("", { cause: 422 });
  const o = Mf(e, n);
  return Qi({ version: 1, items: o }).items;
}
function n9({ active: e, file: t, surface: n, dirty: o, busy: s, revoked: a, suspended: i, signal: r }) {
  const c = G7(), d = /* @__PURE__ */ Le([]), u = /* @__PURE__ */ Le(null), h = /* @__PURE__ */ K(!1), p = /* @__PURE__ */ K(!1), m = /* @__PURE__ */ K(""), v = /* @__PURE__ */ K(!0), g = /* @__PURE__ */ K(!0), w = U(() => g.value ? d.value : []);
  let x = null;
  function k(ne) {
    x = ne;
  }
  function _(ne) {
    p.value = !1, m.value = ne?.id || "", n.value?.follow(ne?.view || null);
  }
  function z(ne) {
    _(null), p.value = ne, x = n.value?.viewport(), Y(0);
  }
  be(v, () => {
    H = {}, Y(0);
  });
  const S = /* @__PURE__ */ Le(null), C = /* @__PURE__ */ K(""), E = /* @__PURE__ */ K(!1), B = /* @__PURE__ */ K(!document.hidden), D = U(() => e.value && B.value);
  let V = null, F = [], H = {}, Z = 0, ie = 0, le = 0, L, O, R = "", G = null;
  const re = () => V !== null && !!t.value && !r.aborted && !a.value && !i.value;
  function te() {
    V = F = n.value.snapshot(), Y(0);
  }
  function ue(ne, se) {
    X(), t.value = ne, V = F = se, S.value = null, Z = 0, G = null, C.value = "", _e(), Y(0);
  }
  function he(ne) {
    F = Mf(F, ne), o.value = !0, c.activity(), ie ||= Date.now() + 1800, le = Math.min(ie, Date.now() + (d.value.length ? 300 : 450)), Z || Y(le - Date.now());
  }
  function xe(ne) {
    H = ne || {}, v.value && d.value.length && c.activity() && !Z && !o.value && !O && Y(180);
  }
  function _e() {
    o.value = !1, le = ie = 0, n.value?.saved();
  }
  function Y(ne) {
    clearTimeout(L), !(!re() || !D.value && (!o.value || S.value || !t.value.editable)) && (L = setTimeout(() => {
      I();
    }, Math.max(0, ne)));
  }
  function X() {
    const ne = R;
    d.value = [], c.received([], !1), p.value = !1, u.value = null, m.value && _(null), R = "", H = {}, ne && Do(ne, { leave: !0 }).catch(() => {
    });
  }
  function A(ne, se, ye) {
    const fe = Q7(V, F, se, ye);
    if (fe.conflicts.length) {
      S.value = { latest: ne, incoming: se, entries: J7(fe.conflicts, F, se) };
      return;
    }
    n.value.applyRemote(fe.items), V = se, F = fe.items, S.value = null, t.value = ne, fe.pending ? (o.value = !0, le = Date.now()) : _e();
  }
  function ee(ne, se) {
    if (!S.value || se && se !== S.value.entries || ne !== "remote" && !t.value.editable || ne !== "both" && ne !== "remote" && !(ne instanceof Map)) return;
    const { latest: ye, incoming: fe } = S.value;
    try {
      A(ye, fe, ne), C.value = "", Y(0);
    } catch (we) {
      C.value = Io(we);
    }
  }
  function Se(ne, se, ye, fe, we) {
    if (h.value = !!ye, c.received(ne || [], we) && (d.value = (ne || []).toSorted(
      (ke, je) => +!!je.view - +!!ke.view || ke.name.localeCompare(je.name) || ke.id.localeCompare(je.id)
    )), u.value = se ? { ...se, received: Date.now() } : null, fe || (p.value = !1), m.value) {
      const ke = d.value.find((je) => je.id === m.value);
      ke?.view ? n.value?.follow(ke.view) : _(null);
    }
  }
  async function j() {
    const ne = t.value.id, se = D.value;
    se && (R = ne);
    const ye = S.value?.latest.revision || t.value.revision, fe = S.value?.incoming || V, we = { snapshot: !0, since: ye, changes: !0 };
    se && Object.assign(we, { join: se, point: v.value ? H : {}, present: p.value ? x || {} : {} });
    const {
      peers: ke,
      timer: je,
      live: We,
      content: qe,
      changes: ot,
      ...Re
    } = await Do(ne, we, r);
    if (!re()) return;
    if (se && D.value && Se(ke, je, We, Re.editable, Re.revision !== ye), Re.revision === t.value.revision) {
      S.value = null, Object.keys(Re).some((Ht) => Re[Ht] !== t.value[Ht]) && (t.value = Re);
      return;
    }
    if (t.value = {
      ...t.value,
      editable: Re.editable,
      shareable: Re.shareable,
      path: Re.path,
      name: Re.name
    }, Re.revision === S.value?.latest.revision) {
      S.value = { ...S.value, latest: Re };
      return;
    }
    const Nt = ot !== void 0 ? t9(fe, ot) : (await E2(wf(Re, qe))).items;
    re() && (G && JSON.stringify(G) === JSON.stringify(Nt) && (V = G), G = null, A(Re, Nt));
  }
  async function P() {
    E.value = !0;
    const ne = F;
    G = ne;
    const se = await ly(t.value, e9(V, ne), r);
    re() && (t.value = se, V = ne, G = null, F === ne && _e());
  }
  async function W(ne) {
    if (!r.aborted) {
      if (ne.cause === 401) {
        i.value = !0;
        return;
      }
      if (ne.cause === 404 || ne.cause === 403 && !E.value) {
        await wi(r) ? a.value = !0 : i.value = !0, X();
        return;
      }
      ne.cause === 403 && (t.value = { ...t.value, editable: !1 }), Z = Math.min(Z + 1, 7), (![409, 412, 423].includes(ne.cause) || Z > 3) && (C.value = Io(ne));
    }
  }
  async function q(ne) {
    try {
      const se = D.value && c.overdue(d.value.length, p.value || m.value);
      (ne || Z || se || !o.value || S.value || !t.value.editable || le > Date.now()) && await j(), re() && o.value && t.value.editable && !S.value && (ne || Date.now() >= le) && await P(), re() && (C.value = o.value && !t.value.editable ? f("Je kunt dit bord nu alleen bekijken. Sla je wijzigingen op als kopie.") : "", Z = 0);
    } catch (se) {
      await W(se);
    } finally {
      E.value = !1;
    }
  }
  function I(ne = !1) {
    return O ? ne ? O.then(() => I(!0)) : O : re() ? s.value ? (Y(400), Promise.resolve()) : (O = q(ne).finally(() => {
      O = null;
      const se = c.interval(d.value.length, p.value || m.value), ye = o.value && t.value?.editable && !S.value ? le - Date.now() : se;
      Y(Z ? Math.min(150 * 2 ** Z, 15e3) + Math.random() * 180 : Math.min(se, ye));
    }), O) : Promise.resolve();
  }
  async function Q() {
    O && await O;
  }
  function de() {
    B.value = !document.hidden;
  }
  function pe() {
    Y(0);
  }
  return be(D, (ne) => {
    ne || X(), Y(0);
  }), lt(() => {
    document.addEventListener("visibilitychange", de), window.addEventListener("online", pe);
  }), nt(() => {
    clearTimeout(L), X(), document.removeEventListener("visibilitychange", de), window.removeEventListener("online", pe);
  }), {
    clock: u,
    available: h,
    presenting: p,
    following: m,
    broadcast: v,
    showCursors: g,
    cursors: w,
    viewport: k,
    follow: _,
    present: z,
    peers: d,
    problem: C,
    saving: E,
    conflict: S,
    initialize: te,
    patch: he,
    pointer: xe,
    resolve: ee,
    flush: I,
    idle: Q,
    reset: ue
  };
}
function o9({ active: e, board: t, file: n, archived: o, revoked: s, suspended: a, problem: i, signal: r, busy: c }) {
  let d;
  async function u(v, g, w) {
    if (!(r.aborted || n.value !== g))
      if (v.cause === 401) a.value = !0;
      else if ([403, 404].includes(v.cause)) {
        const x = await wi(r);
        !r.aborted && n.value === g && (x ? s.value = !0 : a.value = !0);
      } else (!t || w || !g) && (i.value = f("Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw."));
  }
  async function h({ copy: v = !1 } = {}) {
    const g = n.value;
    if (r.aborted || s.value) return !1;
    if (a.value) {
      if (!await wi(r)) return !1;
      g || (a.value = !1);
    }
    if (!g && !o) return !0;
    try {
      const w = await Do((g || o).id, {}, r);
      if (r.aborted || n.value !== g) return !1;
      if (a.value = !1, !g || ((w.editable !== g.editable || w.shareable !== g.shareable) && (n.value = { ...g, editable: w.editable, shareable: w.shareable }), v)) return !0;
      const x = w.etag === g.etag && w.path === g.path && w.revision === g.revision;
      return !x && !t && (i.value = f("Het bestand is ergens anders aangepast of verplaatst. Bewaar je werk als kopie.")), x;
    } catch (w) {
      return await u(w, g, v), !1;
    }
  }
  const p = () => t && !!n.value;
  function m() {
    clearTimeout(d), !(p() || r.aborted || !e.value || s.value || document.hidden) && (c.value || h(), d = setTimeout(m, 3e4));
  }
  return be(e, m), lt(() => {
    document.addEventListener("visibilitychange", m), p() || (d = setTimeout(m, 3e4));
  }), nt(() => {
    clearTimeout(d), document.removeEventListener("visibilitychange", m);
  }), h;
}
function s9(e) {
  const t = e?.panel;
  if (!t || e.enabled === !1 || !["provider", "id", "alias", "name"].every((i) => typeof t[i] == "string") || !/^[a-z][a-z0-9_]{0,63}$/.test(t.provider) || !/^[a-zA-Z0-9_-]{1,128}$/.test(t.id) || !/^[a-z][a-z0-9_-]{0,63}$/.test(t.alias) || !t.name.trim() || !Array.isArray(e.apps))
    return null;
  const n = e.apps.find((i) => i?.id === t.id);
  if (!n || typeof n.app != "string" || !n.app || n.href !== e.links?.[t.id]) return null;
  const o = Lr(n.href), s = Lr(t.icon), a = Lr(t.script);
  return !o || o.search || o.hash || !s || !a || a.hash || !a.pathname.endsWith("/" + t.provider + "/js/assistant.js") || !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(a.search) ? null : { ...t, app: n.app, href: o.href, icon: s.href, script: a.href };
}
const a9 = {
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
}, i9 = /* @__PURE__ */ new Set(["diagram.select", "diagram.openPage", "board.focus", "board.fit"]);
function r9(e, t) {
  return t.pending || t.ready === !1 ? [] : a9[e].filter((n) => t.readOnly && !i9.has(n) ? !1 : n.endsWith(".undo") ? t.canUndo : n.endsWith(".redo") ? t.canRedo : n === "diagram.template" ? !t.shapeCount && !t.connectorCount : n === "diagram.deleteSelection" ? !!t.selectionCount : n === "board.arrange" ? !!t.canArrange : n === "board.delete" ? !!t.selected?.length : !0);
}
function l9(e, t, n) {
  if (["board.delete", "board.update", "board.vote", "board.focus"].includes(t))
    return t === "board.delete" && !e.selected?.includes(n.id) ? !1 : e.items.some((s) => s.id === n.id);
  if (!t.startsWith("diagram.")) return !0;
  if (t === "diagram.openPage") return e.pages.some((s) => s.id === n.id);
  const o = new Set(e.items.map((s) => s.id));
  return t === "diagram.addConnector" ? o.has(n.from) && o.has(n.to) : t === "diagram.select" || t === "diagram.deleteSelection" ? Array.isArray(n.ids) && n.ids.every((s) => o.has(s)) : t.startsWith("diagram.update") ? o.has(n.id) && (!n.from || o.has(n.from)) && (!n.to || o.has(n.to)) : !0;
}
function c9({ kind: e, anchor: t, editor: n, alive: o, readOnly: s, filename: a, verify: i, signal: r }) {
  if (!s9(Y8)) return () => {
  };
  let c = !1, d = 0, u = "";
  const h = () => {
    d++, u = "";
  };
  return be(o, h, { flush: "sync" }), be(
    t,
    (p, m, v) => {
      if (!p) return;
      function g() {
        if (r.aborted || !o.value || !n.value || !p.isConnected || !p.getClientRects().length || !document.body.classList.contains("wp-assistant-ready") || document.hidden || p.closest("[inert]") || document.querySelector("dialog[open],.oe-more[open],.oe-workshop"))
          return null;
        const k = e === "photoeditor" ? n.value.context() : n.value.visibleContext?.();
        if (!k || k.ready === !1 || k.pending) return null;
        k.readOnly = !!k.readOnly || s.value;
        const _ = JSON.stringify([a.value, k]);
        return _ !== u && (d++, u = _), {
          revision: d,
          title: a.value,
          commands: r9(e, k),
          state: JSON.parse(JSON.stringify(k))
        };
      }
      async function w(k, _, z, S) {
        if (c || S?.aborted || typeof _ != "string" || _.length > 500) return !1;
        const C = g();
        if (!C || z !== C.revision || !C.commands.includes(k)) return !1;
        c = !0;
        try {
          const E = JSON.parse(_);
          if (!E || Array.isArray(E) || typeof E != "object" || !l9(C.state, k, E) || !await i() || S?.aborted || r.aborted) return !1;
          const B = g();
          if (!B || B.revision !== z || !B.commands.includes(k)) return !1;
          const D = await n.value.execute(k, E);
          return h(), !!D && D.ok !== !1 && D.changed !== !1;
        } catch {
          return !1;
        } finally {
          c = !1;
        }
      }
      const x = Object.freeze({ version: 1, kind: e, snapshot: g, execute: w });
      Object.defineProperty(p, "oneSpaceEditor", { value: x, configurable: !0 }), v(() => {
        p.oneSpaceEditor === x && delete p.oneSpaceEditor;
      });
    },
    { flush: "post" }
  ), h;
}
const u9 = ["onKeydown"], d9 = ["aria-label", "title"], f9 = ["disabled"], h9 = ["disabled"], p9 = ["href"], v9 = {
  __name: "DocumentMenu",
  props: { id: { type: String, required: !0 }, canCopy: Boolean, busy: Boolean },
  emits: ["copy", "history"],
  setup(e, { emit: t }) {
    const n = t;
    function o(r) {
      a(), n(r);
    }
    const s = /* @__PURE__ */ K(null);
    function a() {
      s.value?.open && (s.value.open = !1, s.value.querySelector("summary")?.focus());
    }
    function i(r) {
      s.value?.open && !s.value.contains(r.target) && (s.value.open = !1);
    }
    return lt(() => {
      document.addEventListener("pointerdown", i, !0), document.addEventListener("focusin", i);
    }), nt(() => {
      document.removeEventListener("pointerdown", i, !0), document.removeEventListener("focusin", i);
    }), (r, c) => (y(), $("details", {
      ref_key: "details",
      ref: s,
      class: "oe-more",
      onKeydown: It(Ve(a, ["stop"]), ["esc"])
    }, [
      b("summary", {
        class: "oe-btn oe-square",
        "aria-label": l(f)("Meer opties"),
        title: l(f)("Meer opties")
      }, [
        N(l(B2))
      ], 8, d9),
      b("div", null, [
        e.canCopy ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[0] || (c[0] = (d) => o("copy"))
        }, [
          N(l(_a)),
          ce(M(l(f)("Kopie opslaan")), 1)
        ], 8, f9)) : T("", !0),
        l(zn).editors?.versions ? (y(), $("button", {
          key: 1,
          class: "oe-btn",
          disabled: e.busy,
          onClick: c[1] || (c[1] = (d) => o("history"))
        }, [
          N(l(J2)),
          ce(M(l(f)("Versiegeschiedenis")), 1)
        ], 8, h9)) : T("", !0),
        b("a", {
          class: "oe-btn",
          href: l(ws)("/f/{id}", { id: e.id }) + "?openfile=false",
          rel: "noopener noreferrer",
          target: "_blank",
          onClick: a
        }, [
          N(l(q2)),
          ce(M(l(f)("Tonen in Bestanden")), 1),
          N(l(Lo))
        ], 8, p9)
      ])
    ], 40, u9));
  }
}, m9 = ["aria-label", "aria-expanded", "title"], g9 = {
  key: 2,
  role: "timer"
}, y9 = {
  key: 1,
  role: "status",
  class: "oe-clock-notice"
}, b9 = ["aria-expanded", "aria-label", "title"], w9 = {
  key: 1,
  class: "oe-peers"
}, k9 = ["title"], x9 = { key: 0 }, $9 = ["aria-label"], M9 = { class: "oe-session-heading" }, _9 = ["aria-label"], C9 = {
  key: 0,
  class: "oe-actions"
}, z9 = ["disabled"], S9 = ["disabled"], E9 = { class: "oe-presets" }, O9 = ["aria-pressed", "onClick"], j9 = { class: "oe-actions" }, A9 = ["aria-label"], L9 = ["disabled"], T9 = { key: 2 }, P9 = {
  key: 3,
  role: "alert"
}, I9 = { key: 1 }, D9 = {
  key: 2,
  class: "oe-guests"
}, R9 = { class: "oe-peers" }, N9 = ["onClick"], B9 = { key: 3 }, V9 = {
  __name: "BoardWorkshop",
  props: {
    session: { type: Object, required: !0 },
    file: { type: Object, required: !0 },
    active: Boolean
  },
  setup(e) {
    const t = e, { peers: n, presenting: o, following: s, broadcast: a, showCursors: i, clock: r, available: c } = t.session, d = /* @__PURE__ */ K(null), u = /* @__PURE__ */ K(""), h = /* @__PURE__ */ K(5), p = /* @__PURE__ */ K(!1), m = /* @__PURE__ */ K(""), v = /* @__PURE__ */ K(Date.now()), g = /* @__PURE__ */ K(null), w = /* @__PURE__ */ K(null), x = /* @__PURE__ */ K(""), k = U(() => n.value.find((te) => te.id === s.value)), _ = U(() => n.value.length + 1), z = U(() => i2("Eén deelnemer", "{count} deelnemers", _.value)), S = U(() => a.value ? f("Mijn cursor verbergen") : f("Mijn cursor tonen")), C = U(
      () => k.value ? f("Je volgt {name}", { name: k.value.name }) : o.value ? f("Je presenteert") : z.value
    ), E = f("Gezamenlijke timer"), B = U(() => {
      const te = r.value;
      if (!te) return 0;
      const ue = te.running ? Math.max(0, Math.floor((v.value - te.received) / 1e3)) : 0;
      return Math.max(0, te.remaining - ue);
    }), D = U(
      () => [Math.floor(B.value / 60), B.value % 60].map((te) => String(te).padStart(2, "0")).join(":")
    ), V = U(() => Number.isInteger(h.value) && h.value >= 1 && h.value <= 90), F = new AbortController();
    let H, Z;
    function ie() {
      v.value = Date.now(), r.value?.running && B.value === 0 && (x.value = f("De tijd is om"), clearTimeout(Z), Z = setTimeout(() => {
        x.value = "";
      }, 5e3), r.value = null);
    }
    be(
      [r, () => t.active],
      () => {
        if (clearInterval(H), !t.active) {
          le();
          return;
        }
        ie(), r.value?.running && (H = setInterval(ie, 500));
      },
      { immediate: !0 }
    );
    function le(te = !1) {
      te && (u.value === "timer" ? g : w).value?.focus(), u.value = "", m.value = "";
    }
    function L(te) {
      m.value = "", u.value = u.value === te ? "" : te;
    }
    async function O(te) {
      if (!(p.value || !t.active || !t.file.editable || te === "start" && !V.value)) {
        m.value = x.value = "", p.value = !0;
        try {
          const ue = await ry(
            t.file.id,
            te,
            te === "start" ? h.value * 60 : 0,
            r.value?.revision || "",
            F.signal
          );
          if (F.signal.aborted) return;
          r.value = ue ? { ...ue, received: Date.now() } : null, le(!0);
        } catch (ue) {
          if (F.signal.aborted) return;
          m.value = ue.cause === 409 ? f("De timer is al gewijzigd. Controleer de nieuwe tijd.") : f("De timer kon niet worden bijgewerkt.");
        } finally {
          p.value = !1, F.signal.aborted || t.session.flush(!0);
        }
      }
    }
    function R(te) {
      u.value && !d.value?.contains(te.target) && le();
    }
    function G() {
      t.session.present(!o.value), le(!0);
    }
    function re(te) {
      t.session.follow(te), le(!0);
    }
    return lt(() => {
      document.addEventListener("pointerdown", R, !0), document.addEventListener("focusin", R);
    }), nt(() => {
      F.abort(), clearInterval(H), clearTimeout(Z), document.removeEventListener("pointerdown", R, !0), document.removeEventListener("focusin", R);
    }), (te, ue) => l(c) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: d,
      class: "oe-session",
      onKeydown: ue[9] || (ue[9] = It(Ve((he) => le(!0), ["stop"]), ["esc"]))
    }, [
      l(r) || e.file.editable ? (y(), $("button", {
        key: 0,
        ref_key: "panelButton",
        ref: g,
        class: Ye(["oe-btn oe-clock", { "oe-running": l(r) }]),
        "aria-label": l(E),
        "aria-expanded": u.value === "timer",
        title: l(E),
        onClick: ue[0] || (ue[0] = (he) => L("timer"))
      }, [
        l(r) && !l(r).running ? (y(), ae(l(bl), { key: 0 })) : (y(), ae(l(of), { key: 1 })),
        l(r) ? (y(), $("span", g9, M(D.value), 1)) : T("", !0)
      ], 10, m9)) : T("", !0),
      x.value ? (y(), $("span", y9, M(x.value), 1)) : T("", !0),
      b("button", {
        ref_key: "peopleButton",
        ref: w,
        class: "oe-btn oe-people",
        "aria-expanded": u.value === "members",
        "aria-label": C.value,
        title: C.value,
        onClick: ue[1] || (ue[1] = (he) => L("members"))
      }, [
        k.value || l(o) ? (y(), $(J, { key: 0 }, [
          N(l(uu)),
          b("span", null, M(C.value), 1)
        ], 64)) : l(n).length ? (y(), $("span", w9, [
          (y(!0), $(J, null, me(l(n).slice(0, 3), (he) => (y(), $("span", {
            key: he.id,
            style: Pe({ "--peer": he.color }),
            title: he.name
          }, M(Array.from(he.name)[0]?.toUpperCase()), 13, k9))), 128)),
          l(n).length > 3 ? (y(), $("span", x9, "+" + M(l(n).length - 3), 1)) : T("", !0),
          l(n).some((he) => he.view) ? (y(), ae(l(uu), { key: 1 })) : T("", !0)
        ])) : (y(), $(J, { key: 2 }, [
          N(l(b8)),
          b("span", null, M(_.value), 1)
        ], 64))
      ], 8, b9),
      u.value ? (y(), $("section", {
        key: 2,
        class: "oe-workshop",
        "aria-label": u.value === "timer" ? l(E) : z.value
      }, [
        b("div", M9, [
          b("strong", null, M(u.value === "timer" ? l(E) : z.value), 1),
          b("button", {
            class: "oe-btn oe-square",
            "aria-label": l(f)("Sluiten"),
            onClick: ue[2] || (ue[2] = (he) => le(!0))
          }, [
            N(l(kt))
          ], 8, _9)
        ]),
        u.value === "timer" ? (y(), $(J, { key: 0 }, [
          l(r) ? (y(), $(J, { key: 0 }, [
            b("div", {
              class: "oe-countdown",
              style: Pe({ "--fraction": B.value / l(r).duration * 100 + "%" })
            }, [
              b("span", null, M(D.value), 1)
            ], 4),
            b("p", null, M(l(f)("Gestart door {name}", { name: l(r).owner })), 1),
            e.file.editable ? (y(), $("div", C9, [
              b("button", {
                class: "oe-btn oe-primary",
                disabled: p.value,
                onClick: ue[3] || (ue[3] = (he) => O(l(r).running ? "pause" : "resume"))
              }, [
                l(r).running ? (y(), ae(l(bl), { key: 0 })) : (y(), ae(l(sa), { key: 1 })),
                ce(M(l(r).running ? l(f)("Pauzeren") : l(f)("Hervatten")), 1)
              ], 8, z9),
              b("button", {
                class: "oe-btn oe-secondary",
                disabled: p.value,
                onClick: ue[4] || (ue[4] = (he) => O("stop"))
              }, [
                N(l(bs)),
                ce(M(l(f)("Stoppen")), 1)
              ], 8, S9)
            ])) : T("", !0)
          ], 64)) : e.file.editable ? (y(), $("form", {
            key: 1,
            onSubmit: ue[6] || (ue[6] = Ve((he) => O("start"), ["prevent"]))
          }, [
            b("p", null, M(l(f)("De tijd is zichtbaar voor iedereen op dit bord.")), 1),
            b("div", E9, [
              (y(), $(J, null, me([3, 5, 10, 15], (he) => b("button", {
                key: he,
                class: "oe-btn",
                type: "button",
                "aria-pressed": h.value === he,
                onClick: (xe) => h.value = he
              }, M(l(f)("{minutes} min", { minutes: he })), 9, O9)), 64))
            ]),
            b("div", j9, [
              b("label", null, [
                Pt(b("input", {
                  "onUpdate:modelValue": ue[5] || (ue[5] = (he) => h.value = he),
                  "aria-label": l(f)("Minuten"),
                  type: "number",
                  min: "1",
                  max: "90",
                  step: "1",
                  required: ""
                }, null, 8, A9), [
                  [
                    $n,
                    h.value,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                ce(M(l(f)("Minuten")), 1)
              ]),
              b("button", {
                class: "oe-btn oe-primary",
                type: "submit",
                disabled: !V.value || p.value
              }, [
                N(l(sa)),
                ce(M(l(f)("Timer starten")), 1)
              ], 8, L9)
            ])
          ], 32)) : (y(), $("p", T9, M(l(f)("De timer is gestopt.")), 1)),
          m.value ? (y(), $("p", P9, M(m.value), 1)) : T("", !0)
        ], 64)) : (y(), $(J, { key: 1 }, [
          e.file.editable ? (y(), $("button", {
            key: 0,
            class: Ye(["oe-btn oe-session-action", l(o) ? "oe-secondary" : "oe-primary"]),
            onClick: G
          }, [
            l(o) ? (y(), ae(l(T6), { key: 0 })) : (y(), ae(l(I6), { key: 1 })),
            ce(M(l(o) ? l(f)("Presentatie stoppen") : l(f)("Mijn bordweergave presenteren")), 1)
          ], 2)) : T("", !0),
          e.file.editable ? (y(), $("p", I9, M(l(f)("Anderen kunnen ervoor kiezen om jouw weergave van dit bord te volgen.")), 1)) : T("", !0),
          l(n).length ? (y(), $("div", D9, [
            (y(!0), $(J, null, me(l(n), (he) => (y(), $("div", {
              key: he.id,
              class: "oe-guest"
            }, [
              b("div", R9, [
                b("span", {
                  style: Pe({ "--peer": he.color })
                }, M(Array.from(he.name)[0]?.toUpperCase()), 5)
              ]),
              b("div", null, [
                b("strong", null, M(he.name), 1),
                b("span", null, M(he.view ? l(f)("Presenteert") : he.editable ? l(f)("Kan bewerken") : l(f)("Kan bekijken")), 1)
              ]),
              he.view ? (y(), $("button", {
                key: 0,
                class: "oe-btn oe-secondary",
                onClick: (xe) => re(he.id === l(s) ? null : he)
              }, [
                N(l(gl)),
                ce(M(he.id === l(s) ? l(f)("Niet meer volgen") : l(f)("Volgen")), 1)
              ], 8, N9)) : T("", !0)
            ]))), 128))
          ])) : (y(), $("p", B9, M(l(f)("Deel het whiteboard om samen te werken.")), 1)),
          b("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: ue[7] || (ue[7] = (he) => a.value = !l(a))
          }, [
            l(a) ? (y(), ae(l(ml), { key: 0 })) : (y(), ae(l(rr), { key: 1 })),
            ce(M(S.value), 1)
          ]),
          b("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: ue[8] || (ue[8] = (he) => i.value = !l(i))
          }, [
            l(i) ? (y(), ae(l(ml), { key: 0 })) : (y(), ae(l(gl), { key: 1 })),
            ce(" " + M(l(i) ? l(f)("Cursors van anderen verbergen") : l(f)("Cursors van anderen tonen")), 1)
          ])
        ], 64))
      ], 8, $9)) : T("", !0)
    ], 544)) : T("", !0);
  }
}, F9 = { class: "oe-filetitle" }, q9 = {
  key: 0,
  class: "oe-invite"
}, H9 = { class: "oe-filter" }, U9 = ["aria-label", "placeholder"], W9 = {
  key: 0,
  class: "oe-results"
}, K9 = {
  key: 0,
  role: "status"
}, G9 = { key: 1 }, X9 = ["onClick"], Z9 = { key: 0 }, Y9 = {
  key: 1,
  class: "oe-recipient"
}, J9 = ["disabled", "aria-label"], Q9 = ["aria-label", "disabled"], eb = { value: !1 }, tb = {
  key: 0,
  value: !0
}, nb = ["disabled"], ob = {
  key: 1,
  role: "alert"
}, sb = {
  key: 2,
  role: "status"
}, ab = ["value", "aria-label"], ib = ["href"], rb = ["disabled"], lb = {
  __name: "ShareDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = U(() => $f(t.kind, t.file.id)), o = U(() => ws("/f/{id}", { id: t.file.id }) + "?openfile=false&opendetails=true"), s = /* @__PURE__ */ K(""), a = /* @__PURE__ */ K(!1), i = /* @__PURE__ */ K(""), r = /* @__PURE__ */ K(""), c = /* @__PURE__ */ K(!1), d = /* @__PURE__ */ Le([]), u = /* @__PURE__ */ Le(null), h = /* @__PURE__ */ K(!1), p = /* @__PURE__ */ K(!1), m = new AbortController();
    be(s, (k, _, z) => {
      const S = new AbortController();
      if (h.value = !1, d.value = [], k.trim().length < 2 || u.value) return;
      h.value = !0;
      const C = setTimeout(async () => {
        try {
          const E = await D7(k.trim(), S.signal);
          S.signal.aborted || (d.value = E);
        } catch {
          S.signal.aborted || (r.value = f("Kan geen personen zoeken. Probeer het opnieuw."));
        } finally {
          S.signal.aborted || (h.value = !1);
        }
      }, 280);
      z(() => {
        clearTimeout(C), S.abort();
      });
    }), nt(() => m.abort());
    function v() {
      i.value = r.value = "", p.value = !1;
    }
    function g(k) {
      v(), u.value = k, s.value = "", c.value = !1;
    }
    async function w() {
      if (!u.value || a.value || !t.file.shareable) return;
      a.value = !0;
      const { uid: k, label: _ } = u.value;
      v();
      try {
        await R7(t.file, k, c.value, m.signal), g(null), i.value = f("Gedeeld met {name}.", { name: _ });
      } catch {
        r.value = f("Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft.");
      } finally {
        a.value = !1;
      }
    }
    async function x() {
      v();
      try {
        await navigator.clipboard.writeText(n.value), i.value = f("Link gekopieerd");
      } catch {
        p.value = !0;
      }
    }
    return (k, _) => (y(), ae(Sa, {
      title: l(f)("Delen"),
      busy: a.value,
      onClose: _[5] || (_[5] = (z) => k.$emit("close"))
    }, {
      default: Ae(() => [
        b("p", F9, M(l(ho)(e.file.name)), 1),
        e.file.shareable ? (y(), $("form", {
          key: 0,
          onSubmit: Ve(w, ["prevent"])
        }, [
          u.value ? (y(), $("div", Y9, [
            b("div", null, [
              b("span", null, M(u.value.label), 1),
              b("button", {
                type: "button",
                class: "oe-btn oe-square",
                disabled: a.value,
                "aria-label": l(f)("Andere persoon kiezen"),
                onClick: _[1] || (_[1] = (z) => g(null))
              }, [
                N(l(kt))
              ], 8, J9)
            ]),
            Pt(b("select", {
              "onUpdate:modelValue": _[2] || (_[2] = (z) => c.value = z),
              "aria-label": l(f)("Rechten"),
              disabled: a.value
            }, [
              b("option", eb, M(l(f)("Kan bekijken")), 1),
              e.file.editable ? (y(), $("option", tb, M(l(f)("Kan bewerken")), 1)) : T("", !0)
            ], 8, Q9), [
              [o2, c.value]
            ]),
            b("button", {
              class: "oe-btn oe-primary",
              type: "submit",
              disabled: a.value
            }, [
              N(l(v8)),
              ce(M(l(f)("Delen")), 1)
            ], 8, nb)
          ])) : (y(), $("div", q9, [
            b("label", H9, [
              N(l(Fo)),
              Pt(b("input", {
                "onUpdate:modelValue": _[0] || (_[0] = (z) => s.value = z),
                type: "search",
                "aria-label": l(f)("Zoek een persoon"),
                placeholder: l(f)("Zoek een persoon"),
                autocomplete: "off",
                autofocus: "",
                maxlength: "125",
                onInput: v
              }, null, 40, U9), [
                [$n, s.value]
              ])
            ]),
            s.value.trim().length >= 2 ? (y(), $("div", W9, [
              h.value ? (y(), $("p", K9, M(l(f)("Zoeken…")), 1)) : !d.value.length && !r.value ? (y(), $("p", G9, M(l(f)("Geen personen gevonden.")), 1)) : T("", !0),
              (y(!0), $(J, null, me(d.value, (z) => (y(), $("button", {
                key: z.uid,
                class: "oe-btn",
                type: "button",
                onClick: (S) => g(z)
              }, [
                N(l(g8)),
                b("span", null, M(z.label), 1),
                _[6] || (_[6] = ce()),
                z.label !== z.uid ? (y(), $("small", Z9, M(z.uid), 1)) : T("", !0)
              ], 8, X9))), 128))
            ])) : T("", !0)
          ]))
        ], 32)) : T("", !0),
        r.value ? (y(), $("p", ob, M(r.value), 1)) : T("", !0),
        i.value ? (y(), $("p", sb, M(i.value), 1)) : T("", !0),
        b("p", null, M(l(f)("De link werkt alleen voor mensen die al toegang hebben.")), 1),
        p.value ? (y(), $("input", {
          key: 3,
          readonly: "",
          value: n.value,
          "aria-label": l(f)("Link"),
          onFocus: _[3] || (_[3] = (z) => z.target.select()),
          onClick: _[4] || (_[4] = (z) => z.target.select())
        }, null, 40, ab)) : T("", !0),
        b("footer", null, [
          b("a", {
            class: "oe-btn",
            href: o.value,
            target: "_blank",
            rel: "noopener noreferrer"
          }, [
            ce(M(l(f)("Rechten beheren")), 1),
            N(l(V2))
          ], 8, ib),
          b("button", {
            class: "oe-btn oe-secondary",
            disabled: a.value,
            type: "button",
            onClick: x
          }, [
            N(l(Hg)),
            ce(M(l(f)("Link kopiëren")), 1)
          ], 8, rb)
        ])
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, cb = {
  key: 0,
  class: "oe-bar"
}, ub = ["disabled", "aria-label", "title"], db = ["title"], fb = { role: "status" }, hb = ["disabled", "aria-label", "title"], pb = ["aria-label", "disabled"], vb = {
  key: 2,
  class: "oe-warning",
  role: "alert"
}, mb = {
  key: 3,
  class: "oe-warning",
  role: "alert"
}, gb = ["aria-label"], yb = ["inert"], bb = {
  __name: "DocumentDesk",
  props: {
    kind: { type: String, required: !0 },
    active: Boolean,
    opened: { type: Object, required: !0 },
    surface: { type: Object, required: !0 }
  },
  emits: ["back", "saved", "reload"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, a = o.kind === "whiteboards", i = o.kind === "photoeditor", r = new AbortController(), { signal: c } = r, d = /* @__PURE__ */ Le(o.opened.file), u = /* @__PURE__ */ K(null), h = /* @__PURE__ */ K(null), p = /* @__PURE__ */ K(!1), m = /* @__PURE__ */ K(!1), v = /* @__PURE__ */ bh(o, "active"), g = U(() => v.value && !p.value), w = /* @__PURE__ */ K(!1), x = /* @__PURE__ */ K(!1), k = /* @__PURE__ */ K(!1), _ = /* @__PURE__ */ K(""), z = /* @__PURE__ */ K(""), S = /* @__PURE__ */ K(!1), C = /* @__PURE__ */ K(""), E = /* @__PURE__ */ K(""), B = o.opened.archived, D = /* @__PURE__ */ K(
      !!B || i || !!d.value && !d.value.name.toLowerCase().endsWith(Wn[o.kind].suffix)
    ), V = U(
      () => d.value?.name || o.opened.source?.name || ki(o.kind) + Wn[o.kind].suffix
    ), F = U(() => {
      const q = Tc(V.value) || ki(o.kind);
      return d.value ? f("{name} - kopie", { name: q }) : q;
    }), H = { active: g, file: d, surface: u, dirty: k, busy: x, revoked: S, suspended: p, signal: c }, Z = n9(H), { cursors: ie, saving: le, conflict: L } = Z, O = o9({ ...H, board: a, archived: B, problem: _ }), R = U(() => !!d.value && !d.value.editable), G = U(() => d.value?.id || o.opened.history || "new"), re = U(() => i && R.value && k.value), te = U(() => a && !!d.value), ue = U(() => !S.value && (k.value || m.value)), he = U(() => R.value ? f("Alleen-lezen") : x.value || le.value ? f("Opslaan…") : w.value ? L.value || Z.problem.value ? f("Synchronisatie gepauzeerd") : d.value ? k.value ? f("Niet opgeslagen") : te.value ? f("Automatisch opgeslagen") : D.value ? f("Origineel behouden") : f("Opgeslagen") : f(B ? "Kopie van eerdere versie" : "Nog niet opgeslagen") : f("Bestand openen…")), xe = U(
      () => w.value && g.value && !m.value && !C.value && !x.value && !z.value && !S.value && !L.value && !Z.problem.value
    ), _e = c9({ kind: o.kind, anchor: h, editor: u, alive: xe, readOnly: R, filename: V, verify: O, signal: c });
    async function Y() {
      if (await pt(), !(!u.value || c.aborted) && (a && Z.initialize(), w.value = !0, o.opened.template))
        try {
          const q = await u.value.execute(a ? "board.template" : "diagram.template", {
            name: o.opened.template
          });
          q?.ok === !1 && (_.value = q.error);
        } catch (q) {
          _.value = Io(q);
        }
    }
    function X(q) {
      k.value = q, _e();
    }
    function A() {
      x.value || (C.value = "", E.value = "", _.value = "");
    }
    function ee(q = !1, I = "") {
      if (!(!w.value || !g.value || x.value || S.value)) {
        if (i && u.value.context().pending) {
          _.value = f("Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.");
          return;
        }
        E.value = I, _.value = "", q || !d.value || D.value || R.value || L.value ? C.value = "save" : a ? Z.flush(!0) : Se(d.value.path);
      }
    }
    async function Se(q) {
      if (!(!g.value || !w.value || x.value || S.value)) {
        x.value = !0, _.value = "";
        try {
          if (a && await Z.idle(), c.aborted || S.value || C.value === "save" && (d.value || B) && !await O({ copy: !0 })) return;
          const I = await (a ? u.value.serializeCopy() : u.value.serialize());
          ks(o.kind, q.split("/").pop(), I.size);
          const Q = await iy(q, I, C.value === "save" ? null : d.value, c);
          if (c.aborted) return;
          a ? Z.reset(Q, u.value.acceptCopy()) : (d.value = Q, k.value = !1, i ? w.value = !1 : u.value.saved()), D.value = i, C.value = E.value, E.value = "", s("saved", Q.id, i ? { file: Q, source: I } : null);
        } catch (I) {
          c.aborted || (I.cause === 401 ? (_.value = "", p.value = !0) : _.value = Io(I));
        } finally {
          x.value = !1;
        }
      }
    }
    async function j() {
      if (!d.value || k.value && !a || i && u.value.context().pending) {
        ee(!0, "share");
        return;
      }
      a && (k.value || le.value) && await Z.flush(!0), !(!g.value || x.value || k.value || L.value || Z.problem.value || S.value) && await O() && (C.value = "share");
    }
    async function P() {
      if (!(x.value || !p.value)) {
        x.value = !0;
        try {
          await O(), !p.value && a && await pt();
        } finally {
          x.value = !1;
        }
        !p.value && a && Z.flush(!0);
      }
    }
    function W(q) {
      !g.value || !w.value || C.value || q.defaultPrevented || (q.ctrlKey || q.metaKey) && q.key.toLowerCase() === "s" && !q.altKey && (q.preventDefault(), !R.value && !L.value && ee(q.shiftKey));
    }
    return be(g, (q) => {
      q || A();
    }), lt(() => window.addEventListener("keydown", W)), nt(() => {
      r.abort(), window.removeEventListener("keydown", W);
    }), t({ path: G, unsaved: ue, busy: x }), (q, I) => (y(), $(J, null, [
      S.value || z.value || p.value ? (y(), ae(p7, {
        key: 0,
        kind: e.kind,
        revoked: S.value,
        failed: z.value,
        busy: x.value,
        retry: !!d.value && !k.value,
        onBack: I[0] || (I[0] = (Q) => s("back")),
        onReload: I[1] || (I[1] = (Q) => s("reload", G.value)),
        onResume: P
      }, null, 8, ["kind", "revoked", "failed", "busy", "retry"])) : T("", !0),
      !S.value && !z.value ? (y(), $(J, { key: 1 }, [
        p.value ? T("", !0) : (y(), $("div", cb, [
          b("button", {
            class: "oe-btn oe-square",
            disabled: x.value,
            "aria-label": l(f)("Terug naar {app}", { app: l(aa)(e.kind) }),
            title: l(aa)(e.kind),
            onClick: I[2] || (I[2] = (Q) => s("back"))
          }, [
            N(l(D2))
          ], 8, ub),
          b("div", {
            ref_key: "title",
            ref: h,
            class: "oe-identity",
            title: l(ho)(V.value) + " · " + he.value
          }, [
            b("strong", null, M(l(ho)(V.value)), 1),
            b("span", fb, [
              R.value ? (y(), ae(l(Ca), { key: 0 })) : x.value || l(le) ? (y(), ae(l(ir), {
                key: 1,
                class: "oe-spin"
              })) : l(L) || l(Z).problem.value ? (y(), ae(l(Pm), { key: 2 })) : d.value && !k.value && w.value && !D.value ? (y(), ae(l(Lm), { key: 3 })) : T("", !0),
              ce(" " + M(he.value), 1)
            ])
          ], 8, db),
          te.value ? (y(), ae(V9, {
            key: 0,
            session: l(Z),
            file: d.value,
            active: g.value
          }, null, 8, ["session", "file", "active"])) : T("", !0),
          w.value ? (y(), $("button", {
            key: 1,
            class: Ye(["oe-btn", te.value ? "oe-primary" : "oe-secondary"]),
            disabled: x.value || re.value || !!l(L) || !!l(Z).problem.value,
            "aria-label": l(f)("Delen"),
            title: d.value ? l(f)("Delen") : l(f)("Eerst opslaan en daarna delen"),
            onClick: j
          }, [
            N(l(k8)),
            b("span", null, M(l(f)("Delen")), 1)
          ], 10, hb)) : T("", !0),
          !te.value && !R.value ? (y(), $("button", {
            key: 2,
            class: "oe-btn oe-primary",
            "aria-label": D.value ? l(f)("Kopie opslaan") : l(f)("Opslaan"),
            disabled: !w.value || x.value || d.value && !k.value && !D.value,
            onClick: I[3] || (I[3] = (Q) => ee())
          }, [
            D.value ? (y(), ae(l(_a), { key: 0 })) : (y(), ae(l(Q2), { key: 1 })),
            b("span", null, M(D.value ? l(f)("Kopie opslaan") : l(f)("Opslaan")), 1)
          ], 8, pb)) : T("", !0),
          w.value && d.value && g.value ? (y(), ae(v9, {
            key: 3,
            id: d.value.id,
            "can-copy": !R.value && (te.value || !D.value) || !i && R.value && (k.value || m.value),
            busy: x.value,
            onCopy: I[4] || (I[4] = (Q) => ee(!0)),
            onHistory: I[5] || (I[5] = (Q) => C.value = "history")
          }, null, 8, ["id", "can-copy", "busy"])) : T("", !0)
        ])),
        g.value && l(L) ? (y(), ae(T7, {
          key: 1,
          conflict: l(L),
          "read-only": R.value,
          onResolve: l(Z).resolve,
          onCopy: I[6] || (I[6] = (Q) => ee(!0))
        }, null, 8, ["conflict", "read-only", "onResolve"])) : T("", !0),
        g.value && re.value ? (y(), $("div", vb, [
          b("span", null, M(l(f)(
            "Je kunt deze foto nu alleen bekijken. Laat het tabblad open om je wijzigingen te behouden tot je weer mag bewerken."
          )), 1),
          b("button", {
            class: "oe-btn",
            onClick: I[7] || (I[7] = (Q) => l(O)())
          }, [
            N(l(wl)),
            ce(M(l(f)("Opnieuw proberen")), 1)
          ])
        ])) : T("", !0),
        !p.value && (l(Z).problem.value || _.value && !C.value) ? (y(), $("div", mb, [
          b("span", null, M(l(Z).problem.value || _.value), 1),
          l(Z).problem.value ? (y(), $("button", {
            key: 0,
            class: "oe-btn",
            onClick: I[8] || (I[8] = (Q) => l(Z).flush(!0))
          }, [
            N(l(wl)),
            ce(M(l(f)("Opnieuw proberen")), 1)
          ])) : T("", !0),
          d.value && k.value && !i ? (y(), $("button", {
            key: 1,
            class: "oe-btn",
            onClick: I[9] || (I[9] = (Q) => ee(!0))
          }, M(l(f)("Kopie opslaan")), 1)) : T("", !0),
          l(Z).problem.value ? T("", !0) : (y(), $("button", {
            key: 2,
            class: "oe-btn oe-square",
            "aria-label": l(f)("Sluiten"),
            onClick: I[10] || (I[10] = (Q) => _.value = "")
          }, [
            N(l(kt))
          ], 8, gb))
        ])) : T("", !0),
        Pt(b("div", {
          class: "oe-workarea",
          inert: x.value || p.value
        }, [
          (y(), ae(Et(e.surface), zo(
            {
              ref_key: "editor",
              ref: u,
              source: e.opened.source,
              filename: V.value,
              "read-only": R.value || !!l(L),
              active: g.value
            },
            a ? {
              peers: l(ie),
              actor: l(zn).editors?.actor,
              displayName: l(zn).name,
              canCreateTask: xe.value && !!d.value,
              facilitated: te.value && l(Z).available.value
            } : {},
            {
              onReady: Y,
              onTask: I[11] || (I[11] = (Q) => a && d.value && xe.value && l(m7)(Q, d.value.id)),
              onDraft: I[12] || (I[12] = (Q) => m.value = Q),
              onDirty: X,
              onError: I[13] || (I[13] = (Q) => z.value = Q),
              onConverted: I[14] || (I[14] = (Q) => D.value = !0),
              onPatch: l(Z).patch,
              onViewport: l(Z).viewport,
              onUnfollow: I[15] || (I[15] = (Q) => l(Z).follow(null)),
              onPointer: l(Z).pointer
            }
          ), null, 16, ["source", "filename", "read-only", "active", "onPatch", "onViewport", "onPointer"]))
        ], 8, yb), [
          [ac, !p.value]
        ]),
        C.value === "save" && g.value ? (y(), ae(xf, {
          key: 4,
          kind: e.kind,
          name: F.value,
          location: l(xi)(d.value?.path),
          error: _.value,
          busy: x.value,
          onClose: A,
          onSave: Se,
          onReset: I[16] || (I[16] = (Q) => _.value = "")
        }, null, 8, ["kind", "name", "location", "error", "busy"])) : C.value === "history" && d.value && g.value ? (y(), ae(K7, {
          key: 5,
          kind: e.kind,
          file: d.value,
          onClose: A
        }, null, 8, ["kind", "file"])) : C.value === "share" && d.value && g.value ? (y(), ae(lb, {
          key: 6,
          kind: e.kind,
          file: d.value,
          onClose: A
        }, null, 8, ["kind", "file"])) : T("", !0)
      ], 64)) : T("", !0)
    ], 64));
  }
}, wb = ["data-kind"], kb = {
  key: 0,
  class: "oe-center",
  role: "status"
}, xb = {
  key: 1,
  class: "oe-center",
  role: "alert"
}, $b = {
  __name: "DocumentWindow",
  props: {
    kind: { type: String, required: !0 },
    surface: { type: Object, required: !0 },
    active: Boolean,
    path: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ K(null), s = /* @__PURE__ */ K(!1), a = /* @__PURE__ */ K(""), i = /* @__PURE__ */ K(null);
    let r, c, d = 0;
    function u(x = null, k = "") {
      r = { file: null, source: x, template: k }, Ra(t.kind, "new");
    }
    function h(x, k) {
      k && t.kind === "photoeditor" && (n.value = { key: n.value.key, ...k }), t.active && Ra(t.kind, x, !0);
    }
    function p() {
      o.value?.busy || Ra(t.kind);
    }
    async function m(x) {
      c?.abort(), c = new AbortController();
      const { signal: k } = c;
      if (a.value = "", s.value = !1, n.value = null, !!x) {
        if (x === "new") {
          n.value = { key: ++d, ...r || { source: null, file: null } }, r = null;
          return;
        }
        s.value = !0;
        try {
          const _ = dn(x) ? await ay(t.kind, x, k) : await dy(t.kind, x, k);
          k.aborted || (n.value = { key: ++d, ..._ });
        } catch (_) {
          k.aborted || (a.value = Io(_));
        } finally {
          k.aborted || (s.value = !1);
        }
      }
    }
    function v() {
      const x = i.value;
      i.value = null, x !== null && m(x);
    }
    function g() {
      i.value = null, h(o.value?.path || "new");
    }
    be(
      () => [t.active, t.path],
      ([x, k], _) => {
        if (!x) return;
        const z = o.value?.path;
        if (z) {
          if (z === k) return;
          if (!k && !_?.[0] || o.value.busy) {
            h(z);
            return;
          }
          if (o.value.unsaved) {
            i.value = k;
            return;
          }
        }
        m(k);
      },
      { immediate: !0 }
    );
    function w(x) {
      !o.value?.unsaved && !o.value?.busy || (x.preventDefault(), x.returnValue = !0);
    }
    return lt(() => window.addEventListener("beforeunload", w)), nt(() => {
      c?.abort(), window.removeEventListener("beforeunload", w);
    }), (x, k) => (y(), $("div", {
      class: "oe-window",
      "data-kind": e.kind
    }, [
      s.value ? (y(), $("div", kb, [
        N(l(ir), { class: "oe-spin" }),
        ce(M(l(f)("Bestand openen…")), 1)
      ])) : a.value ? (y(), $("div", xb, [
        N(l(F2)),
        b("span", null, M(a.value), 1),
        b("div", null, [
          b("button", {
            class: "oe-btn",
            onClick: p
          }, M(l(aa)(e.kind)), 1),
          b("button", {
            class: "oe-btn oe-primary",
            onClick: k[0] || (k[0] = (_) => m(e.path))
          }, M(l(f)("Opnieuw proberen")), 1)
        ])
      ])) : n.value ? (y(), ae(bb, {
        key: n.value.key,
        ref_key: "desk",
        ref: o,
        kind: e.kind,
        active: e.active,
        opened: n.value,
        surface: e.surface,
        onSaved: h,
        onBack: p,
        onReload: k[1] || (k[1] = (_) => m(_))
      }, null, 8, ["kind", "active", "opened", "surface"])) : (y(), ae(c7, {
        key: 3,
        kind: e.kind,
        active: e.active,
        onOpen: k[2] || (k[2] = (_) => l(Ra)(e.kind, _)),
        onCreate: k[3] || (k[3] = (_) => u(null, _)),
        onImport: k[4] || (k[4] = (_) => u(_))
      }, null, 8, ["kind", "active"])),
      i.value !== null && e.active ? (y(), ae(Sa, {
        key: 4,
        title: l(f)("Niet-opgeslagen wijzigingen"),
        onClose: g
      }, {
        default: Ae(() => [
          b("p", null, M(l(f)("Als je dit bestand sluit, gaan je niet-opgeslagen wijzigingen verloren.")), 1),
          b("footer", null, [
            b("button", {
              class: "oe-btn",
              onClick: v
            }, M(l(f)("Wijzigingen weggooien")), 1),
            b("button", {
              autofocus: "",
              class: "oe-btn oe-primary",
              onClick: g
            }, M(l(f)("Verder bewerken")), 1)
          ])
        ]),
        _: 1
      }, 8, ["title"])) : T("", !0)
    ], 8, wb));
  }
};
function Mb(e) {
  const { roots: t, children: n } = uc(e.shapes), o = /* @__PURE__ */ new Map(), s = [];
  let a = 36;
  function i(r, c) {
    o.set(r.id, c);
    for (const d of n.get(r.id) || []) i(d, c);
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
    const c = o.get(r.from), d = o.get(r.to);
    !c || !d || c === d || (d.before.add(c), c.after.add(d));
  }
  return { nodes: s, owners: o, top: a };
}
function _b(e) {
  const t = Math.ceil(Math.sqrt(e.length)), n = [];
  for (let o = 0; o < e.length; o += t) n.push(e.slice(o, o + t));
  return n;
}
function Cb(e) {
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
function Fr(e, t) {
  for (const n of e) {
    const o = (s) => [...s[t]].filter((a) => t === "before" ? a.depth < s.depth : a.depth > s.depth);
    for (const s of n) {
      const a = o(s);
      a.length && (s.rank = a.reduce((i, r) => i + r.rank, 0) / a.length);
    }
    n.sort((s, a) => s.rank - a.rank), n.forEach((s, a) => s.rank = a);
  }
}
function zb(e, t, n) {
  let o = 0;
  return e.map((s) => {
    const a = Math.max(...s.map(({ item: c }) => t ? c.w : c.h)), i = s.reduce((c, { item: d }) => c + (t ? d.h : d.w), 0) + (s.length - 1) * 38, r = { level: s, offset: o, span: a, breadth: i };
    return o += a + n, r;
  });
}
function Sb(e, t, n, o) {
  const s = n + e.offset + e.span / 2;
  let a = o - e.breadth / 2;
  for (const i of e.level) {
    const { w: r, h: c, x: d, y: u } = i.item;
    i.dx = Math.round(t ? s - r / 2 : a) - d, i.dy = Math.round(t ? a : s - c / 2) - u, a += (t ? c : r) + 38;
  }
}
function Eb(e, t) {
  const { nodes: n, owners: o, top: s } = Mb(e);
  if (n.length < 2) throw Error(f("Kies een pagina met ten minste twee losse vormen of groepen."));
  const a = t === "grid" || !n.some((k) => k.after.size), i = t === "horizontal" && !a, r = a ? _b(n) : Cb(n);
  a || (Fr(r, "before"), Fr(r.toReversed(), "after"), Fr(r, "before"));
  const c = zb(r, i, a ? 38 : 94), d = c.at(-1).offset + c.at(-1).span, u = Math.max(...c.map((k) => k.breadth)), h = Math.max(e.width, 72 + (i ? d : u)), p = Math.max(e.height, s + 36 + (i ? u : d));
  if (Math.max(h, p) > ze.side)
    throw Error(f("Deze indeling is te groot. Probeer een andere richting of verdeel de vormen over meer pagina’s."));
  const m = h / 2, v = s + (p - s - 36) / 2, g = (i ? m : v) - d / 2;
  for (const k of c) Sb(k, i, g, i ? v : m);
  const w = e.shapes.map((k) => {
    const _ = o.get(k.id);
    return _ ? { ...k, x: k.x + _.dx, y: k.y + _.dy } : k;
  }), x = e.connectors.map((k) => {
    const _ = o.get(k.from), z = o.get(k.to);
    return _ && z ? va(k, { width: h, height: p }, (_.dx + z.dx) / 2, (_.dy + z.dy) / 2) : k;
  });
  return { ...e, width: h, height: p, shapes: w, connectors: x };
}
const Ob = ["title", "aria-label"], jb = {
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
    return (t, n) => (y(), $("button", {
      type: "button",
      class: "od-button",
      title: e.name,
      "aria-label": e.name
    }, [
      (y(), ae(Et(e.icon), {
        "aria-hidden": "true",
        size: 17
      })),
      e.caption ? (y(), $("span", jb, M(e.name), 1)) : T("", !0)
    ], 8, Ob));
  }
}, Ab = ["onKeydown"], Lb = {
  key: 0,
  class: "od-export-list od-layout-menu"
}, Tb = ["onClick"], Pb = { class: "od-hint" }, Ib = {
  __name: "LayoutMenu",
  props: { editor: { type: Object, required: !0 } },
  emits: ["fit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = /* @__PURE__ */ K(!1), a = /* @__PURE__ */ K(null), i = [
      ["horizontal", f("Van links naar rechts"), pl],
      ["vertical", f("Van boven naar beneden"), om],
      ["grid", f("In een raster"), Ig]
    ];
    function r(u) {
      u.currentTarget.contains(u.relatedTarget) || (s.value = !1);
    }
    function c() {
      s.value = !1, a.value?.$el.focus();
    }
    function d(u) {
      const h = n.editor;
      c();
      try {
        h.replace(Eb(h.page, u), []) && o("fit");
      } catch (p) {
        h.notice = p.message;
      }
    }
    return (u, h) => (y(), $("div", {
      class: "od-export",
      onFocusout: r,
      onKeydown: It(Ve(c, ["stop"]), ["esc"])
    }, [
      N(Ge, {
        ref_key: "trigger",
        ref: a,
        icon: l(c6),
        name: l(f)("Automatisch indelen"),
        "aria-expanded": s.value,
        disabled: e.editor.page.shapes.length < 2,
        caption: "",
        onClick: h[0] || (h[0] = (p) => s.value = !s.value)
      }, null, 8, ["icon", "name", "aria-expanded", "disabled"]),
      s.value ? (y(), $("div", Lb, [
        b("h4", null, M(l(f)("Hele pagina indelen")), 1),
        (y(), $(J, null, me(i, ([p, m, v]) => b("button", {
          key: p,
          onClick: (g) => d(p)
        }, [
          (y(), ae(Et(v), { size: 17 })),
          ce(M(m), 1)
        ], 8, Tb)), 64)),
        b("p", Pb, M(l(f)("Groepen blijven bij elkaar. De pagina groeit mee als dat nodig is.")), 1)
      ])) : T("", !0)
    ], 40, Ab));
  }
}, Db = ["aria-label"], Rb = { class: "od-tools" }, Nb = {
  key: 1,
  class: "od-separator"
}, Bb = ["onKeydown"], Vb = {
  key: 0,
  class: "od-export-list"
}, Fb = ["onClick"], qb = {
  __name: "DiagramToolbar",
  props: { editor: { type: Object, required: !0 }, shelf: Boolean, panel: Boolean },
  emits: ["shelf", "panel", "download", "focus", "fit"],
  setup(e, { emit: t }) {
    const o = e.editor, s = t, a = /* @__PURE__ */ K(!1), i = /* @__PURE__ */ K(null), r = [
      ["graphml", f("GraphML · alle pagina’s"), ig],
      ["vsdx", f("Visio (.vsdx) · alle pagina’s"), lg],
      ["svg", f("SVG · huidige pagina"), ug],
      ["png", f("PNG · huidige pagina"), hg]
    ];
    function c(p) {
      o.tool = p, s("focus");
    }
    function d(p) {
      h(), s("download", p);
    }
    function u(p) {
      p.currentTarget.contains(p.relatedTarget) || (a.value = !1);
    }
    function h() {
      a.value = !1, i.value?.$el.focus();
    }
    return (p, m) => (y(), $("div", {
      class: "od-toolbar",
      role: "group",
      "aria-label": l(f)("Diagramgereedschap")
    }, [
      b("div", Rb, [
        l(o).editable ? (y(), ae(Ge, {
          key: 0,
          icon: l(ef),
          name: l(f)("Bibliotheek"),
          "aria-pressed": e.shelf,
          caption: "",
          onClick: m[0] || (m[0] = (v) => p.$emit("shelf"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : T("", !0),
        l(o).editable ? (y(), $("span", Nb)) : T("", !0),
        N(Ge, {
          class: "od-active",
          icon: l(rr),
          name: l(f)("Selecteren"),
          "aria-pressed": l(o).tool === "select",
          onClick: m[1] || (m[1] = (v) => c("select"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        N(Ge, {
          class: "od-active",
          icon: l(Oc),
          name: l(f)("Canvas verschuiven"),
          "aria-pressed": l(o).tool === "pan",
          onClick: m[2] || (m[2] = (v) => c("pan"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        l(o).editable ? (y(), ae(Ge, {
          key: 2,
          class: "od-active",
          icon: l(rf),
          name: l(f)("Verbinden"),
          "aria-keyshortcuts": "C",
          "aria-pressed": l(o).tool === "connect",
          caption: "",
          onClick: m[3] || (m[3] = (v) => c(l(o).tool === "connect" ? "select" : "connect"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : T("", !0),
        m[14] || (m[14] = b("span", { class: "od-separator" }, null, -1)),
        l(o).editable ? (y(), $(J, { key: 3 }, [
          N(Ge, {
            icon: l(lr),
            name: l(f)("Ongedaan maken"),
            disabled: !l(o).canUndo,
            onClick: m[4] || (m[4] = (v) => l(o).history())
          }, null, 8, ["icon", "name", "disabled"]),
          N(Ge, {
            icon: l(jc),
            name: l(f)("Opnieuw uitvoeren"),
            disabled: !l(o).canRedo,
            onClick: m[5] || (m[5] = (v) => l(o).history(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          m[12] || (m[12] = b("span", { class: "od-separator" }, null, -1)),
          N(Ge, {
            class: "od-selection-action",
            icon: l(_a),
            name: l(f)("Selectie dupliceren"),
            disabled: !l(o).selected.some((v) => v.type),
            onClick: m[6] || (m[6] = (v) => l(o).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          N(Ge, {
            class: "od-selection-action",
            icon: l(fs),
            name: l(f)("Selectie verwijderen"),
            disabled: !l(o).selection.length,
            onClick: m[7] || (m[7] = (v) => l(o).remove())
          }, null, 8, ["icon", "name", "disabled"]),
          m[13] || (m[13] = b("span", { class: "od-separator" }, null, -1))
        ], 64)) : T("", !0),
        N(Ge, {
          icon: l(Sg),
          name: l(f)("Raster en uitlijnen"),
          "aria-pressed": l(o).grid,
          onClick: m[8] || (m[8] = (v) => l(o).grid = !l(o).grid)
        }, null, 8, ["icon", "name", "aria-pressed"])
      ]),
      l(o).editable ? (y(), ae(Ib, {
        key: 0,
        editor: l(o),
        onFit: m[9] || (m[9] = (v) => p.$emit("fit"))
      }, null, 8, ["editor"])) : T("", !0),
      N(Ge, {
        icon: l(Z2),
        name: l(f)("Eigenschappen"),
        "aria-pressed": e.panel,
        caption: "",
        onClick: m[10] || (m[10] = (v) => p.$emit("panel"))
      }, null, 8, ["icon", "name", "aria-pressed"]),
      b("div", {
        class: "od-export",
        onFocusout: u,
        onKeydown: It(Ve(h, ["stop"]), ["esc"])
      }, [
        N(Ge, {
          ref_key: "exportButton",
          ref: i,
          icon: l(To),
          name: l(f)("Exporteren"),
          "aria-expanded": a.value,
          caption: "",
          onClick: m[11] || (m[11] = (v) => a.value = !a.value)
        }, null, 8, ["icon", "name", "aria-expanded"]),
        a.value ? (y(), $("div", Vb, [
          (y(), $(J, null, me(r, ([v, g, w]) => b("button", {
            key: v,
            onClick: (x) => d(v)
          }, [
            (y(), ae(Et(w), { size: 17 })),
            ce(M(g), 1)
          ], 8, Fb)), 64))
        ])) : T("", !0)
      ], 40, Bb)
    ], 8, Db));
  }
}, Cf = "application/x-onespace-shape";
function Hb(e, t, n) {
  const o = 13 / n, s = Math.min(o, e.w / 4), a = Math.min(o, e.h / 4), i = t.includes("w") ? o : s, r = t.includes("n") ? o : a;
  return {
    x: -i,
    y: -r,
    width: i + (t.includes("e") ? o : s),
    height: r + (t.includes("s") ? o : a)
  };
}
function Us(e, t, n) {
  const o = e.getBoundingClientRect();
  return {
    x: (t - o.left) * e.viewBox.baseVal.width / o.width,
    y: (n - o.top) * e.viewBox.baseVal.height / o.height
  };
}
function $i(e, t, n = !1) {
  if (e.tool === "connect" && e.editable) {
    if (!e.page.shapes.some((o) => o.id === t)) return;
    e.single?.type && e.single.id !== t ? e.connect(e.single.id, t) : e.select([t]);
    return;
  }
  n ? e.select(
    e.selection.includes(t) ? e.selection.filter((o) => o !== t) : [...e.selection, t]
  ) : e.select([t]);
}
function Ub(e, t) {
  return {
    x: Math.min(e.x, t.x),
    y: Math.min(e.y, t.y),
    w: Math.abs(e.x - t.x),
    h: Math.abs(e.y - t.y)
  };
}
function Wb(e, t, n) {
  const o = /* @__PURE__ */ Le(null), s = /* @__PURE__ */ Le({}), a = /* @__PURE__ */ Le(null), i = /* @__PURE__ */ Le(null), r = /* @__PURE__ */ Le(null), c = U(() => o.value || e.page), d = (x) => Us(t.value, x.clientX, x.clientY), u = U(() => r.value?.kind === "pan");
  function h(x, k, _) {
    (_ || !e.selection.includes(k)) && $i(e, k, _), e.editable && e.page.shapes.some((z) => z.id === k) && e.selection.includes(k) && (x.kind = "move", x.ids = cc(e.page, e.selection));
  }
  function p(x, k) {
    $i(e, k), e.single?.type && (x.kind = "link", x.item = e.single, e.tool = "connect");
  }
  function m(x) {
    if (r.value || x.button > 1 || !x.isPrimary) return;
    t.value.focus({ preventScroll: !0 });
    const k = x.target.closest("[data-item],[data-handle],[data-origin],[data-bend]")?.dataset || {}, _ = x.shiftKey || x.ctrlKey || x.metaKey, z = d(x), S = e.page, C = { start: z, clientX: x.clientX, clientY: x.clientY, id: x.pointerId, page: S };
    e.tool === "pan" || x.button === 1 ? (C.kind = "pan", C.scrollX = n.value.scrollLeft, C.scrollY = n.value.scrollTop) : k.bend && e.editable ? (C.kind = "bend", C.item = e.single, C.bend = { x: Number(k.x), y: Number(k.y) }) : k.handle && e.single?.type && e.editable ? (C.kind = "resize", C.handle = k.handle, C.item = e.single) : e.editable && (k.origin || e.tool === "connect" && k.item) ? p(C, k.origin || k.item) : k.item ? h(C, k.item, _) : (_ || e.select([]), e.tool = "select", C.kind = "marquee", C.ids = e.selection), C.kind && (r.value = C, t.value.setPointerCapture(x.pointerId));
  }
  function v(x) {
    const k = r.value;
    if (!k || k.id !== x.pointerId) return;
    if (k.page !== e.page) return g();
    const _ = x.clientX - k.clientX, z = x.clientY - k.clientY;
    if (Math.hypot(_, z) < 3 && !k.moved) return;
    k.moved = !0;
    const S = d(x), C = e.grid && !x.altKey;
    if (k.kind === "pan")
      n.value.scrollLeft = k.scrollX - _, n.value.scrollTop = k.scrollY - z;
    else if (k.kind === "move") {
      const E = b2(k.page, k.ids, { x: S.x - k.start.x, y: S.y - k.start.y }, C);
      o.value = E.page, s.value = E.guides;
    } else if (k.kind === "bend") {
      const E = Mn(k.bend.x + S.x - k.start.x, C), B = Mn(k.bend.y + S.y - k.start.y, C);
      o.value = ul(k.page, [k.item.id], rc(k.page, E, B));
    } else if (k.kind === "resize") {
      const E = dl(k.item, k.handle), B = { x: E.x + S.x - k.start.x, y: E.y + S.y - k.start.y }, D = z3(k.item, k.handle, B, k.page, C);
      o.value = ul(k.page, [k.item.id], D);
    } else k.kind === "link" ? i.value = { start: dt(k.item), end: S } : k.kind === "marquee" && (a.value = Ub(k.start, S));
  }
  function g() {
    const x = r.value?.id;
    r.value = null, x != null && t.value?.hasPointerCapture(x) && t.value.releasePointerCapture(x), o.value = null, a.value = null, s.value = {}, i.value = null;
  }
  function w(x) {
    const k = r.value;
    if (!(!k || k.id !== x.pointerId)) {
      if (e.page !== k.page) return g();
      if (o.value && e.editable && e.replace(o.value), a.value) {
        const _ = k.page.shapes.filter(
          (z) => qt(z) ? ma(a.value, z) : rs(a.value, z)
        );
        e.select([.../* @__PURE__ */ new Set([...k.ids, ..._.map((z) => z.id)])]);
      }
      if (i.value && e.editable) {
        const _ = d(x), z = k.page.shapes.findLast(
          (S) => S.type !== "lane" && S.type !== "zone" && rs(S, { ..._, w: 1, h: 1 })
        );
        (!z || !e.connect(k.item.id, z.id)) && (e.tool = "select");
      }
      g();
    }
  }
  return { scene: c, area: a, guides: s, line: i, panning: u, start: m, progress: v, end: w, cancel: g, pending: r };
}
function Kb(e, t, n, o, s = {}) {
  if (!e.editable || !o) return;
  const a = Us(t, n.clientX, n.clientY);
  e.addShape(o.type, {
    ...s,
    x: Mn(a.x - (o.w || 150) / 2, e.grid),
    y: Mn(a.y - (o.h || 70) / 2, e.grid)
  }), t.focus();
}
function Gb(e, t, n) {
  const o = e.tool === "connect", s = o ? e.page.shapes : en(e.page), a = o && e.single?.type ? e.single : null, i = o ? n || a : e.selected[0];
  let r = s.indexOf(i);
  r < 0 && t < 0 && (r = 0);
  for (let c = 0; c < s.length; c++)
    if (r = (r + t + s.length) % s.length, s[r] !== a) return s[r];
  return null;
}
const Xb = ["aria-label"], Zb = { class: "od-shelf-top" }, Yb = { class: "od-pane-head" }, Jb = ["aria-label"], Qb = { class: "od-search" }, ew = ["placeholder", "aria-label"], tw = ["aria-label"], nw = ["aria-label"], ow = ["aria-pressed"], sw = ["aria-pressed"], aw = {
  key: 0,
  class: "od-insert-mode"
}, iw = ["title", "aria-label", "aria-pressed"], rw = ["title", "aria-label", "aria-pressed"], lw = {
  key: 0,
  class: "od-hint"
}, cw = ["data-stencil", "title", "aria-label", "onDragstart", "onClick"], uw = {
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
}, dw = ["stroke-width"], fw = ["d", "fill", "stroke-dasharray"], hw = {
  key: 0,
  d: "M9 13h17v18H9ZM34 16h26m-26 8h20"
}, pw = { key: 0 }, vw = {
  __name: "StencilShelf",
  props: { editor: { type: Object, required: !0 } },
  emits: ["insert", "close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(""), o = /* @__PURE__ */ K(!0), s = /* @__PURE__ */ K(!1), a = [
      {
        name: f("Stroomschema"),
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
      { name: f("Structuur en tekst"), keys: ["system", "zone", "lane", "heading", "text", "note"] },
      { name: f("Netwerk en personen"), keys: ["cloud", "server", "screen", "actor"] }
    ].map(({ name: h, keys: p }) => ({ name: h, items: p.map((m) => Dt.get(m)) })), i = U(() => n.value.trim().toLocaleLowerCase()), r = U(() => i.value ? [...fi, ...a].map((h) => ({
      ...h,
      items: h.items.filter(
        (p) => [p.name, p.id, p.type, p.aliases].join(" ").toLocaleLowerCase().includes(i.value)
      )
    })).filter((h) => h.items.length) : o.value ? fi : a), c = U(() => s.value ? "symbol" : "system");
    function d(h) {
      n.value = "", o.value = h;
    }
    function u(h, p) {
      const m = p.type || c.value + ":" + p.id;
      h.dataTransfer.setData(Cf, m), h.dataTransfer.effectAllowed = "copy";
    }
    return be(
      () => t.editor.page.id,
      () => {
        n.value = "", o.value = t.editor.page.shapes.some((h) => h.icon) || !t.editor.page.shapes.length;
      }
    ), (h, p) => (y(), $("aside", {
      class: "od-shelf od-pane",
      "aria-label": l(f)("Vormen")
    }, [
      b("div", Zb, [
        b("div", Yb, [
          b("h3", null, M(l(f)("Bibliotheek")), 1),
          b("button", {
            "aria-label": l(f)("Vormen sluiten"),
            onClick: p[0] || (p[0] = (m) => h.$emit("close"))
          }, [
            N(l(p6))
          ], 8, Jb)
        ]),
        b("div", Qb, [
          N(l(Fo), {
            size: 16,
            "aria-hidden": "true"
          }),
          Pt(b("input", {
            "onUpdate:modelValue": p[1] || (p[1] = (m) => n.value = m),
            type: "search",
            placeholder: l(f)("Vormen en iconen zoeken"),
            "aria-label": l(f)("Vormen en iconen zoeken")
          }, null, 8, ew), [
            [$n, n.value]
          ]),
          n.value ? (y(), $("button", {
            key: 0,
            "aria-label": l(f)("Zoekveld wissen"),
            onClick: p[2] || (p[2] = (m) => n.value = "")
          }, [
            N(l(kt), { size: 15 })
          ], 8, tw)) : T("", !0)
        ]),
        b("div", {
          class: "od-browse",
          role: "group",
          "aria-label": l(f)("Bibliotheekweergave")
        }, [
          b("button", {
            "aria-pressed": o.value && !i.value,
            onClick: p[3] || (p[3] = (m) => d(!0))
          }, [
            N(l(fm), { size: 15 }),
            ce(M(l(f)("Systemen")), 1)
          ], 8, ow),
          b("button", {
            "aria-pressed": !o.value && !i.value,
            onClick: p[4] || (p[4] = (m) => d(!1))
          }, [
            N(l(ef), { size: 15 }),
            ce(M(l(f)("Basisvormen")), 1)
          ], 8, sw)
        ], 8, nw),
        o.value || i.value ? (y(), $("div", aw, [
          b("span", null, M(l(f)("{number} iconen", { number: l(ft).size })), 1),
          b("button", {
            title: l(f)("Systeemkaart"),
            "aria-label": l(f)("Systeemkaart"),
            "aria-pressed": !s.value,
            onClick: p[5] || (p[5] = (m) => s.value = !1)
          }, [
            N(l(Um), { size: 16 })
          ], 8, iw),
          b("button", {
            title: l(f)("Los icoon"),
            "aria-label": l(f)("Los icoon"),
            "aria-pressed": s.value,
            onClick: p[6] || (p[6] = (m) => s.value = !0)
          }, [
            N(l(Hs), { size: 16 })
          ], 8, rw)
        ])) : T("", !0)
      ]),
      (y(), $("div", {
        key: String(o.value) + i.value,
        class: "od-library-list"
      }, [
        r.value.length ? T("", !0) : (y(), $("p", lw, M(l(f)("Geen vormen gevonden.")), 1)),
        (y(!0), $(J, null, me(r.value, (m) => (y(), $("details", {
          key: m.name,
          open: ""
        }, [
          b("summary", null, [
            N(l(sr), {
              size: 14,
              "aria-hidden": "true"
            }),
            ce(M(m.name), 1)
          ]),
          b("div", {
            class: Ye(m.items[0].type ? "od-symbols" : "od-system-grid")
          }, [
            (y(!0), $(J, null, me(m.items, (v) => (y(), $("button", {
              key: v.id || v.type,
              draggable: "true",
              "data-stencil": v.type || v.id,
              title: v.name,
              "aria-label": v.name,
              onDragstart: (g) => u(g, v),
              onClick: (g) => h.$emit("insert", v.type || c.value, v.id)
            }, [
              v.id ? (y(), ae(Xi, {
                key: 0,
                name: v.id,
                size: 30,
                plain: ""
              }, null, 8, ["name"])) : (y(), $("svg", uw, [
                v.type === "text" || v.type === "heading" ? (y(), $("path", {
                  key: 0,
                  d: "M15 10V5H53V10M34 5V38M25 38H43",
                  "stroke-width": v.type === "heading" ? 5 : 3
                }, null, 8, dw)) : (y(), $(J, { key: 1 }, [
                  (y(!0), $(J, null, me(l(vc)(v.type, 68, 44), (g, w) => (y(), $("path", {
                    key: w,
                    d: g,
                    fill: w ? "none" : "var(--od-symbol)",
                    "stroke-dasharray": v.type === "zone" ? "5 4" : null
                  }, null, 8, fw))), 128)),
                  v.type === "system" ? (y(), $("path", hw)) : T("", !0)
                ], 64))
              ])),
              b("span", null, [
                (y(!0), $(J, null, me(v.name.split(new RegExp("(?<=[a-z])(?=[A-Z][a-z])")), (g, w) => (y(), $(J, { key: w }, [
                  w ? (y(), $("wbr", pw)) : T("", !0),
                  ce(M(g), 1)
                ], 64))), 128))
              ])
            ], 40, cw))), 128))
          ], 2)
        ]))), 128))
      ]))
    ], 8, Xb));
  }
}, mw = { class: "od-settings" }, gw = ["value", "readonly"], yw = { class: "od-fields" }, bw = ["max", "readonly", "value"], ww = ["max", "readonly", "value"], kw = { class: "od-row" }, xw = {
  __name: "PageSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ K(!1), s = U(() => Vo(n.page.shapes));
    function a(r) {
      const c = vs(r.target.value).trim();
      c && c !== n.page.name && n.replace({ ...n.page, name: c }), r.target.value = n.page.name;
    }
    function i(r, c) {
      const d = s.value, u = d ? c === "width" ? d.x + d.w : d.y + d.h : 0, h = c === "width" ? "bendX" : "bendY", p = Math.max(200, u, ...n.page.connectors.map((v) => v[h] || 0)), m = Fe(Math.round(Number(r.target.value)), p, ze.side);
      m !== n.page[c] && n.replace({ ...n.page, [c]: m }), r.target.value = n.page[c];
    }
    return be(
      () => n.page.id,
      () => o.value = !1
    ), (r, c) => (y(), $("section", mw, [
      b("label", null, [
        ce(M(l(f)("Paginanaam")), 1),
        b("input", {
          type: "text",
          maxlength: "100",
          value: l(n).page.name,
          readonly: !l(n).editable,
          onChange: a
        }, null, 40, gw)
      ]),
      b("div", yw, [
        b("label", null, [
          ce(M(l(f)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: l(ze).side,
            readonly: !l(n).editable,
            value: l(n).page.width,
            onChange: c[0] || (c[0] = (d) => i(d, "width"))
          }, null, 40, bw)
        ]),
        b("label", null, [
          ce(M(l(f)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "200",
            max: l(ze).side,
            readonly: !l(n).editable,
            value: l(n).page.height,
            onChange: c[1] || (c[1] = (d) => i(d, "height"))
          }, null, 40, ww)
        ])
      ]),
      l(n).editable ? (y(), $("button", {
        key: 0,
        class: "od-alt",
        onClick: c[2] || (c[2] = (d) => l(n).duplicatePage())
      }, M(l(f)("Pagina dupliceren")), 1)) : T("", !0),
      l(n).editable && l(n).pages.length > 1 ? (y(), $(J, { key: 1 }, [
        o.value ? (y(), $(J, { key: 1 }, [
          b("p", null, M(l(f)("Deze pagina met alle objecten verwijderen?")), 1),
          b("div", kw, [
            b("button", {
              class: "od-alt",
              onClick: c[4] || (c[4] = (d) => o.value = !1)
            }, M(l(f)("Annuleren")), 1),
            b("button", {
              class: "od-danger",
              onClick: c[5] || (c[5] = (d) => l(n).removePage())
            }, M(l(f)("Verwijderen")), 1)
          ])
        ], 64)) : (y(), $("button", {
          key: 0,
          class: "od-danger",
          onClick: c[3] || (c[3] = (d) => o.value = !0)
        }, M(l(f)("Pagina verwijderen")), 1))
      ], 64)) : T("", !0)
    ]));
  }
}, $w = { class: "od-fields" }, Mw = ["max", "value"], _w = ["max", "value"], Cw = {
  __name: "BendSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = U(() => n.single), s = U(() => Qs(n.page).get(o.value.id).bend);
    function a(i, r) {
      n.update(rc(n.page, Number(i), Number(r)));
    }
    return (i, r) => o.value.bendX == null ? (y(), ae(Ge, {
      key: 0,
      class: "od-alt",
      icon: l(Vm),
      name: l(f)("Buigpunt toevoegen"),
      caption: "",
      onClick: r[0] || (r[0] = (c) => a(s.value.x, s.value.y))
    }, null, 8, ["icon", "name"])) : (y(), $(J, { key: 1 }, [
      b("div", $w, [
        b("label", null, [
          ce(M(l(f)("Buigpunt X")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: l(n).page.width,
            value: o.value.bendX,
            onChange: r[1] || (r[1] = (c) => a(c.target.value, o.value.bendY))
          }, null, 40, Mw)
        ]),
        b("label", null, [
          ce(M(l(f)("Buigpunt Y")), 1),
          b("input", {
            type: "number",
            min: "0",
            max: l(n).page.height,
            value: o.value.bendY,
            onChange: r[2] || (r[2] = (c) => a(o.value.bendX, c.target.value))
          }, null, 40, _w)
        ])
      ]),
      N(Ge, {
        class: "od-alt",
        icon: l(Po),
        name: l(f)("Automatische route herstellen"),
        caption: "",
        onClick: r[3] || (r[3] = (c) => l(n).update(l(li)))
      }, null, 8, ["icon", "name"])
    ], 64));
  }
}, zw = { class: "od-settings" }, Sw = { class: "od-arrange" }, Ew = {
  __name: "ArrangeTools",
  props: { total: { type: Number, required: !0 } },
  emits: ["arrange"],
  setup(e) {
    const t = [
      ["back", f("Naar achtergrond"), N6, 1],
      ["front", f("Naar voorgrond"), pm, 1],
      ["horizontal", f("Horizontaal verdelen"), Lv, 3],
      ["vertical", f("Verticaal verdelen"), Kv, 3],
      ["left", f("Links uitlijnen"), Nv, 2],
      ["center", f("Horizontaal centreren"), Pv, 2],
      ["right", f("Rechts uitlijnen"), Dv, 2],
      ["top", f("Boven uitlijnen"), Qv, 2],
      ["middle", f("Verticaal centreren"), Xv, 2],
      ["bottom", f("Onder uitlijnen"), Yv, 2]
    ];
    return (n, o) => (y(), $("section", zw, [
      b("h4", null, M(l(f)("Schikken")), 1),
      b("div", Sw, [
        (y(), $(J, null, me(t, ([s, a, i, r]) => N(Ge, {
          key: s,
          icon: i,
          name: a,
          disabled: e.total < r,
          onClick: (c) => n.$emit("arrange", s)
        }, null, 8, ["icon", "name", "disabled", "onClick"])), 64))
      ])
    ]));
  }
}, Ow = { class: "od-settings" }, jw = {
  key: 0,
  class: "od-row"
}, Aw = { key: 3 }, Lw = ["value", "readonly"], Tw = { key: 4 }, Pw = ["value", "readonly"], Iw = { key: 5 }, Dw = { class: "od-icon-picker" }, Rw = ["value", "disabled"], Nw = ["disabled"], Bw = ["label"], Vw = ["value"], Fw = ["value", "disabled", "onChange"], qw = ["value", "disabled"], Hw = { class: "od-fields" }, Uw = ["value", "disabled"], Ww = { value: "orthogonal" }, Kw = { value: "straight" }, Gw = ["value", "disabled"], Xw = { value: "end" }, Zw = { value: "both" }, Yw = { value: "none" }, Jw = { key: 7 }, Qw = ["value", "disabled"], ek = ["value"], tk = {
  key: 0,
  class: "od-settings"
}, nk = { class: "od-palette" }, ok = ["aria-label", "aria-pressed", "onClick"], sk = { class: "od-fields" }, ak = ["value"], ik = { class: "od-colors" }, rk = ["value", "onInput"], lk = { class: "od-fields" }, ck = ["value"], uk = ["aria-pressed"], dk = {
  key: 1,
  class: "od-settings"
}, fk = { class: "od-fields" }, hk = ["value", "min", "readonly", "onChange"], pk = {
  __name: "ItemSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = U(() => n.selected[0]), s = U(() => n.selected.filter((v) => v.type)), a = U(() => s.value.length === n.selected.length), i = [
      ["x", f("X-positie")],
      ["y", f("Y-positie")],
      ["w", f("Breedte")],
      ["h", f("Hoogte")]
    ], r = [
      ["from", f("Van"), "to"],
      ["to", f("Naar"), "from"]
    ], c = [
      ["fill", f("Vulling")],
      ["stroke", f("Lijn")],
      ["color", f("Tekstkleur")]
    ];
    function d(v) {
      n.update(
        { detail: vs(v.target.value).slice(0, 120).toWellFormed() },
        n.selection,
        "detail-" + o.value.id
      );
    }
    function u(v) {
      const g = v.target.value, w = { type: g, icon: "", detail: "", ...g2(g) };
      co(g) && (w.icon = o.value.icon || "server", g === "system" && (w.detail = o.value.detail)), n.update(w);
    }
    function h(v) {
      const g = v.target.value, w = { icon: g };
      o.value.label === ft.get(o.value.icon)?.name && g && (w.label = ft.get(g).name), n.update(w);
    }
    function p(v, g, w, x) {
      const k = Fe(Math.round(Number(v.target.value)), w, x);
      k !== o.value[g] && n.update({ [g]: k }), v.target.value = o.value[g];
    }
    function m(v, g) {
      n.update({ [g]: v.target.value }, n.selection, "color-" + g);
    }
    return (v, g) => (y(), $(J, null, [
      b("section", Ow, [
        l(n).editable ? (y(), $("div", jw, [
          N(Ge, {
            icon: l(_a),
            name: l(f)("Dupliceren"),
            disabled: !s.value.length,
            caption: "",
            onClick: g[0] || (g[0] = (w) => l(n).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          N(Ge, {
            icon: l(fs),
            name: l(f)("Verwijderen"),
            class: "od-danger",
            caption: "",
            onClick: g[1] || (g[1] = (w) => l(n).remove())
          }, null, 8, ["icon", "name"])
        ])) : T("", !0),
        s.value.length >= 2 && l(n).editable ? (y(), ae(Ge, {
          key: 1,
          icon: l(ar),
          name: l(f)("Selectie omkaderen"),
          caption: "",
          class: "od-alt",
          onClick: g[2] || (g[2] = (w) => l(n).frame())
        }, null, 8, ["icon", "name"])) : T("", !0),
        l(n).single && l(qt)(o.value) ? (y(), ae(Ge, {
          key: 2,
          icon: l(nf),
          name: l(f)("Inhoud selecteren"),
          caption: "",
          class: "od-alt",
          disabled: !l(H1)(l(n).page, o.value).length,
          onClick: g[3] || (g[3] = (w) => l(n).select(l(H1)(l(n).page, o.value)))
        }, null, 8, ["icon", "name", "disabled"])) : T("", !0),
        l(n).single ? (y(), $("label", Aw, [
          ce(M(l(f)("Label")) + " ", 1),
          b("textarea", {
            maxlength: "1024",
            rows: "2",
            value: o.value.label,
            readonly: !l(n).editable,
            onInput: g[4] || (g[4] = (w) => l(n).label(o.value, w.target.value))
          }, null, 40, Lw)
        ])) : T("", !0),
        l(n).single && l(ps)(o.value.type) ? (y(), $("label", Tw, [
          ce(M(l(f)("Ondertitel")) + " ", 1),
          b("input", {
            type: "text",
            maxlength: "120",
            value: o.value.detail,
            readonly: !l(n).editable,
            onInput: d
          }, null, 40, Pw)
        ])) : T("", !0),
        l(n).single && l(co)(o.value.type) ? (y(), $("label", Iw, [
          ce(M(l(f)("Icoon")) + " ", 1),
          b("span", Dw, [
            o.value.icon ? (y(), ae(Xi, {
              key: 0,
              name: o.value.icon,
              size: 34
            }, null, 8, ["name"])) : T("", !0),
            b("select", {
              value: o.value.icon,
              disabled: !l(n).editable,
              onChange: h
            }, [
              b("option", {
                value: "",
                disabled: o.value.type === "symbol"
              }, M(l(f)("Geen")), 9, Nw),
              (y(!0), $(J, null, me(l(fi), (w) => (y(), $("optgroup", {
                key: w.name,
                label: w.name
              }, [
                (y(!0), $(J, null, me(w.items, (x) => (y(), $("option", {
                  key: x.id,
                  value: x.id
                }, M(x.name), 9, Vw))), 128))
              ], 8, Bw))), 128))
            ], 40, Rw)
          ])
        ])) : T("", !0),
        l(n).single && !o.value.type ? (y(), $(J, { key: 6 }, [
          (y(), $(J, null, me(r, ([w, x, k]) => b("label", { key: w }, [
            ce(M(x) + " ", 1),
            b("select", {
              value: o.value[w],
              disabled: !l(n).editable,
              onChange: (_) => l(n).update({ [w]: _.target.value })
            }, [
              (y(!0), $(J, null, me(l(n).page.shapes, (_) => (y(), $("option", {
                key: _.id,
                value: _.id,
                disabled: _.id === o.value[k]
              }, M(_.label || l(Dt).get(_.type).name) + " · " + M(_.id), 9, qw))), 128))
            ], 40, Fw)
          ])), 64)),
          b("div", Hw, [
            b("label", null, [
              ce(M(l(f)("Route")) + " ", 1),
              b("select", {
                value: o.value.route,
                disabled: !l(n).editable,
                onChange: g[5] || (g[5] = (w) => l(n).update({ route: w.target.value }))
              }, [
                b("option", Ww, M(l(f)("Haaks")), 1),
                b("option", Kw, M(l(f)("Recht")), 1)
              ], 40, Uw)
            ]),
            b("label", null, [
              ce(M(l(f)("Pijlen")) + " ", 1),
              b("select", {
                value: o.value.arrows,
                disabled: !l(n).editable,
                onChange: g[6] || (g[6] = (w) => l(n).update({ arrows: w.target.value }))
              }, [
                b("option", Xw, M(l(f)("Einde")), 1),
                b("option", Zw, M(l(f)("Beide")), 1),
                b("option", Yw, M(l(f)("Geen")), 1)
              ], 40, Gw)
            ])
          ]),
          l(n).editable ? (y(), ae(Cw, {
            key: 0,
            editor: l(n)
          }, null, 8, ["editor"])) : T("", !0)
        ], 64)) : T("", !0),
        l(n).single && o.value.type ? (y(), $("label", Jw, [
          ce(M(l(f)("Vorm")) + " ", 1),
          b("select", {
            value: o.value.type,
            disabled: !l(n).editable,
            onChange: u
          }, [
            (y(!0), $(J, null, me(l(r2), (w) => (y(), $("option", {
              key: w.type,
              value: w.type
            }, M(w.name), 9, ek))), 128))
          ], 40, Qw)
        ])) : T("", !0)
      ]),
      l(n).editable ? (y(), $("section", tk, [
        b("h4", null, M(l(f)("Opmaak")), 1),
        a.value ? (y(), $(J, { key: 0 }, [
          b("div", nk, [
            (y(!0), $(J, null, me(l(l2), ([w, x], k) => (y(), $("button", {
              key: w,
              "aria-label": l(f)("Kleurenschema {number}", { number: k + 1 }),
              "aria-pressed": o.value.fill === w && o.value.stroke === x,
              onClick: (_) => l(n).update(l(Ko)(k))
            }, [
              b("span", {
                style: Pe({ background: w, borderColor: x })
              }, null, 4)
            ], 8, ok))), 128))
          ]),
          b("div", sk, [
            b("label", null, [
              ce(M(l(f)("Tekstgrootte")), 1),
              b("input", {
                type: "number",
                min: "8",
                max: "48",
                value: o.value.fontSize,
                onChange: g[7] || (g[7] = (w) => p(w, "fontSize", 8, 48))
              }, null, 40, ak)
            ]),
            N(Ge, {
              icon: l(W2),
              name: l(f)("Vet"),
              "aria-pressed": o.value.bold,
              onClick: g[8] || (g[8] = (w) => l(n).update({ bold: !o.value.bold }))
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 64)) : T("", !0),
        b("div", ik, [
          (y(!0), $(J, null, me(a.value ? c : [c[1]], ([w, x]) => (y(), $("label", { key: w }, [
            b("input", {
              type: "color",
              value: o.value[w] === "none" ? "#ffffff" : o.value[w],
              onInput: (k) => m(k, w)
            }, null, 40, rk),
            ce(" " + M(x), 1)
          ]))), 128))
        ]),
        b("div", lk, [
          b("label", null, [
            ce(M(l(f)("Lijndikte")), 1),
            b("input", {
              type: "number",
              min: "1",
              max: "8",
              value: o.value.strokeWidth,
              onChange: g[9] || (g[9] = (w) => p(w, "strokeWidth", 1, 8))
            }, null, 40, ck)
          ]),
          b("button", {
            class: "od-alt",
            "aria-pressed": o.value.dashed,
            onClick: g[10] || (g[10] = (w) => l(n).update({ dashed: !o.value.dashed }))
          }, M(l(f)("Gestreept")), 9, uk)
        ])
      ])) : T("", !0),
      l(n).single && o.value.type ? (y(), $("section", dk, [
        b("h4", null, M(l(f)("Positie en grootte")), 1),
        b("div", fk, [
          (y(), $(J, null, me(i, ([w, x]) => b("label", { key: w }, [
            ce(M(x) + " ", 1),
            b("input", {
              type: "number",
              value: o.value[w],
              min: ["x", "y"].includes(w) ? 0 : l(Rn),
              readonly: !l(n).editable,
              onChange: (k) => p(k, w, 0, 12e3)
            }, null, 40, hk)
          ])), 64))
        ])
      ])) : T("", !0),
      s.value.length && l(n).editable ? (y(), ae(Ew, {
        key: 2,
        total: s.value.length,
        onArrange: l(n).arrange
      }, null, 8, ["total", "onArrange"])) : T("", !0)
    ], 64));
  }
}, vk = ["aria-label"], mk = { class: "od-pane-head" }, gk = ["aria-label"], yk = { class: "od-settings" }, bk = {
  key: 0,
  class: "od-hint"
}, wk = {
  key: 0,
  class: "od-search"
}, kk = ["placeholder", "aria-label"], xk = { class: "od-objects" }, $k = ["title", "aria-pressed", "onClick"], Mk = { key: 2 }, _k = {
  __name: "InspectorPanel",
  props: { editor: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ K(""), s = U(() => o.value.trim().toLocaleLowerCase()), a = U(() => n.single ? n.single.type ? Dt.get(n.single.type).name : f("Verbinding") : n.selection.length ? f("{number} geselecteerd", { number: n.selection.length }) : f("Pagina")), i = (d) => d.label || Dt.get(d.type).name, r = U(() => {
      const { shapes: d, connectors: u } = n.page, h = new Map(d.map((k) => [k.id, k])), { roots: p, children: m } = uc(d), v = [];
      function g(k, _, z = i(k), S = 0) {
        const C = [z, k.id, k.detail, k.icon, ft.get(k.icon)?.name].join(" ").toLocaleLowerCase();
        (!s.value || C.includes(s.value)) && v.push({ item: k, display: z, kind: _, depth: S });
      }
      function w(k, _ = 0) {
        const z = k.type === "heading" ? "heading" : qt(k) ? "container" : "node";
        g(k, z, i(k), _);
        for (const S of m.get(k.id) || []) w(S, _ + 1);
      }
      for (const k of p) w(k);
      const x = (k) => i(h.get(k));
      for (const k of u) g(k, "connector", k2(k, x));
      return v;
    });
    function c(d, u) {
      $i(n, d.id, u.shiftKey || u.ctrlKey || u.metaKey), u.currentTarget.closest(".od-inspector")?.scrollTo({ top: 0 });
    }
    return (d, u) => (y(), $("aside", {
      class: "od-inspector od-pane",
      "aria-label": l(f)("Eigenschappen")
    }, [
      b("div", mk, [
        b("h3", null, M(a.value), 1),
        b("button", {
          "aria-label": l(f)("Eigenschappen sluiten"),
          onClick: u[0] || (u[0] = (h) => d.$emit("close"))
        }, [
          N(l(Z2))
        ], 8, gk)
      ]),
      l(n).selection.length ? (y(), ae(pk, {
        key: 1,
        editor: l(n)
      }, null, 8, ["editor"])) : (y(), ae(xw, {
        key: 0,
        editor: l(n)
      }, null, 8, ["editor"])),
      b("section", yk, [
        b("h4", null, M(l(f)("Objecten")), 1),
        l(n).page.shapes.length ? (y(), $(J, { key: 1 }, [
          l(n).page.shapes.length > 5 || o.value ? (y(), $("div", wk, [
            N(l(Fo), {
              size: 15,
              "aria-hidden": "true"
            }),
            Pt(b("input", {
              "onUpdate:modelValue": u[1] || (u[1] = (h) => o.value = h),
              type: "search",
              placeholder: l(f)("Object zoeken"),
              "aria-label": l(f)("Object zoeken")
            }, null, 8, kk), [
              [$n, o.value]
            ])
          ])) : T("", !0),
          b("div", xk, [
            (y(!0), $(J, null, me(r.value, ({ item: h, display: p, kind: m, depth: v }) => (y(), $("button", {
              key: h.id,
              class: Ye("od-" + m),
              style: Pe({ paddingInlineStart: 4 + Math.min(3, v) * 14 + "px" }),
              title: p + " · " + h.id,
              "aria-pressed": l(n).selection.includes(h.id),
              onClick: (g) => c(h, g)
            }, [
              h.icon ? (y(), ae(Xi, {
                key: 0,
                size: 20,
                name: h.icon
              }, null, 8, ["name"])) : (y(), ae(Et(m === "heading" ? l(Bg) : h.type ? l(bs) : l(rf)), {
                key: 1,
                size: 16,
                color: h.stroke === "none" ? "currentColor" : h.stroke
              }, null, 8, ["color"])),
              b("span", null, M(p), 1),
              h.detail ? (y(), $("small", Mk, M(h.detail), 1)) : T("", !0)
            ], 14, $k))), 128))
          ])
        ], 64)) : (y(), $("p", bk, M(l(f)("Kies een vorm of sleep deze naar het canvas.")), 1))
      ])
    ], 8, vk));
  }
};
function Ck(e) {
  const [t, n] = e;
  return {
    clientX: (t.clientX + n.clientX) / 2,
    clientY: (t.clientY + n.clientY) / 2,
    distance: Math.max(1, Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY))
  };
}
function zk(e, t, n) {
  const o = /* @__PURE__ */ K(0), s = /* @__PURE__ */ K(0), a = /* @__PURE__ */ K(null), i = U(
    () => Math.min((o.value - 48) / e.page.width, (s.value - 48) / e.page.height)
  ), r = U(() => a.value || Fe(i.value, 0.02, 1.3)), c = U(() => a.value == null), d = () => a.value = null;
  function u() {
    const { left: k, top: _, width: z, height: S } = n.value.getBoundingClientRect();
    return Us(t.value, k + z / 2, _ + S / 2);
  }
  async function h(k, _) {
    if (await pt(), !t.value) return;
    const z = _ ? Us(t.value, _.clientX, _.clientY) : u();
    n.value.scrollBy((k.x - z.x) * r.value, (k.y - z.y) * r.value);
  }
  function p(k, _, z = _) {
    const S = _ ? Us(t.value, _.clientX, _.clientY) : u();
    return a.value = Fe(r.value * k, 0.02, 4), h(S, z);
  }
  function m() {
    const k = Vo(e.selected.filter((z) => z.type));
    if (!k) return;
    const _ = Math.min(96, o.value * 0.2, s.value * 0.2);
    return a.value = Fe(Math.min((o.value - _) / k.w, (s.value - _) / k.h), 0.02, 2), h(dt(k));
  }
  function v(k) {
    !k.ctrlKey && !k.metaKey || (k.preventDefault(), p(k.deltaY > 0 ? 0.9 : 1 / 0.9, k));
  }
  let g;
  function w(k, _) {
    if (k.touches.length !== 2) {
      g = null;
      return;
    }
    k.cancelable && k.preventDefault(), g || _();
    const z = Ck(k.touches);
    g && p(z.distance / g.distance, g, z), g = z;
  }
  let x;
  return lt(() => {
    x = new ResizeObserver(([k]) => {
      o.value = k.contentRect.width, s.value = k.contentRect.height;
    }), x.observe(n.value);
  }), nt(() => x?.disconnect()), be(() => e.page.id, d), { zoom: r, fitted: c, fit: d, zoomBy: p, zoomSelection: m, center: u, wheel: v, pinch: w };
}
const Sk = { class: "od-desk" }, Ek = { class: "od-paper" }, Ok = ["width", "height", "viewBox", "aria-label", "aria-describedby"], jk = ["id"], Ak = ["fill"], Lk = ["data-candidate", "x", "y", "width", "height", "rx"], Tk = ["x", "y", "width", "height", "stroke-width"], Pk = { key: 2 }, Ik = ["data-handle", "transform"], Dk = ["x", "y", "width", "height", "rx", "stroke-width"], Rk = ["transform", "data-origin"], Nk = ["transform", "data-bend", "data-x", "data-y"], Bk = ["d"], Vk = ["transform"], Fk = ["stroke-width"], qk = ["x", "y", "width", "height"], Hk = ["x1", "x2", "y1", "y2"], Uk = ["d"], Wk = ["d"], Kk = ["aria-label", "value"], Gk = ["id"], Xk = {
  __name: "DiagramCanvas",
  props: { editor: { type: Object, required: !0 } },
  setup(e, { expose: t }) {
    const o = e.editor, s = Ih(), a = /* @__PURE__ */ K(null), i = /* @__PURE__ */ K(null), r = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(null), {
      zoom: d,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: m,
      pinch: v,
      center: g,
      wheel: w
    } = zk(o, a, i), { scene: x, area: k, guides: _, line: z, panning: S, start: C, progress: E, end: B, cancel: D, pending: V } = Wb(o, a, i), F = /* @__PURE__ */ Le(null);
    be([() => o.tool, () => o.selection, () => o.editable, V], () => {
      F.value = null, !o.editable && o.tool === "connect" && (o.tool = "select");
    });
    function H(X) {
      if (V.value) return;
      const A = Gb(o, X, F.value);
      A && (o.tool === "connect" ? F.value = A : o.select([A.id]), a.value.querySelector('[data-item="' + CSS.escape(A.id) + '"]')?.scrollIntoView({ block: "nearest", inline: "nearest" }));
    }
    function Z() {
      F.value ? $i(o, F.value.id) : H(1);
    }
    const ie = U(() => !!(c.value || V.value)), le = U(() => {
      const X = new Set(o.selection);
      return x.value.shapes.filter((A) => X.has(A.id));
    }), L = U(() => o.editable && o.single?.type && le.value[0]), O = U(() => Math.min(3, 1 / d.value)), R = U(() => {
      const X = L.value, A = X.x + X.w, ee = (x.value.width - A) * d.value < 40 && X.x * d.value >= 40;
      return "translate(" + (ee ? X.x - 27 / d.value : A + 27 / d.value) + " " + dt(X).y + ") scale(" + (ee ? -1 : 1) / d.value + " " + 1 / d.value + ")";
    }), G = U(() => {
      if (!o.editable || o.tool !== "select" || !o.single || o.single.type) return null;
      const X = x.value.connectors.find((Se) => Se.id === o.single.id);
      if (!X) return null;
      const A = Qs(x.value).get(X.id).bend, ee = X.label ? Math.min(22, A.y / O.value - 8) : 0;
      return { ...A, offset: ee };
    }), re = U(() => {
      const X = o.single, A = X.type ? dt(X) : Qs(x.value).get(X.id).label;
      return {
        left: A.x * d.value + "px",
        top: A.y * d.value + "px",
        width: Math.max(172, Math.min(320, (X.w || 180) * d.value)) + "px"
      };
    });
    function te() {
      a.value?.focus({ preventScroll: !0 });
    }
    async function ue() {
      !o.editable || !o.single || (c.value = { id: o.single.id, value: o.single.label }, await pt(), r.value?.select());
    }
    function he(X = !1) {
      c.value && (X && o.single?.id === c.value.id && o.label(o.single, c.value.value), c.value = null, te());
    }
    function xe(X) {
      X.shiftKey || X.isComposing || (X.preventDefault(), he());
    }
    function _e(X) {
      const A = document.elementFromPoint(X.clientX, X.clientY)?.closest("[data-item],[data-bend]");
      !A || !a.value.contains(A) || !o.editable || (o.select([A.dataset.item || A.dataset.bend]), ue());
    }
    function Y(X) {
      const [A, ee] = X.dataTransfer.getData(Cf).split(":");
      if (ee && (!co(A) || !ft.has(ee))) return;
      const Se = ee ? { icon: ee, label: ft.get(ee).name } : {};
      Kb(o, a.value, X, Dt.get(A), Se);
    }
    return be(
      () => [o.single?.id, o.editable],
      () => {
        (!o.editable || c.value?.id !== o.single?.id) && (c.value = null);
      }
    ), t({
      busy: ie,
      center: g,
      zoom: d,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: m,
      focus: te,
      edit: ue,
      cancel: D,
      candidate: F,
      browse: H,
      confirmShape: Z
    }), (X, A) => (y(), $("div", {
      ref_key: "viewport",
      ref: i,
      class: "od-viewport",
      onWheel: A[9] || (A[9] = (...ee) => l(w) && l(w)(...ee)),
      onTouchstart: A[10] || (A[10] = (ee) => l(v)(ee, l(D))),
      onTouchmove: A[11] || (A[11] = (ee) => l(v)(ee, l(D))),
      onTouchend: A[12] || (A[12] = (ee) => l(v)(ee, l(D))),
      onTouchcancel: A[13] || (A[13] = (ee) => l(v)(ee, l(D)))
    }, [
      b("div", Sk, [
        b("div", Ek, [
          (y(), $("svg", {
            ref_key: "svg",
            ref: a,
            class: Ye(["od-sheet", ["od-tool-" + l(o).tool, { "od-panning": l(S) }]]),
            width: l(x).width * l(d),
            height: l(x).height * l(d),
            viewBox: "0 0 " + l(x).width + " " + l(x).height,
            tabindex: "0",
            role: "application",
            "aria-label": l(f)("Diagramcanvas"),
            "aria-describedby": l(s) + "-hint",
            onPointerdown: A[0] || (A[0] = (...ee) => l(C) && l(C)(...ee)),
            onPointermove: A[1] || (A[1] = (...ee) => l(E) && l(E)(...ee)),
            onPointerup: A[2] || (A[2] = (...ee) => l(B) && l(B)(...ee)),
            onPointercancel: A[3] || (A[3] = (...ee) => l(D) && l(D)(...ee)),
            onLostpointercapture: A[4] || (A[4] = (...ee) => l(D) && l(D)(...ee)),
            onDblclick: _e,
            onDragover: A[5] || (A[5] = Ve(() => {
            }, ["prevent"])),
            onDrop: Ve(Y, ["prevent"])
          }, [
            b("defs", null, [
              b("pattern", {
                id: l(s) + "-dots",
                width: "20",
                height: "20",
                patternUnits: "userSpaceOnUse"
              }, [...A[14] || (A[14] = [
                b("circle", {
                  cx: "1",
                  cy: "1",
                  r: "1",
                  fill: "#c5d0df"
                }, null, -1)
              ])], 8, jk)
            ]),
            l(o).grid && l(d) > 0.28 ? (y(), $("rect", {
              key: 0,
              width: "100%",
              height: "100%",
              fill: "url(#" + l(s) + "-dots)"
            }, null, 8, Ak)) : T("", !0),
            N(Zi, {
              page: l(x),
              selection: l(o).selection,
              interactive: ""
            }, null, 8, ["page", "selection"]),
            F.value ? (y(), $("rect", {
              key: 1,
              "data-candidate": F.value.id,
              x: F.value.x - 4 / l(d),
              y: F.value.y - 4 / l(d),
              width: F.value.w + 8 / l(d),
              height: F.value.h + 8 / l(d),
              rx: 5 / l(d),
              "pointer-events": "none",
              fill: "none",
              stroke: "#7534b9",
              "stroke-width": "2.5",
              "stroke-dasharray": "6 3",
              "vector-effect": "non-scaling-stroke"
            }, null, 8, Lk)) : T("", !0),
            (y(!0), $(J, null, me(le.value, (ee) => (y(), $("g", {
              key: ee.id,
              "pointer-events": "none"
            }, [
              b("rect", {
                x: ee.x - 2,
                y: ee.y - 2,
                width: ee.w + 4,
                height: ee.h + 4,
                fill: "none",
                stroke: "#1468d7",
                "stroke-width": 1.7 * O.value
              }, null, 8, Tk)
            ]))), 128)),
            L.value && l(o).tool === "select" ? (y(), $("g", Pk, [
              (y(!0), $(J, null, me(l(C3), (ee) => (y(), $("g", {
                key: ee,
                "data-handle": ee,
                style: Pe({ cursor: ee + "-resize" }),
                transform: "translate(" + l(dl)(L.value, ee).x + " " + l(dl)(L.value, ee).y + ")"
              }, [
                b("rect", zo({ ref_for: !0 }, l(Hb)(L.value, ee, l(d)), { fill: "transparent" }), null, 16),
                b("rect", {
                  x: -5 * O.value,
                  y: -5 * O.value,
                  width: 10 * O.value,
                  height: 10 * O.value,
                  rx: 2 * O.value,
                  fill: "#fff",
                  stroke: "#1468d7",
                  "stroke-width": 1.5 * O.value,
                  "pointer-events": "none"
                }, null, 8, Dk)
              ], 12, Ik))), 128)),
              b("g", {
                transform: R.value,
                "data-origin": L.value.id,
                style: { cursor: "crosshair" }
              }, [
                b("title", null, M(l(f)("Sleep naar een andere vorm om te verbinden")), 1),
                A[15] || (A[15] = b("circle", {
                  r: "13",
                  fill: "transparent"
                }, null, -1)),
                A[16] || (A[16] = b("circle", {
                  r: "10",
                  fill: "#145fc3"
                }, null, -1)),
                A[17] || (A[17] = b("path", {
                  d: "M-5 0H5 M1 -4L5 0L1 4",
                  stroke: "#fff",
                  "stroke-width": "1.8",
                  fill: "none",
                  "stroke-linecap": "round"
                }, null, -1))
              ], 8, Rk)
            ])) : T("", !0),
            G.value ? (y(), $("g", {
              key: 3,
              transform: "translate(" + G.value.x + " " + G.value.y + ") scale(" + O.value + ")",
              "data-bend": l(o).single.id,
              "data-x": G.value.x,
              "data-y": G.value.y,
              style: { cursor: "move" }
            }, [
              b("title", null, M(l(f)("Sleep om de route aan te passen")), 1),
              G.value.offset ? (y(), $("path", {
                key: 0,
                d: "M0 -7V" + -G.value.offset,
                stroke: "#1468d7",
                "stroke-width": "1.5"
              }, null, 8, Bk)) : T("", !0),
              b("g", {
                transform: "translate(0 " + -G.value.offset + ")"
              }, [...A[18] || (A[18] = [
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
              ])], 8, Vk)
            ], 8, Nk)) : T("", !0),
            b("g", {
              fill: "none",
              stroke: "#1164c6",
              "stroke-width": 1.5 * O.value,
              "pointer-events": "none"
            }, [
              l(k) ? (y(), $("rect", {
                key: 0,
                x: l(k).x,
                y: l(k).y,
                width: l(k).w,
                height: l(k).h,
                fill: "#176ad622",
                "stroke-dasharray": "5 3"
              }, null, 8, qk)) : T("", !0),
              l(z) ? (y(), $("line", {
                key: 1,
                x1: l(z).start.x,
                x2: l(z).end.x,
                y1: l(z).start.y,
                y2: l(z).end.y,
                "stroke-dasharray": "5 3"
              }, null, 8, Hk)) : T("", !0),
              l(_).x != null ? (y(), $("path", {
                key: 2,
                d: "M" + l(_).x + " 0V" + l(x).height,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Uk)) : T("", !0),
              l(_).y != null ? (y(), $("path", {
                key: 3,
                d: "M0 " + l(_).y + "H" + l(x).width,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Wk)) : T("", !0)
            ], 8, Fk)
          ], 42, Ok)),
          c.value && l(o).single ? (y(), $("textarea", {
            key: 0,
            ref_key: "input",
            ref: r,
            class: "od-edit-label",
            style: Pe(re.value),
            "aria-label": l(f)("Tekst bewerken"),
            maxlength: "1024",
            rows: "3",
            value: l(o).single.label,
            onInput: A[6] || (A[6] = (ee) => l(o).label(l(o).single, ee.target.value)),
            onBlur: A[7] || (A[7] = (ee) => he()),
            onKeydown: [
              It(xe, ["enter"]),
              A[8] || (A[8] = It(Ve((ee) => he(!0), ["stop", "prevent"]), ["esc"]))
            ]
          }, null, 44, Kk)) : T("", !0),
          b("span", {
            id: l(s) + "-hint",
            class: "od-sr"
          }, [
            l(o).editable ? (y(), $(J, { key: 0 }, [
              ce(M(l(f)(
                "Gebruik [ en ] om objecten te kiezen, Enter om tekst te bewerken en de pijltjestoetsen om te verplaatsen."
              )) + " " + M(l(f)(
                "Druk op C om te verbinden. Kies een vorm met de pijltjestoetsen, bevestig met Enter of annuleer met Escape."
              )), 1)
            ], 64)) : (y(), $(J, { key: 1 }, [
              ce(M(l(f)("Gebruik [ en ] om objecten te kiezen.")), 1)
            ], 64))
          ], 8, Gk)
        ])
      ])
    ], 544));
  }
}, Zk = { class: "od-picker-wrap" }, Yk = ["aria-label"], Jk = { class: "od-row" }, Qk = { class: "od-template-grid" }, ex = ["onClick"], tx = {
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, nx = {
  __name: "TemplatePicker",
  emits: ["choose", "dismiss"],
  setup(e) {
    const t = c2.map((n) => ({ ...n, page: hc(Hn(), n.id) }));
    return (n, o) => (y(), $("div", Zk, [
      b("section", {
        class: "od-picker",
        "aria-label": l(f)("Sjablonen")
      }, [
        b("div", Jk, [
          b("h3", null, M(l(f)("Begin met een sjabloon")), 1),
          b("button", {
            class: "od-alt",
            onClick: o[0] || (o[0] = (s) => n.$emit("dismiss"))
          }, [
            N(l(Un), { size: 16 }),
            ce(M(l(f)("Leeg canvas")), 1)
          ])
        ]),
        b("div", Qk, [
          (y(!0), $(J, null, me(l(t), (s) => (y(), $("button", {
            key: s.id,
            onClick: (a) => n.$emit("choose", s.id)
          }, [
            (y(), $("svg", tx, [
              N(Zi, {
                page: s.page
              }, null, 8, ["page"])
            ])),
            b("span", null, M(s.name), 1)
          ], 8, ex))), 128))
        ])
      ], 8, Yk)
    ]));
  }
};
var Ke = Uint8Array, Gt = Uint16Array, Nc = Int32Array, hr = new Ke([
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
]), pr = new Ke([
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
]), _l = new Ke([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), zf = function(e, t) {
  for (var n = new Gt(31), o = 0; o < 31; ++o)
    n[o] = t += 1 << e[o - 1];
  for (var s = new Nc(n[30]), o = 1; o < 30; ++o)
    for (var a = n[o]; a < n[o + 1]; ++a)
      s[a] = a - n[o] << 5 | o;
  return { b: n, r: s };
}, Sf = zf(hr, 2), Ef = Sf.b, Cl = Sf.r;
Ef[28] = 258, Cl[258] = 28;
var Of = zf(pr, 0), ox = Of.b, xu = Of.r, zl = new Gt(32768);
for (var tt = 0; tt < 32768; ++tt) {
  var Yn = (tt & 43690) >> 1 | (tt & 21845) << 1;
  Yn = (Yn & 52428) >> 2 | (Yn & 13107) << 2, Yn = (Yn & 61680) >> 4 | (Yn & 3855) << 4, zl[tt] = ((Yn & 65280) >> 8 | (Yn & 255) << 8) >> 1;
}
var wn = (function(e, t, n) {
  for (var o = e.length, s = 0, a = new Gt(t); s < o; ++s)
    e[s] && ++a[e[s] - 1];
  var i = new Gt(t);
  for (s = 1; s < t; ++s)
    i[s] = i[s - 1] + a[s - 1] << 1;
  var r;
  if (n) {
    r = new Gt(1 << t);
    var c = 15 - t;
    for (s = 0; s < o; ++s)
      if (e[s])
        for (var d = s << 4 | e[s], u = t - e[s], h = i[e[s] - 1]++ << u, p = h | (1 << u) - 1; h <= p; ++h)
          r[zl[h] >> c] = d;
  } else
    for (r = new Gt(o), s = 0; s < o; ++s)
      e[s] && (r[s] = zl[i[e[s] - 1]++] >> 15 - e[s]);
  return r;
}), po = new Ke(288);
for (var tt = 0; tt < 144; ++tt)
  po[tt] = 8;
for (var tt = 144; tt < 256; ++tt)
  po[tt] = 9;
for (var tt = 256; tt < 280; ++tt)
  po[tt] = 7;
for (var tt = 280; tt < 288; ++tt)
  po[tt] = 8;
var ia = new Ke(32);
for (var tt = 0; tt < 32; ++tt)
  ia[tt] = 5;
var sx = /* @__PURE__ */ wn(po, 9, 0), ax = /* @__PURE__ */ wn(po, 9, 1), ix = /* @__PURE__ */ wn(ia, 5, 0), rx = /* @__PURE__ */ wn(ia, 5, 1), qr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, nn = function(e, t, n) {
  var o = t / 8 | 0;
  return (e[o] | e[o + 1] << 8) >> (t & 7) & n;
}, Hr = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, Bc = function(e) {
  return (e + 7) / 8 | 0;
}, Ro = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new Ke(e.subarray(t, n));
}, lx = [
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
], et = function(e, t, n) {
  var o = new Error(t || lx[e]);
  if (o.code = e, Error.captureStackTrace && Error.captureStackTrace(o, et), !n)
    throw o;
  return o;
}, jf = function(e, t, n, o) {
  var s = e.length, a = o ? o.length : 0, i = s * 8, r = !n, c = t.i, d = r || c != 2, u = t.f || 0, h = t.p || 0, p = t.b || 0, m = t.l, v = t.d, g = t.m, w = t.n;
  if (!s || u && !m)
    return r ? new Ke(0) : n.subarray(0, t.b || 0);
  r && (n = new Ke(s * 3));
  var x = function(j) {
    var P = n.length;
    if (j > P) {
      var W = new Ke(Math.max(P * 2, j));
      W.set(n), n = W;
    }
  };
  do {
    if (!m) {
      u = nn(e, h, 1);
      var k = nn(e, h + 1, 3);
      if (h += 3, k)
        if (k == 1)
          m = ax, v = rx, g = 9, w = 5;
        else if (k == 2) {
          var C = nn(e, h, 31) + 257, E = nn(e, h + 10, 15) + 4, B = C + nn(e, h + 5, 31) + 1;
          h += 14;
          for (var D = new Ke(B), V = new Ke(19), F = 0; F < E; ++F)
            V[_l[F]] = nn(e, h + F * 3, 7);
          h += E * 3;
          for (var H = qr(V), Z = (1 << H) - 1, ie = wn(V, H, 1), F = 0; F < B; ) {
            var le = ie[nn(e, h, Z)];
            h += le & 15;
            var _ = le >> 4;
            if (_ < 16)
              D[F++] = _;
            else {
              var L = 0, O = 0;
              for (_ == 16 ? (O = 3 + nn(e, h, 3), h += 2, L = D[F - 1]) : _ == 17 ? (O = 3 + nn(e, h, 7), h += 3) : _ == 18 && (O = 11 + nn(e, h, 127), h += 7); O--; )
                D[F++] = L;
            }
          }
          var R = D.subarray(0, C), G = D.subarray(C);
          g = qr(R), w = qr(G), m = wn(R, g, 1), v = wn(G, w, 1);
        } else
          et(1);
      else {
        var _ = Bc(h) + 4, z = e[_ - 4] | e[_ - 3] << 8, S = _ + z;
        if (S > s) {
          c && et(0);
          break;
        }
        d && x(p + z), n.set(e.subarray(_, Math.min(S, _ + n.length - p)), p), t.b = p += z, t.p = h = S * 8, t.f = u;
        continue;
      }
      if (h > i) {
        c && et(0);
        break;
      }
    }
    d && x(p + 131072);
    for (var re = (1 << g) - 1, te = (1 << w) - 1, ue = h; ; ue = h) {
      var L = m[Hr(e, h) & re], he = L >> 4;
      if (h += L & 15, h > i) {
        c && et(0);
        break;
      }
      if (L || et(2), he < 256)
        n[p++] = he;
      else if (he == 256) {
        ue = h, m = null;
        break;
      } else {
        var xe = he - 254;
        if (he > 264) {
          var F = he - 257, _e = hr[F];
          xe = nn(e, h, (1 << _e) - 1) + Ef[F], h += _e;
        }
        var Y = v[Hr(e, h) & te], X = Y >> 4;
        Y || et(3), h += Y & 15;
        var G = ox[X];
        if (X > 3) {
          var _e = pr[X];
          G += Hr(e, h) & (1 << _e) - 1, h += _e;
        }
        if (h > i) {
          c && et(0);
          break;
        }
        d && x(p + 131072);
        var A = p + xe;
        if (p < G) {
          var ee = a - G, Se = Math.min(G, A);
          for (ee + p < 0 && et(3); p < Se; ++p)
            n[p] = o[ee + p];
        }
        for (; p < A; ++p)
          n[p] = n[p - G];
      }
    }
    t.l = m, t.p = ue, t.b = p, t.f = u, m && (u = 1, t.m = g, t.d = v, t.n = w);
  } while (!u && (d || p < n.length));
  return p != n.length && r ? Ro(n, 0, p) : n.subarray(0, p);
}, jn = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8;
}, Ss = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8, e[o + 2] |= n >> 16;
}, Ur = function(e, t) {
  for (var n = [], o = 0; o < e.length; ++o)
    e[o] && n.push({ s: o, f: e[o] });
  var s = n.length, a = n.slice();
  if (s <= 1) {
    var i = s && n[0].s, r = new Ke(i + 1);
    return r[i] = 1, { t: r, l: 1 };
  }
  n.sort(function(C, E) {
    return C.f - E.f;
  }), n.push({ s: -1, f: 25001 });
  var c = n[0], d = n[1], u = 0, h = 1, p = 2;
  for (n[0] = { s: -1, f: c.f + d.f, l: c, r: d }; h != s - 1; )
    c = n[n[u].f < n[p].f ? u++ : p++], d = n[u != h && n[u].f < n[p].f ? u++ : p++], n[h++] = { s: -1, f: c.f + d.f, l: c, r: d };
  for (var m = a[0].s, o = 1; o < s; ++o)
    a[o].s > m && (m = a[o].s);
  var v = new Gt(m + 1), g = Sl(n[h - 1], v, 0);
  if (g > t) {
    var o = 0, w = 0, x = g - t, k = 1 << x;
    for (a.sort(function(E, B) {
      return v[B.s] - v[E.s] || E.f - B.f;
    }); o < s; ++o) {
      var _ = a[o].s;
      if (v[_] > t)
        w += k - (1 << g - v[_]), v[_] = t;
      else
        break;
    }
    for (w >>= x; w > 0; ) {
      var z = a[o].s;
      v[z] < t ? w -= 1 << t - v[z]++ - 1 : ++o;
    }
    for (; o >= 0 && w; --o) {
      var S = a[o].s;
      v[S] == t && (--v[S], ++w);
    }
    g = t;
  }
  return { t: new Ke(v), l: g };
}, Sl = function(e, t, n) {
  return e.s == -1 ? Math.max(Sl(e.l, t, n + 1), Sl(e.r, t, n + 1)) : t[e.s] = n;
}, $u = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new Gt(++t), o = 0, s = e[0], a = 1, i = function(c) {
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
}, Es = function(e, t) {
  for (var n = 0, o = 0; o < t.length; ++o)
    n += e[o] * t[o];
  return n;
}, Af = function(e, t, n) {
  var o = n.length, s = Bc(t + 2);
  e[s] = o, e[s + 1] = o >> 8, e[s + 2] = e[s] ^ 255, e[s + 3] = e[s + 1] ^ 255;
  for (var a = 0; a < o; ++a)
    e[s + a + 4] = n[a];
  return (s + 4 + o) * 8;
}, Mu = function(e, t, n, o, s, a, i, r, c, d, u) {
  jn(t, u++, n), ++s[256];
  for (var h = Ur(s, 15), p = h.t, m = h.l, v = Ur(a, 15), g = v.t, w = v.l, x = $u(p), k = x.c, _ = x.n, z = $u(g), S = z.c, C = z.n, E = new Gt(19), B = 0; B < k.length; ++B)
    ++E[k[B] & 31];
  for (var B = 0; B < S.length; ++B)
    ++E[S[B] & 31];
  for (var D = Ur(E, 7), V = D.t, F = D.l, H = 19; H > 4 && !V[_l[H - 1]]; --H)
    ;
  var Z = d + 5 << 3, ie = Es(s, po) + Es(a, ia) + i, le = Es(s, p) + Es(a, g) + i + 14 + 3 * H + Es(E, V) + 2 * E[16] + 3 * E[17] + 7 * E[18];
  if (c >= 0 && Z <= ie && Z <= le)
    return Af(t, u, e.subarray(c, c + d));
  var L, O, R, G;
  if (jn(t, u, 1 + (le < ie)), u += 2, le < ie) {
    L = wn(p, m, 0), O = p, R = wn(g, w, 0), G = g;
    var re = wn(V, F, 0);
    jn(t, u, _ - 257), jn(t, u + 5, C - 1), jn(t, u + 10, H - 4), u += 14;
    for (var B = 0; B < H; ++B)
      jn(t, u + 3 * B, V[_l[B]]);
    u += 3 * H;
    for (var te = [k, S], ue = 0; ue < 2; ++ue)
      for (var he = te[ue], B = 0; B < he.length; ++B) {
        var xe = he[B] & 31;
        jn(t, u, re[xe]), u += V[xe], xe > 15 && (jn(t, u, he[B] >> 5 & 127), u += he[B] >> 12);
      }
  } else
    L = sx, O = po, R = ix, G = ia;
  for (var B = 0; B < r; ++B) {
    var _e = o[B];
    if (_e > 255) {
      var xe = _e >> 18 & 31;
      Ss(t, u, L[xe + 257]), u += O[xe + 257], xe > 7 && (jn(t, u, _e >> 23 & 31), u += hr[xe]);
      var Y = _e & 31;
      Ss(t, u, R[Y]), u += G[Y], Y > 3 && (Ss(t, u, _e >> 5 & 8191), u += pr[Y]);
    } else
      Ss(t, u, L[_e]), u += O[_e];
  }
  return Ss(t, u, L[256]), u + O[256];
}, cx = /* @__PURE__ */ new Nc([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Ps = /* @__PURE__ */ new Ke(0), ux = function(e, t, n, o, s, a) {
  var i = a.z == null ? e.length : a.z, r = new Ke(o + i + 5 * (1 + Math.ceil(i / 7e3)) + s), c = r.subarray(o, r.length - s), d = a.l, u = (a.r || 0) & 7, h = a.w || 0;
  if (t) {
    u && (c[0] = a.r >> 3);
    for (var p = cx[t - 1], m = p >> 13, v = p & 8191, g = (1 << n) - 1, w = a.p || new Gt(32768), x = a.h || new Gt(g + 1), k = Math.ceil(n / 3), _ = 2 * k, z = function(I) {
      return (e[I] ^ e[I + 1] << k ^ e[I + 2] << _) & g;
    }, S = new Nc(25e3), C = new Gt(288), E = new Gt(32), B = 0, D = 0, V = a.i || 0, F = 0, H = h; V + 2 < i; ++V) {
      var Z = z(V), ie = V & 32767, le = x[Z];
      if (w[ie] = le, x[Z] = ie, h <= V) {
        var L = i - V;
        if ((B > 7e3 || F > 24576) && (L > 423 || !d)) {
          u = Mu(e, c, 0, S, C, E, D, F, H, V - H, u), F = B = D = 0, H = V;
          for (var O = 0; O < 286; ++O)
            C[O] = 0;
          for (var O = 0; O < 30; ++O)
            E[O] = 0;
        }
        var R = 2, G = 0, re = v, te = ie - le & 32767;
        if (L > 2 && Z == z(V - te))
          for (var ue = Math.min(m, L) - 1, he = Math.min(32767, V), xe = Math.min(258, L); te <= he && --re && ie != le; ) {
            if (e[V + R] == e[V + R - te]) {
              for (var _e = 0; _e < xe && e[V + _e] == e[V + _e - te]; ++_e)
                ;
              if (_e > R) {
                if (R = _e, G = te, _e > ue)
                  break;
                for (var Y = Math.min(te, _e - 2), X = 0, O = 0; O < Y; ++O) {
                  var A = V - te + O & 32767, ee = w[A], Se = A - ee & 32767;
                  Se > X && (X = Se, le = A);
                }
              }
            }
            ie = le, le = w[ie], te += ie - le & 32767;
          }
        if (G) {
          S[F++] = 268435456 | Cl[R] << 18 | xu[G];
          var j = Cl[R] & 31, P = xu[G] & 31;
          D += hr[j] + pr[P], ++C[257 + j], ++E[P], h = V + R, ++B;
        } else
          S[F++] = e[V], ++C[e[V]];
      }
    }
    for (V = Math.max(V, h); V < i; ++V)
      S[F++] = e[V], ++C[e[V]];
    u = Mu(e, c, d, S, C, E, D, F, H, V - H, u), d || (a.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, a.h = x, a.p = w, a.i = V);
  } else {
    for (var W = Math.max(i, h + d), V = h; V < W; V += 65535) {
      var q = V + 65535;
      q >= i && (c[u / 8 | 0] = d, q = i), u = Af(c, u + 1, e.subarray(V, q));
    }
    a.i = i;
  }
  return Ro(r, 0, o + Bc(u) + s);
}, dx = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, o = 9; --o; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), fx = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, o = 0; o < t.length; ++o)
        n = dx[n & 255 ^ t[o]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, hx = function(e, t, n, o, s) {
  if (!s && (s = { l: 1 }, t.dictionary)) {
    var a = t.dictionary.subarray(-32768), i = new Ke(a.length + e.length);
    i.set(a), i.set(e, a.length), e = i, s.w = a.length;
  }
  return ux(e, t.level == null ? 6 : t.level, t.mem == null ? s.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, o, s);
}, Vc = function(e, t) {
  var n = {};
  for (var o in e)
    n[o] = e[o];
  for (var o in t)
    n[o] = t[o];
  return n;
}, Bt = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, Mt = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, Ws = function(e, t) {
  return Mt(e, t) + Mt(e, t + 4) * 4294967296;
}, ht = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Qn = function(e, t, n) {
  for (; n; ++t)
    n -= e[t] = n % 256, n /= 256;
};
function px(e, t) {
  return hx(e, t || {}, 0, 0);
}
var Lf = /* @__PURE__ */ (function() {
  function e(t, n) {
    typeof t == "function" && (n = t, t = {}), this.ondata = n;
    var o = t && t.dictionary && t.dictionary.subarray(-32768);
    this.s = { i: 0, b: o ? o.length : 0 }, this.o = new Ke(32768), this.p = new Ke(0), o && this.o.set(o);
  }
  return e.prototype.e = function(t) {
    if (this.ondata || et(5), this.d && et(4), !this.p.length)
      this.p = t;
    else if (t.length) {
      var n = new Ke(this.p.length + t.length);
      n.set(this.p), n.set(t, this.p.length), this.p = n;
    }
  }, e.prototype.c = function(t) {
    this.s.i = +(this.d = t || !1);
    var n = this.s.b, o = jf(this.p, this.s, this.o);
    if (this.ondata(Ro(o, n, this.s.b), this.d), this.o = new Ke(o.buffer, o.byteOffset), this.s.b > 262144) {
      var s = this.o.subarray(this.s.b - 32768, this.s.b);
      this.o.length > 1048575 && (this.o = new Ke(524288)), this.o.set(s), this.s.b = 32768;
    }
    this.p = Ro(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  }, e.prototype.push = function(t, n) {
    this.e(t), this.c(n);
  }, e;
})();
function vx(e, t) {
  return jf(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var Tf = function(e, t, n, o) {
  for (var s in e) {
    var a = e[s], i = t + s, r = o;
    Array.isArray(a) && (r = Vc(o, a[1]), a = a[0]), ArrayBuffer.isView(a) ? n[i] = [a, r] : (n[i += "/"] = [new Ke(0), r], Tf(a, i, n, o));
  }
}, _u = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), El = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), mx = 0;
try {
  El.decode(Ps, { stream: !0 }), mx = 1;
} catch {
}
var gx = function(e) {
  for (var t = "", n = 0; ; ) {
    var o = e[n++], s = (o > 127) + (o > 223) + (o > 239);
    if (n + s > e.length)
      return { s: t, r: Ro(e, n - 1) };
    s ? s == 3 ? (o = ((o & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : s & 1 ? t += String.fromCharCode((o & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((o & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(o);
  }
};
function Ol(e, t) {
  var n;
  if (_u)
    return _u.encode(e);
  for (var o = e.length, s = new Ke(e.length + (e.length >> 1)), a = 0, i = function(d) {
    s[a++] = d;
  }, n = 0; n < o; ++n) {
    if (a + 5 > s.length) {
      var r = new Ke(a + 8 + (o - n << 1));
      r.set(s), s = r;
    }
    var c = e.charCodeAt(n);
    c < 128 || t ? i(c) : c < 2048 ? (i(192 | c >> 6), i(128 | c & 63)) : c > 55295 && c < 57344 ? (c = 65536 + ((c & 1023) << 10) | e.charCodeAt(++n) & 1023, i(240 | c >> 18), i(128 | c >> 12 & 63), i(128 | c >> 6 & 63), i(128 | c & 63)) : (i(224 | c >> 12), i(128 | c >> 6 & 63), i(128 | c & 63));
  }
  return Ro(s, 0, a);
}
function Cu(e, t) {
  if (t) {
    for (var n = "", o = 0; o < e.length; o += 16384)
      n += String.fromCharCode.apply(null, e.subarray(o, o + 16384));
    return n;
  } else {
    if (El)
      return El.decode(e);
    var s = gx(e), a = s.s, n = s.r;
    return n.length && et(8), a;
  }
}
var yx = function(e, t) {
  return t + 30 + Bt(e, t + 26) + Bt(e, t + 28);
}, Pf = function(e, t, n) {
  return t ? Cu(e) : n ? n(e) : Cu(e, !0);
}, If = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, bx = function(e, t, n) {
  var o = Bt(e, t + 28), s = Bt(e, t + 30), a = Pf(e.subarray(t + 46, t + 46 + o), Bt(e, t + 8) & 2048, n), i = t + 46 + o, r = Df(e, i, s, Mt(e, t + 20), Mt(e, t + 24), Mt(e, t + 42)), c = r[0], d = r[1], u = r[2];
  return [Bt(e, t + 10), If(Mt(e, t + 12)), c, d, a, i + s + Bt(e, t + 32), Mt(e, t + 38), u];
}, Df = function(e, t, n, o, s, a) {
  var i = o == 4294967295, r = s == 4294967295, c = a == 4294967295, d = t + n, u = i + r + c;
  if (u) {
    for (; t + 4 < d; t += 4 + Bt(e, t + 2))
      if (Bt(e, t) == 1)
        return [
          i ? Ws(e, t + 4 + 8 * r) : o,
          r ? Ws(e, t + 4) : s,
          c ? Ws(e, t + 4 + 8 * (r + i)) : a,
          1
        ];
  }
  return [o, s, a, 0];
}, Rf = function(e) {
  var t = 0;
  if (e)
    for (var n in e) {
      var o = e[n].length;
      t += o + 4;
    }
  return t > 65535 && et(9), t;
}, jl = function(e, t, n) {
  return Math.max(e, t, n) > 4294967295 ? n < 0 ? 20 : 28 : 0;
}, zu = function(e, t, n, o, s, a, i, r) {
  var c = o.length, d = r && r.length, u = n.extra, h = n.size;
  u && u[1] && et(9), ht(e, t, i >= 0 ? 33639248 : 67324752), t += 4, i >= 0 && (e[t++] = 20, e[t++] = n.os), e[t] = 20, t += 2, e[t++] = n.flag << 1 | (a < 0 && 8), e[t++] = s && 8, e[t++] = n.compression, e[t++] = n.compression >> 8;
  var p = new Date(n.mtime == null ? Date.now() : n.mtime), m = p.getFullYear() - 1980;
  if ((m < 0 || m > 119) && et(10), ht(e, t, m << 25 | p.getMonth() + 1 << 21 | p.getDate() << 16 | p.getHours() << 11 | p.getMinutes() << 5 | p.getSeconds() >> 1), t += 4, a >= 0) {
    var v = jl(h, a, i);
    if (v) {
      var g = new Ke(v - 4);
      u = Vc(u || {}, { 1: g }), Qn(g, 0, h), Qn(g, 8, a), i >= 0 && (Qn(g, 16, i), i = 4294967295), h = a = 4294967295;
    }
    ht(e, t, n.crc), ht(e, t + 4, a), ht(e, t + 8, h);
  }
  ht(e, t + 12, c), ht(e, t + 14, Rf(u)), t += 16, i >= 0 && (ht(e, t, d), ht(e, t + 6, n.attrs), ht(e, t + 10, i), t += 14), e.set(o, t), t += c;
  for (var w in u) {
    var x = u[w], k = x.length;
    ht(e, t, +w), ht(e, t + 2, k), e.set(x, t + 4), t += 4 + k;
  }
  return d && (e.set(r, t), t += d), t;
}, wx = function(e, t) {
  return e > 65535 || t > 4294967295 ? 98 : 22;
}, kx = function(e, t, n, o, s, a) {
  (o > 65535 || a > 4294967295) && (ht(e, t, 101075792), e[t + 4] = 44, e[t + 12] = e[t + 14] = 45, Qn(e, t + 24, o), Qn(e, t + 32, o), Qn(e, t + 40, s), Qn(e, t + 48, a), ht(e, t + 56, 117853008), Qn(e, t + 64, t + n), e[t + 72] = 1, o = 65535, s = a = 4294967295, t += 76), ht(e, t, 101010256), ht(e, t + 8, o), ht(e, t + 10, o), ht(e, t + 12, s), ht(e, t + 16, a);
};
function xx(e, t) {
  t || (t = {});
  var n = /* @__PURE__ */ Object.create(null), o = [];
  Tf(e, "", n, t);
  var s = 0, a = 0;
  for (var i in n) {
    var r = n[i], c = r[0], d = r[1], u = d.level == 0 ? 0 : 8, h = Ol(i), p = h.length, m = d.comment, v = m && Ol(m), g = v ? v.length : 0, w = Rf(d.extra);
    p > 65535 && et(11), g > 65535 && et(15);
    var x = u ? px(c, d) : c, k = x.length, _ = fx();
    _.p(c), o.push(Vc(d, {
      size: c.length,
      crc: _.d(),
      c: x,
      f: h,
      m: v,
      u: p != i.length || v && m.length != g,
      o: s,
      compression: u
    }));
    var z = 30 + p + w + jl(c.length, k, -1) + k;
    a += z + 46 + p + w + jl(c.length, k, s) + g, s += z;
  }
  for (var S = new Ke(a + wx(o.length, s)), C = s, E = a - s, B = 0; B < o.length; ++B) {
    var h = o[B];
    S.set(h.c, zu(S, h.o, h, h.f, h.u, h.c.length, -1)), s = zu(S, s, h, h.f, h.u, h.c.length, h.o, h.m);
  }
  return kx(S, s, 0, o.length, E, C), S;
}
var $x = /* @__PURE__ */ (function() {
  function e() {
  }
  return e.prototype.push = function(t, n) {
    this.ondata(null, t, n);
  }, e.compression = 0, e;
})(), Mx = /* @__PURE__ */ (function() {
  function e() {
    var t = this;
    this.i = new Lf(function(n, o) {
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
})(), _x = /* @__PURE__ */ (function() {
  function e(t) {
    this.onfile = t, this.k = [[]], this.o = {
      0: $x
    }, this.c = 0, this.p = Ps;
  }
  return e.prototype.push = function(t, n) {
    var o = this;
    for (this.onfile || et(5), this.p || et(4); ; )
      if (this.c > 0) {
        var s = Math.min(this.c, t.length), a = t.subarray(0, s);
        if (this.c -= s, this.d ? this.d.push(a, !this.c) : this.k[0].push(a), t = t.subarray(s), !t.length)
          break;
      } else {
        var i = 0, r = 0, c = void 0, d = void 0;
        this.p.length ? t.length ? (d = new Ke(this.p.length + t.length), d.set(this.p), d.set(t, this.p.length)) : d = this.p : d = t;
        for (var u = d.length, h = this.c, p = h && this.d, m = function() {
          var x = Mt(d, r);
          if (x == 67324752) {
            i = 1, c = r, v.d = null, v.c = 0;
            var k = Bt(d, r + 6), _ = Bt(d, r + 8), z = k & 2048, S = k & 8, C = Bt(d, r + 26), E = Bt(d, r + 28);
            if (u > r + 30 + C + E) {
              var B = [];
              v.k[1] = v.k[0], v.k[0] = B, i = 2;
              var D = If(Mt(d, r + 10)), V = Mt(d, r + 18), F = Mt(d, r + 22), H = Pf(d.subarray(r + 30, r += 30 + C), z, v.filenameDecoder), Z = Df(d, r, E, V, F, 0), ie = Z[0], le = Z[1], L = Z[3];
              S && (ie = -1 - L), r += E, v.c = ie;
              var O, R = {
                name: H,
                compression: _,
                mtime: D,
                start: function() {
                  if (R.ondata || et(5), !ie)
                    R.ondata(null, Ps, !0);
                  else {
                    var G = o.o[_];
                    G || R.ondata(et(14, "unknown compression type " + _, 1), null, null), O = ie < 0 ? new G(H) : new G(H, ie, le), O.ondata = function(he, xe, _e) {
                      R.ondata(he, xe, _e);
                    };
                    for (var re = 0, te = B; re < te.length; re++) {
                      var ue = te[re];
                      O.push(ue, !1);
                    }
                    o.k[0] == B && o.c ? o.d = O : O.push(Ps, !0);
                  }
                },
                terminate: function() {
                  O && O.terminate && O.terminate();
                }
              };
              ie >= 0 && (R.size = ie, R.originalSize = le), v.onfile(R);
            }
            return "break";
          } else if (h) {
            if (x == 134695760)
              return c = r += 12 + (h == -2 && 8), i = 3, v.c = 0, "break";
            if (x == 33639248)
              return c = r, i = 3, v.c = 0, "break";
          }
        }, v = this; r < u - 4; ++r) {
          var g = m();
          if (g === "break")
            break;
        }
        if (this.p = Ps, h < 0) {
          var w = i ? d.subarray(0, c - 12 - (h == -2 && 8) - (Mt(d, c - 16) == 134695760 && 4)) : d.subarray(0, r);
          p ? p.push(w, !!i) : this.k[+(i == 2)].push(w);
        }
        if (t = d.subarray(r), i < 2) {
          this.p = t;
          break;
        }
      }
    n && (this.c && et(13), this.p = null);
  }, e.prototype.register = function(t) {
    this.o[t.compression] = t;
  }, e;
})();
function Cx(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), o = e.length, s = o - 22; Mt(e, s) != 101010256; --s)
    (s < 0 || o - s > 65558) && et(13);
  var a = Bt(e, s + 8), i = Mt(e, s + 16);
  if (Mt(e, s - 20) == 117853008) {
    var r = Ws(e, s - 12);
    Mt(e, r) == 101075792 && (a = Mt(e, r + 32), i = Ws(e, r + 48));
  }
  if (!a)
    return n;
  for (var c = t && t.filter, d = t && t.filenameDecoder, u = 0; u < a; ++u) {
    var h = bx(e, i, d), p = h[0], m = h[1], v = h[2], g = h[3], w = h[4], x = h[5], k = h[6], _ = h[7], z = yx(e, _);
    i = x, (i > o || z + v > o || p == 8 && g > v * 1032) && et(13), (!c || c({
      name: w,
      compression: p,
      mtime: m,
      attrs: k,
      size: v,
      originalSize: g
    })) && (p ? p == 8 ? n[w] = vx(e.subarray(z, z + v), { out: new Ke(g) }) : et(14, "unknown compression type " + p) : n[w] = Ro(e, z, z + v));
  }
  return n;
}
const zx = new TextDecoder("utf-8", { fatal: !0 }), Al = (e) => zx.decode(e), gt = (e, t) => [...e?.children || []].filter((n) => n.localName === t), vt = (e, t) => gt(e, t)[0], ve = (e, t) => e?.getAttribute(t) ?? "", Qe = (e, t = 0) => {
  const n = Number(e);
  return e != null && e !== "" && Number.isFinite(n) && Math.abs(n) < 1e7 ? n : t;
};
function He() {
  throw Error(f("Ongeldig of niet-ondersteund diagram. Kies een GraphML-bestand of een Visio-tekening (.vsdx)."));
}
function rt() {
  throw Error(f("Het diagram is te groot of te complex om veilig te openen."));
}
const Sx = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;", "	": "&#9;", "\n": "&#10;" }, wt = (e) => vs(e).replace(/[&<>"'\t\n]/g, (t) => Sx[t]);
function Zn(e, t = !1, n = ze.label) {
  if (e.length > 32768 && rt(), t) {
    const o = new Map(Object.entries({ amp: "&", lt: "<", gt: ">", nbsp: " ", quot: '"', apos: "'" }));
    e = e.replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, `
`).replace(/<[^<>]*>/g, "").replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (s, a) => {
      if (a[0] !== "#") return o.get(a) || s;
      const i = a[1] === "x" ? parseInt(a.slice(2), 16) : Number(a.slice(1));
      return i > 0 && i <= 1114111 ? String.fromCodePoint(i) : "";
    }).trim();
  }
  return vs(e).slice(0, n).toWellFormed();
}
function rn(e) {
  (e.length > ze.expanded || (e.match(/</g)?.length || 0) > 16e4) && rt(), /<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(e) && He();
  const t = new DOMParser().parseFromString(e, "application/xml");
  return (!t.documentElement || t.getElementsByTagNameNS("*", "parsererror").length) && He(), t.documentElement;
}
function Nf(e) {
  const t = [];
  let n = 0;
  return {
    add(o) {
      n += o.byteLength, e.remaining -= o.byteLength, (e.remaining < 0 || n > ze.source) && rt(), t.push(o);
    },
    finish() {
      const o = new Uint8Array(n);
      let s = 0;
      for (const a of t)
        o.set(a, s), s += a.length;
      return Al(o);
    }
  };
}
function Bf(e, t) {
  for (let n = 0; n < t.length; n += 2048)
    e.push(t.subarray(n, n + 2048), n + 2048 >= t.length);
}
function Ex(e, t) {
  const n = Uint8Array.from(atob(e), (s) => s.charCodeAt(0)), o = Nf(t);
  return Bf(new Lf(o.add), n), decodeURIComponent(o.finish());
}
const Ox = /^visio\/(?:pages\/(?:pages|page\d+)\.xml|pages\/_rels\/pages\.xml\.rels|masters\/(?:masters|master\d+)\.xml|masters\/_rels\/masters\.xml\.rels)$/;
function jx(e) {
  e.length > ze.source && rt(), (e[0] !== 80 || e[1] !== 75 || e[2] !== 3 || e[3] !== 4) && He();
  const t = /* @__PURE__ */ new Map();
  Cx(e, {
    filter(i) {
      return t.has(i.name) && He(), (t.size >= 1536 || i.name.length > 512) && rt(), t.set(i.name, i.originalSize), !1;
    }
  });
  const n = { remaining: ze.expanded }, o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), a = new _x((i) => {
    const r = i.name;
    if ((!t.has(r) || s.has(r)) && He(), s.add(r), !Ox.test(r)) return;
    (t.get(r) > n.remaining || t.get(r) > ze.source) && rt();
    const c = Nf(n);
    let d = 0;
    i.ondata = (u, h, p) => {
      u && He(), d += h.length, c.add(h), p && (d !== t.get(r) && He(), o.set(r, c.finish()));
    }, i.start();
  });
  return a.register(Mx), Bf(a, e), (s.size !== t.size || !o.has("visio/pages/pages.xml")) && He(), o;
}
function Ax(e) {
  e.length > 65536 && rt();
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(";", 256)) {
    if (!n) continue;
    const o = n.indexOf("=");
    o < 0 ? t.shape = n : t[n.slice(0, o)] = n.slice(o + 1);
  }
  return t;
}
const Lx = new Map(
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
function Tx(e) {
  const t = e.localName === "mxCell" ? e : vt(e, "mxCell");
  if (!t) return null;
  const n = Ax(ve(t, "style")), o = vt(t, "mxGeometry");
  return {
    key: ve(e, "id") || ve(t, "id"),
    parent: ve(t, "parent"),
    node: t,
    style: n,
    geometry: o,
    hidden: ve(t, "visible") === "0",
    label: Zn(
      ve(e, "label") || ve(t, "value"),
      n.html === "1",
      n.osDetail === "1" ? 1145 : 1024
    ),
    x: Qe(ve(o, "x")),
    y: Qe(ve(o, "y"))
  };
}
function Px(e) {
  const t = vt(e, "root");
  t || He(), t.childElementCount > ze.perPage * 3 && rt();
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(["0", "1"]);
  let s = 0;
  for (const a of t.children) {
    const i = Tx(a);
    if (!i) continue;
    if ((!i.key || n.has(i.key)) && He(), i.id = i.key, !((i.id === "0" || i.id === "1") && !ve(i.node, "vertex") && !ve(i.node, "edge")) && (!bn(i.id) || o.has(i.id)))
      do
        i.id = "item" + ++s;
      while (o.has(i.id));
    o.add(i.id), n.set(i.key, i);
  }
  return n;
}
function Ix(e, t) {
  const n = ve(e.node, "edge") === "1";
  let o = n ? 0 : e.x, s = n ? 0 : e.y, a = e.hidden, i = t.get(e.parent), r = 0;
  for (; i; )
    ++r > 48 && He(), o += i.x, s += i.y, a ||= i.hidden, i = t.get(i.parent);
  return { x: o, y: s, hidden: a };
}
function Vf(e, t) {
  return {
    stroke: _n.test(e.strokeColor) ? e.strokeColor : t,
    strokeWidth: Fe(Math.round(Qe(e.strokeWidth, 2)), 1, 8),
    dashed: e.dashed === "1"
  };
}
function Dx(e) {
  const t = ["system", "heading", "zone", "process", "symbol"].includes(e.osType) ? e.osType : "", n = e.rounded === "1" && Number(e.arcSize) >= 70;
  return t || Lx.get(e.shape) || (n ? "terminator" : "process");
}
function Rx(e, t) {
  const { id: n, style: o, geometry: s, label: a } = e, i = Dx(o), r = ps(i) && o.osDetail === "1" ? a.lastIndexOf(`
`) : -1, c = i === "text" ? "none" : "#ffffff";
  return ms(n, i, {
    x: Math.round(t.x),
    y: Math.round(t.y),
    w: Fe(Math.round(Qe(ve(s, "width"), 140)), 24, ze.side),
    h: Fe(Math.round(Qe(ve(s, "height"), 64)), 24, ze.side),
    label: (r < 0 ? a : a.slice(0, r)).slice(0, 1024).toWellFormed(),
    detail: r < 0 ? "" : a.slice(r + 1, r + 121).toWellFormed(),
    icon: co(i) && ft.has(o.osIcon) ? o.osIcon : "",
    fill: _n.test(o.fillColor) || o.fillColor === "none" ? o.fillColor : c,
    color: _n.test(o.fontColor) ? o.fontColor : "#25364d",
    bold: !!(Qe(o.fontStyle) & 1),
    fontSize: Fe(Math.round(Qe(o.fontSize, 15)), 8, 48),
    ...Vf(o, o.strokeColor === "none" || i === "text" ? "none" : "#536579")
  });
}
function Nx(e, t) {
  const n = gt(e, "Array").find((a) => ve(a, "as") === "points");
  if (!n || n.childElementCount !== 1) return {};
  const o = vt(n, "mxPoint"), s = lc(ve(o, "x"), ve(o, "y"));
  return s.bendX == null ? {} : { bendX: Math.round(s.bendX + t.x), bendY: Math.round(s.bendY + t.y) };
}
function Bx({ node: e, id: t, key: n, style: o, label: s, geometry: a, offset: i }, r, c) {
  const d = r.get(ve(e, "source")), u = r.get(ve(e, "target"));
  if (!d || !u || d === u) return null;
  const h = !!(o.startArrow && o.startArrow !== "none"), p = o.endArrow !== "none", m = h && !p;
  return ga(t, m ? u : d, m ? d : u, {
    label: [s, ...c.get(n) || []].filter(Boolean).join(`
`).slice(0, ze.label).toWellFormed(),
    ...Vf(o, "#506783"),
    ...Nx(a, i),
    route: o.noEdgeStyle === "1" || !o.edgeStyle ? "straight" : "orthogonal",
    arrows: h && p ? "both" : h || p ? "end" : "none"
  });
}
function Fc(e, t, n) {
  const o = e.connectors.filter((u) => u.bendX != null), s = o.map((u) => u.bendX), a = o.map((u) => u.bendY), i = Math.min(0, ...s, ...e.shapes.map((u) => u.x)), r = Math.min(0, ...a, ...e.shapes.map((u) => u.y)), c = Math.max(0, ...s, ...e.shapes.map((u) => u.x + u.w)), d = Math.max(0, ...a, ...e.shapes.map((u) => u.y + u.h));
  return (c - i > ze.side || d - r > ze.side) && rt(), e.width = Fe(Math.max(Math.round(t), c - i), 200, ze.side), e.height = Fe(Math.max(Math.round(n), d - r), 200, ze.side), e.connectors = e.connectors.map((u) => va(u, e, -i, -r)), e.shapes = e.shapes.map((u) => qs({ ...u, x: u.x - i, y: u.y - r }, e)), e;
}
function Su(e, t) {
  e.localName !== "mxGraphModel" && He();
  const n = Px(e), o = /* @__PURE__ */ new Map(), s = [], a = /* @__PURE__ */ new Map();
  for (const c of n.values()) {
    const d = Ix(c, n);
    if (!d.hidden && (ve(c.node, "edge") === "1" && s.push({ ...c, offset: d }), !(ve(c.node, "vertex") !== "1" || c.style.shape === "group"))) {
      if (c.style.shape === "edgeLabel" && ve(n.get(c.parent)?.node, "edge") === "1") {
        a.has(c.parent) || a.set(c.parent, []), a.get(c.parent).push(c.label);
        continue;
      }
      t.shapes.push(Rx(c, d)), o.set(c.key, c.id);
    }
  }
  t.connectors = s.map((c) => Bx(c, o, a)).filter(Boolean);
  const i = Qe(ve(e, "pageWidth"), t.width), r = Qe(ve(e, "pageHeight"), t.height);
  return Fc(t, i, r);
}
function Vx(e, t) {
  const n = vt(e, "mxGraphModel");
  if (n) return n;
  const o = e.textContent.trim();
  return o || He(), o.startsWith("<") ? rn(o) : o.startsWith("%3C") ? rn(decodeURIComponent(o)) : rn(Ex(o, t));
}
function Fx(e) {
  if (e.localName === "mxGraphModel") return [Su(e, Hn())];
  e.localName !== "mxfile" && He();
  const t = [], n = { remaining: ze.expanded };
  for (const o of gt(e, "diagram")) {
    t.length >= ze.pages && rt();
    const s = t.length + 1, a = Zn(ve(o, "name")).slice(0, 100).toWellFormed() || f("Pagina {number}", { number: s });
    let i = ve(o, "id");
    bn(i) || (i = "p" + s), t.some((r) => r.id === i) && He(), t.push(Su(Vx(o, n), Hn(i, a))), jo(t);
  }
  return t.length || He(), t;
}
function qx(e) {
  let t = rn(e);
  if (t.localName === "svg") {
    const n = ve(t, "content").trim();
    n || He(), t = rn(n.startsWith("%3C") ? decodeURIComponent(n) : n);
  }
  return { pages: Fx(t), converted: !0 };
}
const Ff = "http://graphml.graphdrawing.org/xmlns", Hx = "http://www.yworks.com/xml/graphml", qf = ["name", "width", "height"], Hf = ["label", "stroke", "strokeWidth", "dashed"], Uf = [...Hf, "icon", "detail", "type", "x", "y", "w", "h", "fill", "color", "fontSize", "bold"], Wf = [...Hf, "route", "arrows", "bendX", "bendY"], Ux = [
  ["graph", qf],
  ["node", Uf],
  ["edge", Wf]
], Wx = (e) => ["bold", "dashed"].includes(e) ? "boolean" : ["width", "height", "strokeWidth", "x", "y", "w", "h", "fontSize", "bendX", "bendY"].includes(e) ? "int" : "string";
function Wr(e, t, n) {
  return n.filter((o) => e[o] != null).map((o) => `<data key="${t}-${o}">${wt(e[o])}</data>`).join("");
}
function Kf(e) {
  jo(e);
  const t = Ux.flatMap(
    ([n, o]) => o.map(
      (s) => `<key id="${n}-${s}" for="${n}" attr.name="${s}" attr.type="${Wx(s)}"/>`
    )
  );
  return `<graphml xmlns="${Ff}"><desc>OneSpace</desc>` + t.join("") + e.map(Kx).join("") + "</graphml>";
}
function Kx(e) {
  const t = e.shapes.map(
    (s) => `<node id="${wt(s.id)}">${Wr(s, "node", Uf)}</node>`
  ), n = e.connectors.some((s) => s.arrows !== "none"), o = e.connectors.map(
    (s) => `<edge id="${wt(s.id)}" source="${wt(s.from)}" target="${wt(s.to)}"${n && s.arrows === "none" ? ' directed="false"' : ""}>${Wr(s, "edge", Wf)}</edge>`
  );
  return `<graph id="${wt(e.id)}" edgedefault="${n ? "directed" : "undirected"}">` + Wr(e, "graph", qf) + t.join("") + o.join("") + "</graph>";
}
class Eo extends Error {
  constructor() {
    super(f("Kies een GraphML-bestand met unieke, vlakke grafen zonder poorten, hyperverbindingen of lussen."));
  }
}
function Gx(e) {
  (e.localName !== "graphml" || e.namespaceURI && e.namespaceURI !== Ff) && He();
  const t = gt(e, "graph");
  if (!t.length || t.length !== e.getElementsByTagNameNS("*", "graph").length)
    throw new Eo();
  t.length > ze.pages && rt();
  for (const n of t)
    ["directed", "undirected"].includes(ve(n, "edgedefault")) || He(), n.childElementCount > ze.perPage + 128 && rt();
  for (const n of [
    "hyperedge",
    "port",
    "endpoint",
    "locator",
    "ProxyAutoBoundsNode",
    "GroupNode",
    "Layer",
    "layer"
  ])
    if (e.getElementsByTagNameNS("*", n).length) throw new Eo();
  for (const n of ["node", "edge"]) {
    const o = t.reduce((s, a) => s + gt(a, n).length, 0);
    if (e.getElementsByTagNameNS("*", n).length !== o) throw new Eo();
  }
  return t;
}
function Xx(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of gt(e, "key")) {
    t.size >= 512 && rt();
    const o = ve(n, "id");
    (!o || t.has(o)) && He();
    const s = ve(n, "for") || "all", a = ve(n, "attr.name") || o;
    if (/^(?:layer|layers|layerId|parent|parentId)$/i.test(a)) throw new Eo();
    const i = vt(n, "default")?.textContent;
    i?.length > ze.label && rt(), t.set(o, { scope: s, name: a, fallback: i });
  }
  return t;
}
function qc(e, t) {
  const n = /* @__PURE__ */ Object.create(null), o = (s) => s.scope === "all" || s.scope === e.localName;
  for (const s of t.values())
    s.fallback != null && o(s) && (n[s.name] = s.fallback);
  for (const s of gt(e, "data")) {
    const a = t.get(ve(s, "key"));
    a && o(a) && !s.childElementCount && (n[a.name] = Zn(s.textContent));
  }
  return n;
}
const No = (e, t) => e.getElementsByTagNameNS(Hx, t)[0], Zx = new Map(
  Object.entries({
    rectangle: "process",
    roundrectangle: "terminator",
    diamond: "decision",
    parallelogram: "data",
    hexagon: "preparation"
  })
), Zo = (e, t) => Math.round(Qe(e, t)), Mi = (e) => e === "true" || e === "1";
function Gf(e, t, n) {
  const o = No(e, n), s = t.stroke || ve(o, "color"), a = {
    strokeWidth: Fe(Zo(t.strokeWidth || ve(o, "width"), 2), 1, 8),
    dashed: Mi(t.dashed) || ["dashed", "dotted", "dashed_dotted"].includes(ve(o, "type"))
  };
  return (_n.test(s) || s === "none" && n === "BorderStyle") && (a.stroke = s), a;
}
function Yx(e, t) {
  const n = No(e, "Fill"), o = No(e, "NodeLabel"), s = t.fill || ve(n, "color"), a = t.color || ve(o, "textColor"), i = {
    ...Gf(e, t, "BorderStyle"),
    label: Zn(t.label ?? t.name ?? o?.textContent ?? ve(e, "id")),
    bold: Mi(t.bold) || ve(o, "fontStyle").includes("bold"),
    fontSize: Fe(Zo(t.fontSize || ve(o, "fontSize"), 15), 8, 48)
  };
  return (_n.test(s) || s === "none") && (i.fill = s), Mi(ve(n, "transparent")) && (i.fill = "none"), _n.test(a) && (i.color = a), i;
}
function Jx(e, t, n, o) {
  const s = qc(e, t), a = No(e, "Geometry"), i = s.type || s.shape || ve(No(e, "Shape"), "type"), r = Dt.has(i) ? i : Zx.get(i) || "process";
  return ms(o, r, {
    ...Yx(e, s),
    icon: co(r) && ft.has(s.icon) ? s.icon : "",
    detail: ps(r) ? (s.detail || "").replaceAll(`
`, " ").slice(0, 120).toWellFormed() : "",
    x: Zo(s.x || ve(a, "x"), n.x),
    y: Zo(s.y || ve(a, "y"), n.y),
    w: Fe(Zo(s.w || s.width || ve(a, "width"), 150), 24, ze.side),
    h: Fe(Zo(s.h || s.height || ve(a, "height"), 70), 24, ze.side)
  });
}
function Qx(e, t, n, o, s) {
  const a = o.get(ve(e, "source")), i = o.get(ve(e, "target"));
  if ((!a || !i) && He(), a === i || e.hasAttribute("sourceport") || e.hasAttribute("targetport")) throw new Eo();
  const r = qc(e, t), c = No(e, "Arrows"), d = c && ve(c, "source") !== "none", u = c ? ve(c, "target") !== "none" : e.hasAttribute("directed") ? Mi(ve(e, "directed")) : s, h = d && u ? "both" : d || u ? "end" : "none", p = d && !u;
  return ga(n, p ? i : a, p ? a : i, {
    ...Gf(e, r, "LineStyle"),
    ...lc(r.bendX, r.bendY),
    route: r.route === "straight" ? "straight" : "orthogonal",
    arrows: ["none", "end", "both"].includes(r.arrows) ? r.arrows : h,
    label: Zn(r.label ?? r.name ?? No(e, "EdgeLabel")?.textContent ?? "")
  });
}
function Ll(e, t) {
  let n = t.size, o = e;
  if (!bn(o) || t.has(o))
    do
      o = "i" + ++n;
    while (t.has(o));
  return t.add(o), o;
}
function e$(e) {
  const t = rn(e), n = Gx(t), o = Xx(t), s = /* @__PURE__ */ new Set();
  for (const i of n) {
    const r = ve(i, "id");
    if (r && s.has(r)) throw new Eo();
    r && s.add(r);
  }
  const a = [];
  for (const i of n) {
    const r = a.length + 1, c = ve(i, "id");
    a.push(t$(i, o, r, bn(c) ? c : Ll("p" + r, s))), jo(a);
  }
  return { pages: a, converted: Kf(a) !== e };
}
function t$(e, t, n, o) {
  const s = qc(e, t), a = Hn(o, f("Pagina {number}", { number: n }));
  s.name && (a.name = s.name.slice(0, 100).toWellFormed());
  const i = gt(e, "node"), r = gt(e, "edge");
  i.length + r.length > ze.perPage && rt();
  const c = Math.max(1, Math.ceil(Math.sqrt(i.length))), d = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(["0", "1"]);
  for (const [p, m] of i.entries()) {
    const v = ve(m, "id");
    (!v || d.has(v)) && He();
    const g = Ll(v, u);
    d.set(v, g);
    const w = { x: 40 + p % c * 210, y: 40 + Math.floor(p / c) * 130 };
    a.shapes.push(Jx(m, t, w, g));
  }
  const h = ve(e, "edgedefault") === "directed";
  for (const p of r) {
    const m = Ll(ve(p, "id"), u);
    a.connectors.push(Qx(p, t, m, d, h));
  }
  return Fc(a, Qe(s.width, a.width), Qe(s.height, a.height)), a;
}
const no = 96, n$ = /* @__PURE__ */ new Set([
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
function vr(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of gt(e, "Cell")) {
    const o = ve(n, "N"), s = ve(n, "V");
    n$.has(o) && s.length <= 80 && t.set(o, s);
  }
  return t;
}
function o$(e, t) {
  return /decision|diamond|rhombus/i.test(e) ? "decision" : /database|cylinder|stored data/i.test(e) ? "database" : /\b(?:start|end|terminator)\b/i.test(e) ? "terminator" : /preparation|hexagon/i.test(e) ? "preparation" : /document/i.test(e) ? "document" : /subprocess|predefined/i.test(e) ? "subprocess" : /input|output|parallelogram|^data\b/i.test(e) ? "data" : /cloud\b|\bazure\b/i.test(e) ? "cloud" : /server|\bec2\b/i.test(e) ? "server" : /desktop|workstation|computer/i.test(e) ? "screen" : /actor|person/i.test(e) ? "actor" : /circle|ellipse|oval/i.test(e) ? "ellipse" : /swimlane/i.test(e) ? "lane" : /note|annotation/i.test(e) ? "note" : /delay/i.test(e) ? "delay" : /text/i.test(e) || t.get("FillPattern") === "0" && t.get("LinePattern") === "0" ? "text" : "process";
}
function Xf(e) {
  const t = e.get("LineColor");
  return {
    stroke: _n.test(t) ? t : "#465d76",
    strokeWidth: Fe(Math.round(no * Qe(e.get("LineWeight"), 0.02)), 1, 8),
    dashed: Qe(e.get("LinePattern")) > 1
  };
}
function s$(e, t) {
  const n = t.get("FillForegnd"), o = gt(e, "Section").find((r) => ve(r, "N") === "Character"), s = vr(vt(o, "Row")), a = s.get("Color"), i = Xf(t);
  return {
    ...i,
    stroke: t.get("LinePattern") === "0" ? "none" : i.stroke,
    fill: t.get("FillPattern") === "0" ? "none" : _n.test(n) ? n : "#ffffff",
    color: _n.test(a) ? a : "#25364d",
    bold: !!(Qe(s.get("Style")) & 1),
    fontSize: Fe(Math.round(no * Qe(s.get("Size"), 0.16)), 8, 48)
  };
}
function a$(e, t) {
  const n = Qe(e.get("Width"), 1.5), o = Qe(e.get("Height"), 0.75);
  return {
    x: t.x + Qe(e.get("PinX")) - Qe(e.get("LocPinX"), n / 2),
    y: t.y + Qe(e.get("PinY")) - Qe(e.get("LocPinY"), o / 2),
    w: n,
    h: o
  };
}
function Zf(e) {
  const t = gt(e, "Section").find((o) => ve(o, "N") === "User"), n = /* @__PURE__ */ Object.create(null);
  for (const o of gt(t, "Row")) {
    const s = ve(o, "N");
    if (!/^OneSpace(Type|Icon|Role|Route|BendX|BendY)$/.test(s)) continue;
    const a = ve(vt(o, "Cell"), "V");
    a.length <= 60 && (n[s.slice(8)] = a);
  }
  return n;
}
function i$(e) {
  const t = gt(vt(e, "Shapes"), "Shape").find((n) => Zf(n).Role === "Subtitle");
  return Zn(vt(t, "Text")?.textContent || "", !1, 120).replaceAll(`
`, " ");
}
function r$(e, t, n, o) {
  const s = Dt.has(o.Type) ? o.Type : o$([t?.name, ve(e, "NameU"), ve(e, "Name")].join(" ").trim(), n), a = co(s) && ft.has(o.Icon) ? o.Icon : "", i = ps(s) ? i$(e) : "";
  return { type: s, icon: a, detail: i };
}
function l$(e, t, n) {
  const o = Zn(vt(e, "Text")?.textContent ?? t?.label ?? "");
  return n.Type || n.Route ? o : o.trim();
}
function Yf(e, t, n, o = 0) {
  o > 24 && rt();
  for (const s of gt(vt(e, "Shapes"), "Shape")) {
    if (ve(s, "Del") === "1") continue;
    const a = ve(s, "ID");
    (!/^\d{1,20}$/.test(a) || t.keys.has(a)) && He(), t.keys.add(a), t.keys.size > ze.perPage * 2 && rt();
    const i = t.masters.get(ve(s, "Master")), r = new Map([...i?.data || [], ...vr(s)]);
    if (r.get("NoShow") === "1") continue;
    const c = Zf(s), d = l$(s, i, c);
    if (r.has("BeginX") || r.has("EndX") || r.get("OneD") === "1") {
      t.lines.set(a, { data: r, label: d, info: c });
      continue;
    }
    const u = a$(r, n), { x: h, y: p, w: m, h: v } = u;
    if (!Dt.has(c.Type) && vt(s, "Shapes")?.childElementCount && !d) {
      const _ = t.page.shapes.length;
      Yf(s, t, u, o + 1), t.page.shapes[_] && t.mapping.set(a, t.page.shapes[_].id);
      continue;
    }
    const { type: g, icon: w, detail: x } = r$(s, i, r, c), k = "s" + a;
    Dt.has(c.Type) && t.native.add(k), t.mapping.set(a, k), t.page.shapes.push(
      ms(k, g, {
        icon: w,
        detail: x,
        label: d,
        ...s$(s, r),
        x: Math.round(no * h),
        y: Math.round(t.page.height - no * (p + v)),
        w: Math.max(24, Math.round(no * m)),
        h: Math.max(24, Math.round(no * v))
      })
    );
  }
}
function c$(e, t) {
  for (const n of gt(vt(e, "Connects"), "Connect")) {
    const o = t.lines.get(ve(n, "FromSheet")), s = t.mapping.get(ve(n, "ToSheet"));
    if (!o || !s) continue;
    const a = ve(n, "FromCell");
    (a === "BeginX" || a === "BeginY") && (o.from = s), (a === "EndX" || a === "EndY") && (o.to = s);
  }
  for (const [n, { data: o, from: s, to: a, label: i, info: r }] of t.lines) {
    if (!s || !a || s === a) continue;
    const c = Qe(o.get("BeginArrow")) > 0, d = Qe(o.get("EndArrow")) > 0, u = c && !d;
    t.page.connectors.push(
      ga("c" + n, u ? a : s, u ? s : a, {
        ...Xf(o),
        ...lc(r.BendX, r.BendY),
        route: r.Route === "straight" ? "straight" : "orthogonal",
        label: i,
        arrows: c && d ? "both" : c || d ? "end" : "none"
      })
    );
  }
}
function Jf(e, t, n, o = "page") {
  const s = vt(e, "Rel"), a = ve(s, "r:id") || ve(s, "id") || s?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"), i = "visio/" + o + "s/";
  if (!a || !t.size) return i + o + n + ".xml";
  const r = t.get(a), d = ve(r, "Target").replace(/^\//, ""), u = d.startsWith(i) ? d.slice(i.length) : d;
  return (ve(r, "TargetMode") === "External" || !u.startsWith(o) || !/^(?:page|master)\d+\.xml$/.test(u)) && He(), i + u;
}
function Qf(e, t) {
  const n = t + "s", o = e.get("visio/" + n + "/_rels/" + n + ".xml.rels"), s = /* @__PURE__ */ new Map();
  if (o) for (const a of gt(rn(o), "Relationship")) s.set(ve(a, "Id"), a);
  return s;
}
function u$(e) {
  const t = e.get("visio/masters/masters.xml"), n = /* @__PURE__ */ new Map();
  if (!t) return n;
  const o = Qf(e, "master"), s = /* @__PURE__ */ new Set();
  for (const a of gt(rn(t), "Master")) {
    n.size > 1024 && rt();
    const i = Jf(a, o, n.size + 1, "master");
    s.has(i) && He(), s.add(i);
    const r = e.get(i), c = r && vt(vt(rn(r), "Shapes"), "Shape"), d = (ve(a, "NameU") || ve(a, "Name")).slice(0, 200), u = Zn(vt(c, "Text")?.textContent || "").trim(), h = vr(c);
    for (const p of ["PinX", "PinY", "LocPinX", "LocPinY"]) h.delete(p);
    n.set(ve(a, "ID"), { name: d, label: u, data: h });
  }
  return n;
}
function d$(e, t) {
  for (const n of e.shapes) {
    if (t.has(n.id) || n.type !== "process" || n.w < 150 || n.h < 120) continue;
    e.shapes.some(
      (s) => s.x > n.x && s.y > n.y && s.x + s.w < n.x + n.w && s.y + s.h < n.y + n.h
    ) && (n.type = "lane");
  }
}
function f$(e) {
  const t = jx(e), n = u$(t), o = Qf(t, "page"), s = /* @__PURE__ */ new Set(), a = [];
  for (const i of gt(rn(t.get("visio/pages/pages.xml")), "Page")) {
    a.length >= ze.pages && rt();
    const r = a.length + 1, c = Jf(i, o, r);
    s.has(c) && He(), s.add(c);
    const d = t.get(c);
    d || He();
    const u = rn(d);
    u.localName !== "PageContents" && He();
    const h = Zn(ve(i, "Name") || ve(i, "NameU")).slice(0, 100).toWellFormed(), p = Hn("p" + r, h || f("Pagina {number}", { number: r })), m = vr(vt(i, "PageSheet"));
    p.width = Math.round(no * Qe(m.get("PageWidth"), 12.5)), p.height = Math.round(no * Qe(m.get("PageHeight"), 8.5));
    const v = { page: p, native: /* @__PURE__ */ new Set(), masters: n, mapping: /* @__PURE__ */ new Map(), keys: /* @__PURE__ */ new Set(), lines: /* @__PURE__ */ new Map() };
    Yf(u, v, { x: 0, y: 0 }), c$(u, v), p.shapes.length + p.connectors.length > ze.perPage && rt(), d$(p, v.native), a.push(Fc(p, p.width, p.height)), jo(a);
  }
  return a.length || He(), { pages: a, converted: !0 };
}
async function h$(e, t) {
  if (!e) return { pages: [Hn()], converted: !1 };
  e.size > ze.source && rt();
  const n = new Uint8Array(await e.arrayBuffer());
  if (/\.vsdx$/i.test(t) || n[0] === 80 && n[1] === 75) return f$(n);
  if (n.length === 0 && He(), /\.graphml$/i.test(t)) {
    const o = e$(Al(n));
    return n[0] === 239 && n[1] === 187 && n[2] === 191 && (o.converted = !0), o;
  }
  return qx(Al(n));
}
const Ea = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', e0 = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Kr = "http://schemas.microsoft.com/visio/2010/relationships", Hc = ' xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="' + e0 + '"', xs = ' LineStyle="0" FillStyle="0" TextStyle="0"', ra = (e) => Number(e.toFixed(7)), Be = (e) => ra(e / 96);
function bt(e, t, n = "", o = "") {
  return '<Cell N="' + e + '" V="' + wt(t) + '"' + (n ? ' F="' + wt(n) + '"' : "") + (o ? ' U="' + o + '"' : "") + "/>";
}
function Rt(e) {
  return Object.entries(e).map(([t, n]) => bt(t, n)).join("");
}
function Uc(e) {
  return '<Section N="User">' + Object.entries(e).filter(([, n]) => n != null && n !== "").map(([n, o]) => '<Row N="OneSpace' + n + '">' + bt("Value", o, "", "STR") + "</Row>").join("") + "</Section>";
}
function Wc(e, t, n, o) {
  return Rt({ PinX: Be(e), PinY: Be(t), Width: Be(n), Height: Be(o) }) + bt("LocPinX", Be(n / 2), "Width*0.5") + bt("LocPinY", Be(o / 2), "Height*0.5") + Rt({ Angle: 0, FlipX: 0, FlipY: 0 });
}
function t0(e) {
  const t = e.fill && e.fill !== "none", n = e.stroke !== "none";
  return Rt({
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
function Kc(e, t, n, o) {
  return Rt({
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
function Gc(e, t = !1) {
  return '<Section N="Character">' + ((o, s, a) => '<Row IX="' + o + '">' + Rt({ Font: "Arial", Color: e.color, Style: Number(a) }) + bt("Size", Be(s), "", "PT") + "</Row>")(0, e.fontSize, e.bold) + '</Section><Section N="Paragraph"><Row IX="0">' + Rt({ HorzAlign: t ? 0 : 1, SpLine: -1.1, SpBefore: 0, SpAfter: 0 }) + "</Row></Section>";
}
function Xc(e) {
  return '<Text><cp IX="0"/><pp IX="0"/>' + wt(e.label) + "</Text>";
}
function p$(e, t, n, o, s, a) {
  const [i, r] = e, c = t - i, d = n - r, u = Math.abs(c) < 1e-8 || Math.abs(d) < 1e-8, h = a ? Math.PI / 2 : -Math.PI / 2, p = 4 * Math.tan(h / 4) / 3, m = c * d > 0 == !!a, v = u ? (t + i) / 2 : m ? i : t, g = u ? (n + r) / 2 : m ? n : r, w = Math.atan2((r - g) / s, (i - v) / o);
  return Array.from({ length: u ? 2 : 1 }, (x, k) => {
    const _ = w + k * h, z = _ + h, S = v + o * Math.cos(_), C = g + s * Math.sin(_), E = v + o * Math.cos(z), B = g + s * Math.sin(z);
    return [
      "RelCubBezTo",
      E,
      B,
      S - p * o * Math.sin(_),
      C + p * s * Math.cos(_),
      E + p * o * Math.sin(z),
      B - p * s * Math.cos(z)
    ];
  });
}
function v$(e) {
  const t = e.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|[a-z]/gi), n = [];
  let o = 0, s, a = 0, i = 0, r;
  const c = () => Number(t[o++]);
  for (; o < t.length; ) {
    /^[a-z]$/i.test(t[o]) && (s = t[o++]);
    const d = s === s.toLowerCase() ? a : 0, u = s === s.toLowerCase() ? i : 0, h = s.toUpperCase(), p = [a, i];
    if (h === "Z") [a, i] = r;
    else if (h === "H") a = c() + d;
    else if (h === "V") i = c() + u;
    else if (h === "A") {
      const v = c(), g = c();
      o += 2;
      const w = c();
      a = c() + d, i = c() + u, n.push(...p$(p, a, i, v, g, w));
      continue;
    } else if (h === "C" || h === "Q") {
      const v = [c() + d, c() + u];
      h === "C" && v.push(c() + d, c() + u), a = c() + d, i = c() + u, n.push([h === "C" ? "RelCubBezTo" : "RelQuadBezTo", a, i, ...v]);
      continue;
    } else
      a = c() + d, i = c() + u;
    const m = h === "M";
    m && (r = [a, i], s = s === "m" ? "l" : "L"), (m || p[0] !== a || p[1] !== i) && n.push([m ? "RelMoveTo" : "RelLineTo", a, i]);
  }
  return n;
}
function m$([e, ...t], n, o, s) {
  const a = ["X", "Y", "A", "B", "C", "D"], i = t.map((r, c) => [a[c], ra(c % 2 === 0 ? r / o : 1 - r / s)]);
  return '<Row T="' + e + '" IX="' + (n + 1) + '">' + Rt(Object.fromEntries(i)) + "</Row>";
}
function g$(e) {
  const { w: t, h: n, type: o } = e;
  return vc(o, t, n).map((s, a) => {
    const i = v$(s).map((c, d) => m$(c, d, t, n)).join(""), r = Rt({
      NoFill: +(a > 0 || e.fill === "none"),
      NoLine: +(e.stroke === "none"),
      NoShow: 0,
      NoSnap: 0
    });
    return '<Section N="Geometry" IX="' + a + '">' + r + i + "</Section>";
  }).join("");
}
const Zc = (e) => e.icon + (e.type === "system" ? ":tile" : ":plain");
function y$(e, t) {
  const { w: n, h: o, type: s, fontSize: a } = e, i = s === "heading", r = s === "zone", c = i ? 0 : r ? 17 : Math.min(15, Math.round(n * 0.07)), d = t && (s === "symbol" || n < 126), u = t ? Math.max(1, Math.min(s === "symbol" ? 80 : r ? 30 : 46, n - 2 * c, o * (d ? 0.5 : 0.64))) : 0, h = d ? n / 2 : c + u / 2, p = r ? o - Math.min(32, o / 2) : d ? o / 2 + a / 2 + 3 : o / 2, m = { size: u, iconX: h, iconY: p };
  if (!["system", "symbol", "zone", "heading"].includes(s)) {
    const w = C2(e);
    return { x: w.x, y: o - w.y, w: w.w, h: w.h, left: !1 };
  }
  if (d)
    return { x: n / 2, y: o / 2 - u / 2 - 3, w: n - 4, h: Math.max(1, o - u - 4), left: !1, picture: m };
  const v = c + (t ? u + (r ? 9 : 13) : 0), g = Math.max(1, n - v - c);
  return { x: v + g / 2, y: p, w: g, h: r ? Math.min(o, 40) : o, left: !0, picture: m };
}
function b$({ size: e, iconX: t, iconY: n }, o, s) {
  return '<Shape ID="' + s + '" NameU="Icon.' + s + '" Type="Foreign"' + xs + ">" + Wc(t, n, e, e) + Rt({
    LinePattern: 0,
    FillPattern: 0,
    ImgWidth: Be(e),
    ImgHeight: Be(e),
    ImgOffsetX: 0,
    ImgOffsetY: 0
  }) + '<ForeignData ForeignType="Bitmap" CompressionType="PNG" CompressionLevel="1"><Rel r:id="rId' + o + '"/></ForeignData></Shape>';
}
function w$(e, t, n) {
  const o = Math.max(9, Math.round(e.fontSize * 0.78)), s = { label: e.detail, color: e.color, fontSize: o, bold: !1 }, a = Math.min(t.h / 2, o * 1.6);
  return '<Shape ID="' + n + '" NameU="Subtitle.' + n + '" Type="Shape"' + xs + ">" + Wc(t.x, t.y - e.fontSize * 0.68, t.w, a) + Rt({ LinePattern: 0, FillPattern: 0 }) + Kc(t.w / 2, a / 2, t.w, a) + Uc({ Role: "Subtitle" }) + Gc(s, t.left) + Xc(s) + "</Shape>";
}
function k$(e, t, n) {
  const o = n.images.get(Zc(e)), { x: s, y: a, w: i, h: r, type: c, icon: d, detail: u } = e, h = o || u ? "Group" : "Shape", p = y$(e, o), m = { ...e }, v = p.y + (u ? e.fontSize * 0.55 : 0), g = (o ? b$(p.picture, o, n.nextId++) : "") + (u ? w$(e, p, n.nextId++) : "");
  return '<Shape ID="' + t + '" NameU="OneSpace.' + t + '" Type="' + h + '"' + xs + ">" + Wc(s + i / 2, n.page.height - a - r / 2, i, r) + t0(e) + Kc(p.x, v, p.w, p.h) + Uc({ Type: c, Icon: d }) + (n.ports.get(e.id) || "") + Gc(m, p.left) + g$(e) + Xc(m) + (g ? "<Shapes>" + g + "</Shapes>" : "") + "</Shape>";
}
function Eu(e, t, n, o, s) {
  const a = e.indices.get(t), i = e.nodes.get(t), r = n.x - i.x, c = i.y + i.h - n.y, d = e.connections.get(t) || [], u = d.length;
  d.push(
    '<Row T="Connection" IX="' + u + '">' + bt("X", Be(r), "Width*" + ra(r / i.w)) + bt("Y", Be(c), "Height*" + ra(c / i.h)) + Rt({ DirX: 0, DirY: 0, Type: 0 }) + "</Row>"
  ), e.connections.set(t, d);
  const h = u + 1, p = "Sheet." + a + "!Connections.", m = s ? "Begin" : "End";
  e.links.push(
    '<Connect FromSheet="' + o + '" FromCell="' + m + 'X" FromPart="' + (s ? 9 : 12) + '" ToSheet="' + a + '" ToCell="Connections.X' + h + '" ToPart="' + (100 + u) + '"/>'
  );
  const v = "PAR(PNT(" + p + "X" + h + "," + p + "Y" + h + "))";
  return bt(m + "X", Be(n.x), v) + bt(m + "Y", Be(e.page.height - n.y), v) + bt(s ? "BegTrigger" : "EndTrigger", 2, "_XFTRIGGER(Sheet." + a + "!EventXFMod)");
}
function x$(e, t, n, o, s) {
  const a = (d, u) => d >= Math.min(0, u) && d <= Math.max(0, u), i = s && !!n != !!o && e.every((d) => a(d.x - t.x, n) && a(t.y - d.y, o));
  if (i) {
    const d = { x: t.x + n / 2, y: t.y - o / 2 };
    e = [t, d, d, e.at(-1)];
  } else e.length === 1 && (e = [t, t]);
  function r(d, u, h, p, m) {
    const v = h ? u / h : i ? +(m >= 2) : +(m === e.length - 1), g = h || !u ? p + "*" + ra(v) : "";
    return bt(d, Be(u), g);
  }
  const c = e.map(
    ({ x: d, y: u }, h) => '<Row T="' + (h ? "LineTo" : "MoveTo") + '" IX="' + (h + 1) + '">' + r("X", d - t.x, n, "Width", h) + r("Y", t.y - u, o, "Height", h) + "</Row>"
  );
  return '<Section N="Geometry" IX="0">' + Rt({ NoFill: 1, NoLine: 0, NoShow: 0 }) + c.join("") + "</Section>";
}
function $$(e, t, n) {
  const o = t[0], s = Math.min(210, Math.max(28, e.label.length * 9 + 5)), a = t.some((c, d) => {
    const u = t[d - 1];
    return !u || Math.abs(c.x - u.x) > Math.abs(c.y - u.y) ? !1 : (n.x - u.x) * (n.x - c.x) <= 0 && (n.y - u.y) * (n.y - c.y) <= 0;
  }), i = n.x - o.x + (a ? s / 2 + 8 : 0), r = o.y - n.y + (a ? -5 : 7);
  return Kc(i, r, s, 50);
}
function M$(e, t, n) {
  const { points: o, label: s } = Qs(n.page).get(e.id), a = o[0], i = o.at(-1), r = i.x - a.x, c = a.y - i.y, d = n.page.height, u = bt("PinX", Be(a.x + r / 2), "(BeginX+EndX)*0.5") + bt("PinY", Be(d - a.y + c / 2), "(BeginY+EndY)*0.5") + bt("Width", Be(r), "GUARD(EndX-BeginX)") + bt("Height", Be(c), "GUARD(EndY-BeginY)") + bt("LocPinX", Be(r / 2), "Width*0.5") + bt("LocPinY", Be(c / 2), "Height*0.5") + bt("Angle", 0, "GUARD(0 deg)"), h = { label: e.label, fontSize: 15, bold: !1, color: "#445c78" };
  return '<Shape ID="' + t + '" Type="Shape" NameU="Connector.' + t + '"' + xs + ">" + u + Eu(n, e.from, a, t, !0) + Eu(n, e.to, i, t, !1) + t0(e) + Rt({
    BeginArrow: e.arrows === "both" ? 4 : 0,
    EndArrow: e.arrows === "none" ? 0 : 4,
    BeginArrowSize: 1,
    EndArrowSize: 1,
    ObjType: 2,
    ShapeRouteStyle: e.route === "straight" ? 2 : 1
  }) + $$(e, o, s) + Uc({ Route: e.route, BendX: e.bendX, BendY: e.bendY }) + Gc(h) + x$(o, a, r, c, e.route === "orthogonal" && e.bendX == null) + (e.label ? Xc(h) : "") + "</Shape>";
}
function Ba(e) {
  const t = e.map(
    ([n, o, s]) => '<Relationship Id="rId' + n + '" Type="' + o + '" Target="' + s + '"/>'
  );
  return Ea + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + t.join("") + "</Relationships>";
}
function _$(e) {
  const t = e.map(
    (n, o) => '<Override PartName="/visio/pages/page' + (o + 1) + '.xml" ContentType="application/vnd.ms-visio.page+xml"/>'
  );
  return Ea + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/visio/document.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/><Override PartName="/visio/pages/pages.xml" ContentType="application/vnd.ms-visio.pages+xml"/>' + t.join("") + "</Types>";
}
function C$() {
  return Ea + "<VisioDocument" + Hc + '><DocumentSettings TopPage="0" DefaultTextStyle="0" DefaultLineStyle="0" DefaultFillStyle="0" DefaultGuideStyle="0"/><FaceNames><FaceName NameU="Arial"/></FaceNames><StyleSheets><StyleSheet ID="0" NameU="Normal" Name="Normal">' + Rt({
    LineColor: "#617997",
    LineWeight: Be(2),
    LinePattern: 1,
    FillForegnd: "#ffffff",
    FillPattern: 1,
    ShdwPattern: 0
  }) + "</StyleSheet></StyleSheets><DocumentSheet" + xs + "/></VisioDocument>";
}
function z$(e, t) {
  return '<Page ID="' + t + '" Name="' + wt(e.name) + '" NameU="Page-' + (t + 1) + '" ViewScale="-1" ViewCenterX="' + Be(e.width / 2) + '" ViewCenterY="' + Be(e.height / 2) + '"><PageSheet' + xs + ">" + Rt({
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
function S$(e, t) {
  const n = {
    page: e,
    images: t,
    connections: /* @__PURE__ */ new Map(),
    links: [],
    nodes: new Map(e.shapes.map((r) => [r.id, r])),
    indices: new Map(e.shapes.map((r, c) => [r.id, c + 1])),
    nextId: e.shapes.length + e.connectors.length + 1
  }, o = e.connectors.map((r, c) => M$(r, e.shapes.length + c + 1, n));
  n.ports = new Map(
    [...n.connections].map(([r, c]) => [r, '<Section N="Connection">' + c.join("") + "</Section>"])
  );
  const s = (r) => k$(r, n.indices.get(r.id), n), a = e.shapes.filter(qt).map(s), i = e.shapes.filter((r) => !qt(r)).map(s);
  return Ea + "<PageContents" + Hc + "><Shapes>" + a.join("") + i.join("") + o.join("") + "</Shapes>" + (n.links.length ? "<Connects>" + n.links.join("") + "</Connects>" : "") + "</PageContents>";
}
class n0 extends Error {
}
function Ou() {
  throw new n0(f("Deze Visio-tekening is te groot. Exporteer als GraphML of splits het diagram."));
}
function E$(e, t = /* @__PURE__ */ new Map()) {
  jo(e);
  const n = {};
  let o = ze.expanded;
  function s(r, c) {
    const d = typeof c == "string" ? Ol(c) : c;
    o -= d.length, (d.length > ze.source || o < 0 || typeof c == "string" && (c.match(/</g)?.length || 0) > 16e4) && Ou(), n[r] = d;
  }
  s("[Content_Types].xml", _$(e)), s("_rels/.rels", Ba([[1, Kr + "/document", "visio/document.xml"]])), s("visio/document.xml", C$()), s("visio/_rels/document.xml.rels", Ba([[1, Kr + "/pages", "pages/pages.xml"]])), s("visio/pages/pages.xml", Ea + "<Pages" + Hc + ">" + e.map(z$).join("") + "</Pages>"), s(
    "visio/pages/_rels/pages.xml.rels",
    Ba(e.map((r, c) => [c + 1, Kr + "/page", "page" + (c + 1) + ".xml"]))
  );
  const a = /* @__PURE__ */ new Map();
  for (const [r, c] of t) {
    const d = a.size + 1;
    s("visio/media/icon" + d + ".png", c), a.set(r, d);
  }
  e.forEach((r, c) => {
    const d = "page" + (c + 1) + ".xml";
    s("visio/pages/" + d, S$(r, a));
    const u = new Set(r.shapes.map((h) => a.get(Zc(h))).filter(Boolean));
    u.size && s(
      "visio/pages/_rels/" + d + ".rels",
      Ba([...u].map((h) => [h, e0 + "/image", "../media/icon" + h + ".png"]))
    );
  });
  const i = xx(n, { level: 4 });
  return i.length > ze.source && Ou(), i;
}
function o0(e) {
  return `strokeColor=${e.stroke};strokeWidth=${e.strokeWidth};dashed=${Number(e.dashed)};html=0;`;
}
function O$(e) {
  const t = m2(e.icon), n = e.detail ? "osDetail=1;" : "";
  if (!t) return n;
  if (e.type === "symbol") return n + "osIcon=" + e.icon + ";image=" + t + ";";
  const o = e.type === "zone" ? 30 : 46, s = e.type === "zone" ? "top" : "middle";
  return n + "shape=label;imageAlign=left;imageVerticalAlign=" + s + ";imageWidth=" + o + ";imageHeight=" + o + ";spacingLeft=" + (o + 12) + ";osIcon=" + e.icon + ";image=" + t + ";";
}
function j$(e) {
  const { id: t, label: n, type: o, fill: s, color: a, fontSize: i, bold: r, x: c, y: d, w: u, h } = e, p = e.detail ? n + `
` + e.detail : n, m = Dt.get(o).style + ";whiteSpace=wrap;" + o0(e) + O$(e) + `fillColor=${s};fontColor=${a};fontSize=${i};fontStyle=${Number(r)};`;
  return `<mxCell id="${wt(t)}" value="${wt(p)}" style="${m}" vertex="1" parent="1"><mxGeometry x="${c}" y="${d}" width="${u}" height="${h}" as="geometry"/></mxCell>`;
}
function A$(e) {
  const { id: t, label: n, from: o, to: s, route: a, arrows: i } = e, r = (a === "orthogonal" ? "edgeStyle=orthogonalEdgeStyle;" : "noEdgeStyle=1;") + `startArrow=${i === "both" ? "block" : "none"};endArrow=${i === "none" ? "none" : "block"};` + o0(e);
  return `<mxCell id="${wt(t)}" value="${wt(n)}" style="${r}" edge="1" parent="1" source="${wt(o)}" target="${wt(s)}">` + (e.bendX == null ? '<mxGeometry relative="1" as="geometry"/>' : '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="' + e.bendX + '" y="' + e.bendY + '"/></Array></mxGeometry>') + "</mxCell>";
}
function L$(e) {
  return `<diagram id="${wt(e.id)}" name="${wt(e.name)}"><mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="${e.width}" pageHeight="${e.height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` + e.shapes.map(j$).join("") + e.connectors.map(A$).join("") + "</root></mxGraphModel></diagram>";
}
function T$(e) {
  return '<mxfile host="OneSpace" compressed="false">' + e.map(L$).join("") + "</mxfile>";
}
function s0(e) {
  return new Blob([Kf(e)], { type: "application/graphml+xml;charset=utf-8" });
}
function a0(e, t = !0, n = 1) {
  const o = document.createElement("div"), { width: s, height: a } = e, i = Jt(
    "svg",
    {
      width: Math.round(s * n),
      height: Math.round(a * n),
      viewBox: `0 0 ${s} ${a}`,
      role: "img",
      content: t ? T$([e]) : null
    },
    [
      Jt("title", e.name),
      h2(e) ? Jt("metadata", dc) : null,
      Jt("rect", { width: s, height: a, fill: "#fff" }),
      Jt(Zi, { page: e })
    ]
  );
  ri(i, o);
  const r = new XMLSerializer().serializeToString(o.firstElementChild);
  return ri(null, o), new Blob([r], { type: "image/svg+xml" });
}
function P$(e) {
  const t = new TextEncoder().encode("tEXtCopyright\0" + dc), n = new Uint8Array(t.length + 8), o = new DataView(n.buffer);
  o.setUint32(0, t.length - 4), n.set(t, 4);
  let s = -1;
  for (const a of t) {
    s ^= a;
    for (let i = 0; i < 8; i++) s = s >>> 1 ^ (s & 1 ? 3988292384 : 0);
  }
  return o.setUint32(t.length + 4, ~s), new Blob([e.slice(0, 33), n, e.slice(33)], { type: "image/png" });
}
async function i0(e, t, n, o) {
  const s = URL.createObjectURL(e);
  try {
    const a = new Image();
    await new Promise((c, d) => {
      a.onload = c, a.onerror = d, a.src = s;
    });
    const i = document.createElement("canvas");
    i.width = Math.round(t), i.height = Math.round(n), i.getContext("2d").drawImage(a, 0, 0, i.width, i.height);
    const r = await new Promise((c) => i.toBlob(c, "image/png"));
    if (!r) throw Error(f("De afbeelding kan niet worden geëxporteerd."));
    return o ? P$(r) : r;
  } finally {
    URL.revokeObjectURL(s);
  }
}
function I$(e) {
  const t = Math.min(2, 4096 / e.width, 4096 / e.height);
  return i0(a0(e, !1, t), e.width * t, e.height * t, h2(e));
}
async function D$(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const o of n.shapes) {
      if (!ft.has(o.icon)) continue;
      const s = Zc(o);
      if (t.has(s)) continue;
      const a = new Blob([v2(o.icon, o.type !== "system", 144)], { type: "image/svg+xml" }), i = await i0(a, 144, 144, ft.get(o.icon).brand);
      t.set(s, new Uint8Array(await i.arrayBuffer()));
    }
  return new Blob([E$(e, t)], { type: "application/vnd.ms-visio.drawing" });
}
async function R$(e, t, n) {
  const o = e.page, s = t.replace(/\.(?:diagram\.svg|drawio(?:\.svg)?|xml|vsdx|graphml)$/i, "").replace(/[/\\]/g, "-") || "Diagram", a = n === "svg" ? "diagram.svg" : n, r = await {
    graphml: () => s0(e.pages),
    vsdx: () => D$(e.pages),
    svg: () => a0(o),
    png: () => I$(o)
  }[n](), c = document.createElement("a");
  c.download = s + "." + a, c.href = URL.createObjectURL(r), c.click(), setTimeout(() => URL.revokeObjectURL(c.href), 3e4);
}
const ut = () => {
  throw Error(f("Ongeldige diagramopdracht of selectie."));
}, Dn = (e, t) => (n) => Number.isInteger(n) && n >= e && n <= t, _i = (e) => (t) => typeof t == "string" && t.length <= e && vs(t) === t, Tl = (e) => typeof e == "string" && _n.test(e), r0 = (e) => typeof e == "boolean", ju = (e) => Array.isArray(e) && e.length <= ze.perPage && e.every(bn) && new Set(e).size === e.length, l0 = {
  label: _i(ze.label),
  stroke: Tl,
  strokeWidth: Dn(1, 8),
  dashed: r0
}, Au = {
  ...l0,
  type: (e) => Dt.has(e),
  icon: (e) => e === "" || ft.has(e),
  detail: (e) => _i(120)(e) && !e.includes(`
`),
  x: Dn(0, ze.side),
  y: Dn(0, ze.side),
  w: Dn(Rn, ze.side),
  h: Dn(Rn, ze.side),
  fill: (e) => e === "none" || Tl(e),
  color: Tl,
  fontSize: Dn(8, 48),
  bold: r0
}, Lu = {
  ...l0,
  bendX: (e) => e === null || Dn(0, ze.side)(e),
  bendY: (e) => e === null || Dn(0, ze.side)(e),
  from: bn,
  to: bn,
  route: (e) => ["orthogonal", "straight"].includes(e),
  arrows: (e) => ["none", "end", "both"].includes(e)
}, Gr = {
  read: { offset: Dn(0, ze.perPage) },
  openPage: { id: bn },
  select: { ids: ju },
  addShape: Au,
  addConnector: Lu,
  updateShape: { id: bn, ...Au },
  updateConnector: { id: bn, ...Lu },
  deleteSelection: { ids: ju },
  undo: {},
  redo: {},
  addPage: { name: _i(100) },
  template: { name: _i(30) }
};
function N$(e, t) {
  (!Object.hasOwn(Gr, e) || !t || typeof t != "object" || Array.isArray(t)) && ut(), [Object.prototype, null].includes(Object.getPrototypeOf(t)) || ut();
  for (const [n, o] of Object.entries(t))
    (!Object.hasOwn(Gr[e], n) || !Gr[e][n](o)) && ut();
}
function B$(e, t) {
  (e.x + e.w > t.width || e.y + e.h > t.height) && ut();
}
function c0({ type: e, icon: t, detail: n }) {
  (t && !co(e) || n && !ps(e)) && ut(), e === "symbol" && t === "" && ut();
}
function V$(e, t) {
  t.type || ut(), c0(t);
  const n = { ...t };
  t.icon && t.label == null && (n.label = ft.get(t.icon).name);
  const o = Dt.get(t.type);
  return (t.w > e.page.width || t.h > e.page.height) && ut(), t.x != null && t.x + (t.w || o.w || 150) > e.page.width && ut(), t.y != null && t.y + (t.h || o.h || 70) > e.page.height && ut(), e.addShape(n.type, n);
}
function u0(e, t) {
  (e.bendX == null != (e.bendY == null) || e.bendX > t.width || e.bendY > t.height) && ut();
}
function Tu(e, { id: t, ...n }, o) {
  const s = e.page, a = (o ? s.shapes : s.connectors).find((r) => r.id === t);
  (!a || !Object.keys(n).length) && ut(), o && n.type && n.type !== a.type && (co(n.type) || (n.icon ??= ""), ps(n.type) || (n.detail ??= ""), n.type === "symbol" && !a.icon && (n.icon ??= "server"));
  const i = { ...a, ...n };
  if (o)
    B$(i, s), c0(i);
  else {
    u0(i, s);
    const r = new Set(s.shapes.map((c) => c.id));
    (i.from === i.to || !r.has(i.from) || !r.has(i.to)) && ut();
  }
  return e.update(n, [t]);
}
function F$(e, t, n) {
  switch (t) {
    case "addPage":
      return n.name?.trim() || ut(), e.addPage(n.name.trim());
    case "template":
      return e.template(n.name);
    case "addShape":
      return V$(e, n);
    case "addConnector":
      return u0(n, e.page), e.connect(n.from, n.to, n);
    case "updateShape":
      return Tu(e, n, !0);
    case "updateConnector":
      return Tu(e, n, !1);
    case "deleteSelection": {
      const o = new Set(e.selection);
      return (!n.ids?.length || n.ids.length !== o.size || n.ids.some((s) => !o.has(s))) && ut(), e.remove();
    }
    case "undo":
    case "redo":
      return e.history(t === "redo");
    default:
      ut();
  }
}
function Yc(e, t = 0, n = null) {
  if (!e.ready) return { ready: !1 };
  const { id: o, name: s, width: a, height: i, shapes: r, connectors: c } = e.page, d = n ? e.selection.filter((m) => n.ids.has(m)) : e.selection, u = new Set(d), p = en(e.page).filter((m) => !n || n.ids.has(m.id)).sort((m, v) => Number(u.has(v.id)) - Number(u.has(m.id))).slice(t, t + 40);
  return {
    ready: !0,
    readOnly: !e.editable,
    page: { id: o, name: s, width: a, height: i },
    pages: e.pages.filter((m) => !n || n.pages.has(m.id)).map(({ id: m, name: v }) => ({ id: m, name: v })),
    shapeCount: r.length,
    connectorCount: c.length,
    selection: d.slice(0, 40),
    selectionCount: d.length,
    items: p.map((m) => ({
      ...m,
      label: m.label.slice(0, 160).toWellFormed(),
      labelTruncated: m.label.length > 160
    })),
    offset: t,
    truncated: t + p.length < r.length + c.length,
    canUndo: e.canUndo,
    canRedo: e.canRedo
  };
}
async function q$(e, t, n = {}) {
  try {
    (!e.ready || typeof t != "string" || !t.startsWith("diagram.")) && ut();
    const o = t.slice(8);
    if (N$(o, n), o === "read") return { ok: !0, ...Yc(e, n.offset) };
    if (o === "openPage")
      e.openPage(n.id) || ut();
    else if (o === "select") {
      const s = new Set(en(e.page).map((a) => a.id));
      (!n.ids || !n.ids.every((a) => s.has(a))) && ut(), e.select([...n.ids]);
    } else {
      if (!e.editable) throw Error(f("Dit diagram is alleen-lezen."));
      F$(e, o, n) || ut();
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
function d0(e) {
  const t = e.getBoundingClientRect(), n = Math.max(0, t.left), o = Math.max(0, t.top), s = Math.min(window.innerWidth, t.right), a = Math.min(window.innerHeight, t.bottom);
  return (i) => {
    const r = i.getBoundingClientRect();
    return Math.max(r.left, n) < Math.min(r.right, s) && Math.max(r.top, o) < Math.min(r.bottom, a);
  };
}
function H$(e, t) {
  const n = /* @__PURE__ */ new Set(), o = t.querySelector(".od-viewport");
  if (!o || t.querySelector(".od-curtain")) return n;
  const s = d0(o);
  for (const a of o.querySelectorAll(".od-sheet [data-item]")) {
    if (!s(a)) continue;
    const i = a.querySelector("text");
    i?.textContent && !s(i) || n.add(a.dataset.item);
  }
  for (const a of e.page.connectors)
    (!n.has(a.from) || !n.has(a.to)) && n.delete(a.id);
  return n;
}
function f0(e, t) {
  return !!(t?.busy || e?.querySelector('.od-inspector :is(input:not([type="search"]),select,textarea):focus:not([readonly]):enabled'));
}
function U$(e, t, n) {
  if (!e.ready || !t?.isConnected || !t.getClientRects().length) return { ready: !1 };
  const o = t.querySelector(".od-tabs");
  if (!o) return { ready: !1 };
  const s = d0(o), a = new Set([...o.querySelectorAll("[data-page]")].filter(s).map((c) => c.dataset.page)), i = f0(t, n), r = i ? /* @__PURE__ */ new Set() : H$(e, t);
  return { ...Yc(e, 0, { ids: r, pages: a }), pending: i };
}
function W$(e, t) {
  const n = /* @__PURE__ */ Le([Hn()]), o = /* @__PURE__ */ K(0), s = /* @__PURE__ */ Le([]), a = U(() => n.value[o.value]), i = U(() => {
    const Y = new Set(s.value);
    return en(a.value).filter((X) => Y.has(X.id));
  }), r = U(() => i.value.length === 1 ? i.value[0] : null), c = /* @__PURE__ */ K(!1), d = U(() => c.value && e.active && !e.readOnly), u = /* @__PURE__ */ Le([]), h = /* @__PURE__ */ Le([]), p = U(() => d.value && !!u.value.length), m = U(() => d.value && !!h.value.length), v = /* @__PURE__ */ K(""), g = /* @__PURE__ */ K("select"), w = /* @__PURE__ */ K(!0);
  let x = n.value, k = "", _ = null, z = 0;
  function S(Y) {
    jo(Y.pages), x = n.value = Y.pages, Y.converted && t("converted"), c.value = !0, t("ready");
  }
  function C() {
    x = n.value, k = "";
  }
  function E(Y) {
    s.value = Y, k = "";
  }
  function B() {
    return { pages: n.value, index: o.value, selection: s.value };
  }
  function D(Y) {
    n.value = Y.pages, o.value = Y.index, E(Y.selection), v.value = "", g.value = "select", t("dirty", n.value !== x);
  }
  function V(Y, X = s.value, A = "", ee = o.value) {
    if (!d.value) return !1;
    try {
      jo(Y);
    } catch (Se) {
      return v.value = Se.message, !1;
    }
    return (!A || k !== A) && (u.value = [...u.value.slice(-59), B()]), h.value = [], D({ pages: Y, index: ee, selection: X }), k = A, !0;
  }
  function F(Y, X, A) {
    return a.value === Y ? !1 : V(n.value.with(o.value, Y), X, A);
  }
  function H(Y = !1) {
    const [X, A] = Y ? [h, u] : [u, h];
    return !d.value || !X.value.length ? !1 : (A.value = [...A.value, B()], D(X.value.at(-1)), X.value = X.value.slice(0, -1), !0);
  }
  function Z(Y) {
    const X = n.value.findIndex((A) => A.id === Y);
    return X < 0 ? !1 : (o.value = X, g.value = "select", E([]), !0);
  }
  function ie(Y) {
    const X = n.value.length + 1, A = Hn($o(n.value, "p"), Y || f("Pagina {number}", { number: X }));
    return V([...n.value, A], [], "", X - 1);
  }
  function le() {
    const Y = f("Kopie van {name}", { name: a.value.name }).slice(0, 100).toWellFormed(), X = { ...a.value, id: $o(n.value, "p"), name: Y };
    return V(n.value.toSpliced(o.value + 1, 0, X), [], "", o.value + 1);
  }
  function L() {
    const Y = Vo(i.value.filter((P) => P.type));
    if (!Y) return !1;
    const X = Math.max(0, Y.x - 20), A = Math.max(0, Y.y - 62), ee = Math.min(a.value.width, Y.x + Y.w + 20) - X, Se = Math.min(a.value.height, Y.y + Y.h + 20) - A, j = ms($o(en(a.value), "s"), "zone", { x: X, y: A, w: ee, h: Se });
    return F({ ...a.value, shapes: [j, ...a.value.shapes] }, [j.id]);
  }
  function O() {
    if (n.value.length === 1) return !1;
    const Y = n.value.filter((X, A) => A !== o.value);
    return V(Y, [], "", Math.min(o.value, Y.length - 1));
  }
  function R(Y, X, A) {
    const ee = v3(a.value, Y, X, A);
    return F({ ...a.value, shapes: [...a.value.shapes, ee] }, [ee.id]);
  }
  function G(Y, X, A) {
    const ee = (j) => a.value.shapes.some((P) => P.id === j);
    if (!ee(Y) || !ee(X) || Y === X) return !1;
    const Se = ga($o(en(a.value), "c"), Y, X, A);
    return F({ ...a.value, connectors: [...a.value.connectors, Se] }, [Se.id]);
  }
  function re(Y, X = s.value, A = "") {
    const ee = ul(a.value, X, Y);
    if (X.length === 1 && (Y.x != null || Y.y != null)) {
      const Se = a.value.shapes.find((j) => j.id === X[0] && qt(j));
      if (Se) return F(w2(a.value, ee, [Se]), X, A);
    }
    return F(ee, X, A);
  }
  function te(Y, X) {
    const A = vs(X).slice(0, 1024).toWellFormed();
    return A !== Y.label && re({ label: A }, [Y.id], "label-" + Y.id);
  }
  function ue(Y = !1) {
    if (!d.value || !s.value.length) return !1;
    const X = K1(a.value, s.value);
    if (Y) {
      const A = new Set(en(X).map((ee) => ee.id));
      if (s.value.some((ee) => !A.has(ee)))
        return v.value = f("Selecteer beide uiteinden van de verbinding om te knippen."), !1;
      if (!F(W1(a.value, [...A]), [])) return !1;
    }
    return X.shapes.length ? (_ = X, z = 0, !0) : !1;
  }
  function he(Y = !1) {
    const X = Y ? K1(a.value, s.value) : _;
    if (!X?.shapes.length) return !1;
    const A = g3(a.value, X, Y ? 30 : 30 * ++z);
    return F(A.page, A.selection);
  }
  function xe() {
    return !!s.value.length && F(W1(a.value, s.value), []);
  }
  function _e(Y) {
    if (!i.value.some((A) => A.type)) return !1;
    const X = b2(a.value, cc(a.value, s.value), Y, !1);
    return F(X.page, s.value, "nudge");
  }
  return Yl({
    pages: n,
    index: o,
    page: a,
    selection: s,
    selected: i,
    single: r,
    ready: c,
    editable: d,
    notice: v,
    tool: g,
    grid: w,
    canUndo: p,
    canRedo: m,
    initialize: S,
    saved: C,
    select: E,
    replace: F,
    history: H,
    openPage: Z,
    addPage: ie,
    removePage: O,
    duplicatePage: le,
    frame: L,
    addShape: R,
    connect: G,
    update: re,
    label: te,
    copy: () => ue(),
    cut: () => ue(!0),
    paste: he,
    remove: xe,
    nudge: _e,
    arrange: (Y) => F(S3(a.value, s.value, Y)),
    template: (Y) => F(hc(a.value, Y), [])
  });
}
function K$(e, t) {
  const n = t.shiftKey ? 10 : 1, o = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
  if (!Object.hasOwn(o, t.key) || !e.selected.some((i) => i.type)) return !1;
  const [s, a] = o[t.key];
  return e.nudge({ x: s, y: a }), !0;
}
function G$(e, t, n) {
  const o = {
    a: () => e.select(en(e.page).map((s) => s.id)),
    d: () => e.paste(!0),
    c: () => e.copy(),
    x: () => e.cut(),
    v: () => e.paste(),
    y: () => e.history(!0),
    z: () => e.history(t.shiftKey)
  };
  Object.hasOwn(o, n) && (!e.editable && n !== "a" || (o[n](), t.preventDefault()));
}
function X$(e, t, n, o) {
  if (!e.editable) return !1;
  if (o === "c") e.tool = "connect";
  else if (o === "v") e.tool = "select";
  else if (e.tool === "connect")
    if (o.startsWith("arrow")) t.browse(o === "arrowleft" || o === "arrowup" ? -1 : 1);
    else if (o === "enter" && !n.repeat) t.confirmShape();
    else return !1;
  else if (o === "enter" || o === "f2")
    n.repeat || t.edit();
  else if (o === "delete" || o === "backspace") e.remove();
  else return K$(e, n);
  return !0;
}
function Z$(e, t, n) {
  if (n.defaultPrevented || n.isComposing || n.target.closest("input,textarea,select,[contenteditable]"))
    return;
  const o = n.key.toLowerCase();
  if (o === "escape") {
    t.cancel(), e.tool !== "connect" && e.select([]), e.tool = "select";
    return;
  }
  if (!n.altKey) {
    if (n.ctrlKey || n.metaKey) {
      G$(e, n, o);
      return;
    }
    if (!n.target.closest("button")) {
      if (o === "[" || o === "]") t.browse(o === "[" ? -1 : 1);
      else if (o === "0") t.fit();
      else if (o === "+" || o === "=") t.zoomBy(1.2);
      else if (o === "-") t.zoomBy(1 / 1.2);
      else if (!X$(e, t, n, o)) return;
      n.preventDefault();
    }
  }
}
const Y$ = ["aria-label"], J$ = { class: "od-body" }, Q$ = ["aria-label"], eM = { class: "od-stage" }, tM = {
  key: 1,
  class: "od-notice",
  role: "alert"
}, nM = ["aria-label"], oM = ["data-page", "aria-current", "title", "onClick"], sM = ["aria-live", "title"], aM = {
  key: 0,
  class: "od-sr"
}, iM = {
  key: 0,
  class: "od-connect-keys",
  "aria-hidden": "true"
}, rM = { class: "od-zoom" }, lM = {
  key: 1,
  role: "status",
  class: "od-loading"
}, cM = /* @__PURE__ */ Object.assign({ name: "DiagramEditor" }, {
  __name: "Diagrams",
  props: {
    active: Boolean,
    source: { type: Blob, default: null },
    filename: { type: String, default: "Diagram.graphml" },
    readOnly: Boolean
  },
  emits: ["ready", "error", "dirty", "converted"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, a = W$(o, s), i = /* @__PURE__ */ K(null), r = /* @__PURE__ */ K(null), c = /* @__PURE__ */ K(!0), d = /* @__PURE__ */ K(!0), u = /* @__PURE__ */ K(!1), h = /* @__PURE__ */ K(!1), p = /* @__PURE__ */ K(""), m = /* @__PURE__ */ K(""), v = U(
      () => a.editable && !a.page.shapes.length && p.value !== a.page.id
    ), g = U(() => a.editable && a.tool === "connect");
    function w(O) {
      return O.label.trim().replace(/\s+/g, " ") || Dt.get(O.type).name;
    }
    function x(O) {
      if (O.type) {
        const G = Dt.get(O.type).name, re = w(O);
        return re === G ? G : re + " · " + G;
      }
      const R = (G) => w(a.page.shapes.find((re) => re.id === G));
      return f("Verbinding") + " · " + k2(O, R);
    }
    const k = U(() => {
      const O = g.value ? r.value?.candidate : a.single;
      if (!O) return "";
      const { shapes: R, connectors: G } = a.page, re = O.type ? R.indexOf(O) : R.length + G.indexOf(O);
      return f("Object {index} van {total}", {
        index: re + 1,
        total: R.length + (g.value ? 0 : G.length)
      });
    }), _ = U(() => {
      if (g.value) {
        if (a.page.shapes.length < 2) return f("Je hebt minstens twee vormen nodig.");
        const O = a.single?.type && w(a.single), R = r.value?.candidate, G = f(O ? "Kies een doelvorm" : "Kies een beginvorm");
        return [R ? w(R) : G, O && f("Van") + " " + O].filter(Boolean).join(" · ");
      }
      return a.single ? f("{name} geselecteerd", { name: x(a.single) }) : a.selection.length ? f("{number} geselecteerd", { number: a.selection.length }) : f("{shapes} vormen · {links} verbindingen", {
        shapes: a.page.shapes.length,
        links: a.page.connectors.length
      });
    });
    let z, S = !1, C = "";
    function E(O) {
      if (O < 1) return;
      const R = O < 760 ? "narrow" : O < 1110 ? "medium" : "wide";
      R !== C && (C = R, u.value = C === "narrow", c.value = !u.value, d.value = C === "wide");
    }
    function B() {
      c.value = !c.value, c.value && C !== "wide" && (d.value = !1);
    }
    function D() {
      d.value = !d.value, d.value && C !== "wide" && (c.value = !1);
    }
    function V() {
      c.value = d.value = !1;
    }
    function F() {
      u.value && V(), r.value?.focus();
    }
    function H() {
      r.value?.cancel(), a.tool = "select", F();
    }
    function Z(O, R) {
      const G = ft.has(R) ? { icon: R, label: ft.get(R).name } : {};
      a.addShape(O, G, r.value?.center()), F();
    }
    function ie(O) {
      O ? a.template(O) : p.value = a.page.id, F();
    }
    async function le(O) {
      try {
        await R$(a, o.filename, O);
      } catch (R) {
        a.notice = R instanceof n0 ? R.message : f("Het diagram kan niet worden geëxporteerd.");
      }
    }
    function L(O) {
      !o.active || !r.value || (u.value && O.key === "Escape" && V(), Z$(a, r.value, O));
    }
    return be(
      () => o.active,
      (O) => {
        O || r.value?.cancel();
      }
    ), be(
      () => a.page.id,
      async () => {
        await pt(), i.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    ), lt(async () => {
      z = new ResizeObserver(([O]) => E(O.contentRect.width)), z.observe(i.value), E(i.value.clientWidth);
      try {
        const O = await h$(o.source, o.filename);
        S || a.initialize(O);
      } catch (O) {
        if (S) return;
        m.value = O instanceof Eo ? O.message : f("Kan dit diagram niet openen. Controleer het bestandsformaat, de grootte en de inhoud."), s("error", m.value);
      }
    }), nt(() => {
      S = !0, z?.disconnect();
    }), t({
      async serialize() {
        if (!a.ready) throw Error(f("Het diagram is nog niet klaar."));
        return s0(a.pages);
      },
      saved: a.saved,
      context: () => o.active ? Yc(a) : { ready: !1 },
      visibleContext: () => o.active ? U$(a, i.value, r.value) : { ready: !1 },
      async execute(O, R) {
        return o.active ? f0(i.value, r.value) ? { ok: !1, error: f("Rond de huidige bewerking eerst af.") } : q$(a, O, R) : { ok: !1, error: f("Dit diagram is niet actief.") };
      }
    }), (O, R) => (y(), $("section", {
      ref_key: "root",
      ref: i,
      class: "os-diagrams",
      "aria-label": l(f)("Diagrameditor"),
      onKeydown: L,
      onFocusin: R[10] || (R[10] = (G) => h.value = G.target.matches("input,textarea")),
      onFocusout: R[11] || (R[11] = (G) => h.value = !1)
    }, [
      l(a).ready ? (y(), $(J, { key: 0 }, [
        N(qb, {
          editor: l(a),
          shelf: c.value,
          panel: d.value,
          onShelf: B,
          onPanel: D,
          onFocus: F,
          onDownload: le,
          onFit: R[0] || (R[0] = (G) => r.value?.fit())
        }, null, 8, ["editor", "shelf", "panel"]),
        b("div", J$, [
          u.value && (c.value && l(a).editable || d.value) ? (y(), $("button", {
            key: 0,
            class: "od-curtain",
            "aria-label": l(f)("Zijpanelen sluiten"),
            onClick: V
          }, null, 8, Q$)) : T("", !0),
          c.value && l(a).editable ? (y(), ae(vw, {
            key: 1,
            editor: l(a),
            onInsert: Z,
            onClose: R[1] || (R[1] = (G) => c.value = !1)
          }, null, 8, ["editor"])) : T("", !0),
          b("div", eM, [
            N(Xk, {
              ref_key: "canvas",
              ref: r,
              editor: l(a)
            }, null, 8, ["editor"]),
            v.value ? (y(), ae(nx, {
              key: 0,
              onChoose: ie,
              onDismiss: R[2] || (R[2] = (G) => ie())
            })) : T("", !0),
            l(a).notice ? (y(), $("div", tM, [
              ce(M(l(a).notice), 1),
              N(Ge, {
                icon: l(kt),
                name: l(f)("Sluiten"),
                onClick: R[3] || (R[3] = (G) => l(a).notice = "")
              }, null, 8, ["icon", "name"])
            ])) : T("", !0)
          ]),
          d.value ? (y(), ae(_k, {
            key: 2,
            editor: l(a),
            onClose: R[4] || (R[4] = (G) => d.value = !1)
          }, null, 8, ["editor"])) : T("", !0)
        ]),
        b("div", {
          class: Ye(["od-foot", { "od-connecting": g.value }])
        }, [
          b("div", {
            class: "od-tabs",
            role: "group",
            "aria-label": l(f)("Pagina’s")
          }, [
            (y(!0), $(J, null, me(l(a).pages, (G) => (y(), $("button", {
              key: G.id,
              "data-page": G.id,
              "aria-current": G.id === l(a).page.id ? "page" : null,
              title: G.name,
              onClick: (re) => l(a).openPage(G.id)
            }, [
              b("span", null, M(G.name), 1)
            ], 8, oM))), 128))
          ], 8, nM),
          l(a).editable ? (y(), ae(Ge, {
            key: 0,
            class: "od-add-page",
            icon: l(Un),
            name: l(f)("Pagina toevoegen"),
            onClick: R[5] || (R[5] = (G) => l(a).addPage())
          }, null, 8, ["icon", "name"])) : T("", !0),
          b("div", {
            class: "od-summary",
            role: "status",
            "aria-live": h.value ? "off" : "polite",
            "aria-atomic": "true",
            title: _.value
          }, [
            ce(M(_.value), 1),
            k.value ? (y(), $("span", aM, " · " + M(k.value), 1)) : T("", !0)
          ], 8, sM),
          g.value ? (y(), $(J, { key: 1 }, [
            l(a).page.shapes.length >= 2 ? (y(), $("span", iM, "← → · " + M(l(f)("Enter")), 1)) : T("", !0),
            N(Ge, {
              icon: l(kt),
              name: l(f)("Annuleren"),
              onClick: H
            }, null, 8, ["icon", "name"])
          ], 64)) : T("", !0),
          b("div", rM, [
            l(a).selected.some((G) => G.type) ? (y(), ae(Ge, {
              key: 0,
              icon: l(Ac),
              name: l(f)("Inzoomen op selectie"),
              onClick: R[6] || (R[6] = (G) => r.value.zoomSelection())
            }, null, 8, ["icon", "name"])) : T("", !0),
            N(Ge, {
              icon: l(oa),
              class: "od-zoom-step",
              name: l(f)("Uitzoomen"),
              disabled: r.value?.zoom <= 0.02,
              onClick: R[7] || (R[7] = (G) => r.value.zoomBy(1 / 1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            b("output", null, M(Math.round((r.value?.zoom || 1) * 100)) + "%", 1),
            N(Ge, {
              class: "od-zoom-step",
              icon: l(Un),
              name: l(f)("Inzoomen"),
              disabled: r.value?.zoom >= 4,
              onClick: R[8] || (R[8] = (G) => r.value.zoomBy(1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            N(Ge, {
              icon: l(G2),
              name: l(f)("Pagina passend maken"),
              "aria-pressed": r.value?.fitted,
              onClick: R[9] || (R[9] = (G) => r.value.fit())
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 2)
      ], 64)) : (y(), $("p", lM, M(m.value || l(f)("Diagram laden…")), 1))
    ], 40, Y$));
  }
}), Te = (e, t, n) => Math.min(n, Math.max(t, e));
function Jc({ width: e, height: t }) {
  return { x: 0, y: 0, width: e, height: t };
}
function vo([e, t, n, o, s, a], [i, r, c, d, u, h]) {
  return [e * i + n * r, t * i + o * r, e * c + n * d, t * c + o * d, e * u + n * h + s, t * u + o * h + a];
}
function qo(e, t) {
  const [n, o, s, a, i, r] = vo(e, t.matrix), c = i + n * t.width + s * t.height, d = r + o * t.width + a * t.height, u = Math.floor(Math.min(i, c)), h = Math.floor(Math.min(r, d));
  return [u, h, Math.ceil(Math.max(i, c)) - u, Math.ceil(Math.max(r, d)) - h];
}
function Ci(e, t, n, o) {
  const s = e.layers.map((a) => ({ ...a, matrix: vo(t, a.matrix) }));
  return { ...e, matrix: vo(t, e.matrix), layers: s, width: n, height: o };
}
function uM(e, t) {
  const { width: n, height: o } = e;
  return t === 180 ? Ci(e, [-1, 0, 0, -1, n, o], n, o) : Ci(e, t === 90 ? [0, 1, -1, 0, o, 0] : [0, -1, 1, 0, 0, n], o, n);
}
function dM(e, t) {
  const { width: n, height: o } = e;
  return Ci(e, t === "horizontal" ? [-1, 0, 0, 1, n, 0] : [1, 0, 0, -1, 0, o], n, o);
}
function $s(e, t, n) {
  return n ? e > t * n ? { width: Math.max(1, Math.round(t * n)), height: t } : { width: e, height: Math.max(1, Math.round(e / n)) } : { width: e, height: t };
}
function h0(e, t) {
  const { width: n, height: o } = $s(e.width, e.height, t);
  return { x: Math.floor((e.width - n) / 2), y: Math.floor((e.height - o) / 2), width: n, height: o };
}
function zi(e, t, n, o) {
  return {
    ...e,
    x: Te(Math.round(e.x + n), 0, t.width - e.width),
    y: Te(Math.round(e.y + o), 0, t.height - e.height)
  };
}
function fM(e, t, n, o, s) {
  if (n === "x" || n === "y")
    return zi(e, t, n === "x" ? o - e.x : 0, n === "y" ? o - e.y : 0);
  const a = t.width - e.x, i = t.height - e.y;
  let r = n === "width" ? Te(o, 1, a) : e.width, c = n === "height" ? Te(o, 1, i) : e.height;
  return s && (n === "width" ? c = i : r = a), { ...e, ...$s(r, c, s) };
}
function hM(e, t, n, o) {
  const s = Te(Math.round(t.x), 0, n.width) - e.x, a = Te(Math.round(t.y), 0, n.height) - e.y, { width: i, height: r } = $s(Math.max(1, Math.abs(s)), Math.max(1, Math.abs(a)), o);
  return zi({ x: e.x, y: e.y, width: i, height: r }, n, s < 0 ? -i : 0, a < 0 ? -r : 0);
}
const Qc = /* @__PURE__ */ new WeakMap(), p0 = /* @__PURE__ */ new WeakMap();
let pM = 0;
function vM(e, t, n, o, s) {
  const a = Object.freeze({ id: ++pM, pixels: e.width * e.height * (s ? 2 : 1) });
  return s && p0.set(a, s), Qc.set(a, e), {
    kind: "patch",
    tile: a,
    effect: n,
    sealed: o,
    matrix: [1, 0, 0, 1, t.x, t.y],
    width: t.width,
    height: t.height
  };
}
function mM(e, t) {
  if (!Qc.has(e.tile)) throw new Error(f("Ongeldige selectie."));
  const n = /* @__PURE__ */ new Set([e.tile]);
  for (const s of t) for (const a of s.layers) a.kind === "patch" && n.add(a.tile);
  let o = 0;
  for (const s of n) o += s.pixels;
  if (o > 16e6) throw new Error(f("Bewaar een kopie en open deze opnieuw om meer gebieden te retoucheren."));
  return e;
}
function gM(e, t, n) {
  const [o, s, a, i] = qo(t, n), [r, c, d, u] = e;
  return [
    Math.sign(r) * a / n.width,
    Math.sign(c) * i / n.width,
    Math.sign(d) * a / n.height,
    Math.sign(u) * i / n.height,
    r + d < 0 ? o + a : o,
    c + u < 0 ? s + i : s
  ];
}
function e1(e, t, n) {
  for (const o of t.layers) {
    if (o.kind !== "patch") continue;
    const s = Qc.get(o.tile);
    if (!s) throw new Error(f("Ongeldige selectie."));
    const a = vo(n, o.matrix);
    e.setTransform(...o.sealed ? gM(a, n, o) : a), o.sealed && (o.coversCaptions ? (e.fillStyle = "#000", e.fillRect(0, 0, o.width, o.height)) : e.clearRect(0, 0, o.width, o.height));
    const i = p0.get(o.tile);
    i && (e.globalCompositeOperation = "destination-out", e.drawImage(i, 0, 0, o.width, o.height), e.globalCompositeOperation = "lighter"), o.effect === "erase" && (e.globalCompositeOperation = "destination-out"), o.effect === "keep" && (e.globalCompositeOperation = "destination-in"), (o.effect === "blur" || o.effect === "mosaic") && (e.globalCompositeOperation = "source-atop"), e.drawImage(s, 0, 0, o.width, o.height), e.globalCompositeOperation = "source-over";
  }
}
function v0(e, t, n) {
  const o = n ? e.layers.slice(0, -1) : e.layers;
  if (n && (e.layers.at(-1)?.kind !== "mask" || !t.sealed)) throw new Error(f("Ongeldige selectie."));
  return { ...e, layers: [...o, t] };
}
const t1 = { exposure: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0 }, Pl = ["original", "vivid", "warm", "cool", "mono", "fade"], Si = 80, m0 = 120, yM = 60;
function bM({ width: e, height: t }) {
  return { width: e, height: t, matrix: [1, 0, 0, 1, 0, 0], adjustments: { ...t1 }, filter: "original", layers: [] };
}
function Bo(e) {
  return e.filter !== "original" || Object.values(e.adjustments).some(Boolean);
}
function Vt(e) {
  if (!e) throw new Error(f("Ongeldige fotobewerking. Controleer de waarden en afmetingen."));
}
function Nn(e, t, n) {
  return Number.isInteger(e) && e >= t && e <= n;
}
function ts(e, t, n = []) {
  Vt(t.every((o) => Object.hasOwn(e, o))), Vt(Object.keys(e).every((o) => t.includes(o) || n.includes(o)));
}
function Il(e, t) {
  ts(t, ["x", "y", "width", "height"]);
  const { x: n, y: o, width: s, height: a } = t;
  return Vt(Nn(s, 1, e.width) && Nn(a, 1, e.height)), Vt(Nn(n, 0, e.width - s) && Nn(o, 0, e.height - a)), { x: n, y: o, width: s, height: a };
}
function g0(e, t) {
  if (e.layers.length >= Si)
    throw new Error(f("Je kunt maximaal {count} bewerkingen toevoegen.", { count: Si }));
  return { ...e, layers: [...e.layers, t] };
}
function y0(e, t) {
  ts(t, ["x", "y", "text", "size"], ["color", "opacity"]);
  const { x: n, y: o, text: s, size: a, color: i = "#ffffff", opacity: r = 100 } = t;
  return Vt(typeof s == "string" && s.length <= m0 && s.trim()), Vt(!/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(s)), Vt(Nn(a, 1, Math.min(e.height, 2048)) && Nn(r, 1, 100)), Vt(Nn(n, 0, e.width - 1) && Nn(o, 0, e.height - a)), Vt(i === "#ffffff" || i === "#000000"), g0(e, {
    kind: "text",
    text: s,
    size: a,
    color: i,
    opacity: r,
    maxWidth: e.width - n,
    matrix: [1, 0, 0, 1, n, o]
  });
}
function n1({ x: e, y: t, width: n, height: o }) {
  return { kind: "mask", width: n, height: o, matrix: [1, 0, 0, 1, e, t] };
}
function wM(e, t, n) {
  switch (t) {
    case "photo.adjust": {
      const o = Object.keys(n);
      return Vt(o.length && o.every((s) => Object.hasOwn(t1, s) && Nn(n[s], -100, 100))), { ...e, adjustments: { ...e.adjustments, ...n } };
    }
    case "photo.filter":
      return ts(n, ["name"]), Vt(Pl.includes(n.name)), { ...e, filter: n.name };
    case "photo.rotate":
      return ts(n, ["degrees"]), Vt([-90, 90, 180].includes(n.degrees)), uM(e, n.degrees);
    case "photo.flip":
      return ts(n, ["axis"]), Vt(["horizontal", "vertical"].includes(n.axis)), dM(e, n.axis);
    case "photo.crop": {
      const { x: o, y: s, width: a, height: i } = Il(e, n);
      return Ci(e, [1, 0, 0, 1, -o, -s], a, i);
    }
    case "photo.redact":
      return g0(e, n1(Il(e, n)));
    case "photo.text":
      return y0(e, n);
    default:
      throw new Error(f("Onbekende fotobewerking."));
  }
}
function Va(e, t) {
  return e === t || JSON.stringify(e) === JSON.stringify(t);
}
function kM(e) {
  const t = bM(e);
  let n = t, o = t, s = null;
  const a = [], i = [], r = () => {
    s = null;
  }, c = () => {
    r(), o = n;
  };
  function d(m, v = {}, g = null) {
    if (Vt(v && typeof v == "object" && [Object.prototype, null].includes(Object.getPrototypeOf(v))), ["photo.undo", "photo.redo", "photo.reset"].includes(m) && ts(v, []), m === "photo.undo" || m === "photo.redo") {
      r();
      const [x, k] = m === "photo.undo" ? [a, i] : [i, a];
      return x.length ? (k.push(n), n = x.pop(), !0) : !1;
    }
    const w = m === "photo.reset" ? t : wM(n, m, v);
    return h(w, g);
  }
  function u(m, v = !1) {
    if (!v && n.layers.length >= Si)
      throw new Error(f("Je kunt maximaal {count} bewerkingen toevoegen.", { count: Si }));
    return mM(m, [n, o, ...a]), h(v0(n, m, v), null);
  }
  function h(m, v) {
    return Va(n, m) ? !1 : ((!v || v !== s) && (a.push(n), a.length > yM && a.shift()), s = v, n = m, i.length = 0, v && Va(n, a.at(-1)) && (a.pop(), r()), !0);
  }
  function p() {
    return {
      canUndo: !!a.length,
      canRedo: !!i.length,
      changed: !Va(n, t),
      dirty: !Va(n, o)
    };
  }
  return {
    commit: d,
    patch: u,
    saved: c,
    status: p,
    end: r,
    get current() {
      return n;
    }
  };
}
const b0 = 32 * 1024 * 1024, xM = 24e6, Pu = 8192, o1 = 16384;
function Xe(e) {
  if (!e) throw new Error(f("Kies een geldige JPEG-, PNG- of WebP-afbeelding."));
}
function Dl(e) {
  if (!e) throw new Error(f("Animaties worden niet ondersteund. Kies een stilstaande foto."));
}
function la(e, t) {
  if (Xe(e > 0 && t > 0), e > Pu || t > Pu || e * t > xM)
    throw new Error(f("Gebruik een foto van maximaal 24 megapixel en maximaal 8192 pixels per zijde."));
  return { width: e, height: t };
}
function ca(e, t) {
  return String.fromCharCode(
    e.getUint8(t),
    e.getUint8(t + 1),
    e.getUint8(t + 2),
    e.getUint8(t + 3)
  );
}
function $M(e) {
  Xe(e.getUint32(4) === 218765834 && e.getUint32(8) === 13 && ca(e, 12) === "IHDR");
  const t = la(e.getUint32(16), e.getUint32(20));
  let n = 33, o = !1;
  for (let s = 0; s < o1 && n + 12 <= e.byteLength; s++) {
    const a = e.getUint32(n), i = ca(e, n + 4);
    if (n += a + 12, Xe(n <= e.byteLength && i !== "IHDR"), Dl(!["acTL", "fcTL", "fdAT"].includes(i)), i === "IDAT" && (o = !0), i === "IEND")
      return Xe(o && !a && n === e.byteLength), t;
  }
  Xe(!1);
}
function MM(e, t) {
  for (let n = t; n + 1 < e.length; n++) {
    if (e[n] !== 255) continue;
    const o = e[n + 1];
    if (o !== 255) {
      if (o !== 0 && (o < 208 || o > 215)) return n;
      n++;
    }
  }
  Xe(!1);
}
function _M(e) {
  const t = new Uint8Array(e.buffer);
  let n = 2, o, s = !1;
  for (let a = 0; a < o1 && n + 2 <= e.byteLength; a++) {
    for (Xe(e.getUint8(n++) === 255); n < e.byteLength && e.getUint8(n) === 255; ) n++;
    Xe(n < e.byteLength);
    const i = e.getUint8(n++);
    if (i === 217)
      return Xe(s && o), o;
    Xe(n + 2 <= e.byteLength && i !== 216);
    const r = e.getUint16(n);
    if (Xe(r >= 2 && n + r <= e.byteLength), i >= 192 && i <= 195 && (Xe(!o && r >= 8), o = la(e.getUint16(n + 5), e.getUint16(n + 3)), Xe(r === 8 + 3 * e.getUint8(n + 7) && r > 8)), i === 218) {
      Xe(o && r >= 8 && r === 6 + 2 * e.getUint8(n + 2));
      const c = MM(t, n + r);
      Xe(c > n + r), s = !0, n = c;
    } else
      n += r;
  }
  Xe(!1);
}
function CM(e, t, n, o) {
  if (o === "VP8L") {
    Xe(n >= 5 && e.getUint8(t) === 47);
    const s = e.getUint32(t + 1, !0);
    return la((s & 16383) + 1, (s >>> 14 & 16383) + 1);
  }
  return Xe(n >= 10 && (e.getUint32(t + 2) & 16777215) === 10289450), la(e.getUint16(t + 6, !0) & 16383, e.getUint16(t + 8, !0) & 16383);
}
function zM(e) {
  Xe(ca(e, 8) === "WEBP" && e.getUint32(4, !0) === e.byteLength - 8);
  let t = 12, n, o;
  for (let s = 0; s < o1 && t + 8 <= e.byteLength; s++) {
    const a = ca(e, t), i = e.getUint32(t + 4, !0);
    if (t += 8, Xe(t + i <= e.byteLength), Dl(a !== "ANIM" && a !== "ANMF"), a === "VP8X") {
      Xe(i === 10 && !n && !o), Dl(!(e.getUint8(t) & 2));
      const r = e.getUint32(t + 4, !0) & 16777215, c = e.getUint32(t + 6, !0) >>> 8;
      n = la(r + 1, c + 1);
    }
    (a === "VP8 " || a === "VP8L") && (Xe(!o), o = CM(e, t, i, a)), t += i + i % 2;
  }
  return Xe(o && t === e.byteLength), Xe(!n || o.width === n.width && o.height === n.height), o;
}
function SM(e) {
  if (e.byteLength > b0) throw new Error(f("Kies een foto van maximaal 32 MiB."));
  Xe(e.byteLength >= 24);
  const t = new DataView(e);
  return t.getUint32(0) === 2303741511 ? { ...$M(t), type: "image/png" } : t.getUint16(0) === 65496 ? { ..._M(t), type: "image/jpeg" } : (Xe(ca(t, 0) === "RIFF"), { ...zM(t), type: "image/webp" });
}
async function EM(e) {
  if (e.size > b0) throw new Error(f("Kies een foto van maximaal 32 MiB."));
  const t = await e.arrayBuffer(), { width: n, height: o, type: s } = SM(t);
  let a;
  try {
    a = await createImageBitmap(new Blob([t], { type: s }), { imageOrientation: "from-image" });
  } catch {
    throw new Error(f("De browser kan deze afbeelding niet openen. Probeer een andere foto."));
  }
  const i = a.width === n && a.height === o, r = a.width === o && a.height === n;
  return !i && !r && (a.close(), Xe(!1)), a;
}
const OM = {
  original: {},
  vivid: { contrast: 16, saturation: 22 },
  warm: { warmth: 60, saturation: 8, shadows: 12 },
  cool: { warmth: -55, contrast: 6, highlights: 12 },
  mono: { contrast: 16, saturation: -100 },
  fade: { shadows: 40, highlights: -32, saturation: -22, warmth: 18 }
};
function mr({ filter: e, adjustments: t }) {
  const n = OM[e], o = (h) => t[h] + (n[h] || 0), s = Math.pow(2, t.exposure / 50), a = Math.pow(2, o("contrast") / 80), i = o("highlights") * 0.85, r = o("shadows") * 0.85, c = e === "mono" ? 0 : Math.max(0, 1 + o("saturation") / 100), d = c === 0 ? 0 : o("warmth") * 0.26, u = new Float32Array(256);
  for (let h = 0; h < 256; h++) {
    const p = Math.min(1, h * s / 255), m = r * (1 - p) ** 3 + i * p ** 3;
    u[h] = (h * s - 127.5) * a + 127.5 + m;
  }
  return (h) => {
    for (let p = 0; p < h.length; p += 4) {
      const m = u[h[p]] + d, v = u[h[p + 1]] + d * 0.12, g = u[h[p + 2]] - d, w = (0.2126 * m + 0.7152 * v + 0.0722 * g) * (1 - c);
      h[p] = w + m * c, h[p + 1] = w + v * c, h[p + 2] = w + g * c;
    }
  };
}
function Ei(e, t, n) {
  e.width = t, e.height = n;
  const o = e.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function Oi(e, t, n, o, s = !0) {
  e.setTransform(...vo(o, n.matrix)), e.imageSmoothingEnabled = s && (o[0] < 1 || o[3] < 1), e.imageSmoothingQuality = "high", e.drawImage(t, 0, 0), e1(e, n, o);
}
function jM(e, t) {
  e.globalAlpha = t.opacity / 100, e.font = "600 " + t.size + "px sans-serif", e.textAlign = "left", e.textBaseline = "middle", e.lineJoin = "round", e.lineWidth = t.size * 0.065, e.strokeStyle = t.color === "#ffffff" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)", e.strokeText(t.text, 0, t.size / 2, t.maxWidth), e.fillStyle = t.color, e.fillText(t.text, 0, t.size / 2, t.maxWidth), e.globalAlpha = 1;
}
function w0(e, t, n) {
  for (const [o, s] of t.layers.entries())
    if (s.kind === "text") {
      e.save(), e.resetTransform();
      for (let a = o + 1; a < t.layers.length; a++) {
        const i = t.layers[a];
        i.coversCaptions && (e.beginPath(), e.rect(0, 0, e.canvas.width, e.canvas.height), e.rect(...qo(n, i)), e.clip("evenodd"));
      }
      e.setTransform(...vo(n, s.matrix)), jM(e, s), e.restore();
    }
  Rl(e, t, n);
}
function Rl(e, t, n) {
  e.resetTransform(), e.fillStyle = "#000";
  for (const o of t.layers)
    o.kind === "mask" && e.fillRect(...qo(n, o));
}
function AM(e, t, n, o) {
  const { width: s, height: a } = e.canvas, i = Math.min(4, Math.sqrt(2e6 / (s * a)), 4096 / Math.max(s, a)), r = Math.min(i, 1 / Math.min(o[0], o[3]));
  if (r <= 1) {
    Oi(e, t, n, o, !1), Rl(e, n, o);
    return;
  }
  const c = document.createElement("canvas");
  try {
    const d = Math.floor(s * r), u = Math.floor(a * r), h = Ei(c, d, u), p = o.map((m, v) => m * (v % 2 ? u / a : d / s));
    Oi(h, t, n, p, !1), Rl(h, n, p), e.imageSmoothingQuality = "high", e.drawImage(c, 0, 0, s, a);
  } finally {
    c.width = 0;
  }
}
function LM(e, t, n, o) {
  const s = e.getImageData(0, n, e.canvas.width, o);
  t(s.data), e.putImageData(s, 0, n);
}
function ji() {
  let e = null;
  return (t, n, o, s, a = !1) => {
    const { width: i, height: r, area: c = Jc(o) } = s, d = i / c.width, u = r / c.height, h = [d, 0, 0, u, -c.x * d, -c.y * u], p = o.layers.filter((w) => w.kind !== "text"), m = JSON.stringify([i, r, h, o.matrix, p]), v = Ei(t, i, r), g = !a && Bo(o);
    if (e?.image === n && e.key === m)
      e.output.data.set(e.original);
    else if (e = null, p.some((w) => w.kind === "mask" || w.sealed) ? AM(v, n, o, h) : Oi(v, n, o, h), g) {
      const w = v.getImageData(0, 0, i, r);
      e = { image: n, key: m, output: w, original: w.data.slice() };
    }
    return e && (g && mr(o)(e.output.data), v.putImageData(e.output, 0, 0)), w0(v, o, h), v;
  };
}
function TM(e, t, n) {
  return new Promise((o, s) => {
    e.toBlob(
      (a) => {
        !a || a.type !== t ? s(new Error(f("Dit formaat kon niet worden geëxporteerd. Probeer PNG."))) : o(a);
      },
      t,
      n
    );
  });
}
async function PM(e, t) {
  if (!Bo(t)) return;
  const n = mr(t), o = Math.max(1, Math.floor(262144 / t.width));
  let s = performance.now();
  for (let a = 0; a < t.height; a += o)
    LM(e, n, a, Math.min(o, t.height - a)), performance.now() - s > 24 && (await new Promise((i) => setTimeout(i, 0)), s = performance.now());
}
async function IM(e, t, n = {}) {
  const { type: o = "image/png", quality: s = 0.92, width: a = t.width, height: i = t.height } = n;
  if (!["image/png", "image/jpeg", "image/webp"].includes(o) || !Number.isInteger(a) || !Number.isInteger(i) || a < 1 || i < 1 || a > t.width || i > t.height || !Number.isFinite(s) || s < 0.1 || s > 1)
    throw new Error(f("Ongeldige exportinstellingen."));
  const r = document.createElement("canvas");
  let c = r;
  try {
    let d = Ei(r, t.width, t.height);
    const u = [1, 0, 0, 1, 0, 0];
    if (Oi(d, e, t, u), await PM(d, t), w0(d, t, u), d.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
    if ((a !== t.width || i !== t.height) && (c = document.createElement("canvas"), d = Ei(c, a, i), d.imageSmoothingQuality = "high", d.drawImage(r, 0, 0, a, i), r.width = 0), o === "image/jpeg" && (d.globalCompositeOperation = "destination-over", d.fillStyle = "#fff", d.fillRect(0, 0, a, i)), d.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
    return await TM(c, o, s);
  } finally {
    r.width = 0, c.width = 0;
  }
}
function k0(e, t) {
  const { width: n, height: o } = $s(
    Math.min(224, t.width),
    Math.min(224, t.height),
    t.width / t.height
  ), s = [n / t.width, 0, 0, o / t.height, 0, 0], a = document.createElement("canvas");
  try {
    a.width = n, a.height = o;
    const i = a.getContext("2d", { willReadFrequently: !0 });
    i.imageSmoothingEnabled = !1, i.setTransform(...vo(s, t.matrix)), i.drawImage(e, 0, 0), e1(i, t, s), i.resetTransform();
    for (const r of t.layers)
      r.kind === "mask" && i.clearRect(...qo(s, r));
    return i.getImageData(0, 0, n, o).data;
  } finally {
    a.width = 0;
  }
}
function Fa(e, t) {
  let n = 0;
  for (let o = 0; o < e.length; o++)
    if (n += e[o], n >= t) return o;
  return 255;
}
function x0(e) {
  const t = new Uint32Array(256), n = new Uint32Array(256);
  let o = 0;
  for (let w = 0; w < e.length; w += 4) {
    if (e[w + 3] < 128) continue;
    const x = e[w], k = e[w + 1], _ = e[w + 2];
    t[Math.round(x * 0.2126 + k * 0.7152 + _ * 0.0722)]++, n[Math.max(x, k, _)]++, o++;
  }
  if (!o) return null;
  const s = Fa(t, o * 0.04), a = Fa(t, o * 0.5), i = Fa(t, o * 0.96);
  if (i < 4 || s > 251) return null;
  const r = Fa(n, o * 0.985), c = (s + 2 * a + i) / 4, d = (Te(c, 110, 142) / c) ** 0.72, u = Math.round(50 * Math.log2(Math.min(1.7, d, 270 / r))), h = 2 ** (u / 50), p = Math.round(Te((176 - (i - s) * h) * 0.14, 0, 16)), m = (w) => (w * h - 127.5) * 2 ** (p / 80) + 127.5, v = Math.round(Te((18 - m(s)) * 0.9 + (106 - a * h) * 0.35, 0, 32)), g = Math.round(Te((244 - m(r)) * 1.12, -38, 0));
  return { exposure: u, contrast: p, highlights: g, shadows: v };
}
function DM(e, t) {
  let n = 0, o = 0, s = 0, a = 0, i = 0, r = 0;
  const c = Array.from({ length: 4 }, () => [0, 0, 0]);
  for (let u = 0; u < e.length; u++) {
    const [h, p, ...m] = e[u], v = t[u];
    n += v, o += v * h, s += v * p, a += v * h * h, r += v * p * p, i += v * h * p;
    for (let g = 0; g < 4; g++) {
      const w = m[g] * v;
      c[g][0] += w, c[g][1] += w * h, c[g][2] += w * p;
    }
  }
  o /= n, s /= n, a -= o * o * n - 1e-6, r -= s * s * n - 1e-6, i -= o * s * n;
  const d = a * r - i * i;
  return c.map(([u, h, p]) => {
    const m = ((h - u * o) * r - (p - u * s) * i) / d, v = ((p - u * s) * a - (h - u * o) * i) / d;
    return [u / n - m * o - v * s, m, v];
  });
}
const s1 = ([e, t, n], o, s) => e + o * t + s * n;
function $0(e, t, n, o, s) {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const r = Math.abs(o[s + i] - s1(e[i], t, n));
    a = Math.max(a, r);
  }
  return a;
}
function RM({ data: e, width: t, height: n }, o) {
  const s = [], a = Math.max(1, Math.floor(Math.sqrt(t * n / 3200)));
  function i(u) {
    let h = 123457;
    const p = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0, h / 4294967296);
    for (let m = 0; m < n; m += u)
      for (let v = 0; v < t; v += u) {
        const g = v + Math.floor(p() * Math.min(u, t - v)), w = m + Math.floor(p() * Math.min(u, n - m)), x = w * t + g, k = x * 4;
        !o[x] && e[k + 3] > 16 && s.push([g / t, w / n, e[k], e[k + 1], e[k + 2], e[k + 3]]);
      }
  }
  if (i(a), s.length < 16 && a > 1) {
    s.length = 0;
    let u = 0;
    for (let m = 0; m < o.length; m++) !o[m] && e[m * 4 + 3] > 16 && u++;
    const h = Math.max(1, Math.ceil(u / 3200));
    let p = 0;
    for (let m = 0; m < o.length; m++) {
      const v = m * 4;
      o[m] || e[v + 3] <= 16 || p++ % h || s.push([
        m % t / t,
        Math.floor(m / t) / n,
        e[v],
        e[v + 1],
        e[v + 2],
        e[v + 3]
      ]);
    }
  }
  if (!s.length) return null;
  const r = new Float32Array(s.length).fill(1);
  let c, d;
  for (let u = 0; u < 5; u++) {
    c = DM(s, r);
    const h = s.map((m) => $0(c, m[0], m[1], m, 2));
    d = h.slice().sort((m, v) => m - v)[h.length >> 1];
    const p = Math.max(2, 2 * d);
    for (let m = 0; m < r.length; m++) r[m] = 1 / (1 + (h[m] / p) ** 2);
  }
  return { colors: c, smooth: d < 9, limit: Math.max(7, d * 4) };
}
function M0(e, t) {
  const n = e * t;
  return {
    width: e,
    height: t,
    channels: Array.from({ length: 4 }, () => new Float32Array(n)),
    weight: new Float32Array(n)
  };
}
function NM({ width: e, height: t, data: n }, o, { colors: s, smooth: a, limit: i }) {
  const r = Math.min(1, 320 / Math.max(e, t)), c = M0(Math.ceil(e * r), Math.ceil(t * r));
  for (let d = 0; d < t; d++) {
    const u = Math.floor(d * c.height / t) * c.width;
    for (let h = 0; h < e; h++) {
      const p = d * e + h;
      if (o[p] || n[p * 4 + 3] < 16) continue;
      const m = h / e, v = d / t;
      if (a && $0(s, m, v, n, p * 4) > i) continue;
      const g = u + Math.floor(h * c.width / e);
      c.weight[g]++;
      for (let w = 0; w < 4; w++) c.channels[w][g] += n[p * 4 + w] - s1(s[w], m, v);
    }
  }
  return c;
}
function BM({ width: e, height: t, channels: n, weight: o }) {
  const s = M0(Math.ceil(e / 2), Math.ceil(t / 2));
  for (let a = 0; a < o.length; a++) {
    if (!o[a]) continue;
    const i = (Math.floor(a / e) >> 1) * s.width + (a % e >> 1);
    s.weight[i] += o[a];
    for (let r = 0; r < 4; r++) s.channels[r][i] += n[r][a];
  }
  return s;
}
function VM(e, { width: t, weight: n }, o) {
  for (let s = 0; s < n.length; s++)
    n[s] ? e[s] /= n[s] : o && (e[s] = o[(Math.floor(s / t) >> 1) * Math.ceil(t / 2) + (s % t >> 1)]);
  for (let s = 0; s < 9; s++)
    for (let a = 0; a < n.length; a++) {
      if (n[a]) continue;
      const i = a % t, r = i === 0 ? a : a - 1, c = i === t - 1 ? a : a + 1, d = a < t ? a : a - t, u = a + t >= n.length ? a : a + t;
      e[a] = (e[r] + e[c] + e[d] + e[u]) * 0.25;
    }
}
function _0(e) {
  const t = e.weight.length > 1 ? _0(BM(e)) : null;
  return e.channels.forEach((n, o) => VM(n, e, t?.channels[o])), e;
}
function Iu(e, t, n) {
  const o = Math.min(n - 1, Math.max(0, (e + 0.5) * n / t - 0.5));
  return [Math.floor(o), Math.ceil(o), o - Math.floor(o)];
}
function Xr(e, t, n) {
  return e + (t - e) * n;
}
function FM(e, t, { width: n, height: o, channels: s }, a) {
  const { width: i, height: r, data: c } = e, d = Array.from({ length: i }, (u, h) => Iu(h, i, n));
  for (let u = 0; u < r; u++) {
    const [h, p, m] = Iu(u, r, o);
    for (let v = 0; v < i; v++) {
      const g = u * i + v;
      if (!t[g]) continue;
      const [w, x, k] = d[v];
      for (let _ = 0; _ < 4; _++) {
        const z = s[_], S = Xr(z[h * n + w], z[h * n + x], k), C = Xr(z[p * n + w], z[p * n + x], k);
        c[g * 4 + _] = s1(a[_], v / i, u / r) + Xr(S, C, m);
      }
    }
  }
}
function qM(e, t) {
  const n = RM(e, t);
  if (!n) return !1;
  const o = _0(NM(e, t, n));
  return FM(e, t, o, n.colors), !0;
}
function Nl(e, t, n) {
  return Te(Math.floor(e.y), 0, n - 1) * t + Te(Math.floor(e.x), 0, t - 1);
}
function HM({ data: e, width: t, height: n }, o, s, a) {
  const i = Nl(o, t, n), r = new Uint8Array(t * n), c = e.subarray(i * 4, i * 4 + 4), d = 3 * s ** 2;
  function u(v) {
    const g = v * 4;
    if (Math.abs(e[g + 3] - c[3]) > s) return !1;
    const w = e[g] - c[0], x = e[g + 1] - c[1], k = e[g + 2] - c[2];
    return w * w + x * x + k * k <= d;
  }
  if (!a) {
    for (let v = 0; v < r.length; v++) u(v) && (r[v] = 255);
    return r;
  }
  const h = new Uint32Array(r.length);
  let p = 0;
  function m(v) {
    r[v] || !u(v) || (r[v] = 255, h[p++] = v);
  }
  m(i);
  for (let v = 0; v < p; v++) {
    const g = h[v];
    g % t && m(g - 1), g % t !== t - 1 && m(g + 1), g >= t && m(g - t), g < r.length - t && m(g + t);
  }
  return r;
}
const C0 = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function UM(e) {
  const t = e.map((r, c) => C0(r, e[(c + 1) % e.length])), n = t.reduce((r, c) => r + c, 0), o = Math.min(4096, Math.ceil(n / 1.35)), s = n / o, a = [];
  let i = 0;
  return e.forEach((r, c) => {
    const d = e[(c + 1) % e.length], u = t[c];
    for (; i < u && a.length < o; ) {
      const h = i / u;
      a.push({ x: r.x + (d.x - r.x) * h, y: r.y + (d.y - r.y) * h }), i += s;
    }
    i -= u;
  }), a;
}
function WM(e, t) {
  const n = e[(t + e.length - 2) % e.length], o = e[(t + 2) % e.length], s = C0(n, o) || 1;
  return { x: (o.y - n.y) / s, y: (n.x - o.x) / s };
}
function KM(e, t, n, o) {
  const { data: s, width: a, height: i } = e, r = Nl({ x: t - o.x * 0.95, y: n - o.y * 0.95 }, a, i) * 4, c = Nl({ x: t + o.x * 0.95, y: n + o.y * 0.95 }, a, i) * 4, d = s[r] - s[c], u = s[r + 1] - s[c + 1], h = s[r + 2] - s[c + 2], p = s[r + 3] - s[c + 3];
  return Math.min(1, Math.hypot(d, u, h, p) / 160);
}
function GM(e, t) {
  let n = t, o = e[t];
  for (let s = Math.max(0, t - 3); s <= Math.min(t + 3, e.length - 1); s++) {
    const a = e[s] + 0.095 * (t - s) ** 2;
    a < o && (o = a, n = s);
  }
  return { prev: n, best: o };
}
function XM(e, t, n) {
  if (!n || t.length < 3) return t;
  const o = UM(t);
  if (o.length < 8) return t;
  const s = Te(Math.round(n), 1, 24), a = s * 2 + 1, i = Math.min(o.length, 32), r = o.length + i * 2, c = new Uint8Array(r * a), d = o.map((v, g) => WM(o, g));
  let u = new Float64Array(a), h = new Float64Array(a);
  for (let v = 0; v < r; v++) {
    const g = (v + o.length - i) % o.length, w = o[g], x = d[g];
    for (let k = 0; k < a; k++) {
      const _ = k - s, { prev: z, best: S } = GM(u, k), C = KM(e, w.x + x.x * _, w.y + x.y * _, x);
      h[k] = S + 0.5 * (_ / s) ** 2 - C, c[v * a + k] = z;
    }
    [u, h] = [h, u];
  }
  let p = u.indexOf(Math.min(...u));
  const m = Array(o.length);
  for (let v = r - 1; v >= i; v--) {
    const g = v - i;
    if (g < o.length) {
      const w = p - s;
      m[g] = {
        x: Te(o[g].x + d[g].x * w, 0, e.width),
        y: Te(o[g].y + d[g].y * w, 0, e.height)
      };
    }
    p = c[v * a + p];
  }
  return m;
}
function ua(e, t) {
  const n = document.createElement("canvas");
  n.width = e, n.height = t;
  const o = n.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function z0(e, t, n) {
  if (n || t.some((c) => c.mode === "wand")) return Jc(e);
  let o = e.width, s = e.height, a = 0, i = 0;
  for (const c of t) {
    const d = c.mode === "brush" ? c.size / 2 : c.mode === "lasso" ? c.radius : 0;
    for (const u of c.points)
      o = Math.min(o, u.x - d), s = Math.min(s, u.y - d), a = Math.max(a, u.x + d), i = Math.max(i, u.y + d);
  }
  const r = Te(Math.round(Math.min(a - o, i - s) * 0.25), 8, 140);
  return o = Te(Math.floor(o - r), 0, e.width - 1), s = Te(Math.floor(s - r), 0, e.height - 1), {
    x: o,
    y: s,
    width: Te(Math.ceil(a + r), o + 1, e.width) - o,
    height: Te(Math.ceil(i + r), s + 1, e.height) - s
  };
}
function S0(e, t, n) {
  const o = Math.min(1, Math.sqrt(2e6 / (n.width * n.height)), 4096 / Math.max(n.width, n.height)), s = Math.max(1, Math.floor(n.width * o)), a = Math.max(1, Math.floor(n.height * o)), i = ua(s, a), r = s / n.width, c = a / n.height, d = [r, 0, 0, c, -n.x * r, -n.y * c];
  i.imageSmoothingEnabled = !1, i.setTransform(...vo(d, t.matrix)), i.drawImage(e, 0, 0), e1(i, t, d), i.resetTransform();
  for (const h of t.layers)
    h.kind === "mask" && i.clearRect(...qo(d, h));
  const u = i.getImageData(0, 0, s, a);
  return i.canvas.width = 0, { pixels: u, box: n, sx: r, sy: c };
}
const Zr = /* @__PURE__ */ new WeakMap();
function ZM(e, t, n) {
  if (n.mode !== "lasso" || !n.radius) return n;
  if (Zr.has(n)) return Zr.get(n);
  const o = z0(t, [n], !1), { pixels: s, sx: a, sy: i } = S0(e, t, o);
  Bo(t) && mr(t)(s.data);
  const r = n.points.map((u) => ({ x: (u.x - o.x) * a, y: (u.y - o.y) * i })), c = XM(s, r, n.radius * a), d = { ...n, radius: 0, points: c.map((u) => ({ x: u.x / a + o.x, y: u.y / i + o.y })) };
  return Zr.set(n, d), d;
}
function YM(e, t, n, { tolerance: o, connected: s }) {
  const { width: a, height: i } = t, r = HM(t, n, o, s), c = ua(a, i), d = c.createImageData(a, i);
  for (let u = 0; u < r.length; u++) d.data[u * 4 + 3] = r[u];
  c.putImageData(d, 0, 0), e.drawImage(c.canvas, 0, 0), c.canvas.width = 0;
}
function JM(e, t, n, o) {
  const { box: s, sx: a, sy: i } = t, r = o.points.map((u) => ({ x: (u.x - s.x) * a, y: (u.y - s.y) * i })), { x: c, y: d } = r[0];
  if (e.globalCompositeOperation = o.op === "subtract" ? "destination-out" : "source-over", o.mode === "wand") return YM(e, n, r[0], o);
  if (o.mode === "box") {
    e.fillRect(c, d, r[1].x - c, r[1].y - d);
    return;
  }
  e.beginPath(), e.moveTo(c, d);
  for (const u of r) e.lineTo(u.x, u.y);
  o.mode === "brush" && (e.lineWidth = Math.max(1, o.size * a), e.lineJoin = "round", e.lineCap = "round", e.stroke(), e.beginPath(), e.arc(c, d, e.lineWidth / 2, 0, Math.PI * 2)), e.fill();
}
function QM(e, t) {
  const { width: n, height: o } = e.canvas, s = e.getImageData(0, 0, n, o);
  e.canvas.width = 0;
  const a = new Uint8Array(n * o);
  let i = n, r = o, c = -1, d = -1;
  for (let u = 0; u < a.length; u++) {
    const h = s.data[u * 4 + 3];
    if (a[u] = t ? 255 - h : h, !a[u]) continue;
    const p = u % n, m = Math.floor(u / n);
    i = Math.min(i, p), r = Math.min(r, m), c = Math.max(c, p), d = Math.max(d, m);
  }
  if (c < i) throw new Error(f("De selectie is leeg. Selecteer een ander gebied."));
  return { mask: a, crop: { x: i, y: r, width: c - i + 1, height: d - r + 1 } };
}
function e_(e, t, n, o) {
  const s = n.map((p) => ZM(e, t, p)), a = z0(t, s, o), i = S0(e, t, a), { width: r, height: c, data: d } = i.pixels;
  let u = i.pixels;
  Bo(t) && s.some((p) => p.mode === "wand") && (u = { width: r, height: c, data: d.slice() }, mr(t)(u.data));
  const h = ua(r, c);
  for (const p of s) JM(h, i, u, p);
  return { ...i, ...QM(h, o) };
}
function Bl({ x: e, y: t, width: n, height: o }) {
  return {
    mode: "box",
    op: "replace",
    points: [
      { x: e, y: t },
      { x: e + n, y: t + o }
    ]
  };
}
function E0(e) {
  if (e.length !== 1 || e[0].mode !== "box") return null;
  const [t, n] = e[0].points;
  return { x: Math.min(t.x, n.x), y: Math.min(t.y, n.y), width: Math.abs(t.x - n.x), height: Math.abs(t.y - n.y) };
}
function t_({ width: e, height: t, data: n }, o) {
  function s(i, r, c, d, u, h) {
    for (let p = 0; p < c; p++) {
      const m = p * h;
      for (let v = 0; v < 4; v++) {
        let g = 0, w = 0;
        for (let x = -o; x < d; x++) {
          const k = m + (x + o) * u, _ = m + (x - o - 1) * u;
          x + o < d && (g += i[k + v], w++), x - o > 0 && (g -= i[_ + v], w--), x >= 0 && (r[m + x * u + v] = g / w);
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
function n_({ width: e, height: t, data: n }, o) {
  for (let s = 0; s < t; s += o)
    for (let a = 0; a < e; a += o) {
      const i = Math.min(t, s + o), r = Math.min(e, a + o), c = [0, 0, 0];
      let d = 0;
      for (let h = s; h < i; h++)
        for (let p = a; p < r; p++) {
          const m = (h * e + p) * 4, v = n[m + 3];
          d += v, c[0] += n[m] * v, c[1] += n[m + 1] * v, c[2] += n[m + 2] * v;
        }
      if (!d) continue;
      const u = c.map((h) => Math.round(h / d));
      for (let h = s; h < i; h++) for (let p = a; p < r; p++) n.set(u, (h * e + p) * 4);
    }
}
function o_({ pixels: e, mask: t, sx: n }, { effect: o, color: s, strength: a }, i) {
  const r = Math.max(2, Math.round(a * n));
  if (o === "heal" && !qM(e, t))
    throw new Error(f("Laat wat zichtbare achtergrond over of kies een andere bewerking."));
  o === "blur" && t_(e, r), o === "mosaic" && n_(e, r);
  const c = s.slice(1).match(/../g).map((h) => parseInt(h, 16)), d = e.data;
  let u = !1;
  for (let h = 0; h < t.length; h++) {
    const p = h * 4;
    !t[h] || o === "erase" ? d[p] = d[p + 1] = d[p + 2] = 0 : o === "color" && d.set(c, p), o === "heal" && !i && t[h] && d[p + 3] < 255 ? (u = !0, d[p + 3] *= t[h] / 255) : d[p + 3] = t[h];
  }
  return u;
}
function O0(e, t, n, o, s = !1) {
  const a = o.effect === "erase" && o.invert, i = e_(e, t, n, o.invert && !a), { pixels: r, crop: c, sx: d, sy: u, box: h } = i, p = (!o.invert || a) && E0(n);
  if (a && h.width === t.width && h.height === t.height && i.mask.every((z) => z === 255))
    throw new Error(f("De selectie is leeg. Selecteer een ander gebied."));
  if (p) for (let z = 0; z < i.mask.length; z++) i.mask[z] && (i.mask[z] = 255);
  const m = o_(i, o, s), v = ua(c.width, c.height);
  v.putImageData(r, -c.x, -c.y);
  const g = !!p && o.effect === "heal";
  let w;
  if (g && s)
    v.globalCompositeOperation = "destination-over", v.fillStyle = "#000", v.fillRect(0, 0, c.width, c.height);
  else if (m && !g) {
    const z = ua(c.width, c.height);
    r.data.fill(0);
    for (let S = 0; S < i.mask.length; S++) r.data[S * 4 + 3] = i.mask[S];
    z.putImageData(r, -c.x, -c.y), w = z.canvas;
  }
  if (v.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  const x = p || {
    x: h.x + c.x / d,
    y: h.y + c.y / u,
    width: c.width / d,
    height: c.height / u
  }, k = vM(v.canvas, x, a ? "keep" : o.effect, g, w);
  s && (k.coversCaptions = !0);
  const _ = { mask: i.mask, width: r.width, crop: c, keep: a };
  return { patch: k, model: v0(t, k, s), bounds: x, outline: _ };
}
function s_(e) {
  const t = e?.layers.at(-1);
  if (t?.kind !== "mask") return null;
  const [n, o, s, a] = qo([1, 0, 0, 1, 0, 0], t), i = Math.max(0, n), r = Math.max(0, o), c = Math.min(e.width, n + s) - i, d = Math.min(e.height, o + a) - r;
  return c > 0 && d > 0 ? { x: i, y: r, width: c, height: d } : null;
}
function Vl() {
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
function a_(e, t, n) {
  const o = Il(t, n);
  for (const s of t.layers) {
    if (s.kind !== "mask") continue;
    const [a, i, r, c] = qo([1, 0, 0, 1, 0, 0], s);
    if (a < o.x + o.width && o.x < a + r && i < o.y + o.height && o.y < i + c)
      throw new Error(f("Dit gebied raakt een afscherming. Controleer het vlak in Afschermen."));
  }
  return O0(e, t, [Bl(o)], Vl()).patch;
}
function i_({ image: e, model: t, tool: n, message: o, locked: s }) {
  const a = /* @__PURE__ */ ro(Vl()), i = /* @__PURE__ */ Le([]), r = /* @__PURE__ */ Le(null), c = /* @__PURE__ */ Le(null), d = U(() => !!i.value.length || u.value), u = /* @__PURE__ */ K(!1), h = /* @__PURE__ */ K(!1), p = /* @__PURE__ */ K(!1), m = /* @__PURE__ */ K(!1), v = /* @__PURE__ */ Le(null), g = U(() => s_(t.value)), w = U(() => E0(i.value)), x = U(() => {
    const H = v.value?.draft;
    return H ? { ...t.value, layers: [...t.value.layers, n1(H)] } : t.value;
  }), k = U(() => !p.value && r.value ? r.value.model : !p.value && h.value && c.value ? c.value : v.value ? x.value : null);
  let _ = 0;
  function z() {
    clearTimeout(_), h.value = !1, u.value = !1;
  }
  function S() {
    z(), c.value = null, r.value = null, i.value = [], p.value = !1, m.value = !1, v.value = null, a.invert = !1, a.operation = a.mode === "brush" ? "add" : "replace";
  }
  function C() {
    clearTimeout(_), r.value && (c.value = r.value.model), r.value = null, p.value = !1, h.value = !1, o.value = "", !(!i.value.length || s.value) && (h.value = !0, _ = setTimeout(() => {
      try {
        r.value = O0(e.value, x.value, i.value, a, !!v.value);
      } catch (H) {
        o.value = H.constructor === Error ? H.message : f("De voorvertoning kon niet worden getekend.");
      } finally {
        c.value = null, h.value = !1;
      }
    }, 45));
  }
  function E(H) {
    a.mode = H, i.value.length ? H === "brush" && a.operation === "replace" && (a.operation = "add") : a.operation = H === "brush" ? "add" : "replace";
  }
  function B(H) {
    if (!(s.value || v.value)) {
      if (H.op === "replace" || !i.value.length)
        i.value = [{ ...H, op: "replace" }];
      else if (i.value.length < 32)
        i.value = [...i.value, H];
      else {
        o.value = f("Pas de huidige selectie toe voordat je meer gebieden toevoegt.");
        return;
      }
      C();
    }
  }
  function D(H, Z) {
    a[H] = Z;
    const ie = i.value.at(-1);
    if (ie) {
      if (ie.mode === "wand" && ["tolerance", "connected"].includes(H) || ie.mode === "lasso" && H === "snap" || ie.mode === "brush" && H === "size") {
        const le = { ...ie, [H]: Z };
        H === "snap" && (le.radius = Z / ie.scale), i.value = [...i.value.slice(0, -1), le];
      }
      C();
    }
  }
  function V() {
    i.value.length < 2 ? S() : i.value = i.value.slice(0, -1), C();
  }
  function F(H) {
    if (s.value) return;
    const Z = H || g.value;
    n.value = "retouch", Z && (Object.assign(a, { mode: "box", effect: "heal", invert: !1 }), v.value = { draft: H || null }, i.value = [Bl(Z)], C());
  }
  return be(
    [n, t],
    ([H, Z], [ie, le]) => {
      S(), (H !== ie || !le) && (Object.assign(a, Vl()), Z && (a.size = Te(Math.round(Math.min(Z.width, Z.height) / 23), 2, 200)));
    },
    { flush: "sync" }
  ), be(
    s,
    (H) => {
      H ? z() : i.value.length && !r.value && C();
    },
    { flush: "sync" }
  ), nt(z), /* @__PURE__ */ ro({
    options: a,
    working: h,
    pending: d,
    drawing: u,
    preview: k,
    recent: g,
    bounds: w,
    result: r,
    redaction: v,
    before: p,
    undecorated: m,
    trace(H) {
      u.value = H;
    },
    show(H) {
      p.value = H;
    },
    toggle() {
      m.value = !m.value;
    },
    operation(H) {
      a.operation = H;
    },
    count: U(() => i.value.length),
    choose: E,
    add: B,
    undo: V,
    adjust: D,
    clear: S,
    fromRedact: F,
    select: (H) => B(Bl(H))
  });
}
function r_(e, t) {
  const n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ K(0), s = /* @__PURE__ */ Le(null), a = U(() => n.value || (t.value === "crop" && e.value ? Jc(e.value) : null)), i = U(() => !!n.value || !!s.value?.text.trim());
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
  be([t, e], c, { flush: "sync" });
  const d = U(() => {
    if (t.value === "redact" && n.value)
      return { ...e.value, layers: [...e.value.layers, n1(n.value)] };
    if (!s.value?.text.trim()) return e.value;
    try {
      return y0(e.value, s.value);
    } catch {
      return e.value;
    }
  });
  return { box: n, caption: s, selection: a, select: r, pending: i, clear: c, ratio: o, preview: d };
}
function l_(e, t) {
  const n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ Le(null), s = /* @__PURE__ */ K(""), a = /* @__PURE__ */ Le({}), i = /* @__PURE__ */ Le(null);
  let r = 0;
  function c() {
    r++, o.value = null, i.value = null, n.value?.close?.(), n.value = null, a.value = {};
  }
  async function d(u) {
    c();
    const h = r;
    s.value = "";
    try {
      const p = u ? await EM(u) : I2();
      if (h !== r) {
        p.close?.();
        return;
      }
      n.value = p, i.value = kM(p), o.value = i.value.current, a.value = i.value.status(), await pt(), h === r && t("ready");
    } catch (p) {
      if (h !== r) return;
      s.value = p.constructor === Error ? p.message : f("Deze foto kan niet worden geopend."), t("error", s.value);
    }
  }
  return nt(c), { image: n, model: o, message: s, status: a, history: i, load: d };
}
function c_(e, t) {
  const n = /* @__PURE__ */ K(e.readOnly ? "export" : "adjust"), o = /* @__PURE__ */ K(!1), s = /* @__PURE__ */ K(!1);
  let a = 0;
  const i = l_(e, t), { image: r, model: c, message: d, status: u, history: h } = i, p = r_(c, n), { clear: m } = p, v = U(() => s.value || !e.active || e.readOnly), g = i_({ image: r, model: c, tool: n, message: d, locked: v }), w = U(() => p.pending.value || g.pending), x = U(() => g.preview || p.preview.value), k = f("Pas de selectie toe of annuleer deze voordat je doorgaat.");
  function _() {
    if (!c.value) return { ready: !1, readOnly: !0 };
    const { width: ie, height: le, adjustments: L, filter: O, layers: R } = c.value, G = R.filter((re) => re.kind === "mask").length;
    return {
      ready: !0,
      width: ie,
      height: le,
      adjustments: { ...L },
      filter: O,
      redactionCount: G,
      textCount: R.filter((re) => re.kind === "text").length,
      retouchCount: R.filter((re) => re.kind === "patch").length,
      lastRetouch: R.findLast((re) => re.kind === "patch")?.tile.id || 0,
      canUndo: u.value.canUndo,
      canRedo: u.value.canRedo,
      readOnly: v.value,
      pending: w.value
    };
  }
  function z() {
    u.value = h.value.status(), c.value = h.value.current, Bo(c.value) || (o.value = !1), d.value = "", t("dirty", u.value.dirty || w.value);
  }
  function S(ie = !1) {
    if (!c.value || v.value) throw new Error(f("Je kunt deze foto nu niet bewerken."));
    if (!ie && w.value) throw new Error(k);
  }
  function C(ie, le, L, O = !1) {
    S(O);
    const R = h.value.commit(ie, le, L);
    return R && z(), R;
  }
  async function E(ie, le = {}) {
    if (ie === "photo.smartFill") {
      S();
      try {
        const O = a_(r.value, c.value, le), R = h.value.patch(O);
        return R && z(), { changed: R, ..._() };
      } catch (O) {
        throw O.constructor === Error && (d.value = O.message), O;
      }
    }
    if (ie === "photo.autoLight") {
      if (S(), Object.keys(le).length) return { changed: !1 };
      const O = x0(k0(r.value, c.value));
      return { changed: !!O && C("photo.adjust", O), ..._() };
    }
    return { changed: C(ie, le), ..._() };
  }
  function B(ie, le, L) {
    try {
      C(ie, le, L);
    } catch (O) {
      d.value = O.message;
    }
  }
  function D() {
    if (!w.value) return;
    const ie = n.value;
    try {
      if (ie === "retouch") {
        if (S(!0), !g.result || g.drawing || g.before) return;
        h.value.patch(g.result.patch, !!g.redaction && !g.redaction.draft), z();
        return;
      }
      C("photo." + ie, ie === "text" ? p.caption.value : p.box.value, null, !0), ie === "crop" && (n.value = "adjust");
    } catch (le) {
      d.value = le.message;
    }
  }
  function V() {
    h.value && (h.value.saved(), u.value = h.value.status(), t("dirty", w.value));
  }
  async function F(ie) {
    S(), s.value = !0;
    const le = r.value, L = a;
    try {
      const O = await IM(le, c.value, ie);
      if (L !== a || e.readOnly) throw new Error(f("Je kunt deze foto nu niet bewerken."));
      if (r.value !== le) throw new Error(f("De actieve foto is gewijzigd."));
      return O;
    } catch (O) {
      throw O.constructor === Error ? O : new Error(f("De foto kon niet worden geëxporteerd."));
    } finally {
      s.value = !1;
    }
  }
  function H() {
    const ie = g.redaction?.draft;
    m(), g.clear(), ie && (n.value = "redact", p.select(ie)), d.value = "";
  }
  function Z(ie) {
    if (ie !== n.value) {
      if (w.value) {
        d.value = k;
        return;
      }
      o.value = !1, n.value = ie, d.value = "";
    }
  }
  return be(
    w,
    () => {
      w.value && (o.value = !1), t("dirty", u.value.dirty || w.value);
    },
    { flush: "sync" }
  ), be(
    () => e.readOnly,
    (ie) => {
      ie && (a++, o.value = !1), w.value || (n.value = ie ? "export" : "adjust");
    },
    { flush: "sync" }
  ), be(
    () => e.source,
    (ie) => {
      o.value = !1, n.value = e.readOnly ? "export" : "adjust", i.load(ie);
    },
    { immediate: !0 }
  ), {
    ...i,
    ...p,
    retouch: g,
    pending: w,
    preview: x,
    tool: n,
    compare: o,
    busy: s,
    locked: v,
    saved: V,
    context: _,
    execute: E,
    edit: B,
    apply: D,
    serialize: F,
    switchTool: Z,
    cancel: H
  };
}
function u_(e, t, n, o, s) {
  const a = t.width * n, i = t.height * n, r = (e.width - a) / 2, c = (e.height - i) / 2, d = Math.max(0, -r), u = Math.max(0, -c), h = r + Te(o.x, -d, d), p = c + Te(o.y, -u, u), m = Math.max(0, -h), v = Math.max(0, -p), g = Math.min(e.width, a), w = Math.min(e.height, i), x = Math.min(s, Math.sqrt(2e6 / (g * w)), 4096 / Math.max(g, w));
  return {
    x: h,
    y: p,
    width: a,
    height: i,
    dx: d,
    dy: u,
    paper: { left: h + "px", top: p + "px", width: a + "px", height: i + "px" },
    canvas: { left: m + "px", top: v + "px", width: g + "px", height: w + "px" },
    view: {
      width: Math.max(1, Math.round(g * x)),
      height: Math.max(1, Math.round(w * x)),
      area: { x: m / n, y: v / n, width: g / n, height: w / n }
    }
  };
}
function d_(e, t) {
  const n = /* @__PURE__ */ K(null);
  let o = ji();
  const s = /* @__PURE__ */ K(null), a = /* @__PURE__ */ K(null), i = /* @__PURE__ */ Le({ width: 1, height: 1 }), r = /* @__PURE__ */ Le({ x: 0, y: 0 }), c = /* @__PURE__ */ K(0), d = U(() => {
    const { width: z, height: S } = i.value, C = Math.min(56, z * 0.12, S * 0.18);
    return Math.min(8, (z - C) / e.model.width, (S - C) / e.model.height);
  }), u = U(() => c.value || d.value), h = U(() => u_(i.value, e.model, u.value, r.value, window.devicePixelRatio || 1)), p = U(() => Math.min(0.1, d.value)), m = U(() => Math.max(8, d.value * 2));
  function v(z, S) {
    const { dx: C, dy: E } = h.value;
    r.value = { x: Te(z, -C, C), y: Te(S, -E, E) };
  }
  function g(z, S = 0, C = 0) {
    const E = u.value;
    c.value = z ? Te(z, p.value, m.value) : 0;
    const B = u.value / E;
    z ? v(S - (S - r.value.x) * B, C - (C - r.value.y) * B) : v(0, 0);
  }
  function w(z) {
    if (!e.active || !z.deltaY) return;
    const S = n.value.getBoundingClientRect(), C = Math.exp(-Te(z.deltaY, -150, 150) * 2e-3);
    g(u.value * C, z.clientX - S.x - S.width / 2, z.clientY - S.y - S.height / 2);
  }
  let x = 0, k;
  function _() {
    if (cancelAnimationFrame(x), !e.active) {
      o = ji();
      return;
    }
    x = requestAnimationFrame(() => {
      if (s.value)
        try {
          o(s.value, e.image, e.model, h.value.view), a.value && o(a.value, e.image, e.model, h.value.view, !0);
        } catch {
          t("error", f("De voorvertoning kon niet worden getekend."));
        }
    });
  }
  return be([h, () => e.model, () => e.image, () => e.compare, () => e.active], _, {
    flush: "post"
  }), be([() => e.model.width, () => e.model.height], () => g(0)), lt(() => {
    k = new ResizeObserver(([z]) => {
      const { width: S, height: C } = z.contentRect;
      S < 1 || C < 1 || (i.value = { width: S, height: C }, v(r.value.x, r.value.y));
    }), k.observe(n.value), _();
  }), nt(() => {
    k?.disconnect(), cancelAnimationFrame(x);
  }), { surface: n, canvas: s, before: a, pan: r, zoom: c, scale: u, layout: h, minimum: p, maximum: m, position: v, changeZoom: g, wheel: w };
}
const f_ = ["aria-label", "aria-valuenow", "aria-valuetext"], h_ = ["aria-pressed"], p_ = ["aria-pressed"], v_ = {
  __name: "PhotoCompare",
  props: /* @__PURE__ */ Yh({ layout: { type: Object, required: !0 } }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = e, n = a4(e, "modelValue"), o = /* @__PURE__ */ K(null), s = /* @__PURE__ */ K(!1), a = U(() => ({
      left: Math.max(0, t.layout.x) + "px",
      top: Math.max(0, t.layout.y) + "px",
      width: t.layout.canvas.width,
      height: t.layout.canvas.height,
      "--pe-cut": n.value + "%"
    }));
    function i(d) {
      if (!d.currentTarget.hasPointerCapture(d.pointerId)) return;
      const u = o.value.getBoundingClientRect();
      n.value = Te(Math.round(100 * (d.clientX - u.left) / u.width), 0, 100);
    }
    function r(d) {
      d.button !== 0 || !d.isPrimary || (d.currentTarget.focus({ preventScroll: !0 }), d.currentTarget.setPointerCapture(d.pointerId), s.value = !0);
    }
    function c(d) {
      const u = d.shiftKey ? 10 : 1, h = {
        ArrowLeft: -u,
        ArrowDown: -u,
        ArrowRight: u,
        ArrowUp: u,
        PageDown: -10,
        PageUp: 10,
        Home: -100,
        End: 100
      };
      if (d.key === "Enter" || d.key === " ") n.value = 50;
      else if (Object.hasOwn(h, d.key)) n.value = Te(n.value + h[d.key], 0, 100);
      else return;
      d.stopPropagation(), d.preventDefault();
    }
    return (d, u) => (y(), $("div", {
      ref_key: "track",
      ref: o,
      class: "pe-comparison",
      style: Pe(a.value),
      onPointerdown: u[6] || (u[6] = Ve(() => {
      }, ["stop"])),
      onPointermove: u[7] || (u[7] = Ve(() => {
      }, ["stop"]))
    }, [
      b("div", {
        role: "slider",
        class: Ye(["pe-separator", { "pe-moving": s.value }]),
        tabindex: "0",
        "aria-label": l(f)("Vergelijkingslijn"),
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": n.value,
        "aria-valuetext": l(f)("{before}% vóór en {after}% na kleuraanpassingen", { before: n.value, after: 100 - n.value }),
        onPointerdown: Ve(r, ["prevent"]),
        onPointermove: i,
        onLostpointercapture: u[0] || (u[0] = (h) => s.value = !1),
        onDblclick: u[1] || (u[1] = (h) => n.value = 50),
        onKeydown: c
      }, [
        b("span", null, [
          N(l(zm))
        ])
      ], 42, f_),
      b("button", {
        type: "button",
        class: "pe-label pe-label-before",
        "aria-pressed": n.value === 100,
        onClick: u[2] || (u[2] = (h) => n.value = n.value === 100 ? 50 : 100),
        onKeydown: u[3] || (u[3] = It(Ve(() => {
        }, ["stop"]), ["space"]))
      }, M(l(f)("Vóór kleuraanpassingen")), 41, h_),
      b("button", {
        type: "button",
        class: "pe-label pe-label-after",
        "aria-pressed": n.value === 0,
        onClick: u[4] || (u[4] = (h) => n.value = n.value === 0 ? 50 : 0),
        onKeydown: u[5] || (u[5] = It(Ve(() => {
        }, ["stop"]), ["space"]))
      }, M(l(f)("Na kleuraanpassingen")), 41, p_)
    ], 36));
  }
}, m_ = {
  __name: "TraceOverlay",
  props: {
    retouch: { type: Object, required: !0 },
    model: Object,
    layout: Object,
    scale: Number,
    pan: Boolean
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(null), o = /* @__PURE__ */ K(null), s = U(() => t.retouch.options), a = U(() => !t.pan && !t.retouch.redaction);
    let i, r, c = 0;
    function d(S) {
      const C = t.layout.view.area, E = n.value.getBoundingClientRect();
      return {
        x: Te(Math.round(C.x + (S.clientX - E.left) * C.width / E.width), 0, t.model.width),
        y: Te(Math.round(C.y + (S.clientY - E.top) * C.height / E.height), 0, t.model.height)
      };
    }
    function u(S) {
      if (S.button !== 0 || !S.isPrimary || i || !a.value) return;
      S.preventDefault(), S.stopPropagation(), n.value.closest(".pe-viewport")?.focus({ preventScroll: !0 }), n.value.setPointerCapture(S.pointerId);
      const { mode: C, operation: E, size: B, snap: D, connected: V, tolerance: F } = s.value, H = S.altKey ? "subtract" : S.shiftKey ? "add" : E;
      i = {
        id: S.pointerId,
        mode: C,
        op: H,
        points: [d(S)],
        scale: t.scale,
        radius: D / t.scale,
        size: B,
        tolerance: F,
        connected: V
      }, t.retouch.trace(!0), r = i.points[0], v();
    }
    function h(S) {
      if (r = d(S), i && S.pointerId === i.id) {
        const C = i.points.at(-1);
        i.mode === "box" ? i.points[1] = r : i.mode !== "wand" && (C.x !== r.x || C.y !== r.y) && (i.points.length >= 4096 && (i.points = i.points.filter((E, B) => !(B % 2))), i.points.push(r));
      }
      (i || s.value.mode === "brush") && v();
    }
    function p(S) {
      if (!i || i.id !== S.pointerId) return;
      h(S);
      const { mode: C, points: E } = i;
      !(C === "box" && (E[0].x === E[1].x || E[0].y === E[1].y)) && !(C === "lasso" && E.length < 3) && t.retouch.add(i), m();
    }
    function m() {
      r = i = null, t.retouch.trace(!1), v();
    }
    function v() {
      c || (c = requestAnimationFrame(k));
    }
    function g(S, { mode: C, points: E, size: B }) {
      const D = E[0];
      if (S.beginPath(), S.moveTo(D.x, D.y), C === "box" && E[1]) S.rect(D.x, D.y, E[1].x - D.x, E[1].y - D.y);
      else for (const V of E) S.lineTo(V.x, V.y);
      if (C === "brush") {
        S.lineWidth = B, S.strokeStyle = "#ac6fff9c", S.lineJoin = S.lineCap = "round", S.stroke();
        return;
      }
      S.closePath(), S.fillStyle = "#aa74ed45", S.fill(), w(S);
    }
    function w(S) {
      S.strokeStyle = "#212030", S.lineWidth = 2 / t.scale, S.stroke(), S.lineWidth = 1.5 / t.scale, S.strokeStyle = "#fff", S.setLineDash([5 / t.scale, 4 / t.scale]), S.stroke();
    }
    function x(S) {
      const { width: C, height: E, area: B } = t.layout.view;
      S.width !== C && (S.width = C), S.height !== E && (S.height = E);
      const D = S.getContext("2d");
      return D.resetTransform(), D.setLineDash([]), D.clearRect(0, 0, C, E), D.scale(C / B.width, E / B.height), D.translate(-B.x, -B.y), D;
    }
    function k() {
      if (c = 0, !n.value) return;
      const S = x(n.value);
      i && g(S, i), r && a.value && s.value.mode === "brush" && (S.beginPath(), S.arc(r.x, r.y, s.value.size / 2, 0, Math.PI * 2), w(S));
    }
    function _() {
      if (!o.value) return;
      const S = x(o.value), C = t.retouch.result;
      if (!C || t.retouch.undecorated) return;
      const {
        bounds: E,
        outline: { mask: B, width: D, crop: V, keep: F }
      } = C, { area: H } = t.layout.view, Z = H.width / S.canvas.width, ie = H.height / S.canvas.height, le = t.retouch.before, L = le && F, O = L ? 0 : Math.max(0, Math.floor((E.x - H.x) / Z) - 1), R = L ? 0 : Math.max(0, Math.floor((E.y - H.y) / ie) - 1), G = L ? S.canvas.width : Math.min(S.canvas.width, Math.ceil((E.x + E.width - H.x) / Z) + 1), re = L ? S.canvas.height : Math.min(S.canvas.height, Math.ceil((E.y + E.height - H.y) / ie) + 1);
      if (G <= O || re <= R) return;
      const te = S.createImageData(G - O, re - R), ue = (xe, _e) => {
        const Y = Math.floor((H.x + xe * Z - E.x) * V.width / E.width), X = Math.floor((H.y + _e * ie - E.y) * V.height / E.height);
        return Y >= 0 && X >= 0 && Y < V.width && X < V.height && B[(V.y + X) * D + V.x + Y] >= 128;
      }, he = new Uint8Array(te.width);
      for (let xe = 0; xe < te.width; xe++) he[xe] = Number(ue(O + xe + 0.5, R - 0.5));
      for (let xe = 0; xe < te.height; xe++) {
        let _e = ue(O - 0.5, R + xe + 0.5);
        for (let Y = 0; Y < te.width; Y++) {
          const X = ue(O + Y + 0.5, R + xe + 0.5), A = (xe * te.width + Y) * 4;
          if (X !== _e || !!he[Y] !== X) {
            const ee = (Y + xe) % 10 < 5 ? 22 : 255;
            te.data[A] = te.data[A + 1] = te.data[A + 2] = ee, te.data[A + 3] = 240;
          } else le && (F ? !X : X) && (te.data[A] = 161, te.data[A + 1] = 87, te.data[A + 2] = 255, te.data[A + 3] = 68);
          he[Y] = Number(X), _e = X;
        }
      }
      S.putImageData(te, O, R);
    }
    const z = [
      () => t.layout.x,
      () => t.layout.y,
      () => t.layout.width,
      () => t.layout.height,
      () => t.layout.view.width,
      () => t.layout.view.height
    ];
    return be([...z, a, () => s.value.mode], m), be(
      () => t.retouch.drawing,
      (S) => {
        !S && i && m();
      }
    ), be(
      [...z, () => t.retouch.result, () => t.retouch.before, () => t.retouch.undecorated],
      _,
      { flush: "post" }
    ), lt(_), nt(() => {
      cancelAnimationFrame(c), t.retouch.trace(!1);
    }), (S, C) => (y(), $(J, null, [
      b("canvas", {
        ref_key: "outline",
        ref: o,
        "aria-hidden": "true",
        style: Pe(e.layout.canvas),
        class: "pe-outline"
      }, null, 4),
      b("canvas", {
        ref_key: "trace",
        ref: n,
        "aria-hidden": "true",
        style: Pe(e.layout.canvas),
        class: Ye(["pe-trace", { "pe-pass": !a.value }]),
        onPointerdown: u,
        onPointermove: h,
        onPointerup: p,
        onPointercancel: m,
        onLostpointercapture: m,
        onPointerleave: C[0] || (C[0] = (E) => !l(i) && m())
      }, null, 38)
    ], 64));
  }
}, g_ = { class: "pe-stage" }, y_ = ["aria-label"], b_ = ["aria-label"], w_ = ["aria-label"], k_ = {
  key: 2,
  class: "pe-trim"
}, x_ = ["data-corner"], $_ = { class: "pe-foot" }, M_ = { class: "pe-dimensions" }, __ = { key: 0 }, C_ = ["aria-label"], z_ = ["title", "aria-label", "disabled"], S_ = ["title"], E_ = ["title", "aria-label", "disabled"], O_ = ["title", "aria-label", "aria-pressed"], j_ = ["title", "aria-label", "aria-pressed"], A_ = ["title", "aria-pressed"], L_ = {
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
    const n = e, o = t, { surface: s, canvas: a, before: i, pan: r, zoom: c, scale: d, layout: u, minimum: h, maximum: p, position: m, changeZoom: v, wheel: g } = d_(n, o), w = /* @__PURE__ */ K(50), x = /* @__PURE__ */ K(!1), k = /* @__PURE__ */ K(!1), _ = /* @__PURE__ */ K(!1), z = U(() => _.value || k.value), S = U(() => !n.locked && !n.compare && ["crop", "redact"].includes(n.tool)), C = U(() => !n.locked && !n.compare && n.tool === "text"), E = U(() => u.value.dx > 0 || u.value.dy > 0), B = U(() => {
      const { x: L, y: O, width: R, height: G } = n.selection;
      return {
        left: L * d.value + "px",
        top: O * d.value + "px",
        width: R * d.value + "px",
        height: G * d.value + "px"
      };
    });
    function D(L) {
      const O = s.value.getBoundingClientRect();
      return {
        x: Te(Math.round((L.clientX - O.left - u.value.x) / d.value), 0, n.model.width),
        y: Te(Math.round((L.clientY - O.top - u.value.y) / d.value), 0, n.model.height)
      };
    }
    function V(L) {
      if (z.value || L.button === 1) return "pan";
      if (L.target.dataset.corner) return L.target.dataset.corner;
      if (L.target === s.value) return "pan";
      if (C.value) return "place";
      if (!S.value) return "pan";
      const O = n.selection, R = O && O.width === n.model.width && O.height === n.model.height;
      return L.target.dataset.move && !R ? "move" : "draw";
    }
    let F;
    function H(L) {
      if (F || !L.isPrimary || ![0, 1].includes(L.button)) return;
      const O = V(L);
      if (s.value.focus({ preventScroll: !0 }), O === "pan" && !E.value) return;
      s.value.setPointerCapture(L.pointerId);
      const R = D(L), G = n.selection;
      let re = R;
      L.target.dataset.corner && G && (re = { x: G.x + (O.endsWith("w") ? G.width : 0), y: G.y + (O.startsWith("n") ? G.height : 0) }), F = { kind: O, box: G, point: R, anchor: re, id: L.pointerId, x: L.clientX, y: L.clientY, pan: r.value }, x.value = O === "pan", O === "place" && Z(L);
    }
    function Z(L) {
      if (!F || F.id !== L.pointerId) return;
      if (F.kind === "pan") {
        m(F.pan.x + L.clientX - F.x, F.pan.y + L.clientY - F.y);
        return;
      }
      if (n.locked) return;
      const O = D(L);
      if (F.kind === "place")
        o("place", O);
      else if (F.kind === "move")
        o("select", zi(F.box, n.model, O.x - F.point.x, O.y - F.point.y));
      else {
        if (F.kind === "draw" && Math.abs(L.clientX - F.x) + Math.abs(L.clientY - F.y) < 3) return;
        o("select", hM(F.anchor, O, n.model, n.ratio));
      }
    }
    function ie() {
      x.value = !1, F = null;
    }
    function le(L) {
      if (L.ctrlKey || L.metaKey || L.altKey) return;
      const O = L.key;
      if (O === " ") k.value = !0;
      else if (["+", "="].includes(O)) v(d.value * 1.25);
      else if (O === "-") v(d.value / 1.25);
      else if (O === "0" || O === "1") v(Number(O));
      else if (O.startsWith("Arrow")) {
        const R = L.shiftKey ? 10 : 1, G = (O === "ArrowLeft" ? -1 : +(O === "ArrowRight")) * R, re = (O === "ArrowUp" ? -1 : +(O === "ArrowDown")) * R;
        S.value && n.selection ? o("select", zi(n.selection, n.model, G, re)) : C.value ? o("place", { x: n.caption.x + G, y: n.caption.y + re }) : m(r.value.x - G * 20, r.value.y - re * 20);
      } else return;
      L.preventDefault();
    }
    return be([() => n.tool, () => n.active, () => n.locked, () => n.compare, E], () => {
      _.value = !1, ie();
    }), be(
      () => n.compare,
      (L) => {
        !L && s.value?.querySelector(".pe-comparison")?.contains(document.activeElement) && s.value.focus({ preventScroll: !0 }), w.value = 50;
      }
    ), (L, O) => (y(), $("div", g_, [
      b("div", {
        ref_key: "surface",
        ref: s,
        class: Ye(["pe-viewport", {
          "pe-cross": S.value || C.value,
          "pe-grab": E.value && (z.value || !(S.value || C.value)),
          "pe-pan-mode": z.value,
          "pe-drag": x.value
        }]),
        tabindex: "0",
        role: "group",
        "aria-label": l(f)("Fotovoorbeeld. Gebruik plus of min om te zoomen en de pijltjestoetsen om te verplaatsen."),
        onPointerdown: Ve(H, ["prevent"]),
        onPointermove: Z,
        onPointerup: ie,
        onPointercancel: ie,
        onLostpointercapture: ie,
        onWheel: O[1] || (O[1] = Ve((...R) => l(g) && l(g)(...R), ["prevent"])),
        onKeydown: le,
        onKeyup: O[2] || (O[2] = It((R) => k.value = !1, ["space"])),
        onBlur: O[3] || (O[3] = (R) => k.value = !1)
      }, [
        b("div", {
          class: Ye(["pe-paper", { "pe-split": e.compare }]),
          style: Pe([l(u).paper, { "--pe-cut": w.value + "%" }])
        }, [
          b("canvas", {
            ref_key: "canvas",
            ref: a,
            class: "pe-edited",
            style: Pe(l(u).canvas),
            "aria-label": l(f)("Bewerkte foto")
          }, null, 12, b_),
          e.compare ? (y(), $("canvas", {
            key: 0,
            ref_key: "before",
            ref: i,
            class: "pe-original",
            style: Pe(l(u).canvas),
            "aria-label": l(f)("Vóór kleuraanpassingen")
          }, null, 12, w_)) : T("", !0),
          e.tool === "retouch" && !e.locked && !e.compare ? (y(), ae(m_, {
            key: 1,
            retouch: e.retouch,
            model: e.model,
            layout: l(u),
            scale: l(d),
            pan: z.value || x.value
          }, null, 8, ["retouch", "model", "layout", "scale", "pan"])) : T("", !0),
          S.value && e.selection && e.tool === "crop" ? (y(), $("div", k_, [
            b("span", {
              style: Pe(B.value)
            }, null, 4)
          ])) : T("", !0),
          S.value && e.selection ? (y(), $("div", {
            key: 3,
            class: Ye(["pe-rect", { "pe-veil": e.tool === "redact" }]),
            style: Pe(B.value),
            "data-move": "true"
          }, [
            (y(), $(J, null, me(["nw", "ne", "sw", "se"], (R) => b("span", {
              key: R,
              "data-corner": R
            }, null, 8, x_)), 64))
          ], 6)) : T("", !0)
        ], 6),
        e.compare ? (y(), ae(v_, {
          key: 0,
          modelValue: w.value,
          "onUpdate:modelValue": O[0] || (O[0] = (R) => w.value = R),
          layout: l(u)
        }, null, 8, ["modelValue", "layout"])) : T("", !0)
      ], 42, y_),
      b("div", $_, [
        b("div", M_, [
          N(l(Hs)),
          e.sample ? (y(), $("span", __, M(l(f)("Voorbeeldafbeelding")), 1)) : T("", !0),
          ce(M(l(f)("{width} × {height} px", e.model)), 1)
        ]),
        b("div", {
          class: "pe-zoom",
          role: "group",
          "aria-label": l(f)("Zoomniveau")
        }, [
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(f)("Uitzoomen"),
            "aria-label": l(f)("Uitzoomen"),
            disabled: l(d) <= l(h),
            onClick: O[4] || (O[4] = (R) => l(v)(l(d) / 1.25))
          }, [
            N(l(oa))
          ], 8, z_),
          b("button", {
            type: "button",
            title: l(f)("Ware grootte"),
            onClick: O[5] || (O[5] = (R) => l(v)(1))
          }, M(Math.max(1, Math.round(l(d) * 100))) + "% ", 9, S_),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(f)("Inzoomen"),
            "aria-label": l(f)("Inzoomen"),
            disabled: l(d) >= l(p),
            onClick: O[6] || (O[6] = (R) => l(v)(l(d) * 1.25))
          }, [
            N(l(Un))
          ], 8, E_),
          b("button", {
            type: "button",
            class: "pe-icon",
            title: l(f)("Passend maken"),
            "aria-label": l(f)("Passend maken"),
            "aria-pressed": !l(c),
            onClick: O[7] || (O[7] = (R) => l(v)(0))
          }, [
            N(l(G2))
          ], 8, O_),
          E.value && (S.value || C.value || e.tool === "retouch") && !e.locked && !e.compare ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "pe-icon pe-pan",
            title: l(f)("Foto verschuiven"),
            "aria-label": l(f)("Foto verschuiven"),
            "aria-pressed": _.value,
            onClick: O[8] || (O[8] = (R) => _.value = !_.value)
          }, [
            N(l(Oc))
          ], 8, j_)) : T("", !0),
          b("button", {
            class: "pe-actual",
            type: "button",
            title: l(f)("Ware grootte"),
            "aria-pressed": l(c) === 1,
            onClick: O[9] || (O[9] = (R) => l(v)(1))
          }, [
            N(l(Ac)),
            O[10] || (O[10] = ce("1:1 ", -1))
          ], 8, A_)
        ], 8, C_)
      ])
    ]));
  }
}, T_ = { class: "pe-fields" }, P_ = ["value", "min", "max", "onChange"], j0 = {
  __name: "PhotoFields",
  props: { model: { type: Object, required: !0 }, selection: Object, ratio: Number },
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      ["width", f("Breedte")],
      ["height", f("Hoogte")],
      ["x", f("Links")],
      ["y", f("Boven")]
    ], a = U(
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
    function r(c, d) {
      const u = d.target.valueAsNumber;
      if (!Number.isFinite(u)) {
        d.target.value = a.value[c];
        return;
      }
      const h = fM(a.value, n.model, c, Math.round(u), n.ratio);
      d.target.value = h[c], o("select", h);
    }
    return (c, d) => (y(), $("div", T_, [
      (y(), $(J, null, me(s, ([u, h]) => b("label", { key: u }, [
        ce(M(h) + " ", 1),
        b("input", {
          type: "number",
          value: a.value[u],
          min: ["x", "y"].includes(u) ? 0 : 1,
          max: i(u),
          onChange: (p) => r(u, p)
        }, null, 40, P_)
      ])), 64))
    ]));
  }
}, I_ = { class: "pe-controls" }, D_ = { class: "pe-transforms" }, R_ = ["disabled", "title", "aria-label", "onClick"], N_ = { class: "pe-title" }, B_ = ["disabled"], V_ = { class: "pe-ratios" }, F_ = ["aria-pressed", "onClick"], q_ = ["aria-label"], H_ = {
  key: 3,
  class: "pe-note"
}, U_ = {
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
      [Po, f("Linksom draaien"), "photo.rotate", { degrees: -90 }],
      [O6, f("Rechtsom draaien"), "photo.rotate", { degrees: 90 }],
      [Y6, f("Horizontaal spiegelen"), "photo.flip", { axis: "horizontal" }],
      [X6, f("Verticaal spiegelen"), "photo.flip", { axis: "vertical" }]
    ], a = [
      [f("Vrij"), 0],
      ["1:1", 1],
      ["4:3", 4 / 3],
      ["3:2", 3 / 2],
      ["16:9", 16 / 9]
    ], i = U(
      () => n.canFillLast && !n.selection ? f("Laatste afscherming opvullen") : f("Slim vullen")
    ), r = U(() => n.model.width / n.model.height);
    function c(d) {
      o("ratio", d), d && o("select", h0(n.model, d));
    }
    return (d, u) => (y(), $("div", I_, [
      e.redact ? (y(), $(J, { key: 0 }, [
        b("h3", null, M(l(f)("Afschermen")), 1),
        b("p", null, M(l(f)("Sleep over persoonlijke gegevens of voer hieronder de positie en afmetingen in.")), 1)
      ], 64)) : (y(), $(J, { key: 1 }, [
        b("h3", null, M(l(f)("Bijsnijden en draaien")), 1),
        b("div", D_, [
          (y(), $(J, null, me(s, ([h, p, m, v]) => b("button", {
            type: "button",
            key: p,
            disabled: e.pending,
            title: p,
            "aria-label": p,
            onClick: (g) => o("edit", m, v)
          }, [
            (y(), ae(Et(h)))
          ], 8, R_)), 64))
        ]),
        b("div", N_, [
          b("h4", null, M(l(f)("Verhouding")), 1),
          b("button", {
            type: "button",
            class: "pe-link",
            disabled: !e.ratio || e.ratio === 1,
            onClick: u[0] || (u[0] = (h) => c(1 / e.ratio))
          }, [
            N(l(am)),
            ce(M(l(f)("Omdraaien")), 1)
          ], 8, B_)
        ]),
        b("div", V_, [
          (y(), $(J, null, me(a, ([h, p]) => b("button", {
            type: "button",
            key: h,
            "aria-pressed": e.ratio === p || e.ratio > 0 && e.ratio < 1 && 1 / e.ratio === p,
            onClick: (m) => c(p > 1 && e.ratio > 0 && e.ratio < 1 ? 1 / p : p)
          }, M(p > 1 && e.ratio > 0 && e.ratio < 1 ? h.split(":").reverse().join(":") : h), 9, F_)), 64)),
          b("button", {
            type: "button",
            onClick: u[1] || (u[1] = (h) => c(r.value))
          }, M(l(f)("Origineel")), 1)
        ]),
        b("p", null, M(l(f)("Sleep de hoeken om de uitsnede te wijzigen. Sleep binnen de selectie om deze te verplaatsen.")), 1)
      ], 64)),
      b("h4", null, M(l(f)("Selectie in pixels")), 1),
      N(j0, {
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
        N(l(yi)),
        b("span", null, [
          b("strong", null, M(i.value), 1),
          b("small", null, M(l(f)("Gebruik de achtergrond in plaats van een zwart vlak.")), 1)
        ]),
        N(l(Lo))
      ], 8, q_)) : T("", !0),
      e.redact ? (y(), $("div", H_, [
        N(l(F6)),
        b("p", null, M(l(f)(
          "Toegepaste vlakken zijn zwart in de opgeslagen kopie. Het origineel bevat nog steeds de verborgen informatie."
        )), 1)
      ])) : T("", !0)
    ]));
  }
}, W_ = { class: "pe-controls pe-touch" }, K_ = { class: "pe-title" }, G_ = ["aria-label"], X_ = ["aria-pressed", "onClick"], Z_ = { class: "pe-title" }, Y_ = ["aria-label"], J_ = ["aria-label", "title", "aria-pressed", "disabled", "onClick"], Q_ = ["aria-pressed", "disabled"], eC = { class: "pe-title" }, tC = ["aria-label", "min", "max", "value", "onInput"], nC = {
  key: 1,
  class: "pe-adjacent"
}, oC = ["checked"], sC = {
  key: 2,
  class: "pe-coordinates"
}, aC = { key: 1 }, iC = {
  key: 2,
  class: "pe-effect-options"
}, rC = ["aria-label"], lC = ["aria-pressed", "onClick"], cC = {
  key: 3,
  class: "pe-color"
}, uC = ["value"], dC = { key: 4 }, fC = { key: 5 }, hC = { key: 6 }, pC = {
  key: 7,
  class: "pe-preview-row"
}, vC = ["aria-label"], mC = ["aria-pressed"], gC = ["aria-pressed"], yC = ["aria-pressed", "title", "aria-label"], bC = {
  key: 8,
  role: "status"
}, wC = {
  __name: "RetouchPanel",
  props: { state: { type: Object, required: !0 }, model: Object },
  setup(e) {
    const t = e, n = U(() => t.state.options), o = [
      ["box", nf, f("Rechthoek")],
      ["lasso", Tg, f("Magnetische lasso")],
      ["wand", af, f("Toverstaf")],
      ["brush", mm, f("Penseel")]
    ], s = [
      ["replace", bs, f("Nieuwe selectie")],
      ["add", Un, f("Toevoegen aan selectie")],
      ["subtract", oa, f("Aftrekken van selectie")]
    ], a = [
      ["heal", yi, f("Slim vullen")],
      ["erase", tg, f("Transparant maken")],
      ["blur", Jm, f("Vervagen")],
      ["mosaic", H2, f("Mozaïek")],
      ["color", d6, f("Kleur")]
    ], i = U(
      () => ({
        box: f("Sleep een kader met een kleine marge. Tik met Toverstaf op een effen vlak om het direct te selecteren."),
        lasso: f("Volg de rand en laat los om de lus te sluiten. Zet randdetectie op nul om vrij te tekenen."),
        brush: f("Schilder over kleine vlekken. Voeg streken toe of haal ze weg met de minknop."),
        wand: f("Klik op een kleur. Verhoog de tolerantie om meer tinten mee te nemen.")
      })[n.value.mode]
    ), r = U(() => {
      const u = [], { mode: h, effect: p } = n.value;
      return h === "brush" && u.push(["size", f("Penseelgrootte"), 1, Math.min(600, Math.max(100, t.model.width))]), h === "lasso" && u.push(["snap", f("Randdetectie"), 0, 24]), h === "wand" && u.push(["tolerance", f("Tolerantie"), 0, 100]), (p === "blur" || p === "mosaic") && u.push(["strength", f(p === "blur" ? "Straal" : "Blokgrootte"), 2, 96]), u;
    });
    function c(u, h) {
      t.state.adjust(u, h);
    }
    function d() {
      t.state.toggle();
    }
    return (u, h) => (y(), $("div", W_, [
      b("div", K_, [
        b("h3", null, M(l(f)("Retoucheren")), 1),
        e.state.count && !e.state.redaction ? (y(), $("button", {
          key: 0,
          type: "button",
          class: "pe-link",
          onClick: h[0] || (h[0] = (...p) => e.state.undo && e.state.undo(...p))
        }, [
          N(l(lr)),
          ce(M(e.state.count > 1 ? l(f)("Laatste streek") : l(f)("Selectie wissen")), 1)
        ])) : T("", !0)
      ]),
      e.state.redaction ? (y(), $("p", aC, M(l(f)("Vul het zwarte vlak met kleuren uit de omgeving. Annuleren behoudt het zwarte vlak.")), 1)) : (y(), $(J, { key: 0 }, [
        e.state.recent && !e.state.pending ? (y(), $("button", {
          key: 0,
          class: "pe-repair-link",
          type: "button",
          onClick: h[1] || (h[1] = (p) => e.state.fromRedact())
        }, [
          N(l(yi)),
          b("strong", null, M(l(f)("Laatste afscherming opvullen")), 1)
        ])) : T("", !0),
        b("div", {
          role: "group",
          "aria-label": l(f)("Selectiegereedschap"),
          class: "pe-methods"
        }, [
          (y(), $(J, null, me(o, ([p, m, v]) => b("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.mode === p,
            onClick: (g) => e.state.choose(p)
          }, [
            (y(), ae(Et(m))),
            ce(M(v), 1)
          ], 8, X_)), 64))
        ], 8, G_),
        b("p", null, M(i.value), 1),
        b("div", Z_, [
          b("div", {
            role: "group",
            "aria-label": l(f)("Selectiemodus"),
            class: "pe-switch"
          }, [
            (y(), $(J, null, me(s, ([p, m, v]) => b("button", {
              key: p,
              type: "button",
              "aria-label": v,
              title: v,
              "aria-pressed": n.value.operation === p,
              disabled: p === "subtract" && !e.state.count,
              onClick: (g) => e.state.operation(p)
            }, [
              (y(), ae(Et(m)))
            ], 8, J_)), 64))
          ], 8, Y_),
          b("button", {
            type: "button",
            class: "pe-link",
            "aria-pressed": n.value.invert,
            disabled: !e.state.count,
            onClick: h[2] || (h[2] = (p) => c("invert", !n.value.invert))
          }, [
            N(l(Q6)),
            ce(M(l(f)("Omkeren")), 1)
          ], 8, Q_)
        ]),
        (y(!0), $(J, null, me(r.value, ([p, m, v, g]) => (y(), $("label", {
          key: p,
          class: "pe-amount"
        }, [
          b("span", eC, [
            b("strong", null, M(m), 1),
            b("span", null, M(n.value[p]) + M(p === "tolerance" ? "" : " px"), 1)
          ]),
          b("input", {
            "aria-label": m,
            type: "range",
            min: v,
            max: g,
            value: n.value[p],
            style: Pe({ "--pe-level": (n.value[p] - v) / (g - v) * 100 + "%" }),
            onInput: (w) => c(p, w.target.valueAsNumber)
          }, null, 44, tC)
        ]))), 128)),
        n.value.mode === "wand" ? (y(), $("label", nC, [
          b("input", {
            type: "checkbox",
            checked: n.value.connected,
            onChange: h[3] || (h[3] = (p) => c("connected", p.target.checked))
          }, null, 40, oC),
          ce(M(l(f)("Alleen aaneengesloten pixels")), 1)
        ])) : T("", !0),
        n.value.mode === "box" && (!e.state.count || e.state.bounds) && !n.value.invert ? (y(), $("details", sC, [
          b("summary", null, [
            ce(M(l(f)("Selectie in pixels")), 1),
            N(l(sr))
          ]),
          N(j0, {
            model: e.model,
            selection: e.state.bounds,
            ratio: 0,
            onSelect: e.state.select
          }, null, 8, ["model", "selection", "onSelect"])
        ])) : T("", !0)
      ], 64)),
      e.state.redaction ? T("", !0) : (y(), $("div", iC, [
        b("h4", null, M(l(f)("Bewerking")), 1),
        b("div", {
          role: "group",
          class: "pe-effects",
          "aria-label": l(f)("Bewerking")
        }, [
          (y(), $(J, null, me(a, ([p, m, v]) => b("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.effect === p,
            onClick: (g) => c("effect", p)
          }, [
            (y(), ae(Et(m))),
            ce(M(v), 1)
          ], 8, lC)), 64))
        ], 8, rC)
      ])),
      n.value.effect === "color" ? (y(), $("label", cC, [
        ce(M(l(f)("Vulkleur")) + " ", 1),
        b("input", {
          type: "color",
          value: n.value.color,
          onInput: h[4] || (h[4] = (p) => c("color", p.target.value))
        }, null, 40, uC),
        ce(M(n.value.color.toUpperCase()), 1)
      ])) : T("", !0),
      n.value.effect === "heal" ? (y(), $("p", dC, M(l(f)("De omgeving vult je selectie automatisch op. Dit werkt het best op een rustige achtergrond.")), 1)) : n.value.effect === "erase" ? (y(), $("p", fC, M(l(f)("Wissen maakt de selectie transparant. Gebruik Omkeren om alleen het onderwerp te behouden.")), 1)) : n.value.effect !== "color" ? (y(), $("p", hC, M(l(f)("Gebruik Afschermen voor vertrouwelijke gegevens.")), 1)) : T("", !0),
      e.state.result ? (y(), $("div", pC, [
        b("div", {
          class: "pe-switch",
          role: "group",
          "aria-label": l(f)("Voorvertoning")
        }, [
          b("button", {
            type: "button",
            "aria-pressed": e.state.before,
            onClick: h[5] || (h[5] = (p) => e.state.show(!0))
          }, M(l(f)("Voor")), 9, mC),
          b("button", {
            type: "button",
            "aria-pressed": !e.state.before,
            onClick: h[6] || (h[6] = (p) => e.state.show(!1))
          }, M(l(f)("Na")), 9, gC)
        ], 8, vC),
        b("button", {
          class: "pe-icon",
          type: "button",
          "aria-pressed": !e.state.undecorated,
          title: l(f)("Selectierand tonen"),
          "aria-label": l(f)("Selectierand tonen"),
          onClick: d
        }, [
          e.state.undecorated ? (y(), ae(l(ml), { key: 0 })) : (y(), ae(l(gl), { key: 1 }))
        ], 8, yC)
      ])) : T("", !0),
      e.state.working ? (y(), $("p", bC, M(l(f)("Voorbeeld maken…")), 1)) : T("", !0)
    ]));
  }
}, kC = { class: "pe-controls" }, xC = { class: "pe-title" }, $C = ["disabled"], MC = ["aria-label"], _C = { class: "pe-section-heading" }, CC = ["aria-expanded", "onClick"], zC = ["title"], SC = { class: "pe-line" }, EC = ["aria-label", "title", "onClick"], OC = ["aria-label", "value", "onChange"], jC = ["aria-label", "value", "onDblclick", "onInput"], AC = {
  __name: "PhotoAdjust",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit", "end"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      {
        name: f("Licht"),
        icon: i8,
        controls: [
          ["exposure", f("Belichting")],
          ["contrast", f("Contrast")],
          ["highlights", f("Hooglichten")],
          ["shadows", f("Schaduwen")]
        ]
      },
      {
        name: f("Kleur"),
        icon: X2,
        controls: [
          ["saturation", f("Verzadiging")],
          ["warmth", f("Warmte")]
        ]
      }
    ], a = U(() => Object.values(n.model.adjustments).some(Boolean)), i = /* @__PURE__ */ K([!0, !0]), r = /* @__PURE__ */ K(null), c = {}, d = /* @__PURE__ */ K(null), u = /* @__PURE__ */ K(""), h = (C) => Object.entries(C).every(([E, B]) => n.model.adjustments[E] === B), p = U(() => d.value && h(d.value));
    function m() {
      i.value[0] = !0;
      try {
        const C = x0(k0(n.image, n.model));
        if (d.value = C, !C) {
          u.value = f("Er zijn geen geschikte pixels voor automatische aanpassing.");
          return;
        }
        u.value = h(C) ? f("Het licht is al in balans.") : f("Het licht is automatisch aangepast."), o("edit", "photo.adjust", C);
      } catch {
        u.value = f("De voorvertoning kon niet worden getekend.");
      }
    }
    function v(C) {
      o("edit", "photo.adjust", { [C]: 0 }), c[C]?.focus({ preventScroll: !0 });
    }
    const g = ji();
    function w() {
      const C = Array.from({ length: 3 }, () => new Uint32Array(128)), { width: E, height: B } = $s(256, 144, n.model.width / n.model.height), D = document.createElement("canvas"), V = g(D, n.image, n.model, { width: E, height: B }), { data: F } = V.getImageData(0, 0, E, B);
      for (let H = 0; H < F.length; H += 4)
        if (F[H + 3])
          for (let Z = 0; Z < 3; Z++) C[Z][F[H + Z] >> 1]++;
      return D.width = 0, C;
    }
    function x() {
      if (!r.value?.clientWidth) return;
      const C = r.value.getContext("2d");
      C.clearRect(0, 0, 512, 100);
      const E = w(), B = Math.max(1, ...E.map((V) => Math.max(...V))), D = ["#ed525d", "#30dc93", "#3c8aff"];
      C.globalCompositeOperation = "screen", E.forEach((V, F) => {
        C.beginPath(), C.moveTo(0, 100);
        for (let H = 0; H < 128; H++) C.lineTo(H * 4 + 2, 100 - 94 * Math.sqrt(V[H] / B));
        C.lineTo(512, 100), C.fillStyle = D[F] + "a4", C.fill(), C.strokeStyle = D[F] + "ac", C.lineWidth = 1.6, C.stroke();
      });
    }
    let k = 0;
    function _() {
      cancelAnimationFrame(k), k = requestAnimationFrame(x);
    }
    let z;
    lt(() => {
      z = new ResizeObserver(_), z.observe(r.value);
    }), be(
      () => n.model,
      (C, E) => {
        (C.layers !== E.layers || C.matrix !== E.matrix || C.width !== E.width || C.height !== E.height) && (d.value = null), p.value || (u.value = ""), _();
      }
    ), nt(() => {
      z?.disconnect(), cancelAnimationFrame(k);
    });
    function S(C, E, B = null) {
      const D = Te(Math.round(E.target.valueAsNumber || 0), -100, 100);
      E.target.value = D, o("edit", "photo.adjust", { [C]: D }, B);
    }
    return (C, E) => (y(), $("div", kC, [
      b("div", xC, [
        b("h3", null, M(l(f)("Aanpassingen")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: !a.value,
          onClick: E[0] || (E[0] = (B) => o("edit", "photo.adjust", l(t1)))
        }, [
          N(l(Po)),
          ce(M(l(f)("Herstellen")), 1)
        ], 8, $C)
      ]),
      b("canvas", {
        class: "pe-histogram",
        ref_key: "histogram",
        ref: r,
        width: "512",
        height: "100",
        "aria-label": l(f)("Histogram van rood, groen en blauw")
      }, null, 8, MC),
      (y(), $(J, null, me(s, (B, D) => b("div", {
        class: "pe-group",
        key: B.name
      }, [
        b("div", _C, [
          b("button", {
            type: "button",
            class: "pe-section",
            "aria-expanded": i.value[D],
            onClick: (V) => i.value[D] = !i.value[D]
          }, [
            (y(), ae(Et(B.icon))),
            ce(M(B.name), 1),
            N(l(sr))
          ], 8, CC),
          D === 0 ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "pe-auto",
            title: l(f)("Belichting, contrast, hooglichten en schaduwen automatisch aanpassen"),
            onClick: m
          }, [
            p.value ? (y(), ae(l(or), { key: 0 })) : (y(), ae(l(af), { key: 1 })),
            ce(M(l(f)("Licht automatisch aanpassen")), 1)
          ], 8, zC)) : T("", !0)
        ]),
        D === 0 ? (y(), $("p", {
          key: 0,
          role: "status",
          class: Ye(["pe-feedback", { "pe-quiet": p.value }])
        }, M(u.value), 3)) : T("", !0),
        (y(!0), $(J, null, me(B.controls, ([V, F]) => Pt((y(), $("div", {
          key: V,
          class: "pe-control"
        }, [
          b("div", SC, [
            b("span", null, M(F), 1),
            e.model.adjustments[V] ? (y(), $("button", {
              key: 0,
              type: "button",
              class: "pe-reset",
              "aria-label": l(f)("{name} herstellen", { name: F }),
              title: l(f)("{name} herstellen", { name: F }),
              onClick: (H) => v(V)
            }, [
              N(l(Po))
            ], 8, EC)) : T("", !0),
            b("input", {
              type: "number",
              min: "-100",
              max: "100",
              "aria-label": l(f)("Waarde voor {name}", { name: F }),
              value: e.model.adjustments[V],
              onChange: (H) => S(V, H)
            }, null, 40, OC)
          ]),
          b("input", {
            type: "range",
            ref_for: !0,
            ref: (H) => c[V] = H,
            min: "-100",
            max: "100",
            class: Ye("pe-" + V),
            "aria-label": F,
            style: Pe({ "--pe-level": 50 + e.model.adjustments[V] / 2 + "%" }),
            value: e.model.adjustments[V],
            onDblclick: (H) => o("edit", "photo.adjust", { [V]: 0 }),
            onInput: (H) => S(V, H, V),
            onChange: E[1] || (E[1] = (H) => o("end")),
            onBlur: E[2] || (E[2] = (H) => o("end"))
          }, null, 46, jC)
        ])), [
          [ac, i.value[D]]
        ])), 128))
      ])), 64))
    ]));
  }
}, LC = { class: "pe-controls" }, TC = { class: "pe-filters" }, PC = ["aria-pressed", "onClick"], IC = {
  __name: "PhotoFilters",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = {
      original: f("Origineel"),
      vivid: f("Levendig"),
      warm: f("Warm"),
      cool: f("Koel"),
      mono: f("Zwart-wit"),
      fade: f("Mat")
    }, a = {}, i = ji();
    function r() {
      const c = h0(n.model, 1.5);
      for (const d of Pl)
        i(a[d], n.image, { ...n.model, filter: d }, { width: 270, height: 180, area: c });
    }
    return lt(r), be(() => n.model, r, { flush: "post" }), (c, d) => (y(), $("div", LC, [
      b("h3", null, M(l(f)("Filters")), 1),
      b("div", TC, [
        (y(!0), $(J, null, me(l(Pl), (u) => (y(), $("button", {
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
          e.model.filter === u ? (y(), ae(l(or), { key: 0 })) : T("", !0)
        ], 8, PC))), 128))
      ])
    ]));
  }
}, DC = { class: "pe-controls" }, RC = ["maxlength", "value", "placeholder"], NC = { class: "pe-colors" }, BC = ["aria-pressed", "onClick"], VC = { class: "pe-fields" }, FC = ["value", "min", "max", "onChange"], qC = ["aria-label", "value"], HC = {
  __name: "PhotoText",
  props: { model: { type: Object, required: !0 }, caption: { type: Object, required: !0 } },
  emits: ["caption"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = U(() => ({
      x: n.model.width - 1,
      y: n.model.height - n.caption.size,
      size: Math.min(n.model.height, 2048),
      opacity: 100
    })), a = [
      ["#ffffff", f("Wit")],
      ["#000000", f("Zwart")]
    ], i = [
      ["x", f("Links")],
      ["y", f("Boven")],
      ["size", f("Grootte")],
      ["opacity", f("Dekking (%)")]
    ];
    function r(d, u) {
      const h = { ...n.caption, [d]: u };
      h.y = Math.min(n.model.height - h.size, h.y), o("caption", h);
    }
    function c(d, u) {
      const h = u.target.valueAsNumber, p = ["size", "opacity"].includes(d) ? 1 : 0, m = Number.isFinite(h) ? Te(Math.round(h), p, s.value[d]) : n.caption[d];
      u.target.value = m, r(d, m);
    }
    return (d, u) => (y(), $("div", DC, [
      b("h3", null, M(l(f)("Tekst en watermerk")), 1),
      b("label", null, [
        ce(M(l(f)("Tekst")) + " ", 1),
        b("input", {
          type: "text",
          maxlength: l(m0),
          value: e.caption.text,
          autocomplete: "off",
          spellcheck: "false",
          placeholder: l(f)("Bijschrift of naam"),
          onInput: u[0] || (u[0] = (h) => r("text", h.target.value))
        }, null, 40, RC)
      ]),
      b("div", NC, [
        (y(), $(J, null, me(a, ([h, p]) => b("button", {
          type: "button",
          key: h,
          "aria-pressed": e.caption.color === h,
          onClick: (m) => r("color", h)
        }, [
          b("span", {
            style: Pe({ background: h })
          }, null, 4),
          ce(M(p), 1)
        ], 8, BC)), 64))
      ]),
      b("div", VC, [
        (y(), $(J, null, me(i, ([h, p]) => b("label", { key: h }, [
          ce(M(p) + " ", 1),
          b("input", {
            type: "number",
            value: e.caption[h],
            min: ["x", "y"].includes(h) ? 0 : 1,
            max: s.value[h],
            onChange: (m) => c(h, m)
          }, null, 40, FC)
        ])), 64))
      ]),
      b("input", {
        type: "range",
        min: "1",
        max: "100",
        "aria-label": l(f)("Dekking (%)"),
        value: e.caption.opacity,
        style: Pe({ "--pe-level": e.caption.opacity + "%" }),
        onInput: u[1] || (u[1] = (h) => c("opacity", h))
      }, null, 44, qC),
      b("p", null, M(l(f)("Klik of sleep op de foto om de tekst te plaatsen. Lange regels worden smaller gemaakt.")), 1)
    ]));
  }
}, UC = { class: "pe-controls" }, WC = { class: "pe-formats" }, KC = ["aria-pressed", "onClick"], GC = {
  key: 0,
  class: "pe-control"
}, XC = { class: "pe-line" }, ZC = ["value", "aria-label"], YC = { key: 1 }, JC = { class: "pe-title" }, QC = ["disabled"], ez = { class: "pe-fields" }, tz = ["max", "value"], nz = ["max", "value"], oz = { class: "pe-formats" }, sz = ["aria-pressed", "onClick"], az = { class: "pe-note" }, iz = { class: "pe-filename" }, rz = {
  __name: "PhotoExport",
  props: { model: { type: Object, required: !0 }, filename: String, busy: Boolean },
  emits: ["download"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"), a = [
      ["image/png", "PNG", "png"],
      ["image/jpeg", "JPEG", "jpg"],
      ...s ? [["image/webp", "WebP", "webp"]] : []
    ], i = /* @__PURE__ */ K("image/png"), r = /* @__PURE__ */ K(92), c = /* @__PURE__ */ K(n.model.width), d = /* @__PURE__ */ K(n.model.height), u = U(() => {
      const g = (n.filename || "").replace(/\.(png|jpe?g|webp)$/i, "").replace(/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "").trim(), w = a.find(([x]) => i.value === x)[2];
      return (g || f("Foto")) + "." + w;
    });
    function h(g, w) {
      const x = $s(g, w, n.model.width / n.model.height);
      c.value = x.width, d.value = x.height;
    }
    function p(g, w) {
      const x = w ? n.model.width : n.model.height, k = Te(Math.round(g.target.valueAsNumber || x), 1, x);
      h(w ? k : n.model.width, w ? n.model.height : k), g.target.value = w ? c.value : d.value;
    }
    function m() {
      h(n.model.width, n.model.height);
    }
    be([() => n.model.width, () => n.model.height], m);
    function v() {
      o(
        "download",
        { type: i.value, width: c.value, height: d.value, quality: r.value / 100 },
        u.value
      );
    }
    return (g, w) => (y(), $("div", UC, [
      b("h3", null, M(l(f)("Downloaden")), 1),
      b("div", WC, [
        (y(), $(J, null, me(a, ([x, k]) => b("button", {
          type: "button",
          key: x,
          "aria-pressed": i.value === x,
          onClick: (_) => i.value = x
        }, M(k), 9, KC)), 64))
      ]),
      i.value !== "image/png" ? (y(), $("div", GC, [
        b("div", XC, [
          b("span", null, M(l(f)("Kwaliteit")), 1),
          b("span", null, M(r.value) + "%", 1)
        ]),
        b("input", {
          type: "range",
          min: "10",
          max: "100",
          value: r.value,
          "aria-label": l(f)("Kwaliteit"),
          style: Pe({ "--pe-level": (r.value - 10) / 0.9 + "%" }),
          onInput: w[0] || (w[0] = (x) => r.value = x.target.valueAsNumber)
        }, null, 44, ZC)
      ])) : T("", !0),
      i.value === "image/jpeg" ? (y(), $("p", YC, M(l(f)("Transparante delen krijgen een witte achtergrond.")), 1)) : T("", !0),
      b("div", JC, [
        b("h4", null, M(l(f)("Afmetingen in pixels")), 1),
        b("button", {
          type: "button",
          class: "pe-link",
          disabled: c.value === e.model.width && d.value === e.model.height,
          onClick: m
        }, M(l(f)("Origineel")), 9, QC)
      ]),
      b("div", ez, [
        b("label", null, [
          ce(M(l(f)("Breedte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.width,
            value: c.value,
            onChange: w[1] || (w[1] = (x) => p(x, !0))
          }, null, 40, tz)
        ]),
        b("label", null, [
          ce(M(l(f)("Hoogte")), 1),
          b("input", {
            type: "number",
            min: "1",
            max: e.model.height,
            value: d.value,
            onChange: w[2] || (w[2] = (x) => p(x, !1))
          }, null, 40, nz)
        ])
      ]),
      b("div", oz, [
        (y(), $(J, null, me([1, 0.75, 0.5, 0.25], (x) => b("button", {
          type: "button",
          key: x,
          "aria-pressed": c.value === Math.max(1, Math.round(e.model.width * x)) && d.value === Math.max(1, Math.round(e.model.height * x)),
          onClick: (k) => h(Math.max(1, Math.round(e.model.width * x)), Math.max(1, Math.round(e.model.height * x)))
        }, M(x * 100) + "% ", 9, sz)), 64))
      ]),
      b("div", az, [
        N(l(Ca)),
        b("p", null, M(l(f)(
          "De download bevat geen originele cameragegevens of gps-locatie. Opslaan in Nextcloud maakt een PNG op volledige grootte."
        )), 1)
      ]),
      b("button", {
        class: "pe-primary",
        type: "button",
        onClick: v
      }, [
        N(l(To)),
        ce(M(e.busy ? l(f)("Bezig met exporteren…") : l(f)("Bestand downloaden")), 1)
      ]),
      b("p", iz, M(u.value), 1)
    ]));
  }
}, lz = ["aria-label"], cz = {
  key: 0,
  class: "pe-loading",
  role: "status"
}, uz = {
  key: 0,
  class: "pe-top"
}, dz = { class: "pe-group-actions" }, fz = ["disabled", "title", "aria-label"], hz = ["disabled", "title", "aria-label"], pz = ["disabled", "title", "aria-label"], vz = { class: "pe-group-actions" }, mz = ["disabled", "aria-pressed", "title"], gz = ["disabled", "aria-pressed"], yz = {
  key: 1,
  class: "pe-inspector"
}, bz = ["aria-label"], wz = ["title", "aria-label", "disabled", "aria-pressed", "onClick"], kz = ["disabled"], xz = {
  key: 0,
  class: "pe-alert",
  role: "alert"
}, $z = ["aria-label"], Mz = {
  key: 0,
  class: "pe-apply"
}, _z = ["disabled"], Cz = ["disabled"], zz = {
  __name: "PhotoEditor",
  props: { active: Boolean, source: Blob, filename: String, readOnly: Boolean },
  emits: ["dirty", "ready", "error"],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, {
      image: a,
      model: i,
      preview: r,
      message: c,
      status: d,
      history: u,
      tool: h,
      compare: p,
      busy: m,
      locked: v,
      pending: g,
      ratio: w,
      retouch: x,
      selection: k,
      caption: _,
      apply: z,
      cancel: S,
      select: C,
      switchTool: E,
      saved: B,
      context: D,
      execute: V,
      edit: F,
      serialize: H
    } = c_(o, s);
    t({ saved: B, context: D, execute: V, serialize: () => H() });
    const Z = [
      ["adjust", W6, f("Aanpassen")],
      ["filters", X2, f("Filters")],
      ["crop", Km, f("Bijsnijden")],
      ["retouch", yi, f("Retouche")],
      ["text", sf, f("Tekst")],
      ["redact", H6, f("Afschermen")]
    ], ie = {
      heal: f("Slim vullen toepassen"),
      erase: f("Selectie wissen uit foto"),
      blur: f("Selectie vervagen"),
      mosaic: f("Selectie pixeleren"),
      color: f("Vullen met kleur")
    }, le = {
      get retouch() {
        return ie[x.options.effect];
      },
      crop: f("Bijsnijden"),
      text: f("Tekst toevoegen"),
      redact: f("Afschermen")
    }, L = U(() => Object.hasOwn(le, h.value)), O = /* @__PURE__ */ K(null), R = U(() => h.value === "retouch" && (!x.result || x.before || x.drawing));
    function G() {
      g.value ? h.value === "retouch" && !x.redaction ? x.undo() : S() : F("photo.undo");
    }
    function re() {
      p.value = !1, x.fromRedact(k.value);
    }
    be(h, () => O.value?.scrollTo(0, 0), { flush: "post" }), be(
      c,
      (Y) => {
        Y && O.value?.scrollTo(0, 0);
      },
      { flush: "post" }
    );
    function te({ x: Y, y: X }) {
      _.value = {
        ..._.value,
        x: Te(Y, 0, i.value.width - 1),
        y: Te(X, 0, i.value.height - _.value.size)
      };
    }
    function ue(Y, X) {
      X !== "enter" && !(X === "s" && (Y.ctrlKey || Y.metaKey)) || (Y.target.blur(), X === "enter" && (Y.preventDefault(), Y.target.focus({ preventScroll: !0 })));
    }
    function he(Y, X) {
      if (X === "enter" && h.value === "retouch" && g.value && !R.value && Y.target.matches(".pe-viewport"))
        return z(), !0;
      if (X !== "escape") return !1;
      if (p.value) p.value = !1;
      else if (g.value) S();
      else return !1;
      return !0;
    }
    function xe(Y) {
      if (v.value || !i.value || Y.isComposing || Y.defaultPrevented) return;
      const X = Y.key.toLowerCase();
      if (Y.target.type === "number" && ue(Y, X), he(Y, X)) {
        Y.preventDefault();
        return;
      }
      if (Y.target.closest("input:not([type=range]),textarea,select,[contenteditable=true]")) return;
      if (X === "b" && !Y.altKey && !Y.metaKey && !Y.ctrlKey && !Y.repeat && !g.value && Bo(i.value)) {
        p.value = !p.value, Y.preventDefault();
        return;
      }
      if (!(Y.ctrlKey || Y.metaKey) || Y.altKey || !["y", "z"].includes(X)) return;
      Y.preventDefault(), Y.stopPropagation();
      const A = X === "y" || Y.shiftKey;
      if (g.value) {
        A || G();
        return;
      }
      F(A ? "photo.redo" : "photo.undo");
    }
    async function _e(Y, X) {
      c.value = "";
      try {
        const A = await H(Y);
        if (!o.active || o.readOnly) return;
        const ee = document.createElement("a");
        ee.href = URL.createObjectURL(A), ee.download = X, ee.click(), setTimeout(() => URL.revokeObjectURL(ee.href), 3e4);
      } catch (A) {
        c.value = A.message;
      }
    }
    return (Y, X) => (y(), $("div", {
      class: "pe-editor",
      "aria-label": l(f)("Fotobewerker"),
      role: "region",
      onKeydown: xe
    }, [
      l(i) ? (y(), $("div", {
        key: 1,
        class: Ye(["pe-layout", { "pe-view-only": e.readOnly }])
      }, [
        e.readOnly ? T("", !0) : (y(), $("div", uz, [
          b("div", dz, [
            b("button", {
              type: "button",
              disabled: l(v) || !l(g) && !l(d).canUndo,
              class: "pe-icon",
              title: l(f)("Ongedaan maken"),
              "aria-label": l(f)("Ongedaan maken"),
              onClick: G
            }, [
              N(l(lr))
            ], 8, fz),
            b("button", {
              type: "button",
              disabled: l(v) || l(g) || !l(d).canRedo,
              class: "pe-icon",
              title: l(f)("Opnieuw uitvoeren"),
              "aria-label": l(f)("Opnieuw uitvoeren"),
              onClick: X[0] || (X[0] = (A) => l(F)("photo.redo"))
            }, [
              N(l(jc))
            ], 8, hz),
            b("button", {
              type: "button",
              disabled: l(v) || l(g) || !l(d).changed,
              title: l(f)("Alle bewerkingen herstellen"),
              "aria-label": l(f)("Alle bewerkingen herstellen"),
              onClick: X[1] || (X[1] = (A) => l(F)("photo.reset"))
            }, [
              N(l(Po)),
              b("span", null, M(l(f)("Herstellen")), 1)
            ], 8, pz)
          ]),
          b("div", vz, [
            b("button", {
              type: "button",
              disabled: l(v) || l(g) || !l(Bo)(l(i)),
              "aria-pressed": l(p),
              title: l(f)("Vergelijk kleuren met behoud van uitsnede en afschermingen"),
              onClick: X[2] || (X[2] = (A) => p.value = !l(p))
            }, [
              N(l(N2)),
              ce(M(l(f)("Vergelijken")), 1)
            ], 8, mz),
            b("button", {
              type: "button",
              class: "pe-secondary",
              disabled: l(v),
              "aria-pressed": l(h) === "export",
              onClick: X[3] || (X[3] = (A) => l(E)(l(h) === "export" ? "adjust" : "export"))
            }, [
              N(l(To)),
              ce(M(l(f)("Exporteren")), 1)
            ], 8, gz)
          ])
        ])),
        N(L_, {
          image: l(a),
          model: l(r),
          sample: !e.source,
          active: e.active,
          locked: l(v),
          compare: l(p),
          tool: l(h),
          selection: l(k),
          ratio: l(w),
          retouch: l(x),
          caption: l(_),
          onSelect: l(C),
          onPlace: te,
          onError: X[4] || (X[4] = (A) => c.value = A)
        }, null, 8, ["image", "model", "sample", "active", "locked", "compare", "tool", "selection", "ratio", "retouch", "caption", "onSelect"]),
        e.readOnly ? T("", !0) : (y(), $("div", yz, [
          b("div", {
            class: "pe-tools",
            role: "group",
            "aria-label": l(f)("Fotogereedschap")
          }, [
            (y(), $(J, null, me(Z, ([A, ee, Se]) => b("button", {
              type: "button",
              key: A,
              title: Se,
              "aria-label": Se,
              disabled: l(v),
              "aria-pressed": l(h) === A,
              onClick: (j) => l(E)(A)
            }, [
              (y(), ae(Et(ee))),
              b("span", null, M(Se), 1)
            ], 8, wz)), 64))
          ], 8, bz),
          b("fieldset", {
            class: "pe-panel",
            ref_key: "panel",
            ref: O,
            disabled: l(v)
          }, [
            l(c) ? (y(), $("div", xz, [
              b("span", null, M(l(c)), 1),
              b("button", {
                type: "button",
                class: "pe-icon",
                "aria-label": l(f)("Sluiten"),
                onClick: X[5] || (X[5] = (A) => c.value = "")
              }, [
                N(l(kt))
              ], 8, $z)
            ])) : T("", !0),
            l(h) === "adjust" ? (y(), ae(AC, {
              key: 1,
              model: l(i),
              image: l(a),
              onEdit: l(F),
              onEnd: X[6] || (X[6] = (A) => l(u).end())
            }, null, 8, ["model", "image", "onEdit"])) : l(h) === "filters" ? (y(), ae(IC, {
              key: 2,
              model: l(i),
              image: l(a),
              onEdit: l(F)
            }, null, 8, ["model", "image", "onEdit"])) : l(h) === "retouch" ? (y(), ae(wC, {
              key: 3,
              model: l(i),
              state: l(x)
            }, null, 8, ["model", "state"])) : l(h) === "crop" || l(h) === "redact" ? (y(), ae(U_, {
              key: 4,
              selection: l(k),
              ratio: l(w),
              model: l(i),
              pending: l(g),
              redact: l(h) === "redact",
              "can-fill-last": !!l(x).recent,
              onFill: re,
              onSelect: l(C),
              onRatio: X[7] || (X[7] = (A) => w.value = A),
              onEdit: l(F)
            }, null, 8, ["selection", "ratio", "model", "pending", "redact", "can-fill-last", "onSelect", "onEdit"])) : l(h) === "text" ? (y(), ae(HC, {
              key: 5,
              model: l(i),
              caption: l(_),
              onCaption: X[8] || (X[8] = (A) => _.value = A)
            }, null, 8, ["model", "caption"])) : (y(), ae(rz, {
              key: 6,
              model: l(i),
              filename: e.filename,
              busy: l(m),
              onDownload: _e
            }, null, 8, ["model", "filename", "busy"]))
          ], 8, kz),
          L.value ? (y(), $("div", Mz, [
            b("button", {
              type: "button",
              disabled: l(v),
              onClick: X[9] || (X[9] = (A) => l(g) ? l(S)() : l(E)("adjust"))
            }, M(l(f)("Annuleren")), 9, _z),
            b("button", {
              type: "button",
              class: "pe-primary",
              disabled: l(v) || !l(g) || R.value,
              onClick: X[10] || (X[10] = (...A) => l(z) && l(z)(...A))
            }, [
              N(l(or)),
              ce(M(le[l(h)]), 1)
            ], 8, Cz)
          ])) : T("", !0)
        ]))
      ], 2)) : (y(), $("div", cz, M(l(c) || l(f)("Foto laden…")), 1))
    ], 40, lz));
  }
}, yt = {
  select: { label: f("Selecteren"), key: "V", icon: rr },
  hand: { label: f("Verschuiven"), key: "H", icon: Oc },
  note: { label: f("Plaknotitie"), key: "N", icon: s8 },
  text: { label: f("Tekst"), key: "T", icon: sf },
  rectangle: { label: f("Rechthoek"), key: "R", icon: bs },
  ellipse: { label: f("Ellips"), key: "O", icon: jm },
  diamond: { label: f("Ruit"), key: "D", icon: Xm },
  arrow: { label: f("Pijl"), key: "A", icon: nr },
  pen: { label: f("Pen"), key: "P", icon: w6 },
  comment: { label: f("Opmerking"), key: "C", icon: yl },
  frame: { label: f("Kader"), key: "F", icon: ar }
}, Yr = ["rectangle", "ellipse", "diamond"], Sz = [
  ["Ctrl / ⌘ + Z", f("Ongedaan maken")],
  ["Ctrl / ⌘ + Shift + Z", f("Opnieuw uitvoeren")],
  ["Ctrl / ⌘ + X", f("Knippen")],
  ["Ctrl / ⌘ + V", f("Plakken")],
  ["Ctrl / ⌘ + D", f("Dupliceren")],
  ["Ctrl / ⌘ + A", f("Alles selecteren")],
  ["Ctrl / ⌘ + F", f("Zoeken op bord")],
  ["Shift + 1", f("Alles in beeld")],
  ["Shift + 2", f("Inzoomen op selectie")],
  [f("Spatie + slepen"), f("Verschuiven")],
  [f("Shift + klik"), f("Meer objecten selecteren")],
  ["Enter", f("Tekst bewerken of object plaatsen")],
  ["Ctrl / ⌘ + Enter", f("Tekst opslaan")],
  ["[ / ]", f("Objecten kiezen")],
  ["Esc", f("Annuleren")]
];
function Ai(e, t, n) {
  e.select([]), e.tool.value = n, t.stage.value.focus({ preventScroll: !0 });
}
function Ez(e, t, n, o, s, a) {
  const i = () => t.selected.value.length > 0;
  function r(v, g) {
    const w = {
      z: () => !e.readOnly && !s.cancelCut() && t.reverse(g.shiftKey),
      y: () => !e.readOnly && t.reverse(!0),
      d: () => !e.readOnly && i() && s.run("duplicate"),
      a: () => t.select(t.sorted.value),
      f: () => {
        t.panel.value = "find";
      }
    };
    return Object.hasOwn(w, v) ? w[v] : null;
  }
  function c() {
    const v = t.tool.value;
    if (v === "comment") {
      a.place({ x: n.camera.x, y: n.camera.y });
      return;
    }
    ["select", "hand", "pen"].includes(v) ? t.selected.value.length === 1 && t.edit(t.selected.value[0]) : t.create(v);
  }
  function d() {
    o.cancel(), t.panel.value ? t.panel.value = "" : t.draft.value ? t.draft.value = null : s.cancelCut() || t.select([]), n.stage.value.focus({ preventScroll: !0 });
  }
  function u(v, g) {
    const w = g ? 10 : 1, x = (+(v === "arrowright") - +(v === "arrowleft")) * w, k = (+(v === "arrowdown") - +(v === "arrowup")) * w;
    if (i() && !e.readOnly) s.shift(x, k);
    else {
      const _ = n.middle();
      n.place(n.camera, { x: _.x - x * 40, y: _.y - k * 40 });
    }
  }
  function h(v) {
    const g = t.sorted.value;
    if (!g.length) return;
    const w = g.findIndex((S) => S.id === t.ids.value[0]), x = w === -1 ? v > 0 ? 0 : g.length - 1 : (w + v + g.length) % g.length, k = g[x], _ = n.screen(k), z = n.workspace("selection");
    _.x < z.x || _.y < z.y || _.x + k.w * n.camera.zoom > z.x + z.width || _.y + k.h * n.camera.zoom > z.y + z.height ? t.focus(k) : t.select([k]);
  }
  function p(v, g) {
    if (v === "+" || v === "=") return () => n.zoom(n.camera.zoom * 1.25);
    if (v === "-") return () => n.zoom(n.camera.zoom / 1.25);
    if (v === "0") return () => n.zoom(1);
    if (g.shiftKey && g.code === "Digit1") return () => n.fit(t.sorted.value);
    if (g.shiftKey && g.code === "Digit2" && i())
      return () => n.fit(t.displayedSelection.value, 2, "selection");
    if (v.startsWith("arrow")) return () => u(v, g.shiftKey);
    if (v === "[" || v === "]") return () => h(v === "]" ? 1 : -1);
  }
  function m(v) {
    const g = v.key.toLowerCase();
    if (g === "escape") return d;
    if (v.ctrlKey || v.metaKey) return r(g, v);
    if (v.target !== n.stage.value || v.altKey || t.draft.value) return null;
    if (g === " ")
      return () => {
        o.space.value = !0;
      };
    if (g === "?")
      return () => {
        t.panel.value = "shortcuts";
      };
    const w = p(g, v);
    if (w) return w;
    if (g === "enter") return c;
    if (e.readOnly && !["h", "v"].includes(g)) return null;
    if (["delete", "backspace"].includes(g) && i()) return () => s.run("delete");
    const x = Object.keys(yt).find((k) => yt[k].key.toLowerCase() === g);
    if (x) return () => Ai(t, n, x);
  }
  return (v) => {
    if (!e.active || !t.ready.value || v.isComposing || v.target.matches("input,textarea,select") && v.key !== "Escape") return;
    const g = m(v);
    g && (v.preventDefault(), v.stopPropagation(), t.safely(g));
  };
}
function Du(e, t, n) {
  const { width: o, height: s } = e, a = n === "slideshow", i = !a && (o <= 760 || s <= 580), r = a || i ? 19 : 94, c = a ? 26 : i ? 78 : 92, d = n === "selection" && s > 350 ? 146 : c, u = a ? 19 : t.right || (i ? 19 : 32), h = a ? 92 : t.bottom || (i ? 126 : 92);
  return { x: r, y: d, width: Math.max(1, o - r - u), height: Math.max(1, s - d - h) };
}
const da = ({ x: e, y: t, width: n, height: o }) => ({ x: e + n / 2, y: t + o / 2 });
function Oz(e, t) {
  const n = /* @__PURE__ */ Le({});
  let o;
  function s(a, i) {
    be(
      [a, i, t],
      () => {
        o?.disconnect();
        const r = e.value, c = !i.value && r?.parentElement.querySelector(".wb-comments,.wb-voting"), d = () => {
          const u = {};
          c?.offsetWidth && (c.offsetLeft > 175 ? u.right = t.width - c.offsetLeft + 22 : c.classList.contains("wb-comments") && (u.bottom = t.height - c.offsetTop + 14)), (u.right !== n.value.right || u.bottom !== n.value.bottom) && (n.value = u);
        };
        c && (o = new ResizeObserver(d), o.observe(c)), d();
      },
      { flush: "post" }
    );
  }
  return nt(() => o?.disconnect()), { dock: n, track: s };
}
function jz(e, t) {
  const n = t.workspace(), o = t.screen(e), s = Ze(o.x, n.x, n.x + Math.max(0, n.width - 39)), a = Ze(o.y, n.y + Math.min(n.height, 40), n.y + n.height);
  (o.x !== s || o.y !== a) && t.place(e, { x: s, y: a });
}
function Az() {
  const e = /* @__PURE__ */ K(null), t = /* @__PURE__ */ ro({ width: 0, height: 0 }), { dock: n, track: o } = Oz(e, t), s = (C = "artwork") => Du(t, n.value, C), a = /* @__PURE__ */ ro({ x: 0, y: 0, zoom: 1 }), i = () => ({ x: t.width / 2, y: t.height / 2 }), r = (C) => {
    const E = e.value.getBoundingClientRect();
    return { x: C.clientX - E.left, y: C.clientY - E.top };
  }, c = (C) => ({
    x: Tt(a.x + (C.x - t.width / 2) / a.zoom),
    y: Tt(a.y + (C.y - t.height / 2) / a.zoom)
  }), d = (C) => ({
    x: t.width / 2 + (C.x - a.x) * a.zoom,
    y: t.height / 2 + (C.y - a.y) * a.zoom
  }), u = U(() => {
    const C = d({ x: 0, y: 0 });
    return "translate(" + [C.x, C.y] + ") scale(" + a.zoom + ")";
  }), h = U(() => {
    const C = d({ x: 0, y: 0 });
    let E = 24 * a.zoom;
    for (; E < 16; ) E *= 2;
    for (; E > 36; ) E /= 2;
    return {
      backgroundSize: E + "px " + E + "px",
      backgroundPosition: C.x - E / 2 + "px " + (C.y - E / 2) + "px"
    };
  }), p = U(() => {
    const C = (t.width + 140) / a.zoom, E = (t.height + 140) / a.zoom;
    return { x: a.x - C / 2, y: a.y - E / 2, w: C, h: E };
  });
  function m(C, E, B = a.zoom) {
    a.zoom = Ze(B, 5e-5, 5), a.x = Tt(C.x - (E.x - t.width / 2) / a.zoom), a.y = Tt(C.y - (E.y - t.height / 2) / a.zoom);
  }
  function v(C, E = i()) {
    m(c(E), E, C);
  }
  function g(C) {
    const E = C.deltaMode ? 22 : 1;
    if (C.shiftKey || Math.abs(C.deltaX) > Math.abs(C.deltaY)) {
      a.x = Tt(a.x + (C.deltaX || C.deltaY) * E / a.zoom);
      return;
    }
    const B = -C.deltaY * E * (C.ctrlKey ? 9e-3 : 25e-4);
    v(a.zoom * Math.exp(Ze(B, -0.75, 0.75)), r(C));
  }
  let w = null, x;
  const k = () => {
    x = null;
  };
  function _(C, E = 1, B = "artwork") {
    if (!t.width || !t.height) {
      w = () => _(C, E, B);
      return;
    }
    if (w = null, !C.length) {
      k(), m({ x: 0, y: 0 }, i(), 1);
      return;
    }
    const D = Ot(C, 14), F = B === "selection" || B === "focus" ? Du(t, {}, B) : s(B);
    m(Yt(D), da(F), Math.min(E, F.width / D.w, F.height / D.h)), x = B === "artwork" ? { ...a, maxZoom: E } : null;
  }
  function z(C) {
    o(C.panel, C.presenting), be(
      [n, t],
      () => {
        !x || !t.width || !t.height || C.presenting.value || C.draft.value || a.x === x.x && a.y === x.y && a.zoom === x.zoom && _(C.sorted.value, x.maxZoom);
      },
      { flush: "post" }
    );
  }
  let S;
  return lt(() => {
    const C = () => {
      t.width = e.value.clientWidth, t.height = e.value.clientHeight, t.width && t.height && w?.();
    };
    S = new ResizeObserver(C), S.observe(e.value), C();
  }), nt(() => S?.disconnect()), {
    stage: e,
    size: t,
    camera: a,
    middle: i,
    local: r,
    world: c,
    screen: d,
    transform: u,
    grid: h,
    visible: p,
    place: m,
    zoom: v,
    wheel: g,
    fit: _,
    workspace: s,
    trackPanels: z,
    keepPosition: k
  };
}
const ns = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), a1 = (e) => new Map(e.map((t) => [t.id, t]));
function Jr(e, { upserts: t = [], deletes: n = [] }) {
  Me(Array.isArray(t) && Array.isArray(n)), Me(t.length <= uo && n.length <= uo && n.every(Cn));
  const o = t.map(yc), s = /* @__PURE__ */ new Set([...n, ...o.map((d) => d.id)]);
  Me(s.size === t.length + n.length);
  const a = a1(e), i = new Map(a);
  for (const d of n) i.delete(d);
  for (const d of o) i.set(d.id, d);
  const r = [];
  for (const d of s)
    ns(a.get(d), i.get(d)) || r.push({ id: d, from: a.get(d), to: i.get(d) });
  if (!r.length) return null;
  const c = [...i.values()];
  return pi(c), { next: c, edits: r, size: JSON.stringify(r).length };
}
const Ru = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function Lz(e, t, n) {
  const o = { ...e, votes: { ...e.votes } }, s = Ru.every((a) => ns(e[a], n[a]));
  for (const a of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    a === "votes" || ns(t[a], n[a]) || e.locked && a !== "locked" || (Ru.includes(a) ? s : ns(e[a], n[a])) && (Object.hasOwn(t, a) ? o[a] = t[a] : delete o[a]);
  for (const a of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(n.votes)]))
    t.votes[a] === n.votes[a] || e.votes[a] !== n.votes[a] || (t.votes[a] ? o.votes[a] = !0 : delete o.votes[a]);
  return o;
}
function Tz(e, t) {
  const n = a1(e), o = { upserts: [], deletes: [] }, s = new Set(e.filter((a) => a.type === "comment").map((a) => a.parent));
  for (const { id: a, from: i, to: r } of t) {
    const c = n.get(a);
    ns(c, r) ? i ? o.upserts.push(i) : s.has(a) || o.deletes.push(a) : c && i && r && c.type === r.type && o.upserts.push(Lz(c, i, r));
  }
  return o;
}
function Pz(e, t) {
  e.push(t);
  let n = 0;
  for (let o = e.length - 1; o >= 0; --o)
    if (n += e[o].size, e.length - o > 100 || n > 12 * 1024 * 1024) {
      e.splice(0, o + 1);
      break;
    }
}
function Fl(e = []) {
  let t = e;
  const n = [], o = [];
  function s(r, c) {
    if (!r) return null;
    const { next: d, edits: u, size: h } = r;
    return c && Pz(c, { edits: u, size: h }), t = d, {
      upserts: u.filter((p) => p.to).map((p) => p.to),
      deletes: u.filter((p) => !p.to).map((p) => p.id)
    };
  }
  const a = (r) => r.at(-1)?.edits.every(({ from: c, to: d }) => (d ?? c).type !== "comment") ?? !1;
  function i(r, c, d) {
    if (!r.length || d && !a(r)) return null;
    const u = Jr(t, Tz(t, r.at(-1).edits));
    return r.pop(), s(u, c);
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
      const c = s(Jr(t, r), n);
      return c && (o.length = 0), c;
    },
    undo(r = !1) {
      return i(n, o, r);
    },
    redo(r = !1) {
      return i(o, n, r);
    },
    applyPatch(r) {
      s(Jr(t, r));
    },
    replace(r) {
      const c = a1(t);
      t = Qi({ version: 1, items: r }).items.map((u) => {
        const h = c.get(u.id);
        return ns(u, h) ? h : u;
      });
    }
  };
}
function Iz({ base: e, text: t, fresh: n }, o, s) {
  const a = Math.max(0, ...s.map((i) => i.z)) + 1;
  return n ? t.trim() || e.type !== "text" ? { ...e, text: t, z: a } : null : t === e.text || o?.text === t ? null : !o || o.locked || o.text !== e.text ? un({ ...e, text: t, id: gs(), votes: {}, z: a }, e.w + 24, 0) : { ...o, text: t };
}
function Dz(e, { ready: t, draft: n, index: o, items: s, commit: a, accept: i, select: r, notice: c }) {
  let d;
  const u = () => n.value && Iz(n.value, o.value.get(n.value.base.id), s.value);
  function h(w) {
    w && n.value && ((n.value.fresh || w.id !== n.value.base.id) && r([w]), !n.value.fresh && w.id !== n.value.base.id && c(f("Iemand anders heeft dit object gewijzigd. Jouw tekst staat in een kopie."))), n.value = null;
  }
  function p() {
    if (!n.value || e.readOnly) return;
    const w = u();
    w && a([w]), h(w);
  }
  async function m() {
    return Me(t.value), p(), pi(s.value);
  }
  async function v() {
    Me(t.value), d = null;
    const w = u(), x = Fl(s.value);
    w && x.commit({ upserts: [w] });
    const k = pi(x.items);
    return d = { base: s.value, draft: n.value, text: n.value?.text, entry: w }, k;
  }
  function g() {
    return Me(d && s.value === d.base && n.value === d.draft && n.value?.text === d.text), d.entry && i(d.entry), h(d.entry), d = null, s.value;
  }
  return { finish: p, serialize: m, serializeCopy: v, acceptCopy: g };
}
function Rz(e, t, n) {
  const o = /* @__PURE__ */ K(!1), s = /* @__PURE__ */ Le([]), a = U(() => s.value.filter((A) => A.type !== "comment")), i = U(() => new Map(a.value.map((A) => [A.id, A]))), r = U(() => a.value.map((A) => so(A, i.value)).sort(wc)), c = U(() => r.value.filter((A) => A.type === "frame")), d = /* @__PURE__ */ K(""), u = /* @__PURE__ */ K(!1), h = /* @__PURE__ */ K([]), p = U(() => h.value.map((A) => i.value.get(A)).filter(Boolean)), m = U(() => p.value.map((A) => so(A, i.value))), v = /* @__PURE__ */ K(!1), g = /* @__PURE__ */ K(!1), w = /* @__PURE__ */ K(null), x = /* @__PURE__ */ K(""), k = /* @__PURE__ */ K("select"), _ = /* @__PURE__ */ K({}), z = /* @__PURE__ */ K("");
  let S = Fl(), C, E = !1;
  function B(A) {
    clearTimeout(C), x.value = A, C = setTimeout(() => {
      x.value = "";
    }, 5e3);
  }
  function D(A) {
    try {
      return A();
    } catch (ee) {
      B(ee.message);
    }
  }
  function V() {
    if (Me(o.value && e.active), e.readOnly) throw Error(f("Dit whiteboard is alleen-lezen."));
  }
  function F(A) {
    return s.value = S.items, h.value = h.value.filter((ee) => i.value.has(ee)), !h.value.length && z.value === "detail" && (z.value = ""), v.value = S.canUndo, g.value = S.canRedo, A && (t("patch", A), t("dirty", !0)), !!A;
  }
  function H(A, ee = []) {
    return V(), F(S.commit({ upserts: A, deletes: ee }));
  }
  function Z(A = !1, ee = !1) {
    V();
    const Se = A ? S.canRedo : S.canUndo, j = A ? S.redo(ee) : S.undo(ee);
    return !j && Se && !ee && B(f("Het object is intussen gewijzigd. De eerdere stappen blijven behouden.")), F(j);
  }
  function ie(A) {
    S.replace(A), F();
  }
  function le(A) {
    S.applyPatch(A), F();
  }
  function L(A) {
    h.value = A.map((ee) => ee.id), k.value = "select", z.value = "";
  }
  function O(A, ee = !0) {
    const Se = Math.max(0, ...s.value.map((j) => j.z)) + 1;
    return H(A.map((j, P) => ({ ...j, z: Se + P }))), ee && L(A), A.map((j) => j.id);
  }
  function R(A) {
    const ee = new Set(A.map((P) => P.id)), j = a.value.filter(
      (P) => P.type === "arrow" && !ee.has(P.id) && (ee.has(P.from) || ee.has(P.to))
    ).map((P) => {
      const W = j2(P, i.value);
      return P.from && !ee.has(P.from) && (W.from = P.from), P.to && !ee.has(P.to) && (W.to = P.to), W;
    });
    H(j, [...ee]);
  }
  function G(A) {
    Me(gn(A));
    const ee = un({ ...A, id: gs(), votes: {}, text: "", locked: !1 }, A.w + 90, 0);
    O([$c(A, ee), ee], !1), he(i.value.get(ee.id));
  }
  function re(A) {
    const ee = Ot(r.value), Se = Ot(A), j = Yt(Se), P = ee ? { x: ee.x + ee.w + 100 + Se.w / 2, y: ee.y + Se.h / 2 } : n.camera, W = A.map((I) => un(I, P.x - j.x, P.y - j.y)), q = O(W, !1);
    return L([]), n.fit(W), q;
  }
  function te(A, ee = !1) {
    const Se = Ec(A, { x: 0, y: 0 });
    if (ee) for (const j of Se) j.type === "note" && (j.text = "");
    return re(Se);
  }
  function ue(A) {
    Me(A), L([A]), n.fit([so(A, i.value)], 1.4, e.readOnly ? "focus" : "selection"), n.stage.value.focus({ preventScroll: !0 });
  }
  function he(A, ee = !1) {
    if (!(!A || ["pen", "arrow"].includes(A.type))) {
      if (e.readOnly || A.locked) {
        !ee && A.text && (L([A]), z.value = "detail");
        return;
      }
      L(ee ? [] : [A]), w.value = { base: A, text: A.text, fresh: ee };
    }
  }
  function xe(A, ee = n.camera) {
    const Se = _.value[A], j = bc(fo(A, Se ? { color: Se } : {}), ee);
    _e(j);
  }
  function _e(A) {
    ["note", "text", "frame"].includes(A.type) ? he(A, !0) : O([A], A.type !== "pen");
  }
  const Y = Dz(e, {
    ready: o,
    draft: w,
    index: i,
    items: s,
    commit: H,
    select: L,
    notice: B,
    accept(A) {
      S.commit({ upserts: [A] }), F();
    }
  });
  function X(A) {
    Me(A && Cn(e.actor));
    const ee = { ...A.votes };
    return Object.hasOwn(ee, e.actor) ? delete ee[e.actor] : ee[e.actor] = !0, H([{ ...A, votes: ee }]), Object.hasOwn(ee, e.actor);
  }
  return be(
    () => e.readOnly,
    (A) => {
      A && (w.value?.text === w.value?.base.text && (w.value = null), z.value !== "comments" && L([]));
    }
  ), lt(async () => {
    try {
      const A = await E2(e.source);
      if (E) return;
      S = Fl(A.items), F(), o.value = !0, n.fit(r.value), t("ready");
    } catch (A) {
      E || t("error", A.message);
    }
  }), nt(() => {
    E = !0, clearTimeout(C);
  }), {
    items: s,
    sorted: r,
    index: i,
    artwork: a,
    frames: c,
    presenting: d,
    commenting: u,
    canReverse: (A) => S.canReverse(A),
    ids: h,
    selected: p,
    displayedSelection: m,
    canUndo: v,
    canRedo: g,
    draft: w,
    message: x,
    tool: k,
    palette: _,
    panel: z,
    ready: o,
    notice: B,
    safely: D,
    writable: V,
    commit: H,
    reverse: Z,
    applyRemote: ie,
    applyPatch: le,
    select: L,
    insert: O,
    extend: G,
    remove: R,
    append: re,
    template: te,
    focus: ue,
    edit: he,
    create: xe,
    placeItem: _e,
    ...Y,
    vote: X,
    saved: () => t("dirty", !1)
  };
}
const Nu = (e) => Number.isInteger(e) && e > 0 && e <= 65536;
function Nz(e, t, n, o) {
  let s, a = !1, i = null;
  const r = U(() => o.workspace(n.presenting.value ? "slideshow" : "presentation"));
  function c() {
    const m = r.value;
    return {
      ...o.world(da(m)),
      zoom: o.camera.zoom,
      width: Math.round(m.width),
      height: Math.round(m.height)
    };
  }
  function d() {
    const { x: m, y: v, zoom: g, width: w, height: x } = i, k = r.value, _ = Nu(w) && Nu(x), z = _ ? Math.min(1, k.width / w, k.height / x) : 1;
    a = !0, o.place({ x: m, y: v }, _ ? da(k) : o.middle(), g * z), a = !1;
  }
  function u(m) {
    if (!m) {
      i = null;
      return;
    }
    const { x: v, y: g, zoom: w } = m;
    ![v, g, w].every(Number.isFinite) || Math.abs(v) > st || Math.abs(g) > st || w < 5e-5 || w > 5 || (clearTimeout(s), s = null, i = m, o.keepPosition(), d());
  }
  function h() {
    i && (i = null, t("unfollow"));
  }
  function p() {
    s = null, e.active && !i && t("viewport", c());
  }
  return be(r, () => {
    !e.active || !n.ready.value || (i ? d() : s ||= setTimeout(p, 100));
  }), be(
    o.camera,
    () => {
      a || !e.active || !n.ready.value || (h(), s ||= setTimeout(p, 100));
    },
    { flush: "sync" }
  ), nt(() => clearTimeout(s)), { viewport: c, follow: u, unfollow: h };
}
function Bz(e) {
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
function Vz(e, t, n) {
  const o = /* @__PURE__ */ K(null), s = /* @__PURE__ */ K(null), a = /* @__PURE__ */ K(""), i = /* @__PURE__ */ K(!1), r = U(() => Bz(t.items.value)), c = U(() => r.value.find(({ root: E }) => E.id === o.value)), d = U(() => !!o.value && !c.value), u = U(() => r.value.filter(({ root: E }) => !E.resolved).length), h = U(() => !e.readOnly && Cn(e.actor)), p = U(() => !!a.value.trim()), m = /* @__PURE__ */ ro(/* @__PURE__ */ new Map()), v = U(() => m.size > 0 || p.value);
  function g(E, B = null) {
    p.value && o.value !== null && m.set(o.value, { text: a.value, point: s.value }), o.value = E, a.value = m.get(E)?.text || "", s.value = B || m.get(E)?.point || null, m.delete(E);
  }
  function w(E) {
    h.value && (t.select([]), g("", E), t.panel.value = "comments");
  }
  function x(E, B = !1) {
    t.select([]);
    const D = r.value.find(({ root: V }) => V.id === E)?.root;
    g(E, D ? { x: D.x, y: D.y } : null), t.panel.value = "comments", D && (i.value = D.resolved), B && s.value && pt(() => {
      s.value && o.value === E && n.place(s.value, da(n.workspace()), Math.max(n.camera.zoom, 0.65));
    });
  }
  function k() {
    g(null);
  }
  function _() {
    a.value = "", c.value || k();
  }
  function z(E = !1) {
    Me(h.value && p.value && d.value === E);
    const B = c.value?.root, D = B || s.value;
    Me(D && !B?.resolved);
    const V = (e.displayName?.trim() || f("Deelnemer")).slice(0, 100).replace(new RegExp("\\p{Cs}$", "u"), ""), F = fo("comment", {
      x: D.x,
      y: D.y,
      text: a.value.trim(),
      author: V,
      by: e.actor,
      at: Date.now(),
      parent: B?.id || null,
      resolved: !1
    });
    t.insert([F], !1), a.value = "", x(B?.id || F.id);
  }
  function S() {
    const E = c.value.root;
    t.commit([{ ...E, resolved: !E.resolved }]), k();
  }
  function C(E) {
    Me(E.by === e.actor && (E.parent || !c.value.replies.length)), t.commit([], [E.id]), o.value === E.id && k();
  }
  return be(
    () => t.panel.value,
    (E) => {
      E !== "comments" && k();
    }
  ), be(
    [s, () => n.workspace()],
    () => {
      s.value && t.panel.value === "comments" && jz(s.value, n);
    },
    { flush: "post" }
  ), be([p, t.panel], () => {
    t.commenting.value = t.panel.value === "comments" && p.value;
  }), {
    current: o,
    point: s,
    text: a,
    resolved: i,
    threads: r,
    thread: c,
    detached: d,
    drafts: m,
    hasDrafts: v,
    openCount: u,
    canWrite: h,
    pending: p,
    place: w,
    open: x,
    back: k,
    discard: _,
    post: z,
    toggle: S,
    remove: C
  };
}
const Fz = ["title", "aria-label"], ge = {
  __name: "BoardButton",
  props: { label: { type: String, required: !0 }, shortcut: String, icon: [Object, Function] },
  setup(e) {
    return (t, n) => (y(), $("button", {
      type: "button",
      class: Ye(["wb-button", { "wb-icon-only": e.icon && !t.$slots.default }]),
      title: e.shortcut ? e.label + " (" + e.shortcut + ")" : e.label,
      "aria-label": e.label
    }, [
      e.icon ? (y(), ae(Et(e.icon), {
        key: 0,
        "aria-hidden": "true"
      })) : T("", !0),
      Ed(t.$slots, "default")
    ], 10, Fz));
  }
}, qz = { class: "wb-pins" }, Hz = ["title", "aria-label", "aria-description", "aria-pressed", "onClick"], Uz = { key: 0 }, Wz = ["aria-label"], Kz = { class: "wb-heading" }, Gz = {
  key: 0,
  class: "wb-draft-list"
}, Xz = ["onClick"], Zz = { class: "wb-tabs" }, Yz = { class: "wb-thread-list" }, Jz = ["onClick"], Qz = { class: "wb-initials" }, eS = {
  key: 0,
  class: "wb-empty-comments"
}, tS = { class: "wb-initials" }, nS = {
  key: 2,
  role: "status"
}, oS = ["maxlength", "readonly", "aria-label", "placeholder"], sS = { class: "wb-post-row" }, aS = { key: 1 }, iS = {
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
      canWrite: d,
      pending: u,
      resolved: h,
      detached: p,
      drafts: m,
      open: v,
      back: g,
      discard: w,
      post: x,
      toggle: k,
      remove: _
    } = t.discussion, z = U(() => c.value.filter(({ root: ie }) => ie.resolved === h.value)), S = /* @__PURE__ */ K(null), C = /* @__PURE__ */ K(null), E = new Intl.DateTimeFormat(is, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), B = (ie) => ie.split(/\s+/).slice(0, 2).map((le) => Array.from(le)[0]).join("").toUpperCase();
    function D(ie) {
      const { x: le, y: L } = t.view.screen(ie);
      return { left: le + "px", top: L + "px" };
    }
    const V = U(() => !d.value || !!a.value?.root.resolved), F = U(() => p.value ? f("Als nieuwe opmerking plaatsen") : a.value ? f("Antwoorden") : f("Plaatsen"));
    function H(ie, le) {
      const L = le.length ? " " + le.length : "";
      return f("Opmerking van {name}", { name: ie.author }) + " · " + B(ie.author) + L;
    }
    function Z(ie = !1) {
      V.value || p.value !== ie || !u.value || (o(() => x(ie)), pt(() => {
        C.value && (C.value.scrollTop = C.value.scrollHeight);
      }));
    }
    return be(i, async () => {
      await pt(), i.value && !a.value && S.value?.focus({ preventScroll: !0 });
    }), (ie, le) => (y(), $(J, null, [
      b("div", qz, [
        (y(!0), $(J, null, me(l(c), ({ root: L, replies: O }) => (y(), $(J, {
          key: L.id
        }, [
          !L.resolved || l(s) === L.id ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "wb-pin",
            style: Pe(D(L)),
            title: L.author + " · " + L.text.slice(0, 160),
            "aria-label": H(L, O),
            "aria-description": l(f)("Antwoorden: {count}", { count: O.length }),
            "aria-pressed": l(s) === L.id,
            onClick: (R) => l(v)(L.id)
          }, [
            ce(M(B(L.author)), 1),
            O.length ? (y(), $("small", Uz, M(" " + O.length), 1)) : T("", !0)
          ], 12, Hz)) : T("", !0)
        ], 64))), 128)),
        l(i) && !l(a) ? (y(), $("span", {
          key: 0,
          class: "wb-pin wb-new-pin",
          style: Pe(D(l(i)))
        }, [
          N(l(yl))
        ], 4)) : T("", !0)
      ]),
      l(n) === "comments" ? (y(), $("aside", {
        key: 0,
        class: "wb-box wb-pop wb-comments",
        "aria-label": l(f)("Opmerkingen")
      }, [
        b("div", Kz, [
          l(a) || l(i) ? (y(), ae(ge, {
            key: 0,
            label: l(f)("Terug"),
            icon: l(D2),
            onClick: l(g)
          }, null, 8, ["label", "icon", "onClick"])) : T("", !0),
          b("h3", null, M(l(a) ? l(f)("Gesprek") : l(i) ? l(f)("Nieuwe opmerking") : l(f)("Opmerkingen")), 1),
          N(ge, {
            icon: l(kt),
            label: l(f)("Sluiten"),
            onClick: le[0] || (le[0] = (L) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        !l(a) && !l(i) ? (y(), $(J, { key: 0 }, [
          l(m).size ? (y(), $("div", Gz, [
            (y(!0), $(J, null, me(l(m), ([L, O]) => (y(), $("button", {
              key: L,
              type: "button",
              class: "wb-thread",
              onClick: (R) => l(v)(L, !0)
            }, [
              N(l(Y2), { "aria-hidden": "true" }),
              b("span", null, [
                b("b", null, M(l(f)("Concept")), 1),
                b("span", null, M(O.text), 1)
              ])
            ], 8, Xz))), 128))
          ])) : T("", !0),
          b("div", Zz, [
            N(ge, {
              label: l(f)("Open"),
              "aria-pressed": !l(h),
              onClick: le[1] || (le[1] = (L) => h.value = !1)
            }, {
              default: Ae(() => [
                ce(M(l(f)("Open")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"]),
            N(ge, {
              label: l(f)("Afgehandeld"),
              "aria-pressed": l(h),
              onClick: le[2] || (le[2] = (L) => h.value = !0)
            }, {
              default: Ae(() => [
                ce(M(l(f)("Afgehandeld")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"])
          ]),
          b("div", Yz, [
            (y(!0), $(J, null, me(z.value, ({ root: L, replies: O }) => (y(), $("button", {
              key: L.id,
              type: "button",
              class: "wb-thread",
              onClick: (R) => l(v)(L.id, !0)
            }, [
              b("span", Qz, M(B(L.author)), 1),
              b("span", null, [
                b("b", null, M(L.author), 1),
                b("span", null, M(L.text), 1),
                b("small", null, M(l(E).format(L.at)) + " · " + M(l(f)("Antwoorden: {count}", { count: O.length })), 1)
              ])
            ], 8, Jz))), 128)),
            z.value.length ? T("", !0) : (y(), $("div", eS, [
              N(l(yl)),
              b("p", null, M(l(h) ? l(f)("Geen afgehandelde gesprekken") : l(f)("Nog geen open gesprekken")), 1)
            ]))
          ]),
          l(d) ? (y(), ae(ge, {
            key: 1,
            label: l(f)("Opmerking plaatsen"),
            icon: l(e6),
            class: "wb-primary",
            onClick: le[3] || (le[3] = (L) => l(Ai)(e.board, e.view, "comment"))
          }, {
            default: Ae(() => [
              ce(M(l(f)("Opmerking plaatsen")), 1)
            ]),
            _: 1
          }, 8, ["label", "icon"])) : T("", !0)
        ], 64)) : (y(), $(J, { key: 1 }, [
          l(a) ? (y(), $("div", {
            key: 0,
            ref_key: "scroller",
            ref: C,
            class: "wb-thread-list"
          }, [
            (y(!0), $(J, null, me([l(a).root, ...l(a).replies], (L) => (y(), $("article", {
              key: L.id,
              class: "wb-thread"
            }, [
              b("span", tS, M(B(L.author)), 1),
              b("span", null, [
                b("b", null, M(L.author), 1),
                b("small", null, M(l(E).format(L.at)), 1),
                b("span", null, M(L.text), 1)
              ]),
              l(d) && e.actor === L.by && (L.parent || !l(a).replies.length) ? (y(), ae(ge, {
                key: 0,
                icon: l(fs),
                label: l(f)("Opmerking verwijderen"),
                onClick: (O) => l(o)(() => l(_)(L))
              }, null, 8, ["icon", "label", "onClick"])) : T("", !0)
            ]))), 128))
          ], 512)) : T("", !0),
          l(a) && l(d) ? (y(), ae(ge, {
            key: 1,
            icon: l(a).root.resolved ? l(Po) : l(bm),
            label: l(a).root.resolved ? l(f)("Heropenen") : l(f)("Afhandelen"),
            onClick: le[4] || (le[4] = (L) => l(o)(l(k)))
          }, {
            default: Ae(() => [
              ce(M(l(a).root.resolved ? l(f)("Heropenen") : l(f)("Afhandelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : T("", !0),
          l(p) ? (y(), $("p", nS, M(l(f)("Het oorspronkelijke gesprek is verwijderd.")), 1)) : T("", !0),
          l(u) || !V.value && !l(p) ? (y(), $("form", {
            key: 3,
            class: "wb-reply",
            onSubmit: le[9] || (le[9] = Ve((L) => Z(), ["prevent"]))
          }, [
            Pt(b("textarea", {
              ref_key: "editor",
              ref: S,
              "onUpdate:modelValue": le[5] || (le[5] = (L) => /* @__PURE__ */ it(r) ? r.value = L : null),
              rows: "3",
              maxlength: l(ea),
              readonly: V.value,
              "aria-label": l(a) ? l(f)("Antwoord") : l(f)("Opmerking"),
              placeholder: l(a) ? l(f)("Schrijf een antwoord…") : l(f)("Laat een opmerking achter…"),
              onKeydown: [
                le[6] || (le[6] = It(Ve((L) => Z(), ["ctrl", "prevent"]), ["enter"])),
                le[7] || (le[7] = It(Ve((L) => Z(), ["meta", "prevent"]), ["enter"]))
              ]
            }, null, 40, oS), [
              [$n, l(r)]
            ]),
            b("div", sS, [
              l(u) ? (y(), ae(ge, {
                key: 0,
                icon: l(fs),
                label: l(f)("Concept verwijderen"),
                onClick: l(w)
              }, null, 8, ["icon", "label", "onClick"])) : T("", !0),
              V.value ? (y(), $("span", aS, M(l(f)("Alleen-lezen")), 1)) : (y(), ae(ge, {
                key: 2,
                icon: l(a) ? l(um) : l(or),
                label: F.value,
                class: "wb-primary",
                disabled: !l(u),
                onClick: le[8] || (le[8] = (L) => Z(l(p)))
              }, {
                default: Ae(() => [
                  ce(M(F.value), 1)
                ]),
                _: 1
              }, 8, ["icon", "label", "disabled"]))
            ])
          ], 32)) : T("", !0)
        ], 64))
      ], 8, Wz)) : T("", !0)
    ], 64));
  }
};
function rS(e, t) {
  const { frames: n, presenting: o, sorted: s } = e, a = /* @__PURE__ */ K(null), i = U(() => n.value.findIndex((w) => w.id === o.value)), r = U(() => n.value[i.value]), c = U(() => !!o.value), d = U(() => {
    const w = r.value || Ot(s.value);
    if (!w) return {};
    const { x, y: k } = t.screen(w);
    return {
      left: x - 4 + "px",
      top: k - 4 + "px",
      width: w.w * t.camera.zoom + 8 + "px",
      height: w.h * t.camera.zoom + 8 + "px"
    };
  });
  let u;
  function h() {
    c.value && t.fit(r.value ? [r.value] : s.value, 3, "slideshow");
  }
  async function p(w) {
    u = { ...t.camera };
    const x = e.selected.value.find((k) => k.type === "frame");
    e.select([]), o.value = (w || x || n.value[0])?.id || "*", h(), await pt(), a.value?.focus({ preventScroll: !0 });
  }
  function m() {
    o.value = "", u && t.place(u, t.middle(), u.zoom), pt(() => t.stage.value?.focus({ preventScroll: !0 }));
  }
  function v(w) {
    if (!n.value.length) return;
    const x = Ze(i.value + w, 0, n.value.length - 1);
    o.value = n.value[x].id, h();
  }
  function g(w) {
    const x = {
      ArrowLeft: () => v(-1),
      ArrowRight: () => v(1),
      PageUp: () => v(-1),
      PageDown: () => v(1),
      Escape: m
    };
    Object.hasOwn(x, w.key) && (w.preventDefault(), w.stopPropagation(), x[w.key]());
  }
  return be([r, t.size], () => {
    c.value && (!r.value && o.value !== "*" ? m() : h());
  }), { root: a, current: i, frame: r, frames: n, active: c, spotlight: d, start: p, step: v, stop: m, keydown: g };
}
const lS = ["aria-label"], cS = { class: "wb-show-bar wb-box" }, uS = ["aria-label"], dS = { class: "wb-heading" }, fS = {
  key: 0,
  class: "wb-empty-comments"
}, hS = {
  key: 1,
  class: "wb-frame-list"
}, pS = ["onClick"], vS = ["aria-label"], mS = { class: "wb-heading" }, gS = ["viewBox"], yS = ["x", "y", "width", "height", "fill", "opacity"], bS = {
  __name: "BoardFrames",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    show: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { root: n, frame: o, frames: s, current: a, active: i, spotlight: r, start: c, step: d, stop: u } = t.show, { panel: h, sorted: p, focus: m } = t.board, { camera: v, size: g, place: w, middle: x } = t.view, k = /* @__PURE__ */ K(8), _ = /* @__PURE__ */ K(null), z = U(() => {
      const B = Ot(p.value, 36);
      return B ? [B.x, B.y, B.w, B.h].join(" ") : "0 0 1 1";
    }), S = U(() => {
      const B = g.width / v.zoom, D = g.height / v.zoom;
      return { x: v.x - B / 2, y: v.y - D / 2, width: B, height: D };
    }), C = (B) => p.value.filter((D) => vi(D, B)).slice(0, 60);
    function E(B) {
      const V = new DOMPoint(B.clientX, B.clientY).matrixTransform(_.value.getScreenCTM().inverse());
      w(V, x());
    }
    return (B, D) => l(i) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: n,
      class: "wb-show",
      tabindex: "-1",
      role: "region",
      "aria-label": l(f)("Presentatie")
    }, [
      b("div", {
        class: "wb-spotlight",
        style: Pe(l(r))
      }, null, 4),
      b("div", cS, [
        N(l(i6), { "aria-hidden": "true" }),
        b("b", null, M(l(o)?.text || l(f)("Whiteboard")), 1),
        l(s).length ? (y(), $(J, { key: 0 }, [
          N(ge, {
            icon: l(R2),
            label: l(f)("Vorig kader"),
            disabled: l(a) <= 0,
            onClick: D[0] || (D[0] = (V) => l(d)(-1))
          }, null, 8, ["icon", "label", "disabled"]),
          b("span", null, M(l(a) + 1) + " / " + M(l(s).length), 1),
          N(ge, {
            icon: l(Lo),
            label: l(f)("Volgend kader"),
            disabled: l(a) >= l(s).length - 1,
            onClick: D[1] || (D[1] = (V) => l(d)(1))
          }, null, 8, ["icon", "label", "disabled"])
        ], 64)) : T("", !0),
        D[5] || (D[5] = b("i", { class: "wb-divider" }, null, -1)),
        N(ge, {
          icon: l(kt),
          label: l(f)("Presentatie beëindigen"),
          shortcut: "Esc",
          onClick: l(u)
        }, null, 8, ["icon", "label", "onClick"])
      ])
    ], 8, lS)) : l(h) === "frames" ? (y(), $("aside", {
      key: 1,
      class: "wb-box wb-pop wb-frames",
      "aria-label": l(f)("Kaders")
    }, [
      b("div", dS, [
        b("h3", null, M(l(f)("Kaders")), 1),
        N(ge, {
          label: l(f)("Sluiten"),
          icon: l(kt),
          onClick: D[2] || (D[2] = (V) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      l(s).length ? (y(), $("div", hS, [
        (y(!0), $(J, null, me(l(s).slice(0, k.value), (V, F) => (y(), $("div", {
          key: V.id
        }, [
          b("button", {
            type: "button",
            class: "wb-frame-row",
            onClick: (H) => l(m)(V)
          }, [
            N(er, {
              items: C(V),
              frame: V,
              padding: 5
            }, null, 8, ["items", "frame"]),
            b("span", null, [
              b("small", null, M(l(f)("Kader {number}", { number: F + 1 })), 1),
              b("b", null, M(V.text || l(f)("Naamloos")), 1)
            ])
          ], 8, pS),
          N(ge, {
            icon: l(sa),
            label: l(f)("Presenteren vanaf kader {number}", { number: F + 1 }),
            onClick: (H) => l(c)(V)
          }, null, 8, ["icon", "label", "onClick"])
        ]))), 128)),
        k.value < l(s).length ? (y(), ae(ge, {
          key: 0,
          label: l(f)("Meer laden"),
          onClick: D[3] || (D[3] = (V) => k.value += 8)
        }, {
          default: Ae(() => [
            ce(M(l(f)("Meer laden")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : T("", !0)
      ])) : (y(), $("div", fS, [
        N(l(ar)),
        b("p", null, M(l(f)("Voeg een kader toe om dit deel van het bord te presenteren.")), 1)
      ]))
    ], 8, uS)) : l(h) === "map" ? (y(), $("aside", {
      key: 2,
      class: "wb-box wb-pop wb-map",
      "aria-label": l(f)("Minikaart")
    }, [
      b("div", mS, [
        b("h3", null, M(l(f)("Minikaart")), 1),
        N(ge, {
          label: l(f)("Sluiten"),
          icon: l(kt),
          onClick: D[4] || (D[4] = (V) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      (y(), $("svg", {
        ref_key: "map",
        ref: _,
        viewBox: z.value,
        width: "100%",
        height: "150",
        "aria-hidden": "true",
        onPointerdown: E
      }, [
        (y(!0), $(J, null, me(l(p), (V) => (y(), $("rect", {
          key: V.id,
          x: V.x,
          y: V.y,
          width: V.w,
          height: V.h,
          fill: V.color,
          opacity: V.type === "frame" ? 0.2 : 0.95
        }, null, 8, yS))), 128)),
        b("rect", zo(S.value, {
          class: "wb-marquee",
          "vector-effect": "non-scaling-stroke"
        }), null, 16)
      ], 40, gS))
    ], 8, vS)) : T("", !0);
  }
}, wS = ["aria-label"], kS = {
  key: 0,
  class: "wb-divider"
}, xS = {
  key: 0,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round"
}, $S = {
  key: 1,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round",
  "stroke-width": "1.5"
}, MS = {
  key: 2,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "stroke-width": "1.7"
}, _S = {
  class: "wb-hover-key",
  "aria-hidden": "true"
}, CS = {
  key: 0,
  class: "wb-tool-options wb-box"
}, zS = { class: "wb-heading" }, SS = {
  key: 0,
  class: "wb-shape-picker"
}, ES = { class: "wb-swatches" }, OS = {
  key: 1,
  class: "wb-paste-hint"
}, jS = {
  __name: "BoardTools",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    readOnly: Boolean,
    canComment: Boolean
  },
  setup(e) {
    const t = e, { tool: n, palette: o, panel: s } = t.board, a = /* @__PURE__ */ K(!1), i = U(() => Yr.includes(n.value)), r = U(() => {
      const h = ["select", "hand"];
      return t.readOnly || (h.push("note", "text", i.value ? n.value : "rectangle", "arrow", "pen", "frame"), t.canComment && h.push("comment")), h;
    }), c = U(() => ["arrow", "pen", "text"].includes(n.value) ? So : Go);
    function d(h) {
      a.value = h !== n.value || !a.value, Ai(t.board, t.view, h);
    }
    function u(h) {
      o.value[n.value] = h, a.value = !1, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return (h, p) => (y(), $(J, null, [
      b("div", {
        class: "wb-tools wb-box",
        role: "group",
        "aria-label": l(f)("Gereedschap")
      }, [
        (y(!0), $(J, null, me(r.value, (m) => (y(), $(J, { key: m }, [
          m === "note" || m === "frame" ? (y(), $("i", kS)) : T("", !0),
          N(ge, {
            label: l(yt)[m].label,
            shortcut: l(yt)[m].key,
            "aria-pressed": l(n) === m,
            "data-tool": m,
            onClick: (v) => d(m)
          }, {
            default: Ae(() => [
              m === "note" ? (y(), $("svg", xS, [...p[1] || (p[1] = [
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
              ])])) : l(Yr).includes(m) ? (y(), $("svg", $S, [...p[2] || (p[2] = [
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
              ])])) : m === "pen" ? (y(), $("svg", MS, [...p[3] || (p[3] = [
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
              ])])) : (y(), ae(Et(l(yt)[m].icon), {
                key: 3,
                "aria-hidden": "true"
              })),
              b("span", _S, [
                ce(M(l(yt)[m].label), 1),
                b("kbd", null, M(l(yt)[m].key), 1)
              ])
            ]),
            _: 2
          }, 1032, ["label", "shortcut", "aria-pressed", "data-tool", "onClick"])
        ], 64))), 128))
      ], 8, wS),
      !e.readOnly && a.value && !l(s) && !["select", "hand", "frame", "comment"].includes(l(n)) ? (y(), $("div", CS, [
        b("div", zS, [
          b("h3", null, M(i.value ? l(f)("Vormen") : l(yt)[l(n)].label), 1),
          N(ge, {
            label: l(f)("Sluiten"),
            icon: l(kt),
            onClick: p[0] || (p[0] = (m) => a.value = !1)
          }, null, 8, ["label", "icon"])
        ]),
        i.value ? (y(), $("div", SS, [
          (y(!0), $(J, null, me(l(Yr), (m) => (y(), ae(ge, {
            key: m,
            icon: l(yt)[m].icon,
            label: l(yt)[m].label,
            "aria-pressed": l(n) === m,
            onClick: (v) => l(Ai)(e.board, e.view, m)
          }, null, 8, ["icon", "label", "aria-pressed", "onClick"]))), 128))
        ])) : T("", !0),
        b("div", ES, [
          (y(!0), $(J, null, me(c.value, (m) => (y(), ae(ge, {
            key: m,
            label: l(f)("Kleur {color}", { color: m }),
            "aria-pressed": (l(o)[l(n)] || l(k5)(l(n))) === m,
            onClick: (v) => u(m)
          }, {
            default: Ae(() => [
              b("span", {
                style: Pe({ backgroundColor: m })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ]),
        l(n) === "note" ? (y(), $("p", OS, M(l(f)("Plak een lijst op het bord om meerdere notities te maken.")), 1)) : T("", !0)
      ])) : T("", !0)
    ], 64));
  }
};
function AS(e, t) {
  const n = e.filter((o) => !o.locked);
  return ls(n, t).filter((o) => !o.locked);
}
function LS(e, t) {
  return t && !t.locked && ["x", "y", "w", "h"].every((n) => t[n] === e[n]);
}
function TS(e, t, n, o, s, a) {
  const i = /* @__PURE__ */ K(!1), r = /* @__PURE__ */ Le(null), c = /* @__PURE__ */ Le([]), d = /* @__PURE__ */ K(""), u = U(() => o.transform.value + d.value), h = /* @__PURE__ */ K(!1), p = /* @__PURE__ */ Le(null), m = /* @__PURE__ */ new Map();
  let v = null, g = -1 / 0;
  const w = U(() => {
    const L = new Map(n.sorted.value.map((O) => [O.id, O]));
    for (const O of c.value) L.set(O.id, O);
    if (n.draft.value) {
      const O = n.draft.value.base;
      L.set(O.id, O);
    }
    return [...L.values()].map((O) => so(O, L)).filter((O) => vi(O, o.visible.value));
  }), x = U(() => {
    if (!n.selected.value.length || n.draft.value || n.tool.value !== "select") return null;
    const L = new Map(c.value.map((O) => [O.id, O]));
    return Ot(n.selected.value.map((O) => L.get(O.id) || so(O, n.index.value)));
  }), k = U(() => i.value || n.tool.value === "hand" ? h.value ? "grabbing" : "grab" : n.tool.value === "text" ? "text" : n.tool.value === "select" ? "default" : "crosshair");
  function _() {
    v = null, c.value = [], d.value = "", r.value = null, h.value = !1, p.value = null;
  }
  function z() {
    m.clear(), i.value = !1, _();
  }
  be(() => [e.active, e.readOnly], z);
  const S = () => v && ["move", "resize", "draw", "comment"].includes(v.kind);
  be(
    [o.camera, o.size],
    () => {
      S() && z();
    },
    { flush: "sync" }
  );
  function C() {
    const L = [...m.values()].slice(0, 2);
    return { point: Yt(Ot(L)), length: Math.max(Ka(...L), 1) };
  }
  function E(L, O) {
    const R = L.target.closest("[data-item]")?.dataset.item, G = L.target.closest("[data-corner]")?.dataset.corner, re = n.index.value.get(R);
    if (G && !e.readOnly)
      return { kind: "resize", start: O, corner: G, entries: n.selected.value };
    if (!re)
      return L.shiftKey || n.select([]), { kind: "area", start: O, keep: [...n.selected.value] };
    const te = n.ids.value.includes(R);
    if (L.shiftKey && te)
      return n.select(n.selected.value.filter((he) => he.id !== R)), null;
    if (te || n.select(L.shiftKey ? [...n.selected.value, re] : [re]), e.readOnly || re.locked || ys(re) && n.selected.value.length === 1) return null;
    const ue = AS(n.selected.value, n.artwork.value);
    return { kind: "move", start: O, entries: ue, all: ue.length === n.items.value.length ? n.items.value : null };
  }
  function B(L) {
    if (L.button > 1 || !e.active || !n.ready.value || (o.stage.value.focus({ preventScroll: !0 }), n.draft.value)) return;
    n.panel.value = "", L.preventDefault();
    const O = o.local(L), R = o.world(O);
    if (m.set(L.pointerId, O), o.stage.value.setPointerCapture(L.pointerId), m.size >= 2) {
      _();
      const te = C();
      v = { kind: "pinch", ...te, anchor: o.world(te.point), zoom: o.camera.zoom };
      return;
    }
    const G = L.target.closest("[data-link]")?.dataset.link, re = G ? "arrow" : n.tool.value;
    if (re === "hand" || i.value || L.button === 1) v = { kind: "pan", start: R };
    else if (re === "select") v = E(L, R);
    else if (re === "comment") v = { kind: "comment", start: R };
    else if (!e.readOnly) {
      const te = G ? n.index.value.get(G) : re === "arrow" ? iu(n.sorted.value, R) : null;
      v = { kind: "draw", start: R, tool: re, points: [R], from: te, anchor: G };
    }
    S() && a();
  }
  function D(L, O) {
    const { start: R, points: G, tool: re } = v;
    re === "pen" && G.length < mc && Ka(G.at(-1), L) * o.camera.zoom >= 1.5 && G.push(L);
    const te = kc(R, L, re, n.palette.value[re], G, O);
    if (te.id = c.value[0]?.id || te.id, re === "arrow" && !O) {
      const ue = n.index.value.get(v.from?.id);
      return p.value = iu(n.sorted.value, L, ue?.id), O2(te, ue, p.value);
    }
    return te;
  }
  function V(L) {
    const { kind: O, start: R, entries: G, corner: re } = v;
    if (!h.value && Ka(R, L) * o.camera.zoom < 3) return;
    h.value = !0;
    const te = L.x - R.x, ue = L.y - R.y;
    if (O === "move") {
      if (v.all === n.items.value) {
        d.value = " translate(" + [te, ue] + ")";
        return;
      }
      d.value = "", c.value = G.map((he) => un(he, te, ue));
    }
    O === "resize" && (c.value = [S5(G[0], re, te, ue)]), O === "area" && (r.value = Ot([R, L])), O === "draw" && (c.value = [D(L, !1)]);
  }
  function F(L) {
    const O = o.local(L), R = o.world(O);
    if (L.timeStamp - g >= 55 && e.active && (g = L.timeStamp, t("pointer", R)), !(!m.has(L.pointerId) || !v))
      if (m.set(L.pointerId, O), v.kind === "pinch") {
        const { point: G, length: re } = C();
        o.place(v.anchor, G, v.zoom * re / v.length);
      } else v.kind === "pan" ? (h.value = !0, o.place(v.start, O)) : V(R);
  }
  function H(L) {
    const { start: O, entries: R } = v;
    if (!R.every((te) => LS(te, n.index.value.get(te.id)))) {
      n.notice(f("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
      return;
    }
    const re = d.value ? R.map((te) => un(te, L.x - O.x, L.y - O.y)) : c.value;
    n.commit(re.map(({ id: te, x: ue, y: he, w: xe, h: _e }) => ({ ...n.index.value.get(te), x: ue, y: he, w: xe, h: _e })));
  }
  function Z(L) {
    if (v.kind === "comment" && s.place(L), v.kind === "draw" && (!h.value && v.anchor ? n.extend(n.index.value.get(v.anchor)) : n.placeItem(D(L, !h.value))), v.kind === "area" && r.value) {
      const O = new Set(v.keep.map((R) => R.id));
      for (const R of n.sorted.value)
        (R.type === "frame" ? mi(r.value, R) : vi(r.value, R)) && O.add(R.id);
      n.ids.value = [...O];
    }
    ["move", "resize"].includes(v.kind) && h.value && H(L);
  }
  function ie(L) {
    m.has(L.pointerId) && (v && (F(L), n.safely(() => Z(o.world(o.local(L))))), m.delete(L.pointerId), _(), m.size === 1 && (v = { kind: "pan", start: o.world([...m.values()][0]) }));
  }
  function le(L) {
    if (n.tool.value !== "select" || i.value || n.draft.value) return;
    const O = document.elementFromPoint(L.clientX, L.clientY);
    if (!O || O.closest("[data-corner]")) return;
    const R = O.closest("[data-item]")?.dataset.item;
    R ? n.edit(n.index.value.get(R)) : e.readOnly || n.create("note", o.world(o.local(L)));
  }
  return { transform: u, target: p, down: B, move: F, up: ie, cancel: z, doubleClick: le, space: i, scene: w, box: x, cursor: k, moving: h, marquee: r };
}
const Bu = 24, i1 = (e) => e.length >= 2 && e.every((t) => !t.locked && gn(t));
function Vu(e) {
  let t = 0;
  return { offsets: e.map((o) => {
    const s = t;
    return t += o + Bu, s;
  }), total: t - Bu };
}
function r1(e) {
  Me(i1(e));
  const t = e.length === 3 ? 3 : Math.ceil(Math.sqrt(e.length)), n = e.toSorted((u, h) => u.y - h.y || u.x - h.x), o = [], s = Array(t).fill(0);
  for (let u = 0; u < e.length; u += t) {
    const h = n.slice(u, u + t).sort((p, m) => p.x - m.x);
    o.push(h), h.forEach((p, m) => {
      s[m] = Math.max(s[m], p.w);
    });
  }
  const a = Vu(s), i = Vu(o.map((u) => Math.max(...u.map((h) => h.h)))), r = Ot(e), c = Ze(r.x, -st, st - a.total), d = Ze(r.y, -st, st - i.total);
  return o.flatMap(
    (u, h) => u.map((p, m) => ({ ...p, x: c + a.offsets[m], y: d + i.offsets[h] }))
  );
}
function PS(e, t) {
  if (!e || e.length > Yi) return null;
  const n = [];
  for (const [a] of e.matchAll(/[^\r\n]+/g)) {
    const i = a.trim();
    if (i && n.push(i), n.length > uo) break;
  }
  const o = e.length <= ea && t > 0, s = n.length > 1 && n.length <= t && n.every((a) => a.length <= ea);
  return { text: e, lines: n, single: o, multiple: s };
}
function IS(e, t, n, o) {
  Me(t ? e.multiple : e.single);
  const a = (t ? e.lines : [e.text]).map((u) => fo("note", n ? { text: u, color: n } : { text: u })), i = t ? r1(a) : a, r = Yt(Ot(i)), c = Ze(o.x - r.x, -st, st - r.x * 2), d = Ze(o.y - r.y, -st, st - r.y * 2);
  return i.map((u) => un(u, c, d));
}
const Fu = "application/x-onespace-whiteboard", DS = ["type", "x", "y", "w", "h", "flipX", "flipY", "from", "to"], RS = (e, t) => t && !t.locked && DS.every((n) => e[n] === t[n]) && (e.points === t.points || JSON.stringify(e.points) === JSON.stringify(t.points));
function NS(e, t, n) {
  const o = /* @__PURE__ */ Le(null), s = /* @__PURE__ */ Le(null);
  let a, i = [];
  be(t.panel, (g) => {
    g !== "paste" && (o.value = null);
  });
  function r() {
    return s.value ? (s.value = null, i = [], !0) : !1;
  }
  be(() => [e.active, e.readOnly], r);
  function c(g) {
    if (!t.selected.value.length || !g.clipboardData || !e.active) return;
    g.preventDefault();
    const w = ls(t.displayedSelection.value, t.sorted.value), x = g.type === "cut" && !e.readOnly, k = new Map(w.map(({ id: z }) => [z, t.index.value.get(z)]));
    if (x && w.some((z) => z.locked)) {
      t.notice(f("De selectie bevat vergrendelde objecten. Er is niets geknipt."));
      return;
    }
    if (x && w.some((z) => ys(z) && !k.has(z.from) && !k.has(z.to))) {
      t.notice(f("Selecteer ook een verbonden object om de pijl te verplaatsen."));
      return;
    }
    const _ = gs();
    g.clipboardData.setData("text/plain", w.map((z) => z.text).join(`
`)), g.clipboardData.setData(Fu, _), i = w, a = _, s.value = x ? k : null;
  }
  function d(g, w) {
    const x = Yt(Ot(g)), k = n.world(da(n.workspace()));
    return w && Math.hypot(k.x - x.x, k.y - x.y) * n.camera.zoom > 32 ? { dx: k.x - x.x, dy: k.y - x.y } : { dx: 30, dy: 30 };
  }
  function u(g, w = !1) {
    if (!g.length) return;
    const { dx: x, dy: k } = d(g, w);
    t.insert(j5(g, x, k));
  }
  function h() {
    r(), t.notice(f("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
  }
  function p() {
    const g = s.value;
    if (!g || t.draft.value || e.readOnly || !e.active) return;
    const w = [];
    for (const [E, B] of g) {
      const D = t.index.value.get(E);
      if (!RS(B, D)) return h();
      w.push(D);
    }
    if (ls(w, t.sorted.value).some(({ id: E }) => !g.has(E))) return h();
    const x = d(i, !0), k = w.map((E) => E.x), _ = w.map((E) => E.y), z = Ze(x.dx, -st - Math.min(...k), st - Math.max(...k)), S = Ze(x.dy, -st - Math.min(..._), st - Math.max(..._)), C = w.map((E) => un(E, z, S));
    t.commit(C) && (s.value = null, t.select(C), n.stage.value.focus({ preventScroll: !0 }));
  }
  function m(g = !1) {
    const w = IS(o.value, g, t.palette.value.note, n.camera);
    t.insert(w), o.value = null, g && n.fit(w, 1, "selection");
  }
  function v(g) {
    if (t.draft.value || e.readOnly || !e.active) return;
    if (a && g.clipboardData?.getData(Fu) === a) {
      g.preventDefault(), s.value ? p() : u(i, !0);
      return;
    }
    const w = g.clipboardData?.getData("text/plain");
    if (!w) return;
    g.preventDefault(), r();
    const x = PS(w, uo - t.items.value.length);
    if (!x || !x.single && !x.multiple) {
      const k = !x || t.items.value.length + x.lines.length > uo;
      t.notice(
        f(k ? "Het whiteboard is te groot. Verwijder enkele objecten." : "Deze tekst is te lang voor één notitie.")
      );
      return;
    }
    x.lines.length && (o.value = x, x.lines.length >= 2 ? t.panel.value = "paste" : m());
  }
  return { copy: c, paste: v, duplicate: u, insertNotes: m, clipboard: o, cutting: s, cancelCut: r, moveHere: p };
}
function BS(e, t, n) {
  const o = NS(e, t, n), s = () => t.selected.value.filter((p) => !p.locked), a = () => ls(s(), t.artwork.value).filter((p) => !p.locked);
  function i(p) {
    const m = s();
    if (p.color)
      for (const v of m) t.palette.value[v.type] = p.color;
    t.commit(m.map((v) => ({ ...v, ...p })));
  }
  function r() {
    t.remove(s());
  }
  function c(p, m) {
    t.commit(a().map((v) => un(v, p, m)));
  }
  function d(p) {
    const m = t.items.value.map((w) => w.z), v = s(), g = p ? Math.max(...m) + 1 : Math.min(...m) - v.length;
    t.commit(v.map((w, x) => ({ ...w, z: g + x })));
  }
  function u() {
    const p = t.selected.value, m = !p.every((v) => v.locked);
    t.commit(p.map((v) => ({ ...v, locked: m })));
  }
  function h(p, m) {
    const v = t.selected.value, g = v[0], w = {
      edit: () => t.edit(g),
      detach: () => ys(g) && t.commit([j2(g, t.index.value)]),
      duplicate: () => o.duplicate(ls(t.displayedSelection.value, t.sorted.value)),
      vote: () => t.vote(g),
      delete: r,
      font: () => i({ fontSize: m }),
      bold: () => i({ bold: !g.bold }),
      color: () => i({ color: m }),
      lock: u,
      align: () => t.commit(E5(s(), m)),
      grid: () => {
        const x = r1(v);
        t.commit(x) && n.fit(x, 1.4, "selection");
      },
      front: () => d(!0),
      back: () => d(!1)
    };
    t.panel.value = "", t.safely(() => w[p]()), n.stage.value.focus({ preventScroll: !0 });
  }
  return { run: h, shift: c, ...o };
}
const qu = ["text", "x", "y", "w", "h", "color", "bold", "fontSize", "flipX", "flipY", "points"];
function qa(e) {
  const { id: t, type: n, x: o, y: s, w: a, h: i, color: r, text: c, fontSize: d, bold: u, locked: h, votes: p } = e;
  return {
    id: t,
    type: n,
    x: o,
    y: s,
    w: a,
    h: i,
    color: r,
    text: c.slice(0, 500).replace(new RegExp("\\p{Cs}$", "u"), ""),
    fontSize: d,
    bold: u,
    locked: h,
    votes: Object.keys(p).length
  };
}
function VS(e, t, n, o) {
  function s({ offset: m = 0, limit: v = 20 } = {}) {
    Me(Number.isSafeInteger(m) && m >= 0 && Number.isInteger(v) && v >= 1 && v <= 50);
    const g = t.sorted.value.slice(m, m + v).map(qa);
    return { total: t.sorted.value.length, offset: m, items: g, selected: t.ids.value.slice(0, 50) };
  }
  function a(m) {
    const { width: v, height: g } = n.size;
    if (!e.active || !t.ready.value || !v || !g) return !1;
    const { x: w, y: x } = n.screen(m);
    return w < v && x < g && w + m.w * n.camera.zoom > 0 && x + m.h * n.camera.zoom > 0;
  }
  function i() {
    const m = t.selected.value;
    return !e.readOnly && m.length <= 20 && i1(m) && m.every(a);
  }
  function r() {
    return {
      readOnly: e.readOnly,
      ready: t.ready.value,
      pending: !!(o?.value || t.draft.value || t.commenting.value || t.presenting.value || t.panel.value === "paste"),
      canArrange: i(),
      canUndo: t.canReverse(!1),
      canRedo: t.canReverse(!0)
    };
  }
  function c() {
    return { ...s(), ...r(), selectedItems: t.displayedSelection.value.slice(0, 10).map(qa) };
  }
  function d() {
    const m = t.displayedSelection.value.filter(a), v = new Set(m.map((w) => w.id)), g = t.sorted.value.filter((w) => !v.has(w.id) && a(w));
    return {
      total: m.length + g.length,
      offset: 0,
      items: [...m, ...g].slice(0, 20).map(qa),
      selected: [...v].slice(0, 50),
      selectedItems: m.slice(0, 10).map(qa),
      ...r()
    };
  }
  function u(m) {
    const { type: v, ...g } = m;
    Me(v !== "comment"), Me(Object.keys(g).every((_) => qu.includes(_)));
    const w = fo(v, g), k = { ...bc(w, n.camera), ...g };
    return t.insert([k]), { id: k.id };
  }
  function h(m, v) {
    const { id: g, ...w } = v, x = t.index.value.get(g);
    if (Me(x), m === "board.vote") return { id: g, voted: t.vote(x) };
    if (x.locked) throw Error(f("Dit object is vergrendeld."));
    return m === "board.delete" ? t.remove([x]) : (Me(Object.keys(w).every((k) => qu.includes(k))), t.commit([{ ...x, ...w }])), { id: g };
  }
  async function p(m, v = {}) {
    if (Me(t.ready.value && e.active && ba(v)), m === "board.list") return s(v);
    if (o?.value) throw Error(f("Plak de selectie of annuleer het knippen."));
    if (r().pending) throw Error(f("Rond eerst de tekstbewerking af."));
    if (m === "board.focus")
      return t.focus(t.index.value.get(v.id)), { id: v.id };
    if (m === "board.fit")
      return n.fit(t.sorted.value), { zoom: n.camera.zoom };
    switch (t.writable(), m) {
      case "board.add":
        return u(v);
      case "board.update":
      case "board.delete":
      case "board.vote":
        return h(m, v);
      case "board.arrange": {
        Me(i() && v.mode === "grid" && Object.keys(v).length === 1);
        const g = r1(t.selected.value), w = t.commit(g);
        return w && n.fit(g, 1.4, "selection"), { count: g.length, changed: w };
      }
      case "board.template":
        return { ids: t.template(v.name) };
      case "board.undo":
      case "board.redo":
        return { changed: t.reverse(m === "board.redo", !0) };
      default:
        throw Error(f("Onbekende whiteboardopdracht."));
    }
  }
  return { context: c, visibleContext: d, execute: p };
}
const FS = { class: "wb-intro" }, qS = { class: "wb-intro-actions" }, HS = { class: "wb-starters" }, US = ["onClick"], WS = {
  __name: "BoardIntro",
  emits: ["note", "templates", "workshop"],
  setup(e) {
    return (t, n) => (y(), $("div", FS, [
      n[2] || (n[2] = C4('<svg viewBox="0 0 280 128" width="252" height="115" fill="none" aria-hidden="true"><g transform="translate(48 27) rotate(-13 39 38)"><path d="M4 0H72Q76 0 76 4V65L63 78H4Q0 78 0 74V4Q0 0 4 0Z" fill="#aedaff"></path><path d="M63 78V67Q63 65 65 65H76" fill="#629bd9"></path><path d="M15 22h39M15 34h27m-27 12h34" stroke="#487dc6" stroke-width="4" stroke-linecap="round"></path></g><g transform="translate(158 18) rotate(12 38 38)"><path d="M5 0H70Q75 0 75 5V64L62 77H5Q0 77 0 72V5Q0 0 5 0Z" fill="#ffb9cf"></path><path d="M62 77V66Q62 64 64 64H75" fill="#d9789a"></path><path d="m31 35 9 9 18-21" stroke="#bd517c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path></g><g transform="translate(98 29) rotate(4 42 43)"><path d="M5 0H79Q84 0 84 5V70L68 86H5Q0 86 0 81V5Q0 0 5 0Z" fill="#ffe17d"></path><path d="M68 86V73Q68 70 71 70H84" fill="#e6ad3e"></path><path d="M36 50c0-7-8-8-8-17a14 14 0 0 1 28 0c0 9-8 10-8 17Zm1 6h10m-8 6h6" stroke="#805519" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.1"></path><path d="M20 31h-5m13-13-4-4m36 4 4-4m0 17h5" stroke="#a16b20" stroke-linecap="round" stroke-width="3"></path></g><path d="M4 74c11-18 25-7 13 1C6 82 3 59 34 54l-9-5m9 5-6 10" stroke="#5870a7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><path d="m242 79 27 12-10 4 7 11-6 4-7-11-6 9Z" fill="#805ddd" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"></path><path d="m236 74-8-4m17-1 1-8m7 13 7-5" stroke="#957be1" stroke-width="2.7" stroke-linecap="round"></path></svg>', 1)),
      b("h3", null, M(l(f)("Waar wil je beginnen?")), 1),
      b("p", null, M(l(f)("Dubbelklik op een lege plek om daar een notitie te plaatsen.")), 1),
      b("div", qS, [
        N(ge, {
          icon: l(Un),
          class: "wb-primary",
          label: l(f)("Notitie toevoegen"),
          onClick: n[0] || (n[0] = (o) => t.$emit("note"))
        }, {
          default: Ae(() => [
            ce(M(l(f)("Notitie toevoegen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"]),
        N(ge, {
          icon: l(U2),
          label: l(f)("Sjabloon kiezen"),
          onClick: n[1] || (n[1] = (o) => t.$emit("templates"))
        }, {
          default: Ae(() => [
            ce(M(l(f)("Sjabloon kiezen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"])
      ]),
      b("div", HS, [
        (y(!0), $(J, null, me(l(P2).slice(0, 3), (o) => (y(), $("button", {
          key: o.name,
          type: "button",
          class: "wb-starter",
          onClick: (s) => t.$emit("workshop", o.name)
        }, [
          N(er, {
            items: o.items,
            padding: 38
          }, null, 8, ["items"]),
          b("span", null, [
            ce(M(o.title), 1),
            N(l(nr), { "aria-hidden": "true" })
          ])
        ], 8, US))), 128))
      ])
    ]));
  }
}, KS = {
  key: 0,
  class: "wb-box wb-retained"
}, GS = { role: "status" }, XS = ["readonly", "maxlength", "aria-label", "placeholder"], ZS = {
  __name: "BoardDraft",
  props: {
    readOnly: Boolean,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(null), { draft: o, safely: s, finish: a } = t.board, i = U(() => {
      const { screen: u, camera: h, size: p } = t.view, m = o.value.base, { x: v, y: g } = u(m), w = m.type === "frame", x = m.type === "text", k = Ze(m.w * h.zoom, 164, Math.min(640, p.width - 24)), _ = Ze(
        (w ? 59 : m.h) * h.zoom,
        58,
        Math.min(480, p.height - (t.readOnly ? 120 : 24))
      );
      return {
        left: Ze(v, 12, p.width - k - 12) + "px",
        top: Ze(g, t.readOnly ? 100 : 12, p.height - _ - 12) + "px",
        width: k + "px",
        height: _ + "px",
        fontFamily: Mc,
        fontSize: Ze(m.fontSize * h.zoom, 16, 48) + "px",
        fontWeight: m.bold ? "700" : "400",
        textAlign: w || x ? "left" : "center",
        backgroundColor: x ? "var(--wb-paper)" : m.color,
        color: x ? "var(--wb-ink)" : fl(m.color)
      };
    });
    function r(u) {
      u.isComposing || u.shiftKey || t.readOnly || o.value.base.type === "text" && !u.ctrlKey && !u.metaKey || (u.preventDefault(), s(a), t.view.stage.value.focus({ preventScroll: !0 }));
    }
    function c(u) {
      u.isComposing || u.altKey || !(u.ctrlKey || u.metaKey) || u.key.toLowerCase() === "s" && s(a);
    }
    function d() {
      o.value = null, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return be(
      () => t.readOnly,
      async (u) => {
        u || (await pt(), n.value?.focus({ preventScroll: !0 }));
      }
    ), lt(() => {
      n.value.focus({ preventScroll: !0 }), n.value.select();
    }), (u, h) => (y(), $(J, null, [
      e.readOnly ? (y(), $("div", KS, [
        b("span", GS, M(l(f)("Alleen-lezen. Kopieer de tekst of bewaar het bord als kopie.")), 1),
        N(ge, {
          icon: l(fs),
          label: l(f)("Concept verwijderen"),
          onClick: d
        }, null, 8, ["icon", "label"])
      ])) : T("", !0),
      Pt(b("textarea", {
        ref_key: "input",
        ref: n,
        "onUpdate:modelValue": h[0] || (h[0] = (p) => l(o).text = p),
        class: "wb-draft",
        style: Pe(i.value),
        readonly: e.readOnly,
        maxlength: l(ea),
        "aria-label": l(f)("Tekst bewerken"),
        placeholder: l(f)("Typ hier…"),
        onKeydown: [
          c,
          It(r, ["enter"])
        ],
        onBlur: h[1] || (h[1] = (p) => l(s)(l(a)))
      }, null, 44, XS), [
        [$n, l(o).text]
      ])
    ], 64));
  }
}, ql = "!outside";
function YS(e, t) {
  if (e.type === "comment") return null;
  const n = Object.keys(e.votes).length, o = ["pen", "arrow"].includes(e.type) ? "" : e.text.trim();
  return !n && (e.type !== "note" || !o) ? null : {
    id: e.id,
    title: o || yt[e.type].label,
    color: e.color,
    sticky: e.type === "note" && !!o,
    mine: !!t && Object.hasOwn(e.votes, t),
    score: n
  };
}
function JS(e, t) {
  return t.row.score - e.row.score || e.item.y - t.item.y || e.item.x - t.item.x || (e.item.id < t.item.id ? -1 : 1);
}
function QS(e, t, n, o) {
  const s = t.find((r) => r.id === n);
  if (n && !s && (n !== ql || !t.length)) return null;
  const a = [];
  for (const r of e) {
    const c = YS(r, o);
    c && (s && !mi(s, r) || n === ql && t.some((d) => mi(d, r)) || a.push({ row: c, item: r }));
  }
  a.sort(JS);
  let i = null;
  return a.map(({ row: r }, c) => {
    const d = a[c - 1]?.row.score, u = a[c + 1]?.row.score;
    return r.score !== d && (i = r.score ? c + 1 : null), { ...r, rank: i, tied: !!i && (r.score === d || r.score === u) };
  });
}
function eE(e, t, n) {
  const o = t.trim().toLocaleLowerCase(is), s = (e || []).filter(
    (r) => (!n || r.score) && (!o || r.title.toLocaleLowerCase(is).includes(o))
  ), a = s.reduce((r, c) => r + c.score, 0), i = s.filter((r) => r.mine).length;
  return { rows: s, total: a, mine: i, maximum: e?.[0]?.score || 0 };
}
function Hu(e) {
  const t = String(e).replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, " ").trim(), n = t.normalize("NFKC").replace(/^[\s\p{Cf}]+/u, "");
  return '"' + (/^[=+@-]/u.test(n) ? "'" + t : t).replaceAll('"', '""') + '"';
}
function tE(e) {
  const t = [f("Rang"), f("Idee"), f("Aantal stemmen")].map(Hu).join(","), n = e.map(({ rank: o, title: s, score: a }) => [o ?? "", s, a].map(Hu).join(","));
  return "\uFEFF" + [t, ...n, ""].join(`\r
`);
}
function nE(e) {
  Me(e.length > 0);
  const { x: t, y: n, w: o, h: s } = Ot(e, 44), a = Math.min(2, 4096 / Math.max(o, s)), i = Math.max(1, Math.ceil(o * a)), r = Math.max(1, Math.ceil(s * a)), c = document.createElement("div"), d = [t, n, o, s].join(" "), u = e.toSorted(wc).map((v) => Jt(_c, { item: v, exporting: !0 })), h = Jt("rect", { x: t, y: n, width: o, height: s, fill: "#f8fafc" });
  ri(Jt("svg", { viewBox: d, width: i, height: r }, [h, ...u]), c);
  const p = new XMLSerializer().serializeToString(c.firstElementChild);
  ri(null, c);
  const m = p.replace(new RegExp("(?![\\t\\n\\r])(?:\\p{Cc}|\\ufffe|\\uffff)", "gu"), "�");
  return new Blob([m], { type: "image/svg+xml;charset=utf-8" });
}
async function oE(e) {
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
async function sE(e, t, n) {
  const o = nE(e), s = n === "png" ? await oE(o) : o;
  if (!s) throw Error(f("Exporteren mislukt. Probeer een kleinere selectie."));
  A0(s, (t || "Whiteboard").replace(/\.osboard$/i, "") + "." + n);
}
function A0(e, t) {
  const n = document.createElement("a");
  n.download = t, n.href = URL.createObjectURL(e), n.click(), setTimeout(() => URL.revokeObjectURL(n.href), 3e4);
}
const aE = ["aria-label", "onKeydown"], iE = { class: "wb-heading" }, rE = {
  class: "wb-totals",
  role: "status",
  "aria-atomic": "true"
}, lE = { key: 0 }, cE = { class: "wb-vote-controls" }, uE = {
  key: 0,
  class: "wb-scope"
}, dE = ["aria-label"], fE = { value: "" }, hE = ["value"], pE = ["value"], vE = ["value"], mE = { class: "wb-vote-filter" }, gE = { class: "wb-search" }, yE = ["aria-label", "placeholder"], bE = ["aria-label"], wE = ["aria-posinset", "aria-setsize"], kE = { class: "wb-rank" }, xE = { class: "wb-sr" }, $E = { "aria-hidden": "true" }, ME = {
  key: 0,
  "aria-hidden": "true"
}, _E = ["aria-label", "title", "onClick"], CE = {
  key: 0,
  class: "wb-vote-track",
  "aria-hidden": "true"
}, zE = {
  key: 1,
  class: "wb-score"
}, SE = { class: "wb-sr" }, EE = {
  key: 1,
  class: "wb-no-results"
}, OE = { class: "wb-vote-foot" }, jE = { key: 0 }, AE = { key: 0 }, Os = 50, LE = {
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
    const n = e, o = t, { panel: s, tool: a, selected: i, sorted: r, frames: c, index: d, vote: u, focus: h, safely: p, ready: m, draft: v } = n.board, g = /* @__PURE__ */ K(""), w = /* @__PURE__ */ K(""), x = /* @__PURE__ */ K(!1), k = /* @__PURE__ */ K(null), _ = /* @__PURE__ */ K(null), z = /* @__PURE__ */ K(Os), S = U(() => n.active && !n.readOnly && Cn(n.actor)), C = U(() => QS(r.value, c.value, g.value, n.actor)), E = U(() => eE(C.value, w.value, x.value)), B = U(() => E.value.rows.slice(0, z.value)), D = U(() => C.value ? w.value.trim() || x.value || g.value ? f("Geen ideeën voor deze filters.") : f("Voeg plaknotities toe om ideeën te verzamelen.") : f("Kies een ander kader om de resultaten te bekijken."));
    function V(G, re) {
      return G.text.trim() ? re + 1 + " · " + G.text.trim().slice(0, 120) : f("Kader {number}", { number: re + 1 });
    }
    function F(G) {
      if (!G.rank) return f("Nog geen stemmen");
      const re = { number: G.rank };
      return G.tied ? f("Gedeelde plaats {number}", re) : f("Plaats {number}", re);
    }
    function H(G) {
      const re = { idea: G.title };
      return (G.mine ? f("Trek stem op {idea} in", re) : f("Stem op {idea}", re)) + " · " + G.score;
    }
    function Z() {
      s.value = "", n.view.stage.value?.focus({ preventScroll: !0 });
    }
    function ie(G) {
      const re = d.value.get(G);
      re && h(re);
    }
    function le(G) {
      const re = d.value.get(G);
      !S.value || !re || p(() => u(re));
    }
    async function L() {
      const G = document.activeElement;
      if (!_.value?.contains(G)) return;
      const re = G.matches(":focus-visible");
      if (await pt(), !(document.activeElement !== document.body && document.activeElement !== G)) {
        if (!G.isConnected) return k.value?.focus({ preventScroll: !0 });
        document.activeElement !== G && G.focus({ preventScroll: !0 }), re && G.scrollIntoView({ block: "nearest" });
      }
    }
    be(() => s.value === "voting" && E.value.rows, L);
    async function O() {
      const G = z.value;
      z.value += Os, await pt(), _.value?.querySelectorAll(".wb-jump")[G]?.focus();
    }
    function R(G) {
      !G.isTrusted || !n.active || !m.value || v.value || !E.value.rows.length || p(() => {
        const re = tE(E.value.rows);
        A0(new Blob([re], { type: "text/csv;charset=utf-8" }), "voting-results.csv");
      });
    }
    return be([g, w, x], () => {
      z.value = Os, _.value && (_.value.scrollTop = 0);
    }), be(s, async (G) => {
      G === "voting" && (z.value = Os, a.value = "select", i.value.length === 1 && i.value[0].type === "frame" && (g.value = i.value[0].id), await pt(), k.value?.focus({ preventScroll: !0 }));
    }), (G, re) => l(s) === "voting" ? (y(), $("aside", {
      key: 0,
      ref_key: "root",
      ref: k,
      class: "wb-box wb-pop wb-voting",
      tabindex: "-1",
      "aria-label": l(f)("Stemresultaten"),
      onKeydown: It(Ve(Z, ["prevent", "stop"]), ["esc"])
    }, [
      b("div", iE, [
        N(l(vl), { "aria-hidden": "true" }),
        b("h3", null, M(l(f)("Stemresultaten")), 1),
        N(ge, {
          icon: l(kt),
          label: l(f)("Sluiten"),
          onClick: Z
        }, null, 8, ["icon", "label"])
      ]),
      b("div", rE, [
        b("span", null, [
          b("b", null, M(E.value.rows.length), 1),
          ce(M(l(f)("Ideeën")), 1)
        ]),
        b("span", null, [
          b("b", null, M(E.value.total), 1),
          ce(M(l(f)("Aantal stemmen")), 1)
        ]),
        S.value ? (y(), $("span", lE, [
          b("b", null, M(E.value.mine), 1),
          ce(M(l(f)("Mijn stemmen")), 1)
        ])) : T("", !0)
      ]),
      b("div", cE, [
        l(c).length || g.value ? (y(), $("div", uE, [
          N(l(ar), { "aria-hidden": "true" }),
          Pt(b("select", {
            "onUpdate:modelValue": re[0] || (re[0] = (te) => g.value = te),
            "aria-label": l(f)("Filter op kader")
          }, [
            b("option", fE, M(l(f)("Hele bord")), 1),
            C.value ? T("", !0) : (y(), $("option", {
              key: 0,
              disabled: "",
              value: g.value
            }, M(l(f)("Kader verwijderd")), 9, hE)),
            (y(!0), $(J, null, me(l(c), (te, ue) => (y(), $("option", {
              key: te.id,
              value: te.id
            }, M(V(te, ue)), 9, pE))), 128)),
            l(c).length ? (y(), $("option", {
              key: 1,
              value: l(ql)
            }, M(l(f)("Buiten kaders")), 9, vE)) : T("", !0)
          ], 8, dE), [
            [o2, g.value]
          ]),
          N(l(sr), { "aria-hidden": "true" })
        ])) : T("", !0),
        b("div", mE, [
          b("div", gE, [
            N(l(Fo), { "aria-hidden": "true" }),
            Pt(b("input", {
              "onUpdate:modelValue": re[1] || (re[1] = (te) => w.value = te),
              type: "search",
              "aria-label": l(f)("Zoek een idee"),
              placeholder: l(f)("Zoek een idee")
            }, null, 8, yE), [
              [$n, w.value]
            ])
          ]),
          N(ge, {
            icon: x.value ? l(tf) : l(bs),
            label: l(f)("Alleen met stemmen"),
            "aria-pressed": x.value,
            onClick: re[2] || (re[2] = (te) => x.value = !x.value)
          }, {
            default: Ae(() => [
              ce(M(l(f)("Alleen met stemmen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"])
        ])
      ]),
      E.value.rows.length ? (y(), $("div", {
        key: 0,
        ref_key: "list",
        ref: _,
        class: "wb-ballots"
      }, [
        b("ol", {
          "aria-label": l(f)("Ideeën")
        }, [
          (y(!0), $(J, null, me(B.value, (te, ue) => (y(), $("li", {
            "aria-posinset": ue + 1,
            "aria-setsize": E.value.rows.length,
            key: te.id,
            class: Ye({ "wb-first": te.rank === 1 })
          }, [
            b("div", kE, [
              b("span", xE, M(F(te)), 1),
              b("b", $E, M(te.rank || "—"), 1),
              te.tied ? (y(), $("small", ME, M(l(f)("Gelijkspel")), 1)) : T("", !0)
            ]),
            b("button", {
              type: "button",
              class: "wb-jump",
              "aria-label": l(f)("Ga naar {idea}", { idea: te.title }),
              title: te.title,
              onClick: (he) => ie(te.id)
            }, [
              b("span", null, [
                b("i", {
                  style: Pe({ backgroundColor: te.color })
                }, null, 4),
                ce(M(te.title), 1)
              ]),
              E.value.maximum ? (y(), $("span", CE, [
                b("i", {
                  style: Pe({ width: te.score / E.value.maximum * 100 + "%" })
                }, null, 4)
              ])) : T("", !0)
            ], 8, _E),
            S.value ? (y(), ae(ge, {
              key: 0,
              class: "wb-score",
              icon: l(kl),
              label: H(te),
              "aria-pressed": te.mine,
              onClick: (he) => le(te.id)
            }, {
              default: Ae(() => [
                ce(M(te.score), 1)
              ]),
              _: 2
            }, 1032, ["icon", "label", "aria-pressed", "onClick"])) : (y(), $("span", zE, [
              N(l(kl), { "aria-hidden": "true" }),
              b("span", SE, M(l(f)("Aantal stemmen")), 1),
              ce(M(te.score), 1)
            ])),
            te.sticky && e.canCreateTask && !e.readOnly ? (y(), ae(ge, {
              key: 2,
              class: "wb-create-task",
              icon: l(K2),
              label: l(f)("Taak maken van {idea}", { idea: te.title }),
              onClick: (he) => o("task", he, te.id)
            }, {
              default: Ae(() => [
                b("span", null, M(l(f)("Taak maken")), 1)
              ]),
              _: 1
            }, 8, ["icon", "label", "onClick"])) : T("", !0)
          ], 10, wE))), 128))
        ], 8, bE),
        z.value < E.value.rows.length ? (y(), ae(ge, {
          key: 0,
          label: l(f)("Meer tonen"),
          onClick: O
        }, {
          default: Ae(() => [
            ce(M(l(f)("Meer tonen")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : T("", !0)
      ], 512)) : (y(), $("p", EE, M(D.value), 1)),
      b("div", OE, [
        E.value.rows.length ? (y(), $("p", jE, M(S.value ? l(f)("Eén stem per idee. Kies een idee om ernaartoe te gaan.") : l(f)("Kies een idee om het op het bord te bekijken.")), 1)) : T("", !0),
        N(ge, {
          label: l(f)("Resultaten als CSV"),
          icon: l(To),
          disabled: !E.value.rows.length,
          "aria-description": l(f)("Alleen rang, idee en aantal stemmen worden geëxporteerd."),
          onClick: R
        }, {
          default: Ae(() => [
            ce(M(l(f)("Resultaten als CSV")), 1),
            E.value.rows.length > Os ? (y(), $("span", AE, "(" + M(E.value.rows.length) + ")", 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["label", "icon", "disabled", "aria-description"])
      ])
    ], 40, aE)) : T("", !0);
  }
}, TE = { class: "wb-history wb-box" }, PE = { class: "wb-label" }, IE = { class: "wb-label" }, DE = {
  key: 0,
  class: "wb-badge"
}, RE = { key: 0 }, NE = {
  key: 0,
  class: "wb-box wb-pop wb-timer"
}, BE = { class: "wb-heading" }, VE = { class: "wb-timer-row" }, FE = { class: "wb-secondary wb-box" }, qE = { class: "wb-label" }, HE = {
  key: 0,
  class: "wb-badge"
}, UE = { class: "wb-label" }, WE = { class: "wb-zoom wb-box" }, KE = {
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
    const t = e, { panel: n, canUndo: o, canRedo: s, sorted: a, frames: i, reverse: r, safely: c, notice: d } = t.board, { camera: u, zoom: h, fit: p } = t.view, m = /* @__PURE__ */ K(5), v = /* @__PURE__ */ K(0), g = /* @__PURE__ */ K(!1), w = U(() => Math.floor(v.value / 60) + ":" + String(v.value % 60).padStart(2, "0")), x = U(() => (u.zoom * 100).toFixed(u.zoom < 0.1 ? 2 : 0) + "%");
    let k, _;
    function z(B) {
      n.value = n.value === B ? "" : B;
    }
    function S() {
      clearInterval(k), g.value = !1, v.value = 0;
    }
    function C() {
      v.value = Math.max(0, Math.ceil((_ - Date.now()) / 1e3)), v.value || (S(), d(f("De tijd is om.")));
    }
    function E() {
      if (g.value) {
        clearInterval(k), g.value = !1;
        return;
      }
      v.value ||= m.value * 60, _ = Date.now() + v.value * 1e3, g.value = !0, k = setInterval(C, 250), n.value = "";
    }
    return be(
      () => t.facilitated,
      (B) => {
        B && (S(), n.value === "timer" && (n.value = ""));
      }
    ), nt(S), (B, D) => (y(), $(J, null, [
      b("div", TE, [
        e.readOnly ? T("", !0) : (y(), $(J, { key: 0 }, [
          N(ge, {
            icon: l(lr),
            label: l(f)("Ongedaan maken"),
            shortcut: "Ctrl + Z",
            disabled: !l(o),
            onClick: D[0] || (D[0] = (V) => l(c)(() => l(r)()))
          }, null, 8, ["icon", "label", "disabled"]),
          N(ge, {
            icon: l(jc),
            label: l(f)("Opnieuw uitvoeren"),
            shortcut: "Ctrl + Shift + Z",
            disabled: !l(s),
            onClick: D[1] || (D[1] = (V) => l(c)(() => l(r)(!0)))
          }, null, 8, ["icon", "label", "disabled"]),
          D[20] || (D[20] = b("i", { class: "wb-divider" }, null, -1)),
          N(ge, {
            icon: l(U2),
            label: l(f)("Sjablonen"),
            "aria-expanded": l(n) === "templates",
            onClick: D[2] || (D[2] = (V) => z("templates"))
          }, {
            default: Ae(() => [
              b("span", PE, M(l(f)("Sjablonen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-expanded"])
        ], 64)),
        N(ge, {
          icon: l(_g),
          label: l(f)("Kaders") + (l(i).length ? " " + l(i).length : ""),
          "aria-expanded": l(n) === "frames",
          onClick: D[3] || (D[3] = (V) => z("frames"))
        }, {
          default: Ae(() => [
            b("span", IE, M(l(f)("Kaders")), 1),
            l(i).length ? (y(), $("small", DE, M(" " + l(i).length), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        N(ge, {
          icon: l(Fo),
          label: l(f)("Zoeken op bord"),
          shortcut: "Ctrl + F",
          "aria-expanded": l(n) === "find",
          onClick: D[4] || (D[4] = (V) => z("find"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        e.facilitated ? T("", !0) : (y(), ae(ge, {
          key: 1,
          class: "wb-countdown",
          icon: l(of),
          label: v.value ? l(f)("Timer") + " " + w.value : l(f)("Timer"),
          "aria-expanded": l(n) === "timer",
          onClick: D[5] || (D[5] = (V) => z("timer"))
        }, {
          default: Ae(() => [
            v.value ? (y(), $("span", RE, M(w.value), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]))
      ]),
      !e.facilitated && l(n) === "timer" ? (y(), $("div", NE, [
        b("div", BE, [
          b("h3", null, M(l(f)("Mijn timer")), 1),
          N(ge, {
            icon: l(kt),
            label: l(f)("Sluiten"),
            onClick: D[6] || (D[6] = (V) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        b("div", VE, [
          v.value ? (y(), $(J, { key: 0 }, [
            N(ge, {
              icon: l(Po),
              label: l(f)("Opnieuw instellen"),
              onClick: S
            }, null, 8, ["icon", "label"]),
            b("strong", null, M(w.value), 1)
          ], 64)) : (y(), $(J, { key: 1 }, [
            N(ge, {
              icon: l(oa),
              label: l(f)("Minuut eraf"),
              disabled: m.value <= 1,
              onClick: D[7] || (D[7] = (V) => m.value--)
            }, null, 8, ["icon", "label", "disabled"]),
            b("strong", null, M(l(f)("{minutes} min", { minutes: m.value })), 1),
            N(ge, {
              icon: l(Un),
              label: l(f)("Minuut erbij"),
              disabled: m.value >= 90,
              onClick: D[8] || (D[8] = (V) => m.value++)
            }, null, 8, ["icon", "label", "disabled"])
          ], 64)),
          N(ge, {
            icon: g.value ? l(bl) : l(sa),
            class: "wb-primary",
            label: g.value ? l(f)("Pauzeren") : l(f)("Starten"),
            onClick: E
          }, null, 8, ["icon", "label"])
        ])
      ])) : T("", !0),
      b("div", FE, [
        N(ge, {
          class: "wb-voting-wide",
          icon: l(vl),
          label: l(f)("Stemronde"),
          "aria-expanded": l(n) === "voting",
          onClick: D[9] || (D[9] = (V) => z("voting"))
        }, {
          default: Ae(() => [
            b("span", qE, M(l(f)("Stemronde")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        N(ge, {
          icon: l(o6),
          label: l(f)("Opmerkingen") + (e.count ? " " + e.count : ""),
          "aria-expanded": l(n) === "comments",
          onClick: D[10] || (D[10] = (V) => z("comments"))
        }, {
          default: Ae(() => [
            e.count ? (y(), $("small", HE, M(e.count), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        N(ge, {
          icon: l(To),
          label: l(f)("Exporteren"),
          "aria-expanded": l(n) === "export",
          onClick: D[11] || (D[11] = (V) => z("export"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        D[21] || (D[21] = b("i", { class: "wb-divider" }, null, -1)),
        N(ge, {
          icon: l(sa),
          label: l(f)("Presenteren"),
          class: "wb-present",
          disabled: !l(a).length,
          onClick: D[12] || (D[12] = (V) => e.show.start())
        }, {
          default: Ae(() => [
            b("span", UE, M(l(f)("Presenteren")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "disabled"])
      ]),
      b("div", WE, [
        N(ge, {
          class: "wb-voting-small",
          icon: l(vl),
          label: l(f)("Stemronde"),
          "aria-expanded": l(n) === "voting",
          onClick: D[13] || (D[13] = (V) => z("voting"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        N(ge, {
          icon: l(Ag),
          label: l(f)("Sneltoetsen"),
          shortcut: "?",
          "aria-expanded": l(n) === "shortcuts",
          onClick: D[14] || (D[14] = (V) => z("shortcuts"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        N(ge, {
          icon: l(Yg),
          label: l(f)("Minikaart"),
          disabled: !l(a).length,
          "aria-expanded": l(n) === "map",
          onClick: D[15] || (D[15] = (V) => z("map"))
        }, null, 8, ["icon", "label", "disabled", "aria-expanded"]),
        D[22] || (D[22] = b("i", { class: "wb-divider" }, null, -1)),
        N(ge, {
          icon: l(oa),
          label: l(f)("Uitzoomen"),
          shortcut: "−",
          disabled: l(u).zoom <= 5e-5,
          onClick: D[16] || (D[16] = (V) => l(h)(l(u).zoom / 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        N(ge, {
          label: l(f)("Terug naar 100%") + (x.value === "100%" ? "" : " · " + x.value),
          shortcut: "0",
          onClick: D[17] || (D[17] = (V) => l(h)(1))
        }, {
          default: Ae(() => [
            ce(M(x.value), 1)
          ]),
          _: 1
        }, 8, ["label"]),
        N(ge, {
          icon: l(Un),
          label: l(f)("Inzoomen"),
          shortcut: "+",
          disabled: l(u).zoom >= 5,
          onClick: D[18] || (D[18] = (V) => l(h)(l(u).zoom * 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        D[23] || (D[23] = b("i", { class: "wb-divider" }, null, -1)),
        N(ge, {
          icon: l(Ac),
          label: l(f)("Alles in beeld"),
          shortcut: "Shift + 1",
          onClick: D[19] || (D[19] = (V) => l(p)(l(a)))
        }, null, 8, ["icon", "label"])
      ])
    ], 64));
  }
}, GE = ["rectangle", "ellipse", "diamond", "text", "arrow", "line", "freedraw", "frame"], Mo = (e) => Number.isFinite(e) && Math.abs(e) <= st;
function XE(e, t) {
  const { points: n, type: o, strokeColor: s } = e;
  Me(Array.isArray(n) && n.length >= 2 && n.length <= mc);
  const a = n.map((r) => {
    Me(Array.isArray(r) && r.length === 2 && r.every(Mo));
    const c = t.x + r[0], d = t.y + r[1];
    return Me(Mo(c) && Mo(d)), { x: c, y: d };
  }), i = Ji(s) ? s : void 0;
  return kc(a[0], a.at(-1), o === "arrow" ? "arrow" : "pen", i, a);
}
function ZE(e) {
  const { type: t, x: n, y: o, width: s, height: a, backgroundColor: i, strokeColor: r, fontSize: c } = e;
  if (Me(Mo(n) && Mo(o)), ["line", "arrow", "freedraw"].includes(t)) return XE(e, { x: n, y: o });
  Me(Mo(s) && Mo(a) && s >= 0 && a >= 0);
  const d = { x: n, y: o, w: Math.max(1, s), h: Math.max(1, a) }, u = t === "text" ? r : i;
  return Ji(u) && (d.color = u), t === "text" && (d.text = e.text, Number.isFinite(c) && (d.fontSize = Ze(c, 10, 96))), t === "frame" && (d.text = e.name || ""), fo(t, d);
}
async function YE(e) {
  Me(e.size > 0 && e.size <= Yi);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    throw Error(f("Dit is geen geldige Excalidraw-tekening."));
  }
  Me(t?.type === "excalidraw" && Array.isArray(t.elements) && t.elements.length <= uo);
  const n = [];
  let o = 0;
  for (const s of t.elements)
    if (Me(ba(s)), !s.isDeleted) {
      if (!GE.includes(s.type)) {
        ++o;
        continue;
      }
      n.push(ZE(s));
    }
  if (!n.length) throw Error(f("Deze tekening bevat geen ondersteunde objecten."));
  return { entries: n, skipped: o };
}
const JE = ["aria-label"], QE = { class: "wb-gallery-body" }, eO = { class: "wb-gallery-top" }, tO = {
  key: 0,
  role: "alert"
}, nO = { class: "wb-samples" }, oO = ["onClick"], sO = { class: "wb-import-picture" }, aO = ["aria-label"], iO = {
  __name: "BoardGallery",
  props: { board: { type: Object, required: !0 } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(null), o = /* @__PURE__ */ K(null), s = /* @__PURE__ */ K(!1), a = /* @__PURE__ */ K(""), { panel: i, template: r, append: c, notice: d } = t.board;
    function u(p) {
      try {
        r(p, s.value);
      } catch (m) {
        a.value = m.message;
      }
    }
    async function h() {
      const p = o.value.files[0];
      if (p) {
        o.value.value = "";
        try {
          const { entries: m, skipped: v } = await YE(p);
          if (!n.value?.open) return;
          c(m), v && d(f("Niet-ondersteunde objecten overgeslagen: {count}", { count: v }));
        } catch (m) {
          a.value = m.message;
        }
      }
    }
    return lt(() => n.value.showModal()), (p, m) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-gallery",
      "aria-label": l(f)("Sjablonen"),
      onCancel: m[3] || (m[3] = Ve((v) => i.value = "", ["prevent"])),
      onClick: m[4] || (m[4] = Ve((v) => i.value = "", ["self"]))
    }, [
      b("div", QE, [
        b("div", eO, [
          b("h3", null, M(l(f)("Sjablonen")), 1),
          N(ge, {
            icon: s.value ? l(tf) : l(bs),
            label: l(f)("Met lege notities beginnen"),
            "aria-pressed": s.value,
            onClick: m[0] || (m[0] = (v) => s.value = !s.value)
          }, {
            default: Ae(() => [
              ce(M(l(f)("Met lege notities beginnen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"]),
          N(ge, {
            icon: l(kt),
            label: l(f)("Sluiten"),
            onClick: m[1] || (m[1] = (v) => i.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        a.value ? (y(), $("p", tO, M(a.value), 1)) : T("", !0),
        b("div", nO, [
          (y(!0), $(J, null, me(l(P2), (v) => (y(), $("button", {
            key: v.name,
            type: "button",
            class: "wb-template",
            onClick: (g) => u(v.name)
          }, [
            N(er, {
              items: v.items,
              padding: 50
            }, null, 8, ["items"]),
            b("span", null, [
              b("b", null, M(v.title), 1),
              N(l(nr), { "aria-hidden": "true" })
            ]),
            b("small", null, M(v.hint), 1)
          ], 8, oO))), 128)),
          b("button", {
            type: "button",
            class: "wb-import",
            onClick: m[2] || (m[2] = (v) => o.value.click())
          }, [
            b("span", sO, [
              N(l(vg), { "aria-hidden": "true" })
            ]),
            b("b", null, M(l(f)("Excalidraw importeren")), 1),
            b("small", null, M(l(f)("Alleen basisvormen, lijnen, kaders en tekst.")), 1)
          ]),
          b("input", {
            ref_key: "upload",
            ref: o,
            type: "file",
            accept: ".excalidraw",
            hidden: "",
            "aria-label": l(f)("Excalidraw-bestand"),
            onChange: h
          }, null, 40, aO)
        ])
      ])
    ], 40, JE));
  }
}, rO = ["aria-label"], lO = { class: "wb-heading" }, cO = {
  key: 0,
  class: "wb-detail-text"
}, uO = { class: "wb-search" }, dO = ["aria-label", "placeholder"], fO = {
  key: 0,
  class: "wb-results"
}, hO = ["onClick"], pO = { key: 0 }, vO = { key: 1 }, mO = {
  key: 3,
  class: "wb-key-list"
}, gO = {
  __name: "BoardPanels",
  props: { board: { type: Object, required: !0 }, filename: String, readOnly: Boolean },
  setup(e) {
    const t = e, { sorted: n, displayedSelection: o, panel: s, focus: a, notice: i } = t.board, r = {
      shortcuts: f("Sneltoetsen"),
      find: f("Zoeken op bord"),
      export: f("Exporteren"),
      detail: f("Tekst")
    }, c = /* @__PURE__ */ K(null), d = /* @__PURE__ */ K(""), u = /* @__PURE__ */ K(!1), h = (v) => Object.keys(v.votes).length, p = U(() => {
      const v = d.value.toLocaleLowerCase().trim(), g = n.value.filter(
        (w) => (w.text + " " + yt[w.type].label).toLocaleLowerCase().includes(v)
      );
      return u.value && g.sort((w, x) => h(x) - h(w)), g;
    });
    be(
      s,
      async () => {
        await pt(), s.value === "find" && c.value?.focus();
      },
      { immediate: !0 }
    );
    async function m(v, g) {
      s.value = "";
      try {
        await sE(v, t.filename, g);
      } catch {
        i(f("Exporteren mislukt. Probeer een kleinere selectie."));
      }
    }
    return (v, g) => l(s) === "templates" && !e.readOnly ? (y(), ae(iO, {
      key: 0,
      board: e.board
    }, null, 8, ["board"])) : Object.hasOwn(r, l(s)) ? (y(), $("div", {
      key: 1,
      class: Ye(["wb-box wb-pop", "wb-" + l(s)]),
      role: "region",
      "aria-label": r[l(s)]
    }, [
      b("div", lO, [
        b("h3", null, M(r[l(s)]), 1),
        N(ge, {
          icon: l(kt),
          label: l(f)("Sluiten"),
          onClick: g[0] || (g[0] = (w) => s.value = "")
        }, null, 8, ["icon", "label"])
      ]),
      l(s) === "detail" ? (y(), $("p", cO, M(l(o)[0]?.text), 1)) : l(s) === "find" ? (y(), $(J, { key: 1 }, [
        b("div", uO, [
          N(l(Fo), { "aria-hidden": "true" }),
          Pt(b("input", {
            ref_key: "search",
            ref: c,
            "onUpdate:modelValue": g[1] || (g[1] = (w) => d.value = w),
            type: "search",
            "aria-label": l(f)("Tekst of objecttype"),
            placeholder: l(f)("Tekst of objecttype")
          }, null, 8, dO), [
            [$n, d.value]
          ]),
          N(ge, {
            icon: l(tm),
            label: l(f)("Sorteren op stemmen"),
            "aria-pressed": u.value,
            onClick: g[2] || (g[2] = (w) => u.value = !u.value)
          }, null, 8, ["icon", "label", "aria-pressed"])
        ]),
        p.value.length ? (y(), $("div", fO, [
          (y(!0), $(J, null, me(p.value, (w) => (y(), $("button", {
            key: w.id,
            type: "button",
            onClick: (x) => l(a)(w)
          }, [
            (y(), ae(Et(l(yt)[w.type].icon), { "aria-hidden": "true" })),
            b("span", null, M(w.text || l(yt)[w.type].label), 1),
            u.value || h(w) ? (y(), $("small", pO, M(l(f)("Stemmen: {count}", { count: h(w) })), 1)) : T("", !0)
          ], 8, hO))), 128))
        ])) : (y(), $("p", vO, M(l(f)("Geen objecten gevonden")), 1))
      ], 64)) : l(s) === "export" ? (y(), $(J, { key: 2 }, me(["png", "svg"], (w) => (y(), $(J, { key: w }, [
        N(ge, {
          icon: l(To),
          disabled: !l(n).length,
          label: l(f)("Bord als {format}", { format: w.toUpperCase() }),
          onClick: (x) => m(l(n), w)
        }, {
          default: Ae(() => [
            ce(M(l(f)("Bord als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "disabled", "label", "onClick"]),
        l(o).length ? (y(), ae(ge, {
          key: 0,
          icon: l(To),
          label: l(f)("Selectie als {format}", { format: w.toUpperCase() }),
          onClick: (x) => m(l(ls)(l(o), l(n)), w)
        }, {
          default: Ae(() => [
            ce(M(l(f)("Selectie als {format}", { format: w.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "label", "onClick"])) : T("", !0)
      ], 64))), 64)) : l(s) === "shortcuts" ? (y(), $("div", mO, [
        (y(!0), $(J, null, me(l(yt), (w) => (y(), $("div", {
          key: w.key
        }, [
          b("span", null, M(w.label), 1),
          b("kbd", null, M(w.key), 1)
        ]))), 128)),
        (y(!0), $(J, null, me(l(Sz), ([w, x]) => (y(), $("div", { key: w }, [
          b("span", null, M(x), 1),
          b("kbd", null, M(w), 1)
        ]))), 128))
      ])) : T("", !0)
    ], 10, rO)) : T("", !0);
  }
}, yO = ["aria-label"], bO = { class: "wb-heading" }, wO = { class: "wb-pasted-lines" }, kO = { key: 0 }, xO = ["disabled"], $O = ["disabled"], MO = { "aria-hidden": "true" }, _O = {
  key: 0,
  role: "alert"
}, CO = {
  __name: "BoardPaste",
  props: {
    board: { type: Object, required: !0 },
    actions: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ K(null), o = /* @__PURE__ */ K(""), { clipboard: s } = t.actions, { panel: a } = t.board;
    function i() {
      a.value = "", pt(() => t.view.stage.value?.focus({ preventScroll: !0 }));
    }
    function r(c) {
      try {
        t.actions.insertNotes(c), i();
      } catch (d) {
        o.value = d.message;
      }
    }
    return lt(() => n.value.showModal()), (c, d) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-paste",
      "aria-label": l(f)("Notities plakken"),
      onKeydown: d[2] || (d[2] = Ve(() => {
      }, ["stop"])),
      onCancel: Ve(i, ["prevent"]),
      onClick: Ve(i, ["self"])
    }, [
      b("div", null, [
        b("div", bO, [
          b("h3", null, M(l(f)("Notities plakken")), 1),
          N(ge, {
            icon: l(kt),
            label: l(f)("Sluiten"),
            onClick: i
          }, null, 8, ["icon", "label"])
        ]),
        b("div", wO, [
          (y(!0), $(J, null, me(l(s).lines.slice(0, 3), (u, h) => (y(), $("p", { key: h }, M(u.slice(0, 200)), 1))), 128)),
          l(s).lines.length > 3 ? (y(), $("p", kO, "…")) : T("", !0)
        ]),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !l(s).single,
          onClick: d[0] || (d[0] = (u) => r(!1))
        }, [
          d[3] || (d[3] = b("span", { "aria-hidden": "true" }, [
            b("i")
          ], -1)),
          b("span", null, [
            b("b", null, M(l(f)("Eén plaknotitie")), 1),
            b("small", null, M(l(f)("Behoud de tekst en regeleinden.")), 1)
          ]),
          N(l(pl), { "aria-hidden": "true" })
        ], 8, xO),
        b("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !l(s).multiple,
          onClick: d[1] || (d[1] = (u) => r(!0))
        }, [
          b("span", MO, [
            (y(), $(J, null, me(4, (u) => b("i", { key: u })), 64))
          ]),
          b("span", null, [
            b("b", null, M(l(f)("Eén notitie per regel")), 1),
            b("small", null, M(l(f)("Maak {count} notities in een raster.", { count: l(s).lines.length })), 1)
          ]),
          N(l(pl), { "aria-hidden": "true" })
        ], 8, $O),
        o.value ? (y(), $("p", _O, M(o.value), 1)) : T("", !0)
      ])
    ], 40, yO));
  }
}, zO = ["aria-label"], SO = ["data-above"], EO = {
  key: 0,
  class: "wb-swatches"
}, OO = {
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
    const n = e, o = t, s = /* @__PURE__ */ K(""), a = U(() => n.selected[0]), i = U(() => n.selected.length === 1), r = U(() => n.selected.filter((w) => !w.locked)), c = U(() => !!r.value.length), d = U(() => i.value && !["pen", "arrow"].includes(a.value.type)), u = U(() => Object.hasOwn(a.value.votes, n.actor)), h = [
      ["left", Uv, f("Links uitlijnen")],
      ["center", jv, f("Centreren")],
      ["top", qv, f("Boven uitlijnen")],
      ["spread", Vv, f("Horizontaal verdelen")]
    ], p = U(() => {
      const { size: w, screen: x, camera: k } = n.view, { w: _, h: z } = n.box, { x: S, y: C } = x(n.box), E = C + z * k.zoom, B = S + _ * k.zoom;
      if (E < 0 || C > w.height || S > w.width || B < 0) return { display: "none" };
      const D = Math.min(196, w.width / 2), V = Ze((S + B) / 2, D, w.width - D), F = w.width <= 760 || w.height <= 580 ? 118 : 76, H = C > 140 ? C - 64 : E + 68 < w.height - F ? E + 16 : 76;
      return {
        left: V + "px",
        top: H + "px",
        "--wb-menu-offset": H > 205 || H > 148 && s.value !== "more" ? "auto" : "100%"
      };
    });
    be(a, () => {
      s.value = "";
    });
    function m(w) {
      s.value = s.value === w ? "" : w;
    }
    function v(w) {
      o("task", w, a.value.id), s.value = "";
    }
    function g(w, x) {
      s.value = "", o("run", w, x);
    }
    return (w, x) => (y(), $("div", {
      class: "wb-selected wb-box",
      style: Pe(p.value),
      role: "group",
      "aria-label": l(f)("Selectie bewerken"),
      onKeydown: x[14] || (x[14] = It(Ve((k) => s.value = "", ["stop"]), ["esc"]))
    }, [
      c.value ? (y(), $(J, { key: 0 }, [
        N(ge, {
          label: l(f)("Kleur"),
          "aria-expanded": s.value === "color",
          onClick: x[0] || (x[0] = (k) => m("color"))
        }, {
          default: Ae(() => [
            b("span", {
              class: "wb-sample",
              style: Pe({ backgroundColor: a.value.color })
            }, null, 4)
          ]),
          _: 1
        }, 8, ["label", "aria-expanded"]),
        i.value && l(ys)(a.value) ? (y(), ae(ge, {
          key: 0,
          icon: l(Fg),
          label: l(f)("Pijl losmaken"),
          onClick: x[1] || (x[1] = (k) => g("detach"))
        }, null, 8, ["icon", "label"])) : T("", !0),
        d.value ? (y(), $(J, { key: 1 }, [
          N(ge, {
            icon: l(Y2),
            label: l(f)("Tekst bewerken"),
            onClick: x[2] || (x[2] = (k) => g("edit"))
          }, null, 8, ["icon", "label"]),
          N(ge, {
            label: l(f)("Tekstgrootte") + " " + a.value.fontSize,
            "aria-expanded": s.value === "font",
            onClick: x[3] || (x[3] = (k) => m("font"))
          }, {
            default: Ae(() => [
              ce(M(a.value.fontSize), 1)
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          N(ge, {
            icon: l(W2),
            label: l(f)("Vet"),
            "aria-pressed": a.value.bold,
            onClick: x[4] || (x[4] = (k) => g("bold"))
          }, null, 8, ["icon", "label", "aria-pressed"])
        ], 64)) : T("", !0),
        r.value.length > 1 ? (y(), $(J, { key: 2 }, [
          l(i1)(e.selected) ? (y(), ae(ge, {
            key: 0,
            icon: l(H2),
            label: l(f)("In een raster plaatsen"),
            onClick: x[5] || (x[5] = (k) => g("grid"))
          }, null, 8, ["icon", "label"])) : T("", !0),
          (y(), $(J, null, me(h, ([k, _, z]) => N(ge, {
            key: k,
            label: z,
            icon: _,
            disabled: k === "spread" && r.value.length < 3,
            onClick: (S) => g("align", k)
          }, null, 8, ["label", "icon", "disabled", "onClick"])), 64))
        ], 64)) : T("", !0),
        x[15] || (x[15] = b("i", { class: "wb-divider" }, null, -1))
      ], 64)) : T("", !0),
      i.value && l(Cn)(e.actor) ? (y(), ae(ge, {
        key: 1,
        label: u.value ? l(f)("Stem intrekken") : l(f)("Stemmen"),
        "aria-pressed": u.value,
        icon: l(kl),
        onClick: x[6] || (x[6] = (k) => g("vote"))
      }, null, 8, ["label", "aria-pressed", "icon"])) : T("", !0),
      c.value ? T("", !0) : (y(), ae(ge, {
        key: 2,
        icon: l(Gg),
        label: l(f)("Ontgrendelen"),
        onClick: x[7] || (x[7] = (k) => g("lock"))
      }, null, 8, ["icon", "label"])),
      N(ge, {
        icon: l(_a),
        label: l(f)("Dupliceren"),
        shortcut: "Ctrl + D",
        onClick: x[8] || (x[8] = (k) => g("duplicate"))
      }, null, 8, ["icon", "label"]),
      c.value ? (y(), ae(ge, {
        key: 3,
        class: "wb-danger",
        icon: l(fs),
        label: l(f)("Verwijderen"),
        onClick: x[9] || (x[9] = (k) => g("delete"))
      }, null, 8, ["icon", "label"])) : T("", !0),
      c.value ? (y(), ae(ge, {
        key: 4,
        icon: l(B2),
        label: l(f)("Meer opties"),
        "aria-expanded": s.value === "more",
        onClick: x[10] || (x[10] = (k) => m("more"))
      }, null, 8, ["icon", "label", "aria-expanded"])) : T("", !0),
      s.value ? (y(), $("div", {
        key: 5,
        class: Ye(["wb-box wb-selection-pop", "wb-" + s.value]),
        "data-above": p.value["--wb-menu-offset"] === "auto"
      }, [
        s.value === "color" ? (y(), $("div", EO, [
          (y(!0), $(J, null, me([...l(Go), ...l(So)], (k) => (y(), ae(ge, {
            key: k,
            label: l(f)("Kleur {color}", { color: k }),
            "aria-pressed": a.value.color === k,
            onClick: (_) => g("color", k)
          }, {
            default: Ae(() => [
              b("span", {
                style: Pe({ backgroundColor: k })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ])) : T("", !0),
        s.value === "font" ? (y(), $(J, { key: 1 }, me([12, 16, 20, 24, 32, 48, 64], (k) => N(ge, {
          key: k,
          label: String(k),
          "aria-pressed": a.value.fontSize === k,
          onClick: (_) => g("font", k)
        }, {
          default: Ae(() => [
            ce(M(k), 1)
          ]),
          _: 2
        }, 1032, ["label", "aria-pressed", "onClick"])), 64)) : T("", !0),
        s.value === "more" ? (y(), $(J, { key: 2 }, [
          i.value && e.canCreateTask && a.value.type === "note" && a.value.text.trim() ? (y(), ae(ge, {
            key: 0,
            icon: l(K2),
            label: l(f)("Taak maken"),
            onClick: v
          }, {
            default: Ae(() => [
              ce(M(l(f)("Taak maken")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : T("", !0),
          N(ge, {
            icon: l(Em),
            label: l(f)("Naar voorgrond"),
            onClick: x[11] || (x[11] = (k) => g("front"))
          }, {
            default: Ae(() => [
              ce(M(l(f)("Naar voorgrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          N(ge, {
            icon: l(_m),
            label: l(f)("Naar achtergrond"),
            onClick: x[12] || (x[12] = (k) => g("back"))
          }, {
            default: Ae(() => [
              ce(M(l(f)("Naar achtergrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          N(ge, {
            icon: l(Ca),
            label: l(f)("Vergrendelen"),
            onClick: x[13] || (x[13] = (k) => g("lock"))
          }, {
            default: Ae(() => [
              ce(M(l(f)("Vergrendelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])
        ], 64)) : T("", !0)
      ], 10, SO)) : T("", !0)
    ], 44, zO));
  }
}, jO = ["aria-label"], AO = ["inert", "aria-label", "aria-description"], LO = {
  class: "wb-scene",
  width: "100%",
  height: "100%"
}, TO = ["transform"], PO = ["data-link", "transform"], IO = ["data-corner"], DO = ["cx", "cy", "r"], RO = ["cx", "cy", "r"], NO = {
  key: 1,
  class: "wb-empty"
}, BO = {
  key: 2,
  class: "wb-tip",
  role: "status"
}, VO = {
  class: "wb-sr",
  "aria-live": "polite",
  "aria-atomic": "true"
}, FO = {
  key: 1,
  class: "wb-toast",
  role: "status"
}, qO = {
  key: 2,
  class: "wb-toast wb-cut-actions"
}, HO = { role: "status" }, UO = /* @__PURE__ */ Object.assign({ name: "OneSpaceWhiteboard" }, {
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
    const o = e, s = n, a = Az(), { stage: i, screen: r, camera: c, wheel: d, grid: u } = a, h = Rz(o, s, a), { items: p, selected: m, draft: v, panel: g, tool: w, ready: x, message: k, safely: _ } = h;
    a.trackPanels(h);
    const { viewport: z, follow: S, unfollow: C } = Nz(o, s, h, a), E = Vz(o, h, a), { openCount: B, canWrite: D, hasDrafts: V } = E;
    be(
      () => V.value || v.value?.text !== v.value?.base.text,
      (W) => s("draft", W)
    );
    const F = rS(h, a), { active: H } = F, Z = TS(o, s, h, a, E, C), { transform: ie, target: le, scene: L, box: O, cursor: R, space: G, moving: re, marquee: te } = Z, ue = BS(o, h, a);
    be(
      () => o.active,
      (W) => {
        !W && ["paste", "templates"].includes(g.value) && (g.value = "");
      }
    );
    const he = Ez(o, h, a, Z, ue, E), { cutting: xe } = ue, _e = VS(o, h, a, xe), Y = U(() => {
      if (!O.value || o.readOnly || m.value.length !== 1 || m.value[0].locked || ys(m.value[0]))
        return [];
      const { x: W, y: q, w: I, h: Q } = O.value;
      return [
        ["nw", W, q],
        ["ne", W + I, q],
        ["sw", W, q + Q],
        ["se", W + I, q + Q]
      ];
    }), X = U(() => {
      if (m.value.length !== 1)
        return m.value.length ? f("Geselecteerd: {count}", { count: m.value.length }) : "";
      const [W] = m.value, q = W.text?.trim().slice(0, 100), I = h.sorted.value.findIndex(({ id: de }) => de === W.id) + 1, Q = [yt[W.type].label, q, I + " / " + h.sorted.value.length].filter(Boolean).join(" · ");
      return f("{name} geselecteerd", { name: Q });
    }), A = ({ x: W, y: q, w: I, h: Q }) => ({ x: W, y: q, width: I, height: Q }), ee = U(
      () => o.peers.filter((W) => Number.isFinite(W.x) && Number.isFinite(W.y)).slice(0, 100)
    ), Se = (W) => {
      const { x: q, y: I } = r(W);
      return {
        transform: "translate(" + q + "px," + I + "px)",
        "--wb-peer": Ji(W.color) ? W.color : "#175ab8"
      };
    };
    function j() {
      ue.cancelCut(), i.value.focus({ preventScroll: !0 });
    }
    function P(W, q) {
      if (!W?.isTrusted || W.type !== "click" || !(W.currentTarget instanceof HTMLButtonElement) || !o.canCreateTask || o.readOnly || !o.active || !x.value || H.value || v.value) return;
      const I = h.index.value.get(q);
      I?.type === "note" && I.text.trim() && s("task", I.text.trim());
    }
    return t({
      viewport: z,
      follow: S,
      serialize: h.serialize,
      serializeCopy: h.serializeCopy,
      acceptCopy: h.acceptCopy,
      snapshot: () => p.value,
      saved: h.saved,
      context: _e.context,
      visibleContext: _e.visibleContext,
      execute: _e.execute,
      applyRemote: h.applyRemote,
      applyPatch: h.applyPatch
    }), (W, q) => (y(), $("section", {
      class: "os-whiteboard",
      "aria-label": l(f)("Whiteboard"),
      onKeydown: q[15] || (q[15] = (I) => l(H) ? l(F).keydown(I) : l(he)(I)),
      onKeyup: q[16] || (q[16] = It((I) => G.value = !1, ["space"]))
    }, [
      b("div", {
        ref_key: "stage",
        ref: i,
        inert: l(H),
        class: "wb-stage",
        tabindex: "0",
        role: "application",
        "aria-label": l(f)("Tekenbord"),
        "aria-description": l(f)("Gebruik [ en ] om objecten te kiezen."),
        style: Pe({ ...l(u), cursor: l(R) }),
        onPointerdown: q[0] || (q[0] = (...I) => l(Z).down && l(Z).down(...I)),
        onPointerdownCapture: q[1] || (q[1] = (I) => l(g) && l(a).keepPosition()),
        onPointermove: q[2] || (q[2] = (...I) => l(Z).move && l(Z).move(...I)),
        onPointerup: q[3] || (q[3] = (...I) => l(Z).up && l(Z).up(...I)),
        onPointercancel: q[4] || (q[4] = (...I) => l(Z).cancel && l(Z).cancel(...I)),
        onDblclick: q[5] || (q[5] = (...I) => l(Z).doubleClick && l(Z).doubleClick(...I)),
        onWheel: q[6] || (q[6] = Ve((...I) => l(d) && l(d)(...I), ["prevent"])),
        onBlur: q[7] || (q[7] = (I) => G.value = !1),
        onCopy: q[8] || (q[8] = (I) => l(_)(() => l(ue).copy(I))),
        onCut: q[9] || (q[9] = (I) => l(_)(() => l(ue).copy(I))),
        onPaste: q[10] || (q[10] = (I) => l(_)(() => l(ue).paste(I)))
      }, [
        (y(), $("svg", LO, [
          b("g", { transform: l(ie) }, [
            (y(!0), $(J, null, me(l(L), (I) => (y(), ae(_c, {
              key: I.id,
              item: I,
              editing: l(v)?.base.id === I.id,
              voted: !!e.actor && Object.hasOwn(I.votes, e.actor),
              "data-item": I.id,
              class: Ye({ "wb-cut": l(xe)?.has(I.id) }),
              "aria-label": I.text || l(yt)[I.type].label,
              role: "img"
            }, null, 8, ["item", "editing", "voted", "data-item", "class", "aria-label"]))), 128)),
            l(le) ? (y(), $("rect", zo({ key: 0 }, A(l(le)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            Y.value.length && l(gn)(l(m)[0]) && !l(re) && !l(g) ? (y(), $("g", {
              key: 1,
              "data-link": l(m)[0].id,
              class: "wb-anchor",
              transform: "translate(" + [l(O).x + l(O).w + 30 / l(c).zoom, l(O).y + l(O).h / 2] + ") scale(" + 1 / l(c).zoom + ")"
            }, [
              b("title", null, M(l(f)("Sleep om te verbinden of klik om een object toe te voegen.")), 1),
              q[17] || (q[17] = b("circle", {
                r: "16",
                class: "wb-touch"
              }, null, -1)),
              q[18] || (q[18] = b("circle", { r: "10.5" }, null, -1)),
              q[19] || (q[19] = b("path", {
                d: "M-5 0H5M0 -5V5",
                stroke: "white",
                "stroke-width": "1.8",
                "stroke-linecap": "round"
              }, null, -1))
            ], 8, PO)) : T("", !0),
            l(te) ? (y(), $("rect", zo({ key: 2 }, A(l(te)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            l(O) ? (y(), $("rect", zo({ key: 3 }, A(l(O)), {
              class: "wb-outline",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            (y(!0), $(J, null, me(Y.value, ([I, Q, de]) => (y(), $("g", {
              key: I,
              "data-corner": I,
              style: Pe({ cursor: I + "-resize" })
            }, [
              b("circle", {
                cx: Q + (I.endsWith("w") ? -4 : 4) / l(c).zoom,
                cy: de + (I.startsWith("n") ? -4 : 4) / l(c).zoom,
                r: 15 / l(c).zoom,
                fill: "transparent"
              }, null, 8, DO),
              b("circle", {
                cx: Q,
                cy: de,
                r: 4.3 / l(c).zoom,
                class: "wb-handle",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, RO)
            ], 12, IO))), 128))
          ], 8, TO)
        ])),
        (y(!0), $(J, null, me(ee.value, (I) => (y(), $("div", {
          key: I.id,
          class: "wb-peer",
          style: Pe(Se(I)),
          "aria-hidden": "true"
        }, [
          N(l(rr)),
          b("span", null, M(I.name), 1)
        ], 4))), 128))
      ], 44, AO),
      l(x) ? (y(), $(J, { key: 0 }, [
        N(bS, {
          board: l(h),
          view: l(a),
          show: l(F)
        }, null, 8, ["board", "view", "show"]),
        Pt(b("div", null, [
          N(KE, {
            show: l(F),
            board: l(h),
            count: l(B),
            facilitated: e.facilitated,
            view: l(a),
            "read-only": e.readOnly
          }, null, 8, ["show", "board", "count", "facilitated", "view", "read-only"])
        ], 512), [
          [ac, !l(H) && !(e.readOnly && l(v))]
        ]),
        l(H) ? T("", !0) : (y(), $(J, { key: 0 }, [
          !l(p).length && !l(v) && !e.readOnly && l(w) === "select" && !l(g) && !l(G) && !l(re) ? (y(), ae(WS, {
            key: 0,
            onNote: q[11] || (q[11] = (I) => l(_)(() => l(h).create("note"))),
            onTemplates: q[12] || (q[12] = (I) => g.value = "templates"),
            onWorkshop: q[13] || (q[13] = (I) => l(_)(() => l(h).template(I)))
          })) : T("", !0),
          !l(p).length && e.readOnly && !l(v) ? (y(), $("p", NO, M(l(f)("Dit whiteboard is leeg.")), 1)) : T("", !0),
          !["select", "hand"].includes(l(w)) && !l(re) && !l(g) ? (y(), $("p", BO, [
            (y(), ae(Et(l(yt)[l(w)].icon), { "aria-hidden": "true" })),
            ce(" " + M(l(w) === "comment" ? l(f)("Klik op het bord om een opmerking te plaatsen.") : l(w) === "pen" ? l(f)("Sleep om te tekenen.") : l(f)("Klik of sleep op het bord om een object te plaatsen.")), 1)
          ])) : T("", !0),
          N(iS, {
            board: l(h),
            view: l(a),
            actor: e.actor,
            discussion: l(E)
          }, null, 8, ["board", "view", "actor", "discussion"]),
          !e.readOnly || !l(v) ? (y(), ae(jS, {
            key: 3,
            board: l(h),
            view: l(a),
            "read-only": e.readOnly,
            "can-comment": l(D)
          }, null, 8, ["board", "view", "read-only", "can-comment"])) : T("", !0),
          l(g) === "paste" && !e.readOnly && l(ue).clipboard.value ? (y(), ae(CO, {
            key: 4,
            board: l(h),
            actions: l(ue),
            view: l(a)
          }, null, 8, ["board", "actions", "view"])) : T("", !0),
          N(LE, {
            board: l(h),
            view: l(a),
            actor: e.actor,
            active: e.active,
            "read-only": e.readOnly,
            "can-create-task": e.canCreateTask,
            onTask: P
          }, null, 8, ["board", "view", "actor", "active", "read-only", "can-create-task"]),
          N(gO, {
            board: l(h),
            filename: e.filename,
            "read-only": e.readOnly
          }, null, 8, ["board", "filename", "read-only"]),
          l(O) && !l(re) && !l(g) && !e.readOnly && !l(G) ? (y(), ae(OO, {
            key: 5,
            selected: l(m),
            box: l(O),
            view: l(a),
            actor: e.actor,
            "can-create-task": e.canCreateTask,
            onTask: P,
            onRun: l(ue).run
          }, null, 8, ["selected", "box", "view", "actor", "can-create-task", "onRun"])) : T("", !0),
          l(v) ? (y(), ae(ZS, {
            key: 6,
            board: l(h),
            view: l(a),
            "read-only": e.readOnly
          }, null, 8, ["board", "view", "read-only"])) : T("", !0),
          b("p", VO, M(X.value), 1)
        ], 64)),
        l(k) ? (y(), $("p", FO, M(l(k)), 1)) : l(xe) && !l(H) && !l(v) && !l(g) ? (y(), $("div", qO, [
          b("span", HO, M(l(f)("Plak om te verplaatsen")), 1),
          b("button", {
            type: "button",
            onClick: q[14] || (q[14] = (I) => l(_)(l(ue).moveHere))
          }, M(l(f)("Hier plaatsen")), 1),
          b("button", {
            type: "button",
            onClick: j
          }, M(l(f)("Annuleren")), 1)
        ])) : T("", !0)
      ], 64)) : T("", !0)
    ], 40, jO));
  }
}), WO = { diagrams: cM, photoeditor: zz, whiteboards: UO };
function KO(e) {
  return e === "diagrams" ? c2.map(({ name: t, id: n }) => ({ id: n, name: t, page: hc(Hn(), n) })) : e === "whiteboards" ? Object.entries(gi).map(([t, { title: n }]) => ({
    id: t,
    name: n,
    items: Ec(t, { x: 0, y: 0 })
  })) : [];
}
function XO(e, t) {
  const n = /* @__PURE__ */ md(t), o = WO[t.kind];
  if (!o) throw new Error("Unknown editor");
  const s = up({ render: () => Jt($b, { ...n, surface: o }) });
  return s.provide("library", { DiagramScene: Zi, BoardPreview: er, previews: KO, samplePhoto: I2 }), s.mount(e), {
    update(a) {
      Object.assign(n, a);
    },
    unmount: () => s.unmount()
  };
}
export {
  XO as mount
};
