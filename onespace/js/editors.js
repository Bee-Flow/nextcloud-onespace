// @__NO_SIDE_EFFECTS__
function Hl(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Be = {}, ko = [], bn = () => {
}, J1 = () => !1, Li = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ti = (e) => e.startsWith("onUpdate:"), gt = Object.assign, Ul = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, U0 = Object.prototype.hasOwnProperty, Ie = (e, t) => U0.call(e, t), $e = Array.isArray, oo = (e) => ha(e) === "[object Map]", Oo = (e) => ha(e) === "[object Set]", mu = (e) => ha(e) === "[object Date]", _e = (e) => typeof e == "function", it = (e) => typeof e == "string", Xt = (e) => typeof e == "symbol", Ke = (e) => e !== null && typeof e == "object", Q1 = (e) => (Ke(e) || _e(e)) && _e(e.then) && _e(e.catch), ed = Object.prototype.toString, ha = (e) => ed.call(e), K0 = (e) => ha(e).slice(8, -1), td = (e) => ha(e) === "[object Object]", Pi = (e) => it(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Da = /* @__PURE__ */ Hl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), W0 = 1e4, Di = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const a = t[o];
    return a !== void 0 ? a : (++n > W0 && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, G0 = /-\w/g, Ot = /* @__PURE__ */ Di((e) => e.replace(G0, (t) => t.slice(1).toUpperCase())), X0 = /\B([A-Z])/g, Wn = /* @__PURE__ */ Di(
  (e) => e.replace(X0, "-$1").toLowerCase()
), Ii = /* @__PURE__ */ Di((e) => e.charAt(0).toUpperCase() + e.slice(1)), mr = /* @__PURE__ */ Di((e) => e ? `on${Ii(e)}` : ""), $t = (e, t) => !Object.is(e, t), Us = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, nd = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, ds = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let gu;
const Ri = () => gu || (gu = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Pe(e) {
  if ($e(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], a = it(o) ? Q0(o) : Pe(o);
      if (a)
        for (const s in a)
          t[s] = a[s];
    }
    return t;
  } else if (it(e) || Ke(e))
    return e;
}
const Z0 = /;(?![^(]*\))/g, Y0 = /:([^]+)/, J0 = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Q0(e) {
  const t = {};
  return e.replace(J0, (n) => n.startsWith("/*") ? "" : n).split(Z0).forEach((n) => {
    if (n) {
      const o = n.split(Y0);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Ue(e) {
  let t = "";
  if (it(e))
    t = e;
  else if ($e(e))
    for (let n = 0; n < e.length; n++) {
      const o = Ue(e[n]);
      o && (t += o + " ");
    }
  else if (Ke(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const eh = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", th = /* @__PURE__ */ Hl(eh);
function od(e) {
  return !!e || e === "";
}
function nh(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let a = 0; o && a < e.length; a++)
    o = io(e[a], t[a], n);
  return o;
}
function yu(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), a = new Uint8Array(o.length);
  for (const s of e) {
    let i = -1;
    for (let r = 0; r < o.length; r++)
      if (!a[r] && io(s, o[r], n)) {
        i = r;
        break;
      }
    if (i < 0) return !1;
    a[i] = 1;
  }
  return !0;
}
function oh(e, t, n) {
  let o = oo(e), a = oo(t);
  if (o || a || (o = Oo(e), a = Oo(t), o || a))
    return o && a ? yu(e, t, n) : !1;
  const s = Object.keys(e).length, i = Object.keys(t).length;
  if (s !== i)
    return !1;
  for (const r in e) {
    const l = Ie(e, r), d = Ie(t, r);
    if (l && !d || !l && d || !io(e[r], t[r], n))
      return !1;
  }
  return wu(e) === wu(t);
}
function bu(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [a, s] = n;
  if (a.has(e) || s.has(t))
    return a.get(e) === t && s.get(t) === e;
  a.set(e, t), s.set(t, e);
  const i = o(e, t, n);
  return a.delete(e), s.delete(t), i;
}
function io(e, t, n) {
  if (e === t) return !0;
  let o = mu(e), a = mu(t);
  return o || a ? o && a ? e.getTime() === t.getTime() : !1 : (o = Xt(e), a = Xt(t), o || a ? e === t : (o = $e(e), a = $e(t), o || a ? o && a ? bu(e, t, n, nh) : !1 : (o = Ke(e), a = Ke(t), o || a ? !o || !a ? !1 : bu(e, t, n, oh) : String(e) === String(t))));
}
function ah(e, t) {
  return e.findIndex((n) => io(n, t));
}
function wu(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ha(e) : String(e);
}
const ad = (e) => !!(e && e.__v_isRef === !0), M = (e) => it(e) ? e : e == null ? "" : $e(e) || Ke(e) && (e.toString === ed || !_e(e.toString)) ? ad(e) ? M(e.value) : JSON.stringify(e, sd, 2) : String(e), sd = (e, t) => ad(t) ? sd(e, t.value) : oo(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, a], s) => (n[gr(o, s) + " =>"] = a, n),
    {}
  )
} : Oo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => gr(n))
} : Xt(t) ? gr(t) : Ke(t) && !$e(t) && !td(t) ? String(t) : t, gr = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Xt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
let ut;
class id {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ut && (ut.active ? (this.parent = ut, this.index = (ut.scopes || (ut.scopes = [])).push(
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
        const a = this.scopes.slice();
        for (t = 0, n = a.length; t < n; t++)
          a[t].resume();
      }
      const o = this.effects.slice();
      for (t = 0, n = o.length; t < n; t++)
        o[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = ut;
      try {
        return ut = this, t();
      } finally {
        ut = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ut, ut = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ut === this)
        ut = this.prevScope;
      else {
        let t = ut;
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
        const a = this.scopes.slice();
        for (n = 0, o = a.length; n < o; n++)
          a[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const a = this.parent.scopes.pop();
        a && a !== this && (this.parent.scopes[this.index] = a, a.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function rd() {
  return ut;
}
function sh(e, t = !1) {
  ut && (ut.active ? ut.cleanups.push(e) : e());
}
let Je;
const yr = /* @__PURE__ */ new WeakSet();
class ld {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ut && (ut.active ? ut.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, yr.has(this) && (yr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || ud(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, ku(this), dd(this);
    const t = Je, n = sn;
    Je = this, sn = !0;
    try {
      return this.fn();
    } finally {
      fd(this), Je = t, sn = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Gl(t);
      this.deps = this.depsTail = void 0, ku(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? yr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Jr(this) && this.run();
  }
  get dirty() {
    return Jr(this);
  }
}
let cd = 0, Ia, Ra;
function ud(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Ra, Ra = e;
    return;
  }
  e.next = Ia, Ia = e;
}
function Kl() {
  cd++;
}
function Wl() {
  if (--cd > 0)
    return;
  if (Ra) {
    let t = Ra;
    for (Ra = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Ia; ) {
    let t = Ia;
    for (Ia = void 0; t; ) {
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
function dd(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function fd(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const a = o.prevDep;
    o.version === -1 ? (o === n && (n = a), Gl(o), ih(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = a;
  }
  e.deps = t, e.depsTail = n;
}
function Jr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (hd(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function hd(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ka) || (e.globalVersion = Ka, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Jr(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Je, o = sn;
  Je = e, sn = !0;
  try {
    dd(e);
    const a = e.fn(e._value);
    (t.version === 0 || $t(a, e._value)) && (e.flags |= 128, e._value = a, t.version++);
  } catch (a) {
    throw t.version++, a;
  } finally {
    Je = n, sn = o, fd(e), e.flags &= -3;
  }
}
function Gl(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: a } = e;
  if (o && (o.nextSub = a, e.prevSub = void 0), a && (a.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let s = n.computed.deps; s; s = s.nextDep)
      Gl(s, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function ih(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let sn = !0;
const pd = [];
function xn() {
  pd.push(sn), sn = !1;
}
function $n() {
  const e = pd.pop();
  sn = e === void 0 ? !0 : e;
}
function ku(e) {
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
let Ka = 0, rh = class {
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
    if (!Je || !sn || Je === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Je)
      n = this.activeLink = new rh(Je, this), Je.deps ? (n.prevDep = Je.depsTail, Je.depsTail.nextDep = n, Je.depsTail = n) : Je.deps = Je.depsTail = n, vd(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = Je.depsTail, n.nextDep = void 0, Je.depsTail.nextDep = n, Je.depsTail = n, Je.deps === n && (Je.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Ka++, this.notify(t);
  }
  notify(t) {
    Kl();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Wl();
    }
  }
}
function vd(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        vd(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Xs = /* @__PURE__ */ new WeakMap(), Co = /* @__PURE__ */ Symbol(
  ""
), Qr = /* @__PURE__ */ Symbol(
  ""
), oa = /* @__PURE__ */ Symbol(
  ""
);
function Mt(e, t, n) {
  if (sn && Je) {
    let o = Xs.get(e);
    o || Xs.set(e, o = /* @__PURE__ */ new Map());
    let a = o.get(n);
    a || (o.set(n, a = new Ni()), a.map = o, a.key = n), a.track();
  }
}
function Pn(e, t, n, o, a, s) {
  const i = Xs.get(e);
  if (!i) {
    Ka++;
    return;
  }
  const r = (l) => {
    l && l.trigger();
  };
  if (Kl(), t === "clear")
    i.forEach(r);
  else {
    const l = $e(e), d = l && Pi(n);
    if (l && n === "length") {
      const u = Number(o);
      i.forEach((h, p) => {
        (p === "length" || p === oa || !Xt(p) && p >= u) && r(h);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && r(i.get(n)), d && r(i.get(oa)), t) {
        case "add":
          l ? d && r(i.get("length")) : (r(i.get(Co)), oo(e) && r(i.get(Qr)));
          break;
        case "delete":
          l || (r(i.get(Co)), oo(e) && r(i.get(Qr)));
          break;
        case "set":
          oo(e) && r(i.get(Co));
          break;
      }
  }
  Wl();
}
function lh(e, t) {
  const n = Xs.get(e);
  return n && n.get(t);
}
function Ho(e) {
  const t = /* @__PURE__ */ De(e);
  return t === e || (Mt(t, "iterate", oa), /* @__PURE__ */ qt(e)) ? t : /* @__PURE__ */ ln(e) ? /* @__PURE__ */ Bn(e) ? t.map((n) => lo(Zt(n))) : t.map(lo) : t.map(Zt);
}
function Bi(e) {
  return Mt(e = /* @__PURE__ */ De(e), "iterate", oa), e;
}
const ch = (e) => lo(Zt(e));
function Ln(e) {
  return /* @__PURE__ */ ln(e) ? /* @__PURE__ */ Bn(e) ? ch : lo : Zt;
}
const uh = {
  __proto__: null,
  [Symbol.iterator]() {
    return br(this, Symbol.iterator, Ln(this));
  },
  concat(...e) {
    return Ho(this).concat(
      ...e.map((t) => $e(t) ? Ho(t) : t)
    );
  },
  entries() {
    const e = Ln(this);
    return br(this, "entries", (t) => (t[1] = e(t[1]), t));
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
    return wr(this, "includes", e);
  },
  indexOf(...e) {
    return wr(this, "indexOf", e);
  },
  join(e) {
    return Ho(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return wr(this, "lastIndexOf", e);
  },
  map(e, t) {
    return On(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Ma(this, "pop");
  },
  push(...e) {
    return Ma(this, "push", e);
  },
  reduce(e, ...t) {
    return $u(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return $u(this, "reduceRight", e, t);
  },
  shift() {
    return Ma(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return On(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Ma(this, "splice", e);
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
    return Ma(this, "unshift", e);
  },
  values() {
    return br(this, "values", Ln(this));
  }
};
function br(e, t, n) {
  const o = Bi(e), a = o[t], s = a.call(o);
  if (o !== e && !/* @__PURE__ */ qt(e)) {
    if (s[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(s));
      return i.next = () => xu(s.next(), n), a !== md[t] && Object.defineProperties(i, {
        return: {
          get() {
            const r = s.return;
            return typeof r == "function" ? r.bind(s) : r;
          }
        },
        throw: {
          get() {
            const r = s.throw;
            return typeof r == "function" ? r.bind(s) : r;
          }
        }
      }), i;
    }
    s._next = s.next, s.next = () => xu(s._next(), n);
  }
  return s;
}
function xu(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const md = Array.prototype;
function On(e, t, n, o, a, s) {
  const i = Bi(e), r = i !== e && !/* @__PURE__ */ qt(e), l = i[t];
  if (l !== md[t]) {
    const h = l.apply(e, s);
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
  const u = l.call(i, d, o);
  return r && a ? a(u) : u;
}
function $u(e, t, n, o) {
  const a = Bi(e), s = a !== e && !/* @__PURE__ */ qt(e);
  let i = n, r = !1;
  if (a !== e)
    if (s) {
      const d = Ln(e);
      r = o.length === 0, i = function(u, h, p) {
        return r && (r = !1, u = d(u)), n.call(this, u, d(h), p, e);
      };
    } else n.length > 3 && (i = function(d, u, h) {
      return n.call(this, d, u, h, e);
    });
  const l = a[t](i, ...o);
  return r ? Ln(e)(l) : l;
}
function wr(e, t, n) {
  const o = /* @__PURE__ */ De(e);
  Mt(o, "iterate", oa);
  const a = o[t](...n);
  return (a === -1 || a === !1) && /* @__PURE__ */ Vi(n[0]) ? (n[0] = /* @__PURE__ */ De(n[0]), o[t](...n)) : a;
}
function Ma(e, t, n = []) {
  xn(), Kl();
  const o = (/* @__PURE__ */ De(e))[t].apply(e, n);
  return Wl(), $n(), o;
}
const dh = /* @__PURE__ */ Hl("__proto__,__v_isRef,__isVue"), gd = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Xt)
);
function fh(e) {
  Xt(e) || (e = String(e));
  const t = /* @__PURE__ */ De(this);
  return Mt(t, "has", e), t.hasOwnProperty(e);
}
class yd {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, o) {
    if (n === "__v_skip") return t.__v_skip;
    const a = this._isReadonly, s = this._isShallow;
    if (n === "__v_isReactive")
      return !a;
    if (n === "__v_isReadonly")
      return a;
    if (n === "__v_isShallow")
      return s;
    if (n === "__v_raw")
      return o === (a ? s ? xh : xd : s ? kd : wd).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = $e(t);
    if (!a) {
      let l;
      if (i && (l = uh[n]))
        return l;
      if (n === "hasOwnProperty")
        return fh;
    }
    const r = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ lt(t) ? t : o
    );
    if ((Xt(n) ? gd.has(n) : dh(n)) || (a || Mt(t, "get", n), s))
      return r;
    if (/* @__PURE__ */ lt(r)) {
      const l = i && Pi(n) ? r : r.value;
      return a && Ke(l) ? /* @__PURE__ */ tl(l) : l;
    }
    return Ke(r) ? a ? /* @__PURE__ */ tl(r) : /* @__PURE__ */ ro(r) : r;
  }
}
class bd extends yd {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, a) {
    let s = t[n];
    const i = $e(t) && Pi(n);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ ln(s);
      if (!/* @__PURE__ */ qt(o) && !/* @__PURE__ */ ln(o) && (s = /* @__PURE__ */ De(s), o = /* @__PURE__ */ De(o)), !i && /* @__PURE__ */ lt(s) && !/* @__PURE__ */ lt(o))
        return d || (s.value = o), !0;
    }
    const r = i ? Number(n) < t.length : Ie(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ lt(t) ? t : a
    );
    return t === /* @__PURE__ */ De(a) && l && (r ? $t(o, s) && Pn(t, "set", n, o) : Pn(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = Ie(t, n);
    t[n];
    const a = Reflect.deleteProperty(t, n);
    return a && o && Pn(t, "delete", n, void 0), a;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!Xt(n) || !gd.has(n)) && Mt(t, "has", n), o;
  }
  ownKeys(t) {
    return Mt(
      t,
      "iterate",
      $e(t) ? "length" : Co
    ), Reflect.ownKeys(t);
  }
}
class hh extends yd {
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
const ph = /* @__PURE__ */ new bd(), vh = /* @__PURE__ */ new hh(), mh = /* @__PURE__ */ new bd(!0);
const el = (e) => e, js = (e) => Reflect.getPrototypeOf(e);
function gh(e, t, n) {
  return function(...o) {
    const a = this.__v_raw, s = /* @__PURE__ */ De(a), i = oo(s), r = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, d = a[e](...o), u = n ? el : t ? lo : Zt;
    return !t && Mt(
      s,
      "iterate",
      l ? Qr : Co
    ), gt(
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
function As(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function yh(e, t) {
  const n = {
    get(a) {
      const s = this.__v_raw, i = /* @__PURE__ */ De(s), r = /* @__PURE__ */ De(a);
      e || ($t(a, r) && Mt(i, "get", a), Mt(i, "get", r));
      const { has: l } = js(i), d = t ? el : e ? lo : Zt;
      if (l.call(i, a))
        return d(s.get(a));
      if (l.call(i, r))
        return d(s.get(r));
      s !== i && s.get(a);
    },
    get size() {
      const a = this.__v_raw;
      return !e && Mt(/* @__PURE__ */ De(a), "iterate", Co), a.size;
    },
    has(a) {
      const s = this.__v_raw, i = /* @__PURE__ */ De(s), r = /* @__PURE__ */ De(a);
      return e || ($t(a, r) && Mt(i, "has", a), Mt(i, "has", r)), a === r ? s.has(a) : s.has(a) || s.has(r);
    },
    forEach(a, s) {
      const i = this, r = i.__v_raw, l = /* @__PURE__ */ De(r), d = t ? el : e ? lo : Zt;
      return !e && Mt(l, "iterate", Co), r.forEach((u, h) => a.call(s, d(u), d(h), i));
    }
  };
  return gt(
    n,
    e ? {
      add: As("add"),
      set: As("set"),
      delete: As("delete"),
      clear: As("clear")
    } : {
      add(a) {
        const s = /* @__PURE__ */ De(this), i = js(s), r = /* @__PURE__ */ De(a), l = !t && !/* @__PURE__ */ qt(a) && !/* @__PURE__ */ ln(a) ? r : a;
        return i.has.call(s, l) || $t(a, l) && i.has.call(s, a) || $t(r, l) && i.has.call(s, r) || (s.add(l), Pn(s, "add", l, l)), this;
      },
      set(a, s) {
        !t && !/* @__PURE__ */ qt(s) && !/* @__PURE__ */ ln(s) && (s = /* @__PURE__ */ De(s));
        const i = /* @__PURE__ */ De(this), { has: r, get: l } = js(i);
        let d = r.call(i, a);
        d || (a = /* @__PURE__ */ De(a), d = r.call(i, a));
        const u = l.call(i, a);
        return i.set(a, s), d ? $t(s, u) && Pn(i, "set", a, s) : Pn(i, "add", a, s), this;
      },
      delete(a) {
        const s = /* @__PURE__ */ De(this), { has: i, get: r } = js(s);
        let l = i.call(s, a);
        l || (a = /* @__PURE__ */ De(a), l = i.call(s, a)), r && r.call(s, a);
        const d = s.delete(a);
        return l && Pn(s, "delete", a, void 0), d;
      },
      clear() {
        const a = /* @__PURE__ */ De(this), s = a.size !== 0, i = a.clear();
        return s && Pn(
          a,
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
  ].forEach((a) => {
    n[a] = gh(a, e, t);
  }), n;
}
function Xl(e, t) {
  const n = yh(e, t);
  return (o, a, s) => a === "__v_isReactive" ? !e : a === "__v_isReadonly" ? e : a === "__v_isShallow" ? t : a === "__v_raw" ? o : Reflect.get(
    Ie(n, a) && a in o ? n : o,
    a,
    s
  );
}
const bh = {
  get: /* @__PURE__ */ Xl(!1, !1)
}, wh = {
  get: /* @__PURE__ */ Xl(!1, !0)
}, kh = {
  get: /* @__PURE__ */ Xl(!0, !1)
};
const wd = /* @__PURE__ */ new WeakMap(), kd = /* @__PURE__ */ new WeakMap(), xd = /* @__PURE__ */ new WeakMap(), xh = /* @__PURE__ */ new WeakMap();
function $h(e) {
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
    ph,
    bh,
    wd
  );
}
// @__NO_SIDE_EFFECTS__
function $d(e) {
  return Zl(
    e,
    !1,
    mh,
    wh,
    kd
  );
}
// @__NO_SIDE_EFFECTS__
function tl(e) {
  return Zl(
    e,
    !0,
    vh,
    kh,
    xd
  );
}
function Zl(e, t, n, o, a) {
  if (!Ke(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const s = a.get(e);
  if (s)
    return s;
  const i = $h(K0(e));
  if (i === 0)
    return e;
  const r = new Proxy(
    e,
    i === 2 ? o : n
  );
  return a.set(e, r), r;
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
function qt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Vi(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function De(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ De(t) : e;
}
function Mh(e) {
  return !Ie(e, "__v_skip") && Object.isExtensible(e) && nd(e, "__v_skip", !0), e;
}
const Zt = (e) => Ke(e) ? /* @__PURE__ */ ro(e) : e, lo = (e) => Ke(e) ? /* @__PURE__ */ tl(e) : e;
// @__NO_SIDE_EFFECTS__
function lt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
  return Md(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Le(e) {
  return Md(e, !0);
}
function Md(e, t) {
  return /* @__PURE__ */ lt(e) ? e : new Ch(e, t);
}
class Ch {
  constructor(t, n) {
    this.dep = new Ni(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ De(t), this._value = n ? t : Zt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ qt(t) || /* @__PURE__ */ ln(t);
    t = o ? t : /* @__PURE__ */ De(t), $t(t, n) && (this._rawValue = t, this._value = o ? t : Zt(t), this.dep.trigger());
  }
}
function c(e) {
  return /* @__PURE__ */ lt(e) ? e.value : e;
}
const Sh = {
  get: (e, t, n) => t === "__v_raw" ? e : c(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const a = e[t];
    return /* @__PURE__ */ lt(a) && !/* @__PURE__ */ lt(n) ? (a.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Yl(e) {
  return /* @__PURE__ */ Bn(e) ? e : new Proxy(e, Sh);
}
class zh {
  constructor(t) {
    this.__v_isRef = !0, this._value = void 0;
    const n = this.dep = new Ni(), { get: o, set: a } = t(n.track.bind(n), n.trigger.bind(n));
    this._get = o, this._set = a;
  }
  get value() {
    return this._value = this._get();
  }
  set value(t) {
    this._set(t);
  }
}
function _h(e) {
  return new zh(e);
}
class Eh {
  constructor(t, n, o) {
    this._object = t, this._defaultValue = o, this.__v_isRef = !0, this._value = void 0, this._key = Xt(n) ? n : String(n), this._raw = /* @__PURE__ */ De(t);
    let a = !0, s = t;
    if (!$e(t) || Xt(this._key) || !Pi(this._key))
      do
        a = !/* @__PURE__ */ Vi(s) || /* @__PURE__ */ qt(s);
      while (a && (s = s.__v_raw));
    this._shallow = a;
  }
  get value() {
    let t = this._object[this._key];
    return this._shallow && (t = c(t)), this._value = t === void 0 ? this._defaultValue : t;
  }
  set value(t) {
    if (this._shallow && /* @__PURE__ */ lt(this._raw[this._key])) {
      const n = this._object[this._key];
      if (/* @__PURE__ */ lt(n)) {
        n.value = t;
        return;
      }
    }
    this._object[this._key] = t;
  }
  get dep() {
    return lh(this._raw, this._key);
  }
}
class Oh {
  constructor(t) {
    this._getter = t, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
  }
  get value() {
    return this._value = this._getter();
  }
}
// @__NO_SIDE_EFFECTS__
function jh(e, t, n) {
  return /* @__PURE__ */ lt(e) ? e : _e(e) ? new Oh(e) : Ke(e) && arguments.length > 1 ? Ah(e, t, n) : /* @__PURE__ */ F(e);
}
function Ah(e, t, n) {
  return new Eh(e, t, n);
}
class Lh {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ni(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ka - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Je !== this)
      return ud(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return hd(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Th(e, t, n = !1) {
  let o, a;
  return _e(e) ? o = e : (o = e.get, a = e.set), new Lh(o, a, n);
}
const Ls = {}, Zs = /* @__PURE__ */ new WeakMap();
let yo;
function Ph(e, t = !1, n = yo) {
  if (n) {
    let o = Zs.get(n);
    o || Zs.set(n, o = []), o.push(e);
  }
}
function Dh(e, t, n = Be) {
  const { immediate: o, deep: a, once: s, scheduler: i, augmentJob: r, call: l, onStop: d } = n, u = (O) => a ? O : /* @__PURE__ */ qt(O) || a === !1 || a === 0 ? vn(O, 1) : vn(O);
  let h, p, m, v, g = !1, b = !1;
  if (/* @__PURE__ */ lt(e) ? (p = () => e.value, g = /* @__PURE__ */ qt(e)) : /* @__PURE__ */ Bn(e) ? (p = () => u(e), g = !0) : $e(e) ? (b = !0, g = e.some((O) => /* @__PURE__ */ Bn(O) || /* @__PURE__ */ qt(O)), p = () => e.map((O) => {
    if (/* @__PURE__ */ lt(O))
      return O.value;
    if (/* @__PURE__ */ Bn(O))
      return u(O);
    if (_e(O))
      return l ? l(O, 2) : O();
  })) : _e(e) ? t ? p = l ? () => l(e, 2) : e : p = () => {
    if (m) {
      xn();
      try {
        m();
      } finally {
        $n();
      }
    }
    const O = yo;
    yo = h;
    try {
      return l ? l(e, 3, [v]) : e(v);
    } finally {
      yo = O;
    }
  } : p = bn, t && a) {
    const O = p, A = a === !0 ? 1 / 0 : a;
    p = () => vn(O(), b ? A + 1 : A);
  }
  const x = rd(), k = () => {
    h.stop(), x && x.active && Ul(x.effects, h);
  };
  let C = !1;
  if (s && t) {
    const O = t;
    t = (...A) => {
      C = !0;
      try {
        return O(...A);
      } finally {
        k();
      }
    };
  }
  let S = b ? new Array(e.length).fill(Ls) : Ls;
  const z = (O) => {
    if (!(C || !(h.flags & 1) || !h.dirty && !O))
      if (t) {
        const A = h.run();
        if (O || a || g || (b ? A.some((q, R) => $t(q, S[R])) : $t(A, S))) {
          const q = yo;
          xn();
          try {
            m && m(), yo = h;
            const R = [
              A,
              // pass undefined as the old value when it's changed for the first time
              S === Ls ? void 0 : b && S[0] === Ls ? [] : S,
              v
            ];
            S = A, l ? l(t, 3, R) : (
              // @ts-expect-error
              t(...R)
            );
          } finally {
            yo = q, $n();
          }
        }
      } else
        h.run();
  };
  return r && r(z), h = new ld(p), h.scheduler = i ? () => i(z, !1) : z, v = (O) => Ph(O, !1, h), m = h.onStop = () => {
    const O = Zs.get(h);
    if (O) {
      if (l)
        l(O, 4);
      else
        for (const A of O) A();
      Zs.delete(h);
    }
  }, d && (h.onStop = () => {
    m(), d();
  }), t ? o ? z(!0) : S = h.run() : i ? i(z.bind(null, !0), !0) : h.run(), k.pause = h.pause.bind(h), k.resume = h.resume.bind(h), k.stop = k, k;
}
function vn(e, t = 1 / 0, n) {
  if (t <= 0 || !Ke(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ lt(e))
    vn(e.value, t, n);
  else if ($e(e))
    if (/* @__PURE__ */ Bn(e) && !/* @__PURE__ */ ln(e) && !/* @__PURE__ */ qt(e)) {
      const o = /* @__PURE__ */ De(e);
      Mt(o, "iterate", oa);
      for (let a = 0; a < o.length; a++) {
        const s = o[a];
        vn(/* @__PURE__ */ lt(s) ? s : Zt(s), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        vn(e[o], t, n);
  else if (Oo(e) || oo(e))
    e.forEach((o) => {
      vn(o, t, n);
    });
  else if (td(e)) {
    for (const a in e)
      vn(e[a], t, n);
    const o = /* @__PURE__ */ De(e);
    for (const a of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, a) && vn(e[a], t, n);
  }
  return e;
}
function fs(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (a) {
    qi(a, t, n);
  }
}
function cn(e, t, n, o) {
  if (_e(e)) {
    const a = fs(e, t, n, o);
    return a && Q1(a) && a.catch((s) => {
      qi(s, t, n, void 0, !0);
    }), a;
  }
  if ($e(e)) {
    const a = [];
    for (let s = 0; s < e.length; s++)
      a.push(cn(e[s], t, n, o));
    return a;
  }
}
function qi(e, t, n, o = !0, a = !1) {
  const s = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: r } = t && t.appContext.config || Be;
  if (t) {
    let l = t.parent;
    const d = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const h = l.ec;
      if (h && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!a || l.scope.active)) {
        for (let p = 0; p < h.length; p++)
          if (h[p](e, d, u) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      xn(), fs(i, null, 10, [
        e,
        d,
        u
      ]), $n();
      return;
    }
  }
  Ih(e, n, s, o, r);
}
function Ih(e, t, n, o = !0, a = !1) {
  if (a)
    throw e;
  console.error(e);
}
const Pt = [];
let on = -1;
const mn = [];
let Jn = null, Ko = 0;
const Cd = /* @__PURE__ */ Promise.resolve();
let Ys = null;
function ot(e) {
  const t = Ys || Cd;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Rh(e) {
  let t = on + 1, n = Pt.length;
  for (; t < n; ) {
    const o = t + n >>> 1, a = Pt[o], s = Wa(a);
    s < e || s === e && a.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Jl(e) {
  if (!(e.flags & 1)) {
    const t = Wa(e), n = Pt[Pt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Wa(n) ? Pt.push(e) : Pt.splice(Rh(t), 0, e), e.flags |= 1, Sd();
  }
}
function Sd() {
  Ys || (Ys = Cd.then(Ed));
}
function Nh(e) {
  if (!$e(e))
    Jn && e.id === -1 ? Jn.splice(Ko + 1, 0, e) : e.flags & 1 || (mn.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      mn.push(e[t]);
  Sd();
}
function zd(e, t, n, o = on + 1) {
  for (; o < Pt.length; o++) {
    const a = Pt[o];
    if (a && a.flags & 2) {
      if (e && a.id !== e.uid || t !== void 0 && !(a.id >= t))
        continue;
      Pt.splice(o, 1), o = e ? o - 1 : on, a.flags & 4 && (a.flags &= -2), a(), a.flags & 4 || (a.flags &= -2);
    }
  }
}
function _d(e, t, n = 0) {
  if (mn.length) {
    let o = mn, a = 0;
    if (t) {
      o = [];
      for (let i = 0; i < mn.length; i++) {
        const r = mn[i];
        (r.i !== void 0 ? !r.i || r.i.uid < n : t.has(r)) ? mn[a++] = r : o.push(r);
      }
    }
    const s = [...new Set(o)].sort((i, r) => Wa(i) - Wa(r));
    if (mn.length = a, Jn) {
      for (let i = 0; i < s.length; i++)
        Jn.push(s[i]);
      return;
    }
    for (Jn = s, Ko = 0; Ko < Jn.length; Ko++) {
      const i = Jn[Ko];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Jn = null, Ko = 0;
  }
}
let kr = !1;
function Bh(e, t) {
  if (kr) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(mn);
  e(), kr = !0;
  try {
    zd(void 0, t), _d(void 0, n, t);
  } finally {
    kr = !1;
  }
}
const Wa = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Ed(e) {
  try {
    for (on = 0; on < Pt.length; on++) {
      const t = Pt[on];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), fs(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; on < Pt.length; on++) {
      const t = Pt[on];
      t && (t.flags &= -2);
    }
    on = -1, Pt.length = 0, _d(), Ys = null, (Pt.length || mn.length) && Ed();
  }
}
let St = null, Od = null;
function Js(e) {
  const t = St;
  return St = e, Od = e && e.type.__scopeId || null, t;
}
function Ae(e, t = St, n) {
  if (!t || e._n)
    return e;
  const o = (...a) => {
    o._d && ni(-1);
    const s = Js(t), i = Vn.length;
    let r;
    try {
      r = e(...a);
    } finally {
      for (let l = Vn.length; l > i; l--) sc();
      Js(s), o._d && ni(1);
    }
    return r;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function At(e, t) {
  if (St === null)
    return e;
  const n = Ki(St), o = e.dirs || (e.dirs = []);
  for (let a = 0; a < t.length; a++) {
    let [s, i, r, l = Be] = t[a];
    s && (_e(s) && (s = {
      mounted: s,
      updated: s
    }), s.deep && vn(i), o.push({
      dir: s,
      instance: n,
      value: i,
      oldValue: void 0,
      arg: r,
      modifiers: l
    }));
  }
  return e;
}
function mo(e, t, n, o) {
  let a = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (o === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (a = r, r._mount = void 0);
  }
  const s = a.dirs, i = t && t.dirs;
  for (let r = 0; r < s.length; r++) {
    let l = s[r];
    i ? l.oldValue = i[r].value : o === "mounted" && l.oldValue !== void 0 && (l = gt({}, l, { oldValue: void 0 }));
    let d = l.dir[o];
    d && (xn(), cn(d, n, 8, [
      e.el,
      l,
      a,
      t
    ]), $n());
  }
}
function Vh(e, t) {
  if (Et) {
    let n = Et.provides;
    const o = Et.parent && Et.parent.provides;
    o === n && (n = Et.provides = Object.create(o)), n[e] = t;
  }
}
function So(e, t, n = !1) {
  const o = ic();
  if (o || Jo) {
    let a = Jo ? Jo._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (a && e in a)
      return a[e];
    if (arguments.length > 1)
      return n && _e(t) ? t.call(o && o.proxy) : t;
  }
}
const qh = /* @__PURE__ */ Symbol.for("v-scx"), Fh = () => So(qh);
function Hh(e, t) {
  return Ql(
    e,
    null,
    { flush: "sync" }
  );
}
function we(e, t, n) {
  return Ql(e, t, n);
}
function Ql(e, t, n = Be) {
  const { immediate: o, deep: a, flush: s, once: i } = n, r = gt({}, n), l = t && o || !t && s !== "post";
  let d;
  if (Ya) {
    if (s === "sync") {
      const v = Fh();
      d = v.__watcherHandles || (v.__watcherHandles = []);
    } else if (!l) {
      const v = () => {
      };
      return v.stop = bn, v.resume = bn, v.pause = bn, v;
    }
  }
  let u = Et, h;
  if (u && rd() !== u.scope)
    if (u.scope.active) {
      const v = u.scope.run(() => new id());
      v.run(
        () => sh(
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
  r.call = (v, g, b) => cn(v, u, g, b);
  let p = !1;
  s === "post" ? r.scheduler = (v) => {
    v.i = u, Tt(v, u && u.suspense);
  } : s !== "sync" && (p = !0, r.scheduler = (v, g) => {
    g ? v() : Jl(v);
  }), r.augmentJob = (v) => {
    h = v, t && (v.flags |= 4), p && (v.flags |= 2, u && (v.id = u.uid, v.i = u));
  };
  const m = Dh(e, t, r);
  return Ya && (d ? d.push(m) : l && m()), m;
}
function Uh(e, t, n) {
  const o = this.proxy, a = it(e) ? e.includes(".") ? jd(o, e) : () => o[e] : e.bind(o, o);
  let s;
  _e(t) ? s = t : (s = t.handler, n = t);
  const i = hs(this), r = Ql(a, s.bind(o), n);
  return i(), r;
}
function jd(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let a = 0; a < n.length && o; a++)
      o = o[n[a]];
    return o;
  };
}
const Kh = /* @__PURE__ */ Symbol("_vte"), Fi = (e) => e.__isTeleport, xr = /* @__PURE__ */ Symbol("_leaveCb");
function Wh(e) {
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
function Ad(e) {
  if (!tc(e))
    return Fi(e.type) && e.children ? Wh(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && _e(n.default))
      return n.default();
  }
}
function Na(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Na(
      Fi(n.type) && Ad(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && Na(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === X && $e(e.children)) {
    const n = Fd(e.children, !1);
    n && Na(n, t);
  }
}
function nl(e) {
  if (e.component)
    return nl(e.component.subTree);
  if (e.type === X) {
    const t = $e(e.children) && Fd(e.children, !1);
    return t ? nl(t) : void 0;
  }
  if (e.type !== tn)
    return e;
}
function ec() {
  const e = ic();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Ld(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Mu(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Qs = /* @__PURE__ */ new WeakMap();
function Ba(e, t, n, o, a = !1) {
  if ($e(e)) {
    e.forEach(
      (g, b) => Ba(
        g,
        t && ($e(t) ? t[b] : t),
        n,
        o,
        a
      )
    );
    return;
  }
  if (Yo(o) && !a) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Ba(e, t, n, o.component.subTree);
    return;
  }
  const s = o.shapeFlag & 4 ? Ki(o.component) : o.el, i = a ? null : s, { i: r, r: l } = e, d = t && t.r, u = r.refs === Be ? r.refs = {} : r.refs, h = r.setupState, p = /* @__PURE__ */ De(h), m = h === Be ? J1 : (g) => Mu(u, g) ? !1 : Ie(p, g), v = (g, b) => !(b && Mu(u, b));
  if (d != null && d !== l) {
    if (Cu(t), it(d))
      u[d] = null, m(d) && (h[d] = null);
    else if (/* @__PURE__ */ lt(d)) {
      const g = t;
      v(d, g.k) && (d.value = null), g.k && (u[g.k] = null);
    }
  }
  if (_e(l))
    fs(l, r, 12, [i, u]);
  else {
    const g = it(l), b = /* @__PURE__ */ lt(l);
    if (g || b) {
      const x = () => {
        if (e.f) {
          const k = g ? m(l) ? h[l] : u[l] : v() || !e.k ? l.value : u[e.k];
          if (a)
            $e(k) && Ul(k, s);
          else if ($e(k))
            k.includes(s) || k.push(s);
          else if (g)
            u[l] = [s], m(l) && (h[l] = u[l]);
          else {
            const C = [s];
            v(l, e.k) && (l.value = C), e.k && (u[e.k] = C);
          }
        } else g ? (u[l] = i, m(l) && (h[l] = i)) : b && (v(l, e.k) && (l.value = i), e.k && (u[e.k] = i));
      };
      if (i) {
        const k = () => {
          x(), Qs.delete(e);
        };
        k.id = -1, Qs.set(e, k), Tt(k, n);
      } else
        Cu(e), x();
    }
  }
}
function Cu(e) {
  const t = Qs.get(e);
  t && (t.flags |= 8, Qs.delete(e));
}
Ri().requestIdleCallback;
Ri().cancelIdleCallback;
const Yo = (e) => !!e.type.__asyncLoader, tc = (e) => e.type.__isKeepAlive;
function Gh(e, t) {
  Td(e, "a", t);
}
function Xh(e, t) {
  Td(e, "da", t);
}
function Td(e, t, n = Et) {
  const o = e.__wdc || (e.__wdc = () => {
    let a = n;
    for (; a; ) {
      if (a.isDeactivated)
        return;
      a = a.parent;
    }
    return e();
  });
  if (Ga(t, o, n), n) {
    let a = n.parent;
    for (; a && a.parent; )
      tc(a.parent.vnode) && Zh(o, t, n, a), a = a.parent;
  }
}
function Zh(e, t, n, o) {
  const a = Ga(
    t,
    e,
    o,
    !0
    /* prepend */
  ), s = Ga(
    "um",
    () => Ul(o[t], a),
    n
  );
  s.flags = 16;
}
function Ga(e, t, n = Et, o = !1) {
  if (n) {
    const a = n[e] || (n[e] = []), s = t.__weh || (t.__weh = (...i) => {
      xn();
      const r = hs(n), l = cn(t, n, e, i);
      return r(), $n(), l;
    });
    return o ? a.unshift(s) : a.push(s), s;
  }
}
const Gn = (e) => (t, n = Et) => {
  (!Ya || e === "sp") && Ga(e, (...o) => t(...o), n);
}, Yh = Gn("bm"), rt = Gn("m"), Jh = Gn(
  "bu"
), Qh = Gn("u"), et = Gn(
  "bum"
), e4 = Gn("um"), t4 = Gn(
  "sp"
), n4 = Gn("rtg"), o4 = Gn("rtc");
function a4(e, t = Et) {
  Ga("ec", e, t);
}
const s4 = "components", Pd = /* @__PURE__ */ Symbol.for("v-ndc");
function xt(e) {
  return it(e) ? i4(s4, e, !1) || e : e || Pd;
}
function i4(e, t, n = !0, o = !1) {
  const a = St || Et;
  if (a) {
    const s = a.type;
    {
      const r = F4(
        s,
        !1
      );
      if (r && (r === t || r === Ot(t) || r === Ii(Ot(t))))
        return s;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Su(a[e] || s[e], t) || // global registration
      Su(a.appContext[e], t)
    );
    return !i && o ? s : i;
  }
}
function Su(e, t) {
  return e && (e[t] || e[Ot(t)] || e[Ii(Ot(t))]);
}
function ge(e, t, n, o) {
  let a;
  const s = n, i = $e(e);
  if (i || it(e)) {
    const r = i && /* @__PURE__ */ Bn(e);
    let l = !1, d = !1;
    r && (l = !/* @__PURE__ */ qt(e), d = /* @__PURE__ */ ln(e), e = Bi(e)), a = new Array(e.length);
    for (let u = 0, h = e.length; u < h; u++)
      a[u] = t(
        l ? d ? lo(Zt(e[u])) : Zt(e[u]) : e[u],
        u,
        void 0,
        s
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      a = [];
    else {
      a = new Array(e);
      for (let r = 0; r < e; r++)
        a[r] = t(r + 1, r, void 0, s);
    }
  else if (Ke(e))
    if (e[Symbol.iterator])
      a = Array.from(
        e,
        (r, l) => t(r, l, void 0, s)
      );
    else {
      const r = Object.keys(e);
      a = new Array(r.length);
      for (let l = 0, d = r.length; l < d; l++) {
        const u = r[l];
        a[l] = t(e[u], u, l, s);
      }
    }
  else
    a = [];
  return a;
}
function Dd(e, t, n, o, a, s) {
  if (n == null && (n = {}), St.ce || St.parent && Yo(St.parent) && St.parent.ce) {
    const d = n, u = Object.keys(d).length > 0;
    return y(), Q(
      X,
      null,
      [P("slot", d, o)],
      u ? -2 : 64
    );
  }
  let i = e[t];
  i && i._c && (i._d = !1);
  const r = Vn.length;
  y();
  let l;
  try {
    const d = i && Id(i(n)), u = n.key || s || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    d && d.key;
    l = Q(
      X,
      {
        key: (u && !Xt(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!d && o ? "_fb" : "")
      },
      d || (o ? o() : []),
      d && e._ === 1 ? 64 : -2
    );
  } catch (d) {
    for (let u = Vn.length; u > r; u--) sc();
    throw d;
  } finally {
    i && i._c && (i._d = !0);
  }
  return l.scopeId && (l.slotScopeIds = [l.scopeId + "-s"]), l;
}
function Id(e) {
  return e.some((t) => aa(t) ? !(t.type === tn || t.type === X && !Id(t.children)) : !0) ? e : null;
}
const ol = (e) => e ? s2(e) ? Ki(e) : ol(e.parent) : null, Va = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ gt(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ol(e.parent),
    $root: (e) => ol(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Nd(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Jl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = ot.bind(e.proxy)),
    $watch: (e) => Uh.bind(e)
  })
), $r = (e, t) => e !== Be && !e.__isScriptSetup && Ie(e, t), r4 = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: a, props: s, accessCache: i, type: r, appContext: l } = e;
    if (t[0] !== "$") {
      const p = i[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return o[t];
          case 2:
            return a[t];
          case 4:
            return n[t];
          case 3:
            return s[t];
        }
      else {
        if ($r(o, t))
          return i[t] = 1, o[t];
        if (a !== Be && Ie(a, t))
          return i[t] = 2, a[t];
        if (Ie(s, t))
          return i[t] = 3, s[t];
        if (n !== Be && Ie(n, t))
          return i[t] = 4, n[t];
        sl && (i[t] = 0);
      }
    }
    const d = Va[t];
    let u, h;
    if (d)
      return t === "$attrs" && Mt(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (u = r.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== Be && Ie(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      h = l.config.globalProperties, Ie(h, t)
    )
      return h[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: a, ctx: s } = e;
    return $r(a, t) ? (a[t] = n, !0) : o !== Be && Ie(o, t) ? (o[t] = n, !0) : Ie(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (s[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: a, props: s, type: i }
  }, r) {
    let l;
    return !!(n[r] || e !== Be && r[0] !== "$" && Ie(e, r) || $r(t, r) || Ie(s, r) || Ie(o, r) || Ie(Va, r) || Ie(a.config.globalProperties, r) || (l = i.__cssModules) && l[r]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Ie(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function ei(e) {
  return $e(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
function al(e, t) {
  return !e || !t ? e || t : $e(e) && $e(t) ? e.concat(t) : gt({}, ei(e), ei(t));
}
let sl = !0;
function l4(e) {
  const t = Nd(e), n = e.proxy, o = e.ctx;
  sl = !1, t.beforeCreate && zu(t.beforeCreate, e, "bc");
  const {
    // state
    data: a,
    computed: s,
    methods: i,
    watch: r,
    provide: l,
    inject: d,
    // lifecycle
    created: u,
    beforeMount: h,
    mounted: p,
    beforeUpdate: m,
    updated: v,
    activated: g,
    deactivated: b,
    beforeDestroy: x,
    beforeUnmount: k,
    destroyed: C,
    unmounted: S,
    render: z,
    renderTracked: O,
    renderTriggered: A,
    errorCaptured: q,
    serverPrefetch: R,
    // public API
    expose: B,
    inheritAttrs: W,
    // assets
    components: J,
    directives: ue,
    filters: se
  } = t;
  if (d && c4(d, o, null), i)
    for (const E in i) {
      const I = i[E];
      _e(I) && (o[E] = I.bind(n));
    }
  if (a) {
    const E = a.call(n, n);
    Ke(E) && (e.data = /* @__PURE__ */ ro(E));
  }
  if (sl = !0, s)
    for (const E in s) {
      const I = s[E], U = _e(I) ? I.bind(n, n) : _e(I.get) ? I.get.bind(n, n) : bn, re = !_e(I) && _e(I.set) ? I.set.bind(n) : bn, ee = V({
        get: U,
        set: re
      });
      Object.defineProperty(o, E, {
        enumerable: !0,
        configurable: !0,
        get: () => ee.value,
        set: (ce) => ee.value = ce
      });
    }
  if (r)
    for (const E in r)
      Rd(r[E], o, n, E);
  if (l) {
    const E = _e(l) ? l.call(n) : l;
    Reflect.ownKeys(E).forEach((I) => {
      Vh(I, E[I]);
    });
  }
  u && zu(u, e, "c");
  function L(E, I) {
    $e(I) ? I.forEach((U) => E(U.bind(n))) : I && E(I.bind(n));
  }
  if (L(Yh, h), L(rt, p), L(Jh, m), L(Qh, v), L(Gh, g), L(Xh, b), L(a4, q), L(o4, O), L(n4, A), L(et, k), L(e4, S), L(t4, R), $e(B))
    if (B.length) {
      const E = e.exposed || (e.exposed = {});
      B.forEach((I) => {
        Object.defineProperty(E, I, {
          get: () => n[I],
          set: (U) => n[I] = U,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  z && e.render === bn && (e.render = z), W != null && (e.inheritAttrs = W), J && (e.components = J), ue && (e.directives = ue), R && Ld(e);
}
function c4(e, t, n = bn) {
  $e(e) && (e = il(e));
  for (const o in e) {
    const a = e[o];
    let s;
    Ke(a) ? "default" in a ? s = So(
      a.from || o,
      a.default,
      !0
    ) : s = So(a.from || o) : s = So(a), /* @__PURE__ */ lt(s) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (i) => s.value = i
    }) : t[o] = s;
  }
}
function zu(e, t, n) {
  cn(
    $e(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Rd(e, t, n, o) {
  let a = o.includes(".") ? jd(n, o) : () => n[o];
  if (it(e)) {
    const s = t[e];
    _e(s) && we(a, s);
  } else if (_e(e))
    we(a, e.bind(n));
  else if (Ke(e))
    if ($e(e))
      e.forEach((s) => Rd(s, t, n, o));
    else {
      const s = _e(e.handler) ? e.handler.bind(n) : t[e.handler];
      _e(s) && we(a, s, e);
    }
}
function Nd(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: a,
    optionsCache: s,
    config: { optionMergeStrategies: i }
  } = e.appContext, r = s.get(t);
  let l;
  return r ? l = r : !a.length && !n && !o ? l = t : (l = {}, a.length && a.forEach(
    (d) => ti(l, d, i, !0)
  ), ti(l, t, i)), Ke(t) && s.set(t, l), l;
}
function ti(e, t, n, o = !1) {
  const { mixins: a, extends: s } = t;
  s && ti(e, s, n, !0), a && a.forEach(
    (i) => ti(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const r = u4[i] || n && n[i];
      e[i] = r ? r(e[i], t[i]) : t[i];
    }
  return e;
}
const u4 = {
  data: _u,
  props: Eu,
  emits: Eu,
  // objects
  methods: ja,
  computed: ja,
  // lifecycle
  beforeCreate: Lt,
  created: Lt,
  beforeMount: Lt,
  mounted: Lt,
  beforeUpdate: Lt,
  updated: Lt,
  beforeDestroy: Lt,
  beforeUnmount: Lt,
  destroyed: Lt,
  unmounted: Lt,
  activated: Lt,
  deactivated: Lt,
  errorCaptured: Lt,
  serverPrefetch: Lt,
  // assets
  components: ja,
  directives: ja,
  // watch
  watch: f4,
  // provide / inject
  provide: _u,
  inject: d4
};
function _u(e, t) {
  return t ? e ? function() {
    return gt(
      _e(e) ? e.call(this, this) : e,
      _e(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function d4(e, t) {
  return ja(il(e), il(t));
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
function Lt(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function ja(e, t) {
  return e ? gt(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Eu(e, t) {
  return e ? $e(e) && $e(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : gt(
    /* @__PURE__ */ Object.create(null),
    ei(e),
    ei(t ?? {})
  ) : t;
}
function f4(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = gt(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Lt(e[o], t[o]);
  return n;
}
function Bd() {
  return {
    app: null,
    config: {
      isNativeTag: J1,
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
let h4 = 0;
function p4(e, t) {
  return function(o, a = null) {
    _e(o) || (o = gt({}, o)), a != null && !Ke(a) && (a = null);
    const s = Bd(), i = /* @__PURE__ */ new WeakSet(), r = [];
    let l = !1;
    const d = s.app = {
      _uid: h4++,
      _component: o,
      _props: a,
      _container: null,
      _context: s,
      _instance: null,
      version: U4,
      get config() {
        return s.config;
      },
      set config(u) {
      },
      use(u, ...h) {
        return i.has(u) || (u && _e(u.install) ? (i.add(u), u.install(d, ...h)) : _e(u) && (i.add(u), u(d, ...h))), d;
      },
      mixin(u) {
        return s.mixins.includes(u) || s.mixins.push(u), d;
      },
      component(u, h) {
        return h ? (s.components[u] = h, d) : s.components[u];
      },
      directive(u, h) {
        return h ? (s.directives[u] = h, d) : s.directives[u];
      },
      mount(u, h, p) {
        if (!l) {
          const m = d._ceVNode || P(o, a);
          return m.appContext = s, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(m, u, p), l = !0, d._container = u, u.__vue_app__ = d, Ki(m.component);
        }
      },
      onUnmount(u) {
        r.push(u);
      },
      unmount() {
        l && (cn(
          r,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(u, h) {
        return s.provides[u] = h, d;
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
function nc(e, t, n = Be) {
  const o = ic(), a = Ot(t), s = Wn(t), i = Vd(e, a), r = _h((l, d) => {
    let u, h = Be, p;
    return Hh(() => {
      const m = e[a];
      $t(u, m) && (u = m, d());
    }), {
      get() {
        return l(), n.get ? n.get(u) : u;
      },
      set(m) {
        const v = n.set ? n.set(m) : m;
        if (!$t(v, u) && !(h !== Be && $t(m, h)))
          return;
        const g = o.vnode.props, b = !!(g && // check if parent has passed v-model
        (t in g || a in g || s in g) && (`onUpdate:${t}` in g || `onUpdate:${a}` in g || `onUpdate:${s}` in g));
        b || (u = m, d()), o.emit(`update:${t}`, v), $t(m, h) && ($t(m, v) && !$t(v, p) || // #13524: browsers differ in when they flush microtasks between
        // event listeners. If a v-model listener emits an intermediate value
        // and a following listener restores the model to its previous prop
        // value before parent updates are flushed, the parent render can be
        // deduped as having no prop change. Force a local update so DOM state
        // such as an input's value is synchronized back to the current model.
        b && h !== Be && !$t(v, u)) && d(), h = m, p = v;
      }
    };
  });
  return r[Symbol.iterator] = () => {
    let l = 0;
    return {
      next() {
        return l < 2 ? { value: l++ ? i || Be : r, done: !1 } : { done: !0 };
      }
    };
  }, r;
}
const Vd = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ot(t)}Modifiers`] || e[`${Wn(t)}Modifiers`];
function v4(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || Be;
  let a = n;
  const s = t.startsWith("update:"), i = s && Vd(o, t.slice(7));
  i && (i.trim && (a = n.map((u) => it(u) ? u.trim() : u)), i.number && (a = a.map(ds)));
  let r, l = o[r = mr(t)] || // also try camelCase event handler (#2249)
  o[r = mr(Ot(t))];
  !l && s && (l = o[r = mr(Wn(t))]), l && cn(
    l,
    e,
    6,
    a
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
      a
    );
  }
}
const m4 = /* @__PURE__ */ new WeakMap();
function qd(e, t, n = !1) {
  const o = n ? m4 : t.emitsCache, a = o.get(e);
  if (a !== void 0)
    return a;
  const s = e.emits;
  let i = {}, r = !1;
  if (!_e(e)) {
    const l = (d) => {
      const u = qd(d, t, !0);
      u && (r = !0, gt(i, u));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !s && !r ? (Ke(e) && o.set(e, null), null) : ($e(s) ? s.forEach((l) => i[l] = null) : gt(i, s), Ke(e) && o.set(e, i), i);
}
function Hi(e, t) {
  return !e || !Li(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Ie(e, t[0].toLowerCase() + t.slice(1)) || Ie(e, Wn(t)) || Ie(e, t));
}
function Ou(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: a,
    propsOptions: [s],
    slots: i,
    attrs: r,
    emit: l,
    render: d,
    renderCache: u,
    props: h,
    data: p,
    setupState: m,
    ctx: v,
    inheritAttrs: g
  } = e, b = Js(e);
  let x, k;
  try {
    if (n.shapeFlag & 4) {
      const S = a || o, z = S;
      x = gn(
        d.call(
          z,
          S,
          u,
          h,
          m,
          p,
          v
        )
      ), k = r;
    } else {
      const S = t;
      x = gn(
        S.length > 1 ? S(
          h,
          { attrs: r, slots: i, emit: l }
        ) : S(
          h,
          null
        )
      ), k = t.props ? r : g4(r);
    }
  } catch (S) {
    Vn.length = 0, qi(S, e, 1), x = P(tn);
  }
  let C = x;
  if (k && g !== !1) {
    const S = Object.keys(k), { shapeFlag: z } = C;
    S.length && z & 7 && (s && S.some(Ti) && (k = y4(
      k,
      s
    )), C = sa(C, k, !1, !0));
  }
  if (n.dirs && (C = sa(C, null, !1, !0), C.dirs = C.dirs ? C.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const S = Fi(C.type) && Ad(C) || C;
    Na(S, n.transition);
  }
  return x = C, Js(b), x;
}
function Fd(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const a = e[o];
    if (aa(a)) {
      if (a.type !== tn || a.children === "v-if") {
        if (n)
          return;
        n = a;
      }
    } else
      return;
  }
  return n;
}
const g4 = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Li(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, y4 = (e, t) => {
  const n = {};
  for (const o in e)
    (!Ti(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function b4(e, t, n) {
  const { props: o, children: a, component: s } = e, { props: i, children: r, patchFlag: l } = t, d = s.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? ju(o, i, d) : !!i;
    if (l & 8) {
      const u = t.dynamicProps;
      for (let h = 0; h < u.length; h++) {
        const p = u[h];
        if (Hd(i, o, p) && !Hi(d, p))
          return !0;
      }
    }
  } else
    return (a || r) && (!r || !r.$stable) ? !0 : o === i ? !1 : o ? i ? ju(o, i, d) : !0 : !!i;
  return !1;
}
function ju(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let a = 0; a < o.length; a++) {
    const s = o[a];
    if (!Ie(e, s) || Hd(t, e, s) && !Hi(n, s))
      return !0;
  }
  return !1;
}
function Hd(e, t, n) {
  const o = e[n], a = t[n];
  return n === "style" && Ke(o) && Ke(a) ? !io(o, a) : o !== a;
}
function w4({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const a = t.subTree;
    if (a.suspense && a.suspense.activeBranch === e && (a.suspense.vnode.el = a.el = o, e = a), a === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const Ud = {}, Kd = () => Object.create(Ud), Wd = (e) => Object.getPrototypeOf(e) === Ud;
function k4(e, t, n, o = !1) {
  const a = {}, s = Kd();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Gd(e, t, a, s);
  for (const i in e.propsOptions[0])
    i in a || (a[i] = void 0);
  n ? e.props = o ? a : /* @__PURE__ */ $d(a) : e.type.props ? e.props = a : e.props = s, e.attrs = s;
}
function x4(e, t, n, o) {
  const {
    props: a,
    attrs: s,
    vnode: { patchFlag: i }
  } = e, r = /* @__PURE__ */ De(a), [l] = e.propsOptions;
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
        if (l)
          if (Ie(s, p))
            m !== s[p] && (s[p] = m, d = !0);
          else {
            const v = Ot(p);
            a[v] = rl(
              l,
              r,
              v,
              m,
              e,
              !1
            );
          }
        else
          m !== s[p] && (s[p] = m, d = !0);
      }
    }
  } else {
    Gd(e, t, a, s) && (d = !0);
    let u;
    for (const h in r)
      (!t || // for camelCase
      !Ie(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = Wn(h)) === h || !Ie(t, u))) && (l ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[u] !== void 0) && (a[h] = rl(
        l,
        r,
        h,
        void 0,
        e,
        !0
      )) : delete a[h]);
    if (s !== r)
      for (const h in s)
        (!t || !Ie(t, h)) && (delete s[h], d = !0);
  }
  d && Pn(e.attrs, "set", "");
}
function Gd(e, t, n, o) {
  const [a, s] = e.propsOptions;
  let i = !1, r;
  if (t)
    for (let l in t) {
      if (Da(l))
        continue;
      const d = t[l];
      let u;
      a && Ie(a, u = Ot(l)) ? !s || !s.includes(u) ? n[u] = d : (r || (r = {}))[u] = d : Hi(e.emitsOptions, l) || (!(l in o) || d !== o[l]) && (o[l] = d, i = !0);
    }
  if (s) {
    const l = /* @__PURE__ */ De(n), d = r || Be;
    for (let u = 0; u < s.length; u++) {
      const h = s[u];
      n[h] = rl(
        a,
        l,
        h,
        d[h],
        e,
        !Ie(d, h)
      );
    }
  }
  return i;
}
function rl(e, t, n, o, a, s) {
  const i = e[n];
  if (i != null) {
    const r = Ie(i, "default");
    if (r && o === void 0) {
      const l = i.default;
      if (i.type !== Function && !i.skipFactory && _e(l)) {
        const { propsDefaults: d } = a;
        if (n in d)
          o = d[n];
        else {
          const u = hs(a);
          o = d[n] = l.call(
            null,
            t
          ), u();
        }
      } else
        o = l;
      a.ce && a.ce._setProp(n, o);
    }
    i[
      0
      /* shouldCast */
    ] && (s && !r ? o = !1 : i[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === Wn(n)) && (o = !0));
  }
  return o;
}
const $4 = /* @__PURE__ */ new WeakMap();
function Xd(e, t, n = !1) {
  const o = n ? $4 : t.propsCache, a = o.get(e);
  if (a)
    return a;
  const s = e.props, i = {}, r = [];
  let l = !1;
  if (!_e(e)) {
    const u = (h) => {
      l = !0;
      const [p, m] = Xd(h, t, !0);
      gt(i, p), m && r.push(...m);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!s && !l)
    return Ke(e) && o.set(e, ko), ko;
  if ($e(s))
    for (let u = 0; u < s.length; u++) {
      const h = Ot(s[u]);
      Au(h) && (i[h] = Be);
    }
  else if (s)
    for (const u in s) {
      const h = Ot(u);
      if (Au(h)) {
        const p = s[u], m = i[h] = $e(p) || _e(p) ? { type: p } : gt({}, p), v = m.type;
        let g = !1, b = !0;
        if ($e(v))
          for (let x = 0; x < v.length; ++x) {
            const k = v[x], C = _e(k) && k.name;
            if (C === "Boolean") {
              g = !0;
              break;
            } else C === "String" && (b = !1);
          }
        else
          g = _e(v) && v.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = g, m[
          1
          /* shouldCastTrue */
        ] = b, (g || Ie(m, "default")) && r.push(h);
      }
    }
  const d = [i, r];
  return Ke(e) && o.set(e, d), d;
}
function Au(e) {
  return e[0] !== "$" && !Da(e);
}
const oc = (e) => e === "_" || e === "_ctx" || e === "$stable", ac = (e) => $e(e) ? e.map(gn) : [gn(e)], M4 = (e, t, n) => {
  if (t._n)
    return t;
  const o = Ae((...a) => ac(t(...a)), n);
  return o._c = !1, o;
}, Zd = (e, t, n) => {
  const o = e._ctx;
  for (const a in e) {
    if (oc(a)) continue;
    const s = e[a];
    if (_e(s))
      t[a] = M4(a, s, o);
    else if (s != null) {
      const i = ac(s);
      t[a] = () => i;
    }
  }
}, Yd = (e, t) => {
  const n = ac(t);
  e.slots.default = () => n;
}, Jd = (e, t, n) => {
  for (const o in t)
    (n || !oc(o)) && (e[o] = t[o]);
}, C4 = (e, t, n) => {
  const o = e.slots = Kd();
  if (e.vnode.shapeFlag & 32) {
    const a = t._;
    a ? (Jd(o, t, n), n && nd(o, "_", a, !0)) : Zd(t, o);
  } else t && Yd(e, t);
}, S4 = (e, t, n) => {
  const { vnode: o, slots: a } = e;
  let s = !0, i = Be;
  if (o.shapeFlag & 32) {
    const r = t._;
    r ? n && r === 1 ? s = !1 : Jd(a, t, n) : (s = !t.$stable, Zd(t, a)), i = t;
  } else t && (Yd(e, t), i = { default: 1 });
  if (s)
    for (const r in a)
      !oc(r) && i[r] == null && delete a[r];
}, Tt = A4;
function z4(e) {
  return _4(e);
}
function _4(e, t) {
  const n = Ri();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: a,
    patchProp: s,
    createElement: i,
    createText: r,
    createComment: l,
    setText: d,
    setElementText: u,
    parentNode: h,
    nextSibling: p,
    setScopeId: m = bn,
    insertStaticContent: v
  } = e, g = (_, j, N, K = null, H = null, le = null, de = void 0, ve = null, Y = !!j.dynamicChildren) => {
    if (_ === j)
      return;
    _ && !Ca(_, j) && (K = te(_), ce(_, H, le, !0), _ = null), j.patchFlag === -2 && (Y = !1, j.dynamicChildren = null), j.dynamicChildren && _ && _.dynamicChildren && _.dynamicChildren.hasOnce && (j.dynamicChildren === ko && (j.dynamicChildren = []), j.dynamicChildren.hasOnce = !0);
    const { type: ne, ref: be, shapeFlag: fe } = j;
    switch (ne) {
      case Ui:
        b(_, j, N, K);
        break;
      case tn:
        x(_, j, N, K);
        break;
      case Ks:
        _ == null && k(j, N, K, de);
        break;
      case X:
        J(
          _,
          j,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y
        );
        break;
      default:
        fe & 1 ? z(
          _,
          j,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y
        ) : fe & 6 ? ue(
          _,
          j,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y
        ) : (fe & 64 || fe & 128) && ne.process(
          _,
          j,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y,
          ae
        );
    }
    be != null && H ? Ba(be, _ && _.ref, le, j || _, !j) : be == null && _ && _.ref != null && Ba(_.ref, null, le, _, !0);
  }, b = (_, j, N, K) => {
    if (_ == null)
      o(
        j.el = r(j.children),
        N,
        K
      );
    else {
      const H = j.el = _.el;
      j.children !== _.children && d(H, j.children);
    }
  }, x = (_, j, N, K) => {
    _ == null ? o(
      j.el = l(j.children || ""),
      N,
      K
    ) : j.el = _.el;
  }, k = (_, j, N, K) => {
    [_.el, _.anchor] = v(
      _.children,
      j,
      N,
      K,
      _.el,
      _.anchor
    );
  }, C = ({ el: _, anchor: j }, N, K) => {
    let H;
    for (; _ && _ !== j; )
      H = p(_), o(_, N, K), _ = H;
    o(j, N, K);
  }, S = ({ el: _, anchor: j }) => {
    let N;
    for (; _ && _ !== j; )
      N = p(_), a(_), _ = N;
    a(j);
  }, z = (_, j, N, K, H, le, de, ve, Y) => {
    if (j.type === "svg" ? de = "svg" : j.type === "math" && (de = "mathml"), _ == null)
      O(
        j,
        N,
        K,
        H,
        le,
        de,
        ve,
        Y
      );
    else {
      const ne = _.el && _.el._isVueCE ? _.el : null;
      try {
        ne && ne._beginPatch(), R(
          _,
          j,
          H,
          le,
          de,
          ve,
          Y
        );
      } finally {
        ne && ne._endPatch();
      }
    }
  }, O = (_, j, N, K, H, le, de, ve) => {
    let Y, ne;
    const { props: be, shapeFlag: fe, transition: ke, dirs: xe } = _;
    if (Y = _.el = i(
      _.type,
      le,
      be && be.is,
      be
    ), fe & 8 ? u(Y, _.children) : fe & 16 && q(
      _.children,
      Y,
      null,
      K,
      H,
      Mr(_, le),
      de,
      ve
    ), xe && mo(_, null, K, "created"), A(Y, _, _.scopeId, de, K), be) {
      for (const We in be)
        We !== "value" && !Da(We) && s(Y, We, null, be[We], le, K);
      "value" in be && s(Y, "value", null, be.value, le), (ne = be.onVnodeBeforeMount) && pn(ne, K, _);
    }
    xe && mo(_, null, K, "beforeMount");
    const je = E4(H, ke);
    je ? ke.beforeEnter(Y) : ke && !ke.persisted && (Y[j4] = !0), o(Y, j, N), ((ne = be && be.onVnodeMounted) || je || xe) && Tt(() => {
      ne && pn(ne, K, _), je && ke.enter(Y), xe && mo(_, null, K, "mounted");
    }, H);
  }, A = (_, j, N, K, H) => {
    if (N && m(_, N), K)
      for (let le = 0; le < K.length; le++)
        m(_, K[le]);
    if (H) {
      let le = H.subTree;
      if (j === le || t2(le.type) && (le.ssContent === j || le.ssFallback === j)) {
        const de = H.vnode;
        A(
          _,
          de,
          de.scopeId,
          de.slotScopeIds,
          H.parent
        );
      }
    }
  }, q = (_, j, N, K, H, le, de, ve, Y = 0) => {
    for (let ne = Y; ne < _.length; ne++) {
      const be = _[ne] = ve ? Tn(_[ne]) : gn(_[ne]);
      g(
        null,
        be,
        j,
        N,
        K,
        H,
        le,
        de,
        ve
      );
    }
  }, R = (_, j, N, K, H, le, de) => {
    const ve = j.el = _.el;
    let { patchFlag: Y, dynamicChildren: ne, dirs: be } = j;
    Y |= _.patchFlag & 16;
    const fe = _.props || Be, ke = j.props || Be;
    let xe;
    if (N && go(N, !1), (xe = ke.onVnodeBeforeUpdate) && pn(xe, N, j, _), be && mo(j, _, N, "beforeUpdate"), N && go(N, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    ne && (!_.dynamicChildren || _.dynamicChildren.length !== ne.length) && (Y = 0, de = !1, ne = null), (fe.innerHTML && ke.innerHTML == null || fe.textContent && ke.textContent == null) && u(ve, ""), ne ? B(
      _.dynamicChildren,
      ne,
      ve,
      N,
      K,
      Mr(j, H),
      le
    ) : de || I(
      _,
      j,
      ve,
      null,
      N,
      K,
      Mr(j, H),
      le,
      !1
    ), Y > 0) {
      if (Y & 16)
        W(ve, fe, ke, N, H);
      else if (Y & 2 && fe.class !== ke.class && s(ve, "class", null, ke.class, H), Y & 4 && s(ve, "style", fe.style, ke.style, H), Y & 8) {
        const je = j.dynamicProps;
        for (let We = 0; We < je.length; We++) {
          const Fe = je[We], at = fe[Fe], Ne = ke[Fe];
          (Ne !== at || Fe === "value") && s(ve, Fe, at, Ne, H, N);
        }
      }
      Y & 1 && _.children !== j.children && u(ve, j.children);
    } else !de && ne == null && W(ve, fe, ke, N, H);
    ((xe = ke.onVnodeUpdated) || be) && Tt(() => {
      xe && pn(xe, N, j, _), be && mo(j, _, N, "updated");
    }, K);
  }, B = (_, j, N, K, H, le, de) => {
    for (let ve = 0; ve < j.length; ve++) {
      const Y = _[ve], ne = j[ve], be = Y.el || qa(Y), fe = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        be && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (Y.type === X || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Ca(Y, ne) || // - In the case of a component, it could contain anything.
        Y.shapeFlag & 198) ? h(be) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          N
        )
      );
      g(
        Y,
        ne,
        fe,
        null,
        K,
        H,
        le,
        de,
        !0
      );
    }
  }, W = (_, j, N, K, H) => {
    if (j !== N) {
      if (j !== Be)
        for (const le in j)
          !Da(le) && !(le in N) && s(
            _,
            le,
            j[le],
            null,
            H,
            K
          );
      for (const le in N) {
        if (Da(le)) continue;
        const de = N[le], ve = j[le];
        de !== ve && le !== "value" && s(_, le, ve, de, H, K);
      }
      "value" in N && s(_, "value", j.value, N.value, H);
    }
  }, J = (_, j, N, K, H, le, de, ve, Y) => {
    const ne = j.el = _ ? _.el : r(""), be = j.anchor = _ ? _.anchor : r("");
    let { patchFlag: fe, dynamicChildren: ke, slotScopeIds: xe } = j;
    xe && (ve = ve ? ve.concat(xe) : xe), _ == null ? (o(ne, N, K), o(be, N, K), q(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      j.children || [],
      N,
      be,
      H,
      le,
      de,
      ve,
      Y
    )) : fe > 0 && fe & 64 && ke && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    _.dynamicChildren && _.dynamicChildren.length === ke.length ? (B(
      _.dynamicChildren,
      ke,
      N,
      H,
      le,
      de,
      ve
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (j.key != null || H && j === H.subTree) && Qd(
      _,
      j,
      !0
      /* shallow */
    )) : I(
      _,
      j,
      N,
      be,
      H,
      le,
      de,
      ve,
      Y
    );
  }, ue = (_, j, N, K, H, le, de, ve, Y) => {
    j.slotScopeIds = ve, _ == null ? j.shapeFlag & 512 ? H.ctx.activate(
      j,
      N,
      K,
      de,
      Y
    ) : se(
      j,
      N,
      K,
      H,
      le,
      de,
      Y
    ) : oe(_, j, Y);
  }, se = (_, j, N, K, H, le, de) => {
    const ve = _.component = R4(
      _,
      K,
      H
    );
    if (tc(_) && (ve.ctx.renderer = ae), N4(ve, !1, de), ve.asyncDep) {
      if (H && H.registerDep(
        ve,
        L,
        de,
        le
      ), !_.el) {
        const Y = ve.subTree = P(tn);
        x(null, Y, j, N), _.placeholder = Y.el;
      }
    } else
      L(
        ve,
        _,
        j,
        N,
        H,
        le,
        de
      );
  }, oe = (_, j, N) => {
    const K = j.component = _.component;
    if (b4(_, j, N))
      if (K.asyncDep && !K.asyncResolved) {
        j.el = _.el, j.placeholder = _.placeholder, E(K, j, N);
        return;
      } else
        K.next = j, K.update();
    else
      j.el = _.el, j.placeholder = _.placeholder, K.vnode = j;
  }, L = (_, j, N, K, H, le, de) => {
    const ve = () => {
      if (_.isMounted) {
        let { next: fe, bu: ke, u: xe, parent: je, vnode: We } = _;
        {
          const Ht = e2(_);
          if (Ht) {
            fe && (fe.el = We.el, E(_, fe, de)), Ht.asyncDep.then(() => {
              const En = () => {
                _.job.flags & 8 || (H && H.pendingBranch ? Tt(En, H) : ne());
              };
              En.flags = 48, Tt(En, H);
            });
            return;
          }
        }
        let Fe = fe, at;
        go(_, !1), fe ? (fe.el = We.el, E(_, fe, de)) : fe = We, ke && Us(ke), (at = fe.props && fe.props.onVnodeBeforeUpdate) && pn(at, je, fe, We), go(_, !0);
        const Ne = Ou(_), Nt = _.subTree;
        _.subTree = Ne, g(
          Nt,
          Ne,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            Nt.el || qa(Nt)
          ),
          // anchor may have changed if it's in a fragment
          te(Nt),
          _,
          H,
          le
        ), fe.el = Ne.el, Fe === null && w4(_, Ne.el), xe && Tt(xe, H), (at = fe.props && fe.props.onVnodeUpdated) && Tt(
          () => pn(at, je, fe, We),
          H
        );
      } else {
        let fe;
        const { el: ke, props: xe } = j, { bm: je, m: We, parent: Fe, root: at, type: Ne } = _, Nt = Yo(j);
        go(_, !1), je && Us(je), !Nt && (fe = xe && xe.onVnodeBeforeMount) && pn(fe, Fe, j), go(_, !0);
        {
          at.ce && at.ce._hasShadowRoot() && at.ce._injectChildStyle(
            Ne,
            _.parent ? _.parent.type : void 0
          );
          const Ht = _.subTree = Ou(_);
          g(
            null,
            Ht,
            N,
            K,
            _,
            H,
            le
          ), j.el = Ht.el;
        }
        if (We && Tt(We, H), !Nt && (fe = xe && xe.onVnodeMounted)) {
          const Ht = j;
          Tt(
            () => pn(fe, Fe, Ht),
            H
          );
        }
        (j.shapeFlag & 256 || Fe && Yo(Fe.vnode) && Fe.vnode.shapeFlag & 256) && _.a && Tt(_.a, H), _.isMounted = !0, j = N = K = null;
      }
    };
    _.scope.on();
    const Y = _.effect = new ld(ve);
    _.scope.off();
    const ne = _.update = Y.run.bind(Y), be = _.job = Y.runIfDirty.bind(Y);
    be.i = _, be.id = _.uid, Y.scheduler = () => Jl(be), go(_, !0), ne();
  }, E = (_, j, N) => {
    j.component = _;
    const K = _.vnode.props;
    _.vnode = j, _.next = null, x4(_, j.props, K, N), S4(_, j.children, N), xn(), zd(_), $n();
  }, I = (_, j, N, K, H, le, de, ve, Y = !1) => {
    const ne = _ && _.children, be = _ ? _.shapeFlag : 0, fe = j.children, { patchFlag: ke, shapeFlag: xe } = j;
    if (ke > 0) {
      if (ke & 128) {
        re(
          ne,
          fe,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y
        );
        return;
      } else if (ke & 256) {
        U(
          ne,
          fe,
          N,
          K,
          H,
          le,
          de,
          ve,
          Y
        );
        return;
      }
    }
    xe & 8 ? (be & 16 && G(ne, H, le), fe !== ne && u(N, fe)) : be & 16 ? xe & 16 ? re(
      ne,
      fe,
      N,
      K,
      H,
      le,
      de,
      ve,
      Y
    ) : G(ne, H, le, !0) : (be & 8 && u(N, ""), xe & 16 && q(
      fe,
      N,
      K,
      H,
      le,
      de,
      ve,
      Y
    ));
  }, U = (_, j, N, K, H, le, de, ve, Y) => {
    _ = _ || ko, j = j || ko;
    const ne = _.length, be = j.length, fe = Math.min(ne, be);
    let ke;
    for (ke = 0; ke < fe; ke++) {
      const xe = j[ke] = Y ? Tn(j[ke]) : gn(j[ke]);
      g(
        _[ke],
        xe,
        N,
        null,
        H,
        le,
        de,
        ve,
        Y
      );
    }
    ne > be ? G(
      _,
      H,
      le,
      !0,
      !1,
      fe
    ) : q(
      j,
      N,
      K,
      H,
      le,
      de,
      ve,
      Y,
      fe
    );
  }, re = (_, j, N, K, H, le, de, ve, Y) => {
    let ne = 0;
    const be = j.length;
    let fe = _.length - 1, ke = be - 1;
    for (; ne <= fe && ne <= ke; ) {
      const xe = _[ne], je = j[ne] = Y ? Tn(j[ne]) : gn(j[ne]);
      if (Ca(xe, je))
        g(
          xe,
          je,
          N,
          null,
          H,
          le,
          de,
          ve,
          Y
        );
      else
        break;
      ne++;
    }
    for (; ne <= fe && ne <= ke; ) {
      const xe = _[fe], je = j[ke] = Y ? Tn(j[ke]) : gn(j[ke]);
      if (Ca(xe, je))
        g(
          xe,
          je,
          N,
          null,
          H,
          le,
          de,
          ve,
          Y
        );
      else
        break;
      fe--, ke--;
    }
    if (ne > fe) {
      if (ne <= ke) {
        const xe = ke + 1, je = xe < be ? j[xe].el : K;
        for (; ne <= ke; )
          g(
            null,
            j[ne] = Y ? Tn(j[ne]) : gn(j[ne]),
            N,
            je,
            H,
            le,
            de,
            ve,
            Y
          ), ne++;
      }
    } else if (ne > ke)
      for (; ne <= fe; )
        ce(_[ne], H, le, !0), ne++;
    else {
      const xe = ne, je = ne, We = /* @__PURE__ */ new Map();
      for (ne = je; ne <= ke; ne++) {
        const Ut = j[ne] = Y ? Tn(j[ne]) : gn(j[ne]);
        Ut.key != null && We.set(Ut.key, ne);
      }
      let Fe, at = 0;
      const Ne = ke - je + 1;
      let Nt = !1, Ht = 0;
      const En = new Array(Ne);
      for (ne = 0; ne < Ne; ne++) En[ne] = 0;
      for (ne = xe; ne <= fe; ne++) {
        const Ut = _[ne];
        if (at >= Ne) {
          ce(Ut, H, le, !0);
          continue;
        }
        let hn;
        if (Ut.key != null)
          hn = We.get(Ut.key);
        else
          for (Fe = je; Fe <= ke; Fe++)
            if (En[Fe - je] === 0 && Ca(Ut, j[Fe])) {
              hn = Fe;
              break;
            }
        hn === void 0 ? ce(Ut, H, le, !0) : (En[hn - je] = ne + 1, hn >= Ht ? Ht = hn : Nt = !0, g(
          Ut,
          j[hn],
          N,
          null,
          H,
          le,
          de,
          ve,
          Y
        ), at++);
      }
      const hu = Nt ? O4(En) : ko;
      for (Fe = hu.length - 1, ne = Ne - 1; ne >= 0; ne--) {
        const Ut = je + ne, hn = j[Ut], pu = j[Ut + 1], vu = Ut + 1 < be ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          pu.el || qa(pu)
        ) : K;
        En[ne] === 0 ? g(
          null,
          hn,
          N,
          vu,
          H,
          le,
          de,
          ve,
          Y
        ) : Nt && (Fe < 0 || ne !== hu[Fe] ? ee(hn, N, vu, 2) : Fe--);
      }
    }
  }, ee = (_, j, N, K, H = null) => {
    const { el: le, type: de, transition: ve, children: Y, shapeFlag: ne } = _;
    if (ne & 6) {
      ee(_.component.subTree, j, N, K);
      return;
    }
    if (ne & 128) {
      _.suspense.move(j, N, K);
      return;
    }
    if (ne & 64) {
      de.move(_, j, N, ae);
      return;
    }
    if (de === X) {
      o(le, j, N);
      for (let fe = 0; fe < Y.length; fe++)
        ee(Y[fe], j, N, K);
      o(_.anchor, j, N);
      return;
    }
    if (de === Ks) {
      C(_, j, N);
      return;
    }
    if (K !== 2 && ne & 1 && ve)
      if (K === 0)
        ve.persisted && !le[xr] ? o(le, j, N) : (ve.beforeEnter(le), o(le, j, N), Tt(() => ve.enter(le), H));
      else {
        const { leave: fe, delayLeave: ke, afterLeave: xe } = ve, je = () => {
          _.ctx.isUnmounted ? a(le) : o(le, j, N);
        }, We = () => {
          const Fe = le._isLeaving || !!le[xr];
          le._isLeaving && le[xr](
            !0
            /* cancelled */
          ), ve.persisted && !Fe ? je() : fe(le, () => {
            je(), xe && xe();
          });
        };
        ke ? ke(le, je, We) : We();
      }
    else
      o(le, j, N);
  }, ce = (_, j, N, K = !1, H = !1) => {
    const {
      type: le,
      props: de,
      ref: ve,
      children: Y,
      dynamicChildren: ne,
      shapeFlag: be,
      patchFlag: fe,
      dirs: ke,
      cacheIndex: xe,
      memo: je
    } = _;
    if ((fe === -2 || ne && ne.hasOnce) && (H = !1), ve != null && (xn(), Ba(ve, null, N, _, !0), $n()), xe != null && (!_.ctx || _.ctx === j) && (j.renderCache[xe] = void 0), be & 256 && j.ctx.deactivate(_))
      return;
    const We = be & 1 && ke, Fe = !Yo(_);
    let at;
    if (Fe && (at = de && de.onVnodeBeforeUnmount) && pn(at, j, _), be & 6)
      he(_.component, N, K);
    else {
      if (be & 128) {
        _.suspense.unmount(N, K);
        return;
      }
      We && mo(_, null, j, "beforeUnmount"), be & 64 ? _.type.remove(
        _,
        j,
        N,
        ae,
        K
      ) : ne && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !ne.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (le !== X || fe > 0 && fe & 64) ? G(
        ne,
        j,
        N,
        !1,
        !0
      ) : (le === X && fe & 384 || !H && be & 16) && G(Y, j, N), K && pe(_);
    }
    const Ne = je != null && xe == null;
    (Fe && (at = de && de.onVnodeUnmounted) || We || Ne) && Tt(() => {
      at && pn(at, j, _), We && mo(_, null, j, "unmounted"), Ne && (_.el = null);
    }, N);
  }, pe = (_) => {
    const { type: j, el: N, anchor: K, transition: H } = _, le = j === X;
    if (le && !H) {
      Ce(N, K);
      return;
    }
    if (j === Ks) {
      S(_), H && !H.persisted && H.afterLeave && H.afterLeave();
      return;
    }
    const de = le ? nl(_) : _, ve = () => {
      le ? h(N) && Ce(N, K) : a(N), H && !H.persisted && H.afterLeave && H.afterLeave();
    };
    if (de && de.shapeFlag & 1 && H && !H.persisted) {
      const { leave: Y, delayLeave: ne } = H, be = de.el, fe = () => Y(be, ve);
      ne ? ne(be, ve, fe) : fe();
    } else
      ve();
  }, Ce = (_, j) => {
    let N;
    for (; _ !== j; )
      N = p(_), a(_), _ = N;
    a(j);
  }, he = (_, j, N) => {
    const { bum: K, scope: H, job: le, subTree: de, um: ve, m: Y, a: ne } = _;
    Lu(Y), Lu(ne), K && Us(K), H.stop(), le ? (le.flags |= 8, ce(de, _, j, N)) : de && (de.transition = _.vnode.transition, ce(de, _, j, N)), ve && Tt(ve, j);
    const be = () => {
      _.isUnmounted = !0;
    };
    be.flags = 16, Tt(be, j);
  }, G = (_, j, N, K = !1, H = !1, le = 0) => {
    for (let de = le; de < _.length; de++)
      ce(_[de], j, N, K, H);
  }, te = (_) => {
    if (_.shapeFlag & 6)
      return te(_.component.subTree);
    if (_.shapeFlag & 128)
      return _.suspense.next();
    const j = p(_.anchor || _.el), N = j && j[Kh];
    return N ? p(N) : j;
  }, D = (_, j, N) => {
    const K = _ && j._vnode ? void 0 : _ && _.component ? _.component.uid : I4();
    Bh(() => {
      _ == null ? j._vnode && ce(j._vnode, null, null, !0) : g(
        j._vnode || null,
        _,
        j,
        null,
        null,
        null,
        N
      ), j._vnode = _;
    }, K);
  }, ae = {
    p: g,
    um: ce,
    m: ee,
    r: pe,
    mt: se,
    mc: q,
    pc: I,
    pbc: B,
    n: te,
    o: e
  };
  return {
    render: D,
    hydrate: void 0,
    createApp: p4(D)
  };
}
function Mr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function go({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function E4(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Qd(e, t, n = !1) {
  const o = e.children, a = t.children;
  if ($e(o) && $e(a))
    for (let s = 0; s < o.length; s++) {
      const i = o[s];
      let r = a[s];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = a[s] = Tn(a[s]), r.el = i.el), !n && r.patchFlag !== -2 && Qd(i, r)), r.type === Ui && (r.patchFlag === -1 && (r = a[s] = Tn(r)), r.el = i.el), r.type === tn && !r.el && (r.el = i.el);
    }
}
function O4(e) {
  const t = e.slice(), n = [0];
  let o, a, s, i, r;
  const l = e.length;
  for (o = 0; o < l; o++) {
    const d = e[o];
    if (d !== 0) {
      if (a = n[n.length - 1], e[a] < d) {
        t[o] = a, n.push(o);
        continue;
      }
      for (s = 0, i = n.length - 1; s < i; )
        r = s + i >> 1, e[n[r]] < d ? s = r + 1 : i = r;
      d < e[n[s]] && (s > 0 && (t[o] = n[s - 1]), n[s] = o);
    }
  }
  for (s = n.length, i = n[s - 1]; s-- > 0; )
    n[s] = i, i = t[i];
  return n;
}
function e2(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : e2(t);
}
function Lu(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function qa(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return qa(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? qa(n.activeBranch) : null;
}
const t2 = (e) => e.__isSuspense, j4 = /* @__PURE__ */ Symbol("_deferredEnter");
function A4(e, t) {
  t && t.pendingBranch ? $e(e) ? t.effects.push(...e) : t.effects.push(e) : Nh(e);
}
const X = /* @__PURE__ */ Symbol.for("v-fgt"), Ui = /* @__PURE__ */ Symbol.for("v-txt"), tn = /* @__PURE__ */ Symbol.for("v-cmt"), Ks = /* @__PURE__ */ Symbol.for("v-stc"), Vn = [];
let Kt = null;
function y(e = !1) {
  Vn.push(Kt = e ? null : []);
}
function sc() {
  Vn.pop(), Kt = Vn[Vn.length - 1] || null;
}
let Xa = 1;
function ni(e, t = !1) {
  Xa += e, e < 0 && Kt && t && (Kt.hasOnce = !0);
}
function n2(e) {
  return e.dynamicChildren = Xa > 0 ? Kt || ko : null, sc(), Xa > 0 && Kt && Kt.push(e), e;
}
function $(e, t, n, o, a, s) {
  return n2(
    w(
      e,
      t,
      n,
      o,
      a,
      s,
      !0
    )
  );
}
function Q(e, t, n, o, a) {
  return n2(
    P(
      e,
      t,
      n,
      o,
      a,
      !0
    )
  );
}
function aa(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Ca(e, t) {
  return e.type === t.type && e.key === t.key;
}
const o2 = ({ key: e }) => e ?? null, Ws = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? it(e) || /* @__PURE__ */ lt(e) || _e(e) ? { i: St, r: e, k: t, f: !!n } : e : null);
function w(e, t = null, n = null, o = 0, a = null, s = e === X ? 0 : 1, i = !1, r = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && o2(t),
    ref: t && Ws(t),
    scopeId: Od,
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
    shapeFlag: s,
    patchFlag: o,
    dynamicProps: a,
    dynamicChildren: null,
    appContext: null,
    ctx: St
  };
  return r ? (oi(l, n), s & 128 && e.normalize(l)) : n && (l.shapeFlag |= it(n) ? 8 : 16), Xa > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Kt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Kt.push(l), l;
}
const P = L4;
function L4(e, t = null, n = null, o = 0, a = null, s = !1) {
  if ((!e || e === Pd) && (e = tn), aa(e)) {
    const r = sa(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && oi(r, n), Xa > 0 && !s && Kt && (r.shapeFlag & 6 ? Kt[Kt.indexOf(e)] = r : Kt.push(r)), r.patchFlag = -2, r;
  }
  if (H4(e) && (e = e.__vccOpts), t) {
    t = T4(t);
    let { class: r, style: l } = t;
    r && !it(r) && (t.class = Ue(r)), Ke(l) && (/* @__PURE__ */ Vi(l) && !$e(l) && (l = gt({}, l)), t.style = Pe(l));
  }
  const i = it(e) ? 1 : t2(e) ? 128 : Fi(e) ? 64 : Ke(e) ? 4 : _e(e) ? 2 : 0;
  return w(
    e,
    t,
    n,
    o,
    a,
    i,
    s,
    !0
  );
}
function T4(e) {
  return e ? /* @__PURE__ */ Vi(e) ? gt({}, e) : Wd(e) ? gt({}, e[r2] || e) : e : null;
}
function sa(e, t, n = !1, o = !1) {
  const { props: a, ref: s, patchFlag: i, children: r, transition: l } = e, d = t ? zo(a || {}, t) : a, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && o2(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && s ? $e(s) ? s.concat(Ws(t)) : [s, Ws(t)] : Ws(t)
    ) : s,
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
    patchFlag: t && e.type !== X ? i === -1 ? 16 : i | 16 : i,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: l,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && sa(e.ssContent),
    ssFallback: e.ssFallback && sa(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && Na(
    u,
    l.clone(u)
  ), u;
}
function ie(e = " ", t = 0) {
  return P(Ui, null, e, t);
}
function P4(e, t) {
  const n = P(Ks, null, e);
  return n.staticCount = t, n;
}
function T(e = "", t = !1) {
  return t ? (y(), Q(tn, null, e)) : P(tn, null, e);
}
function gn(e) {
  return e == null || typeof e == "boolean" ? P(tn) : $e(e) ? P(
    X,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : aa(e) ? Tn(e) : P(Ui, null, String(e));
}
function Tn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : sa(e);
}
function oi(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if ($e(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const a = t.default;
      a && (a._c && (a._d = !1), oi(e, a()), a._c && (a._d = !0));
      return;
    } else {
      n = 32;
      const a = t._;
      !a && !Wd(t) ? t._ctx = St : a === 3 && St && (St.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (_e(t)) {
    if (o & 65) {
      oi(e, { default: t });
      return;
    }
    t = { default: t, _ctx: St }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [ie(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function zo(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const a in o)
      if (a === "class")
        t.class !== o.class && (t.class = Ue([t.class, o.class]));
      else if (a === "style")
        t.style = Pe([t.style, o.style]);
      else if (Li(a)) {
        const s = t[a], i = o[a];
        i && s !== i && !($e(s) && s.includes(i)) ? t[a] = s ? [].concat(s, i) : i : i == null && s == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ti(a) && (t[a] = i);
      } else a !== "" && (t[a] = o[a]);
  }
  return t;
}
function pn(e, t, n, o = null) {
  cn(e, t, 7, [
    n,
    o
  ]);
}
const D4 = /* @__PURE__ */ Bd();
let a2 = 0;
function I4() {
  return a2;
}
function R4(e, t, n) {
  const o = e.type, a = (t ? t.appContext : e.appContext) || D4, s = {
    uid: a2++,
    vnode: e,
    type: o,
    parent: t,
    appContext: a,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new id(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(a.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Xd(o, a),
    emitsOptions: qd(o, a),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Be,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: Be,
    data: Be,
    props: Be,
    attrs: Be,
    slots: Be,
    refs: Be,
    setupState: Be,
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
  return s.ctx = { _: s }, s.root = t ? t.root : s, s.emit = v4.bind(null, s), e.ce && e.ce(s), s;
}
let Et = null;
const ic = () => Et || St;
let ai, Za;
{
  const e = Ri(), t = (n, o) => {
    let a;
    return (a = e[n]) || (a = e[n] = []), a.push(o), (s) => {
      a.length > 1 ? a.forEach((i) => i(s)) : a[0](s);
    };
  };
  ai = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Et = n
  ), Za = t(
    "__VUE_SSR_SETTERS__",
    (n) => Ya = n
  );
}
const hs = (e) => {
  const t = Et;
  return ai(e), e.scope.on(), () => {
    e.scope.off(), ai(t);
  };
}, Tu = () => {
  Et && Et.scope.off(), ai(null);
};
function s2(e) {
  return e.vnode.shapeFlag & 4;
}
let Ya = !1;
function N4(e, t = !1, n = !1) {
  t && Za(t);
  const { props: o, children: a } = e.vnode, s = s2(e);
  k4(e, o, s, t), C4(e, a, n || t);
  const i = s ? B4(e, t) : void 0;
  return t && Za(!1), i;
}
function B4(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, r4);
  const { setup: o } = n;
  if (o) {
    xn();
    const a = e.setupContext = o.length > 1 ? q4(e) : null, s = hs(e), i = fs(
      o,
      e,
      0,
      [
        e.props,
        a
      ]
    ), r = Q1(i);
    if ($n(), s(), (r || e.sp) && !Yo(e) && Ld(e), r) {
      if (i.then(Tu, Tu), t)
        return i.then((l) => {
          Za(!0);
          try {
            Pu(e, l, t);
          } finally {
            Za(!1);
          }
        }).catch((l) => {
          qi(l, e, 0, void 0, !0), e.ssrRender = (d, u) => u("<!---->");
        });
      e.asyncDep = i;
    } else
      Pu(e, i);
  } else
    i2(e);
}
function Pu(e, t, n) {
  _e(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Ke(t) && (e.setupState = Yl(t)), i2(e);
}
function i2(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || bn);
  {
    const a = hs(e);
    xn();
    try {
      l4(e);
    } finally {
      $n(), a();
    }
  }
}
const r2 = /* @__PURE__ */ Symbol(), V4 = {
  get(e, t) {
    return Mt(e, "get", ""), t === r2 ? e : e[t];
  }
};
function q4(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, V4),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Ki(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Yl(Mh(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Va)
        return Va[n](e);
    },
    has(t, n) {
      return n in t || n in Va;
    }
  })) : e.proxy;
}
function F4(e, t = !0) {
  return _e(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function H4(e) {
  return _e(e) && "__vccOpts" in e;
}
const V = (e, t) => /* @__PURE__ */ Th(e, t, Ya);
function Jt(e, t, n) {
  try {
    ni(-1);
    const o = arguments.length;
    return o === 2 ? Ke(t) && !$e(t) ? aa(t) ? P(e, null, [t]) : P(e, t) : P(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && aa(n) && (n = [n]), P(e, t, n));
  } finally {
    ni(1);
  }
}
const U4 = "3.5.47";
let ll;
const Du = typeof window < "u" && window.trustedTypes;
if (Du)
  try {
    ll = /* @__PURE__ */ Du.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const l2 = ll ? (e) => ll.createHTML(e) : (e) => e, K4 = "http://www.w3.org/2000/svg", W4 = "http://www.w3.org/1998/Math/MathML", An = typeof document < "u" ? document : null, Iu = An && /* @__PURE__ */ An.createElement("template"), G4 = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const a = t === "svg" ? An.createElementNS(K4, e) : t === "mathml" ? An.createElementNS(W4, e) : n ? An.createElement(e, { is: n }) : An.createElement(e);
    return e === "select" && o && o.multiple != null && a.setAttribute("multiple", o.multiple), a;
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
  insertStaticContent(e, t, n, o, a, s) {
    const i = n ? n.previousSibling : t.lastChild;
    if (a && (a === s || a.nextSibling))
      for (; t.insertBefore(a.cloneNode(!0), n), !(a === s || !(a = a.nextSibling)); )
        ;
    else {
      Iu.innerHTML = l2(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const r = Iu.content;
      if (o === "svg" || o === "mathml") {
        const l = r.firstChild;
        for (; l.firstChild; )
          r.appendChild(l.firstChild);
        r.removeChild(l);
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
}, X4 = /* @__PURE__ */ Symbol("_vtc");
function Z4(e, t, n) {
  const o = e[X4];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const si = /* @__PURE__ */ Symbol("_vod"), c2 = /* @__PURE__ */ Symbol("_vsh"), rc = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: n }) {
    e[si] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : Sa(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), Sa(e, !0), o.enter(e)) : o.leave(e, () => {
      Sa(e, !1);
    }) : Sa(e, t));
  },
  beforeUnmount(e, { value: t }) {
    Sa(e, t);
  }
};
function Sa(e, t) {
  e.style.display = t ? e[si] : "none", e[c2] = !t;
}
const Y4 = /* @__PURE__ */ Symbol(""), J4 = /(?:^|;)\s*display\s*:/;
function Q4(e, t, n) {
  const o = e.style, a = it(n);
  let s = !1;
  if (n && !a) {
    if (t)
      if (it(t))
        for (const i of t.split(";")) {
          const r = i.slice(0, i.indexOf(":")).trim();
          n[r] == null && Aa(o, r, "");
        }
      else
        for (const i in t)
          n[i] == null && Aa(o, i, "");
    for (const i in n) {
      i === "display" && (s = !0);
      const r = n[i];
      r != null ? tp(
        e,
        i,
        !it(t) && t ? t[i] : void 0,
        r
      ) || Aa(o, i, r) : Aa(o, i, "");
    }
  } else if (a) {
    if (t !== n) {
      const i = o[Y4];
      i && (n += ";" + i), o.cssText = n, s = J4.test(n);
    }
  } else t && e.removeAttribute("style");
  si in e && ((!a || t !== n) && (e[si] = s ? o.display : ""), e[c2] && (o.display = "none"));
}
const Ts = /\s*!important$/;
function Aa(e, t, n) {
  if ($e(n))
    n.forEach((o) => Aa(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Ts.test(n) ? e.setProperty(t, n.replace(Ts, ""), "important") : e.setProperty(t, n);
  else {
    const o = ep(e, t);
    Ts.test(n) ? e.setProperty(
      Wn(o),
      n.replace(Ts, ""),
      "important"
    ) : e[o] = n;
  }
}
const Ru = ["Webkit", "Moz", "ms"], Cr = {};
function ep(e, t) {
  const n = Cr[t];
  if (n)
    return n;
  let o = Ot(t);
  if (o !== "filter" && o in e)
    return Cr[t] = o;
  o = Ii(o);
  for (let a = 0; a < Ru.length; a++) {
    const s = Ru[a] + o;
    if (s in e)
      return Cr[t] = s;
  }
  return t;
}
function tp(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && it(o) && n === o;
}
const Nu = "http://www.w3.org/1999/xlink";
function Bu(e, t, n, o, a, s = th(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Nu, t.slice(6, t.length)) : e.setAttributeNS(Nu, t, n) : n == null || s && !od(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    s ? "" : Xt(n) ? String(n) : n
  );
}
function Vu(e, t, n, o, a) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? l2(n) : n);
    return;
  }
  const s = e.tagName;
  if (t === "value" && s !== "PROGRESS" && // custom elements may use _value internally
  !s.includes("-")) {
    const r = s === "OPTION" ? e.getAttribute("value") || "" : e.value, l = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (r !== l || !("_value" in e)) && (e.value = l), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const r = typeof e[t];
    r === "boolean" ? n = od(n) : n == null && r === "string" ? (n = "", i = !0) : r === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(a || t);
}
function bo(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function np(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const qu = /* @__PURE__ */ Symbol("_vei");
function op(e, t, n, o, a = null) {
  const s = e[qu] || (e[qu] = {}), i = s[t];
  if (o && i)
    i.value = o;
  else {
    const [r, l] = ip(t);
    if (o) {
      const d = s[t] = cp(
        o,
        a
      );
      bo(e, r, d, l);
    } else i && (np(e, r, i, l), s[t] = void 0);
  }
}
const ap = /(Once|Passive|Capture)$/, sp = /^on:?(?:Once|Passive|Capture)$/;
function ip(e) {
  let t, n;
  for (; (n = e.match(ap)) && !sp.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Wn(e.slice(2)), t];
}
let Sr = 0;
const rp = /* @__PURE__ */ Promise.resolve(), lp = () => Sr || (rp.then(() => Sr = 0), Sr = Date.now());
function cp(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const a = n.value;
    if ($e(a)) {
      const s = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        s.call(o), o._stopped = !0;
      };
      const i = a.slice(), r = [o];
      for (let l = 0; l < i.length && !o._stopped; l++) {
        const d = i[l];
        d && cn(
          d,
          t,
          5,
          r
        );
      }
    } else
      cn(
        a,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = lp(), n;
}
const Fu = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, up = (e, t, n, o, a, s) => {
  const i = a === "svg";
  t === "class" ? Z4(e, o, i) : t === "style" ? Q4(e, n, o) : Li(t) ? Ti(t) || op(e, t, n, o, s) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : dp(e, t, o, i)) ? (Vu(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Bu(e, t, o, i, s, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (fp(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !it(o))) ? Vu(e, Ot(t), o, s, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Bu(e, t, o, i));
};
function dp(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Fu(t) && _e(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const a = e.tagName;
    if (a === "IMG" || a === "VIDEO" || a === "CANVAS" || a === "SOURCE")
      return !1;
  }
  return Fu(t) && it(n) ? !1 : t in e;
}
function fp(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Ot(t);
  return Array.isArray(n) ? n.some((a) => Ot(a) === o) : Object.keys(n).some((a) => Ot(a) === o);
}
const ii = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return $e(t) ? (n) => Us(t, n) : t;
};
function hp(e) {
  e.target.composing = !0;
}
function Hu(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const xo = /* @__PURE__ */ Symbol("_assign"), Ps = /* @__PURE__ */ Symbol("_initialValue");
function zr(e, t, n) {
  return t && (e = e.trim()), n && (e = ds(e)), e;
}
const fn = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, a) {
    e.parentNode && (e.type === "text" ? e[Ps] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ps] = e.defaultValue.replace(/\r\n?/g, `
`))), e[xo] = ii(a);
    const s = o || a.props && a.props.type === "number";
    bo(e, t ? "change" : "input", (i) => {
      i.target.composing || e[xo](zr(e.value, n, s));
    }), (n || s) && bo(e, "change", () => {
      e.value = zr(e.value, n, s);
    }), t || (bo(e, "compositionstart", hp), bo(e, "compositionend", Hu), bo(e, "change", Hu));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const a = t ?? "", s = e[Ps];
    delete e[Ps], s !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== s ? e[xo](zr(e.value, n, o)) : e.value = a;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: a, number: s } }, i) {
    if (e[xo] = ii(i), e.composing) return;
    const r = (s || e.type === "number") && !/^0\d/.test(e.value) ? ds(e.value) : e.value, l = t ?? "";
    if (r === l)
      return;
    const d = e.getRootNode();
    (d instanceof Document || d instanceof ShadowRoot) && d.activeElement === e && e.type !== "range" && (o && t === n || a && e.value.trim() === l) || (e.value = l);
  }
}, u2 = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: n } }, o) {
    e._modelValue = t, bo(e, "change", () => {
      const a = Array.prototype.filter.call(e.options, (l) => l.selected).map(
        (l) => n ? ds(ri(l)) : ri(l)
      ), s = e.multiple, i = s ? Oo(e._modelValue) ? new Set(a) : a : a[0], r = e._pendingValue = [
        s,
        s ? $e(i) ? a.slice() : a : i
      ];
      try {
        e[xo](i);
      } finally {
        ot(() => {
          e._pendingValue === r && (e._pendingValue = void 0);
        });
      }
    }), e[xo] = ii(o);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: n } }) {
    Uu(e, t, n);
  },
  beforeUpdate(e, { value: t }, n) {
    e._modelValue = t, e[xo] = ii(n);
  },
  updated(e, { value: t, modifiers: { number: n } }) {
    const o = e._pendingValue;
    e._pendingValue = void 0, (!o || o[0] !== e.multiple || !pp(t, o[1], o[0])) && Uu(e, t, n);
  }
};
function pp(e, t, n) {
  if (!n || $e(e)) return io(e, t);
  if (Oo(e)) {
    if (e.size !== t.length) return !1;
    for (const o of t)
      if (!e.has(o)) return !1;
    return !0;
  }
  return !1;
}
function Uu(e, t, n = !1) {
  const o = e.multiple, a = $e(t);
  if (!(o && !a && !Oo(t))) {
    for (let s = 0, i = e.options.length; s < i; s++) {
      const r = e.options[s], l = ri(r);
      if (o)
        if (a) {
          const d = typeof l;
          d === "string" || d === "number" ? r.selected = t.some((u) => String(u) === String(l)) : r.selected = ah(t, l) > -1;
        } else
          r.selected = t.has(l) || n && typeof l == "string" && t.has(ds(l));
      else if (io(ri(r), t)) {
        e.selectedIndex !== s && (e.selectedIndex = s);
        return;
      }
    }
    !o && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function ri(e) {
  return "_value" in e ? e._value : e.value;
}
const vp = ["ctrl", "shift", "alt", "meta"], mp = {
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
  exact: (e, t) => vp.some((n) => e[`${n}Key`] && !t.includes(n))
}, Re = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), o = t.join(".");
  return n[o] || (n[o] = ((a, ...s) => {
    for (let i = 0; i < t.length; i++) {
      const r = mp[t[i]];
      if (r && r(a, t)) return;
    }
    return e(a, ...s);
  }));
}, gp = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, zt = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), o = t.join("."), a = n[o];
  if (a) return a;
  const s = t.some((i) => i === "left" || i === "right");
  return n[o] = ((i) => {
    if (!("key" in i))
      return s ? e(i) : void 0;
    const r = Wn(i.key);
    if (t.some(
      (l) => l === r || gp[l] === r
    ))
      return e(i);
  });
}, yp = /* @__PURE__ */ gt({ patchProp: up }, G4);
let Ku;
function d2() {
  return Ku || (Ku = z4(yp));
}
const li = ((...e) => {
  d2().render(...e);
}), bp = ((...e) => {
  const t = d2().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const a = kp(o);
    if (!a) return;
    const s = t._component;
    !_e(s) && !s.render && !s.template && (s.template = a.innerHTML), a.nodeType === 1 && (a.textContent = "");
    const i = n(a, !1, wp(a));
    return a instanceof Element && (a.removeAttribute("v-cloak"), a.setAttribute("data-v-app", "")), i;
  }, t;
});
function wp(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function kp(e) {
  return it(e) ? document.querySelector(e) : e;
}
function xp(e, t, n) {
  const o = `#initial-state-${e}-${t}`;
  if (window._nc_initial_state?.has(o))
    return window._nc_initial_state.get(o);
  window._nc_initial_state || (window._nc_initial_state = /* @__PURE__ */ new Map());
  const a = document.querySelector(o);
  if (a === null) {
    if (n !== void 0)
      return n;
    throw new Error(`Could not find initial state ${t} of ${e}`);
  }
  try {
    const s = JSON.parse(atob(a.value));
    return window._nc_initial_state.set(o, s), s;
  } catch (s) {
    if (console.error("[@nextcloud/initial-state] Could not parse initial state", { key: t, app: e, error: s }), n !== void 0)
      return n;
    throw new Error(`Could not parse initial state ${t} of ${e}`, { cause: s });
  }
}
const f2 = "onespace";
function lc(e, ...t) {
  return xp(f2, e, ...t);
}
const $p = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
function Wu(e, t) {
  return t ? e.replace($p, (n, o) => Object.hasOwn(t, o) ? String(t[o] ?? "") : n) : e;
}
function Gu(e, t) {
  if (!e || typeof e != "string") return t;
  try {
    return Intl.getCanonicalLocales(e.replaceAll("_", "-"))[0] || t;
  } catch {
    return t;
  }
}
function Mp(e = {}, t) {
  const n = Gu(e?.language, "nl"), o = Gu(t, n === "nl" ? "nl-NL" : n), a = e?.messages || {}, s = (u) => Object.hasOwn(a, u) ? a[u] : void 0, i = new Intl.PluralRules(n), r = new Intl.NumberFormat(o);
  return { language: n, locale: o, t: (u, h) => {
    const p = s(u);
    return Wu(typeof p == "string" && p ? p : u, h);
  }, n: (u, h, p, m) => {
    const v = i.select(p), g = s(u), b = s(h), x = b && typeof b == "object" ? b : {}, k = x[v] || (v === "one" ? g : x.other || b), C = Number(p) === 1 ? u : h;
    return Wu(typeof k == "string" && k ? k : C, { ...m, count: r.format(p) });
  } };
}
const Cp = typeof document > "u" ? {} : lc("i18n", {}), Sp = typeof document > "u" ? void 0 : document.documentElement.dataset.locale, { t: f, n: cc, locale: ia } = Mp(Cp, Sp), h2 = [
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
], co = (e) => ["system", "symbol", "zone"].includes(e), pa = (e) => ["system", "heading"].includes(e), It = new Map(h2.map((e) => [e.type, e])), p2 = [
  ["#eef5ff", "#7aa8e8", "#173b6d"],
  ["#e2f8f2", "#51b39e", "#104d45"],
  ["#fff4d8", "#dfaa45", "#754110"],
  ["#ffedf1", "#da8196", "#8c3049"],
  ["#f3efff", "#a48ae0", "#4d307c"],
  ["#eff3f7", "#657789", "#2a394a"],
  ["#1c3859", "#1c3859", "#ffffff"],
  ["#ffffff", "#647182", "#1f2c42"]
];
function Wo(e) {
  const [t, n, o] = p2[e];
  return { fill: t, stroke: n, color: o };
}
const v2 = [
  { name: f("Cloudarchitectuur"), id: "architecture" },
  { name: f("Stroomschema"), id: "flowchart" },
  { name: f("Netwerk"), id: "network" },
  { name: f("Softwarelevering"), id: "delivery" },
  { name: f("Zwembanen"), id: "swimlane" },
  { name: f("Organigram"), id: "organization" }
], ci = { bendX: null, bendY: null };
function uc(e, t, n) {
  return {
    bendX: Math.max(0, Math.min(e.width, Math.round(t))),
    bendY: Math.max(0, Math.min(e.height, Math.round(n)))
  };
}
function ps(e, t, n, o) {
  return e.bendX == null ? e : { ...e, ...uc(t, e.bendX + n, e.bendY + o) };
}
function dc(e, t) {
  if (e == null || e === "" || t == null || t === "") return ci;
  const n = Math.round(Number(e)), o = Math.round(Number(t));
  return !Number.isSafeInteger(n) || !Number.isSafeInteger(o) ? ci : { bendX: n, bendY: o };
}
const Ft = (e) => e.type === "zone" || e.type === "lane", ui = (e) => e.w * e.h, vs = (e, t) => e.id !== t.id && t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h && (!Ft(t) || ui(e) > ui(t));
function Xu(e, t) {
  return e.shapes.filter((n) => vs(t, n)).map((n) => n.id);
}
function fc(e, t) {
  const n = new Set(t), o = e.shapes.filter((a) => n.has(a.id) && Ft(a));
  if (o.length)
    for (const a of e.shapes)
      o.some((s) => vs(s, a)) && n.add(a.id);
  return n;
}
function hc(e) {
  const t = e.filter(Ft).sort((a, s) => ui(a) - ui(s)), n = new Map(t.map((a) => [a.id, []])), o = [];
  for (const a of e) {
    const s = t.find((i) => vs(i, a));
    s ? n.get(s.id).push(a) : o.push(a);
  }
  return { children: n, roots: o };
}
var zp = {
  icon: [512, 512, [], "f3aa", "M339 314.9L175.4 32 336.6 32 500.2 314.9 339 314.9zM201.5 338.5l-80.6 141.5 310.5 0 80.6-141.5-310.5 0zM154.1 67.4L0 338.5 80.6 480 237 208.8 154.1 67.4z"]
}, _p = {
  icon: [640, 512, [], "e07d", "M407.9 319.9L177.1 317c-.7 0-1.4-.2-2-.5s-1.2-.8-1.6-1.4c-.4-.6-.7-1.3-.7-2s0-1.4 .2-2.1c.4-1.1 1.1-2.1 2.1-2.8s2.1-1.2 3.3-1.2l232.9-2.9c27.6-1.3 57.5-23.6 68-50.8l13.3-34.5c.4-.9 .5-1.9 .5-2.9 0-.5-.1-1.1-.2-1.6-7.4-32.2-25-61.1-50.3-82.3s-56.7-33.7-89.7-35.5-65.6 7.3-93 25.7-48 45.3-58.8 76.5c-11.3-8.5-24.9-13.3-39-13.7s-28 3.5-39.8 11.4-20.8 19.1-25.9 32.3-5.9 27.6-2.4 41.3c-52.3 1.5-94.2 44.1-94.2 96.5 0 4.7 .3 9.3 1 14 .2 1.1 .7 2.1 1.5 2.8s1.9 1.1 2.9 1.1l426.1 .1c0 0 .1 0 .1 0 1.2 0 2.3-.4 3.3-1.1s1.6-1.7 2-2.9l3.3-11.3c3.9-13.4 2.4-25.8-4.1-34.9-6-8.4-16.1-13.3-28.2-13.9zm105.9-98.8c-2.1 0-4.3 .1-6.4 .2-.8 .1-1.5 .3-2.1 .8s-1 1.1-1.3 1.8l-9.1 31.2c-3.9 13.4-2.4 25.8 4.1 34.9 6 8.4 16.1 13.3 28.2 13.9l49.2 2.9c.7 0 1.4 .2 2 .5s1.1 .8 1.5 1.4c.4 .6 .7 1.3 .8 2s0 1.5-.2 2.1c-.4 1.1-1.1 2.1-2.1 2.8s-2.1 1.2-3.3 1.2l-51.1 2.9c-27.8 1.3-57.7 23.6-68.1 50.8l-3.7 9.6c-.2 .4-.2 .8-.2 1.3s.2 .8 .4 1.2 .6 .7 .9 .9 .8 .3 1.2 .3c0 0 .1 0 .1 0l175.9 0c1 0 2-.3 2.8-.9s1.4-1.5 1.7-2.4c3.1-11.1 4.7-22.5 4.7-34 0-69.3-56.5-125.5-126.1-125.5z"]
}, Ep = {
  icon: [576, 512, [], "f7df", "M469.2 75c0-20.1-8-39.3-22.2-53.5s-33.4-22.2-53.5-22.2-39.3 8-53.5 22.2-22.2 33.4-22.2 53.5c0 20.1 8 39.3 22.1 53.5s33.4 22.1 53.5 22.1 39.3-8 53.5-22.1 22.1-33.4 22.1-53.5l.1 0zm-315 165.7a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM57 346c18.6 46.9 51 87 93 115.1s91.5 42.6 142 41.7c-14.7-18.6-22.9-41.5-23.2-65.2-6.8-.9-13.3-2.1-19.5-3.4-26.8-5.7-51.9-17.3-73.6-34s-39.3-38.1-51.7-62.5c-20.9 9.9-44.5 12.8-67.1 8.2l.1 .1zm395.1 89.8a75.6 75.6 0 1 0 -151.2 0 75.6 75.6 0 1 0 151.2 0zM444 351.6c18.5 14.8 31.6 35.2 37.2 58.2 33.3-41.3 52.6-92.2 54.8-145.2s-12.5-105.4-42.2-149.4c-8.6 21.5-24 39.6-43.8 51.6 15.4 28.6 22.9 60.8 21.9 93.2s-10.7 64-28 91.6l.1 0zM101.1 135.4c12.4 2.7 24.3 7.5 35.1 14.3 16.6-24.2 38.9-44.1 64.8-58S255.8 70.4 285.2 70c.2-5.9 .9-11.9 2-17.7 3.6-16.7 11.1-32.3 21.8-45.5-47.7-3.8-95.4 6-137.6 28.5S94.3 91.7 70.8 133.4c2.7-.2 5.3-.3 8-.3 7.5 0 15 .8 22.4 2.3l-.1 0z"]
}, Op = {
  icon: [512, 512, [], "e7cf", "M196.4 185.8l0-48.6c0-4.1 1.5-7.2 5.1-9.2l97.8-56.3c13.3-7.7 29.2-11.3 45.6-11.3 61.4 0 100.4 47.6 100.4 98.3 0 3.6 0 7.7-.5 11.8L343.3 111.1c-6.1-3.6-12.3-3.6-18.4 0L196.4 185.8zM424.7 375.2l0-116.2c0-7.2-3.1-12.3-9.2-15.9L287 168.4 329 144.3c3.6-2 6.7-2 10.2 0L437 200.7c28.2 16.4 47.1 51.2 47.1 85 0 38.9-23 74.8-59.4 89.6l0 0zM166.2 272.8l-42-24.6c-3.6-2-5.1-5.1-5.1-9.2l0-112.6c0-54.8 42-96.3 98.8-96.3 21.5 0 41.5 7.2 58.4 20L175.4 108.5c-6.1 3.6-9.2 8.7-9.2 15.9l0 148.5 0 0zm90.4 52.2l-60.2-33.8 0-71.7 60.2-33.8 60.2 33.8 0 71.7-60.2 33.8zm38.7 155.7c-21.5 0-41.5-7.2-58.4-20l100.9-58.4c6.1-3.6 9.2-8.7 9.2-15.9l0-148.5 42.5 24.6c3.6 2 5.1 5.1 5.1 9.2l0 112.6c0 54.8-42.5 96.3-99.3 96.3l0 0zM173.8 366.5L76.1 310.2c-28.2-16.4-47.1-51.2-47.1-85 0-39.4 23.6-74.8 59.9-89.6l0 116.7c0 7.2 3.1 12.3 9.2 15.9l128 74.2-42 24.1c-3.6 2-6.7 2-10.2 0zm-5.6 84c-57.9 0-100.4-43.5-100.4-97.3 0-4.1 .5-8.2 1-12.3l100.9 58.4c6.1 3.6 12.3 3.6 18.4 0l128.5-74.2 0 48.6c0 4.1-1.5 7.2-5.1 9.2l-97.8 56.3c-13.3 7.7-29.2 11.3-45.6 11.3l0 0zm127 60.9c62 0 113.7-44 125.4-102.4 57.3-14.9 94.2-68.6 94.2-123.4 0-35.8-15.4-70.7-43-95.7 2.6-10.8 4.1-21.5 4.1-32.3 0-73.2-59.4-128-128-128-13.8 0-27.1 2-40.4 6.7-23-22.5-54.8-36.9-89.6-36.9-62 0-113.7 44-125.4 102.4-57.3 14.8-94.2 68.6-94.2 123.4 0 35.8 15.4 70.7 43 95.7-2.6 10.8-4.1 21.5-4.1 32.3 0 73.2 59.4 128 128 128 13.8 0 27.1-2 40.4-6.7 23 22.5 54.8 36.9 89.6 36.9z"]
}, jp = {
  icon: [448, 512, [], "f17a", "M0 93.7l183.6-25.3 0 177.4-183.6 0 0-152.1zM0 418.3l183.6 25.3 0-175.2-183.6 0 0 149.9zm203.8 28l244.2 33.7 0-211.6-244.2 0 0 177.9zm0-380.6l0 180.1 244.2 0 0-213.8-244.2 33.7z"]
}, Ap = {
  icon: [512, 512, [], "f1a0", "M500 261.8C500 403.3 403.1 504 260 504 122.8 504 12 393.2 12 256S122.8 8 260 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9c-88.3-85.2-252.5-21.2-252.5 118.2 0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9l-140.8 0 0-85.3 236.1 0c2.3 12.7 3.9 24.9 3.9 41.4z"]
}, Lp = {
  icon: [512, 512, [], "f78d", "M2.8 412.2c-4.5 7.6-2.1 17.5 5.5 22.2l105.9 65.2c7.7 4.7 17.7 2.4 22.4-5.3 0-.1 .1-.2 .1-.2 67.1-112.2 80.5-95.9 280.9-.7 8.1 3.9 17.8 .4 21.7-7.7 .1-.1 .1-.3 .2-.4l50.4-114.1c3.6-8.1-.1-17.6-8.1-21.3-22.2-10.4-66.2-31.2-105.9-50.3-247.9-120.6-330.8 45.7-373.1 112.6zM510.2 100.1c4.5-7.6 2.1-17.5-5.5-22.2L398.9 12.8c-7.5-5-17.6-3.1-22.6 4.4-.2 .3-.4 .6-.6 1-67.3 112.6-81.1 95.6-280.6 .9-8.1-3.9-17.8-.4-21.7 7.7-.1 .1-.1 .3-.2 .4L22.7 141.3c-3.6 8.1 .1 17.6 8.1 21.3 22.2 10.4 66.3 31.2 106 50.4 248 120 330.8-45.4 373.4-112.9z"]
}, Tp = {
  icon: [512, 512, [], "e857", "M256 316.1c3.5-.1 7.2 2 8.9 5.1L293 371.7c-3.6 1.2-7.3 2.3-11.2 3.1-21.4 4.9-42.7 3.4-62-3.2l27.9-50.4c1.7-3.1 4.9-5 8.2-5.1zm50.5-23.4l57.2 9.7c-8.4 23.5-24.4 43.9-45.8 57.5l-22.2-53.6c-2-4.7 .1-10.4 4.8-12.6 1.9-.9 4.1-1.3 6-.9zm-89.1 7.7c.5 2.1 .3 4.2-.5 6l-21.8 53.3c-20.5-13.2-36.9-32.9-45.7-57.1l56.7-9.6c5.1-.9 10.1 2.4 11.3 7.5zm58.8-41l-3.9 17.1-15.8 7.6-15.9-7.7-4-17.1 11-13.7 17.7 0 11 13.7zm-73.7-16.7c3.9 3.4 4.4 9.5 1.2 13.6-1.3 1.7-3.1 2.8-5 3.3l-55.3 16.2c-2.8-25.7 3.3-50.7 16.1-71.6l43.1 38.6zm150.7-38.5c6.4 10.4 11.2 22 14.1 34.6 2.9 12.4 3.6 24.8 2.4 36.8l-55.6-16c-5-1.4-8.1-6.7-6.9-11.7 .5-2.1 1.6-3.8 3.1-5.1l42.9-38.5zm-113.8 4.4c-.2 5.2-4.7 9.4-9.9 9.4-2.1 0-4.1-.7-5.7-1.8l-47.3-33.4c14.5-14.3 33.1-24.8 54.5-29.7 3.9-.9 7.8-1.6 11.7-2l-3.3 57.6zm30.8-57.6c25 3.1 48.1 14.4 65.8 31.7l-47.1 33.2c-4.2 3-10 2.3-13.3-1.8-1.3-1.7-2-3.6-2.1-5.6l-3.3-57.5zM254.5-1.3c5.9-.3 11.7 .9 17 3.4L455 89.7c4.7 2.3 8.9 5.6 12.2 9.7s5.6 8.8 6.8 13.9l45.3 196.9c1.2 5.1 1.2 10.4 0 15.5s-3.5 9.9-6.8 13.9L385.6 497.6c-3.3 4.1-7.5 7.4-12.2 9.6s-10 3.4-15.2 3.4l-203.6 0c-5.3 0-10.5-1.2-15.2-3.4s-8.9-5.5-12.2-9.6L.2 339.7c-.7-.9-1.4-1.8-2-2.8-2.6-3.9-4.3-8.3-5.1-12.9s-.7-9.3 .3-13.8L38.7 113.4c1.2-5.1 3.5-9.9 6.8-13.9s7.5-7.4 12.2-9.7L241.1 2.1c4.2-2 8.8-3.2 13.4-3.4zm1.8 67c-6.1 0-11 5.5-11 12.2 0 .1 0 .2 0 .3 0 .9-.1 2 0 2.8 .1 3.9 1 6.9 1.5 10.4 .9 7.7 1.7 14 1.2 19.9-.5 2.2-2.1 4.3-3.6 5.7l-.2 4.6c-6.6 .5-13.2 1.6-19.8 3.1-28.5 6.5-53.1 21.1-71.8 41-1.2-.8-3.3-2.3-4-2.8-2 .3-4 .9-6.5-.6-4.9-3.3-9.4-7.9-14.8-13.4-2.5-2.6-4.3-5.1-7.2-7.7-.7-.6-1.7-1.4-2.4-2-2.3-1.8-5-2.8-7.7-2.9-3.4-.1-6.6 1.2-8.8 3.9-3.8 4.7-2.5 12 2.7 16.2 .1 0 .1 .1 .2 .1 .7 .6 1.6 1.3 2.3 1.8 3.1 2.3 6 3.5 9.1 5.3 6.6 4.1 12 7.4 16.3 11.5 1.7 1.8 2 4.9 2.2 6.3l3.5 3.2c-18.8 28.4-27.6 63.4-22.4 99.1l-4.6 1.3c-1.2 1.6-2.9 4-4.7 4.7-5.6 1.8-12 2.4-19.7 3.3-3.6 .3-6.7 .1-10.5 .8-.8 .2-2 .4-2.9 .7l-.1 0-.2 .1c-6.5 1.6-10.7 7.5-9.3 13.4 1.3 5.9 7.7 9.4 14.2 8l.2 0c.1 0 .1-.1 .2-.1 .9-.2 2.1-.4 2.8-.6 3.8-1 6.5-2.5 9.8-3.8 7.3-2.6 13.3-4.8 19.2-5.6 2.4-.2 5 1.5 6.3 2.2l4.8-.8c11 34.1 34.1 61.7 63.3 79.1l-2 4.8c.7 1.9 1.5 4.4 1 6.2-2.1 5.5-5.8 11.4-9.9 17.9-2 3-4.1 5.3-5.9 8.8-.4 .8-1 2.1-1.4 3-2.8 6-.8 13 4.7 15.6 5.5 2.6 12.2-.1 15.2-6.2l0 0c.4-.9 1-2 1.4-2.8 1.6-3.6 2.1-6.6 3.2-10.1 2.9-7.3 4.5-14.9 8.5-19.7 1.1-1.3 2.9-1.8 4.8-2.3l2.5-4.5c25.5 9.8 54 12.4 82.5 5.9 6.5-1.5 12.8-3.4 18.8-5.7 .7 1.2 2 3.6 2.3 4.2 1.9 .6 3.9 .9 5.6 3.4 3 5.1 5 11.2 7.5 18.5 1.1 3.4 1.6 6.5 3.2 10.1 .4 .8 1 2 1.4 2.8 2.9 6.1 9.7 8.8 15.2 6.2 5.4-2.6 7.5-9.6 4.7-15.6-.4-.9-1-2.1-1.4-3-1.8-3.4-3.9-5.7-5.9-8.7-4.2-6.5-7.6-11.9-9.8-17.4-.9-2.8 .2-4.6 .8-6.5-.4-.5-1.3-3.2-1.8-4.4 30.4-17.9 52.8-46.6 63.3-79.6 1.4 .2 3.9 .7 4.7 .8 1.7-1.1 3.2-2.5 6.2-2.3 5.9 .8 11.9 3 19.2 5.6 3.4 1.3 6.1 2.8 9.8 3.8 .8 .2 1.9 .4 2.8 .6 .1 0 .1 0 .2 .1l.2 0c6.5 1.4 12.8-2.2 14.2-8s-2.8-11.8-9.3-13.4c-.9-.2-2.3-.6-3.2-.7-3.8-.7-6.9-.5-10.5-.8-7.7-.8-14-1.4-19.7-3.2-2.3-.9-4-3.7-4.8-4.8l-4.4-1.3c2.3-16.6 1.7-33.9-2.3-51.3-4-17.5-11.1-33.5-20.6-47.6 1.1-1 3.3-2.9 3.9-3.5 .2-2 0-4 2.1-6.2 4.3-4.1 9.8-7.4 16.3-11.5 3.1-1.8 6-3 9.1-5.3 .7-.5 1.7-1.3 2.4-1.9 5.3-4.2 6.5-11.4 2.7-16.2s-11.1-5.2-16.4-1c-.7 .6-1.8 1.4-2.4 2-2.9 2.5-4.8 5-7.2 7.7-5.4 5.5-9.9 10.1-14.8 13.4-2.1 1.2-5.3 .8-6.7 .7l-4.2 3c-23.8-25-56.2-41-91.2-44.1-.1-1.5-.2-4.1-.2-4.9-1.4-1.4-3.2-2.5-3.6-5.5-.5-5.9 .3-12.3 1.3-19.9 .5-3.6 1.4-6.6 1.5-10.4 0-.9 0-2.2 0-3.1 0-6.7-4.9-12.2-11-12.2z"]
}, Pp = {
  icon: [640, 512, [], "e8b5", "M327.8 404.7c10 0 16.4 4.2 19.3 6.6 1.3 1.1 1.6 2.4 .2 4l-.8 1.3c-1.1 1.6-2.4 1.6-4 .5-2.6-1.9-7.7-5.3-14.5-5.3-12.7 0-22.7 9.5-22.7 23.5 0 13.7 10 23.2 22.7 23.3 8.2 0 13.7-3.7 16.4-6.1 1.6-1.1 2.7-.8 3.7 .8l.8 1.1c.8 1.6 .5 2.6-.8 4-2.9 2.4-10.1 7.4-20.6 7.4-17.2 0-30.4-12.4-30.4-30.4 .3-18 13.5-30.7 30.7-30.7zm-164.2 0c15.6 0 24.3 11.1 24.3 27.8 0 1.6-1.3 2.9-2.9 2.9l-42 0c.3 14.8 10.6 23.2 22.5 23.3 7.4 0 12.7-3.2 15.3-5.3 1.6-1.1 2.9-.8 3.7 .8l.8 1.3c.8 1.3 .5 2.6-.8 3.7-3.2 2.4-10 6.3-19.3 6.3-17.2 0-30.4-12.4-30.4-30.4 .3-19 13-30.4 28.8-30.4zm253.6 0c16.9 0 30.7 13 30.7 30.1 0 17.4-13.7 30.6-30.7 30.7s-30.7-13.2-30.7-30.7c0-17.2 13.8-30.1 30.7-30.1zm48.3 1.3c1.8 0 2.9 1.1 2.9 2.9l0 32c0 9 6.1 17.2 17.2 17.2 11.4 0 17.2-8.2 17.2-17.2l0-32c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.9 1.1 2.6 2.9l0 34.1c0 15.1-11.1 22.5-24.8 22.5s-24.8-7.4-24.8-22.5l0-34.1c0-1.9 .8-2.9 2.7-2.9l2.1 0zm105.8-23.2c1.8 0 4.7 1.1 4.7 2.9l0 75.3c0 1.8-.8 2.9-2.6 2.9l-1.9 0c-1.8 0-2.9-.8-2.9-2.6l0-4.5c0-2.1 .5-3.7 .5-3.7l-.3 0s-5 12.2-20.1 12.2c-15.6 0-25.4-12.4-25.4-30.4-.5-18 10.3-30.1 25.6-30.1 14 0 19 11.6 19 11.6l.3 0s-.3-1.9-.3-4.5l0-26.2c0-1.8-.8-2.9 1.1-2.9l2.1 0zM365.9 383c1.8 0 4.7 1.1 4.7 2.9l0 63.2c0 7.4 3.4 8.2 6.1 8.4 1.3 0 2.4 .8 2.4 2.7l0 1.8c0 1.8-.8 2.9-2.9 2.9-4.8 0-13.2-1.6-13.2-14.3l0-64.7c0-1.4-.6-2.3-.1-2.7l.9-.2 2.1 0zM246.2 405.6c.6-.1 1.3 .1 2 .7l1.6 1.3c1.4 1.2 1.5 2.7 .3 4.1l-6.6 7.8 0 0-13 15.5c5.6 6.7 12.1 14.5 19.6 23.3 1.2 1.4 1.3 2.7-.2 3.9l-1.6 1.3c-1.4 1.2-2.9 1.1-4.1-.3l-6.6-7.8 0 0-12.1-14.5c-4.9 5.8-11.1 13.3-18.7 22.3-1.2 1.4-2.5 1.7-3.9 .5l-1.6-1.3c-1.4-1.2-1.5-2.7-.3-4.1l6.6-7.8 0 0 13-15.5-8.8-10.6-10.7-12.7c-1.2-1.4-1.3-2.7 .2-3.9l1.6-1.4c.7-.6 1.4-.8 2.1-.8 .7 .1 1.4 .4 2 1.2 3.5 4.1 9.7 11.6 18.7 22.3 4.9-5.8 11.1-13.2 18.7-22.3 .6-.7 1.2-1.1 1.9-1.2zM271 389.9c1.9 0 2.7 1.1 2.7 2.9l0 13.8 11.9 0c1.8 0 2.9 1.1 2.9 2.9l0 .8c0 1.8-1.1 2.7-2.9 2.7l-11.9 0 0 29.1c0 13.5 8.2 15.1 12.7 15.3 2.4 .3 3.2 .8 3.2 2.9l0 1.6c0 1.8-.8 2.6-3.2 2.6-12.7 0-20.3-7.7-20.3-21.4l0-50.2c0-1.8 1.1-2.9 2.9-2.9l2.1 0zM68.8 381.7c1.1 0 1.9 .4 2.3 1.1 .2 .2 .3 .3 .5 .5l41.8 64.9 0-63.7c0-1.8 1.1-2.9 2.9-2.9l2.1 0c1.8 0 2.6 1.1 2.6 2.9l0 76.7c0 1.8-.8 2.9-2.6 2.9l-2.1 0c-.4 0-.6-.1-.9-.2-.1 0-.2 0-.3 0-.1 0-.2-.1-.3-.2-.2-.1-.4-.2-.6-.3-.1-.1-.1-.1-.2-.2-.2-.2-.4-.4-.6-.7l-41.8-64.9 0 63.7c0 1.8-1 2.9-2.9 2.9l-2.1 0c-1.8 0-2.7-1-2.7-2.9l0-76.7c0-1.8 .8-2.9 2.7-2.9l2.1 0zm348.4 30.1c-12.4 0-22.7 10-22.7 23 .3 13.5 10.3 23.8 22.7 23.8s22.5-10 22.5-23.8c0-13.2-10.1-23-22.5-23zm132.4 0c-10.3 0-18.7 8.5-18.7 23.2 .3 14.3 7.7 23.5 18.5 23.5 9.8 0 18.8-6.9 18.8-23.5 0-11.9-6.1-23.2-18.5-23.2zm-386.2-.5c-9.8 0-18.2 6.4-20.1 18.2l36.5 0c-.5-12.2-7.9-18.2-16.4-18.2zM320.5 46.4c65.8 0 121.8 44.3 139.7 104.5 15.4-31.6 47.8-53.6 85.1-53.6 52 0 94.7 42.7 94.7 94.7s-42.8 94.7-94.7 94.7c-37.3 0-69.7-22-85.1-53.6-17.9 60.2-73.8 104.6-139.7 104.6-66.3 0-122.6-45-140-105.9-15.1 32.3-48 55-85.8 55-52 0-94.7-42.8-94.7-94.7S42.7 97.3 94.7 97.3c37.8 0 70.6 22.6 85.8 55 17.4-60.9 73.7-105.9 140-105.9zm0 55.6a90.1 90.1 0 1 0 0 180.2 90.1 90.1 0 1 0 0-180.2zM94.7 153a39.1 39.1 0 1 0 .1 78.3 39.1 39.1 0 1 0 -.1-78.3zm450.5 0a39.1 39.1 0 1 0 0 78.3 39.1 39.1 0 1 0 0-78.3z"]
}, Dp = {
  icon: [448, 512, [], "f3ca", "M0 32l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6zM0 265.4l214.6 0 0 214.6-214.6 0 0-214.6zm233.4 0l214.6 0 0 214.6-214.6 0 0-214.6z"]
}, Ip = {
  icon: [448, 512, [], "f41f", "M356.9 64.3l-76.9 0-56 88.6-48-88.6-176 0 224 383.7 224-383.7-91.1 0zM55.7 96.3l53.8 0 114.5 198.2 114.4-198.2 53.8 0-168.2 288.2-168.3-288.2z"]
}, Rp = {
  icon: [512, 512, [61810], "f171", "M22.2 32c-2.1 0-4.2 .4-6.1 1.1s-3.7 1.9-5.2 3.4-2.7 3.2-3.5 5.1-1.3 4-1.3 6.1c0 .9 .1 1.9 .2 2.8L74.1 462.7c.8 5.1 3.4 9.7 7.3 13s8.8 5.2 14 5.2l325.7 0c3.8 .1 7.5-1.3 10.5-3.7s4.9-5.9 5.5-9.7L505 50.7c.7-4.2-.3-8.4-2.8-11.9s-6.2-5.7-10.4-6.4c-.9-.1-1.9-.2-2.8-.2L22.2 32zM308.1 329.8l-104 0-28.1-147 157.3 0-25.2 147z"]
}, Np = {
  icon: [512, 512, [], "f09b", "M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"]
}, Bp = {
  icon: [448, 512, [], "f7bb", "M392.5 232.5l-3.7-6.5c.1-46.4-21.4-65.3-46.5-79.7 7.6-2 15.4-3.6 17.6-13.2 13.1-3.3 15.8-9.4 17.1-15.8 3.4-2.3 14.8-8.7 13.6-19.7 6.4-4.4 10-10.1 8.1-18.1 6.9-7.5 8.7-13.7 5.8-19.4 8.3-10.3 4.6-15.6 1.1-20.9 6.2-11.2 .7-23.2-16.6-21.2-6.9-10.1-21.9-7.8-24.2-7.8-2.6-3.2-6-6-16.5-4.7-6.8-6.1-14.4-5-22.3-2.1-9.3-7.3-15.5-1.4-22.6 .8-11.3-3.6-13.9 1.3-19.4 3.4-12.3-2.6-16.1 3-22 8.9l-6.9-.1c-18.6 10.8-27.8 32.8-31.1 44.1-3.3-11.3-12.5-33.3-31.1-44.1l-6.9 .1c-5.9-5.9-9.7-11.5-22-8.9-5.6-2-8.1-7-19.4-3.4-4.6-1.4-8.9-4.4-13.9-4.3-2.6 .1-5.5 1-8.7 3.5-7.9-3-15.5-4-22.3 2.1-10.5-1.3-14 1.4-16.5 4.7-2.3 0-17.3-2.3-24.2 7.8-17.3-2-22.7 10-16.5 21.2-3.5 5.4-7.2 10.7 1.1 20.9-2.9 5.7-1.1 11.9 5.8 19.4-1.8 8 1.8 13.7 8.1 18.1-1.2 11 10.2 17.4 13.6 19.7 1.3 6.4 4 12.4 17.1 15.8 2.2 9.5 10 11.2 17.6 13.2-25.1 14.4-46.6 33.3-46.5 79.7l-3.7 6.5c-28.8 17.2-54.7 72.7-14.2 117.7 2.6 14.1 7.1 24.2 11 35.4 5.9 45.2 44.5 66.3 54.6 68.8 14.9 11.2 30.8 21.8 52.2 29.2 20.3 20.6 42.3 28.4 64.3 28.4l1 0c22.1 0 44-7.8 64.2-28.4 21.5-7.4 37.3-18 52.2-29.2 10.2-2.5 48.7-23.6 54.6-68.8 3.9-11.2 8.4-21.3 11-35.4 40.6-45.1 14.7-100.5-14-117.7zm-22.2-8c-1.5 18.7-98.9-65.1-82.1-67.9 45.7-7.5 83.6 19.2 82.1 67.9zm-43 93.1c-24.5 15.8-59.8 5.6-78.8-22.8s-14.6-64.2 9.9-80 59.8-5.6 78.8 22.8 14.6 64.2-9.9 80zM259.4 29.3c.8 4.2 1.8 6.8 2.9 7.6 5.4-5.8 9.8-11.7 16.8-17.3 0 3.3-1.7 6.8 2.5 9.4 3.7-5 8.8-9.5 15.5-13.3-3.2 5.6-.6 7.3 1.2 9.6 5.1-4.4 10-8.8 19.4-12.3-2.6 3.1-6.2 6.2-2.4 9.8 5.3-3.3 10.6-6.6 23.1-8.9-2.8 3.1-8.7 6.3-5.1 9.4 6.6-2.5 14-4.4 22.1-5.4-3.9 3.2-7.1 6.3-3.9 8.8 7.1-2.2 16.9-5.1 26.4-2.6l-6 6.1c-.7 .8 14.1 .6 23.9 .8-3.6 5-7.2 9.7-9.3 18.2 1 1 5.8 .4 10.4 0-4.7 9.9-12.8 12.3-14.7 16.6 2.9 2.2 6.8 1.6 11.2 .1-3.4 6.9-10.4 11.7-16 17.3 1.4 1 3.9 1.6 9.7 .9-5.2 5.5-11.4 10.5-18.8 15 1.3 1.5 5.8 1.5 10 1.6-6.7 6.5-15.3 9.9-23.4 14.2 4 2.7 6.9 2.1 10 2.1-5.7 4.7-15.4 7.1-24.4 10 1.7 2.7 3.4 3.4 7.1 4.1-9.5 5.3-23.2 2.9-27 5.6 .9 2.7 3.6 4.4 6.7 5.8-15.4 .9-57.3-.6-65.4-32.3 15.7-17.3 44.4-37.5 93.7-62.6-38.4 12.8-73 30-102 53.5-34.3-15.9-10.8-55.9 5.8-71.8zM225 143.9c24.2-.3 54.1 17.8 54 34.7-.1 15-21 27.1-53.8 26.9-32.1-.4-53.7-15.2-53.6-29.8 0-11.9 26.2-32.5 53.4-31.8zM102 131.1c3.7-.7 5.4-1.5 7.1-4.1-9-2.8-18.7-5.3-24.4-10 3.1 0 6 .7 10-2.1-8.1-4.3-16.7-7.7-23.4-14.2 4.2-.1 8.7 0 10-1.6-7.4-4.5-13.6-9.5-18.8-15 5.8 .7 8.3 .1 9.7-.9-5.6-5.6-12.7-10.4-16-17.3 4.3 1.5 8.3 2 11.2-.1-1.9-4.2-10-6.7-14.7-16.6 4.6 .4 9.4 1 10.4 0-2.1-8.5-5.8-13.3-9.3-18.2 9.8-.1 24.6 0 23.9-.8l-6-6.1c9.5-2.5 19.3 .4 26.4 2.6 3.2-2.5-.1-5.6-3.9-8.8 8.1 1.1 15.4 2.9 22.1 5.4 3.5-3.1-2.3-6.3-5.1-9.4 12.5 2.3 17.8 5.6 23.1 8.9 3.8-3.6 .2-6.7-2.4-9.8 9.4 3.4 14.3 7.9 19.4 12.3 1.7-2.3 4.4-4 1.2-9.6 6.7 3.8 11.8 8.3 15.5 13.3 4.1-2.6 2.5-6.2 2.5-9.4 7 5.6 11.4 11.5 16.8 17.3 1.1-.8 2-3.4 2.9-7.6 16.6 15.9 40.1 55.9 6 71.8-29-23.5-63.6-40.7-102-53.5 49.3 25 78 45.3 93.7 62.6-8 31.8-50 33.2-65.4 32.3 3.1-1.4 5.8-3.2 6.7-5.8-4-2.8-17.6-.4-27.2-5.6zm60.1 24.1c16.8 2.8-80.6 86.5-82.1 67.9-1.5-48.7 36.5-75.5 82.1-67.9zM58.7 342c-23.7-18.8-31.3-73.7 12.6-98.3 26.5-7 9 107.8-12.6 98.3zm91 98.2c-13.3 7.9-45.8 4.7-68.8-27.9-15.5-27.4-13.5-55.2-2.6-63.4 16.3-9.8 41.5 3.4 60.9 25.6 16.9 20 24.6 55.3 10.5 65.7zM123.3 320.5c-24.5-15.8-28.9-51.6-9.9-80s54.3-38.6 78.8-22.8 28.9 51.6 9.9 80c-19.1 28.4-54.4 38.6-78.8 22.8zM225.5 496c-29.4 1.2-58.2-23.7-57.8-32.3-.4-12.7 35.8-22.6 59.3-22 23.7-1 55.6 7.5 55.7 18.9 .5 11-28.8 35.9-57.2 35.4zm58.9-124.9c.2 29.7-26.2 53.8-58.8 54s-59.2-23.8-59.4-53.4l0-.6c-.2-29.7 26.2-53.8 58.8-54s59.2 23.8 59.4 53.4l0 .6zm82.2 42.7c-25.3 34.6-59.6 35.9-72.3 26.3-13.3-12.4-3.2-50.9 15.1-72 20.9-23.3 43.3-38.5 58.9-26.6 10.5 10.3 16.7 49.1-1.7 72.3zm22.9-73.2c-21.5 9.4-39-105.3-12.6-98.3 43.9 24.7 36.3 79.6 12.6 98.3z"]
}, Vp = {
  icon: [512, 512, [], "f296", "M504 204.6l-.7-1.8-69.7-181.8c-1.4-3.6-3.9-6.6-7.2-8.6-2.4-1.6-5.1-2.5-8-2.8s-5.7 .1-8.4 1.1-5.1 2.7-7.1 4.8c-1.9 2.1-3.3 4.7-4.1 7.4l-47 144-190.5 0-47.1-144c-.8-2.8-2.2-5.3-4.1-7.4-2-2.1-4.4-3.7-7.1-4.8-2.6-1-5.5-1.4-8.4-1.1s-5.6 1.2-8 2.8c-3.2 2-5.8 5.1-7.2 8.6L9.8 202.8 9 204.6c-10 26.2-11.3 55-3.5 82 7.7 26.9 24 50.7 46.4 67.6l.3 .2 .6 .4 106 79.5c38.5 29.1 66.7 50.3 84.6 63.9 3.7 1.9 8.3 4.3 13 4.3s9.3-2.4 13-4.3c17.9-13.5 46.1-34.9 84.6-63.9l106.7-79.9 .3-.3c22.4-16.9 38.7-40.6 45.6-67.5 8.6-27 7.4-55.8-2.6-82z"]
}, qp = {
  icon: [640, 512, [], "f429", "M165 144.7l-43.3 9.2-.2 142.4c0 26.3 19.8 43.3 46.1 43.3 14.6 0 25.3-2.7 31.2-5.9l0-33.8c-5.7 2.3-33.7 10.5-33.7-15.7l0-63.2 33.7 0 0-37.8-33.7 0-.1-38.5zm89.1 51.6l-2.7-13.1-38.4 0 0 153.2 44.3 0 0-103.1c10.5-13.8 28.2-11.1 33.9-9.3l0-40.8c-6-2.1-26.7-6-37.1 13.1zM346.4 124l-44.6 9.5 0 36.2 44.6-9.5 0-36.2zM44.9 228.3c0-6.9 5.8-9.6 15.1-9.7 13.5 0 30.7 4.1 44.2 11.4l0-41.8c-14.7-5.8-29.4-8.1-44.1-8.1-36 0-60 18.8-60 50.2 0 49.2 67.5 41.2 67.5 62.4 0 8.2-7.1 10.9-17 10.9-14.7 0-33.7-6.1-48.6-14.2l0 40c16.5 7.1 33.2 10.1 48.5 10.1 36.9 0 62.3-15.8 62.3-47.8 0-52.9-67.9-43.4-67.9-63.4zM640 261.6c0-45.5-22-81.4-64.2-81.4s-67.9 35.9-67.9 81.1c0 53.5 30.3 78.2 73.5 78.2 21.2 0 37.1-4.8 49.2-11.5l0-33.4c-12.1 6.1-26 9.8-43.6 9.8-17.3 0-32.5-6.1-34.5-26.9l86.9 0c.2-2.3 .6-11.6 .6-15.9zm-87.9-16.8c0-20 12.3-28.4 23.4-28.4 10.9 0 22.5 8.4 22.5 28.4l-45.9 0zM439.2 180.2c-17.4 0-28.6 8.2-34.8 13.9l-2.3-11-39.1 0 0 204.8 44.4-9.4 .1-50.2c6.4 4.7 15.9 11.2 31.4 11.2 31.8 0 60.8-23.2 60.8-79.6 .1-51.6-29.3-79.7-60.5-79.7zM428.6 302.7c-10.4 0-16.6-3.8-20.9-8.4l-.3-66c4.6-5.1 11-8.8 21.2-8.8 16.2 0 27.4 18.2 27.4 41.4 .1 23.9-10.9 41.8-27.4 41.8zM301.9 336.4l44.6 0 0-153.2-44.6 0 0 153.2z"]
}, Fp = {
  icon: [448, 512, [], "f3b6", "M455.4 425c-1.4-11.2-19-23.1-28.2-31.9-5.1-5-29-23.1-30.4-29.9-1.4-6.6 9.7-21.5 13.3-28.9 5.1-10.7 8.8-23.7 11.3-32.6 18.8-66.1 20.7-156.9-6.2-211.2-10.2-20.6-38.6-49-56.4-62.5-42-31.7-119.6-35.3-170.1-16.6-14.1 5.2-27.8 9.8-40.1 17.1-33.1 19.4-68.3 32.5-78.1 71.6-24.2 10.8-31.5 41.8-30.3 77.8 .2 7 4.1 15.8 2.7 22.4-.7 3.3-5.2 7.6-6.1 9.8-11.6 27.7-2.3 64 11.1 83.7 8.1 11.9 21.5 22.4 39.2 25.2 .7 10.6 3.3 19.7 8.2 30.4 3.1 6.8 14.7 19 10.4 27.7-2.2 4.4-21 13.8-27.3 17.6-21.1 12.5-36.4 20.3-55.9 34.3-12.6 9-32.3 10.2-29.2 31.1 2.1 14.1 10.1 31.6 14.7 45.8 .7 2 1.4 4.1 2.1 6l422 0c4.9-15.3 9.7-30.9 14.6-47.2 3.4-11.4 10.2-27.8 8.7-39.7zM174.2 33.7c1.8-.5 3.4 .7 4.9 2.4-.2 5.2-5.4 5.1-8.9 6.8-5.4 6.7-13.4 9.8-20 17.2-6.8 7.5-14.4 27.7-23.4 30-4.5 1.1-9.7-.8-13.6-.5-10.4 .7-17.7 6-28.3 7.5 13.6-29.9 56.1-54 89.3-63.4zM69.4 127.3c13.5-14.9 32.1-24.1 54.8-25.9 11.7 29.7-8.4 65-.9 97.6 2.3 9.9 10.2 25.4-2.4 25.7 .3-28.3-34.8-46.3-61.3-29.6-1.8-21.5-4.9-51.7 9.8-67.8zm36.7 200.2c-1-4.1-2.7-12.9-2.3-15.1 1.6-8.7 17.1-12.5 11-24.7-11.3-.1-13.8 10.2-24.1 11.3-26.7 2.6-45.6-35.4-44.4-58.4 1-19.5 17.6-38.2 40.1-35.8 16 1.8 21.4 19.2 24.5 34.7 9.2 .5 22.5-.4 26.9-7.6-.6-17.5-8.8-31.6-8.2-47.7 1-30.3 17.5-57.6 4.8-87.4 13.6-30.9 53.5-55.3 83.1-70 36.6-18.3 94.9-3.7 129.3 15.8 19.7 11.1 34.4 32.7 48.3 50.7-19.5-5.8-36.1 4.2-33.1 20.3 16.3-14.9 44.2-.2 52.5 16.4 7.9 15.8 7.8 39.3 9 62.8 2.9 57-10.4 115.9-39.1 157.1-7.7 11-14.1 23-24.9 30.6-26 18.2-65.4 34.7-99.2 23.4-44.7-15-65-44.8-89.5-78.8 .7 18.7 13.8 34.1 26.8 48.4 11.3 12.5 25 26.6 39.7 32.4-12.3-2.9-31.1-3.8-36.2 7.2-28.6-1.9-55.1-4.8-68.7-24.2-10.6-15.4-21.4-41.4-26.3-61.4zm222 124.1c4.1-3 11.1-2.9 17.4-3.6-5.4-2.7-13-3.7-19.3-2.2-.1-4.2-2-6.8-3.2-10.2 10.6-3.8 35.5-28.5 49.6-20.3 6.7 3.9 9.5 26.2 10.1 37 .4 9-.8 18-4.5 22.8-18.8-.6-35.8-2.8-50.7-7 .9-6.1-1-12.1 .6-16.5zm-17.2-20c-16.8 .8-26-1.2-38.3-10.8 .2-.8 1.4-.5 1.5-1.4 18 8 40.8-3.3 59-4.9-7.9 5.1-14.6 11.6-22.2 17.1zm-12.1 33.2c-1.6-9.4-3.5-12-2.8-20.2 25-16.6 29.7 28.6 2.8 20.2zM194.3 438.6c-11.6-.7-48.1-14-38.5-23.7 9.4 6.5 27.5 4.9 41.3 7.3 .8 4.4-2.8 10.2-2.8 16.4zM26 497.1c-4.3-12.7-9.2-25.1-14.8-36.9 30.8-23.8 65.3-48.9 102.2-63.5 2.8-1.1 23.2 25.4 26.2 27.6 16.5 11.7 37 21 56.2 30.2 1.2 8.8 3.9 20.2 8.7 35.5 .7 2.3 1.4 4.7 2.2 7.2l-180.7 0 0-.1zm240.6 5.7l-.8 0c.3-.2 .5-.4 .8-.5l0 .5zm7.5-5.7c2.1-1.4 4.3-2.8 6.4-4.3 1.1 1.4 2.2 2.8 3.2 4.3l-9.6 0zm15.1-24.7c-10.8 7.3-20.6 18.3-33.3 25.2-6 3.3-27 11.7-33.4 10.2-3.6-.8-3.9-5.3-5.4-9.5-3.1-9-10.1-23.4-10.8-37-.8-17.2-2.5-46 16-42.4 14.9 2.9 32.3 9.7 43.9 16.1 7.1 3.9 11.1 8.6 21.9 9.5-.1 1.4-.1 2.8-.2 4.3-5.9 3.9-15.3 3.8-21.8 7.1 9.5 .4 17 2.7 23.5 5.9-.1 3.4-.3 7-.4 10.6zm53.4 24.7l-14 0c-.1-3.2-2.8-5.8-6.1-5.8s-5.9 2.6-6.1 5.8l-17.4 0c-2.8-4.4-5.7-8.6-8.9-12.5 2.1-2.2 4-4.7 6-6.9 9 3.7 14.8-4.9 21.7-4.2 7.9 .8 14.2 11.7 25.4 11l-.6 12.6zm8.7 0c.2-4 .4-7.8 .6-11.5 15.6-7.3 29 1.3 35.7 11.5l-36.3 0zm83.4-37c-2.3 11.2-5.8 24-9.9 37.1-.2-.1-.4-.1-.6-.1l-27.9 0c.6-1.1 1.2-2.2 1.9-3.3-2.6-6.1-9-8.7-10.9-15.5 12.1-22.7 6.5-93.4-24.2-78.5 4.3-6.3 15.6-11.5 20.8-19.3 13 10.4 20.8 20.3 33.2 31.4 6.8 6 20 13.3 21.4 23.1 .8 5.5-2.6 18.9-3.8 25.1zM190.5 130.5c5.4-14.9 27.2-34.7 45-32 7.7 1.2 18 8.2 12.2 17.7-30.2-7-45.2 12.6-54.4 33.1-8.1-2-4.9-13.1-2.8-18.8zm184.1 63.1c8.2-3.6 22.4-.7 29.6-5.3-4.2-11.5-10.3-21.4-9.3-37.7 .5 0 1 0 1.4 .1 6.8 14.2 12.7 29.2 21.4 41.7-5.7 13.5-43.6 25.4-43.1 1.2zm-96.8 2.7c-6.8-10.9-19-32.5-14.5-45.3 6.5 11.9 8.6 24.4 17.8 33.3 4.1 4 12.2 9 8.2 20.2-.9 2.7-7.8 8.6-11.7 9.7-14.4 4.3-47.9 .9-36.6-17.1 11.9 .7 27.9 7.8 36.8-.8zm27.3 70c3.8 6.6 1.4 18.7 12.1 20.6 20.2 3.4 43.6-12.3 58.1-17.8 9-15.2-.8-20.7-8.9-30.5-16.6-20-38.8-44.8-38-74.7 6.7-4.9 7.3 7.4 8.2 9.7 8.7 20.3 30.4 46.2 46.3 63.5 3.9 4.3 10.3 8.4 11 11.2 2.1 8.2-5.4 18-4.5 23.5-21.7 13.9-45.8 29.1-81.4 25.6-7.4-6.7-10.3-21.4-2.9-31.1zm-201.3-9.2c-6.8-3.9-8.4-21-16.4-21.4-11.4-.7-9.3 22.2-9.3 35.5-7.8-7.1-9.2-29.1-3.5-40.3-6.6-3.2-9.5 3.6-13.1 5.9 4.7-34.1 49.8-15.8 42.3 20.3zm299.6 28.8c-10.1 19.2-24.4 40.4-54 41-.6-6.2-1.1-15.6 0-19.4 22.7-2.2 36.6-13.7 54-21.6zM261.5 298.3c18.9 9.9 53.6 11 79.3 10.2 1.4 5.6 1.3 12.6 1.4 19.4-33 1.8-72-6.4-80.7-29.6zM353.7 345c-1.7 4.3-5.3 9.3-9.8 11.1-12.1 4.9-45.6 8.7-62.4-.3-10.7-5.7-17.5-18.5-23.4-26-2.8-3.6-16.9-12.9-.2-12.9 13.1 32.7 58 29 95.8 28.1z"]
}, Hp = {
  icon: [512, 512, [], "f391", "M87 481.8l73.7 0 0-73.6-73.7 0 0 73.6zM25.4 346.6l0 61.6 61.6 0 0-61.6-61.6 0zM491.6 176.9C468.6 102.7 409.2 43.6 335 20.3 164.9-32.8 8 93.7 8 255.9l95.8 0c0-101.8 101-180.5 208.1-141.7 39.7 14.3 71.5 46.1 85.8 85.7 39.1 107-39.7 207.8-141.4 208l0 .3-.3 0 0 95.8c162.6 0 288.8-156.8 235.6-327.1zm-235.3 231l0-95.3-95.6 0 0 95.6 95.3 0 0-.3 .3 0z"]
}, Up = {
  icon: [512, 512, [], "f268", "M0 256c0-46.6 12.5-90.4 34.3-128.9L144.1 318.3c21.9 39.2 63.8 65.7 111.9 65.7 14.3 0 27.1-2.3 40.8-6.6L220.5 509.6C95.9 492.3 0 385.3 0 256zm365.1 65.6c12.3-19.2 18.9-42.5 18.9-65.6 0-38.2-16.8-72.5-43.3-96l152.7 0c12 29.6 18.6 62.1 18.6 96 0 141.4-114.6 255.1-256 256L365.1 321.6zM477.8 128L256 128c-62.9 0-113.7 44.1-125.5 102.7L54.2 98.5C101 38.5 174 0 256 0 350.8 0 433.5 51.5 477.8 128zM344 256a88 88 0 1 1 -176 0 88 88 0 1 1 176 0z"]
}, Kp = {
  icon: [384, 512, [], "f179", "M319.1 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7-55.8 .9-115.1 44.5-115.1 133.2 0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zM262.5 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"]
}, Wp = {
  icon: [448, 512, [], "e60b", "M380.4 245.6c3-7.6 5.5-14 5.2-24.4l-4.3 9c4.4-13.2 4-27.1 3.6-40.4-.2-6-.3-11.8 0-17.4l-1.8-.5c-1.5-45.2-40.6-93.1-75.3-109.4-30-13.8-76.1-16.2-97.3-5.8 1.3-1.1 4.2-2 6.8-2.7l.3-.1c3.3-1 6-1.7 4-2.9-19.2 1.9-24.9 5.5-31.1 9.4l-.1 0c-4.6 2.9-9.5 6-20.3 8.7-3.5 3.4 1.7 2 5.8 .9s7.2-1.9-.1 2.4c-3.5 1-6.6 1.3-9.6 1.6l-.1 0c-8.3 .8-15.8 1.6-30.7 17 .8 1.3 3.4-.2 5.3-1.3l.1-.1c2.3-1.4 3.4-2-1.7 4.4-19.1-2.4-60.3 43.7-69.1 59l4.6 .8c-3.2 8-6.8 14.8-10 20.8-4.3 8.1-7.9 14.9-8.7 21.3-.3 5.1-1 11-1.7 17.3-.1 1-.2 2-.3 3l-.1 .6c-3 27.3-6.7 60.8 3.9 73l-1.3 13c.6 1.2 1.1 2.3 1.6 3.5 .2 .4 .4 .8 .5 1.1 1 2.1 2 4.2 3.3 6.2l-3 .2c7 22.1 10.8 22.5 15.1 22.9 4.4 .4 9.3 .9 18.7 24.2-2.7-.9-5.5-1.9-9.4-7.2-.5 4.1 5.8 16.3 13.1 25.8l-3.1 3.6c2.1 3.7 4.8 6.2 7.6 8.8 1 .9 2.1 1.9 3.1 2.9-11.9-6.5 3.2 13.7 11.9 25.2 .8 1.1 1.5 2 2.2 2.9 1.4 1.9 2.5 3.4 2.9 4.1l2.4-4.2c-.3 6.1 4.3 13.9 13.1 24.7l7.3-.3c3 6 14 16.7 20.7 17.2l-4.4 5.8c8.1 2.6 10.3 4.3 12.7 6.2 2.6 2.1 5.4 4.3 16.1 8.1l-4.2-7.4c3.5 3 6.2 5.9 8.8 8.7l.1 .1c5.2 5.6 9.9 10.6 19.7 15.3 10.7 3.7 16.6 4.7 22.7 5.8 .3 0 .6 .1 .9 .1 5.4 .8 11.2 1.8 20.8 4.5-1.1-.1-2.2-.1-3.3-.1-2.3-.1-4.7-.1-7-.1-14.4-.2-29.2-.4-42.7-5.2-96.6-25.7-184.9-139-178.4-255.6-.6-9.9-.3-20.9 0-30.7 .4-13.5 .7-24.8-1.6-28.3l1-3.1c5.3-17.4 11.7-38.2 23.8-62.8l-.1-.2 0-.1c.4 .4 3.4 3.4 8.8-5.8 .8-1.8 1.6-3.7 2.4-5.6 .5-1.1 .9-2.2 1.4-3.2 2.5-6.1 5.1-12.3 8.4-17.9l2.6-.6c1.7-10.1 17-23.8 29.8-35.2l1.1-1c5.7-5.1 10.7-9.7 13.6-13.1l.7 4.4c17-15.9 44.6-27.5 65.6-36.4l.5-.2c4.8-2 9.3-3.9 13.3-5.7-3.4 3.8 2.2 2.7 10 1 4.8-1 10.4-2.1 15.3-2.4l-3.9 2.1c-2.7 1.4-5.4 2.8-8 4.6 8.1-2 11.7-1.4 15.7-.8l.3 0c3.5 .6 7.3 1.2 14.6 .2-5.6 .8-12.3 3-11.2 3.8 7.9 .9 12.8-.1 17.2-1l.2 0c5.5-1.1 10.3-2 19.3 .9l-1-4.8c7.3 2.6 12.7 4.3 17.5 5.8l.5 .1c10 3 17.6 5.3 34.2 14.1 3.2 .2 5.3-.5 7.4-1.2l.1 0c3.6-1.1 7-2.1 15.2 1.2 .3 .5 .5 1 .7 1.4 .1 .2 .2 .5 .3 .7l0 .1c1 2.6 1.8 4.6 14.6 12.1 1.7-.7-2.7-4.7-6.4-8.2l-.1-.1c-.2-.1-.3-.3-.5-.4 32.2 17.3 67.3 54.1 78 93.5-6-11.1-5.2-5.5-4.3 .5 .6 4 1.2 8.1-.2 7.5 4.5 12.1 8.1 24.5 10.4 37.4l-.8-2.9-.1-.3c-3.3-11.9-9.6-34.3-19.9-49.3-.4 4.3-2.8 3.9-5.2 3.5l-.1 0c-3.3-.6-6.2-1.1-1.9 12.6 2.6 3.8 3.1 2.4 3.5 1.1 .5-1.5 .9-2.7 4.7 5.2 .1 4.1 1 8.2 2.1 12.7l.1 .6c.1 .3 .1 .5 .2 .8l.1 .6c.6 2.6 1.3 5.4 1.8 8.4-1.1-.2-2.3-2.2-3.4-4.2-1.4-2.4-2.8-4.7-3.7-3.2 2.4 11.5 6.5 17.4 8 18.3-.3 .6-.6 .7-1.1 .7-.8 0-1.8 .1-1.9 5.3 .7 13.7 3.3 12.5 5.3 11.6 .6-.3 1.2-.6 1.7-.4-.6 2.5-1.6 5.1-2.7 7.9-2.8 7.1-6 15.4-3.4 26.1-.8-3-2-6-3.1-8.9l-.1-.4c-.2-.5-.4-1-.6-1.5-.3-.8-.6-1.6-.9-2.3-.6 4.4-.3 7.7-.1 10.6l0 .7c.4 5.3 .7 10-3 19.9 4.3-14.2 3.8-26.9-.2-20.8 1 10.9-3.7 20.4-8 28.9l-.1 .2c-3.6 7.1-6.8 13.5-5.9 19.3l-5.2-7.1c-7.5 10.9-7 13.3-6.5 15.5l0 .1c.5 1.9 1 3.8-3.4 10.8 1.7-2.9 1.3-3.6 1-4.2-.4-.8-.7-1.5 1.7-5.1-1.6 .1-5.5 3.9-10.1 8.5-3.9 3.9-8.5 8.4-12.8 11.8-37.5 30.1-82.3 34-125.6 17.8 .2-1-.2-2.1-3.1-4.1-36.8-28.2-58.5-52.1-50.9-107.5 2.1-1.6 3.6-5.8 5.3-10.8l.2-.4 .1-.3 0-.1c2.9-8.4 6.5-18.8 14.3-23.8 7.8-17.3 31.3-33.3 56.4-33.7 25.6-1.4 47.2 13.7 58.1 27.9-19.8-18.4-52.1-24-79.7-10.4-28.2 12.7-45 43.8-42.5 74.7 .3-.4 .6-.6 .9-.8l.2-.2c.6-.5 1.1-.9 1.4-3.3-.9 60.2 64.8 104.3 112.1 82l.6 1.3c12.7-3.5 15.9-6.5 20.3-10.7l.1-.1c2.2-2.1 4.7-4.5 8.9-7.3-.3 .7-1.3 1.7-2.4 2.7-2.2 2.1-4.6 4.5-1.6 4.6 5-1.3 18.5-13.4 28.5-22.3 .6-.5 1.2-1 1.7-1.5 1.5-1.3 2.8-2.5 4-3.6l.3-.3c1.9-4.2 1.6-5.6 1.3-7l0-.1c-.4-1.6-.8-3.3 2.4-9.6l7.3-3.7c.8-2.1 1.5-4.1 2.2-6 .2-.6 .5-1.2 .7-1.8l-.4-.2-.1-.1zM248 334.1c-6-3-13.7-8.9-14.8-11.4l-.4 .3c-.3 .6-.5 1.3-.2 2.2-12.2-5.7-23.4-14.3-32.6-24.9 4.9 7.1 10.1 14.1 17 19.5-6.9-2.3-15.1-11.8-21.6-19.3l-.1-.1c-4.3-5-7.9-9.1-9.7-9.5 19.8 35.5 80.5 62.3 112.3 49-14.7 .5-33.4 .3-49.9-5.8zm79.3-119.7l-.1-.2c-.5-1.5-1.1-3.1-1.7-3.4 1.4-5.8 5.4-10.7 4.4 4.6-1 3.8-1.8 1.5-2.6-1zm-4.2 22.2c-1.3 7.9-5 15.5-10.1 22.5 .2-2-1.2-2.4-2.6-2.8-2.9-.8-5.9-1.6 5.6-16.1-.5 1.9-2.1 4.6-3.7 7.3l-.3 .4c-3.6 5.9-6.7 11 4 4.3l1-1.8c2.6-4.5 5-8.8 6-13.8l.1 0zm-55.6 33.9c7.1 .6 14.1 .6 21-1.1-2.5 2.4-5.2 4.8-8.3 7.2-11.1-1.7-21.2-6-12.7-6.1zm-92.6 11.6c3.6 7.1 6.4 11.5 9 15.7l.1 .2c2.3 3.7 4.4 7.1 6.8 11.7-5.1-4.2-8.7-9.5-12.5-15l-.3-.5c-1.4-2.1-2.8-4.2-4.4-6.2l1.2-5.9 .1 0zm7.5-9.6c1.6 3.3 3.2 6.4 5.7 9.1l2.6 7.7-1.3-2.1c-3.2-5.3-6.3-10.6-8-16.7l1 2zm238.9-41.6c-2.3 17.4-7.7 34.6-16 50.3 7.6-14.9 12.5-30.9 14.8-47.2l1.2-3.1zM35.8 110.6c.4 .8 1.4 .5 2.3 .3 1.9-.5 3.6-.9-.1 7.6-.5 .3-1 .7-1.5 1-1.4 .9-2.8 1.9-3.9 3 1.9-3.8 3.5-7.4 3.2-11.9zM25.5 152.3c-.7 3.7-1.5 7.9-3.4 13.9 .2-1.9 0-3.5-.2-4.9l0-.1c-.4-3.4-.7-6.3 4.3-12.8-.3 1.2-.5 2.5-.7 3.8l0 .1z"]
}, Gp = {
  icon: [576, 512, [], "f16b", "M288.4 116.3l-132 84.3 132 84.3-132 84.3-132.4-85.1 132.3-84.3-132.3-83.5 132.3-84.3 132.1 84.3zM155.6 395.7l132-84.3 132 84.3-132 84.3-132-84.3zM288.4 284.1l132-84.3-132-83.6 131.3-84.2 132.3 84.3-132.3 84.3 132.3 84.2-132.3 84.3-131.3-85z"]
}, Xp = {
  icon: [384, 512, [], "f4e4", "M277.8 312.9c9.8-6.7 23.4-12.5 23.4-12.5s-38.7 7-77.2 10.2c-47.1 3.9-97.7 4.7-123.1 1.3-60.1-8 33-30.1 33-30.1s-36.1-2.4-80.6 19c-52.5 25.4 130 37 224.5 12.1zm-85.4-32.1c-19-42.7-83.1-80.2 0-145.8 103.7-81.8 50.5-135 50.5-135 21.5 84.5-75.6 110.1-110.7 162.6-23.9 35.9 11.7 74.4 60.2 118.2zM307 104.6c.1 0-175.2 43.8-91.5 140.2 24.7 28.4-6.5 54-6.5 54s62.7-32.4 33.9-72.9C216 188.1 195.4 169.3 307 104.6zm-6.1 270.5c-.5 1-1.2 1.8-2 2.6 128.3-33.7 81.1-118.9 19.8-97.3-3.3 1.2-6.2 3.4-8.2 6.3 3.6-1.3 7.3-2.3 11-3 31-6.5 75.5 41.5-20.6 91.4zM348 437.4s14.5 11.9-15.9 21.2c-57.9 17.5-240.8 22.8-291.6 .7-18.3-7.9 16-19 26.8-21.3 11.2-2.4 17.7-2 17.7-2-20.3-14.3-131.3 28.1-56.4 40.2 204.2 33.2 372.4-14.9 319.4-38.8zM124.5 396c-78.7 22 47.9 67.4 148.1 24.5-9.8-3.8-19.2-8.4-28.2-13.8-44.7 8.5-65.4 9.1-106 4.5-33.5-3.8-13.9-15.2-13.9-15.2zm179.8 97.2c-78.7 14.8-175.8 13.1-233.3 3.6 0-.1 11.8 9.7 72.4 13.6 92.2 5.9 233.8-3.3 237.1-46.9 0 0-6.4 16.5-76.2 29.7zM260.7 353c-59.2 11.4-93.5 11.1-136.8 6.6-33.5-3.5-11.6-19.7-11.6-19.7-86.8 28.8 48.2 61.4 169.5 25.9-7.8-2.8-15-7.1-21.1-12.8z"]
}, Zp = {
  icon: [576, 512, [], "f3d4", "M288 288l-32 0 0-64 32 0 0 64zM576 160l0 192-288 0 0 32-128 0 0-32-160 0 0-192 576 0zM160 192l-128 0 0 128 64 0 0-96 32 0 0 96 32 0 0-128zm160 0l-128 0 0 160 64 0 0-32 64 0 0-128zm224 0l-192 0 0 128 64 0 0-96 32 0 0 96 32 0 0-96 32 0 0 96 32 0 0-128z"]
}, Yp = {
  icon: [640, 512, [], "f375", "M180.4 203c-.7 22.6 10.6 32.7 10.9 39-.1 1.3-.6 2.5-1.3 3.6s-1.7 2-2.8 2.6l-12.8 9c-1.7 1.2-3.6 1.8-5.6 1.9-.4 0-8.2 1.8-20.5-25.6-7.5 9.4-17 16.9-27.9 22s-22.7 7.7-34.7 7.5c-16.3 .9-60.4-9.2-58.1-56.2-1.6-38.3 34.1-62.1 70.9-60 7.1 0 21.6 .4 47 6.3l0-15.6c2.7-26.5-14.7-47-44.8-43.9-2.4 0-19.4-.5-45.8 10.1-7.4 3.4-8.3 2.8-10.8 2.8-7.4 0-4.4-21.5-2.9-24.2 5.2-6.4 35.9-18.4 65.9-18.2 20.1-1.8 40.1 4.4 55.7 17.3 6.3 7.1 11.2 15.4 14.2 24.4s4.2 18.5 3.5 28l0 69.3zM94 235.4c32.4-.5 46.2-20 49.3-30.5 2.5-10.1 2.1-16.4 2.1-27.4-9.7-2.3-23.6-4.9-39.6-4.9-15.2-1.1-42.8 5.6-41.7 32.3-1.2 16.8 11.1 31.4 30 30.5zm170.9 23.1c-7.9 .7-11.5-4.9-12.7-10.4L202.4 83.4c-1-2.8-1.6-5.6-1.9-8.6-.2-1.2 .1-2.4 .8-3.4s1.8-1.6 3-1.8c.2 0-2.1 0 22.2 0 8.8-.9 11.6 6 12.6 10.4L274.9 220.8 308.1 80c.5-3.2 2.9-11.1 12.8-10.2l17.2 0c2.2-.2 11.1-.5 12.7 10.4L384.1 222.7 421 80.1c.5-2.2 2.7-11.4 12.7-10.4l19.7 0c.9-.1 6.2-.8 5.3 8.6-.4 1.8 3.4-10.7-52.8 169.9-1.1 5.5-4.8 11.1-12.7 10.4l-18.7 0c-10.9 1.2-12.5-9.7-12.7-10.7l-33.2-137.1-32.8 137c-.2 1.1-1.7 11.9-12.7 10.7l-18.3 0 0 0zm273.5 5.6c-5.9 0-33.9-.3-57.4-12.3-2.3-1-4.3-2.6-5.7-4.8s-2.1-4.6-2.1-7.1l0-10.7c0-8.5 6.2-6.9 8.8-5.9 10 4.1 16.5 7.1 28.8 9.6 36.7 7.5 52.8-2.3 56.7-4.5 13.2-7.8 14.2-25.7 5.3-34.9-10.5-8.8-15.5-9.1-53.1-21-4.6-1.3-43.7-13.6-43.8-52.4-.6-28.2 25-56.2 69.5-56 12.7 0 46.4 4.1 55.6 15.6 1.4 2.1 2 4.6 1.9 7l0 10.1c0 4.4-1.6 6.7-4.9 6.7-7.7-.9-21.4-11.2-49.2-10.8-6.9-.4-39.9 .9-38.4 25-.4 19 26.6 26.1 29.7 26.9 36.5 11 48.6 12.8 63.1 29.6 17.1 22.2 7.9 48.3 4.3 55.4-19.1 37.5-68.4 34.4-69.3 34.4zm40.2 104.9c-70 51.7-171.7 79.2-258.5 79.2-117.1 .8-230.3-42.3-317.3-120.7-6.5-5.9-.8-14 7.2-9.5 96.5 55.2 205.7 84.2 316.9 84.1 83-.4 165.1-17.3 241.6-49.5 11.8-5 21.8 7.8 10.1 16.4zm29.2-33.3c-9-11.5-59.3-5.4-81.8-2.7-6.8 .8-7.9-5.1-1.8-9.5 40.1-28.2 105.9-20.1 113.4-10.6 7.5 9.5-2.1 75.4-39.6 106.9-5.8 4.9-11.3 2.3-8.7-4.1 8.4-21.3 27.4-68.5 18.4-80z"]
}, Jp = {
  icon: [512, 512, [], "e858", "M219.8 171.3c3.9 .5 13.1 2.7 12.3 8.5-.8 5.9-9.2 9.1-14.2 8.4-4.7-.7-13.2-6.1-12.3-12.1l.3-2.1c4.2 0 8.3-3.5 13.9-2.7zm168.1-3.4c10.8 2.6-1.1 13.5-6.8 14.3-4.3 .6-12.1-2.2-12.8-7.4-1-7.4 15.7-7.9 19.7-6.9zm-22-140.8c35.7-.3 81.3 9.4 114.3 51.7 7.2 9.2 10 24 9.7 40.9-.8 49.6-26 129.4-70.7 197.4 4.5 2.9 17.6 7.4 51.1 .5 5.6-1.2 12.7-2.2 17.6 1.6 18.2 13.9-19.6 35.1-28.4 39.2-13.2 6.2-34.8 9.5-51.2 8.7-2.1-.2-4.3-.2-6.3-.6-5.1-1.1-7.4-1-8.3-.7-1.1 .3-1.4 2.9-1.6 3.8-2.8 24.9-7.7 64.7-10.7 82-2.8 16.3-7.7 29.3-17.2 39.2-9.5 9.9-22.8 15.7-40.6 19.5-22.3 4.8-37.9-.1-48.7-9.1-10.3-8.7-15.2-20.4-18-27.4-1.8-4.5-3-11.5-4-19.8-2.3-19.8-3.3-50.4-3-83.3-24.6 22.1-55 17.2-68.2 13.9-10.5-2.6-33-16.1-17.5-28.7 11.9-9.7 30.3-5.5 42.2-15 2.4-1.9 11.4-10.6 11.4-13.5-10-.3-19.6-2.9-28.1-7.5-13.5 14.5-26.4 29.5-39.3 44.6-8.3 9.9-17.4 15.8-27.4 16.2-9.9 .4-18.7-4.6-26.1-11.8-7.3-7.1-14.1-17.2-20.4-29-19-35.5-33.2-86.1-42.3-126.4-6-26.7-9.6-49.1-10.1-59-2.2-44.3 8-74.1 26-93.2 17.9-19 42.4-26 66.1-27.4 35.6-2 71 8.5 86.6 13.8l5 1.8c15.9-10.8 36.1-17.4 61.7-17 13.2 .2 25.5 2.2 36.7 4.2 18.6-7.1 39.8-9.5 59.4-9.7zm-96 20.5c-24.7-.4-42.9 6.5-56.6 16.8-.8 .6-1.8 1-2.8 1.2-14.4 11.8-23.9 28-30.3 44.8-7.2 19.1-10 38.5-11.1 51.5 7.6-4.3 17.9-8.7 28.7-11.2 10.5-2.4 22.4-3.2 32.7 .8 10.9 4.2 19 13.3 22.2 28.1 7.5 34.7 6.7 58.2 2.7 75.9-4.8 21-16.8 39.5-21.9 60.4 3.5-.9 7.1-.6 9.8 .1l7.2 2.9c7.7 4.4 12.8 13 14 21.7 2 6 .1 14.3 0 20.6 6.7 16.3 7.2 36.1 6.7 53.3-.7 25-1 40.2 3.2 51.7 2.9 7.9 4.7 16.4 10.4 22.8 2.6 3 6.1 5.5 10.9 6.8 18.5 5.1 44-4.7 56.6-18.2 7.7-8.2 12.3-19.3 13.4-33.9 1.1-13.6 4.2-27.6 6.3-41.1l2.9-8.8c1.7-14.8 3.4-29.6 5-44.4-.4-9.1 .9-16.1 3.9-21.5 3.1-5.7 7.6-8.9 11.8-10.8 1.8-.8 3.9-1.2 5.6-2-1.6-2.4-3.6-4.6-5.3-6.8-8.2-10.4-13.3-22.3-19.7-33.8-8.5-15.2-23.8-42.2-30.1-67.5-4.1-16.4-4.9-34.5 6-47 9.8-11.2 26.9-15.5 51.9-13-3.4-10-11.4-27.5-24.8-44.7-18-23-45.7-45.9-85.7-53.1-7.3-.9-15.2-1.5-23.6-1.7zm-32.2 282c-8 .7-15.5 18.2-21.7 23.1-6.2 4.9-14.5 7.6-30 10.7-4.5 .9-7.7 1.9-9.7 2.8 22.3 15.8 58.3 3.2 72.6-16.8 1.7-2.4 2.1-6 .5-10.2-1.7-4.5-6.4-10.1-11.9-9.6zM117.6 49.2c-21.6 1.2-42 7.5-56.4 22.8-14.4 15.2-24.2 40.6-22.1 82.5 .4 8.5 3.8 30 9.8 56.6 8.9 39.8 23.7 90.3 40.6 122.2 6 11.1 17.4 33 32.8 32.3 4.4-.2 10.1-2.8 17-11 12.6-14.8 25.2-29.5 38.5-43.7-17.9-15.4-28.5-40.3-24.8-67.2 3.4-24.3 .5-48.2 1.2-72.5 .4-11.9 2.3-38.7 12.6-65.8 5.9-15.5 14.5-31.3 27.4-44.2-16.4-5.4-47.1-13.5-76.6-11.9zM405.1 328.9c-3.8 1.1-6.7 2.2-8.7 5.8-1.3 2.4-2.5 6.7-2.2 14.2 4.8 3.9 14.1 3.3 19.8 3.2 13.9-.2 29.9-3.1 39.3-7.5 7.9-3.7 14.7-8.3 19-12.2-38.2 7.7-55.4 2.1-63.2-4.8-1.3 .4-2.9 .9-3.9 1.2zM225.3 164.9c-15.4-5.9-35.4 1.8-48.9 9.4-3.6 2-6.5 4-7.9 5.2 .4 8.8 2.8 36.1-1.4 66.3-5.1 36.6 21.7 66.6 52.5 66.7 5.1-20.8 17-39.2 21.8-60.1 3.5-15.3 4.5-36.6-2.7-69.7-2.3-10.5-7.4-15.4-13.4-17.7zM370.1 42.2c-15.2-.2-28.8 1.7-39.2 3.8 26 11.8 45.6 29.7 59.6 47.6 17.4 22.2 26.3 44.1 29 55 .7 2.7 1.3 5.7 .5 8.4 .6 18.9-4 31.3-4.6 49.2-.4 12.9 2.9 28.1 3.7 44.7 .8 15.7-1 32.5-11.2 49.5 .8 1 1.6 2.1 2.4 3.1 26.8-42.2 46-88.6 56.3-128.5 5.5-21.4 8.4-40.7 8.7-56.1 .2-15.2-2-25.4-5.8-30.4-28.3-36.1-66.8-45.8-99.3-46.2zm35.6 119.5c-25.3-3.2-37.3 1.5-42.8 7.7-6 6.8-6.8 18.5-2.9 34.1 5.7 22.6 20.1 48.6 28.7 64 3.6 6.4 6.4 13.1 10 19.4 5.5-11.7 6.6-23.5 6-35.5-.7-15-4.2-30.3-3.7-45.8l.4-7.4c1.2-14.3 4.1-24.6 4.2-36.5z"]
}, Qp = {
  icon: [640, 512, [], "f395", "M349.9 236.3l-66.1 0 0-59.4 66.1 0 0 59.4zm0-204.3l-66.1 0 0 60.7 66.1 0 0-60.7zm78.2 144.8l-66.1 0 0 59.4 66.1 0 0-59.4zM271.8 104.7l-66.1 0 0 60.1 66.1 0 0-60.1zm78.1 0l-66.1 0 0 60.1 66.1 0 0-60.1zm276.8 100c-14.4-9.7-47.6-13.2-73.1-8.4-3.3-24-16.7-44.9-41.1-63.7l-14-9.3-9.3 14c-18.4 27.8-23.4 73.6-3.7 103.8-8.7 4.7-25.8 11.1-48.4 10.7l-434.7 0c-8.7 50.8 5.8 116.8 44 162.1 37.1 43.9 92.7 66.2 165.4 66.2 157.4 0 273.9-72.5 328.4-204.2 21.4 .4 67.6 .1 91.3-45.2 1.5-2.5 6.6-13.2 8.5-17.1l-13.3-8.9zM115.6 176.8l-66 0 0 59.4 66.1 0 0-59.4-.1 0zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm78.1 0l-66.1 0 0 59.4 66.1 0 0-59.4zm-78.1-72.1l-66.1 0 0 60.1 66.1 0 0-60.1z"]
}, e3 = {
  icon: [448, 512, [], "f841", "M439.6 236.1L244 40.5C238.6 35 231.2 32 223.6 32s-15 3-20.4 8.4l-40.7 40.6 51.5 51.5c27.1-9.1 52.7 16.8 43.4 43.7l49.7 49.7c34.2-11.8 61.2 31 35.5 56.7-26.5 26.5-70.2-2.9-56-37.3l-46.3-46.3 0 121.9c25.3 12.5 22.3 41.8 9.1 55-6.4 6.4-15.2 10.1-24.3 10.1s-17.8-3.6-24.3-10.1c-17.6-17.6-11.1-46.9 11.2-56l0-123c-20.8-8.5-24.6-30.7-18.6-45L142.6 101 8.5 235.1C3 240.6 0 247.9 0 255.5s3 15 8.5 20.4L204.1 471.6c5.4 5.4 12.7 8.4 20.4 8.4s15-3 20.4-8.4L439.6 276.9c5.4-5.4 8.4-12.8 8.4-20.4s-3-15-8.4-20.4z"]
}, t3 = {
  icon: [448, 512, [62447, "slack-hash"], "f198", "M94.1 315.1c0 25.9-21.2 47.1-47.1 47.1S0 341 0 315.1 21.2 268 47.1 268l47.1 0 0 47.1zm23.7 0c0-25.9 21.2-47.1 47.1-47.1S212 289.2 212 315.1l0 117.8c0 25.9-21.2 47.1-47.1 47.1s-47.1-21.2-47.1-47.1l0-117.8zm47.1-189c-25.9 0-47.1-21.2-47.1-47.1S139 32 164.9 32 212 53.2 212 79.1l0 47.1-47.1 0zm0 23.7c25.9 0 47.1 21.2 47.1 47.1S190.8 244 164.9 244L47.1 244C21.2 244 0 222.8 0 196.9s21.2-47.1 47.1-47.1l117.8 0zm189 47.1c0-25.9 21.2-47.1 47.1-47.1S448 171 448 196.9 426.8 244 400.9 244l-47.1 0 0-47.1zm-23.7 0c0 25.9-21.2 47.1-47.1 47.1S236 222.8 236 196.9l0-117.8C236 53.2 257.2 32 283.1 32s47.1 21.2 47.1 47.1l0 117.8zm-47.1 189c25.9 0 47.1 21.2 47.1 47.1S309 480 283.1 480 236 458.8 236 432.9l0-47.1 47.1 0zm0-23.7c-25.9 0-47.1-21.2-47.1-47.1S257.2 268 283.1 268l117.8 0c25.9 0 47.1 21.2 47.1 47.1s-21.2 47.1-47.1 47.1l-117.8 0z"]
}, n3 = {
  icon: [640, 512, [], "f17b", "M131.2 61.9c5.3-.5 10.6 .6 15.3 3s8.6 6.2 11.3 10.8c17 29.5 34.2 58.9 51.2 88.4 3.5-1.4 7-2.7 10.5-3.9 31.3-10.9 64.2-16.6 97.4-16.9 1 0 2.1 0 3.2 0 38.1 0 76.2 7 111.6 21.1L483 75.7c1.8-3.2 4.3-6 7.2-8.2s6.2-3.9 9.8-4.8c3.1-.8 6.4-1.1 9.6-.8 4.2 .4 8.3 1.7 11.9 3.8 4 2.4 7.3 5.7 9.7 9.7 2 3.4 3.3 7.2 3.8 11.2s.1 8-1.2 11.7c-.6 1.9-1.4 3.7-2.4 5.5l-49.7 85.8c19.5 12.2 37.6 26.5 53.9 42.8 12.3 12.2 23.5 25.4 33.5 39.5 8.2 11.5 15.6 23.6 22.2 36.2 17.5 33.6 28.6 70.5 32.7 108.1l-608 0c4.1-37.7 15.2-74.5 32.7-108.1 14.5-27.9 33.4-53.5 55.7-75.7 16.5-16.4 34.7-30.9 54.5-43.1l-49.5-85.4c-3.7-6.4-4.7-14.1-2.8-21.2 1.9-7.1 6.4-13.1 12.7-16.8 3.6-2.2 7.7-3.5 11.9-3.8zm67.3 215.8c-12.2-8.1-30.1-2.5-40.1 12.5s-8.2 33.8 3.9 41.9 30.1 2.5 40.1-12.5 8.2-33.8-3.9-41.9zm283.6 12.5c-10-15-27.9-20.6-40.1-12.5s-13.9 26.9-3.9 41.9c10 15 27.9 20.6 40.1 12.5s13.9-26.9 3.9-41.9z"]
}, o3 = {
  icon: [512, 512, [], "f41b", "M418.2 177.2c-5.4-1.8-10.8-3.5-16.2-5.1 .9-3.7 1.7-7.4 2.5-11.1 12.3-59.6 4.2-107.5-23.1-123.3-26.3-15.1-69.2 .6-112.6 38.4-4.3 3.7-8.5 7.6-12.5 11.5-2.7-2.6-5.5-5.2-8.3-7.7-45.5-40.4-91.1-57.4-118.4-41.5-26.2 15.2-34 60.3-23 116.7 1.1 5.6 2.3 11.1 3.7 16.7-6.4 1.8-12.7 3.8-18.6 5.9-53.4 18.5-91.7 47.7-91.7 77.9 0 31.2 40.8 62.5 96.3 81.5 4.5 1.5 9 3 13.6 4.3-1.5 6-2.8 11.9-4 18-10.5 55.5-2.3 99.5 23.9 114.6 27 15.6 72.4-.4 116.6-39.1 3.5-3.1 7-6.3 10.5-9.7 4.4 4.3 9 8.4 13.6 12.4 42.8 36.8 85.1 51.7 111.2 36.6 27-15.6 35.8-62.9 24.4-120.5-.9-4.4-1.9-8.9-3-13.5 3.2-.9 6.3-1.9 9.4-2.9 57.7-19.1 99.5-50 99.5-81.7 0-30.3-39.4-59.7-93.8-78.4zM282.9 92.3c37.2-32.4 71.9-45.1 87.7-36 16.9 9.7 23.4 48.9 12.8 100.4-.7 3.4-1.4 6.7-2.3 10-22.2-5-44.7-8.6-67.3-10.6-13-18.6-27.2-36.4-42.6-53.1 3.9-3.7 7.7-7.2 11.7-10.7zM167.2 307.5c5.1 8.7 10.3 17.4 15.8 25.9-15.6-1.7-31.1-4.2-46.4-7.5 4.4-14.4 9.9-29.3 16.3-44.5 4.6 8.8 9.3 17.5 14.3 26.1zM136.9 187.2c14.4-3.2 29.7-5.8 45.6-7.8-5.3 8.3-10.5 16.8-15.4 25.4-4.9 8.5-9.7 17.2-14.2 26-6.3-14.9-11.6-29.5-16-43.6zm27.4 68.9c6.6-13.8 13.8-27.3 21.4-40.6s15.8-26.2 24.4-38.9c15-1.1 30.3-1.7 45.9-1.7s31 .6 45.9 1.7c8.5 12.6 16.6 25.5 24.3 38.7s14.9 26.7 21.7 40.4c-6.7 13.8-13.9 27.4-21.6 40.8-7.6 13.3-15.7 26.2-24.2 39-14.9 1.1-30.4 1.6-46.1 1.6s-30.9-.5-45.6-1.4c-8.7-12.7-16.9-25.7-24.6-39s-14.8-26.8-21.5-40.6zm180.6 51.2c5.1-8.8 9.9-17.7 14.6-26.7 6.4 14.5 12 29.2 16.9 44.3-15.5 3.5-31.2 6.2-47 8 5.4-8.4 10.5-17 15.5-25.6zm14.4-76.5c-4.7-8.8-9.5-17.6-14.5-26.2-4.9-8.5-10-16.9-15.3-25.2 16.1 2 31.5 4.7 45.9 8-4.6 14.8-10 29.2-16.1 43.4zM256.2 118.3c10.5 11.4 20.4 23.4 29.6 35.8-19.8-.9-39.7-.9-59.5 0 9.8-12.9 19.9-24.9 29.9-35.8zM140.2 57c16.8-9.8 54.1 4.2 93.4 39 2.5 2.2 5 4.6 7.6 7-15.5 16.7-29.8 34.5-42.9 53.1-22.6 2-45 5.5-67.2 10.4-1.3-5.1-2.4-10.3-3.5-15.5-9.4-48.4-3.2-84.9 12.6-94zM115.7 320.6c-4.2-1.2-8.3-2.5-12.4-3.9-21.3-6.7-45.5-17.3-63-31.2-10.1-7-16.9-17.8-18.8-29.9 0-18.3 31.6-41.7 77.2-57.6 5.7-2 11.5-3.8 17.3-5.5 6.8 21.7 15 43 24.5 63.6-9.6 20.9-17.9 42.5-24.8 64.5zm116.6 98c-16.5 15.1-35.6 27.1-56.4 35.3-11.1 5.3-23.9 5.8-35.3 1.3-15.9-9.2-22.5-44.5-13.5-92 1.1-5.6 2.3-11.2 3.7-16.7 22.4 4.8 45 8.1 67.9 9.8 13.2 18.7 27.7 36.6 43.2 53.4-3.2 3.1-6.4 6.1-9.6 8.9zm24.5-24.3c-10.2-11-20.4-23.2-30.3-36.3 9.6 .4 19.5 .6 29.5 .6 10.3 0 20.4-.2 30.4-.7-9.2 12.7-19.1 24.8-29.6 36.4zm130.7 30c-.9 12.2-6.9 23.6-16.5 31.3-15.9 9.2-49.8-2.8-86.4-34.2-4.2-3.6-8.4-7.5-12.7-11.5 15.3-16.9 29.4-34.8 42.2-53.6 22.9-1.9 45.7-5.4 68.2-10.5 1 4.1 1.9 8.2 2.7 12.2 4.9 21.6 5.7 44.1 2.5 66.3zm18.2-107.5c-2.8 .9-5.6 1.8-8.5 2.6-7-21.8-15.6-43.1-25.5-63.8 9.6-20.4 17.7-41.4 24.5-62.9 5.2 1.5 10.2 3.1 15 4.7 46.6 16 79.3 39.8 79.3 58 0 19.6-34.9 44.9-84.8 61.4zM256 301.8a45.8 45.8 0 1 0 0-91.6 45.8 45.8 0 1 0 0 91.6z"]
}, a3 = {
  icon: [512, 512, [], "f19a", "M61.7 169.4l101.5 278c-71-34.4-119.9-107.2-119.9-191.4 0-30.9 6.6-60.1 18.4-86.6zm337.9 75.9c0-26.3-9.4-44.5-17.5-58.7-10.8-17.5-20.9-32.4-20.9-49.9 0-19.6 14.8-37.8 35.7-37.8 .9 0 1.8 .1 2.8 .2-37.9-34.7-88.3-55.9-143.7-55.9-74.3 0-139.7 38.1-177.8 95.9 5 .2 9.7 .3 13.7 .3 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l77.5 230.4 46.6-139.6-33.1-90.8c-11.5-.7-22.3-2-22.3-2-11.5-.7-10.1-18.2 1.3-17.5 0 0 35.1 2.7 56 2.7 22.2 0 56.7-2.7 56.7-2.7 11.5-.7 12.8 16.2 1.4 17.5 0 0-11.5 1.3-24.3 2l76.9 228.7 21.2-70.9c9-29.4 16-50.5 16-68.7zM259.7 274.6L195.9 460.1c19.1 5.6 39.2 8.7 60.1 8.7 24.8 0 48.5-4.3 70.6-12.1-.6-.9-1.1-1.9-1.5-2.9L259.7 274.6zm183-120.7c.9 6.8 1.4 14 1.4 21.9 0 21.6-4 45.8-16.2 76.2l-65 187.9c63.3-36.9 105.8-105.4 105.8-183.9 0-37-9.4-71.8-26-102.1zM8 256a248 248 0 1 1 496 0 248 248 0 1 1 -496 0zm484.6 0a236.6 236.6 0 1 0 -473.2 0 236.6 236.6 0 1 0 473.2 0z"]
}, s3 = {
  icon: [448, 512, [], "f17c", "M220.9 123.3c1 .5 1.8 1.7 3 1.7 1.1 0 2.8-.4 2.9-1.5 .2-1.4-1.9-2.3-3.2-2.9-1.7-.7-3.9-1-5.5-.1-.4 .2-.8 .7-.6 1.1 .3 1.3 2.3 1.1 3.4 1.7zM199 125c1.2 0 2-1.2 3-1.7 1.1-.6 3.1-.4 3.5-1.6 .2-.4-.2-.9-.6-1.1-1.6-.9-3.8-.6-5.5 .1-1.3 .6-3.4 1.5-3.2 2.9 .1 1 1.8 1.5 2.8 1.4zM420 403.8c-3.6-4-5.3-11.6-7.2-19.7-1.8-8.1-3.9-16.8-10.5-22.4-1.3-1.1-2.6-2.1-4-2.9-1.3-.8-2.7-1.5-4.1-2 9.2-27.3 5.6-54.5-3.7-79.1-11.4-30.1-31.3-56.4-46.5-74.4-17.1-21.5-33.7-41.9-33.4-72 .5-45.9 5.1-131.2-75.8-131.3-102.4-.2-76.8 103.4-77.9 135.2-1.7 23.4-6.4 41.8-22.5 64.7-18.9 22.5-45.5 58.8-58.1 96.7-6 17.9-8.8 36.1-6.2 53.3-6.5 5.8-11.4 14.7-16.6 20.2-4.2 4.3-10.3 5.9-17 8.3s-14 6-18.5 14.5c-2.1 3.9-2.8 8.1-2.8 12.4 0 3.9 .6 7.9 1.2 11.8 1.2 8.1 2.5 15.7 .8 20.8-5.2 14.4-5.9 24.4-2.2 31.7 3.8 7.3 11.4 10.5 20.1 12.3 17.3 3.6 40.8 2.7 59.3 12.5 19.8 10.4 39.9 14.1 55.9 10.4 11.6-2.6 21.1-9.6 25.9-20.2 12.5-.1 26.3-5.4 48.3-6.6 14.9-1.2 33.6 5.3 55.1 4.1 .6 2.3 1.4 4.6 2.5 6.7l0 .1c8.3 16.7 23.8 24.3 40.3 23 16.6-1.3 34.1-11 48.3-27.9 13.6-16.4 36-23.2 50.9-32.2 7.4-4.5 13.4-10.1 13.9-18.3 .4-8.2-4.4-17.3-15.5-29.7zM223.8 87.3c9.8-22.2 34.2-21.8 44-.4 6.5 14.2 3.6 30.9-4.3 40.4-1.6-.8-5.9-2.6-12.6-4.9 1.1-1.2 3.1-2.7 3.9-4.6 4.8-11.8-.2-27-9.1-27.3-7.3-.5-13.9 10.8-11.8 23-4.1-2-9.4-3.5-13-4.4-1-6.9-.3-14.6 2.9-21.8zM183.1 75.8c10.1 0 20.8 14.2 19.1 33.5-3.5 1-7.1 2.5-10.2 4.6 1.2-8.9-3.3-20.1-9.6-19.6-8.4 .7-9.8 21.2-1.8 28.1 1 .8 1.9-.2-5.9 5.5-15.6-14.6-10.5-52.1 8.4-52.1zm-13.6 60.7c6.2-4.6 13.6-10 14.1-10.5 4.7-4.4 13.5-14.2 27.9-14.2 7.1 0 15.6 2.3 25.9 8.9 6.3 4.1 11.3 4.4 22.6 9.3 8.4 3.5 13.7 9.7 10.5 18.2-2.6 7.1-11 14.4-22.7 18.1-11.1 3.6-19.8 16-38.2 14.9-3.9-.2-7-1-9.6-2.1-8-3.5-12.2-10.4-20-15-8.6-4.8-13.2-10.4-14.7-15.3-1.4-4.9 0-9 4.2-12.3zm3.3 334c-2.7 35.1-43.9 34.4-75.3 18-29.9-15.8-68.6-6.5-76.5-21.9-2.4-4.7-2.4-12.7 2.6-26.4l0-.2c2.4-7.6 .6-16-.6-23.9-1.2-7.8-1.8-15 .9-20 3.5-6.7 8.5-9.1 14.8-11.3 10.3-3.7 11.8-3.4 19.6-9.9 5.5-5.7 9.5-12.9 14.3-18 5.1-5.5 10-8.1 17.7-6.9 8.1 1.2 15.1 6.8 21.9 16l19.6 35.6c9.5 19.9 43.1 48.4 41 68.9zm-1.4-25.9c-4.1-6.6-9.6-13.6-14.4-19.6 7.1 0 14.2-2.2 16.7-8.9 2.3-6.2 0-14.9-7.4-24.9-13.5-18.2-38.3-32.5-38.3-32.5-13.5-8.4-21.1-18.7-24.6-29.9s-3-23.3-.3-35.2c5.2-22.9 18.6-45.2 27.2-59.2 2.3-1.7 .8 3.2-8.7 20.8-8.5 16.1-24.4 53.3-2.6 82.4 .6-20.7 5.5-41.8 13.8-61.5 12-27.4 37.3-74.9 39.3-112.7 1.1 .8 4.6 3.2 6.2 4.1 4.6 2.7 8.1 6.7 12.6 10.3 12.4 10 28.5 9.2 42.4 1.2 6.2-3.5 11.2-7.5 15.9-9 9.9-3.1 17.8-8.6 22.3-15 7.7 30.4 25.7 74.3 37.2 95.7 6.1 11.4 18.3 35.5 23.6 64.6 3.3-.1 7 .4 10.9 1.4 13.8-35.7-11.7-74.2-23.3-84.9-4.7-4.6-4.9-6.6-2.6-6.5 12.6 11.2 29.2 33.7 35.2 59 2.8 11.6 3.3 23.7 .4 35.7 16.4 6.8 35.9 17.9 30.7 34.8-2.2-.1-3.2 0-4.2 0 3.2-10.1-3.9-17.6-22.8-26.1-19.6-8.6-36-8.6-38.3 12.5-12.1 4.2-18.3 14.7-21.4 27.3-2.8 11.2-3.6 24.7-4.4 39.9-.5 7.7-3.6 18-6.8 29-32.1 22.9-76.7 32.9-114.3 7.2zm257.4-11.5c-.9 16.8-41.2 19.9-63.2 46.5-13.2 15.7-29.4 24.4-43.6 25.5s-26.5-4.8-33.7-19.3c-4.7-11.1-2.4-23.1 1.1-36.3 3.7-14.2 9.2-28.8 9.9-40.6 .8-15.2 1.7-28.5 4.2-38.7 2.6-10.3 6.6-17.2 13.7-21.1 .3-.2 .7-.3 1-.5 .8 13.2 7.3 26.6 18.8 29.5 12.6 3.3 30.7-7.5 38.4-16.3 9-.3 15.7-.9 22.6 5.1 9.9 8.5 7.1 30.3 17.1 41.6 10.6 11.6 14 19.5 13.7 24.6zM173.4 148.7c2 1.9 4.7 4.5 8 7.1 6.6 5.2 15.8 10.6 27.3 10.6 11.6 0 22.5-5.9 31.8-10.8 4.9-2.6 10.9-7 14.8-10.4s5.9-6.3 3.1-6.6-2.6 2.6-6 5.1c-4.4 3.2-9.7 7.4-13.9 9.8-7.4 4.2-19.5 10.2-29.9 10.2s-18.7-4.8-24.9-9.7c-3.1-2.5-5.7-5-7.7-6.9-1.5-1.4-1.9-4.6-4.3-4.9-1.4-.1-1.8 3.7 1.7 6.5z"]
}, i3 = {
  icon: [384, 512, [], "f799", "M14 95.8C14 42.9 56.9 0 109.8 0L274.2 0c52.9 0 95.8 42.9 95.8 95.8 0 33.5-17.2 63-43.2 80.1 26 17.1 43.2 46.6 43.2 80.1 0 52.9-42.9 95.8-95.8 95.8l-2.1 0c-24.8 0-47.4-9.4-64.4-24.9l0 88.3c0 53.6-44 96.8-97.4 96.8-52.8 0-96.3-42.8-96.3-95.8 0-33.5 17.2-63 43.2-80.1-26-17.1-43.2-46.6-43.2-80.1s17.2-63 43.2-80.1C31.2 158.8 14 129.3 14 95.8zm162.3 95.8l-66.5 0c-35.6 0-64.4 28.8-64.4 64.4 0 35.4 28.6 64.2 64 64.4l66.9 0 0-128.8zM207.7 256c0 35.6 28.8 64.4 64.4 64.4l2.1 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-2.1 0c-35.6 0-64.4 28.8-64.4 64.4zm-97.9 95.8l-.4 0c-35.4 .2-64 29-64 64.4s29.2 64.4 64.9 64.4c36.3 0 66-29.4 66-65.5l0-63.4-66.5 0zm0-320.4c-35.6 0-64.4 28.8-64.4 64.4s28.8 64.4 64.4 64.4l66.5 0 0-128.8-66.5 0zm97.9 128.8l66.5 0c35.6 0 64.4-28.8 64.4-64.4s-28.8-64.4-64.4-64.4l-66.5 0 0 128.8z"]
}, r3 = {
  icon: [512, 512, [], "f7bc", "M341.5 285.6c33.7 0 82.3-6.9 82.3-47 .2-6.7 .9-1.8-20.9-96.2-4.6-19.1-8.7-27.8-42.3-44.6-26.1-13.3-82.9-35.4-99.7-35.4-15.7 0-20.2 20.2-38.9 20.2-18 0-31.3-15.1-48.1-15.1-16.1 0-26.7 11-34.8 33.6-27.5 77.6-26.3 74.3-26.1 78.3 0 24.8 97.6 106.1 228.5 106.1zM429 254.8c4.7 22 4.7 24.3 4.7 27.2 0 37.7-42.3 58.6-98 58.6-125.7 .1-235.9-73.6-235.9-122.3 0-6.8 1.4-13.5 4.1-19.7-45.2 2.3-103.8 10.3-103.8 62 0 84.7 200.6 189 359.5 189 121.8 0 152.5-55.1 152.5-98.6 0-34.2-29.6-73-82.9-96.2z"]
}, l3 = {
  icon: [448, 512, [], "f3e2", "M439.8 200.5c-7.7-30.9-22.3-54.2-53.4-54.2l-40.1 0 0 47.4c0 36.8-31.2 67.8-66.8 67.8l-106.8 0c-29.2 0-53.4 25-53.4 54.3l0 101.8c0 29 25.2 46 53.4 54.3 33.8 9.9 66.3 11.7 106.8 0 26.9-7.8 53.4-23.5 53.4-54.3l0-40.7-106.7 0 0-13.6 160.2 0c31.1 0 42.6-21.7 53.4-54.2 11.2-33.5 10.7-65.7 0-108.6zM286.2 444.7a20.4 20.4 0 1 1 0-40.7 20.4 20.4 0 1 1 0 40.7zM167.8 248.1l106.8 0c29.7 0 53.4-24.5 53.4-54.3l0-101.9c0-29-24.4-50.7-53.4-55.6-35.8-5.9-74.7-5.6-106.8 .1-45.2 8-53.4 24.7-53.4 55.6l0 40.7 106.9 0 0 13.6-147 0c-31.1 0-58.3 18.7-66.8 54.2-9.8 40.7-10.2 66.1 0 108.6 7.6 31.6 25.7 54.2 56.8 54.2l36.7 0 0-48.8c0-35.3 30.5-66.4 66.8-66.4zM161.2 64.7a20.4 20.4 0 1 1 0 40.8 20.4 20.4 0 1 1 0-40.8z"]
}, c3 = {
  icon: [512, 512, [], "e7d9", "M94.9 100.2c14.9 12.1 20.5 11.2 48.6 9.3L407.8 93.6c5.6 0 .9-5.6-.9-6.5L362.9 55.4c-8.4-6.5-19.6-14-41.1-12.1L65.9 61.9c-9.3 .9-11.2 5.6-7.5 9.3l36.4 28.9zm15.9 61.6l0 278.1c0 14.9 7.5 20.5 24.3 19.6l290.5-16.8c16.8-.9 18.7-11.2 18.7-23.3l0-276.2c0-12.1-4.7-18.7-15-17.7L125.7 143.1c-11.2 .9-14.9 6.5-14.9 18.7zm286.7 14.9c1.9 8.4 0 16.8-8.4 17.8l-14 2.8 0 205.3c-12.2 6.5-23.4 10.3-32.7 10.3-15 0-18.7-4.7-29.9-18.7l-91.5-143.7 0 139 29 6.5s0 16.8-23.4 16.8l-64.4 3.7c-1.9-3.7 0-13.1 6.5-14.9l16.8-4.7 0-183.8-23.3-1.9c-1.9-8.4 2.8-20.5 15.9-21.5l69.1-4.7 95.3 145.6 0-128.8-24.3-2.8c-1.9-10.3 5.6-17.7 14.9-18.7l64.5-3.8zM44.4 36.7L310.6 17.1c32.7-2.8 41.1-.9 61.6 14l85 59.7c14 10.3 18.7 13.1 18.7 24.3l0 327.6c0 20.5-7.5 32.7-33.6 34.5L133.2 495.8c-19.6 .9-29-1.9-39.2-14.9L31.4 399.7c-11.2-14.9-15.9-26.1-15.9-39.2l0-291.2c0-16.8 7.5-30.8 28.9-32.7z"]
}, u3 = {
  icon: [640, 512, [], "f83b", "M249.4 245.6l-26.4 0c.7-5.2 3.3-14.1 13.6-14.1 6.8 0 12 3.8 12.7 14.1zM386 231.8c-.5 0-14.1-1.8-14.1 20s13.6 20 14.1 20c13 0 14.1-13.5 14.1-20 0-21.8-13.7-20-14.1-20zM142.8 255.5c-1.1 .9-2 2-2.5 3.2s-.8 2.7-.7 4c0 4.8 2.1 6.1 3.3 7 4.7 3.7 15.1 2.1 20.9 1l0-16.9c-5.3-1.1-16.7-2-20.9 1.6zM640.5 232c0 87.6-80 154.4-165.4 136.4-18.4 33-70.7 70.8-132.2 41.6-41.2 96-177.9 92.2-213.8-5.2-119.7 23.9-178.8-138.4-75.3-199.3-34.8-79.4 22.6-173.6 114.3-173.6 19.1 0 37.9 4.4 55 12.9s32 20.7 43.6 35.8c20.7-21.4 49.4-34.8 81.1-34.8 42.3 0 79 23.5 98.8 58.6 92.8-40.7 193.8 28.2 193.8 127.5zM120.9 263.8c0-11.8-11.7-15.2-17.9-17.2-5.3-2.1-13.4-3.5-13.4-8.9 0-9.5 17-6.7 25.2-2.1 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-12.3-7.6-40.7-8.5-40.7 12.7 0 12.5 11.5 15.4 17.9 17.2 4.7 1.6 13.2 3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.3-.5-.2-1.4-.7-1.6 .7l-2.4 7.5c-.5 .9 .2 1.2 .2 1.4 1.8 1.4 10.3 6.6 22.8 6.6 13.2 0 21.4-7.1 21.4-18.1l0 0zm32-42.6c-10.1 0-18.7 3.2-21.4 5.2-.1 .1-.2 .2-.3 .3s-.1 .2-.1 .4 0 .3 0 .4 .1 .3 .2 .4l2.6 7.1c.1 .2 .2 .5 .5 .6s.5 .2 .7 .1c.6 0 6.8-4 16.9-4 4 0 7.1 .7 9.2 2.4 3.6 2.8 3.1 8.3 3.1 10.6-4.8-.3-19.1-3.4-29.4 3.8-2.3 1.6-4.3 3.8-5.5 6.3s-1.9 5.4-1.8 8.2c0 5.9 1.5 10.4 6.6 14.4 12.2 8.2 36.3 2 38.1 1.4 1.6-.3 3.5-.7 3.5-1.9l0-33.9c0-4.6 .3-21.6-22.8-21.6l0 .1zm46.6-21c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.8 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 79c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.9 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l-.1-79zm55.7 28.9c-2.1-2.3-6.8-7.5-17.6-7.5-3.5 0-14.2 .2-20.7 8.9-6.4 7.6-6.6 18.1-6.6 21.4 0 3.1 .2 14.3 7.1 21.2 2.6 2.9 9.1 8.2 22.8 8.2 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.3-6.8c-.1-.3-.3-.5-.6-.6s-.5-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.8-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.3 0 2.1-14.7-6.1-24.2l0 0zm36.7 52.7c13.2 0 21.4-7.1 21.4-18.1 0-11.8-11.7-15.2-17.9-17.2-4.1-1.7-13.4-3.4-13.4-8.9 0-3.8 3.3-6.4 8.5-6.4 5.8 .1 11.5 1.6 16.7 4.2 0 0 1.2 .7 1.6-.5 .2-.7 2.4-6.6 2.6-7.3 .1-.3 .1-.6-.1-.8s-.4-.5-.6-.6c-7.9-4.9-16.7-4.9-20.2-4.9-12 0-20.5 7.3-20.5 17.6 0 12.5 11.5 15.4 17.9 17.2 6.1 2 13.2 3.3 13.2 8.7 0 4-3.5 7.1-9.2 7.1-6.9 0-13.5-2.2-19-6.4-.1-.1-.3-.2-.5-.2s-.4 0-.5 .1-.3 .2-.4 .3-.2 .3-.2 .5l-2.3 7.5c-.5 .9 .2 1.2 .2 1.4 1.7 1.4 10.3 6.6 22.8 6.6l0 0zM357.6 224c0-.7-.2-1.2-1.2-1.2l-11.8 0c0-.1 .9-8.9 4.5-12.5 4.2-4.2 11.8-1.6 12-1.6 1.2 .5 1.4 0 1.6-.5l2.8-7.8c.7-.9 0-1.2-.2-1.4-5.1-2-17.4-2.9-24.5 4.2-5.5 5.5-7 13.9-8 19.5l-8.5 0c-.3 0-.6 .2-.8 .4s-.3 .5-.4 .8l-1.4 7.8c0 .7 .2 1.2 1.2 1.2l8.2 0c-8.5 47.9-8.7 50.2-10.3 55.5-1.1 3.6-3.3 6.9-5.9 7.8-.1 0-3.9 1.7-9.6-.2 0 0-.9-.5-1.4 .7-.2 .7-2.6 6.8-2.8 7.5s0 1.4 .5 1.4c5.1 2 13 1.8 17.9 0 6.3-2.3 9.7-7.9 11.5-12.9 2.8-7.7 2.8-9.8 11.8-59.7l12.2 0c.3 0 .6-.2 .8-.4s.3-.5 .4-.8l1.4-7.8zM411 240c-.6-1.7-5.1-18.1-25.2-18.1-15.2 0-23 10-25.2 18.1-1 3-3.2 14 0 23.5 .1 .3 4.4 18.1 25.2 18.1 15 0 22.9-9.6 25.2-18.1 3.2-9.6 1-20.5 0-23.5zm45.4-16.7c-5-1.7-16.6-1.9-22.1 5.4l0-4.5c0-.2 0-.3-.1-.5s-.1-.3-.3-.4-.2-.2-.4-.3-.3-.1-.5-.1l-9.4 0c-.2 0-.3 0-.5 .1s-.3 .1-.4 .3-.2 .2-.3 .4-.1 .3-.1 .5l0 55.3c0 .2 0 .3 .1 .5s.1 .3 .3 .4 .2 .2 .4 .3 .3 .1 .5 .1l9.6 0c.2 0 .3 0 .5-.1s.3-.1 .4-.3 .2-.2 .3-.4 .1-.3 .1-.5l0-27.8c0-2.9 .1-11.4 4.5-15.1 4.9-4.9 12-3.4 13.4-3.1 .3 0 .6-.1 .8-.3s.4-.4 .6-.7c1.2-2.6 2.2-5.3 3.1-8 .1-.3 .1-.5 0-.8s-.3-.5-.5-.6l0 0zm46.8 54.1l-2.1-7.3c-.5-1.2-1.4-.7-1.4-.7-4.2 1.8-10.1 1.9-11.3 1.9-4.6 0-17.2-1.1-17.2-19.8 0-6.2 1.8-19.8 16.5-19.8 3.9-.1 7.8 .5 11.5 1.6 0 0 .9 .5 1.2-.7 .9-2.6 1.6-4.5 2.6-7.5 .2-.9-.5-1.2-.7-1.2-11.6-3.9-22.3-2.5-27.8 0-1.6 .7-16.2 6.5-16.2 27.5 0 2.9-.6 30.1 28.9 30.1 5.3 0 10.6-1 15.5-2.8 .2-.2 .4-.4 .5-.6s.1-.5 0-.8l0 0zm53.9-39.5c-.8-3-5.4-16.2-22.3-16.2-16 0-23.5 10.1-25.6 18.6-1.2 3.8-1.7 7.8-1.7 11.8 0 25.9 18.8 29.4 29.9 29.4 10.8 0 16.5-2.3 18.6-3.8 .5-.2 .7-.7 .2-1.9l-2.4-6.8c-.1-.3-.3-.5-.6-.6s-.6-.2-.8-.1c-2.6 .9-6.3 2.8-15.3 2.8-17.4 0-16.9-14.7-16.9-16.7l37.2 0c.3 0 .5-.1 .7-.3s.4-.4 .4-.7c-.2 0 .9-7.1-1.4-15.5l0 0zm-23.3-6.4c-10.3 0-13 9-13.6 14.1l26.4 0c-.9-11.9-7.6-14.1-12.7-14.1l0 0z"]
}, d3 = {
  icon: [512, 512, [], "e07a", "M508.5 249.8l-21.8-13.5c-.2-2-.3-3.9-.5-5.9l18.7-17.5c.9-.9 1.6-1.9 2-3.1s.5-2.5 .2-3.7-.8-2.4-1.6-3.3-1.8-1.7-3-2.1l-24-9c-.5-1.9-1.1-3.8-1.7-5.6l15-20.8c.7-1 1.2-2.2 1.3-3.4s0-2.5-.5-3.7-1.2-2.2-2.2-2.9-2.1-1.3-3.4-1.5l-25.4-4.2c-.9-1.7-1.8-3.4-2.7-5.2l10.7-23.4c.5-1.1 .7-2.4 .6-3.6s-.5-2.4-1.2-3.5-1.6-1.9-2.8-2.5-2.4-.8-3.6-.8l-25.8 .9c-1.2-1.5-2.4-2.9-3.6-4.4L439 81.8c.3-1.2 .3-2.5-.1-3.7s-1-2.3-1.9-3.2-2-1.5-3.2-1.9-2.5-.4-3.7-.1L405 78.9c-1.4-1.2-2.9-2.4-4.4-3.6l.9-25.8c.1-1.3-.2-2.5-.8-3.6s-1.4-2.1-2.5-2.8-2.2-1.1-3.5-1.2-2.5 .1-3.7 .6L367.7 53.2c-1.7-.9-3.4-1.8-5.1-2.7l-4.2-25.4c-.2-1.2-.7-2.4-1.5-3.4s-1.8-1.7-2.9-2.2-2.4-.7-3.7-.5-2.4 .6-3.4 1.3L326 35.3c-1.9-.6-3.8-1.1-5.6-1.7l-9-24c-.4-1.2-1.2-2.2-2.1-3s-2.1-1.4-3.3-1.6-2.5-.2-3.7 .2-2.3 1.1-3.1 2L281.6 25.9c-2-.2-3.9-.4-5.9-.5L262.3 3.5c-.7-1.1-1.6-1.9-2.7-2.6s-2.3-.9-3.6-.9-2.5 .3-3.6 .9-2 1.5-2.7 2.6L236.2 25.3c-2 .2-3.9 .3-5.9 .6L212.9 7.1c-.9-.9-1.9-1.6-3.1-2s-2.5-.5-3.7-.2-2.4 .8-3.3 1.6-1.7 1.8-2.1 3l-9 24c-1.9 .6-3.8 1.1-5.7 1.7l-20.8-15c-1-.7-2.2-1.2-3.4-1.3s-2.5 0-3.7 .5-2.2 1.2-2.9 2.2-1.3 2.1-1.5 3.4l-4.2 25.4c-1.7 .9-3.4 1.8-5.2 2.7L120.9 42.6c-1.1-.5-2.4-.7-3.7-.6s-2.5 .5-3.5 1.2-1.9 1.7-2.5 2.8-.8 2.4-.8 3.6l.9 25.8c-1.5 1.2-3 2.4-4.4 3.6L81.8 73c-1.2-.3-2.5-.3-3.7 .1s-2.3 1-3.2 1.9-1.5 2-1.9 3.2-.4 2.5-.1 3.7L78.9 107c-1.2 1.4-2.4 2.9-3.6 4.4l-25.8-.9c-1.3 0-2.5 .2-3.6 .8s-2.1 1.4-2.8 2.4-1.1 2.2-1.2 3.5 .1 2.5 .6 3.6l10.7 23.4c-.9 1.7-1.8 3.4-2.7 5.2l-25.4 4.1c-1.2 .2-2.4 .7-3.4 1.5s-1.7 1.8-2.2 2.9-.7 2.4-.5 3.7 .6 2.4 1.3 3.4l15 20.8c-.6 1.9-1.1 3.8-1.7 5.7l-24 9c-1.2 .4-2.2 1.2-3 2.1s-1.4 2.1-1.6 3.3-.2 2.5 .2 3.7 1.1 2.3 2 3.1l18.7 17.5c-.2 2-.4 3.9-.6 5.9L3.5 249.8c-1.1 .7-1.9 1.6-2.6 2.7s-.9 2.3-.9 3.6 .3 2.5 .9 3.6 1.5 2 2.6 2.7l21.8 13.5c.2 2 .3 3.9 .6 5.9L7.1 299.1c-.9 .9-1.6 1.9-2 3.1s-.5 2.5-.2 3.7 .8 2.4 1.6 3.3 1.8 1.7 3 2.1l24 9c.6 1.9 1.1 3.8 1.7 5.6l-15 20.8c-.7 1-1.2 2.2-1.3 3.4s0 2.5 .5 3.7 1.2 2.2 2.2 2.9 2.1 1.3 3.4 1.5l25.4 4.2c.9 1.7 1.8 3.4 2.7 5.1L42.6 391.1c-.5 1.1-.7 2.4-.6 3.6s.5 2.5 1.2 3.5c.7 1.1 1.6 1.9 2.7 2.5s2.4 .8 3.6 .8l25.8-.9c1.2 1.5 2.4 2.9 3.6 4.4L73 430.2c-.3 1.2-.3 2.5 .1 3.7s1 2.3 1.9 3.2 2 1.5 3.2 1.9 2.5 .4 3.7 .1l25.2-5.9c1.5 1.2 2.9 2.4 4.4 3.6l-.9 25.8c0 1.3 .2 2.5 .8 3.6s1.4 2.1 2.5 2.8 2.2 1.1 3.5 1.2 2.5-.1 3.6-.6l23.4-10.7c1.7 .9 3.4 1.8 5.1 2.7l4.2 25.4c.2 1.2 .7 2.4 1.5 3.4s1.8 1.8 2.9 2.2 2.4 .7 3.7 .5 2.4-.6 3.4-1.3l20.8-15c1.9 .6 3.8 1.1 5.6 1.7l9 24c.4 1.2 1.2 2.2 2.1 3s2.1 1.4 3.3 1.6 2.5 .2 3.7-.2 2.3-1.1 3.1-2l17.5-18.7c2 .2 3.9 .4 5.9 .6l13.5 21.8c.7 1.1 1.6 1.9 2.7 2.6s2.3 .9 3.6 .9 2.5-.3 3.6-.9 2-1.5 2.7-2.6l13.5-21.8c2-.2 3.9-.3 5.9-.6l17.5 18.7c.9 .9 1.9 1.6 3.1 2s2.5 .5 3.7 .2 2.4-.8 3.3-1.6 1.7-1.8 2.1-3l9-24c1.9-.6 3.8-1.1 5.6-1.7l20.8 15c1 .7 2.2 1.2 3.4 1.3s2.5 0 3.7-.5 2.2-1.2 2.9-2.2 1.3-2.1 1.5-3.4l4.2-25.4c1.7-.9 3.4-1.8 5.1-2.7l23.4 10.7c1.1 .5 2.4 .7 3.6 .6s2.4-.5 3.5-1.2 1.9-1.6 2.5-2.8 .8-2.4 .8-3.6l-.9-25.8c1.5-1.2 2.9-2.4 4.4-3.6l25.2 5.9c1.2 .3 2.5 .3 3.7-.1s2.3-1 3.2-1.9 1.5-2 1.9-3.2 .4-2.5 .1-3.7L433.1 405c1.2-1.4 2.4-2.9 3.6-4.4l25.8 .9c1.3 .1 2.5-.2 3.6-.8s2.1-1.4 2.8-2.5c.7-1 1.1-2.2 1.2-3.5s-.1-2.5-.6-3.6l-10.7-23.4c.9-1.7 1.8-3.4 2.7-5.1l25.4-4.2c1.2-.2 2.4-.7 3.4-1.5s1.8-1.8 2.2-2.9 .7-2.4 .5-3.7-.6-2.4-1.3-3.4l-15-20.8c.6-1.9 1.1-3.8 1.7-5.6l24-9c1.2-.4 2.2-1.2 3-2.1s1.4-2.1 1.6-3.3 .2-2.5-.2-3.7-1.1-2.3-2-3.1l-18.7-17.5c.2-1.9 .4-3.9 .6-5.9l21.8-13.5c1.1-.7 1.9-1.6 2.6-2.7s.9-2.3 .9-3.6-.3-2.5-.9-3.6-1.5-2-2.6-2.7l0 0zm-151 129.1c-3.6-.8-7.4-.1-10.5 1.9s-5.3 5.2-6 8.8l-7.6 35.7c-24.6 11.1-51.3 16.8-78.3 16.7s-53.6-6.1-78.1-17.4l-7.6-35.7c-.4-1.8-1.1-3.5-2.1-5s-2.4-2.8-3.9-3.8-3.2-1.7-5-2-3.6-.3-5.4 .1l-31.5 6.8c-5.8-6-11.3-12.5-16.3-19.2l153.2 0c1.7 0 2.9-.3 2.9-1.9l0-54.2c0-1.6-1.2-1.9-2.9-1.9l-44.8 0 0-34.4 48.5 0c4.4 0 23.7 1.3 29.8 25.9 1.9 7.5 6.2 32.1 9.1 40 2.9 8.8 14.6 26.5 27.1 26.5l79 0c-5.3 7.1-11.1 13.8-17.3 20.1l-32.1-6.9zm25.8 34.5c0 3-.9 6-2.6 8.5s-4 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .8-8.8 3.1-5.2 5.6-6.9 5.4-2.6 8.5-2.6l.4 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zm-225.6-.7c0 3-.9 6-2.6 8.5s-4.1 4.5-6.8 5.6-5.8 1.5-8.8 .9-5.7-2-7.8-4.2-3.6-4.8-4.2-7.8-.3-6 .9-8.8 3.1-5.2 5.6-6.8 5.4-2.6 8.5-2.6l.5 0c4 .1 7.7 1.8 10.5 4.6s4.3 6.7 4.3 10.6l.1 0zM69.6 234.2l32.8-14.6c1.7-.7 3.2-1.8 4.4-3.1s2.2-2.9 2.9-4.6 1-3.5 .9-5.3-.5-3.6-1.2-5.3l-6.8-15.2 26.6 0 0 119.7-53.6 0c-6.6-23.2-8.7-47.6-6.1-71.6zM58.3 198.1c0-2 .4-4 1.2-5.8s1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.5 0c3 .1 5.9 1 8.3 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4.1-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4l0 0zm155.2 24.5l0-35.3 63.3 0c3.3 0 23.1 3.8 23.1 18.6 0 12.3-15.2 16.7-27.7 16.7l-58.7 0zM399 306.7c-9.8 1.1-20.6-4.1-22-10.1-5.8-32.5-15.4-39.4-30.6-51.4 18.9-12 38.5-29.6 38.5-53.3 0-25.5-17.5-41.6-29.4-49.5-16.8-11-35.3-13.2-40.3-13.2l-198.9 0c27.5-30.7 64.4-51.5 104.9-59.2l23.5 24.6c1.3 1.3 2.8 2.4 4.4 3.1s3.5 1.1 5.3 1.2 3.6-.3 5.3-.9 3.2-1.7 4.6-2.9l26.3-25c26.8 5 52.1 15.8 74.3 31.6s40.6 36.2 54.1 59.9l-18 40.6c-1.5 3.4-1.5 7.2-.2 10.6s3.9 6.2 7.3 7.7l34.6 15.3c1.1 10.8 1.2 21.7 .4 32.5l-19.3 0c-1.9 0-2.7 1.3-2.7 3.1l0 8.8c0 20.8-11.7 25.3-22 26.5zM240 60.2c0-4 1.6-7.9 4.5-10.7s6.7-4.5 10.7-4.5l.4 0c3 .1 5.9 1 8.4 2.8s4.3 4.1 5.4 6.9 1.3 5.8 .7 8.8-2.1 5.6-4.3 7.7-4.9 3.5-7.8 4-6 .2-8.7-.9-5.1-3.1-6.8-5.6-2.5-5.4-2.5-8.4zM436.8 214c-2 0-4-.4-5.8-1.2s-3.5-1.9-4.9-3.3-2.5-3.1-3.3-4.9-1.2-3.8-1.2-5.8 .4-4 1.2-5.8 1.9-3.5 3.3-4.9 3.1-2.5 4.9-3.3 3.8-1.2 5.8-1.2l.4 0c4 .1 7.9 1.7 10.7 4.6s4.4 6.8 4.3 10.8-1.7 7.9-4.6 10.7-6.8 4.4-10.8 4.3z"]
}, f3 = {
  icon: [640, 512, [], "f457", "M320 104.5c171.4 0 303.2 72.2 303.2 151.5S491.3 407.5 320 407.5C148.6 407.5 16.8 335.3 16.8 256S148.7 104.5 320 104.5zm0-16.8C143.3 87.7 0 163 0 256S143.3 424.3 320 424.3 640 349 640 256 496.7 87.7 320 87.7zM218.2 242.5c-7.9 40.5-35.8 36.3-70.1 36.3l13.7-70.6c38 0 63.8-4.1 56.4 34.3zM97.4 350.3l36.7 0 8.7-44.8c41.1 0 66.6 3 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.7 168.7zM283.1 136.7l36.5 0-8.7 44.8c31.5 0 60.7-2.3 74.8 10.7 14.8 13.6 7.7 31-8.3 113.1l-37 0c15.4-79.4 18.3-86 12.7-92-5.4-5.8-17.7-4.6-47.4-4.6l-18.8 96.6-36.5 0 32.7-168.6zM505 242.5c-8 41.1-36.7 36.3-70.1 36.3l13.7-70.6c38.2 0 63.8-4.1 56.4 34.3zM384.2 350.3l36.8 0 8.7-44.8c43.2 0 67.1 2.5 90.2-19.1 26.1-24 32.9-66.7 14.3-88.1-9.7-11.2-25.3-16.7-46.5-16.7l-70.7 0-32.8 168.7z"]
}, h3 = {
  icon: [448, 512, [], "f3d3", "M224.5 508c-6.7 0-13.5-1.8-19.4-5.2l-61.7-36.5c-9.2-5.2-4.7-7-1.7-8 12.3-4.3 14.8-5.2 27.9-12.7 1.4-.8 3.2-.5 4.6 .4l47.4 28.1c1.7 1 4.1 1 5.7 0L412 367.5c1.7-1 2.8-3 2.8-5l0-213.2c0-2.1-1.1-4-2.9-5.1L227.3 37.7c-1.7-1-4-1-5.7 0L37.1 144.3c-1.8 1-2.9 3-2.9 5.1l0 213.1c0 2 1.1 4 2.9 4.9l50.6 29.2c27.5 13.7 44.3-2.4 44.3-18.7l0-210.4c0-3 2.4-5.3 5.4-5.3l23.4 0c2.9 0 5.4 2.3 5.4 5.3l0 210.5c0 36.6-20 57.6-54.7 57.6-10.7 0-19.1 0-42.5-11.6L20.6 396.1c-12-6.9-19.4-19.8-19.4-33.7l0-213.1c0-13.8 7.4-26.8 19.4-33.7L205.1 9c11.7-6.6 27.2-6.6 38.8 0L428.6 115.7c12 6.9 19.4 19.8 19.4 33.7l0 213.1c0 13.8-7.4 26.7-19.4 33.7L243.9 502.8c-5.9 3.4-12.6 5.2-19.4 5.2zM373.6 297.9c0-39.9-27-50.5-83.7-58-57.4-7.6-63.2-11.5-63.2-24.9 0-11.1 4.9-25.9 47.4-25.9 37.9 0 51.9 8.2 57.7 33.8 .5 2.4 2.7 4.2 5.2 4.2l24 0c1.5 0 2.9-.6 3.9-1.7s1.5-2.6 1.4-4.1c-3.7-44.1-33-64.6-92.2-64.6-52.7 0-84.1 22.2-84.1 59.5 0 40.4 31.3 51.6 81.8 56.6 60.5 5.9 65.2 14.8 65.2 26.7 0 20.6-16.6 29.4-55.5 29.4-48.9 0-59.6-12.3-63.2-36.6-.4-2.6-2.6-4.5-5.3-4.5l-23.9 0c-3 0-5.3 2.4-5.3 5.3 0 31.1 16.9 68.2 97.8 68.2 58.4-.1 92-23.2 92-63.4z"]
}, p3 = {
  icon: [640, 512, [], "e40f", "M400.1 194.8c-10.9 2.8-19.9 4.3-29.1 7.6-7.3 1.9-14.7 3.9-23.2 6.1l-.6 .1c-4.2 1.2-4.6 1.3-8.5-3.2-4.7-5.3-8.1-8.7-14.6-11.9-19.7-9.6-38.7-6.8-56.4 4.7-21.2 13.7-32.1 34-31.8 59.2 .3 25 17.4 45.5 41.2 48.9 22 2.8 39.8-4.6 53.8-20.5 2.1-2.6 4-5.3 6.1-8.3 .8-1 1.5-2.1 2.3-3.3l-60.1 0c-6.5 0-8.1-4-5.9-9.3 4-9.7 11.5-25.9 15.9-34 .9-1.8 3.1-5.8 6.9-5.8l101.1 0c4.5-13.4 11.8-26.9 21.6-39.7 22.7-29.9 49.3-45.5 87.2-52 31.8-5.6 61.7-2.5 88.9 15.9 24.6 16.8 39.8 39.6 43.9 69.5 5.3 42.1-6.9 76.3-36.7 105.6-19.7 20.9-44.9 34-73.9 39.9-5.6 1-11.1 1.5-16.5 2-2.9 .2-5.7 .5-8.5 .8-28.3-.6-54.2-8.7-76-27.4-15.3-13.3-25.9-29.6-31.1-48.5-3.7 7.3-8 14.4-14 21.1-21.6 29.6-50.9 48-87.9 52.9-30.6 4.1-58.9-1.8-83.9-20.5-23-17.5-36.1-40.5-39.5-69.2-4.1-34 5.9-65.4 26.4-91.3 22.2-29 51.5-47.4 87.3-53.9 29.3-6.2 57.3-1.9 82.6 15.3 16.5 10.9 28.3 25.8 36.1 43.9 1.9 2.8 .6 4.4-3.1 5.3zM48.3 200.4c-1.3 0-1.6-.6-.9-1.6l6.6-8.4c.6-.9 2.2-1.5 3.4-1.5l111.3 0c1.2 0 1.5 .9 .9 1.8l-5.3 8.1c-.6 1-2.2 1.9-3.1 1.9l-112.8-.3zM1.2 229.1c-1.2 0-1.6-.7-.9-1.6l6.5-8.4c.6-.9 2.2-1.6 3.4-1.6l142.1 0c1.2 0 1.8 1 1.5 1.9l-2.5 7.5c-.3 1.2-1.5 1.9-2.8 1.9L1.2 229.1zm74.5 26.8c-.6 .9-.3 1.8 .9 1.8l68 .3c.9 0 2.2-.9 2.2-2.1l.6-7.5c0-1.3-.6-2.2-1.9-2.2l-62.3 0c-1.2 0-2.5 .9-3.1 1.9l-4.4 7.8zm501.5-18c-.2-2.6-.3-4.8-.7-7-5.6-30.8-34-48.3-63.6-41.4-29 6.5-47.7 24.9-54.5 54.2-5.6 24.3 6.2 48.9 28.6 58.9 17.2 7.5 34.3 6.6 50.8-1.9 24.6-13.6 38-32.7 39.6-59.5-.1-1.2-.1-2.3-.2-3.3z"]
};
const pc = "Font Awesome Free 7.3.1 by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Brand glyphs scaled and colored for identification.";
function Ee(e, t, n, o, a = "") {
  const [s, i, , , r] = o.icon;
  return { id: e, name: t, ink: n, path: r, width: s, height: i, aliases: a, brand: !0 };
}
const v3 = [
  Ee("kubernetes", "Kubernetes", "#326ce5", Tp, "k8s pods cluster container"),
  Ee("docker", "Docker", "#086dd7", Qp, "container registry"),
  Ee("postgresql", "PostgreSQL", "#336791", Jp, "postgres db sql database"),
  Ee("github", "GitHub", "#24292f", Np, "git repository"),
  Ee("linux", "Linux", "#22272f", s3, "os kernel"),
  Ee("aws", "AWS", "#263651", Yp, "amazon cloud s3 ec2 lambda"),
  Ee("nextcloud", "Nextcloud", "#0082c9", Pp, "files storage cloud"),
  Ee("cloudflare", "Cloudflare", "#ec7625", _p, "cdn firewall edge"),
  Ee("gitlab", "GitLab", "#e24329", Vp, "git repository"),
  Ee("digitalocean", "DigitalOcean", "#0069ff", Hp, "droplet cloud"),
  Ee("windows", "Windows", "#0078d4", jp, "microsoft os"),
  Ee("ubuntu", "Ubuntu", "#e95420", Ep, "linux os"),
  Ee("debian", "Debian", "#a80030", Wp, "linux os"),
  Ee("redhat", "Red Hat", "#ee0000", r3, "linux os rhel"),
  Ee("android", "Android", "#238358", n3, "mobile os"),
  Ee("apple", "Apple", "#303844", Kp, "mac ios os"),
  Ee("raspberry", "Raspberry Pi", "#bd164b", Bp, "iot device"),
  Ee("chrome", "Chrome", "#246cd1", Up, "google browser")
], m3 = [
  Ee("git", "Git", "#e34c2d", e3, "repository"),
  Ee("bitbucket", "Bitbucket", "#0052cc", Rp, "git repository"),
  Ee("jenkins", "Jenkins", "#b83934", Fp, "pipeline CI CD"),
  Ee("nodejs", "Node.js", "#337f39", h3, "javascript api runtime"),
  Ee("python", "Python", "#2f6d9d", l3, "api worker"),
  Ee("react", "React", "#087ca8", o3, "frontend web application"),
  Ee("vue", "Vue.js", "#248462", Ip, "frontend web application"),
  Ee("php", "PHP", "#626aa0", f3, "server"),
  Ee("java", "Java", "#dc4b26", Xp, "jvm server"),
  Ee("go", "Go", "#0087a2", p3, "golang server"),
  Ee("rust", "Rust", "#3b3634", d3, "systems"),
  Ee("npm", "npm", "#cb3837", Zp, "registry javascript")
], g3 = [
  Ee("microsoft", "Microsoft", "#176cc8", Dp, "azure office 365"),
  Ee("google", "Google", "#2876d6", Ap, "gcp cloud"),
  Ee("slack", "Slack", "#501949", t3, "chat"),
  Ee("google-drive", "Google Drive", "#218958", zp, "files"),
  Ee("dropbox", "Dropbox", "#0061ff", Gp, "files"),
  Ee("confluence", "Confluence", "#0052cc", Lp, "wiki"),
  Ee("notion", "Notion", "#25272b", c3, "notes"),
  Ee("figma", "Figma", "#833cce", i3, "design"),
  Ee("salesforce", "Salesforce", "#0074a9", u3, "crm"),
  Ee("stripe", "Stripe", "#635bff", qp, "payment"),
  Ee("wordpress", "WordPress", "#21759b", a3, "cms"),
  Ee("openai", "OpenAI", "#121619", Op, "llm ai")
], Zu = [
  { name: f("Platforms en infrastructuur"), items: v3 },
  { name: f("Ontwikkeltools"), items: m3 },
  { name: f("Apps en diensten"), items: g3 }
], Qt = "#1768db", di = "#087ea7", qn = "#087d74", eo = "#7344d1", m2 = "#bf3670", g2 = "#ca4541", Qo = "#b75a10", fi = "#334f74", y2 = "#24804d";
function Se(e, t, n, o, a = "") {
  return { id: e, name: t, ink: n, path: o, width: 24, height: 24, aliases: a, brand: !1 };
}
const y3 = [
  Se(
    "cloud",
    f("Cloud"),
    Qt,
    "M6 19a4.5 4.5 0 0 1-.7-8.94A6.8 6.8 0 0 1 18.5 9 5 5 0 1 1 18 19Z",
    "saas public private"
  ),
  Se("api", f("API"), eo, "M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16", "rest graphql endpoint application service"),
  Se(
    "server",
    f("Server"),
    Qt,
    "M4 3h16q1 0 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h1m-1 11h1M14 6.5h4m-4 11h4",
    "host rack compute"
  ),
  Se("gateway", f("Gateway"), Qt, "M8 3H4v18h4m8-18h4v18h-4M2 12h14m-4-4 4 4-4 4", "ingress api proxy"),
  Se(
    "cluster",
    f("Cluster"),
    Qt,
    "M9 3h6v6H9ZM2 15h7v6H2Zm13 0h7v6h-7ZM12 9v3m-6.5 3v-3h13v3",
    "compute pods orchestration"
  ),
  Se(
    "container",
    f("Container"),
    di,
    "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-5-17 9 5",
    "docker image vm"
  ),
  Se("function", f("Functie"), eo, "M17 4q-6-4-7 4L8 17q-.8 6-6 3M5 10h10m0 4 6 6m0-6-6 6", "lambda serverless"),
  Se("app", f("Applicatie"), qn, "M3 4h18v16H3ZM3 9h18M6 6.5h.2M9 6.5h.2M8 13h8m-8 3h5", "web browser client"),
  Se(
    "worker",
    f("Achtergrondtaak"),
    eo,
    "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M5.5 12a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "job worker service process"
  ),
  Se(
    "cpu",
    f("Processor"),
    fi,
    "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
    "cpu gpu compute chip"
  ),
  Se(
    "ai",
    f("AI-model"),
    eo,
    "M10 3q0 7 8 8-8 1-8 9-1-7-8-9 7-1 8-8Zm8 0v5m-2.5-2.5h5m-1.5 10v5m-2.5-2.5h5",
    "model machine learning llm"
  ),
  Se(
    "balance",
    f("Loadbalancer"),
    qn,
    "M3 9h6v6H3Zm12-7h6v6h-6Zm0 14h6v6h-6ZM9 12h3m3-7h-3v14h3",
    "load balancer reverse proxy"
  )
], b3 = [
  Se(
    "database",
    f("Database"),
    Qt,
    "M4 6a8 3.5 0 1 1 16 0A8 3.5 0 1 1 4 6ZM4 6v12a8 3.5 0 1 0 16 0V6M4 12a8 3.5 0 1 0 16 0",
    "sql mysql oracle"
  ),
  Se(
    "storage",
    f("Objectopslag"),
    qn,
    "M3 5q9-4 18 0l-2 14q-7 4-14 0ZM3 5q9 5 18 0M5 14q7 6 14 0",
    "storage bucket blob s3"
  ),
  Se(
    "redis",
    "Redis",
    g2,
    "M2 6.5 12 2l10 4.5L12 11ZM2 11.5 12 16l10-4.5M2 16.5 12 21l10-4.5",
    "cache memory key-value data"
  ),
  Se("cache", f("Cache"), Qo, "M4 4h16v16H4Zm9 3-4 6h5l-3 4", "memory key-value"),
  Se(
    "queue",
    f("Wachtrij"),
    Qo,
    "M3 5h18M3 19h18M3 9h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4Z",
    "jobs events rabbitmq queue"
  ),
  Se(
    "events",
    f("Gebeurtenissen"),
    m2,
    "M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7.5 7.5q-5 4.5 0 9M16.5 7.5q5 4.5 0 9M4.6 4.5q-7 7.5 0 15M19.4 4.5q7 7.5 0 15",
    "kafka streaming topic pubsub events"
  ),
  Se(
    "warehouse",
    f("Datawarehouse"),
    di,
    "M3 21V8l9-5 9 5v13ZM7 21V11h10v10M7 15h10m-10 3h10",
    "analytics warehouse"
  ),
  Se("table", f("Tabel"), y2, "M3 4h18v16H3ZM3 9h18M3 15h18M10 9v11", "table entity relation sql"),
  Se("folder", f("Map"), Qo, "M3 5h7l2 3h9v12H3ZM3 11h18", "folder files"),
  Se("backup", f("Back-up"), qn, "M4 7a9 9 0 1 1-1 8m1-12v5h5m3-1v6l4 2", "restore history archive"),
  Se("search", f("Zoeken"), Qt, "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6", "elasticsearch index search"),
  Se("metrics", f("Monitoring"), qn, "M2 12h5l3-8 4 16 3-8h5", "observability logs prometheus grafana telemetry")
], w3 = [
  Se(
    "internet",
    f("Internet"),
    Qt,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 2q-9 10 0 20 9-10 0-20ZM2 12h20",
    "web public world dns"
  ),
  Se(
    "firewall",
    f("Firewall"),
    g2,
    "M2 5h20v14H2ZM2 10h20M2 14h20M7 5v5m9-5v5m-4 0v4M7 14v5m9-5v5",
    "waf network security"
  ),
  Se(
    "identity",
    f("Identiteit"),
    eo,
    "M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM8 12l3 3 5-6",
    "identity login user authentication oidc sso oauth"
  ),
  Se("key", f("Sleutel"), Qo, "M14 11a5 5 0 1 0-1-1L3 20v1h4v-3h3v-3Zm3-4h.3", "key encryption secret vault"),
  Se("lock", f("Beveiliging"), qn, "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3", "lock vpn tls secure"),
  Se("router", f("Router"), di, "M3 13h18v7H3ZM6 16.5h1m3 0h1m3 0h4M5 13V4m14 9V4", "router network lan wan"),
  Se("wifi", f("Wifi"), Qt, "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0m-4 4h.2", "wireless access point"),
  Se("switch", f("Switch"), eo, "M3 6h18v12H3ZM6 10h2m2 0h2m2 0h2m-10 4h2m2 0h2m2 0h2", "network lan hub"),
  Se(
    "desktop",
    f("Werkstation"),
    fi,
    "M2 4h20v13H2ZM12 17v4M8 21h8M2 14h20",
    "desktop windows computer pc display"
  ),
  Se("laptop", f("Laptop"), di, "M5 5h14v11H5ZM5 16l-3 3h20l-3-3", "notebook computer"),
  Se(
    "phone",
    f("Telefoon"),
    qn,
    "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM10 5h4m-3 14h2",
    "mobile smartphone device app"
  ),
  Se(
    "building",
    f("Kantoor"),
    fi,
    "M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-6h4v6",
    "office company datacenter"
  )
], k3 = [
  Se("person", f("Persoon"), Qt, "M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21q0-7 8-7t8 7", "user customer actor role"),
  Se(
    "team",
    f("Team"),
    eo,
    "M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM2 20q0-6 6-6t6 6M15 4q5 3 0 6m2 4q5 0 5 6",
    "users people department group"
  ),
  Se("inbox", f("Postvak IN"), Qt, "M3 13 6 4h12l3 9v7H3ZM3 13h6q3 6 6 0h6", "request ticket inbox"),
  Se("review", f("Beoordeling"), eo, "M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4", "checklist review approval"),
  Se(
    "check",
    f("Goedgekeurd"),
    y2,
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm5 0 3 3 7-7",
    "approved done success"
  ),
  Se("alert", f("Waarschuwing"), Qo, "M12 3 2 21h20ZM12 9v5m0 3h.1", "warning issue error"),
  Se("message", f("Bericht"), m2, "M3 4h18v13H10l-5 4v-4H3ZM7 9h10m-10 4h6", "comment chat feedback"),
  Se("email", f("E-mail"), Qt, "M3 5h18v14H3ZM3 6l9 7 9-7", "email notification message smtp"),
  Se("calendar", f("Agenda"), Qo, "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m5 0h1m-7 3h1", "calendar schedule"),
  Se(
    "kanban",
    f("Kanbanbord"),
    Qt,
    "M2 4h20v16H2ZM9 4v16M15 4v16M5 8h1m6 0h.1m6 0h1M5 12h1m12 0h1M5 16h1",
    "planner board cards tasks workflow"
  ),
  Se("payment", f("Betaling"), qn, "M2 5h20v14H2ZM2 10h20M6 15h3", "credit card finance payment"),
  Se(
    "order",
    f("Bestelling"),
    qn,
    "M3 3h3l3 12h10l3-8H7M11 19a1 1 0 1 0 0 .1m7-.1a1 1 0 1 0 0 .1",
    "cart checkout order shop"
  ),
  Se(
    "delivery",
    f("Levering"),
    fi,
    "M2 5h12v12H2Zm12 4h5l3 4v4h-8M5 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm11 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z",
    "shipping delivery"
  )
], x3 = [
  { name: f("Cloud en rekenkracht"), items: y3 },
  { name: f("Data en berichten"), items: b3 },
  { name: f("Netwerk en beveiliging"), items: w3 },
  { name: f("Mensen en werkstromen"), items: k3 }
], hi = [Zu[0], ...x3, ...Zu.slice(1)], pt = new Map(hi.flatMap((e) => e.items.map((t) => [t.id, t]))), b2 = (e) => e.shapes.some((t) => pt.get(t.icon)?.brand);
function $3(e, t = 0.1) {
  return "#" + e.slice(1).match(/../g).map((o) => Math.round(255 + (parseInt(o, 16) - 255) * t)).map((o) => o.toString(16).padStart(2, "0")).join("");
}
function w2(e, t = !1) {
  const n = pt.get(e);
  if (!n) return null;
  const a = (t ? 44 : n.brand ? 32 : 27) / Math.max(n.width, n.height), s = `translate(${24 - n.width * a / 2} ${24 - n.height * a / 2}) scale(${a})`;
  return {
    path: n.path,
    transform: s,
    fill: n.brand ? n.ink : "none",
    stroke: n.brand ? "none" : n.ink,
    background: $3(n.ink, n.brand ? 0.07 : 0.105)
  };
}
function k2(e, t = !1, n = 48) {
  const o = w2(e, t);
  if (!o) return "";
  const a = pt.get(e).brand ? "<metadata>" + pc + "</metadata>" : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '" viewBox="0 0 48 48">' + a + (t ? "" : `<rect width="48" height="48" rx="12" fill="${o.background}"/>`) + `<path d="${o.path}" transform="${o.transform}" fill="${o.fill}" stroke="${o.stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const _r = /* @__PURE__ */ new Map();
function x2(e) {
  if (_r.has(e)) return _r.get(e);
  const t = k2(e);
  if (!t) return "";
  const n = "data:image/svg+xml," + btoa(t);
  return _r.set(e, n), n;
}
const ze = {
  source: 12 * 1024 * 1024,
  expanded: 24 * 1024 * 1024,
  pages: 24,
  perPage: 1200,
  total: 4e3,
  side: 12e3,
  label: 1024
}, Rn = 24, qe = (e, t, n) => Math.min(n, Math.max(t, e)), Mn = (e, t = !0) => Math.round(e / (t ? 10 : 1)) * (t ? 10 : 1), Cn = /^#[a-f\d]{6}$/i, wn = (e) => typeof e == "string" && /^[a-zA-Z0-9._:-]{1,80}$/.test(e);
function va(e) {
  return String(e).replace(/\r\n?/g, `
`).replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").toWellFormed();
}
const en = (e) => e.shapes.concat(e.connectors), cl = (e) => e.shapes.length + e.connectors.length;
function jo(e) {
  if (!e.length || e.length > ze.pages || e.some((t) => cl(t) > ze.perPage) || e.reduce((t, n) => t + cl(n), 0) > ze.total || // Leave room for escaped text and markup when reopening our own XML.
  e.reduce(
    (t, n) => en(n).reduce(
      (o, a) => o + 6 * (a.label.length + (a.detail?.length || 0)) + x2(a.icon).length,
      t
    ),
    0
  ) > 9e6)
    throw Error(f("Dit diagram heeft te veel pagina’s, vormen of verbindingen."));
}
function Hn(e = "p1", t = f("Pagina {number}", { number: 1 })) {
  return { id: e, name: t, width: 1200, height: 800, shapes: [], connectors: [] };
}
function $2(e) {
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
  } : e === "text" ? { fill: "none", stroke: "none", color: "#1e354f" } : e === "lane" ? { ...Wo(5), fill: "#f6f8fb", stroke: "#c2d0e0", bold: !0 } : Wo(e === "note" || e === "decision" ? 2 : e === "terminator" ? 1 : e === "database" || e === "server" ? 4 : 0);
}
function ma(e, t, n = {}) {
  const o = It.get(t);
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
    ...$2(t),
    ...n
  };
}
function ms(e, t, n, o = {}) {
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
    ...ci,
    ...o
  };
}
function $o(e, t) {
  const n = new Set(e.map(({ id: a }) => a));
  let o = n.size + 1;
  for (; n.has(t + o); ) o++;
  return t + o;
}
function Fa(e, t) {
  const n = qe(Math.round(e.w), Rn, t.width), o = qe(Math.round(e.h), Rn, t.height);
  return {
    ...e,
    w: n,
    h: o,
    x: qe(Math.round(e.x), 0, t.width - n),
    y: qe(Math.round(e.y), 0, t.height - o)
  };
}
function M3(e, t, n = {}, o) {
  const a = ma($o(en(e), "s"), t, n);
  if (n.x != null || n.y != null) return Fa(a, e);
  const s = Mn((o?.x || e.width / 2) - a.w / 2), i = Mn((o?.y || e.height / 2) - a.h / 2), r = e.shapes.filter((u) => u.type !== "lane" && u.type !== "zone");
  let l;
  for (let u = 0; u < 80; u++) {
    const h = Math.round(Math.sqrt(u)), p = u - h * h, m = p < 0 ? -p : p - h, v = p < 0 ? h + p : -p;
    if (l = Fa({ ...a, x: s + m * (a.w + 30), y: i + v * (a.h + 30) }, e), !r.some((g) => ra(l, g))) return l;
  }
  const d = cl(e) % 12 * 20;
  return Fa({ ...a, x: s + d, y: i + d }, e);
}
function ra(e, t) {
  return e.x < t.x + t.w && e.x + e.w > t.x && e.y < t.y + t.h && e.y + e.h > t.y;
}
function Yu(e, t) {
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
  const o = new Set(t), a = (s) => {
    if (!o.has(s.id)) return s;
    const i = typeof n == "function" ? n(s) : n, r = { ...s, ...i };
    return s.type ? Fa(r, e) : r;
  };
  return { ...e, shapes: e.shapes.map(a), connectors: e.connectors.map(a) };
}
function Ju(e, t) {
  const n = fc(e, t), o = e.shapes.filter((s) => n.has(s.id)), a = e.connectors.filter((s) => n.has(s.from) && n.has(s.to));
  return { shapes: o, connectors: a, selection: [...t] };
}
function C3(e, t, n, o) {
  const a = n.filter((C) => C.bendX != null), s = Math.min(...t.map((C) => C.x), ...a.map((C) => C.bendX)), i = Math.min(...t.map((C) => C.y), ...a.map((C) => C.bendY)), r = Math.max(...t.map((C) => C.x + C.w), ...a.map((C) => C.bendX)) - s, l = Math.max(...t.map((C) => C.y + C.h), ...a.map((C) => C.bendY)) - i, d = Math.max(e.width, r), u = Math.max(e.height, l), h = qe(s + o, 0, d - r), p = qe(i + o, 0, u - l), m = { dx: h - s, dy: p - i, width: d, height: u };
  if (!t.some(Ft)) return m;
  const v = Math.max(0, ...e.shapes.map((C) => C.x + C.w)), g = Math.max(0, ...e.shapes.map((C) => C.y + C.h)), b = [
    [h, p],
    [s + r + 30, i],
    [s, i + l + 30],
    [s - r - 30, i],
    [s, i - l - 30],
    [v + 30, i],
    [s, g + 30],
    [v + 30, 0],
    [0, g + 30]
  ], x = (C, S) => S > C ? Math.min(ze.side, S + 24) : C;
  let k;
  for (const [C, S] of b) {
    if (C < 0 || S < 0 || C + r > ze.side || S + l > ze.side || e.shapes.some((O) => ra(O, { x: C, y: S, w: r, h: l }))) continue;
    const z = { dx: C - s, dy: S - i, width: x(d, C + r), height: x(u, S + l) };
    (!k || z.width * z.height < k.width * k.height) && (k = z);
  }
  return k || m;
}
function S3(e, { shapes: t, connectors: n, selection: o }, a = 30) {
  if (!t.length) return { page: e, selection: [] };
  const { dx: s, dy: i, width: r, height: l } = C3(e, t, n, a), d = { ...e, width: r, height: l, shapes: [...e.shapes], connectors: [...e.connectors] }, u = /* @__PURE__ */ new Map();
  for (const h of t) {
    const p = $o(en(d), "s");
    u.set(h.id, p), d.shapes.push({ ...h, id: p, x: h.x + s, y: h.y + i });
  }
  for (const h of n) {
    const p = u.get(h.from), m = u.get(h.to);
    p && m && d.connectors.push({
      ...ps(h, d, s, i),
      id: $o(en(d), "c"),
      from: p,
      to: m
    });
  }
  return { page: d, selection: o ? o.map((h) => u.get(h)).filter(Boolean) : [...u.values()] };
}
const Ao = { fill: "#f2f7ff", stroke: "#9ebce9", color: "#24558e" }, Wi = { fill: "#f8fafc", stroke: "#b9c9dc", color: "#405875" }, gs = { fill: "#f0faf7", stroke: "#8dcabf", color: "#14665d" }, z3 = { fill: "#f7f5ff", stroke: "#b8a8ed", color: "#5d4297" }, M2 = { fill: "#e5f8ee", stroke: "#7fc3a5", color: "#146241" }, _3 = { fill: "#fff1ef", stroke: "#e9a29e", color: "#8a3633" }, vc = { stroke: "#7990aa", dashed: !0 };
function E3({ title: e, zone: t, system: n, link: o }) {
  e(f("Architectuur van de webwinkel")), t("edge", f("Toegang"), "internet", 24, 108, 264, 584, Wi), t("apps", f("Kubernetes-cluster"), "kubernetes", 316, 108, 568, 584, Ao), t("managed", f("Beheerde diensten"), "cloud", 912, 108, 264, 584, gs), n("web", "app", f("Webwinkel"), f("Browser"), 49, 190), n("front", "cloudflare", "Cloudflare", f("Firewall en TLS"), 49, 372), n("mobile", "phone", f("Mobiele app"), "iOS / Android", 49, 554), n("auth", "identity", f("Identiteit"), "OpenID Connect", 341, 190), n("gateway", "gateway", f("API-gateway"), f("Verkeer regelen"), 341, 372), n("metrics", "metrics", f("Monitoring"), f("Logs en metingen"), 341, 554), n("catalog", "nodejs", f("Catalogus-API"), "Node.js", 645, 190), n("orders", "order", f("Bestel-API"), f("Winkelwagen"), 645, 372), n("queue", "queue", f("Wachtrij"), f("Bestelberichten"), 645, 554), n("cache", "redis", "Redis", f("Productcache"), 937, 190), n("db", "postgresql", "PostgreSQL", f("Bestellingen"), 937, 372), n("mail", "email", f("E-maildienst"), f("Ontvangstbewijzen"), 937, 554), o("web", "front", "HTTPS"), o("mobile", "front", "HTTPS"), o("front", "gateway", "TLS"), o("gateway", "auth", "OIDC", "both"), o("gateway", "metrics", f("Loggen"), "end", vc), o("gateway", "orders", "POST"), o("orders", "catalog", "GET"), o("catalog", "cache", f("Lezen")), o("orders", "db", "SQL"), o("orders", "queue", f("Publiceren")), o("queue", "mail", f("Taak"));
}
function O3({ title: e, system: t, add: n, link: o }) {
  e(f("Aanvragen goedkeuren")), t("a", "inbox", f("Nieuw verzoek"), f("Webformulier"), 36, 190, 224, Ao), t("b", "review", f("Controleer gegevens"), f("Servicedesk"), 328, 190, 248), n("c", "decision", f("Compleet?"), 650, 157, 184, 154, { fontSize: 20, bold: !0 }), t("d", "worker", f("Verwerk verzoek"), f("Operaties"), 924, 190, 236, gs), t("e", "message", f("Vraag aanvulling"), f("Aanvrager"), 328, 492, 248, _3), t("f", "check", f("Afgerond"), f("Bevestiging verstuurd"), 924, 492, 236, M2), o("a", "b"), o("b", "c"), o("c", "d", f("Ja"), "end", { stroke: "#17856b" }), o("c", "e", f("Nee"), "end", { stroke: "#c44c5a" }), o("e", "b", f("Opnieuw indienen"), "end", vc), o("d", "f", f("Bevestigen"));
}
function j3({ title: e, zone: t, system: n, link: o }) {
  e(f("Bedrijfsnetwerk")), t("private", f("Privénetwerk"), "lock", 310, 112, 868, 572, Ao), t("servers", f("Datacenter"), "building", 623, 168, 534, 454, Wi), n("internet", "internet", f("Internet"), f("Openbaar netwerk"), 42, 182), n("branch", "building", f("Vestiging"), "VPN", 42, 378), n("work", "laptop", f("Thuiswerkplek"), f("Medewerkers"), 42, 564), n("wall", "firewall", f("Firewall"), "WAN", 338, 182), n("switch", "switch", f("Switch"), "LAN", 338, 378), n("remote", "lock", f("VPN-gateway"), "IPsec", 338, 564), n("a", "linux", f("Webserver"), "Linux", 648, 255), n("b", "server", f("Bestandsserver"), "SMB", 648, 462), n("c", "postgresql", "PostgreSQL", f("Database"), 922, 255), n("d", "backup", f("Back-up"), f("Nachtelijke kopie"), 922, 462), o("internet", "wall", "TLS", "both"), o("wall", "switch", "", "both"), o("branch", "switch", "VPN", "both"), o("work", "remote", "", "both"), o("remote", "switch", "", "both"), o("switch", "a", "", "both"), o("switch", "b", "", "both"), o("a", "c", "SQL", "both"), o("b", "d"), o("c", "d", "", "end", vc);
}
function A3({ title: e, zone: t, system: n, add: o, link: a }) {
  e(f("Van broncode naar productie")), t("build", f("Bouwen en testen"), "git", 24, 108, 1152, 230, Wi), t("deploy", f("Uitrollen"), "cloud", 24, 394, 1152, 284, Ao), n("code", "github", "GitHub", f("Wijzigingsvoorstel"), 54, 194), n("ci", "jenkins", "Jenkins", f("Unit-tests"), 346, 194), n("image", "docker", "Docker", f("Container bouwen"), 638, 194), n("repo", "container", f("Register"), f("Versie opslaan"), 908, 194), n("stage", "kubernetes", f("Testomgeving"), "Kubernetes", 908, 492), o("qa", "decision", f("Test geslaagd?"), 657, 465, 176, 142, { fontSize: 18, bold: !0 }), n("prod", "kubernetes", f("Productie"), f("Gefaseerde uitrol"), 346, 492, 214, gs), n("observe", "metrics", f("Monitoring"), f("Fouten en snelheid"), 54, 492), a("code", "ci"), a("ci", "image"), a("image", "repo"), a("repo", "stage"), a("stage", "qa"), a("qa", "prod", f("Ja"), "end", { stroke: "#17856b" }), a("qa", "image", f("Nee"), "end", { stroke: "#c44c5a", dashed: !0 }), a("prod", "observe");
}
function L3({ title: e, system: t, link: n }) {
  e(f("Productorganisatie")), t("a", "team", "Maya Chen", f("Directie"), 480, 106, 240, Ao), [
    ["Alex Kim", f("Product"), "Omar Ali", f("Ontwerp"), "Eva Vos", f("Onderzoek"), z3],
    ["Noah Santos", f("Techniek"), "Lin Yu", f("Platform"), "Iris Bakker", f("Data"), Ao],
    ["Sara Park", f("Operaties"), "Elio Diaz", f("Planning"), "Sam Lewis", f("Service"), gs]
  ].forEach(([a, s, i, r, l, d, u], h) => {
    const p = 216 + 384 * h, m = "manager" + h;
    t(m, "team", a, s, p - 108, 322, 216, u), t(m + "a", "person", i, r, p - 184, 538, 180), t(m + "b", "person", l, d, p + 4, 538, 180), n("a", m, "", "none"), n(m, m + "a", "", "none"), n(m, m + "b", "", "none");
  });
}
function T3({ title: e, zone: t, system: n, link: o }) {
  e(f("Incidenten oplossen")), t("requester", f("Aanvrager"), "person", 24, 106, 1152, 180, Wi), t("support", f("Servicedesk"), "team", 24, 302, 1152, 180, Ao), t("ops", f("Technisch team"), "worker", 24, 498, 1152, 180, gs), n("a", "inbox", f("Melden"), f("Nieuw incident"), 119, 174, 208), n("b", "review", f("Beoordelen"), f("Prioriteit kiezen"), 240, 370, 208), n("c", "search", f("Onderzoeken"), f("Oorzaak vinden"), 441, 566, 208), n("d", "worker", f("Oplossen"), f("Herstel testen"), 738, 566, 208), n("e", "email", f("Terugkoppelen"), f("Oplossing delen"), 738, 370, 208), n("f", "check", f("Bevestigen"), f("Incident sluiten"), 894, 174, 208, M2), o("a", "b"), o("b", "c"), o("c", "d"), o("d", "e"), o("e", "f");
}
const Qu = new Map(Object.entries({ architecture: E3, flowchart: O3, network: j3, delivery: A3, organization: L3, swimlane: T3 }));
function mc(e, t) {
  if (!Qu.has(t) || e.shapes.length || e.connectors.length)
    throw Error(f("Kies een sjabloon voor een lege pagina."));
  const n = [], o = [];
  function a(d, u, h, p, m, v, g, b = {}) {
    n.push(ma(d, u, { x: p, y: m, w: v, h: g, label: h, ...b }));
  }
  function s(d) {
    a("title", "heading", d, 36, 21, 1060, 61);
  }
  function i(d, u, h, p, m, v, g = 214, b = {}) {
    a(d, "system", h, m, v, g, 88, { ...b, icon: u, detail: p });
  }
  function r(d, u, h, p, m, v, g, b) {
    a(d, "zone", u, p, m, v, g, { ...b, icon: h });
  }
  function l(d, u, h = "", p = "end", m = {}) {
    o.push(ms("link" + o.length, d, u, { label: h, arrows: p, ...m }));
  }
  return Qu.get(t)({ title: s, system: i, zone: r, add: a, link: l }), { ...e, width: 1200, height: 740, shapes: n, connectors: o };
}
const P3 = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], ft = (e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
function dl(e, t) {
  return {
    x: t.includes("w") ? e.x : t.includes("e") ? e.x + e.w : ft(e).x,
    y: t.includes("n") ? e.y : t.includes("s") ? e.y + e.h : ft(e).y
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
function D3(e, t, n, o, a) {
  let { x: s, y: i, w: r, h: l } = e;
  const d = Mn(n.x, a), u = Mn(n.y, a);
  if (t.includes("e") && (r = qe(d - s, Rn, o.width - s)), t.includes("s") && (l = qe(u - i, Rn, o.height - i)), t.includes("w")) {
    const h = s + r;
    s = qe(d, 0, h - Rn), r = h - s;
  }
  if (t.includes("n")) {
    const h = i + l;
    i = qe(u, 0, h - Rn), l = h - i;
  }
  return { x: s, y: i, w: r, h: l };
}
function e1(e, t, n, o, a) {
  let s = 4, i = null;
  for (const r of n)
    for (const l of [0, 0.5, 1]) {
      const d = r[o] + l * r[a], u = d - (e + l * t);
      Math.abs(u) < Math.abs(s) && (s = u, i = d);
    }
  return { value: i == null ? e : Math.round(e + s), guide: i };
}
function C2(e, t, n, o) {
  const a = Vo(e.shapes.filter((v) => t.has(v.id))), s = e.shapes.filter((v) => !t.has(v.id)), i = Mn(a.x + n.x, o), r = Mn(a.y + n.y, o), l = e1(i, a.w, o ? s : [], "x", "w"), d = e1(r, a.h, o ? s : [], "y", "h"), u = qe(l.value, 0, e.width - a.w) - a.x, h = qe(d.value, 0, e.height - a.h) - a.y, p = e.shapes.map((v) => t.has(v.id) ? { ...v, x: v.x + u, y: v.y + h } : v), m = e.connectors.map(
    (v) => t.has(v.from) && t.has(v.to) ? ps(v, e, u, h) : v
  );
  return { page: { ...e, shapes: p, connectors: m }, guides: { x: l.guide, y: d.guide } };
}
function t1(e, t, n, o) {
  const a = e.toSorted((l, d) => l[n] - d[n]), s = (t[o] - e.reduce((l, d) => l + d[o], 0)) / (a.length - 1);
  let i = t[n];
  const r = /* @__PURE__ */ new Map();
  for (const l of a)
    r.set(l.id, Math.round(i)), i += l[o] + s;
  return (l) => ({
    ...l,
    [n]: qe(r.get(l.id), t[n], t[n] + t[o] - l[o])
  });
}
function S2(e, t, n) {
  const o = n.filter(Ft);
  if (!o.length) return t;
  const a = new Map(t.shapes.map((d) => [d.id, d])), s = new Set(o.map((d) => d.id)), i = /* @__PURE__ */ new Map();
  for (const d of o) {
    const u = a.get(d.id), h = { x: u.x - d.x, y: u.y - d.y };
    if (!(!h.x && !h.y))
      for (const p of e.shapes)
        (p === d || vs(d, p)) && i.set(p.id, h);
  }
  if (!i.size) return t;
  const r = t.shapes.map((d) => {
    const u = i.get(d.id);
    return !u || s.has(d.id) ? d : {
      ...d,
      x: qe(d.x + u.x, 0, e.width - d.w),
      y: qe(d.y + u.y, 0, e.height - d.h)
    };
  }), l = t.connectors.map((d) => {
    const u = i.get(d.from);
    return u && u === i.get(d.to) ? ps(d, e, u.x, u.y) : d;
  });
  return { ...t, shapes: r, connectors: l };
}
function I3(e, t, n) {
  const o = new Set(t), a = e.shapes.filter(({ id: v }) => o.has(v));
  if (!a.length) return e;
  if (["back", "front"].includes(n)) {
    const v = e.shapes.filter(({ id: g }) => !o.has(g));
    return { ...e, shapes: n === "back" ? [...a, ...v] : [...v, ...a] };
  }
  const { roots: s } = hc(a);
  if (s.length < 2) return e;
  const i = Vo(s), { x: r, y: l, w: d, h: u } = i, h = {
    left: (v) => ({ ...v, x: r }),
    center: (v) => ({ ...v, x: r + Math.round((d - v.w) / 2) }),
    right: (v) => ({ ...v, x: r + d - v.w }),
    top: (v) => ({ ...v, y: l }),
    middle: (v) => ({ ...v, y: l + Math.round((u - v.h) / 2) }),
    bottom: (v) => ({ ...v, y: l + u - v.h })
  };
  if (s.length >= 3 && (h.horizontal = t1(s, i, "x", "w"), h.vertical = t1(s, i, "y", "h")), !Object.hasOwn(h, n)) return e;
  const p = new Set(s), m = e.shapes.map((v) => {
    if (!p.has(v)) return v;
    const g = h[n](v);
    return g.x === v.x && g.y === v.y ? v : g;
  });
  return S2(e, { ...e, shapes: m }, s);
}
const Gi = '"Source Sans 3", "Segoe UI", Arial, sans-serif';
let Er;
function R3(e, t) {
  return typeof document > "u" ? (n) => [...n].length * e * 0.55 : (Er ||= document.createElement("canvas").getContext("2d"), Er.font = (t ? "bold " : "") + e + "px " + Gi, (n) => Er.measureText(n).width);
}
function N3(e, t, n, o) {
  const a = [];
  for (const s of e.split(`
`)) {
    let i = "";
    for (const r of s.split(/\s+/)) {
      let l = i ? i + " " + r : r;
      if (i && n(l) > t && (a.push(i), l = r), a.length > o) return a;
      if (n(l) <= t) {
        i = l;
        continue;
      }
      i = "";
      for (const d of r) {
        if (i && n(i + d) > t && (a.push(i), i = ""), a.length > o) return a;
        i += d;
      }
    }
    if (a.push(i), a.length > o) break;
  }
  return a;
}
function pi(e, t, n, o) {
  const a = R3(n, o), s = n * 1.18, i = Math.max(1, Math.floor(t.h / s)), r = N3(e, t.w, a, i);
  if (r.length > i) {
    r.length = i;
    const l = [...r.at(-1)];
    for (; l.length && a(l.join("") + "…") > t.w; ) l.pop();
    r[i - 1] = l.join("") + "…";
  }
  return {
    lines: r,
    step: s,
    x: t.x,
    y: t.y - (r.length - 1) * s / 2,
    width: Math.max(...r.map(a)),
    height: r.length * s
  };
}
function z2(e, t) {
  const n = e.arrows === "both" ? " ↔ " : e.arrows === "none" ? " — " : " → ", o = t(e.from) + n + t(e.to);
  return e.label ? e.label + " · " + o : o;
}
function B3(e) {
  return e.slice(1).map((t, n) => {
    const o = e[n], a = t.x - o.x, s = t.y - o.y;
    return { x: o.x + a / 2, y: o.y + s / 2, dx: a, dy: s, length: Math.hypot(a, s) };
  }).sort((t, n) => n.length - t.length);
}
function* V3(e, t, n) {
  const o = B3(e).slice(0, 4);
  for (const { x: a, y: s, dx: i, dy: r } of o)
    yield { x: a, y: s }, yield { x: a + i / 4, y: s + r / 4 }, yield { x: a - i / 4, y: s - r / 4 };
  for (const { x: a, y: s, dx: i, dy: r } of o) {
    const l = Math.abs(i) >= Math.abs(r);
    for (const d of [-1, 1])
      l ? yield { x: a, y: s + d * (n / 2 + 5) } : yield { x: a + d * (t / 2 + 5), y: s };
  }
}
function q3(e, t, n) {
  const o = (r) => pi(e, { ...n, w: r, h: 55 }, 15, !1), a = o(200);
  if (t.some((r) => r.y !== n.y)) return a;
  const s = Math.abs(t.at(-1).x - t[0].x) - 30;
  if (s < 30 || s >= a.width) return a;
  const i = o(s);
  return i.lines.at(-1).endsWith("…") ? a : i;
}
function F3(e, t, n, o, a) {
  if (!e) return { label: n };
  const s = q3(e, t, n), i = s.width + 16, r = s.height + 10, l = ({ x: h, y: p }) => ({ x: h - i / 2, y: p - r / 2, w: i, h: r }), d = (h) => {
    const p = l(h);
    return p.x >= 0 && p.y >= 0 && p.x + i <= o.width && p.y + r <= o.height && !o.occupied.some((m) => ra(p, m));
  };
  let u = n;
  if (a && (a.x ? i : r) > a.step) {
    const h = { x: n.x + a.x * (i / 2 + 5), y: n.y + a.y * (r / 2 + 5) };
    d(h) && (u = h);
  }
  if (!d(u)) {
    for (const h of V3(t, i, r))
      if (d(h)) {
        u = h;
        break;
      }
  }
  return o.occupied.push(l(u)), { label: u, caption: { ...s, x: u.x, y: s.y + u.y - n.y } };
}
const to = 20, Ds = 7, n1 = 30, o1 = (e, t) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
function gc(e, t, n) {
  return Math.min(e.x, t.x) < n.x + n.w + Ds && Math.max(e.x, t.x) > n.x - Ds && Math.min(e.y, t.y) < n.y + n.h + Ds && Math.max(e.y, t.y) > n.y - Ds;
}
function _2(e, t) {
  for (let n = 1; n < e.length; n++)
    if (gc(e[n - 1], e[n], t)) return !0;
  return !1;
}
function a1(e, t, n) {
  const o = ft(e);
  return [
    { x: o.x, y: e.y - to, axis: "y" },
    { x: e.x + e.w + to, y: o.y, axis: "x" },
    { x: o.x, y: e.y + e.h + to, axis: "y" },
    { x: e.x - to, y: o.y, axis: "x" }
  ].filter(
    (s) => s.x >= 4 && s.y >= 4 && s.x <= n.width - 4 && s.y <= n.height - 4 && !t.some((i) => i !== e && gc(o, s, i))
  );
}
function s1(e, t, n, o, a, s) {
  const i = /* @__PURE__ */ new Set([4, s - 4, t[o], n[o]]);
  for (const r of e)
    i.add(Math.max(4, Math.floor(r[o]) - to)), i.add(Math.min(s - 4, Math.ceil(r[o] + r[a]) + to));
  return [...i].sort((r, l) => r - l);
}
function H3(e, t) {
  let n = 0, o = e.length;
  for (; n < o; ) {
    const a = n + o >> 1;
    e[a].score <= t.score ? o = a : n = a + 1;
  }
  e.splice(n, 0, t);
}
function U3(e, t) {
  const n = [t];
  for (; e; ) {
    const { x: o, y: a } = e, s = n.at(-1), i = n.at(-2);
    i && (o === s.x && o === i.x || a === s.y && a === i.y) && n.pop(), n.push({ x: o, y: a }), e = e.previous;
  }
  return n.reverse();
}
function K3(e, t, n, o, a, s) {
  const i = s1(a, e, t, "x", "w", s.width), r = s1(a, e, t, "y", "h", s.height), l = /* @__PURE__ */ new Map(), d = [];
  function u(m, v, g, b) {
    const x = i[m], k = r[v];
    if (x == null || k == null) return;
    const C = { x, y: k, i: m, j: v, axis: g, previous: b }, S = b.cost + o1(b, C) + (b.axis !== g ? n1 : 0), z = (v * i.length + m) * 2 + +(g === "y");
    l.get(z) <= S || b.previous && a.some((O) => gc(b, C, O)) || (l.set(z, S), H3(d, { ...C, cost: S, id: z, score: S + o1(C, t) }));
  }
  for (const m of n)
    u(i.indexOf(m.x), r.indexOf(m.y), m.axis, { ...e, axis: m.axis, cost: 0 });
  let h, p = 1 / 0;
  for (let m = 0; d.length && m < 400 && s.remaining > 0; m++) {
    s.remaining--;
    const v = d.pop();
    if (v.score >= p) break;
    if (l.get(v.id) < v.cost) continue;
    const g = o.find((b) => b.x === v.x && b.y === v.y);
    if (g) {
      const b = v.score + (g.axis !== v.axis ? n1 : 0);
      b < p && (h = v, p = b);
    }
    u(v.i + 1, v.j, "x", v), u(v.i - 1, v.j, "x", v), u(v.i, v.j + 1, "y", v), u(v.i, v.j - 1, "y", v);
  }
  return h && U3(h, t);
}
function W3(e, t, n, o, a) {
  const s = ft(e), i = ft(t);
  if (s.x !== i.x && s.y !== i.y) return;
  const r = s.y === i.y ? "y" : "x", l = Vo([e, t, ...n]), d = r === "y" ? "h" : "w", u = r === "y" ? o.height : o.width, h = Math.floor(l[r]) - to, p = Math.ceil(l[r] + l[d]) + to, m = s[r] - h > p - s[r] ? [p, h] : [h, p];
  for (const v of m) {
    if (v < 4 || v > u - 4) continue;
    const g = [s, { ...s, [r]: v }, { ...i, [r]: v }, i];
    if (a(g)) return g;
  }
}
function i1(e, t, n, o, a) {
  if (!o.remaining) return;
  const s = (k, C) => C !== e && C !== t && _2(k, C), i = a.filter((k) => s(n, k));
  if (!i.length) return n;
  const r = (k) => !a.some((C) => s(k, C)), l = W3(e, t, i, o, r);
  if (l) return l;
  const d = a1(e, a, o), u = a1(t, a, o);
  if (!d.length || !u.length) return;
  const { x: h, y: p, w: m, h: v } = Vo([e, t]), g = { x: h - 140, y: p - 140, w: m + 280, h: v + 280 }, b = /* @__PURE__ */ new Set([e, t, ...i.slice(0, 18)]);
  for (const k of a) {
    if (b.size >= 20) break;
    ra(k, g) && b.add(k);
  }
  const x = K3(ft(e), ft(t), d, u, [...b], o);
  if (x && r(x)) return x;
}
function G3(e, t, n, o) {
  const a = i1(e, t, n, o, o.occupied);
  return a || o.occupied.length === o.shapes.length ? a : i1(e, t, n, o, o.shapes);
}
function X3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of e) {
    if (o.route !== "orthogonal" || o.bendX != null) continue;
    const a = [o.from, o.to].sort().join("/");
    t.has(a) || t.set(a, []), t.get(a).push(o);
  }
  const n = /* @__PURE__ */ new Map();
  for (const o of t.values()) o.length > 1 && n.set(o[0].id, o);
  return n;
}
function r1(e, t) {
  return { x: Math.sign(e.y - t.y), y: Math.sign(t.x - e.x) };
}
function l1(e, t, n) {
  const o = ft(t), a = n ? "y" : "x", s = (n ? t.h : t.w) / 2, i = Math.abs(n ? e.x - o.x : e.y - o.y), r = (n ? t.w : t.h) / 2, l = i / r;
  let d = 0;
  if (t.type === "decision" && (d = s * l), t.type === "ellipse" && (d = s * (1 - Math.sqrt(1 - l * l))), t.type === "terminator") {
    const u = Math.min(r, s), h = Math.max(0, i - (r - u));
    d = u - Math.sqrt(u * u - h * h);
  }
  e[a] -= Math.sign(e[a] - o[a]) * d;
}
function Z3(e, t, n, o, a) {
  const s = e.map((i, r) => {
    const l = t[r - 1], d = t[r];
    return {
      x: i.x + (l?.x || d?.x || 0) * n,
      y: i.y + (l?.y || d?.y || 0) * n
    };
  });
  return l1(s[0], o, t[0].x !== 0), l1(s.at(-1), a, t.at(-1).x !== 0), s;
}
function Y3(e, t, n, o, a, s) {
  if (t.length < 2) return;
  const i = t.slice(1).map((h, p) => r1(t[p], h)), r = (h, p) => p.x ? h.w : h.h, l = Math.min(r(n, i[0]), r(o, i.at(-1))), d = Math.min(32, l * 0.5 / (e.length - 1)), u = (h) => {
    for (const [p, m] of h.entries()) {
      if (m.x < 0 || m.y < 0 || m.x > a.width || m.y > a.height) return !1;
      if (p) {
        const v = r1(h[p - 1], m);
        if (v.x !== i[p - 1].x || v.y !== i[p - 1].y) return !1;
      }
    }
    return !a.occupied.some((p) => p !== n && p !== o && _2(h, p));
  };
  for (let h = 0; h < 4; h++) {
    const p = d / 2 ** h, m = e.map((b, x) => Z3(t, i, (x - (e.length - 1) / 2) * p, n, o));
    if (!m.every(u)) continue;
    const v = i[0], g = i.every((b) => b.x === v.x && b.y === v.y);
    e.forEach((b, x) => {
      const k = b.from === n.id ? m[x] : m[x].reverse(), C = x === 0 ? -1 : x === e.length - 1 ? 1 : 0, S = g && C ? { x: C * v.x, y: C * v.y, step: p } : null;
      s.set(b.id, { points: k, outside: S });
    });
    return;
  }
}
function _t(e, t) {
  const { x: n, y: o } = ft(e), a = t.x - n, s = t.y - o, i = Math.abs(a) * 2 / e.w, r = Math.abs(s) * 2 / e.h;
  let l = Math.max(i, r);
  return e.type === "decision" && (l = i + r), e.type === "ellipse" && (l = Math.hypot(i, r)), e.type === "data" && (l = Math.max(r, i / 0.86)), e.type === "document" && s > 0 && (l = Math.max(i, r / 0.72)), { x: n + a / (l || 1), y: o + s / (l || 1) };
}
function J3(e, t, n) {
  const o = ft(e), a = ft(t), s = Math.abs(a.x - o.x) - (e.w + t.w) / 2, i = Math.abs(a.y - o.y) - (e.h + t.h) / 2;
  if (s > 35 && i > 35 && e.type === "decision") {
    const u = { x: o.x, y: a.y };
    return [_t(e, u), u, _t(t, u)];
  }
  if (s < 10 && i < 10) {
    const u = Math.max(e.x + e.w, t.x + t.w) + 22, h = u <= n - 4 ? u : Math.max(4, Math.min(e.x, t.x) - 22), p = { x: h, y: o.y }, m = { x: h, y: a.y };
    return [_t(e, p), p, m, _t(t, m)];
  }
  if (i >= 10 && (s < 10 || i > 50)) {
    const u = (a.y > o.y ? e.y + e.h + t.y : t.y + t.h + e.y) / 2, h = { x: o.x, y: u }, p = { x: a.x, y: u };
    return [_t(e, h), h, p, _t(t, p)];
  }
  const r = (a.x > o.x ? e.x + e.w + t.x : t.x + t.w + e.x) / 2, l = { x: r, y: o.y }, d = { x: r, y: a.y };
  return [_t(e, l), l, d, _t(t, d)];
}
function Q3(e, t, n, o) {
  if (o) return [_t(e, n), n, _t(t, n)];
  const a = ft(e), s = ft(t), i = (g, b, x) => g >= Math.min(b, x) && g <= Math.max(b, x), r = (g) => Math.abs(n.y - ft(g).y) >= g.h / 2, l = i(n.x, a.x, s.x) && r(e) && r(t), d = !l && i(n.y, a.y, s.y), u = l || !d && r(e), h = l || !d && !u, p = (g, b) => b ? { x: g.x, y: n.y } : { x: n.x, y: g.y }, m = p(a, u), v = p(s, h);
  return [_t(e, m), m, n, v, _t(t, v)];
}
function ev(e) {
  const t = e.slice(1).map((o, a) => Math.hypot(o.x - e[a].x, o.y - e[a].y));
  let n = t.reduce((o, a) => o + a, 0) / 2;
  for (const [o, a] of t.entries()) {
    if (n <= a && a > 0) {
      const s = n / a;
      return {
        x: e[o].x + s * (e[o + 1].x - e[o].x),
        y: e[o].y + s * (e[o + 1].y - e[o].y)
      };
    }
    n -= a;
  }
  return e[0];
}
function c1(e, t, n) {
  if (!t) return "";
  const o = Math.atan2(e.y - t.y, e.x - t.x), a = n + 7, s = Math.cos(o) * a, i = Math.sin(o) * a;
  return `M${e.x} ${e.y}l${-s - i * 0.45} ${-i + s * 0.45}l${i * 0.9} ${-s * 0.9}Z`;
}
function tv(e) {
  const t = (o) => o.x + " " + o.y;
  let n = "M" + t(e[0]);
  for (let o = 1; o < e.length; o++) {
    const a = e[o], s = e[o - 1], i = e[o + 1];
    if (!i || s.x === i.x || s.y === i.y) {
      n += "L" + t(a);
      continue;
    }
    const r = (u) => Math.hypot(a.x - u.x, a.y - u.y), l = Math.min(13, r(s) / 2, r(i) / 2), d = (u) => t({
      x: a.x + (u.x - a.x) * l / r(u),
      y: a.y + (u.y - a.y) * l / r(u)
    });
    n += "L" + d(s) + "Q" + t(a) + " " + d(i);
  }
  return n;
}
function E2(e, t = 12e3, n = 12e3) {
  const o = [...e.values()].filter((a) => !Ft(a));
  return { shapes: o, occupied: [...o], width: t, height: n, remaining: 12e3 };
}
function O2(e, t, n) {
  const o = J3(e, t, n.width), a = G3(e, t, o, n);
  return !a || a === o ? o : (a[0] = _t(e, a[1]), a[a.length - 1] = _t(t, a.at(-2)), a);
}
function j2(e) {
  return e.filter((t, n) => n === 0 || t.x !== e[n - 1].x || t.y !== e[n - 1].y);
}
function nv(e, t, n = E2(t), o) {
  const a = t.get(e.from), s = t.get(e.to), i = e.bendX != null ? { x: e.bendX, y: e.bendY } : null, r = e.route === "straight", l = i ? Q3(a, s, i, r) : r ? [_t(a, ft(s)), _t(s, ft(a))] : o?.points || O2(a, s, n), d = j2(l), u = ev(d);
  return {
    path: tv(d),
    points: d,
    arrows: (e.arrows === "both" ? c1(d[0], d[1], e.strokeWidth) : "") + (e.arrows !== "none" ? c1(d.at(-1), d.at(-2), e.strokeWidth) : ""),
    ...F3(e.label, d, u, n, o?.outside),
    bend: i || u
  };
}
const Or = /* @__PURE__ */ new WeakMap();
function Ja(e) {
  if (Or.has(e)) return Or.get(e);
  const t = new Map(e.shapes.map((i) => [i.id, i])), n = E2(t, e.width, e.height), o = X3(e.connectors), a = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of e.connectors) {
    const r = o.get(i.id);
    if (r) {
      const l = t.get(i.from), d = t.get(i.to);
      Y3(r, j2(O2(l, d, n)), l, d, n, a);
    }
    s.set(i.id, nv(i, t, n, a.get(i.id)));
  }
  return Or.set(e, s), s;
}
const ov = ["width", "height"], av = ["fill"], sv = ["d", "transform", "fill", "stroke"], Xi = {
  __name: "SystemGlyph",
  props: {
    name: { type: String, required: !0 },
    size: { type: Number, default: 40 },
    plain: Boolean
  },
  setup(e) {
    const t = e, n = V(() => w2(t.name, t.plain));
    return (o, a) => n.value ? (y(), $("svg", {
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
      }, null, 8, av)),
      w("path", {
        d: n.value.path,
        transform: n.value.transform,
        fill: n.value.fill,
        stroke: n.value.stroke,
        "stroke-width": "1.8",
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }, null, 8, sv)
    ], 8, ov)) : T("", !0);
  }
}, iv = ["font-family", "fill", "text-anchor"], rv = ["font-size", "font-weight"], lv = ["x", "y"], cv = ["font-size", "x", "y"], uv = {
  __name: "NodeCaption",
  props: { item: { type: Object, required: !0 } },
  setup(e) {
    const t = e;
    function n(a, s, i) {
      const { w: r, h: l, fontSize: d, type: u, icon: h } = a;
      return pt.has(h) ? u === "symbol" ? Math.max(1, Math.min(80, r - 8, l - d - 10)) : Math.max(1, Math.min(u === "zone" ? 30 : 46, r - 2 * s, l * (i ? 0.42 : 0.64))) : 0;
    }
    const o = V(() => {
      const { w: a, h: s, type: i, icon: r, label: l, detail: d, fontSize: u, bold: h } = t.item, p = i === "heading", m = i === "zone", v = pt.has(r), g = p ? 0 : m ? 17 : Math.min(15, Math.round(a * 0.07)), b = i === "symbol", x = v && (a < 126 || b), k = n(t.item, g, x), S = g + (v && !x ? k + (m ? 9 : 13) : 0), z = Math.max(12, a - g - S), O = Math.max(10, Math.round(u * 0.83)), A = !!(d && !m && !x && s >= u * 1.95), q = m ? Math.min(32, s / 2) : s / 2, R = x ? q + k / 2 + 4 : q, B = u * 1.18, W = m ? B : s - (x ? k + 6 : 0) - (A ? O + 8 : 0) - 6, J = pi(l, { x: S, y: R, w: z, h: Math.max(B, W) }, u, h), ue = A ? (O + 6) / 2 : 0, se = A ? pi(d, { x: S, y: R + J.height / 2 + 3, w: z, h: O * 1.2 }, O, !1) : null;
      return {
        x: x ? a / 2 : S,
        y: J.y - ue,
        title: J,
        extra: se,
        detailSize: O,
        glyphX: x ? (a - k) / 2 : g,
        glyphY: x ? Math.max(1, (s - k - u - 5) / 2) : q - k / 2,
        size: k,
        stacked: x,
        plain: m || p || b
      };
    });
    return (a, s) => (y(), $("g", {
      "font-family": c(Gi),
      fill: e.item.color,
      "text-anchor": o.value.stacked ? "middle" : "start",
      "dominant-baseline": "central"
    }, [
      o.value.size ? (y(), Q(Xi, {
        key: 0,
        name: e.item.icon,
        size: o.value.size,
        x: o.value.glyphX,
        y: o.value.glyphY,
        plain: o.value.plain
      }, null, 8, ["name", "size", "x", "y", "plain"])) : T("", !0),
      w("text", {
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 470
      }, [
        (y(!0), $(X, null, ge(o.value.title.lines, (i, r) => (y(), $("tspan", {
          key: r,
          x: o.value.x,
          y: o.value.y + r * o.value.title.step
        }, M(i), 9, lv))), 128))
      ], 8, rv),
      o.value.extra ? (y(), $("text", {
        key: 1,
        "font-size": o.value.detailSize,
        x: o.value.x,
        y: o.value.extra.y,
        "fill-opacity": ".72",
        "font-weight": "440"
      }, M(o.value.extra.lines[0]), 9, cv)) : T("", !0)
    ], 8, iv));
  }
};
function yc(e, t, n) {
  const o = t / 2, a = n / 2, s = Math.min(t * 0.14, n * 0.33), i = Math.min(n * 0.14, t * 0.24), r = `M0 0 H${t} V${n} H0Z`;
  switch (e) {
    case "process":
    case "system":
    case "zone":
    case "heading": {
      const l = Math.min(e === "zone" ? 19 : 13, t / 4, n / 4);
      return [
        `M${l} 0H${t - l}Q${t} 0 ${t} ${l}V${n - l}Q${t} ${n} ${t - l} ${n}H${l}Q0 ${n} 0 ${n - l}V${l}Q0 0 ${l} 0Z`
      ];
    }
    case "terminator": {
      const l = Math.min(o, a);
      return [
        `M${l} 0H${t - l}A${l} ${l} 0 0 1 ${t} ${l}V${n - l}A${l} ${l} 0 0 1 ${t - l} ${n}H${l}A${l} ${l} 0 0 1 0 ${n - l}V${l}A${l} ${l} 0 0 1 ${l} 0Z`
      ];
    }
    case "ellipse":
      return [`M0 ${a}a${o} ${a} 0 1 0 ${t} 0a${o} ${a} 0 1 0 -${t} 0Z`];
    case "decision":
      return [`M${o} 0L${t} ${a} ${o} ${n} 0 ${a}Z`];
    case "document":
      return [`M0 0H${t}V${n - i}C${t * 0.65} ${n - 3 * i} ${t * 0.35} ${n + i} 0 ${n - i}Z`];
    case "data":
      return [`M${s} 0H${t}L${t - s} ${n}H0Z`];
    case "database":
      return [
        `M0 ${i}A${o} ${i} 0 0 1 ${t} ${i}V${n - i}A${o} ${i} 0 0 1 0 ${n - i}Z`,
        `M0 ${i}A${o} ${i} 0 0 0 ${t} ${i}`
      ];
    case "preparation":
      return [`M${s} 0H${t - s}L${t} ${a} ${t - s} ${n}H${s}L0 ${a}Z`];
    case "subprocess":
      return [r, `M${s * 0.66} 0V${n}M${t - s * 0.66} 0V${n}`];
    case "delay": {
      const l = Math.min(t * 0.5, a);
      return [`M0 0H${t - l}A${l} ${a} 0 0 1 ${t - l} ${n}H0Z`];
    }
    case "cloud":
      return [dv(t, n)];
    case "server":
      return [
        r,
        `M0 ${n * 0.24}H${t}M0 ${n * 0.76}H${t} M${s * 0.5} ${n * 0.12}h${s * 0.4}m${s * 0.3} 0h${s * 0.4} M${s * 0.5} ${n * 0.88}h${s * 0.4}m${s * 0.3} 0h${s * 0.4}`
      ];
    case "screen":
      return [
        `M0 0H${t}V${n * 0.78}H0Z M${t * 0.44} ${n * 0.78}V${n}H${t * 0.56}V${n * 0.78}Z`,
        `M${t * 0.22} ${n}H${t * 0.78}`
      ];
    case "actor": {
      const l = Math.min(t * 0.15, n * 0.13);
      return [
        `M${o - l} ${l}a${l} ${l} 0 1 0 ${l * 2} 0a${l} ${l} 0 1 0 ${-l * 2} 0Z`,
        `M${o} ${l * 2}V${a}L${t * 0.26} ${n * 0.72}M${o} ${a}L${t * 0.74} ${n * 0.72}M${t * 0.18} ${n * 0.34}H${t * 0.82}`
      ];
    }
    case "note":
      return [`M0 0H${t - s}L${t} ${s}V${n}H0Z`, `M${t - s} 0V${s}H${t}`];
    case "lane":
      return [r, `M0 ${Math.min(32, n / 2)}H${t}`];
    default:
      return [r];
  }
}
function dv(e, t) {
  const n = (o, a) => e * o + " " + t * a;
  return `M${n(0.24, 0.92)} C${n(-0.06, 0.96)} ${n(-0.07, 0.42)} ${n(0.14, 0.36)}
    C${n(0.11, 0.12)} ${n(0.34, 0.02)} ${n(0.43, 0.14)}
    C${n(0.56, -0.1)} ${n(0.8, 0.02)} ${n(0.8, 0.29)}
    C${n(1.09, 0.29)} ${n(1.04, 0.89)} ${n(0.82, 0.86)}
    C${n(0.76, 1.05)} ${n(0.58, 1.01)} ${n(0.51, 0.91)}
    C${n(0.46, 1.01)} ${n(0.32, 1.04)} ${n(0.24, 0.92)}Z`;
}
function A2({ type: e, w: t, h: n }) {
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
  const [a, s, i] = o[e] || [0.9, 0.86, 0.5];
  return { x: t / 2, y: n * i, w: t * a, h: n * s };
}
const fv = ["transform", "data-item"], hv = ["d"], pv = ["width", "height"], vv = ["d", "stroke", "fill", "pointer-events", "stroke-width", "stroke-dasharray"], mv = ["d", "stroke", "stroke-width"], gv = ["fill", "font-size", "font-weight", "font-family"], yv = ["x", "y"], u1 = {
  __name: "ShapeNode",
  props: { item: { type: Object, required: !0 }, interactive: Boolean },
  setup(e) {
    const t = e, n = V(() => yc(t.item.type, t.item.w, t.item.h)), o = V(
      () => ["system", "zone", "heading"].includes(t.item.type) || t.item.icon || t.item.detail
    ), a = V(() => pi(t.item.label, A2(t.item), t.item.fontSize, t.item.bold));
    return (s, i) => (y(), $("g", {
      transform: "translate(" + e.item.x + " " + e.item.y + ")",
      "data-item": e.interactive ? e.item.id : null
    }, [
      w("title", null, M(e.item.detail ? e.item.label + " · " + e.item.detail : e.item.label), 1),
      e.item.type === "system" && e.item.fill !== "none" ? (y(), $("path", {
        key: 0,
        d: n.value[0],
        transform: "translate(0 3)",
        fill: "#233f69",
        "fill-opacity": ".07"
      }, null, 8, hv)) : T("", !0),
      e.interactive ? (y(), $("rect", {
        key: 1,
        width: e.item.w,
        height: c(Ft)(e.item) ? Math.min(48, e.item.h) : e.item.h,
        fill: "transparent"
      }, null, 8, pv)) : T("", !0),
      w("path", {
        d: n.value[0],
        stroke: e.item.stroke,
        fill: e.item.fill,
        "pointer-events": c(Ft)(e.item) ? "stroke" : null,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, vv),
      n.value[1] ? (y(), $("path", {
        key: 2,
        d: n.value[1],
        stroke: e.item.stroke,
        fill: "none",
        "stroke-width": e.item.strokeWidth
      }, null, 8, mv)) : T("", !0),
      o.value ? (y(), Q(uv, {
        key: 3,
        item: e.item
      }, null, 8, ["item"])) : e.item.label ? (y(), $("text", {
        key: 4,
        fill: e.item.color,
        "font-size": e.item.fontSize,
        "font-weight": e.item.bold ? 650 : 510,
        "font-family": c(Gi),
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, [
        (y(!0), $(X, null, ge(a.value.lines, (r, l) => (y(), $("tspan", {
          key: l,
          x: a.value.x,
          y: a.value.y + l * a.value.step
        }, M(r), 9, yv))), 128))
      ], 8, gv)) : T("", !0)
    ], 8, fv));
  }
}, bv = ["data-item"], wv = { key: 0 }, kv = ["d", "stroke", "stroke-width"], xv = ["d", "stroke", "stroke-width", "stroke-dasharray"], $v = ["d", "fill"], Mv = { key: 3 }, Cv = ["x", "y", "width", "height"], Sv = ["font-family"], zv = ["x", "y"], _v = {
  __name: "ConnectorNode",
  props: {
    item: { type: Object, required: !0 },
    line: { type: Object, required: !0 },
    interactive: Boolean,
    selected: Boolean
  },
  setup(e) {
    const t = e, n = V(() => t.line.caption);
    return (o, a) => (y(), $("g", {
      "data-item": e.interactive ? e.item.id : null,
      fill: "none"
    }, [
      e.item.label ? (y(), $("title", wv, M(e.item.label), 1)) : T("", !0),
      e.interactive ? (y(), $("path", {
        key: 1,
        d: e.line.path,
        stroke: e.selected ? "#9cc7ff" : "transparent",
        "stroke-width": e.selected ? e.item.strokeWidth + 6 : 16
      }, null, 8, kv)) : T("", !0),
      w("path", {
        d: e.line.path,
        stroke: e.item.stroke,
        "stroke-width": e.item.strokeWidth,
        "stroke-dasharray": e.item.dashed ? "7 5" : null
      }, null, 8, xv),
      e.line.arrows ? (y(), $("path", {
        key: 2,
        d: e.line.arrows,
        fill: e.item.stroke
      }, null, 8, $v)) : T("", !0),
      e.item.label ? (y(), $("g", Mv, [
        w("rect", {
          x: e.line.label.x - n.value.width / 2 - 5,
          y: e.line.label.y - n.value.height / 2 - 2,
          width: n.value.width + 10,
          height: n.value.height + 4,
          fill: "#ffffff",
          rx: "4"
        }, null, 8, Cv),
        w("text", {
          fill: "#445c78",
          "font-size": "15",
          "font-weight": "540",
          "font-family": c(Gi),
          "text-anchor": "middle",
          "dominant-baseline": "central"
        }, [
          (y(!0), $(X, null, ge(n.value.lines, (s, i) => (y(), $("tspan", {
            key: i,
            x: n.value.x,
            y: n.value.y + i * n.value.step
          }, M(s), 9, zv))), 128))
        ], 8, Sv)
      ])) : T("", !0)
    ], 8, bv));
  }
}, Ev = {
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
    const t = e, n = V(() => Ja(t.page)), o = V(() => new Set(t.selection)), a = V(() => t.page.shapes.filter((i) => i.type === "lane" || i.type === "zone")), s = V(() => t.page.shapes.filter((i) => i.type !== "lane" && i.type !== "zone"));
    return (i, r) => (y(), $("g", Ev, [
      (y(!0), $(X, null, ge(a.value, (l) => (y(), Q(u1, {
        key: l.id,
        item: l,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128)),
      (y(!0), $(X, null, ge(e.page.connectors, (l) => (y(), Q(_v, {
        key: l.id,
        item: l,
        line: n.value.get(l.id),
        interactive: e.interactive,
        selected: o.value.has(l.id)
      }, null, 8, ["item", "line", "interactive", "selected"]))), 128)),
      (y(!0), $(X, null, ge(s.value, (l) => (y(), Q(u1, {
        key: l.id,
        item: l,
        interactive: e.interactive
      }, null, 8, ["item", "interactive"]))), 128))
    ]));
  }
}, Yi = 4 * 1024 * 1024, uo = 2e3, bc = 4096, Qa = 4e3, st = 1e6, Go = ["#ffe589", "#ffc8dc", "#deceff", "#c6e6ff", "#bcf1d7", "#ffcfad", "#fffefb"], _o = ["#273650", "#0b64ca", "#ad3164", "#7451c5", "#117457", "#b75020", "#ffffff"], wc = {
  note: [184, 176, Go[0], 21],
  text: [260, 56, _o[0], 26],
  rectangle: [200, 104, Go[3], 20],
  ellipse: [180, 122, Go[4], 20],
  diamond: [192, 154, Go[2], 19],
  frame: [580, 400, "#7391b7", 22],
  pen: [1, 1, _o[0], 20],
  comment: [24, 24, "#194fd1", 16],
  arrow: [154, 1, _o[0], 20]
}, L2 = Object.keys(wc), Ov = (e) => wc[e][2];
function ga() {
  return crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join("");
}
const jv = ["id", "type", "x", "y", "w", "h", "color", "text", "fontSize", "bold", "locked", "votes", "z"], Av = {
  pen: ["points"],
  arrow: ["flipX", "flipY", "from", "to"],
  comment: ["author", "by", "at", "parent", "resolved"]
};
function T2() {
  throw Error(f("Ongeldige whiteboardgegevens. Controleer het bestand of de invoer."));
}
function Me(e) {
  e || T2();
}
const ys = (e) => !!e && typeof e == "object" && !Array.isArray(e), Sn = (e) => typeof e == "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(e) && !["__proto__", "constructor", "prototype"].includes(e), Ji = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), wo = (e, t, n) => Number.isFinite(e) && e >= t && e <= n, La = (e) => (Me(typeof e == "boolean"), e), Lv = (e) => (Me(Array.isArray(e) && e.length >= 2 && e.length <= bc), e.map((t) => (Me(Array.isArray(t) && t.length === 2 && t.every((n) => wo(n, 0, 1))), [...t])));
function Tv(e) {
  Me(ys(e) && Object.keys(e).length <= 1e3);
  const t = {};
  for (const n of Object.keys(e).sort())
    Me(Sn(n) && e[n] === !0), t[n] = !0;
  return t;
}
function Pv(e) {
  const { author: t, by: n, at: o, parent: a, resolved: s } = e;
  return Me(typeof t == "string" && t.length <= 100 && !new RegExp("\\p{Cs}", "u").test(t) && Sn(n)), Me(Number.isSafeInteger(o) && wo(o, 0, 864e13)), Me(a === null || Sn(a) && a !== e.id), { author: t, by: n, at: o, parent: a, resolved: La(s) };
}
function kc(e) {
  Me(ys(e) && Sn(e.id) && L2.includes(e.type));
  const { id: t, type: n, x: o, y: a, w: s, h: i, color: r, text: l, fontSize: d, bold: u, locked: h, votes: p, z: m } = e;
  Me(Object.keys(e).every((g) => jv.includes(g) || Av[n]?.includes(g))), Me(wo(o, -st, st) && wo(a, -st, st)), Me(wo(s, 1, 2e4) && wo(i, 1, 2e4)), Me(Ji(r) && wo(d, 10, 96) && Number.isSafeInteger(m)), Me(typeof l == "string" && l.length <= Qa && !new RegExp("\\p{Cs}", "u").test(l));
  const v = {
    id: t,
    type: n,
    x: o,
    y: a,
    w: s,
    h: i,
    color: r,
    text: l,
    fontSize: d,
    bold: La(u),
    locked: La(h),
    votes: Tv(p),
    z: m
  };
  if (n === "arrow") {
    v.flipX = La(e.flipX), v.flipY = La(e.flipY);
    for (const g of ["from", "to"])
      Object.hasOwn(e, g) && (Me(Sn(e[g]) && e[g] !== t), v[g] = e[g]);
  }
  return n === "comment" && Object.assign(v, Pv(e)), n === "pen" && (v.points = Lv(e.points)), v;
}
function fo(e, t = {}) {
  Me(L2.includes(e));
  const [n, o, a, s] = wc[e];
  return kc({
    id: ga(),
    x: 0,
    y: 0,
    w: n,
    h: o,
    color: a,
    fontSize: s,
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
function vi(e) {
  const t = new Blob([JSON.stringify({ version: 1, items: e })], { type: "application/json" });
  if (t.size > Yi || e.length > uo)
    throw Error(f("Het whiteboard is te groot. Verwijder enkele objecten."));
  return t;
}
function Qi(e) {
  Me(ys(e) && e.version === 1 && Array.isArray(e.items)), Me(Object.keys(e).every((n) => ["version", "items"].includes(n))), Me(e.items.length <= uo);
  const t = e.items.map(kc);
  return Me(new Set(t.map((n) => n.id)).size === t.length), vi(t), { version: 1, items: t };
}
async function P2(e) {
  if (e == null || e.size === 0) return { version: 1, items: [] };
  Me(e.size <= Yi);
  let t;
  try {
    t = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(await e.arrayBuffer()));
  } catch {
    T2();
  }
  return Qi(t);
}
const Ye = (e, t, n) => Math.min(n, Math.max(t, e)), Wt = (e) => Math.round(e * 100) / 100, Dt = (e) => Ye(Wt(e), -st, st), Gs = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Yt = ({ x: e, y: t, w: n, h: o }) => ({ x: e + n / 2, y: t + o / 2 }), mi = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y, gi = (e, t) => t.x >= e.x && t.y >= e.y && t.x + t.w <= e.x + e.w && t.y + t.h <= e.y + e.h;
function jt(e, t = 0) {
  if (!e.length) return null;
  let n = 1 / 0, o = 1 / 0, a = -1 / 0, s = -1 / 0;
  for (const { x: i, y: r, w: l = 0, h: d = 0 } of e)
    n = Math.min(n, i), o = Math.min(o, r), a = Math.max(a, i + l), s = Math.max(s, r + d);
  return { x: n - t, y: o - t, w: a - n + t * 2, h: s - o + t * 2 };
}
function un(e, t, n) {
  return { ...e, x: Dt(e.x + t), y: Dt(e.y + n) };
}
function xc(e, t) {
  const n = Yt(e);
  return un(e, t.x - n.x, t.y - n.y);
}
function $c(e, t) {
  const n = (o) => o.type === "frame" ? 0 : o.type === "arrow" ? 1 : 2;
  return n(e) - n(t) || e.z - t.z || (e.id < t.id ? -1 : 1);
}
function la(e, t) {
  const n = e.filter((a) => a.type === "frame");
  if (!n.length) return e;
  const o = new Set(e.map((a) => a.id));
  return t.filter((a) => o.has(a.id) || n.some((s) => gi(s, a)));
}
function Dv(e, t) {
  return {
    x: Dt(e.x),
    y: Dt(e.y),
    w: Ye(Wt(e.w), t, 2e4),
    h: Ye(Wt(e.h), t, 2e4)
  };
}
function Mc(e, t, n, o, a = [], s = !1) {
  const i = o ? { color: o } : {};
  if (n !== "pen" && s) return xc(fo(n, i), e);
  const r = n === "arrow", l = Dv(jt(n === "pen" ? a : [e, t]), r || n === "pen" ? 1 : 44);
  if (r && Object.assign(i, { flipX: t.x < e.x, flipY: t.y < e.y }), n === "pen") {
    const d = (u) => Ye(Math.round(u * 1e4) / 1e4, 0, 1);
    i.points = a.map((u) => [d((u.x - l.x) / l.w), d((u.y - l.y) / l.h)]), i.points.length === 1 && i.points.push([1, 1]);
  }
  return fo(n, { ...l, ...i });
}
function Iv(e, t, n, o) {
  const a = ["pen", "arrow"].includes(e.type) ? 1 : 40, s = t.includes("w"), i = t.includes("n"), r = Ye(Wt(e.w + (s ? -n : n)), a, 2e4), l = Ye(Wt(e.h + (i ? -o : o)), a, 2e4), d = Dt(e.x + (s ? e.w - r : 0)), u = Dt(e.y + (i ? e.h - l : 0));
  return { ...e, x: d, y: u, w: r, h: l };
}
function Rv(e, t) {
  const n = jt(e), o = Yt(n);
  if (t === "center") return e.map((r) => ({ ...r, x: Dt(o.x - r.w / 2) }));
  if (t === "left") return e.map((r) => ({ ...r, x: n.x }));
  if (t === "top") return e.map((r) => ({ ...r, y: n.y }));
  const a = e.toSorted((r, l) => r.x - l.x), s = (n.w - a.reduce((r, l) => r + l.w, 0)) / (a.length - 1);
  let i = n.x;
  return a.map((r) => {
    const l = { ...r, x: Dt(i) };
    return i += r.w + s, l;
  });
}
const yn = (e) => e && ["note", "text", "rectangle", "ellipse", "diamond"].includes(e.type), ya = (e) => e.type === "arrow" && !!(e.from || e.to);
function d1(e, t, n = "") {
  return e.findLast(
    (o) => yn(o) && o.id !== n && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h
  );
}
function f1(e, t) {
  const n = Yt(e), o = t.x - n.x, a = t.y - n.y, s = Math.abs(o) / (e.w / 2), i = Math.abs(a) / (e.h / 2), r = e.type === "ellipse" ? Math.hypot(s, i) : e.type === "diamond" ? s + i : Math.max(s, i), l = Math.min(1, 1 / r + 7 / Math.max(1, Gs(n, t)));
  return { x: n.x + o * l, y: n.y + a * l };
}
function Nv(e) {
  const { x: t, y: n, w: o, h: a, flipX: s, flipY: i } = e;
  return [
    { x: t + (s ? o : 0), y: n + (i ? a : 0) },
    { x: t + (s ? 0 : o), y: n + (i ? 0 : a) }
  ];
}
function ao(e, t) {
  if (!ya(e)) return e;
  const n = t.get(e.from), o = t.get(e.to), [a, s] = Nv(e), i = yn(n) ? f1(n, yn(o) ? Yt(o) : s) : a, r = yn(o) ? f1(o, yn(n) ? Yt(n) : a) : s;
  return {
    ...e,
    x: Wt(Math.min(i.x, r.x)),
    y: Wt(Math.min(i.y, r.y)),
    w: Math.max(1, Wt(Math.abs(r.x - i.x))),
    h: Math.max(1, Wt(Math.abs(r.y - i.y))),
    flipX: r.x < i.x,
    flipY: r.y < i.y
  };
}
function Cc(e) {
  return {
    ...e,
    x: Dt(e.x),
    y: Dt(e.y),
    w: Ye(e.w, 1, 2e4),
    h: Ye(e.h, 1, 2e4)
  };
}
function D2(e, t, n) {
  const o = /* @__PURE__ */ new Map(), a = { ...e };
  return yn(t) && (a.from = t.id, o.set(t.id, t)), yn(n) && (a.to = n.id, o.set(n.id, n)), Cc(ao(a, o));
}
function Sc(e, t, n = "#617295") {
  return D2(Mc(Yt(e), Yt(t), "arrow", n), e, t);
}
function I2(e, t) {
  const n = Cc(ao(e, t));
  return delete n.from, delete n.to, n;
}
function Bv(e, t, n) {
  const o = new Map(e.map((a) => [a.id, ga()]));
  return e.map((a) => {
    const s = un({ ...Cc(a), id: o.get(a.id), votes: {}, locked: !1 }, t, n);
    for (const i of ["from", "to"])
      o.has(a[i]) ? s[i] = o.get(a[i]) : delete s[i];
    return s;
  });
}
const zc = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif', Vv = 'Arial, "Liberation Sans", sans-serif', Is = typeof document > "u" ? null : document.createElement("canvas").getContext("2d");
function fl(e) {
  const t = e.slice(1).match(/../g).map((i) => Number.parseInt(i, 16) / 255), [n, o, a] = t.map((i) => i <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4), s = 0.2126 * n + 0.7152 * o + 0.0722 * a;
  return s >= 0.28 ? "#1b2840" : s >= 0.18 ? "#000000" : "#ffffff";
}
function qv(e, t, n, o) {
  let a = "";
  for (const s of e) {
    if (a && !o(a + s) && (t.push(a), a = ""), t.length >= n) break;
    a += s;
  }
  return a;
}
function Fv(e, t, n, o, a, s) {
  Is && (Is.font = (a ? "bold " : "") + o + "px " + s);
  const i = (l) => (Is ? Is.measureText(l).width : l.length * o * 0.56) <= t, r = [];
  for (const l of e.split(`
`)) {
    let d = "";
    for (const u of l.split(/\s+/)) {
      if (d && !i(d + " " + u) && (r.push(d), d = ""), i(u))
        d = d ? d + " " + u : u;
      else if (d = qv(u, r, n, i), r.length >= n) return { lines: r, clipped: !0 };
      if (r.length >= n) return { lines: r, clipped: !0 };
    }
    if (r.length >= n) return { lines: r, clipped: !0 };
    r.push(d);
  }
  return { lines: r, clipped: !1 };
}
function Hv(e, t, n, o) {
  const a = e === "frame", s = a || e === "text", i = e === "diamond" ? 0.49 : e === "ellipse" ? 0.72 : 1, r = e === "text" ? 0 : i < 1 ? 3 : 14, l = t * i - (a ? 54 : r * 2), d = e === "note" && n >= 80 && o && Object.keys(o).length ? 22 : 0, u = e === "rectangle" && n <= 50 ? 6 : r, h = a ? Math.min(n, 59) : n * i - u * 2 - d;
  return { frame: a, left: s, margin: r, width: l, height: h, footer: d };
}
function Uv({ type: e, text: t, w: n, h: o, fontSize: a, bold: s, votes: i }, r = zc) {
  if (!t || ["pen", "arrow"].includes(e)) return null;
  const { frame: l, left: d, margin: u, width: h, height: p, footer: m } = Hv(e, n, o, i);
  if (h < 10 || p < 10) return null;
  let v = Math.min(a, Math.floor(p / 1.22)), g;
  for (; ; ) {
    const k = l ? 1 : Ye(Math.floor(p / (v * 1.22)), 1, 200);
    if (g = Fv(t, h, k, v, s, r), !g.clipped || v <= 12) break;
    v = Math.max(12, Math.floor(v * 0.85));
  }
  if (g.clipped) {
    const k = g.lines.length - 1;
    g.lines[k] = Array.from(g.lines[k]).slice(0, -2).join("") + "…";
  }
  const b = v * 1.22, x = l ? p / 2 : (o - m) / 2;
  return {
    lines: g.lines,
    x: l ? 38 : d ? u : n / 2,
    y: x - (g.lines.length - 1) * b / 2 + v * 0.34,
    anchor: d ? "start" : "middle",
    size: v,
    step: b
  };
}
function Kv({ w: e, h: t, flipX: n, flipY: o }) {
  t === 1 && e > 1 && (t = 0), e === 1 && t > 1 && (e = 0);
  const a = n ? 0 : e, s = o ? 0 : t, i = Math.atan2(2 * s - t, 2 * a - e), r = Math.min(16, 0.45 * Math.hypot(e, t)), l = (d) => [Wt(a - r * Math.cos(d)), Wt(s - r * Math.sin(d))];
  return "M" + [e - a, t - s] + "L" + [a, s] + "M" + l(i - 0.49) + "L" + [a, s] + " " + l(i + 0.49);
}
function Wv({ w: e, h: t, points: n }) {
  return "M" + n.map(([o, a]) => [Wt(o * e), Wt(a * t)]).join("L");
}
const Gv = ["transform", "aria-description"], Xv = {
  key: 0,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  fill: "none"
}, Zv = ["d"], Yv = ["d", "stroke", "stroke-width"], Jv = { key: 1 }, Qv = ["width", "height"], e5 = ["width", "height", "fill"], t5 = ["width", "height", "stroke"], n5 = ["width", "height", "fill"], o5 = ["fill"], a5 = { key: 2 }, s5 = ["d"], i5 = ["d"], r5 = ["d", "fill"], l5 = ["d"], c5 = ["width", "height"], u5 = ["fill", "stroke"], d5 = ["cx", "cy", "rx", "ry"], f5 = ["points"], h5 = ["width", "height", "rx"], p5 = ["font-family", "font-size", "font-weight", "text-anchor", "fill"], v5 = ["x", "y"], m5 = ["transform", "color"], g5 = ["width", "fill", "stroke"], y5 = ["fill"], b5 = ["x", "font-family"], w5 = ["transform"], _c = {
  __name: "BoardItem",
  props: {
    item: { type: Object, required: !0 },
    editing: Boolean,
    exporting: Boolean,
    voted: Boolean
  },
  setup(e) {
    const t = e, n = V(() => t.item), o = V(() => ["arrow", "pen"].includes(n.value.type)), a = V(() => n.value.type === "arrow" ? Kv(n.value) : Wv(n.value)), s = V(() => Math.min(17, n.value.h / 7, n.value.w / 7)), i = V(() => {
      const { w: m, h: v } = n.value, g = Math.min(6, m / 4, v / 4);
      return `M${g} 0H${m - g}Q${m} 0 ${m} ${g}V${v - s.value}L${m - s.value} ${v}H${g}Q0 ${v} 0 ${v - g}V${g}Q0 0 ${g} 0Z`;
    }), r = V(() => t.exporting ? Vv : zc), l = V(() => t.editing ? null : Uv(n.value, r.value)), d = V(() => {
      const m = n.value.color;
      return t.exporting ? m : m === "#566987" ? "var(--wb-sub)" : m === _o[0] ? "var(--wb-ink)" : m;
    }), u = V(() => n.value.type === "frame" ? t.exporting ? _o[0] : "var(--wb-ink)" : n.value.type === "text" ? d.value : fl(n.value.color)), h = V(() => Object.keys(n.value.votes).length), p = V(() => {
      if (t.exporting || !h.value) return;
      const m = { count: h.value };
      return t.voted ? f("Stemmen: {count}, inclusief jouw stem", m) : f("Stemmen: {count}", m);
    });
    return (m, v) => (y(), $("g", {
      transform: "translate(" + n.value.x + " " + n.value.y + ")",
      "aria-description": p.value
    }, [
      o.value ? (y(), $("g", Xv, [
        e.exporting ? T("", !0) : (y(), $("path", {
          key: 0,
          d: a.value,
          stroke: "transparent",
          "stroke-width": "16",
          "pointer-events": "stroke"
        }, null, 8, Zv)),
        w("path", {
          d: a.value,
          stroke: d.value,
          "stroke-width": n.value.type === "pen" ? 3 : 3.5
        }, null, 8, Yv)
      ])) : n.value.type === "frame" ? (y(), $("g", Jv, [
        w("rect", {
          y: "3",
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "#263d65",
          opacity: ".055",
          "pointer-events": "none"
        }, null, 8, Qv),
        w("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: e.exporting ? "#ffffff" : "var(--wb-paper)",
          "pointer-events": "none"
        }, null, 8, e5),
        w("rect", {
          width: n.value.w,
          height: n.value.h,
          rx: "19",
          fill: "none",
          stroke: e.exporting ? "#d9e0ed" : "var(--wb-line)",
          "stroke-width": "1.5"
        }, null, 8, t5),
        w("rect", {
          width: n.value.w,
          height: Math.min(59, n.value.h),
          rx: "17",
          fill: n.value.color,
          "fill-opacity": ".065"
        }, null, 8, n5),
        n.value.w > 30 && n.value.h > 42 ? (y(), $("rect", {
          key: 0,
          x: "19",
          y: "18",
          width: "7",
          height: "24",
          rx: "3.5",
          fill: n.value.color
        }, null, 8, o5)) : T("", !0)
      ])) : n.value.type === "note" ? (y(), $("g", a5, [
        w("path", {
          d: i.value,
          transform: "translate(0 4)",
          fill: "#193561",
          opacity: ".055"
        }, null, 8, s5),
        w("path", {
          d: i.value,
          transform: "translate(0 2)",
          fill: "#193561",
          opacity: ".08"
        }, null, 8, i5),
        w("path", {
          d: i.value,
          fill: n.value.color,
          stroke: "#1b2840",
          "stroke-opacity": ".04"
        }, null, 8, r5),
        w("path", {
          d: "M" + [n.value.w - s.value, n.value.h] + "v-" + s.value + "h" + s.value + "Z",
          fill: "#172339",
          opacity: ".14"
        }, null, 8, l5)
      ])) : n.value.type === "text" ? (y(), $("rect", {
        key: 3,
        width: n.value.w,
        height: n.value.h,
        fill: "transparent"
      }, null, 8, c5)) : (y(), $("g", {
        key: 4,
        fill: n.value.color,
        stroke: c(fl)(n.value.color),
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
        }, null, 8, d5)) : n.value.type === "diamond" ? (y(), $("polygon", {
          key: 1,
          points: [n.value.w / 2, 0, n.value.w, n.value.h / 2, n.value.w / 2, n.value.h, 0, n.value.h / 2].join(" ")
        }, null, 8, f5)) : (y(), $("rect", {
          key: 2,
          width: n.value.w,
          height: n.value.h,
          rx: n.value.h <= 50 ? n.value.h / 2 : 16
        }, null, 8, h5))
      ], 8, u5)),
      l.value ? (y(), $("text", {
        key: 5,
        "font-family": r.value,
        "font-size": l.value.size,
        "font-weight": n.value.bold ? 700 : 400,
        "text-anchor": l.value.anchor,
        fill: u.value,
        "pointer-events": "none"
      }, [
        (y(!0), $(X, null, ge(l.value.lines, (g, b) => (y(), $("tspan", {
          key: b,
          x: l.value.x,
          y: l.value.y + b * l.value.step
        }, M(g), 9, v5))), 128))
      ], 8, p5)) : T("", !0),
      h.value ? (y(), $("g", {
        key: 6,
        transform: "translate(8 " + Math.max(3, n.value.h - 32) + ")",
        "pointer-events": "none",
        color: e.voted ? "#fff" : "#24416a"
      }, [
        w("rect", {
          width: h.value > 99 ? 65 : 52,
          height: "25",
          rx: "12.5",
          fill: e.voted ? "#155fc4" : "#fff",
          stroke: e.voted ? "#155fc4" : "#afc2d7"
        }, null, 8, g5),
        w("path", {
          d: "M11 11H7v9h4zm0 0 4-6q3 0 2 4l-.3 1H21q2 0 1.5 2l-1.6 6Q20.5 20 19 20h-8",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
          fill: e.voted ? "currentColor" : "none"
        }, null, 8, y5),
        w("text", {
          x: h.value > 99 ? 42 : 35,
          y: "17.5",
          "font-family": r.value,
          "font-size": "15",
          "font-weight": "700",
          fill: "currentColor",
          "text-anchor": "middle"
        }, M(h.value), 9, b5)
      ], 8, m5)) : T("", !0),
      n.value.locked && !e.exporting ? (y(), $("g", {
        key: 7,
        transform: "translate(" + (n.value.w - 8) + " 6)",
        "pointer-events": "none"
      }, [...v[0] || (v[0] = [
        w("circle", {
          r: "11",
          fill: "#263951"
        }, null, -1),
        w("rect", {
          x: "-5",
          y: "-1.5",
          width: "10",
          height: "8",
          rx: "2",
          fill: "#fff"
        }, null, -1),
        w("path", {
          d: "M-3 -1.5v-2a3 3 0 0 1 6 0v2",
          "stroke-width": "1.5",
          fill: "none",
          stroke: "#fff"
        }, null, -1)
      ])], 8, w5)) : T("", !0)
    ], 8, Gv));
  }
}, k5 = ["viewBox"], er = {
  __name: "BoardPreview",
  props: {
    items: { type: Array, required: !0 },
    frame: Object,
    padding: { type: Number, default: 24 }
  },
  setup(e) {
    const t = e, n = V(() => {
      const a = new Map(t.items.map((s) => [s.id, s]));
      return t.items.filter((s) => s.type !== "comment").map((s) => ao(s, a)).filter((s) => !t.frame || mi(t.frame, s)).sort($c);
    }), o = V(() => {
      const a = jt(t.frame ? [t.frame] : n.value, t.padding);
      return a ? [a.x, a.y, a.w, a.h].join(" ") : "0 0 1 1";
    });
    return (a, s) => (y(), $("svg", {
      viewBox: o.value,
      class: "wb-preview",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      (y(!0), $(X, null, ge(n.value, (i) => (y(), Q(_c, {
        key: i.id,
        item: i,
        exporting: ""
      }, null, 8, ["item"]))), 128))
    ], 8, k5));
  }
}, R2 = "#273650", Ec = "#566987", ca = "#ffeb99", ua = "#baf2dc", da = "#c5e3ff", es = "#ffcbda", Oc = "#ddd4ff", x5 = "#ffd6ae", bs = "#15966d", ws = "#2872d7", N2 = "#8055ce", tr = "#d75674", jc = "#e68d29";
function ks(e, t, n, o, a, s, i, r, l = !1) {
  return fo(e, { x: t, y: n, w: o, h: a, text: s, color: i, fontSize: r, bold: l });
}
const ts = (e, t, n, o, a, s = 20, i = R2, r = !1) => ks("text", e, t, n, o, a, i, s, r), xs = (e, t, n, o, a, s) => ks("frame", e, t, n, o, a, s, 24, !0), so = (e, t, n, o, a, s, i = 22) => ks("note", e, t, n, o, a, s, i), B2 = (e, t, n, o, a, s, i = 21) => ks("rectangle", e, t, n, o, a, s, i, !0);
function $s(e, t, n, o) {
  return [
    ts(0, 0, 908, 58, e, 44, R2, !0),
    ts(1, 63, 998, 34, t, 21, Ec),
    B2(1036, 12, 204, 44, n, o, 17)
  ];
}
function $5() {
  const e = $s(
    f("De eerste week in Orbit"),
    f("Van een eerste bezoek tot het eerste gedeelde project. Waar loopt een nieuw team vast?"),
    f("Klantreis"),
    Oc
  ), t = [
    [
      f("Ontdekken"),
      f("Een eerste indruk"),
      f("“Kan ik mijn eigen bestanden meenemen?”"),
      f("Toon een voorbeeldproject met geïmporteerde bestanden."),
      da,
      ws
    ],
    [
      f("Instellen"),
      f("Een leeg scherm"),
      f("“Ik weet niet met welk sjabloon ik moet beginnen.”"),
      f("Stel een sjabloon voor op basis van het teamdoel."),
      ca,
      jc
    ],
    [
      f("Uitnodigen"),
      f("De eerste collega"),
      f("“Wat kan mijn collega straks zien?”"),
      f("Laat de toegangsrechten zien voordat de uitnodiging vertrekt."),
      es,
      tr
    ],
    [
      f("Terugkomen"),
      f("Een nieuw ritme"),
      f("“Ik wil meteen zien wat er is veranderd.”"),
      f("Begin de volgende sessie met een overzicht van nieuwe reacties."),
      ua,
      bs
    ]
  ];
  let n;
  for (const [o, [a, s, i, r, l, d]] of t.entries()) {
    const u = o * 318, h = B2(u + 24, 142, 238, 66, o + 1 + "   " + a, l, 23);
    n && e.push(Sc(n, h)), e.push(
      h,
      xs(u, 242, 286, 372, s, d),
      so(u + 22, 316, 242, 147, i, l, 22),
      ts(u + 23, 485, 232, 27, f("Experiment"), 17, Ec, !0),
      ts(u + 23, 519, 237, 72, r, 19)
    ), n = h;
  }
  return e;
}
function M5() {
  const e = $s(
    f("Terugblik op de sprint"),
    f("Denk terug aan de afgelopen twee weken. Stem op de verandering die het meeste oplevert."),
    f("Teamoverleg"),
    ua
  ), t = [
    [
      f("Starten"),
      f("Wat willen we proberen?"),
      bs,
      ua,
      f("Test de eerste versie met twee klanten"),
      f("Spreek af wie de release begeleidt"),
      f("Reserveer tijd voor kleine verbeteringen")
    ],
    [
      f("Stoppen"),
      f("Wat kost te veel energie?"),
      tr,
      es,
      f("Vergaderen zonder besluit of eigenaar"),
      f("Alle controles tot vrijdag uitstellen"),
      f("Dezelfde update in drie kanalen zetten")
    ],
    [
      f("Doorgaan"),
      f("Wat werkt al goed?"),
      ws,
      da,
      f("Samen lastige fouten uitzoeken"),
      f("Demo’s van vijf minuten op donderdag"),
      f("Ontwerp en techniek samen laten starten")
    ]
  ];
  for (const [n, [o, a, s, i, r, l, d]] of t.entries()) {
    const u = n * 424;
    e.push(
      xs(u, 140, 392, 454, o, s),
      ts(u + 24, 204, 350, 34, a, 19, Ec),
      so(u + 22, 259, 164, 162, r, i, 20),
      so(u + 207, 259, 164, 162, l, n === 1 ? x5 : ca, 20),
      so(u + 22, 444, 349, 123, d, i, 21)
    );
  }
  return e;
}
function C5() {
  const e = $s(
    f("Een warm welkom"),
    f("Hoe helpen we nieuwe collega’s zich al op de eerste dag thuis te voelen?"),
    f("Brainstorm"),
    ca
  ), t = ks("ellipse", 497, 287, 246, 168, f("Mijn eerste werkdag"), ca, 28, !0), n = [
    [
      0,
      140,
      f("Vooraf"),
      ws,
      da,
      f("Stuur een persoonlijk welkomstbericht"),
      f("Deel een korte rondleiding op video")
    ],
    [824, 140, f("Kennismaken"), N2, Oc, f("Koppel een vast aanspreekpunt"), f("Plan een lunch met het team")],
    [0, 410, f("Aan de slag"), bs, ua, f("Geef één kleine, haalbare opdracht"), f("Werk het eerste uur samen")],
    [824, 410, f("Terugblikken"), tr, es, f("Vraag wat nog onduidelijk is"), f("Sluit af met een eerste succes")]
  ];
  e.push(t);
  for (const [o, a, s, i, r, l, d] of n) {
    const u = so(o + 22, a + 72, 176, 146, l, r, 20), h = so(o + 219, a + 72, 176, 146, d, r, 20);
    e.push(xs(o, a, 416, 239, s, i), u, h, Sc(t, o === 0 ? h : u, i));
  }
  return e;
}
function S5() {
  const e = $s(
    f("Vernieuwing van de website"),
    f("Van concept tot publicatie. Verplaats een kaart zodra de volgende stap kan beginnen."),
    f("Projectbord"),
    da
  ), t = [
    [
      f("Te doen"),
      ws,
      da,
      f("Mobiele navigatie testen"),
      f("Nieuwe productfoto’s uitzoeken"),
      f("Prijzen vergelijken op kleine schermen")
    ],
    [f("Bezig"), jc, ca, f("Klantverhalen inkorten"), f("Een nieuwe aanmeldknop ontwerpen")],
    [f("Ter beoordeling"), N2, Oc, f("Contrast van de huisstijl controleren")],
    [f("Klaar"), bs, ua, f("Oude pagina’s doorverwijzen"), f("Nieuwe structuur afstemmen")]
  ];
  for (const [n, [o, a, s, ...i]] of t.entries()) {
    const r = n * 318;
    e.push(xs(r, 140, 286, 466, o, a));
    for (const [l, d] of i.entries()) e.push(so(r + 20, 211 + l * 128, 246, 109, d, s, 21));
  }
  return e;
}
function z5() {
  const e = $s(
    f("Lancering van de mobiele app"),
    f("Wat helpt of belemmert ons bij de introductie bij zakelijke klanten?"),
    f("SWOT-analyse"),
    es
  ), t = [
    [
      f("Sterktes"),
      bs,
      ua,
      f("Vaste groep actieve testers"),
      f("Bestaande koppelingen"),
      f("Ervaren supportteam")
    ],
    [f("Zwaktes"), tr, es, f("Lange insteltijd"), f("Beperkte offline toegang"), f("Weinig trainingsmateriaal")],
    [
      f("Kansen"),
      ws,
      da,
      f("Nieuwe partnerkanalen"),
      f("Vraag vanuit buitendienst"),
      f("Pilot met drie organisaties")
    ],
    [
      f("Bedreigingen"),
      jc,
      ca,
      f("Nieuwe inkoopeisen"),
      f("Twee grote concurrenten"),
      f("Krappe planning voor de zomer")
    ]
  ];
  for (const [n, [o, a, s, ...i]] of t.entries()) {
    const r = n % 2 * 634, l = 141 + Math.floor(n / 2) * 259;
    e.push(xs(r, l, 606, 234, o, a));
    for (const [d, u] of i.entries()) e.push(so(r + 20 + d * 193, l + 71, 179, 141, u, s, 20));
  }
  return e;
}
const yi = {
  journey: { title: f("Klantreis"), hint: f("Breng belangrijke momenten en knelpunten in kaart."), build: $5 },
  brainstorm: { title: f("Brainstorm"), hint: f("Verzamel ideeën en kies samen een richting."), build: C5 },
  retro: { title: f("Terugblik"), hint: f("Bespreek wat je wilt starten, stoppen en behouden."), build: M5 },
  kanban: { title: f("Kanbanbord"), hint: f("Verplaats werk van idee naar voltooiing."), build: S5 },
  swot: { title: f("SWOT-analyse"), hint: f("Leg interne en externe factoren naast elkaar."), build: z5 }
};
function Ac(e, t) {
  Me(Object.hasOwn(yi, e));
  const n = yi[e].build(), o = Yt(jt(n));
  return n.map((a) => un(a, t.x - o.x, t.y - o.y));
}
const V2 = Object.entries(yi).map(([e, { title: t, hint: n }]) => ({
  name: e,
  title: t,
  hint: n,
  items: Ac(e, { x: 0, y: 0 })
}));
function Xo(e, t, n, o) {
  const a = e.createLinearGradient(0, t, 0, n);
  return o.forEach((s, i) => a.addColorStop(i / (o.length - 1), s)), a;
}
function an(e, t, n) {
  e.fillStyle = t, e.beginPath();
  for (const [o, a] of n) e.lineTo(o, a);
  e.closePath(), e.fill();
}
function Rs(e, t, n, o, a, s) {
  const i = [];
  for (let r = 1; r < n.length; r++) {
    const [l, d] = n[r - 1], [u, h] = n[r];
    for (let p = l; p < u; p += 4) {
      const m = d + (h - d) * (p - l) / (u - l);
      i.push([p, m + (Math.sin(p * 0.038) + Math.sin(p * 0.16) * 0.45 + t()) * s]);
    }
  }
  an(e, a, [[0, o], ...i, [1800, o]]);
}
function hl(e, t, n, o, a, s) {
  e.fillStyle = s, e.fillRect(n - a * 0.014, o - a, a * 0.028, a);
  for (let i = 1; i < 13; i++) {
    const r = (0.035 + 0.012 * i) * a, l = o - a + i * a * 0.064;
    an(e, s, [
      [n, l - a * 0.08],
      [n + r * (0.7 + t() * 0.46), l + a * 0.09],
      [n, l + a * 0.014],
      [n - r * (0.7 + t() * 0.46), l + a * 0.1]
    ]);
  }
}
function _5(e, t) {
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
  ], a = [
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
  Rs(e, t, n, 705, Xo(e, 350, 667, ["#ce7778", "#ffc398"]), 3), Rs(e, t, o, 705, Xo(e, 277, 660, ["#835c76", "#da9195"]), 3.5), an(e, "#efa68c", [
    [280, 268],
    [325, 340],
    [308, 336],
    [363, 404],
    [340, 364],
    [399, 403]
  ]), an(e, "#c88282", [
    [1799, 242],
    [1619, 399],
    [1658, 390],
    [1614, 440],
    [1740, 339]
  ]), Rs(e, t, a, 705, Xo(e, 420, 667, ["#4a4b70", "#987687"]), 2.4), Rs(e, t, [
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
function E5(e, t) {
  e.fillStyle = Xo(e, 700, 1200, ["#f9b294", "#cc8385", "#796883", "#384466"]), e.fillRect(0, 700, 1800, 500);
  for (let n = 0; n < 5600; n++) {
    const o = t() * 1800, a = t() * 500, s = Math.pow(a / 500, 0.92), i = Math.abs(o - 1180) < 40 + t() * (105 + a * 0.35);
    e.fillStyle = i ? "#ffe9b680" : t() > 0.5 ? "#69476733" : "#ffc09744", e.fillRect(o, 700 + a, (8 + t() * 84) * (0.25 + s), 0.6 + s * 2);
  }
  for (const [n, o] of [
    [0, 770],
    [1316, 484]
  ])
    for (let a = 0; a < 520; a++) {
      const s = o * t(), i = 700 + t() * 170 * (1 - s / o);
      e.fillStyle = "#2838512b", e.fillRect(n ? 1800 - s : 0, i, s, t() * 2);
    }
}
function O5(e) {
  e.fillStyle = "#392d47", e.fillRect(1058, 724, 3, 118), an(e, "#ffecbf", [
    [1055, 733],
    [1055, 827],
    [994, 827]
  ]), an(e, "#f9b68a", [
    [1065, 755],
    [1065, 827],
    [1106, 827]
  ]), an(e, "#302d46", [
    [988, 835],
    [1120, 835],
    [1095, 850],
    [1004, 850]
  ]), an(e, "#4e355660", [
    [998, 855],
    [1109, 855],
    [1089, 860],
    [1021, 862]
  ]), an(e, "#ffddac55", [
    [1005, 866],
    [1056, 867],
    [1053, 951]
  ]);
}
function j5(e, t) {
  const n = "#10283e";
  an(e, n, [
    [0, 706],
    [86, 763],
    [243, 842],
    [530, 1e3],
    [689, 1199],
    [0, 1200]
  ]);
  for (let o = 0; o < 155; o++) {
    const a = t() * 695, s = 741 + a * 0.68;
    hl(e, t, a, s, (60 + t() * 206) * (1.04 - a / 1055), n);
  }
  an(e, "#0c2135", [
    [1228, 1200],
    [1410, 1123],
    [1570, 1054],
    [1800, 934],
    [1800, 1200]
  ]);
  for (let o = 0; o < 78; o++) {
    const a = 1275 + t() * 540, s = 1210 - (a - 1275) * 0.46;
    hl(e, t, a, s, (85 + t() * 240) * ((a - 1275) / 490), "#0c2135");
  }
}
function q2() {
  const e = document.createElement("canvas");
  e.width = 1800, e.height = 1200;
  const t = e.getContext("2d");
  let n = 9034;
  const o = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0, n / 4294967296);
  t.fillStyle = Xo(t, 0, 656, ["#55587c", "#c07689", "#ffac85", "#ffdb95"]), t.fillRect(0, 0, 1800, 700);
  const a = t.createRadialGradient(1180, 338, 82, 1180, 338, 500);
  a.addColorStop(0, "#ffca82cd"), a.addColorStop(1, "#ffbb7200"), t.fillStyle = a, t.fillRect(0, 0, 1800, 700), t.fillStyle = "#fff3c4", t.beginPath(), t.arc(1180, 338, 93, 0, 2 * Math.PI), t.fill(), _5(t, o), E5(t, o), O5(t), j5(t, o);
  const s = t.getImageData(0, 0, e.width, e.height);
  for (let i = 0; i < s.data.length; i += 4) {
    const r = (o() - 0.5) * 8;
    for (let l = 0; l < 3; l++) s.data[i + l] += r;
  }
  return t.putImageData(s, 0, 0), e;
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
const h1 = (...e) => {
  const t = /* @__PURE__ */ new Set();
  for (const n of e)
    if (typeof n == "string")
      for (const o of n.split(/\s+/))
        o && t.add(o);
  return [...t].join(" ");
};
function jr(e) {
  return e != null;
}
function A5(e, t = {}) {
  const n = t.attributeNames ?? {}, o = (p) => n[p] ?? p, a = e.size ?? e.width ?? Uo.width, s = e.size ?? e.height ?? Uo.height, i = e.aliases?.filter((p) => typeof p == "string" && p.trim() !== "").map((p) => `lucide-${p}`) ?? [], r = [...e.name ? [`lucide-${e.name}`] : [], ...i], l = t.className?.split(" ").filter(Boolean) ?? [], d = t.includeDefaultClasses === !1 ? h1(...l) : h1("lucide", ...r, ...l);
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
      ..."size" in t && jr(t.size) && {
        [o("width")]: t.size,
        [o("height")]: t.size
      },
      ..."width" in t && jr(t.width) && {
        [o("width")]: t.width
      },
      ..."height" in t && jr(t.height) && {
        [o("height")]: t.height
      },
      [o("stroke-width")]: u,
      ...d && {
        [o("class")]: d
      },
      [o("viewBox")]: `0 0 ${a} ${s}`,
      ...t.hasA11yProp === !1 ? {
        [o("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    e.node.map((p) => {
      const [m, v, g] = p, b = t.nonScalingStroke ? { [o("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return g ? [m, b, g] : [m, b];
    })
  ];
}
const L5 = (e) => {
  if (e == null || typeof e != "object")
    return !1;
  for (const t in e)
    if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null)
      return !0;
  return !1;
};
const T5 = (e) => e === "";
const P5 = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
const D5 = /* @__PURE__ */ Symbol("lucide-icons");
function I5() {
  return So(D5, {});
}
const p1 = (...e) => {
  const t = e.find((n) => n != null);
  return T5(t) || t === !0;
}, R5 = ({
  name: e,
  iconNode: t,
  "icon-node": n,
  icon: o = {
    name: e && P5(e),
    node: t ?? n ?? [],
    size: 24,
    aliases: []
  },
  absoluteStrokeWidth: a,
  "absolute-stroke-width": s,
  nonScalingStroke: i,
  "non-scaling-stroke": r,
  strokeWidth: l,
  "stroke-width": d,
  size: u,
  width: h = u,
  height: p = u,
  color: m,
  ...v
}, { slots: g }) => {
  const {
    size: b,
    color: x,
    strokeWidth: k = 2,
    absoluteStrokeWidth: C = !1,
    nonScalingStroke: S = !1,
    class: z = ""
  } = I5(), O = p1(
    a,
    s,
    C
  ), A = p1(
    i,
    r,
    S
  );
  delete v.class;
  const q = g.default?.(), [, R, B = []] = A5(o, {
    color: m ?? x,
    width: h ?? u ?? b,
    height: p ?? u ?? b,
    strokeWidth: l ?? d ?? k,
    absoluteStrokeWidth: O,
    nonScalingStroke: A,
    className: z,
    hasA11yProp: L5(v),
    attributes: v
  });
  return Jt("svg", R, [
    ...B.map(([W, J]) => Jt(W, J)),
    ...q ?? []
  ]);
};
function Z(e, t = []) {
  const n = typeof e == "string" ? {
    name: e,
    node: t
  } : e;
  return (o, { slots: a }) => Jt(
    R5,
    {
      ...o,
      icon: n
    },
    a.default ? { default: a.default } : void 0
  );
}
const N5 = {
  name: "align-center-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4", key: "14d6g8" }],
    ["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4", key: "1e2lrw" }],
    ["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1", key: "1fkdwx" }],
    ["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1", key: "1euafb" }]
  ]
}, B5 = Z(N5);
const V5 = {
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
}, q5 = Z(V5);
const F5 = {
  name: "align-horizontal-justify-center",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M12 2v20", key: "t6zp3m" }]
  ]
}, H5 = Z(F5);
const U5 = {
  name: "align-horizontal-justify-end",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "2", y: "5", rx: "2", key: "dy24zr" }],
    ["rect", { width: "6", height: "10", x: "12", y: "7", rx: "2", key: "1ht384" }],
    ["path", { d: "M22 2v20", key: "40qfg1" }]
  ]
}, K5 = Z(U5);
const W5 = {
  name: "align-horizontal-justify-start",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "6", y: "5", rx: "2", key: "hsirpf" }],
    ["rect", { width: "6", height: "10", x: "16", y: "7", rx: "2", key: "13zkjt" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, G5 = Z(W5);
const X5 = {
  name: "align-horizontal-space-between",
  size: 24,
  node: [
    ["rect", { width: "6", height: "14", x: "3", y: "5", rx: "2", key: "j77dae" }],
    ["rect", { width: "6", height: "10", x: "15", y: "7", rx: "2", key: "bq30hj" }],
    ["path", { d: "M3 2v20", key: "1d2pfg" }],
    ["path", { d: "M21 2v20", key: "p059bm" }]
  ]
}, Z5 = Z(X5);
const Y5 = {
  name: "align-start-horizontal",
  size: 24,
  node: [
    ["rect", { width: "6", height: "16", x: "4", y: "6", rx: "2", key: "1n4dg1" }],
    ["rect", { width: "6", height: "9", x: "14", y: "6", rx: "2", key: "17khns" }],
    ["path", { d: "M22 2H2", key: "fhrpnj" }]
  ]
}, J5 = Z(Y5);
const Q5 = {
  name: "align-start-vertical",
  size: 24,
  node: [
    ["rect", { width: "9", height: "6", x: "6", y: "14", rx: "2", key: "lpm2y7" }],
    ["rect", { width: "16", height: "6", x: "6", y: "4", rx: "2", key: "rdj6ps" }],
    ["path", { d: "M2 2v20", key: "1ivd8o" }]
  ]
}, em = Z(Q5);
const tm = {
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
}, nm = Z(tm);
const om = {
  name: "align-vertical-justify-center",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 12h20", key: "9i4pu4" }]
  ]
}, am = Z(om);
const sm = {
  name: "align-vertical-justify-end",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "12", rx: "2", key: "4l4tp2" }],
    ["rect", { width: "10", height: "6", x: "7", y: "2", rx: "2", key: "ypihtt" }],
    ["path", { d: "M2 22h20", key: "272qi7" }]
  ]
}, im = Z(sm);
const rm = {
  name: "align-vertical-justify-start",
  size: 24,
  node: [
    ["rect", { width: "14", height: "6", x: "5", y: "16", rx: "2", key: "1i8z2d" }],
    ["rect", { width: "10", height: "6", x: "7", y: "6", rx: "2", key: "13squh" }],
    ["path", { d: "M2 2h20", key: "1ennik" }]
  ]
}, lm = Z(rm);
const cm = {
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
}, um = Z(cm);
const dm = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
}, fm = Z(dm);
const hm = {
  name: "arrow-left-right",
  size: 24,
  node: [
    ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
    ["path", { d: "M4 7h16", key: "6tx8e3" }],
    ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
    ["path", { d: "M20 17H4", key: "h6l3hr" }]
  ]
}, pm = Z(hm);
const vm = {
  name: "arrow-left",
  size: 24,
  node: [
    ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
    ["path", { d: "M19 12H5", key: "x3x0zl" }]
  ]
}, F2 = Z(vm);
const mm = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
}, pl = Z(mm);
const gm = {
  name: "arrow-up-right",
  size: 24,
  node: [
    ["path", { d: "M7 7h10v10", key: "1tivn9" }],
    ["path", { d: "M7 17 17 7", key: "1vkiza" }]
  ]
}, nr = Z(gm);
const ym = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
}, bm = Z(ym);
const wm = {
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
}, km = Z(wm);
const xm = {
  name: "bring-to-front",
  size: 24,
  node: [
    ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "2", key: "yj20xf" }],
    ["path", { d: "M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2", key: "1ltk23" }],
    ["path", { d: "M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2", key: "1q24h9" }]
  ]
}, $m = Z(xm);
const Mm = {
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
}, Cm = Z(Mm);
const Sm = {
  name: "chart-column-increasing",
  size: 24,
  node: [
    ["path", { d: "M13 17V9", key: "1fwyjl" }],
    ["path", { d: "M18 17V5", key: "sfb6ij" }],
    ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
    ["path", { d: "M8 17v-3", key: "17ska0" }]
  ],
  aliases: ["bar-chart-4"]
}, vl = Z(Sm);
const zm = {
  name: "check-check",
  size: 24,
  node: [
    ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
    ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
  ]
}, _m = Z(zm);
const Em = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
}, or = Z(Em);
const Om = {
  name: "chevron-down",
  size: 24,
  node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
}, Ms = Z(Om);
const jm = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
}, H2 = Z(jm);
const Am = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
}, Lo = Z(Am);
const Lm = {
  name: "chevrons-down",
  size: 24,
  node: [
    ["path", { d: "m7 6 5 5 5-5", key: "1lc07p" }],
    ["path", { d: "m7 13 5 5 5-5", key: "1d48rs" }]
  ]
}, Tm = Z(Lm);
const Pm = {
  name: "chevrons-left-right",
  size: 24,
  node: [
    ["path", { d: "m9 7-5 5 5 5", key: "j5w590" }],
    ["path", { d: "m15 7 5 5-5 5", key: "1bl6da" }]
  ]
}, Dm = Z(Pm);
const Im = {
  name: "chevrons-up",
  size: 24,
  node: [
    ["path", { d: "m17 11-5-5-5 5", key: "e8nh98" }],
    ["path", { d: "m17 18-5-5-5 5", key: "2avn1x" }]
  ]
}, Rm = Z(Im);
const Nm = {
  name: "circle-exclamation-point",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
    ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
  ],
  aliases: ["alert-circle", "circle-alert"]
}, Bm = Z(Nm);
const Vm = {
  name: "circle",
  size: 24,
  node: [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]]
}, U2 = Z(Vm);
const qm = {
  name: "clock-3",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "M12 6v6h4", key: "135r8i" }]
  ]
}, Fm = Z(qm);
const Hm = {
  name: "cloud-check",
  size: 24,
  node: [
    ["path", { d: "m17 15-5.5 5.5L9 18", key: "15q87x" }],
    ["path", { d: "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327", key: "1xtj56" }]
  ]
}, Um = Z(Hm);
const Km = {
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
}, Wm = Z(Km);
const Gm = {
  name: "cloud",
  size: 24,
  node: [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9", key: "1dankx" }]]
}, v1 = Z(Gm);
const Xm = {
  name: "columns-2",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M12 3v18", key: "108xh3" }]
  ],
  aliases: ["columns"]
}, K2 = Z(Xm);
const Zm = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
}, Cs = Z(Zm);
const Ym = {
  name: "corner-down-right",
  size: 24,
  node: [
    ["path", { d: "m15 10 5 5-5 5", key: "qqa56n" }],
    ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12", key: "z08zvw" }]
  ]
}, Jm = Z(Ym);
const Qm = {
  name: "corner-left-up",
  size: 24,
  node: [
    ["path", { d: "M14 9 9 4 4 9", key: "1af5af" }],
    ["path", { d: "M20 20h-7a4 4 0 0 1-4-4V4", key: "1blwi3" }]
  ]
}, eg = Z(Qm);
const tg = {
  name: "credit-card",
  size: 24,
  node: [
    ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2", key: "ynyp8z" }],
    ["line", { x1: "2", x2: "22", y1: "10", y2: "10", key: "1b3vmo" }],
    ["path", { d: "M6 14h2", key: "mk7k0u" }]
  ]
}, ng = Z(tg);
const og = {
  name: "crop",
  size: 24,
  node: [
    ["path", { d: "M6 2v14a2 2 0 0 0 2 2h14", key: "ron5a4" }],
    ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2", key: "7s9ehn" }]
  ]
}, ag = Z(og);
const sg = {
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
}, ig = Z(sg);
const rg = {
  name: "download",
  size: 24,
  node: [
    ["path", { d: "M12 15V3", key: "m9g1x1" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
    ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
  ]
}, To = Z(rg);
const lg = {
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
}, cg = Z(lg);
const ug = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
}, W2 = Z(ug);
const dg = {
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
}, fg = Z(dg);
const hg = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
}, G2 = Z(hg);
const pg = {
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
}, ml = Z(pg);
const vg = {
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
}, gl = Z(vg);
const mg = {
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
}, gg = Z(mg);
const yg = {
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
}, bg = Z(yg);
const wg = {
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
}, kg = Z(wg);
const xg = {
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
}, X2 = Z(xg);
const $g = {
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
}, Mg = Z($g);
const Cg = {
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
}, Sg = Z(Cg);
const zg = {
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
}, _g = Z(zg);
const Eg = {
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
}, Og = Z(Eg);
const jg = {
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
}, Z2 = Z(jg);
const Ag = {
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
}, Y2 = Z(Ag);
const Lg = {
  name: "frame",
  size: 24,
  node: [
    ["line", { x1: "22", x2: "2", y1: "6", y2: "6", key: "15w7dq" }],
    ["line", { x1: "22", x2: "2", y1: "18", y2: "18", key: "1ip48p" }],
    ["line", { x1: "6", x2: "6", y1: "2", y2: "22", key: "a2lnyx" }],
    ["line", { x1: "18", x2: "18", y1: "2", y2: "22", key: "8vb6jd" }]
  ]
}, ar = Z(Lg);
const Tg = {
  name: "gallery-horizontal-end",
  size: 24,
  node: [
    ["path", { d: "M2 7v10", key: "a2pl2d" }],
    ["path", { d: "M6 5v14", key: "1kq3d7" }],
    ["rect", { width: "12", height: "18", x: "10", y: "3", rx: "2", key: "13i7bc" }]
  ]
}, Pg = Z(Tg);
const Dg = {
  name: "grid-2x2",
  size: 24,
  node: [
    ["path", { d: "M12 3v18", key: "108xh3" }],
    ["path", { d: "M3 12h18", key: "1i2n21" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ],
  aliases: ["grid-2-x-2"]
}, J2 = Z(Dg);
const Ig = {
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
}, Rg = Z(Ig);
const Ng = {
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
}, Lc = Z(Ng);
const Bg = {
  name: "image",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
    ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
    ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
  ]
}, Ss = Z(Bg);
const Vg = {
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
}, qg = Z(Vg);
const Fg = {
  name: "lasso",
  size: 24,
  node: [
    ["path", { d: "M3.704 14.467a10 8 0 1 1 3.115 2.375", key: "wxgc5m" }],
    ["path", { d: "M7 22a5 5 0 0 1-2-3.994", key: "1xp6a4" }],
    ["circle", { cx: "5", cy: "16", r: "2", key: "18csp3" }]
  ]
}, Hg = Z(Fg);
const Ug = {
  name: "layout-grid",
  size: 24,
  node: [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
    ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
  ]
}, Kg = Z(Ug);
const Wg = {
  name: "layout-template",
  size: 24,
  node: [
    ["rect", { width: "18", height: "7", x: "3", y: "3", rx: "1", key: "f1a2em" }],
    ["rect", { width: "9", height: "7", x: "3", y: "14", rx: "1", key: "jqznyg" }],
    ["rect", { width: "5", height: "7", x: "16", y: "14", rx: "1", key: "q5h2i8" }]
  ]
}, Q2 = Z(Wg);
const Gg = {
  name: "letter-b",
  size: 24,
  node: [
    [
      "path",
      { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
    ]
  ],
  aliases: ["bold"]
}, ef = Z(Gg);
const Xg = {
  name: "letter-h",
  size: 24,
  node: [
    ["path", { d: "M18 20V4", key: "o2hl4u" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["path", { d: "M6 20V4", key: "1w1bmo" }]
  ],
  aliases: ["heading"]
}, Zg = Z(Xg);
const Yg = {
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
}, Jg = Z(Yg);
const Qg = {
  name: "link",
  size: 24,
  node: [
    ["path", { d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13", key: "ql50fw" }],
    ["path", { d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11", key: "sxqmtf" }],
    ["path", { d: "m9 15 6-6", key: "1ygkhp" }]
  ]
}, e6 = Z(Qg);
const t6 = {
  name: "list-plus",
  size: 24,
  node: [
    ["path", { d: "M16 5H3", key: "m91uny" }],
    ["path", { d: "M11 12H3", key: "51ecnj" }],
    ["path", { d: "M16 19H3", key: "zzsher" }],
    ["path", { d: "M18 9v6", key: "1twb98" }],
    ["path", { d: "M21 12h-6", key: "bt1uis" }]
  ]
}, tf = Z(t6);
const n6 = {
  name: "loader-circle",
  size: 24,
  node: [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]],
  aliases: ["loader-2"]
}, sr = Z(n6);
const o6 = {
  name: "lock-keyhole-open",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { width: "18", height: "12", x: "3", y: "10", rx: "2", key: "l0tzu3" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 9.33-2.5", key: "car5b7" }]
  ],
  aliases: ["unlock-keyhole"]
}, a6 = Z(o6);
const s6 = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
}, zs = Z(s6);
const i6 = {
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
}, r6 = Z(i6);
const l6 = {
  name: "maximize",
  size: 24,
  node: [
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
    ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
    ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
    ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]
  ]
}, nf = Z(l6);
const c6 = {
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
}, u6 = Z(c6);
const d6 = {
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
}, yl = Z(d6);
const f6 = {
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
}, h6 = Z(f6);
const p6 = {
  name: "minus",
  size: 24,
  node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
}, ns = Z(p6);
const v6 = {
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
}, m6 = Z(v6);
const g6 = {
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
}, ir = Z(g6);
const y6 = {
  name: "network",
  size: 24,
  node: [
    ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
    ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
    ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
    ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
    ["path", { d: "M12 12V8", key: "2874zd" }]
  ]
}, b6 = Z(y6);
const w6 = {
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
}, k6 = Z(w6);
const x6 = {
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
}, of = Z(x6);
const $6 = {
  name: "panel-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }]
  ],
  aliases: ["sidebar"]
}, M6 = Z($6);
const C6 = {
  name: "panel-right",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M15 3v18", key: "14nvp0" }]
  ]
}, af = Z(C6);
const S6 = {
  name: "panels-top-left",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M9 21V9", key: "1oto5p" }]
  ],
  aliases: ["layout"]
}, z6 = Z(S6);
const _6 = {
  name: "pause",
  size: 24,
  node: [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
  ]
}, bl = Z(_6);
const E6 = {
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
}, O6 = Z(E6);
const j6 = {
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
}, sf = Z(j6);
const A6 = {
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
}, os = Z(A6);
const L6 = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
}, Un = Z(L6);
const T6 = {
  name: "radio",
  size: 24,
  node: [
    ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
    ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
    ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
    ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
    ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
  ]
}, m1 = Z(T6);
const P6 = {
  name: "redo-2",
  size: 24,
  node: [
    ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
    ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13", key: "130331" }]
  ]
}, Tc = Z(P6);
const D6 = {
  name: "refresh-cw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
    ["path", { d: "M8 16H3v5", key: "1cv678" }]
  ]
}, wl = Z(D6);
const I6 = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
}, rf = Z(I6);
const R6 = {
  name: "rotate-ccw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
  ]
}, qo = Z(R6);
const N6 = {
  name: "rotate-cw",
  size: 24,
  node: [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
  ]
}, B6 = Z(N6);
const V6 = {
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
}, lf = Z(V6);
const q6 = {
  name: "scan",
  size: 24,
  node: [
    ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
    ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
    ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
    ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }]
  ]
}, Pc = Z(q6);
const F6 = {
  name: "screen-share-off",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m22 3-5 5", key: "12jva0" }],
    ["path", { d: "m17 3 5 5", key: "k36vhe" }]
  ]
}, H6 = Z(F6);
const U6 = {
  name: "screen-share",
  size: 24,
  node: [
    ["path", { d: "M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3", key: "i8wdob" }],
    ["path", { d: "M8 21h8", key: "1ev6f3" }],
    ["path", { d: "M12 17v4", key: "1riwvh" }],
    ["path", { d: "m17 8 5-5", key: "fqif7o" }],
    ["path", { d: "M17 3h5v5", key: "1o3tu8" }]
  ]
}, K6 = Z(U6);
const W6 = {
  name: "search",
  size: 24,
  node: [
    ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
  ]
}, vo = Z(W6);
const G6 = {
  name: "search-x",
  size: 24,
  node: [
    ["path", { d: "m13.5 8.5-5 5", key: "1cs55j" }],
    ["path", { d: "m8.5 8.5 5 5", key: "a8mexj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
    ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
  ]
}, X6 = Z(G6);
const Z6 = {
  name: "send-to-back",
  size: 24,
  node: [
    ["rect", { x: "14", y: "14", width: "8", height: "8", rx: "2", key: "1b0bso" }],
    ["rect", { x: "2", y: "2", width: "8", height: "8", rx: "2", key: "1x09vl" }],
    ["path", { d: "M7 14v1a2 2 0 0 0 2 2h1", key: "pao6x6" }],
    ["path", { d: "M14 7h1a2 2 0 0 1 2 2v1", key: "19tdru" }]
  ]
}, Y6 = Z(Z6);
const J6 = {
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
}, cf = Z(J6);
const Q6 = {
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
}, e8 = Z(Q6);
const t8 = {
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
}, n8 = Z(t8);
const o8 = {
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
}, a8 = Z(o8);
const s8 = {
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
}, bi = Z(s8);
const i8 = {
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
}, r8 = Z(i8);
const l8 = {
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
}, c8 = Z(l8);
const u8 = {
  name: "square-axis-vertical",
  size: 24,
  node: [
    ["path", { d: "M12 2v20", key: "t6zp3m" }],
    ["path", { d: "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3", key: "saxlbk" }],
    ["path", { d: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3", key: "l2me9w" }]
  ],
  aliases: ["square-split-horizontal", "split-square-horizontal"]
}, d8 = Z(u8);
const f8 = {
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
}, uf = Z(f8);
const h8 = {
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
}, df = Z(h8);
const p8 = {
  name: "square",
  size: 24,
  node: [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]]
}, ba = Z(p8);
const v8 = {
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
}, m8 = Z(v8);
const g8 = {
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
}, y8 = Z(g8);
const b8 = {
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
}, kl = Z(b8);
const w8 = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
}, ff = Z(w8);
const k8 = {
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
}, fa = Z(k8);
const x8 = {
  name: "type",
  size: 24,
  node: [
    ["path", { d: "M12 4v16", key: "1654pz" }],
    ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }],
    ["path", { d: "M9 20h6", key: "s66wpe" }]
  ]
}, hf = Z(x8);
const $8 = {
  name: "undo-2",
  size: 24,
  node: [
    ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11", key: "1hiwst" }]
  ]
}, rr = Z($8);
const M8 = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
}, C8 = Z(M8);
const S8 = {
  name: "user-round-plus",
  size: 24,
  node: [
    ["path", { d: "M2 21a8 8 0 0 1 13.292-6", key: "bjp14o" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M19 16v6", key: "tddt3s" }],
    ["path", { d: "M22 19h-6", key: "vcuq98" }]
  ],
  aliases: ["user-plus-2"]
}, z8 = Z(S8);
const _8 = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
}, E8 = Z(_8);
const O8 = {
  name: "users-round",
  size: 24,
  node: [
    ["path", { d: "M18 21a8 8 0 0 0-16 0", key: "3ypg7q" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3", key: "10s06x" }]
  ],
  aliases: ["users-2"]
}, j8 = Z(O8);
const A8 = {
  name: "users",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
    ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
  ]
}, pf = Z(A8);
const L8 = {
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
}, vf = Z(L8);
const T8 = {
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
}, mf = Z(T8);
const P8 = {
  name: "workflow",
  size: 24,
  node: [
    ["rect", { width: "8", height: "8", x: "3", y: "3", rx: "2", key: "by2w9f" }],
    ["path", { d: "M7 11v4a2 2 0 0 0 2 2h4", key: "xkn7yn" }],
    ["rect", { width: "8", height: "8", x: "13", y: "13", rx: "2", key: "1cgmvn" }]
  ]
}, D8 = Z(P8);
const I8 = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
}, ht = Z(I8), R8 = /* @__PURE__ */ new Map([
  ["bookings", "calendar"],
  ["tasks", "planner"]
]), N8 = (e) => R8.get(e);
function B8(e, t = "") {
  const n = N8(e);
  return (n ? n + "/" : "") + e + (t ? "/" + t : "");
}
function Ar(e) {
  if (typeof e != "string" || !e) return null;
  try {
    const t = new URL(e, location.href);
    if (t.protocol === location.protocol && t.origin === location.origin && !t.username && !t.password)
      return t;
  } catch {
  }
  return null;
}
function Ns(e, t = "", n = !1) {
  const o = new CustomEvent("wp:navigate", {
    detail: { app: e, path: String(t || "").replace(/^\/+/, ""), replace: n },
    cancelable: !0
  });
  if (window.dispatchEvent(o)) {
    const a = "#/" + B8(e, o.detail.path);
    n ? location.replace(a) : location.hash = a;
  }
}
function dn(e) {
  return typeof e != "string" && !Number.isSafeInteger(e) ? "" : /^[1-9]\d{0,18}$/.test(e) ? String(e) : "";
}
function V8(e) {
  return typeof e != "string" ? "" : /\.(?:diagram\.svg|drawio(?:\.svg)?|vsdx|graphml)$/i.test(e) ? "diagrams" : /\.(?:png|jpe?g|webp)$/i.test(e) ? "photoeditor" : /\.osboard$/i.test(e) ? "whiteboards" : "";
}
function as(e) {
  return f(e === "diagrams" ? "Diagrammen" : e === "photoeditor" ? "Fotobewerker" : "Whiteboards");
}
const q8 = (e) => "/remote.php/" + e;
function gf(e, t) {
  return Dc(t), yf() + q8(e);
}
function F8(e, t, n) {
  const o = { ocsVersion: 2 };
  Dc(o);
  const a = o.ocsVersion === 1 ? 1 : 2;
  return yf() + "/ocs/v" + a + ".php" + xl(e, t, n);
}
function xl(e, t, n) {
  const o = { escape: !0, ...n || {} }, a = function(s, i) {
    return i = i || {}, s.replace(/{([^{}]*)}/g, function(r, l) {
      const d = i[l];
      return o.escape ? encodeURIComponent(typeof d == "string" || typeof d == "number" ? d.toString() : r) : typeof d == "string" || typeof d == "number" ? d.toString() : r;
    });
  };
  return e.charAt(0) !== "/" && (e = "/" + e), a(e, t || {});
}
function wa(e, t, n) {
  const o = { noRewrite: !1, ...n || {} };
  Dc(o);
  const a = n?.baseURL ?? bf();
  return !o.noRewrite && typeof window < "u" && window.OC?.config?.modRewriteWorking === !0 ? a + xl(e, t, n) : a + "/index.php" + xl(e, t, n);
}
function yf() {
  return wf(), window.location.protocol + "//" + window.location.host + bf();
}
function bf() {
  wf();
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
function wf() {
  if (typeof window > "u")
    throw new Error("This function is only available in a DOM environment");
}
function Dc(e) {
  if (typeof window > "u" && !e?.baseURL)
    throw new Error("This function requires baseURL option to be provided in non-DOM environments");
}
function kf(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var Lr, g1;
function xf() {
  return g1 || (g1 = 1, Lr = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...t) => console.error("SEMVER", ...t) : () => {
  }), Lr;
}
var Tr, y1;
function $f() {
  if (y1) return Tr;
  y1 = 1;
  const e = "2.0.0", t = 256, n = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
  9007199254740991, o = 16, a = t - 6;
  return Tr = {
    MAX_LENGTH: t,
    MAX_SAFE_COMPONENT_LENGTH: o,
    MAX_SAFE_BUILD_LENGTH: a,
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
  }, Tr;
}
var Bs = { exports: {} }, b1;
function H8() {
  return b1 || (b1 = 1, (function(e, t) {
    const {
      MAX_SAFE_COMPONENT_LENGTH: n,
      MAX_SAFE_BUILD_LENGTH: o,
      MAX_LENGTH: a
    } = $f(), s = xf();
    t = e.exports = {};
    const i = t.re = [], r = t.safeRe = [], l = t.src = [], d = t.safeSrc = [], u = t.t = {};
    let h = 0;
    const p = "[a-zA-Z0-9-]", m = [
      ["\\s", 1],
      ["\\d", a],
      [p, o]
    ], v = (b) => {
      for (const [x, k] of m)
        b = b.split(`${x}*`).join(`${x}{0,${k}}`).split(`${x}+`).join(`${x}{1,${k}}`);
      return b;
    }, g = (b, x, k) => {
      const C = v(x), S = h++;
      s(b, S, x), u[b] = S, l[S] = x, d[S] = C, i[S] = new RegExp(x, k ? "g" : void 0), r[S] = new RegExp(C, k ? "g" : void 0);
    };
    g("NUMERICIDENTIFIER", "0|[1-9]\\d*"), g("NUMERICIDENTIFIERLOOSE", "\\d+"), g("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), g("MAINVERSION", `(${l[u.NUMERICIDENTIFIER]})\\.(${l[u.NUMERICIDENTIFIER]})\\.(${l[u.NUMERICIDENTIFIER]})`), g("MAINVERSIONLOOSE", `(${l[u.NUMERICIDENTIFIERLOOSE]})\\.(${l[u.NUMERICIDENTIFIERLOOSE]})\\.(${l[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASEIDENTIFIER", `(?:${l[u.NONNUMERICIDENTIFIER]}|${l[u.NUMERICIDENTIFIER]})`), g("PRERELEASEIDENTIFIERLOOSE", `(?:${l[u.NONNUMERICIDENTIFIER]}|${l[u.NUMERICIDENTIFIERLOOSE]})`), g("PRERELEASE", `(?:-(${l[u.PRERELEASEIDENTIFIER]}(?:\\.${l[u.PRERELEASEIDENTIFIER]})*))`), g("PRERELEASELOOSE", `(?:-?(${l[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${l[u.PRERELEASEIDENTIFIERLOOSE]})*))`), g("BUILDIDENTIFIER", `${p}+`), g("BUILD", `(?:\\+(${l[u.BUILDIDENTIFIER]}(?:\\.${l[u.BUILDIDENTIFIER]})*))`), g("FULLPLAIN", `v?${l[u.MAINVERSION]}${l[u.PRERELEASE]}?${l[u.BUILD]}?`), g("FULL", `^${l[u.FULLPLAIN]}$`), g("LOOSEPLAIN", `[v=\\s]*${l[u.MAINVERSIONLOOSE]}${l[u.PRERELEASELOOSE]}?${l[u.BUILD]}?`), g("LOOSE", `^${l[u.LOOSEPLAIN]}$`), g("GTLT", "((?:<|>)?=?)"), g("XRANGEIDENTIFIERLOOSE", `${l[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), g("XRANGEIDENTIFIER", `${l[u.NUMERICIDENTIFIER]}|x|X|\\*`), g("XRANGEPLAIN", `[v=\\s]*(${l[u.XRANGEIDENTIFIER]})(?:\\.(${l[u.XRANGEIDENTIFIER]})(?:\\.(${l[u.XRANGEIDENTIFIER]})(?:${l[u.PRERELEASE]})?${l[u.BUILD]}?)?)?`), g("XRANGEPLAINLOOSE", `[v=\\s]*(${l[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${l[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${l[u.XRANGEIDENTIFIERLOOSE]})(?:${l[u.PRERELEASELOOSE]})?${l[u.BUILD]}?)?)?`), g("XRANGE", `^${l[u.GTLT]}\\s*${l[u.XRANGEPLAIN]}$`), g("XRANGELOOSE", `^${l[u.GTLT]}\\s*${l[u.XRANGEPLAINLOOSE]}$`), g("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), g("COERCE", `${l[u.COERCEPLAIN]}(?:$|[^\\d])`), g("COERCEFULL", l[u.COERCEPLAIN] + `(?:${l[u.PRERELEASE]})?(?:${l[u.BUILD]})?(?:$|[^\\d])`), g("COERCERTL", l[u.COERCE], !0), g("COERCERTLFULL", l[u.COERCEFULL], !0), g("LONETILDE", "(?:~>?)"), g("TILDETRIM", `(\\s*)${l[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", g("TILDE", `^${l[u.LONETILDE]}${l[u.XRANGEPLAIN]}$`), g("TILDELOOSE", `^${l[u.LONETILDE]}${l[u.XRANGEPLAINLOOSE]}$`), g("LONECARET", "(?:\\^)"), g("CARETTRIM", `(\\s*)${l[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", g("CARET", `^${l[u.LONECARET]}${l[u.XRANGEPLAIN]}$`), g("CARETLOOSE", `^${l[u.LONECARET]}${l[u.XRANGEPLAINLOOSE]}$`), g("COMPARATORLOOSE", `^${l[u.GTLT]}\\s*(${l[u.LOOSEPLAIN]})$|^$`), g("COMPARATOR", `^${l[u.GTLT]}\\s*(${l[u.FULLPLAIN]})$|^$`), g("COMPARATORTRIM", `(\\s*)${l[u.GTLT]}\\s*(${l[u.LOOSEPLAIN]}|${l[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", g("HYPHENRANGE", `^\\s*(${l[u.XRANGEPLAIN]})\\s+-\\s+(${l[u.XRANGEPLAIN]})\\s*$`), g("HYPHENRANGELOOSE", `^\\s*(${l[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${l[u.XRANGEPLAINLOOSE]})\\s*$`), g("STAR", "(<|>)?=?\\s*\\*"), g("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), g("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  })(Bs, Bs.exports)), Bs.exports;
}
var Pr, w1;
function U8() {
  if (w1) return Pr;
  w1 = 1;
  const e = Object.freeze({ loose: !0 }), t = Object.freeze({});
  return Pr = (o) => o ? typeof o != "object" ? e : o : t, Pr;
}
var Dr, k1;
function K8() {
  if (k1) return Dr;
  k1 = 1;
  const e = /^[0-9]+$/, t = (o, a) => {
    if (typeof o == "number" && typeof a == "number")
      return o === a ? 0 : o < a ? -1 : 1;
    const s = e.test(o), i = e.test(a);
    return s && i && (o = +o, a = +a), o === a ? 0 : s && !i ? -1 : i && !s ? 1 : o < a ? -1 : 1;
  };
  return Dr = {
    compareIdentifiers: t,
    rcompareIdentifiers: (o, a) => t(a, o)
  }, Dr;
}
var Ir, x1;
function Mf() {
  if (x1) return Ir;
  x1 = 1;
  const e = xf(), { MAX_LENGTH: t, MAX_SAFE_INTEGER: n } = $f(), { safeRe: o, t: a } = H8(), s = U8(), { compareIdentifiers: i } = K8(), r = (d, u) => {
    const h = u.split(".");
    if (h.length > d.length)
      return !1;
    for (let p = 0; p < h.length; p++)
      if (i(d[p], h[p]) !== 0)
        return !1;
    return !0;
  };
  class l {
    constructor(u, h) {
      if (h = s(h), u instanceof l) {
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
      const p = u.trim().match(h.loose ? o[a.LOOSE] : o[a.FULL]);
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
      if (e("SemVer.compare", this.version, this.options, u), !(u instanceof l)) {
        if (typeof u == "string" && u === this.version)
          return 0;
        u = new l(u, this.options);
      }
      return u.version === this.version ? 0 : this.compareMain(u) || this.comparePre(u);
    }
    compareMain(u) {
      return u instanceof l || (u = new l(u, this.options)), this.major < u.major ? -1 : this.major > u.major ? 1 : this.minor < u.minor ? -1 : this.minor > u.minor ? 1 : this.patch < u.patch ? -1 : this.patch > u.patch ? 1 : 0;
    }
    comparePre(u) {
      if (u instanceof l || (u = new l(u, this.options)), this.prerelease.length && !u.prerelease.length)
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
      u instanceof l || (u = new l(u, this.options));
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
          const m = `-${h}`.match(this.options.loose ? o[a.PRERELEASELOOSE] : o[a.PRERELEASE]);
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
  return Ir = l, Ir;
}
var Rr, $1;
function W8() {
  if ($1) return Rr;
  $1 = 1;
  const e = Mf();
  return Rr = (n, o) => new e(n, o).major, Rr;
}
var G8 = W8();
const M1 = /* @__PURE__ */ kf(G8);
var Nr, C1;
function X8() {
  if (C1) return Nr;
  C1 = 1;
  const e = Mf();
  return Nr = (n, o, a = !1) => {
    if (n instanceof e)
      return n;
    try {
      return new e(n, o);
    } catch (s) {
      if (!a)
        return null;
      throw s;
    }
  }, Nr;
}
var Br, S1;
function Z8() {
  if (S1) return Br;
  S1 = 1;
  const e = X8();
  return Br = (n, o) => {
    const a = e(n, o);
    return a ? a.version : null;
  }, Br;
}
var Y8 = Z8();
const J8 = /* @__PURE__ */ kf(Y8);
class Q8 {
  bus;
  constructor(t) {
    typeof t.getVersion != "function" || !J8(t.getVersion()) ? console.warn("Proxying an event bus with an unknown or invalid version") : M1(t.getVersion()) !== M1(this.getVersion()) && console.warn(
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
class ey {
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
    (this.handlers.get(t) || []).forEach((a) => {
      try {
        a(n[0]);
      } catch (s) {
        console.error("could not invoke event listener", s);
      }
    });
  }
}
let za = null;
function Cf() {
  return za !== null ? za : typeof window > "u" ? new Proxy({}, {
    get: () => () => console.error(
      "Window not available, EventBus can not be established!"
    )
  }) : (window.OC?._eventBus && typeof window._nc_event_bus > "u" && (console.warn(
    "found old event bus instance at OC._eventBus. Update your version!"
  ), window._nc_event_bus = window.OC._eventBus), typeof window?._nc_event_bus < "u" ? za = new Q8(window._nc_event_bus) : za = window._nc_event_bus = new ey(), za);
}
function ty(e, t) {
  Cf().subscribe(e, t);
}
function ny(e, ...t) {
  Cf().emit(e, ...t);
}
class wi {
  static GLOBAL_SCOPE_VOLATILE = "nextcloud_vol";
  static GLOBAL_SCOPE_PERSISTENT = "nextcloud_per";
  scope;
  wrapped;
  constructor(t, n, o) {
    this.scope = `${o ? wi.GLOBAL_SCOPE_PERSISTENT : wi.GLOBAL_SCOPE_VOLATILE}_${btoa(t)}_`, this.wrapped = n;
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
class oy {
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
    return new wi(this.appId, this.persisted ? window.localStorage : window.sessionStorage, !this.clearedOnLogout);
  }
}
function ay(e) {
  return new oy(e);
}
ry();
function sy() {
  return globalThis._nc_auth_requestToken ? globalThis._nc_auth_requestToken : globalThis.document ? document.head.dataset.requesttoken ?? null : null;
}
function Sf(e) {
  if (!e || typeof e != "string")
    throw new Error("Invalid CSRF token given", { cause: { token: e } });
  globalThis._nc_auth_requestToken !== e && (globalThis._nc_auth_requestToken = e, globalThis.document && (document.head.dataset.requesttoken = e), ny("csrf-token-update", { token: e, _internal: !0 }));
}
async function iy() {
  const e = wa("/csrftoken"), t = await fetch(e);
  if (!t.ok)
    throw new Error("Could not fetch CSRF token from API", { cause: t });
  try {
    const { token: n } = await t.json();
    return Sf(n), n;
  } catch (n) {
    throw new Error("Could not parse CSRF token from API response", { cause: n });
  }
}
function ry() {
  ty("csrf-token-update", ({ token: e, _internal: t }) => {
    t || Sf(e);
  });
}
ay("public").persist().build();
const zn = lc("home"), ly = lc("navigation"), lr = (e) => wa("/apps/" + f2 + "/" + e);
async function _n(e, t = "GET", n, o = {}, { signal: a, retry: s = !0 } = {}) {
  const i = n && typeof n == "object" && !(n instanceof Blob || n instanceof FormData), r = await fetch(e, {
    method: t,
    signal: a,
    headers: {
      requesttoken: sy(),
      Accept: "application/json",
      ...i && { "Content-Type": "application/json" },
      ...o
    },
    credentials: "same-origin",
    mode: "same-origin",
    cache: "no-store",
    body: i ? JSON.stringify(n) : n
  });
  if (s && [401, 412].includes(r.status) && /CSRF/i.test(await r.clone().text()))
    return await iy(), _n(e, t, n, o, { signal: a, retry: !1 });
  if (!r.ok || r.redirected) throw new Error(f("Verzoek mislukt"), { cause: r.status });
  return r;
}
function Xn(e, t = 15e3) {
  const n = AbortSignal.timeout(t);
  return e ? AbortSignal.any([e, n]) : n;
}
async function _s(e, t, n, o, a) {
  const s = { "X-OneSpace-Actor": zn.editors?.actor || "" };
  try {
    return await _n(lr("editors/" + e + "/" + t), n, o, s, {
      signal: Xn(a, n === "PUT" || o?.snapshot && !o.since ? 6e4 : 15e3)
    });
  } catch (i) {
    throw (i.cause === 200 || i.cause === 412 && !await ki(a)) && (i.cause = 401), i;
  }
}
async function ki(e) {
  try {
    return (await (await _n(lr("editors/session"), "POST", {}, {}, { signal: Xn(e) })).json()).account === zn.editors?.actor;
  } catch {
    return !1;
  }
}
const Kn = {
  diagrams: {
    extensions: ".graphml,.vsdx,.diagram.svg,.xml,.drawio,.drawio.svg",
    suffix: ".graphml",
    max: 12 * 1024 * 1024
  },
  whiteboards: { extensions: ".osboard", suffix: ".osboard", max: 4 * 1024 * 1024 },
  photoeditor: { extensions: ".png,.jpg,.jpeg,.webp", suffix: ".png", max: 32 * 1024 * 1024 }
};
function cr(e, t) {
  return typeof t == "string" && (e === V8(t) || e === "diagrams" && /\.xml$/i.test(t));
}
function xi(e) {
  return f(e === "diagrams" ? "Nieuw diagram" : e === "photoeditor" ? "Bewerkte foto" : "Nieuw whiteboard");
}
function ka(e, t, n) {
  if (!cr(e, t)) throw new Error(f("Kies een ondersteund bestand voor deze bewerker."));
  if (!Number.isSafeInteger(n) || n < 0 || n > Kn[e].max)
    throw new Error(f("Kies een bestand van maximaal {max} MB.", { max: Kn[e].max / 1024 / 1024 }));
}
function Po(e) {
  return e.replace(/\.drawio(\.svg)?$/i, "$1") || xi("diagrams");
}
function Ic(e) {
  return e.replace(/\.(?:(?:diagram|drawio)\.svg|drawio|vsdx|graphml|xml|png|jpe?g|webp|osboard)$/i, "");
}
function cy(e, t) {
  let n = t.trim();
  e === "diagrams" && cr(e, n) && (n = Ic(n).trim());
  const o = Kn[e].suffix;
  return n.toLowerCase().endsWith(o) && (n = n.slice(0, -o.length).trim()), !ur(n) || n.startsWith(".") || n.endsWith(".") || /[<>:"|?*]/.test(n) || new TextEncoder().encode(n + o).byteLength > 255 ? "" : n + o;
}
function ur(e) {
  return typeof e == "string" && e.length > 0 && e !== "." && e !== ".." && !/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(e);
}
function Rc(e) {
  if (typeof e != "string" || e !== "/" && (!e.startsWith("/") || !e.slice(1).split("/").every(ur)))
    throw new Error(f("De bestandslocatie is niet geldig."));
  return e;
}
const Nc = (e) => e?.slice(0, e.lastIndexOf("/")) || "/", zf = (e, t) => Rc((e === "/" ? "" : e) + "/" + t);
function Bc(e, t) {
  if (!dn(t) || dn(e?.id) !== String(t) || !ur(e.name) || !Rc(e.path).endsWith("/" + e.name) || typeof e.etag != "string" || !/^[^\s"\p{Cc}]{1,256}$/u.test(e.etag) || typeof e.editable != "boolean")
    throw new Error(f("Bestandsgegevens zijn gewijzigd. Open het bestand opnieuw."));
  return e;
}
function Do(e) {
  const t = e?.cause;
  return [401, 403, 404].includes(t) ? f("Geen toegang meer. Controleer of het bestand nog wordt gedeeld.") : [409, 412].includes(t) ? f("Het bestand bestaat al of is gewijzigd. Sla een kopie met een andere naam op.") : [413, 507].includes(t) ? f("Het bestand is te groot of er is onvoldoende opslagruimte.") : t === 423 ? f("Het bestand is in gebruik. Probeer het zo opnieuw.") : t === 422 ? f("Het document kon niet worden gevalideerd. Controleer de inhoud en probeer het opnieuw.") : e?.name === "Error" && !t && e.message ? e.message : f("Kan OneSpace niet bereiken. Controleer je verbinding en probeer het opnieuw.");
}
const uy = gf("dav/files/") + encodeURIComponent(zn.user) + "/";
function Vc(e) {
  return uy + Rc(e).split("/").filter(Boolean).map(encodeURIComponent).join("/");
}
const dy = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:resourcetype/><d:getetag/><d:getcontentlength/><d:getlastmodified/><oc:permissions/></d:prop></d:propfind>', Ta = (e, t, n = "DAV:") => e.getElementsByTagNameNS(n, t)[0]?.textContent || "", _f = (e, t) => Ta(e, t, "http://owncloud.org/ns"), qc = (e) => e?.replace(/^"|"$/g, "") || "", Fn = () => new Error(f("Het bestand is gewijzigd."), { cause: 412 });
async function dr(e, t) {
  if (Number(e.headers.get("content-length")) > t) throw new Error("", { cause: 413 });
  const n = e.body?.getReader();
  if (!n) throw new Error(f("Er zijn geen gegevens ontvangen."));
  const o = [];
  let a = 0;
  for (; ; ) {
    const { done: s, value: i } = await n.read();
    if (s) break;
    if (a += i.byteLength, a > t)
      throw await n.cancel(), new Error("", { cause: 413 });
    o.push(i);
  }
  return new Blob(o, { type: e.headers.get("content-type")?.split(";")[0] || "application/octet-stream" });
}
async function Ef(e, t, n) {
  const o = await _n(
    Vc(e) + (t && e !== "/" ? "/" : ""),
    "PROPFIND",
    dy,
    { Depth: String(t), Accept: "application/xml", "Content-Type": "application/xml" },
    { signal: Xn(n, 6e4) }
  ), a = new DOMParser().parseFromString(await (await dr(o, 16 * 1024 * 1024)).text(), "application/xml");
  if (a.documentElement.localName !== "multistatus") throw new Error(f("De bestandslijst kon niet worden gelezen."));
  return Array.from(a.getElementsByTagNameNS("DAV:", "response"));
}
function $l(e) {
  const t = dn(_f(e, "fileid")), n = Ta(e, "href").replace(/\/$/, ""), o = decodeURIComponent(n.slice(n.lastIndexOf("/") + 1)), a = !!e.getElementsByTagNameNS("DAV:", "collection").length, s = Number(Ta(e, "getcontentlength"));
  return {
    id: t,
    name: o,
    folder: a,
    bytes: s,
    mtime: Date.parse(Ta(e, "getlastmodified")) / 1e3,
    etag: qc(Ta(e, "getetag"))
  };
}
async function fy(e, t, n) {
  const [o, ...a] = await Ef(t, 1, n);
  if (!o || !$l(o).folder) throw new Error("", { cause: 404 });
  const s = [], i = [];
  for (const d of a) {
    const u = $l(d);
    !u.id || !ur(u.name) || u.name.startsWith(".") || (u.folder ? s.push(u) : cr(e, u.name) && i.push(u));
  }
  const r = (d, u) => d.name.localeCompare(u.name, void 0, { numeric: !0 }), l = _f(o, "permissions");
  return {
    items: [...s.sort(r), ...i.sort(r)],
    writable: !l || l.includes("C")
  };
}
async function hy(e, t, n = !1) {
  const o = await _n(
    lr(n ? "items/shared" : "items/recent"),
    "GET",
    void 0,
    {},
    { signal: Xn(t) }
  ), { items: a } = await o.json();
  return a.filter((s) => !s.folder && dn(s.id) && cr(e, s.name)).slice(0, 12);
}
async function py(e, t, n) {
  for (let o = 0; ; o++)
    try {
      return await _s(e, "open", "POST", t, n);
    } catch (a) {
      if (t.join || t.leave || o >= 2 || ![409, 423].includes(a.cause)) throw a;
      await new Promise((s) => setTimeout(s, 120 * (o + 1))), n?.throwIfAborted();
    }
}
async function Io(e, t = {}, n) {
  if (!dn(e)) throw new Error("", { cause: 404 });
  const o = await py(e, t, n), a = Bc(await o.json(), e);
  if (a.account !== zn.editors?.actor) throw new Error("", { cause: 401 });
  return a;
}
async function vy(e, t, n) {
  ka(e, t.name, t.bytes);
  const o = await _n(
    Vc(t.path),
    "GET",
    void 0,
    { Accept: "*/*", "If-Match": '"' + t.etag + '"' },
    { signal: Xn(n, 6e4) }
  ), a = qc(o.headers.get("etag"));
  if (a && a !== t.etag) throw Fn();
  const s = await dr(o, Kn[e].max);
  if (s.size !== t.bytes) throw Fn();
  return s;
}
async function my(e, t, n) {
  if (e === "whiteboards") {
    const { content: i, ...r } = await Io(t, { snapshot: !0 }, n);
    return { file: r, source: Of(r, i) };
  }
  const { content: o, ...a } = await Io(t, e === "diagrams" ? { snapshot: !0 } : {}, n);
  if (e === "diagrams" && /\.(?:graphml|drawio)$/i.test(a.name)) {
    if (ka(e, a.name, a.bytes), !a.revision || typeof o != "string") throw Fn();
    const i = new Blob([o], { type: "application/xml" });
    if (i.size !== a.bytes) throw Fn();
    return { file: a, source: i };
  }
  const s = await vy(e, a, n);
  return { file: a, source: s };
}
async function gy(e, t, n, o) {
  const a = { "Content-Type": t.type || "application/octet-stream" };
  if (n) {
    if (!n.revision || !n.editable || !n.name.toLowerCase().endsWith(".graphml")) throw Fn();
    const u = await _s(
      n.id,
      "diagram",
      "PUT",
      { revision: n.revision, path: e, content: await t.text() },
      o
    );
    return Bc(await u.json(), n.id);
  }
  a["If-None-Match"] = "*";
  const s = await _n(Vc(e), "PUT", t, a, { signal: Xn(o, 12e4), retry: !1 }), i = qc(s.headers.get("etag")), [r] = await Ef(e, 0, o), l = $l(r);
  if (!l.id || l.folder || i && l.etag !== i) throw Fn();
  const d = await Io(l.id, {}, o);
  if (d.etag !== l.etag || d.path !== e || d.bytes !== t.size) throw Fn();
  return d;
}
function Of(e, t) {
  if (ka("whiteboards", e.name, e.bytes), !e.revision || typeof t != "string") throw Fn();
  const n = new Blob([t], { type: "application/json" });
  if (n.size !== e.bytes) throw Fn();
  return n;
}
async function yy(e, t, n, o, a) {
  return (await (await _s(e, "timer", "POST", { action: t, seconds: n, revision: o }, a)).json()).timer;
}
async function by(e, t, n) {
  const o = await _s(e.id, "board", "PUT", { revision: e.revision, ...t }, n);
  return Bc(await o.json(), e.id);
}
const wy = '<d:propfind xmlns:d="DAV:" xmlns:nc="http://nextcloud.org/ns"><d:prop><d:getlastmodified/><d:getcontentlength/><d:resourcetype/><nc:version-label/></d:prop></d:propfind>';
function jf(e) {
  if (!zn.editors?.versions || !dn(e)) throw new Error("", { cause: 404 });
  return gf("dav/versions/") + encodeURIComponent(zn.user) + "/versions/" + e + "/";
}
async function ky(e, t) {
  const n = await _n(
    jf(e),
    "PROPFIND",
    wy,
    {
      Depth: "1",
      Accept: "application/xml",
      "Content-Type": "application/xml"
    },
    { signal: Xn(t) }
  ), o = new DOMParser().parseFromString(await (await dr(n, 4 * 1024 * 1024)).text(), "application/xml");
  if (o.documentElement.localName !== "multistatus") throw new Error("", { cause: 422 });
  const a = [];
  for (const s of o.getElementsByTagNameNS("DAV:", "response")) {
    if (s.getElementsByTagNameNS("DAV:", "collection").length) continue;
    const i = (u, h = "DAV:") => s.getElementsByTagNameNS(h, u)[0]?.textContent || "", r = dn(i("href").split("/").pop()), l = Date.parse(i("getlastmodified")), d = Number(i("getcontentlength"));
    r && Number.isFinite(l) && a.push({
      revision: r,
      time: l,
      size: d,
      label: i("version-label", "http://nextcloud.org/ns").slice(0, 160)
    });
  }
  return a.sort((s, i) => i.time - s.time);
}
async function xy(e, t, n) {
  const [o, a, s, ...i] = t.split("/");
  if (i.length || a !== "versions" || !dn(o) || !dn(s)) throw new Error("", { cause: 404 });
  const r = jf(o) + s, l = await Io(o, {}, n);
  ka(e, l.name, 0);
  const d = await _n(r, "GET", void 0, { Accept: "*/*" }, { signal: Xn(n, 6e4) }), u = await dr(d, Kn[e].max), h = Ic(l.name), p = new Date(d.headers.get("Last-Modified") || ""), m = Number.isFinite(p.getTime()) ? p.toISOString().slice(0, 19).replace("T", " ").replaceAll(":", ".") + " UTC" : s, v = new File([u], h + " - " + m + l.name.slice(h.length), { type: u.type });
  return { file: null, archived: l, history: t, source: v };
}
const Fc = { photoeditor: Ss, whiteboards: z6, diagrams: D8 }, $y = ["aria-label"], My = ["aria-label", "disabled"], Es = {
  __name: "EditorDialog",
  props: { title: { type: String, required: !0 }, busy: Boolean },
  emits: ["close"],
  setup(e) {
    const t = /* @__PURE__ */ F(null);
    return rt(() => t.value?.showModal()), et(() => t.value?.close()), (n, o) => (y(), $("dialog", {
      ref_key: "dialog",
      ref: t,
      class: "oe-dialog",
      "aria-label": e.title,
      onCancel: o[1] || (o[1] = Re((a) => !e.busy && n.$emit("close"), ["prevent"]))
    }, [
      w("header", null, [
        w("h2", null, M(e.title), 1),
        w("button", {
          type: "button",
          class: "oe-btn oe-square",
          "aria-label": c(f)("Sluiten"),
          disabled: e.busy,
          onClick: o[0] || (o[0] = (a) => n.$emit("close"))
        }, [
          P(c(ht))
        ], 8, My)
      ]),
      Dd(n.$slots, "default")
    ], 40, $y));
  }
}, z1 = (e) => e.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase();
function Af(e) {
  const t = z1(e).trim().split(/\s+/).filter(Boolean);
  return t.length ? ({ path: n, name: o }) => {
    const a = z1((n || "") + " " + o);
    return t.every((s) => a.includes(s));
  } : () => !0;
}
const Cy = ["aria-label"], Sy = ["aria-label", "title"], zy = { class: "oe-trail" }, _y = ["title", "onClick"], Ey = ["title"], Oy = {
  key: 0,
  class: "oe-filter oe-folder-search"
}, jy = ["placeholder", "aria-label"], Ay = ["aria-label"], Ly = ["aria-busy"], Ty = {
  key: 0,
  role: "status"
}, Py = { key: 1 }, Dy = { role: "alert" }, Iy = {
  key: 2,
  role: "status"
}, Ry = ["disabled", "title", "onClick"], Ny = {
  __name: "FolderBrowser",
  props: /* @__PURE__ */ al({
    items: { type: Array, required: !0 },
    pending: Boolean,
    warning: String,
    save: Boolean
  }, {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ al(["open", "retry"], ["update:modelValue"]),
  setup(e, { emit: t }) {
    const n = e, o = nc(e, "modelValue"), a = t, s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(""), l = V(() => n.items.filter(Af(r.value))), d = V(() => {
      const m = o.value.split("/").filter(Boolean);
      return [{ name: f("Mijn bestanden"), path: "/" }, ...m.map((g, b) => ({ name: g, path: "/" + m.slice(0, b + 1).join("/") }))];
    });
    function u() {
      i.value.focus(), a("retry");
    }
    function h() {
      r.value = "", s.value.focus();
    }
    function p(m) {
      r.value && (m.preventDefault(), h());
    }
    return rt(async () => {
      await ot(), i.value?.scrollIntoView({ block: "nearest", inline: "end" });
    }), we(o, async () => {
      r.value = "", await ot(), i.value?.focus();
    }), (m, v) => (y(), $(X, null, [
      w("nav", {
        class: "oe-crumbs",
        "aria-label": c(f)("Locatie")
      }, [
        o.value !== "/" ? (y(), $("button", {
          key: 0,
          type: "button",
          class: "oe-btn oe-square",
          "aria-label": c(f)("Map omhoog"),
          title: c(f)("Map omhoog"),
          onClick: v[0] || (v[0] = (g) => o.value = c(Nc)(o.value))
        }, [
          P(c(eg))
        ], 8, Sy)) : T("", !0),
        w("div", zy, [
          (y(!0), $(X, null, ge(d.value.slice(0, -1), (g) => (y(), $(X, {
            key: g.path
          }, [
            w("button", {
              type: "button",
              class: "oe-btn",
              title: g.name,
              onClick: (b) => o.value = g.path
            }, [
              g.path === "/" ? (y(), Q(c(v1), { key: 0 })) : T("", !0),
              w("span", null, M(g.name), 1)
            ], 8, _y),
            P(c(Lo))
          ], 64))), 128)),
          w("span", {
            ref_key: "current",
            ref: i,
            class: "oe-current",
            tabindex: "-1",
            "aria-current": "location",
            title: o.value
          }, [
            o.value === "/" ? (y(), Q(c(v1), { key: 0 })) : T("", !0),
            ie(M(d.value.at(-1).name), 1)
          ], 8, Ey)
        ])
      ], 8, Cy),
      e.items.length > 8 ? (y(), $("div", Oy, [
        P(c(vo)),
        At(w("input", {
          ref_key: "search",
          ref: s,
          "onUpdate:modelValue": v[1] || (v[1] = (g) => r.value = g),
          type: "search",
          autocomplete: "off",
          maxlength: "180",
          placeholder: c(f)("Zoeken in deze map"),
          "aria-label": c(f)("Zoeken in deze map"),
          onKeydown: zt(p, ["esc"])
        }, null, 40, jy), [
          [fn, r.value]
        ]),
        r.value ? (y(), $("button", {
          key: 0,
          type: "button",
          class: "oe-btn oe-square",
          "aria-label": c(f)("Zoekveld wissen"),
          onClick: h
        }, [
          P(c(ht))
        ], 8, Ay)) : T("", !0)
      ])) : T("", !0),
      w("div", {
        class: "oe-picker",
        "aria-busy": e.pending
      }, [
        e.pending ? (y(), $("p", Ty, M(c(f)("Laden…")), 1)) : e.warning ? (y(), $("div", Py, [
          w("p", Dy, M(e.warning), 1),
          w("button", {
            class: "oe-btn",
            type: "button",
            onClick: u
          }, M(c(f)("Opnieuw proberen")), 1)
        ])) : l.value.length ? (y(!0), $(X, { key: 3 }, ge(l.value, (g) => (y(), $("button", {
          key: g.id,
          class: "oe-btn",
          type: "button",
          disabled: e.save && !g.folder,
          title: g.folder ? g.name : c(Po)(g.name),
          onClick: (b) => g.folder ? o.value = c(zf)(o.value, g.name) : m.$emit("open", g.id)
        }, [
          g.folder ? (y(), Q(c(Y2), {
            key: 0,
            class: "oe-folder"
          })) : (y(), Q(c(_g), { key: 1 })),
          w("span", null, M(g.folder ? g.name : c(Po)(g.name)), 1),
          g.folder ? (y(), Q(c(Lo), { key: 2 })) : T("", !0)
        ], 8, Ry))), 128)) : (y(), $("p", Iy, M(r.value.trim() ? c(f)("Geen overeenkomsten in deze lijst.") : e.save ? c(f)("Geen andere bestanden van dit type in deze map.") : c(f)("Geen geschikte bestanden gevonden.")), 1))
      ], 8, Ly)
    ], 64));
  }
}, By = ["disabled"], Vy = ["for"], qy = { class: "oe-name-field" }, Fy = ["id", "aria-invalid", "aria-describedby"], Hy = ["id"], Uy = ["id"], Ky = ["id"], Wy = {
  key: 0,
  role: "alert"
}, Gy = { key: 1 }, Xy = { key: 2 }, Zy = { key: 3 }, Yy = { key: 4 }, Jy = ["disabled"], Qy = ["disabled"], Lf = {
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
    const n = e, o = t, a = /* @__PURE__ */ F(n.location), s = /* @__PURE__ */ F(n.name), i = "oe-save-" + ec(), r = /* @__PURE__ */ Le([]), l = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = !!n.name, p = V(() => cy(n.kind, s.value)), m = V(() => r.value.some((C) => C.name.toLowerCase() === p.value.toLowerCase())), v = V(() => p.value ? m.value ? f("Deze naam bestaat al. Kies een andere naam.") : "" : f("Gebruik een geldige naam zonder schuine strepen.")), g = V(() => !n.busy && !l.value && !v.value && u.value);
    let b;
    async function x() {
      b?.abort(), b = new AbortController();
      const { signal: C } = b;
      r.value = [], d.value = "", u.value = !1, l.value = !0, o("reset");
      try {
        const S = await fy(n.kind, a.value, C);
        if (C.aborted) return;
        r.value = S.items, u.value = S.writable;
      } catch (S) {
        C.aborted || (d.value = Do(S));
      } finally {
        C.aborted || (l.value = !1);
      }
    }
    we(a, x, { immediate: !0 }), et(() => b?.abort());
    function k() {
      h && g.value && o("save", zf(a.value, p.value));
    }
    return (C, S) => (y(), Q(Es, {
      title: h ? c(f)("Opslaan in Bestanden") : c(f)("Openen vanuit Bestanden"),
      busy: e.busy,
      onClose: S[6] || (S[6] = (z) => C.$emit("close"))
    }, {
      default: Ae(() => [
        w("fieldset", { disabled: e.busy }, [
          h ? (y(), $("form", {
            key: 0,
            id: i,
            class: "oe-save-row",
            onSubmit: Re(k, ["prevent"])
          }, [
            w("label", {
              for: i + "-name"
            }, M(c(f)("Bestandsnaam")), 9, Vy),
            w("div", qy, [
              At(w("input", {
                id: i + "-name",
                "onUpdate:modelValue": S[0] || (S[0] = (z) => s.value = z),
                autofocus: "",
                spellcheck: "false",
                maxlength: "255",
                "aria-invalid": !!v.value,
                "aria-describedby": i + "-suffix " + i + (v.value ? "-error" : "-hint"),
                onInput: S[1] || (S[1] = (z) => C.$emit("reset")),
                onFocus: S[2] || (S[2] = (z) => z.target.select())
              }, null, 40, Fy), [
                [fn, s.value]
              ]),
              w("span", {
                id: i + "-suffix"
              }, M(c(Kn)[e.kind].suffix), 9, Hy)
            ]),
            v.value ? (y(), $("div", {
              key: 0,
              id: i + "-error",
              role: "alert"
            }, M(v.value), 9, Uy)) : T("", !0)
          ], 32)) : T("", !0),
          P(Ny, {
            modelValue: a.value,
            "onUpdate:modelValue": S[3] || (S[3] = (z) => a.value = z),
            items: r.value,
            pending: l.value,
            warning: d.value,
            save: h,
            onOpen: S[4] || (S[4] = (z) => C.$emit("open", z)),
            onRetry: x
          }, null, 8, ["modelValue", "items", "pending", "warning"])
        ], 8, By),
        h ? (y(), $("div", {
          key: 0,
          id: i + "-hint",
          class: "oe-hint",
          "aria-live": "polite"
        }, [
          e.error ? (y(), $("span", Wy, M(e.error), 1)) : !u.value && !l.value && !d.value ? (y(), $("span", Gy, M(c(f)("Kies een map waarin je mag schrijven.")), 1)) : e.kind === "whiteboards" ? (y(), $("span", Xy, M(c(f)("Na het opslaan worden wijzigingen automatisch gesynchroniseerd.")), 1)) : e.kind === "photoeditor" ? (y(), $("span", Zy, M(c(f)("Je gaat verder in de PNG-kopie met een lege bewerkingsgeschiedenis. Het origineel blijft behouden.")), 1)) : (y(), $("span", Yy, M(c(f)("Het oorspronkelijke bestand blijft behouden.")), 1))
        ], 8, Ky)) : T("", !0),
        w("footer", null, [
          w("button", {
            class: "oe-btn",
            type: "button",
            disabled: e.busy,
            onClick: S[5] || (S[5] = (z) => C.$emit("close"))
          }, M(c(f)("Annuleren")), 9, Jy),
          h ? (y(), $("button", {
            key: 0,
            class: "oe-btn oe-primary",
            form: i,
            type: "submit",
            disabled: !g.value
          }, [
            e.busy ? (y(), Q(c(sr), {
              key: 0,
              class: "oe-spin"
            })) : (y(), Q(c(lf), { key: 1 })),
            ie(M(e.busy ? c(f)("Opslaan…") : c(f)("Opslaan")), 1)
          ], 8, Qy)) : T("", !0)
        ])
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, e7 = ["aria-label"], t7 = { class: "oe-template-heading" }, n7 = ["aria-expanded"], o7 = ["onClick"], a7 = { class: "oe-thumb" }, s7 = {
  key: 0,
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, i7 = {
  __name: "LibraryTemplates",
  props: { kind: { type: String, required: !0 } },
  emits: ["create"],
  setup(e) {
    const t = e, { DiagramScene: n, BoardPreview: o, previews: a, samplePhoto: s } = So("library"), i = a(t.kind), r = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(null);
    return rt(() => {
      const d = l.value;
      d && d.getContext("2d").drawImage(s(), 0, 0, d.width, d.height);
    }), (d, u) => e.kind === "photoeditor" ? (y(), $("button", {
      key: 0,
      type: "button",
      class: "oe-sample",
      onClick: u[0] || (u[0] = (h) => d.$emit("create"))
    }, [
      w("canvas", {
        ref_key: "sample",
        ref: l,
        width: "1440",
        height: "960",
        "aria-hidden": "true"
      }, null, 512),
      w("span", null, [
        P(c(Ss)),
        ie(M(c(f)("Probeer een voorbeeldfoto")), 1),
        P(c(nr))
      ])
    ])) : (y(), $("section", {
      key: 1,
      class: "oe-starters",
      "aria-label": c(f)("Sjablonen")
    }, [
      w("div", t7, [
        w("h2", null, M(c(f)("Sjablonen")), 1),
        w("button", {
          class: "oe-btn",
          "aria-expanded": r.value,
          onClick: u[1] || (u[1] = (h) => r.value = !r.value)
        }, [
          ie(M(r.value ? c(f)("Minder tonen") : c(f)("Meer tonen")) + " ", 1),
          P(c(Ms))
        ], 8, n7)
      ]),
      w("div", {
        class: Ue(["oe-templates", { "oe-expanded": r.value }])
      }, [
        (y(!0), $(X, null, ge(c(i), (h) => (y(), $("button", {
          key: h.id,
          onClick: (p) => d.$emit("create", h.id)
        }, [
          w("span", a7, [
            h.page ? (y(), $("svg", s7, [
              P(c(n), {
                page: h.page
              }, null, 8, ["page"])
            ])) : (y(), Q(c(o), {
              key: 1,
              items: h.items
            }, null, 8, ["items"]))
          ]),
          w("span", null, M(h.name), 1)
        ], 8, o7))), 128))
      ], 2)
    ], 8, e7));
  }
}, r7 = { class: "wp-file-search" }, l7 = ["aria-label", "placeholder", "onKeydown"], c7 = ["aria-label"], u7 = {
  key: 1,
  "aria-hidden": "true"
}, d7 = {
  __name: "FileSearch",
  props: {
    modelValue: { type: String, required: !0 },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(e, { expose: t }) {
    const n = nc(e, "modelValue"), o = /* @__PURE__ */ F(null);
    function a() {
      n.value = "", o.value.focus();
    }
    function s(i) {
      i.key !== "/" || i.defaultPrevented || i.ctrlKey || i.metaKey || i.altKey || i.isComposing || i.target.closest?.("input,textarea,select,[contenteditable],dialog,[popover],#header,#wp-launcher") || document.querySelector('dialog[open],[aria-modal="true"]:not([hidden]),:popover-open') || !o.value?.getClientRects().length || o.value.closest("[inert]") || (i.preventDefault(), o.value.select());
    }
    return rt(() => window.addEventListener("keydown", s)), et(() => window.removeEventListener("keydown", s)), t({ clear: a }), (i, r) => (y(), $("div", r7, [
      P(c(vo), { size: 17 }),
      At(w("input", {
        ref_key: "field",
        ref: o,
        "onUpdate:modelValue": r[0] || (r[0] = (l) => n.value = l),
        type: "search",
        maxlength: "180",
        autocomplete: "off",
        "aria-label": c(f)("Filter deze lijst op naam of map"),
        placeholder: c(f)("Filter bestanden"),
        "aria-keyshortcuts": "/",
        onKeydown: zt(Re(a, ["stop", "prevent"]), ["esc"])
      }, null, 40, l7), [
        [fn, n.value]
      ]),
      n.value ? (y(), $("button", {
        key: 0,
        "aria-label": c(f)("Zoekveld wissen"),
        onClick: a
      }, [
        P(c(ht), { size: 16 })
      ], 8, c7)) : (y(), $("kbd", u7, "/"))
    ]));
  }
}, f7 = ["title", "onClick"], h7 = {
  key: 0,
  class: "oe-preview"
}, p7 = ["src"], v7 = { class: "oe-filename" }, m7 = { class: "oe-location" }, g7 = { key: 2 }, y7 = {
  __name: "LibraryResults",
  props: { kind: { type: String, required: !0 }, items: { type: Array, required: !0 } },
  emits: ["open"],
  setup(e) {
    const n = e.kind === "photoeditor", o = new Intl.DateTimeFormat(ia, { year: "numeric", month: "short", day: "numeric" });
    function a(i) {
      return wa("/core/preview") + "?" + new URLSearchParams({ fileId: i.id, x: 440, y: 240, mode: "cover", a: 1, etag: i.etag });
    }
    function s(i) {
      const r = Nc(i);
      return r === "/" ? f("Mijn bestanden") : r;
    }
    return (i, r) => (y(), $("div", {
      class: Ue(n ? "oe-gallery" : "oe-list")
    }, [
      (y(!0), $(X, null, ge(e.items, (l) => (y(), $("button", {
        key: l.id,
        title: c(Po)(l.path),
        onClick: (d) => i.$emit("open", l.id)
      }, [
        n ? (y(), $("span", h7, [
          P(c(Ss)),
          l.preview ? (y(), $("img", {
            key: 0,
            loading: "lazy",
            src: a(l),
            alt: "",
            onError: r[0] || (r[0] = (d) => d.target.hidden = !0)
          }, null, 40, p7)) : T("", !0)
        ])) : (y(), Q(xt(c(Fc)[e.kind]), {
          key: 1,
          class: "oe-symbol"
        })),
        w("span", v7, M(c(Po)(l.name)), 1),
        w("span", m7, [
          P(c(Y2)),
          ie(M(s(l.path)), 1)
        ]),
        l.mtime ? (y(), $("time", g7, M(c(o).format(l.mtime * 1e3)), 1)) : T("", !0),
        n ? T("", !0) : (y(), Q(c(Lo), {
          key: 3,
          class: "oe-forward",
          size: 16
        }))
      ], 8, f7))), 128))
    ], 2));
  }
}, b7 = ["aria-label"], w7 = { class: "oe-tools" }, k7 = ["aria-label"], x7 = ["aria-pressed"], $7 = ["aria-pressed"], M7 = ["aria-label", "title", "aria-disabled"], C7 = {
  key: 0,
  class: "oe-empty",
  role: "status"
}, S7 = {
  key: 1,
  class: "oe-empty",
  role: "alert"
}, z7 = {
  key: 2,
  class: "oe-empty",
  role: "status"
}, _7 = {
  key: 3,
  class: "oe-empty",
  role: "status"
}, E7 = {
  key: 0,
  class: "oe-count",
  role: "status"
}, O7 = {
  __name: "LibraryFiles",
  props: { kind: { type: String, required: !0 }, active: Boolean },
  emits: ["open"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(null), l = /* @__PURE__ */ Le([]), d = V(() => l.value.filter(Af(s.value)));
    let u;
    function h() {
      n.value || (r.value.focus(), p());
    }
    async function p() {
      if (u?.abort(), !t.active) return;
      u = new AbortController();
      const { signal: m } = u;
      o.value = !1, n.value = !0, l.value = [];
      try {
        const v = await hy(t.kind, m, a.value);
        m.aborted || (l.value = v);
      } catch {
        m.aborted || (o.value = !0);
      } finally {
        m.aborted || (n.value = !1);
      }
    }
    return we([() => t.active, a], p, { immediate: !0 }), et(() => u?.abort()), (m, v) => (y(), $("section", {
      class: "oe-files",
      "aria-label": c(f)("Bestanden")
    }, [
      w("div", w7, [
        w("div", {
          class: "oe-tabs",
          role: "group",
          "aria-label": c(f)("Bestandslijsten")
        }, [
          w("button", {
            class: "oe-btn",
            "aria-pressed": !a.value,
            onClick: v[0] || (v[0] = (g) => a.value = !1)
          }, [
            P(c(Fm)),
            ie(M(c(f)("Recent")), 1)
          ], 8, x7),
          w("button", {
            class: "oe-btn",
            "aria-pressed": a.value,
            onClick: v[1] || (v[1] = (g) => a.value = !0)
          }, [
            P(c(pf)),
            ie(M(c(f)("Gedeeld met mij")), 1)
          ], 8, $7)
        ], 8, k7),
        P(d7, {
          ref_key: "search",
          ref: i,
          modelValue: s.value,
          "onUpdate:modelValue": v[2] || (v[2] = (g) => s.value = g)
        }, null, 8, ["modelValue"]),
        w("button", {
          ref_key: "refreshButton",
          ref: r,
          class: "oe-btn oe-square",
          "aria-label": c(f)("Vernieuwen"),
          title: c(f)("Vernieuwen"),
          "aria-disabled": n.value,
          onClick: h
        }, [
          P(c(wl), {
            class: Ue({ "oe-spin": n.value })
          }, null, 8, ["class"])
        ], 8, M7)
      ]),
      n.value ? (y(), $("p", C7, M(c(f)("Laden…")), 1)) : o.value ? (y(), $("div", S7, [
        ie(M(c(f)("Bestanden laden is mislukt.")) + " ", 1),
        w("button", {
          class: "oe-btn oe-secondary",
          onClick: h
        }, M(c(f)("Opnieuw proberen")), 1)
      ])) : l.value.length ? d.value.length ? (y(), $(X, { key: 4 }, [
        s.value.trim() ? (y(), $("div", E7, M(c(cc)("1 resultaat", "{count} resultaten", d.value.length)), 1)) : T("", !0),
        P(y7, {
          kind: e.kind,
          items: d.value,
          onOpen: v[4] || (v[4] = (g) => m.$emit("open", g))
        }, null, 8, ["kind", "items"])
      ], 64)) : (y(), $("div", _7, [
        P(c(X6)),
        ie(M(c(f)("Geen overeenkomsten in deze lijst.")) + " ", 1),
        w("button", {
          class: "oe-btn oe-secondary",
          onClick: v[3] || (v[3] = (g) => i.value.clear())
        }, M(c(f)("Filters wissen")), 1)
      ])) : (y(), $("div", z7, [
        P(c(Og)),
        ie(M(a.value ? c(f)("Hier zie je bestanden die anderen met je delen.") : c(f)("Je recente bestanden verschijnen hier.")), 1)
      ]))
    ], 8, b7));
  }
}, j7 = { class: "oe-library-inner" }, A7 = { class: "oe-titleblock" }, L7 = { class: "oe-app-title" }, T7 = { key: 0 }, P7 = { class: "oe-open" }, D7 = ["aria-label", "title"], I7 = ["accept"], R7 = {
  key: 0,
  class: "oe-warning",
  role: "alert"
}, N7 = {
  key: 0,
  class: "oe-drop"
}, B7 = {
  __name: "EditorLibrary",
  props: { kind: { type: String, required: !0 }, active: Boolean },
  emits: ["open", "create", "import"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = n.kind === "photoeditor", s = V(() => a ? f("Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.") : n.kind === "diagrams" ? "" : f("Verzamel ideeën, teken en stem samen op een gedeeld bord.")), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F("");
    function u(p) {
      r.value = !1, o("open", p);
    }
    function h(p) {
      if (l.value = !1, d.value = "", !p?.length) return;
      const [m] = p;
      if (p.length !== 1) {
        d.value = f("Open één bestand tegelijk.");
        return;
      }
      try {
        ka(n.kind, m.name, m.size), o("import", m);
      } catch (v) {
        d.value = Do(v);
      } finally {
        i.value && (i.value.value = "");
      }
    }
    return (p, m) => (y(), $("div", {
      class: Ue(["oe-library", { "oe-dropping": l.value }]),
      onDragover: m[6] || (m[6] = Re((v) => l.value = !0, ["prevent"])),
      onDragleave: m[7] || (m[7] = Re((v) => l.value = !1, ["self"])),
      onDrop: m[8] || (m[8] = Re((v) => h(v.dataTransfer.files), ["prevent"]))
    }, [
      w("div", j7, [
        w("div", A7, [
          w("div", L7, [
            (y(), Q(xt(c(Fc)[e.kind]), { class: "oe-symbol" })),
            w("div", null, [
              w("h1", null, M(c(as)(e.kind)), 1),
              s.value ? (y(), $("p", T7, M(s.value), 1)) : T("", !0)
            ])
          ]),
          w("div", P7, [
            w("button", {
              class: "oe-btn oe-secondary oe-device",
              "aria-label": c(f)("Van apparaat"),
              title: c(f)("Van apparaat"),
              onClick: m[0] || (m[0] = (v) => i.value.click())
            }, [
              P(c(C8)),
              w("span", null, M(c(f)("Van apparaat")), 1)
            ], 8, D7),
            w("button", {
              class: Ue(["oe-btn", a ? "oe-primary" : "oe-secondary"]),
              onClick: m[1] || (m[1] = (v) => r.value = !0)
            }, [
              P(c(Z2)),
              ie(M(c(f)("Bestanden openen")), 1)
            ], 2),
            a ? T("", !0) : (y(), $("button", {
              key: 0,
              class: "oe-btn oe-primary",
              onClick: m[2] || (m[2] = (v) => o("create"))
            }, [
              P(c(Un)),
              ie(M(c(xi)(e.kind)), 1)
            ])),
            w("input", {
              ref_key: "input",
              ref: i,
              type: "file",
              hidden: "",
              accept: c(Kn)[e.kind].extensions,
              onChange: m[3] || (m[3] = (v) => h(v.target.files))
            }, null, 40, I7)
          ])
        ]),
        d.value ? (y(), $("p", R7, [
          P(c(Bm)),
          ie(M(d.value), 1)
        ])) : T("", !0),
        P(i7, {
          kind: e.kind,
          onCreate: m[4] || (m[4] = (v) => o("create", v))
        }, null, 8, ["kind"]),
        P(O7, {
          kind: e.kind,
          active: e.active,
          onOpen: u
        }, null, 8, ["kind", "active"])
      ]),
      l.value ? (y(), $("div", N7, M(c(f)("Laat los om te openen")), 1)) : T("", !0),
      r.value && e.active ? (y(), Q(Lf, {
        key: 1,
        kind: e.kind,
        onOpen: u,
        onClose: m[5] || (m[5] = (v) => r.value = !1)
      }, null, 8, ["kind"])) : T("", !0)
    ], 34));
  }
}, V7 = ["onKeydown"], q7 = ["aria-label", "title"], F7 = ["disabled"], H7 = ["disabled"], U7 = ["href"], K7 = {
  __name: "DocumentMenu",
  props: { id: { type: String, required: !0 }, canCopy: Boolean, busy: Boolean },
  emits: ["copy", "history"],
  setup(e, { emit: t }) {
    const n = t;
    function o(r) {
      s(), n(r);
    }
    const a = /* @__PURE__ */ F(null);
    function s() {
      a.value?.open && (a.value.open = !1, a.value.querySelector("summary")?.focus());
    }
    function i(r) {
      a.value?.open && !a.value.contains(r.target) && (a.value.open = !1);
    }
    return rt(() => {
      document.addEventListener("pointerdown", i, !0), document.addEventListener("focusin", i);
    }), et(() => {
      document.removeEventListener("pointerdown", i, !0), document.removeEventListener("focusin", i);
    }), (r, l) => (y(), $("details", {
      ref_key: "details",
      ref: a,
      class: "oe-more",
      onKeydown: zt(Re(s, ["stop"]), ["esc"])
    }, [
      w("summary", {
        class: "oe-btn oe-square",
        "aria-label": c(f)("Meer opties"),
        title: c(f)("Meer opties")
      }, [
        P(c(W2))
      ], 8, q7),
      w("div", null, [
        e.canCopy ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          disabled: e.busy,
          onClick: l[0] || (l[0] = (d) => o("copy"))
        }, [
          P(c(Cs)),
          ie(M(c(f)("Kopie opslaan")), 1)
        ], 8, F7)) : T("", !0),
        c(zn).editors?.versions ? (y(), $("button", {
          key: 1,
          class: "oe-btn",
          disabled: e.busy,
          onClick: l[1] || (l[1] = (d) => o("history"))
        }, [
          P(c(rf)),
          ie(M(c(f)("Versiegeschiedenis")), 1)
        ], 8, H7)) : T("", !0),
        w("a", {
          class: "oe-btn",
          href: c(wa)("/f/{id}", { id: e.id }) + "?openfile=false",
          rel: "noopener noreferrer",
          target: "_blank",
          onClick: s
        }, [
          P(c(Z2)),
          ie(M(c(f)("Tonen in Bestanden")), 1),
          P(c(Lo))
        ], 8, U7)
      ])
    ], 40, V7));
  }
}, W7 = ["aria-label", "aria-expanded", "title"], G7 = {
  key: 2,
  role: "timer"
}, X7 = {
  key: 1,
  role: "status",
  class: "oe-clock-notice"
}, Z7 = ["aria-expanded", "aria-label", "title"], Y7 = {
  key: 1,
  class: "oe-peers"
}, J7 = ["title"], Q7 = { key: 0 }, eb = ["aria-label"], tb = { class: "oe-session-heading" }, nb = ["aria-label"], ob = {
  key: 0,
  class: "oe-actions"
}, ab = ["disabled"], sb = ["disabled"], ib = { class: "oe-presets" }, rb = ["aria-pressed", "onClick"], lb = { class: "oe-actions" }, cb = ["aria-label"], ub = ["disabled"], db = { key: 2 }, fb = {
  key: 3,
  role: "alert"
}, hb = { key: 1 }, pb = {
  key: 2,
  class: "oe-guests"
}, vb = { class: "oe-peers" }, mb = ["onClick"], gb = { key: 3 }, yb = {
  __name: "BoardWorkshop",
  props: {
    session: { type: Object, required: !0 },
    file: { type: Object, required: !0 },
    active: Boolean
  },
  setup(e) {
    const t = e, { peers: n, presenting: o, following: a, broadcast: s, showCursors: i, clock: r, available: l } = t.session, d = /* @__PURE__ */ F(null), u = /* @__PURE__ */ F(""), h = /* @__PURE__ */ F(5), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(Date.now()), g = /* @__PURE__ */ F(null), b = /* @__PURE__ */ F(null), x = /* @__PURE__ */ F(""), k = V(() => n.value.find((ee) => ee.id === a.value)), C = V(() => n.value.length + 1), S = V(() => cc("Eén deelnemer", "{count} deelnemers", C.value)), z = V(() => s.value ? f("Mijn cursor verbergen") : f("Mijn cursor tonen")), O = V(
      () => k.value ? f("Je volgt {name}", { name: k.value.name }) : o.value ? f("Je presenteert") : S.value
    ), A = f("Gezamenlijke timer"), q = V(() => {
      const ee = r.value;
      if (!ee) return 0;
      const ce = ee.running ? Math.max(0, Math.floor((v.value - ee.received) / 1e3)) : 0;
      return Math.max(0, ee.remaining - ce);
    }), R = V(
      () => [Math.floor(q.value / 60), q.value % 60].map((ee) => String(ee).padStart(2, "0")).join(":")
    ), B = V(() => Number.isInteger(h.value) && h.value >= 1 && h.value <= 90), W = new AbortController();
    let J, ue;
    function se() {
      v.value = Date.now(), r.value?.running && q.value === 0 && (x.value = f("De tijd is om"), clearTimeout(ue), ue = setTimeout(() => {
        x.value = "";
      }, 5e3), r.value = null);
    }
    we(
      [r, () => t.active],
      () => {
        if (clearInterval(J), !t.active) {
          oe();
          return;
        }
        se(), r.value?.running && (J = setInterval(se, 500));
      },
      { immediate: !0 }
    );
    function oe(ee = !1) {
      ee && (u.value === "timer" ? g : b).value?.focus(), u.value = "", m.value = "";
    }
    function L(ee) {
      m.value = "", u.value = u.value === ee ? "" : ee;
    }
    async function E(ee) {
      if (!(p.value || !t.active || !t.file.editable || ee === "start" && !B.value)) {
        m.value = x.value = "", p.value = !0;
        try {
          const ce = await yy(
            t.file.id,
            ee,
            ee === "start" ? h.value * 60 : 0,
            r.value?.revision || "",
            W.signal
          );
          if (W.signal.aborted) return;
          r.value = ce ? { ...ce, received: Date.now() } : null, oe(!0);
        } catch (ce) {
          if (W.signal.aborted) return;
          m.value = ce.cause === 409 ? f("De timer is al gewijzigd. Controleer de nieuwe tijd.") : f("De timer kon niet worden bijgewerkt.");
        } finally {
          p.value = !1, W.signal.aborted || t.session.flush(!0);
        }
      }
    }
    function I(ee) {
      u.value && !d.value?.contains(ee.target) && oe();
    }
    function U() {
      t.session.present(!o.value), oe(!0);
    }
    function re(ee) {
      t.session.follow(ee), oe(!0);
    }
    return rt(() => {
      document.addEventListener("pointerdown", I, !0), document.addEventListener("focusin", I);
    }), et(() => {
      W.abort(), clearInterval(J), clearTimeout(ue), document.removeEventListener("pointerdown", I, !0), document.removeEventListener("focusin", I);
    }), (ee, ce) => c(l) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: d,
      class: "oe-session",
      onKeydown: ce[9] || (ce[9] = zt(Re((pe) => oe(!0), ["stop"]), ["esc"]))
    }, [
      c(r) || e.file.editable ? (y(), $("button", {
        key: 0,
        ref_key: "panelButton",
        ref: g,
        class: Ue(["oe-btn oe-clock", { "oe-running": c(r) }]),
        "aria-label": c(A),
        "aria-expanded": u.value === "timer",
        title: c(A),
        onClick: ce[0] || (ce[0] = (pe) => L("timer"))
      }, [
        c(r) && !c(r).running ? (y(), Q(c(bl), { key: 0 })) : (y(), Q(c(ff), { key: 1 })),
        c(r) ? (y(), $("span", G7, M(R.value), 1)) : T("", !0)
      ], 10, W7)) : T("", !0),
      x.value ? (y(), $("span", X7, M(x.value), 1)) : T("", !0),
      w("button", {
        ref_key: "peopleButton",
        ref: b,
        class: "oe-btn oe-people",
        "aria-expanded": u.value === "members",
        "aria-label": O.value,
        title: O.value,
        onClick: ce[1] || (ce[1] = (pe) => L("members"))
      }, [
        k.value || c(o) ? (y(), $(X, { key: 0 }, [
          P(c(m1)),
          w("span", null, M(O.value), 1)
        ], 64)) : c(n).length ? (y(), $("span", Y7, [
          (y(!0), $(X, null, ge(c(n).slice(0, 3), (pe) => (y(), $("span", {
            key: pe.id,
            style: Pe({ "--peer": pe.color }),
            title: pe.name
          }, M(Array.from(pe.name)[0]?.toUpperCase()), 13, J7))), 128)),
          c(n).length > 3 ? (y(), $("span", Q7, "+" + M(c(n).length - 3), 1)) : T("", !0),
          c(n).some((pe) => pe.view) ? (y(), Q(c(m1), { key: 1 })) : T("", !0)
        ])) : (y(), $(X, { key: 2 }, [
          P(c(j8)),
          w("span", null, M(C.value), 1)
        ], 64))
      ], 8, Z7),
      u.value ? (y(), $("section", {
        key: 2,
        class: "oe-workshop",
        "aria-label": u.value === "timer" ? c(A) : S.value
      }, [
        w("div", tb, [
          w("strong", null, M(u.value === "timer" ? c(A) : S.value), 1),
          w("button", {
            class: "oe-btn oe-square",
            "aria-label": c(f)("Sluiten"),
            onClick: ce[2] || (ce[2] = (pe) => oe(!0))
          }, [
            P(c(ht))
          ], 8, nb)
        ]),
        u.value === "timer" ? (y(), $(X, { key: 0 }, [
          c(r) ? (y(), $(X, { key: 0 }, [
            w("div", {
              class: "oe-countdown",
              style: Pe({ "--fraction": q.value / c(r).duration * 100 + "%" })
            }, [
              w("span", null, M(R.value), 1)
            ], 4),
            w("p", null, M(c(f)("Gestart door {name}", { name: c(r).owner })), 1),
            e.file.editable ? (y(), $("div", ob, [
              w("button", {
                class: "oe-btn oe-primary",
                disabled: p.value,
                onClick: ce[3] || (ce[3] = (pe) => E(c(r).running ? "pause" : "resume"))
              }, [
                c(r).running ? (y(), Q(c(bl), { key: 0 })) : (y(), Q(c(os), { key: 1 })),
                ie(M(c(r).running ? c(f)("Pauzeren") : c(f)("Hervatten")), 1)
              ], 8, ab),
              w("button", {
                class: "oe-btn oe-secondary",
                disabled: p.value,
                onClick: ce[4] || (ce[4] = (pe) => E("stop"))
              }, [
                P(c(ba)),
                ie(M(c(f)("Stoppen")), 1)
              ], 8, sb)
            ])) : T("", !0)
          ], 64)) : e.file.editable ? (y(), $("form", {
            key: 1,
            onSubmit: ce[6] || (ce[6] = Re((pe) => E("start"), ["prevent"]))
          }, [
            w("p", null, M(c(f)("De tijd is zichtbaar voor iedereen op dit bord.")), 1),
            w("div", ib, [
              (y(), $(X, null, ge([3, 5, 10, 15], (pe) => w("button", {
                key: pe,
                class: "oe-btn",
                type: "button",
                "aria-pressed": h.value === pe,
                onClick: (Ce) => h.value = pe
              }, M(c(f)("{minutes} min", { minutes: pe })), 9, rb)), 64))
            ]),
            w("div", lb, [
              w("label", null, [
                At(w("input", {
                  "onUpdate:modelValue": ce[5] || (ce[5] = (pe) => h.value = pe),
                  "aria-label": c(f)("Minuten"),
                  type: "number",
                  min: "1",
                  max: "90",
                  step: "1",
                  required: ""
                }, null, 8, cb), [
                  [
                    fn,
                    h.value,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                ie(M(c(f)("Minuten")), 1)
              ]),
              w("button", {
                class: "oe-btn oe-primary",
                type: "submit",
                disabled: !B.value || p.value
              }, [
                P(c(os)),
                ie(M(c(f)("Timer starten")), 1)
              ], 8, ub)
            ])
          ], 32)) : (y(), $("p", db, M(c(f)("De timer is gestopt.")), 1)),
          m.value ? (y(), $("p", fb, M(m.value), 1)) : T("", !0)
        ], 64)) : (y(), $(X, { key: 1 }, [
          e.file.editable ? (y(), $("button", {
            key: 0,
            class: Ue(["oe-btn oe-session-action", c(o) ? "oe-secondary" : "oe-primary"]),
            onClick: U
          }, [
            c(o) ? (y(), Q(c(H6), { key: 0 })) : (y(), Q(c(K6), { key: 1 })),
            ie(M(c(o) ? c(f)("Presentatie stoppen") : c(f)("Mijn bordweergave presenteren")), 1)
          ], 2)) : T("", !0),
          e.file.editable ? (y(), $("p", hb, M(c(f)("Anderen kunnen ervoor kiezen om jouw weergave van dit bord te volgen.")), 1)) : T("", !0),
          c(n).length ? (y(), $("div", pb, [
            (y(!0), $(X, null, ge(c(n), (pe) => (y(), $("div", {
              key: pe.id,
              class: "oe-guest"
            }, [
              w("div", vb, [
                w("span", {
                  style: Pe({ "--peer": pe.color })
                }, M(Array.from(pe.name)[0]?.toUpperCase()), 5)
              ]),
              w("div", null, [
                w("strong", null, M(pe.name), 1),
                w("span", null, M(pe.view ? c(f)("Presenteert") : pe.editable ? c(f)("Kan bewerken") : c(f)("Kan bekijken")), 1)
              ]),
              pe.view ? (y(), $("button", {
                key: 0,
                class: "oe-btn oe-secondary",
                onClick: (Ce) => re(pe.id === c(a) ? null : pe)
              }, [
                P(c(gl)),
                ie(M(pe.id === c(a) ? c(f)("Niet meer volgen") : c(f)("Volgen")), 1)
              ], 8, mb)) : T("", !0)
            ]))), 128))
          ])) : (y(), $("p", gb, M(c(f)("Deel het whiteboard om samen te werken.")), 1)),
          w("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: ce[7] || (ce[7] = (pe) => s.value = !c(s))
          }, [
            c(s) ? (y(), Q(c(ml), { key: 0 })) : (y(), Q(c(ir), { key: 1 })),
            ie(M(z.value), 1)
          ]),
          w("button", {
            type: "button",
            class: "oe-btn oe-session-action",
            onClick: ce[8] || (ce[8] = (pe) => i.value = !c(i))
          }, [
            c(i) ? (y(), Q(c(ml), { key: 0 })) : (y(), Q(c(gl), { key: 1 })),
            ie(" " + M(c(i) ? c(f)("Cursors van anderen verbergen") : c(f)("Cursors van anderen tonen")), 1)
          ])
        ], 64))
      ], 8, eb)) : T("", !0)
    ], 544)) : T("", !0);
  }
}, bb = { class: "oe-bar" }, wb = ["disabled", "aria-label", "title"], kb = ["title"], xb = { role: "status" }, $b = ["disabled", "aria-label", "title"], Mb = ["aria-label", "title", "disabled"], Cb = {
  __name: "DocumentBar",
  props: {
    kind: { type: String, required: !0 },
    filename: { type: String, required: !0 },
    file: Object,
    session: { type: Object, required: !0 },
    active: Boolean,
    busy: Boolean,
    ready: Boolean,
    readOnly: Boolean,
    dirty: Boolean,
    draft: Boolean,
    archived: Boolean,
    converted: Boolean
  },
  emits: ["back", "share", "save", "copy", "history"],
  setup(e, { expose: t, emit: n }) {
    const o = e, a = n, s = /* @__PURE__ */ F(null), i = o.kind === "photoeditor", r = V(() => o.kind === "whiteboards" && !!o.file), l = V(() => !!o.session.conflict.value || !!o.session.problem.value), d = V(() => Po(o.filename)), u = V(() => o.converted ? f("Kopie opslaan") : f("Opslaan")), h = V(() => o.readOnly ? f("Alleen-lezen") : o.busy || o.session.saving.value ? f("Opslaan…") : o.ready ? l.value ? f("Synchronisatie gepauzeerd") : o.file ? o.dirty ? f("Niet opgeslagen") : r.value ? f("Automatisch opgeslagen") : o.converted ? f("Origineel behouden") : f("Opgeslagen") : o.archived ? f("Kopie van eerdere versie") : f("Nog niet opgeslagen") : f("Bestand openen…"));
    return t({ title: s }), (p, m) => (y(), $("div", bb, [
      w("button", {
        class: "oe-btn oe-square",
        disabled: e.busy,
        "aria-label": c(f)("Terug naar {app}", { app: c(as)(e.kind) }),
        title: c(as)(e.kind),
        onClick: m[0] || (m[0] = (v) => a("back"))
      }, [
        P(c(F2))
      ], 8, wb),
      w("div", {
        ref_key: "title",
        ref: s,
        class: "oe-identity",
        title: d.value + " · " + h.value
      }, [
        w("strong", null, M(d.value), 1),
        w("span", xb, [
          e.readOnly ? (y(), Q(c(zs), { key: 0 })) : e.busy || e.session.saving.value ? (y(), Q(c(sr), {
            key: 1,
            class: "oe-spin"
          })) : l.value ? (y(), Q(c(Wm), { key: 2 })) : e.file && !e.dirty && e.ready && !e.converted ? (y(), Q(c(Um), { key: 3 })) : !e.file || e.dirty ? (y(), Q(c(U2), {
            key: 4,
            class: "oe-unsaved"
          })) : T("", !0),
          ie(" " + M(h.value), 1)
        ])
      ], 8, kb),
      r.value ? (y(), Q(yb, {
        key: 0,
        session: e.session,
        file: e.file,
        active: e.active
      }, null, 8, ["session", "file", "active"])) : T("", !0),
      e.ready ? (y(), $("button", {
        key: 1,
        class: Ue(["oe-btn", r.value ? "oe-primary" : "oe-secondary"]),
        disabled: e.busy || l.value || i && e.readOnly && e.dirty,
        "aria-label": c(f)("Delen"),
        title: e.file ? c(f)("Delen") : c(f)("Eerst opslaan en daarna delen"),
        onClick: m[1] || (m[1] = (v) => a("share"))
      }, [
        P(c(pf)),
        w("span", null, M(c(f)("Delen")), 1)
      ], 10, $b)) : T("", !0),
      !r.value && !e.readOnly ? (y(), $("button", {
        key: 2,
        class: "oe-btn oe-primary",
        "aria-label": u.value,
        title: u.value,
        "aria-keyshortcuts": "Control+s Meta+s",
        disabled: !e.ready || e.busy || e.file && !e.dirty && !e.converted,
        onClick: m[2] || (m[2] = (v) => a("save"))
      }, [
        e.converted ? (y(), Q(c(Cs), { key: 0 })) : (y(), Q(c(lf), { key: 1 })),
        w("span", null, M(u.value), 1)
      ], 8, Mb)) : T("", !0),
      e.ready && e.file && e.active ? (y(), Q(K7, {
        key: 3,
        id: e.file.id,
        "can-copy": !e.readOnly && (r.value || !e.converted) || !i && e.readOnly && (e.dirty || e.draft),
        busy: e.busy,
        onCopy: m[3] || (m[3] = (v) => a("copy")),
        onHistory: m[4] || (m[4] = (v) => a("history"))
      }, null, 8, ["id", "can-copy", "busy"])) : T("", !0)
    ]));
  }
}, Sb = {
  key: 0,
  class: "oe-center",
  role: "alert"
}, zb = {
  key: 1,
  role: "alert",
  class: "oe-center"
}, _b = ["href"], Eb = ["disabled"], Ob = {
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
    return (o, a) => e.revoked || e.failed ? (y(), $("div", Sb, [
      P(c(X2)),
      w("span", null, M(e.revoked ? c(f)("Je hebt geen toegang meer tot dit bestand.") : e.failed), 1),
      w("div", null, [
        w("button", {
          class: "oe-btn oe-primary",
          onClick: a[0] || (a[0] = (s) => n("back"))
        }, M(c(as)(e.kind)), 1),
        e.retry ? (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: a[1] || (a[1] = (s) => n("reload"))
        }, M(c(f)("Opnieuw proberen")), 1)) : T("", !0)
      ])
    ])) : (y(), $("div", zb, [
      P(c(zs)),
      w("span", null, M(c(f)(
        "Meld je in een nieuw tabblad opnieuw aan met hetzelfde account. Laat dit tabblad open om je wijzigingen te behouden."
      )), 1),
      w("div", null, [
        w("a", {
          class: "oe-btn oe-secondary",
          href: c(wa)("/login"),
          target: "_blank",
          rel: "noopener noreferrer"
        }, M(c(f)("Aanmelden")), 9, _b),
        w("button", {
          class: "oe-btn oe-primary",
          disabled: e.busy,
          onClick: a[2] || (a[2] = (s) => n("resume"))
        }, M(c(f)("Opnieuw proberen")), 9, Eb)
      ])
    ]));
  }
};
function jb(e) {
  if (typeof e?.title != "string") return;
  const t = {
    title: e.title.replace(/[\r\n]+/g, " ").trim().slice(0, 512)
  }, n = dn(e.fileId);
  return n && t.title && (t.fileId = n), t;
}
function Ab(e, t) {
  const n = jb({ title: e, fileId: t });
  return n?.fileId ? !window.dispatchEvent(
    new CustomEvent("wp:navigate", {
      detail: { app: "tasks", path: "nieuw", draft: n },
      cancelable: !0
    })
  ) : !1;
}
const Lb = {
  class: "oe-warning",
  role: "alert"
}, Tb = { class: "oe-review" }, Pb = {
  key: 0,
  role: "status"
}, Db = {
  key: 1,
  class: "oe-review-pages"
}, Ib = ["aria-label", "disabled"], Rb = { "aria-live": "polite" }, Nb = ["aria-label", "disabled"], Bb = { key: 1 }, Vb = {
  key: 2,
  dir: "auto",
  tabindex: "0"
}, qb = { key: 3 }, Fb = { key: 4 }, Hb = { key: 1 }, Ub = { key: 2 }, Kb = { key: 3 }, Wb = ["aria-pressed"], Gb = ["aria-pressed"], Xb = ["disabled"], Zb = {
  __name: "BoardConflict",
  props: { conflict: { type: Object, required: !0 }, readOnly: Boolean },
  emits: ["copy", "resolve"],
  setup(e, { emit: t }) {
    const n = e, o = t, { BoardPreview: a } = So("library"), s = /* @__PURE__ */ F(0), i = V(() => n.conflict.entries), r = V(() => i.value.length), l = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), d = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), h = V(() => i.value[s.value]), p = V(() => {
      const { ours: k, shared: C } = h.value;
      return k && C && ["x", "y", "w", "h"].some((S) => k[S] !== C[S]);
    }), m = V(() => [
      { title: f("Jouw versie"), item: h.value.ours },
      { title: f("Gedeelde versie"), item: h.value.shared }
    ]);
    function v() {
      l.value.clear(), s.value = 0;
    }
    we(i, (k, C) => {
      JSON.stringify(k) !== JSON.stringify(C) && (v(), u.value = d.value);
    }), we(
      () => n.readOnly,
      () => {
        d.value = !1, v();
      }
    );
    function g() {
      d.value = !0, u.value = !1;
    }
    function b(k) {
      if (r.value === 1) {
        d.value = !1, o("resolve", k, i.value);
        return;
      }
      l.value.set(h.value.id, k);
      const C = i.value.findIndex(({ id: S }) => !l.value.has(S));
      C >= 0 && (s.value = C);
    }
    function x() {
      l.value.size === r.value && (d.value = !1, o("resolve", new Map(l.value), i.value));
    }
    return (k, C) => (y(), $(X, null, [
      w("div", Lb, [
        w("span", null, M(c(cc)("Jullie hebben hetzelfde object gewijzigd.", "Jullie hebben {count} dezelfde objecten gewijzigd.", r.value)), 1),
        w("button", {
          class: "oe-btn oe-secondary",
          onClick: g
        }, [
          P(c(K2)),
          ie(M(c(f)("Vergelijken")), 1)
        ]),
        e.readOnly ? T("", !0) : (y(), $("button", {
          key: 0,
          class: "oe-btn",
          onClick: C[0] || (C[0] = (S) => o("resolve", "both"))
        }, M(c(f)("Beide behouden")), 1)),
        w("button", {
          class: "oe-btn",
          onClick: C[1] || (C[1] = (S) => o("resolve", "remote"))
        }, M(c(f)("Gedeelde versie gebruiken")), 1),
        w("button", {
          class: "oe-btn",
          onClick: C[2] || (C[2] = (S) => o("copy"))
        }, M(c(f)("Kopie opslaan")), 1)
      ]),
      d.value ? (y(), Q(Es, {
        key: 0,
        title: c(f)("Wijzigingen vergelijken"),
        onClose: C[7] || (C[7] = (S) => d.value = !1)
      }, {
        default: Ae(() => [
          w("div", Tb, [
            u.value ? (y(), $("p", Pb, M(c(f)("Er zijn nieuwe wijzigingen. Controleer de versies opnieuw.")), 1)) : T("", !0),
            r.value > 1 ? (y(), $("div", Db, [
              w("button", {
                class: "oe-btn oe-square",
                "aria-label": c(f)("Vorige"),
                disabled: s.value === 0,
                onClick: C[3] || (C[3] = (S) => s.value--)
              }, [
                P(c(H2))
              ], 8, Ib),
              w("span", Rb, M(c(f)("Object {index} van {total}", { index: s.value + 1, total: r.value })), 1),
              w("button", {
                class: "oe-btn oe-square",
                "aria-label": c(f)("Volgende"),
                disabled: s.value === r.value - 1,
                onClick: C[4] || (C[4] = (S) => s.value++)
              }, [
                P(c(Lo))
              ], 8, Nb)
            ])) : T("", !0),
            (y(), $("div", {
              class: "oe-review-pair",
              key: h.value.id
            }, [
              (y(!0), $(X, null, ge(m.value, ({ item: S, title: z }) => (y(), $("section", { key: z }, [
                w("h3", null, M(z), 1),
                S ? (y(), $(X, { key: 0 }, [
                  S.type !== "comment" ? (y(), Q(c(a), {
                    key: 0,
                    items: [S]
                  }, null, 8, ["items"])) : (y(), $("strong", Bb, M(S.by), 1)),
                  S.text ? (y(), $("p", Vb, M(S.text), 1)) : T("", !0),
                  S.locked ? (y(), $("small", qb, [
                    P(c(zs)),
                    ie(M(c(f)("Vergrendeld")), 1)
                  ])) : T("", !0),
                  p.value ? (y(), $("small", Fb, M(c(f)("Positie")) + " " + M(Math.round(S.x)) + ", " + M(Math.round(S.y)) + " · " + M(Math.round(S.w)) + " × " + M(Math.round(S.h)), 1)) : T("", !0)
                ], 64)) : (y(), $("p", Hb, M(c(f)("Verwijderd")), 1))
              ]))), 128))
            ])),
            !h.value.ours || !h.value.shared ? (y(), $("p", Ub, M(c(f)("Met beide behouden blijft het overgebleven object op het bord.")), 1)) : e.readOnly ? T("", !0) : (y(), $("p", Kb, M(c(f)("Als je beide versies behoudt, komt jouw versie als kopie naast de gedeelde versie te staan.")), 1)),
            w("footer", null, [
              e.readOnly ? T("", !0) : (y(), $("button", {
                key: 0,
                class: Ue(["oe-btn", r.value === 1 ? "oe-primary" : "oe-secondary"]),
                "aria-pressed": r.value > 1 ? l.value.get(h.value.id) === "both" : void 0,
                onClick: C[5] || (C[5] = (S) => b("both"))
              }, M(c(f)("Beide behouden")), 11, Wb)),
              w("button", {
                class: "oe-btn oe-secondary",
                "aria-pressed": r.value > 1 ? l.value.get(h.value.id) === "remote" : void 0,
                onClick: C[6] || (C[6] = (S) => b("remote"))
              }, M(c(f)("Gedeelde versie gebruiken")), 9, Gb),
              r.value > 1 ? (y(), $("button", {
                key: 1,
                class: "oe-btn oe-primary",
                disabled: l.value.size !== r.value,
                onClick: x
              }, M(c(f)("Keuzes toepassen")) + " (" + M(l.value.size) + "/" + M(r.value) + ") ", 9, Xb)) : T("", !0)
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : T("", !0)
    ], 64));
  }
};
function Yb(e) {
  if (e < 0) return "—";
  const t = Math.min(4, Math.floor(Math.log(Math.max(e, 1)) / Math.log(1024)));
  return (e / 1024 ** t).toLocaleString(ia, { maximumFractionDigits: 1 }) + " " + ["B", "kB", "MB", "GB", "TB"][t];
}
function Tf(e, t) {
  const n = new URL(lr(""), location.href);
  return n.hash = "/" + e + "/" + t, n.href;
}
async function Jb(e, t) {
  const n = F8("/apps/files_sharing/api/v1/" + e), o = await _n(
    n,
    "GET",
    void 0,
    { "OCS-APIRequest": "true" },
    { signal: Xn(t), retry: !1 }
  ), { ocs: a } = await o.json();
  if (a?.meta?.status !== "ok") throw new Error(f("Delen is niet gelukt. Controleer je rechten."));
  return a.data;
}
async function Qb(e, t) {
  const n = new URLSearchParams({
    search: e,
    itemType: "file",
    format: "json",
    "shareType[]": "0",
    perPage: "10"
  }), o = await Jb("sharees?" + n, t), a = /* @__PURE__ */ new Map();
  for (const { value: s, label: i } of [...o.exact?.users || [], ...o.users || []])
    s?.shareType !== 0 || !s.shareWith || s.shareWith === zn.user || a.set(s.shareWith, { uid: s.shareWith, label: i || s.shareWith });
  return [...a.values()].slice(0, 10);
}
async function e9({ id: e, path: t, etag: n }, o, a, s) {
  await _s(e, "invite", "POST", { path: t, etag: n, recipient: o, edit: a }, s);
}
const t9 = { class: "oe-history" }, n9 = {
  key: 0,
  role: "status"
}, o9 = { key: 1 }, a9 = { role: "alert" }, s9 = {
  key: 2,
  role: "status"
}, i9 = ["href"], r9 = { key: 0 }, l9 = ["datetime"], c9 = {
  __name: "HistoryDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(!0), o = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ Le([]), s = new AbortController(), i = new Intl.DateTimeFormat(ia, { dateStyle: "medium", timeStyle: "medium" });
    async function r() {
      n.value = !0, o.value = !1;
      try {
        const l = await ky(t.file.id, s.signal);
        a.value = l.filter((d) => d.revision !== String(t.file.modified));
      } catch {
        o.value = !0;
      } finally {
        n.value = !1;
      }
    }
    return rt(r), et(() => s.abort()), (l, d) => (y(), Q(Es, {
      title: c(f)("Versiegeschiedenis"),
      onClose: d[0] || (d[0] = (u) => l.$emit("close"))
    }, {
      default: Ae(() => [
        w("div", t9, [
          w("strong", null, [
            P(c(rf), { "aria-hidden": "true" }),
            w("bdi", null, M(c(Po)(e.file.name)), 1)
          ]),
          n.value ? (y(), $("p", n9, [
            P(c(sr), { class: "oe-spin" }),
            ie(M(c(f)("Versies ophalen…")), 1)
          ])) : o.value ? (y(), $("div", o9, [
            w("p", a9, M(c(f)("Kan eerdere versies niet ophalen. Controleer je toegang of probeer het opnieuw.")), 1),
            w("button", {
              class: "oe-btn oe-secondary",
              onClick: r
            }, M(c(f)("Opnieuw proberen")), 1)
          ])) : a.value.length ? (y(), $(X, { key: 3 }, [
            w("p", null, M(c(f)("Open een eerdere versie als kopie in een nieuw tabblad. Het huidige bestand blijft ongewijzigd.")), 1),
            w("ul", null, [
              (y(!0), $(X, null, ge(a.value, (u) => (y(), $("li", {
                key: u.revision
              }, [
                w("a", {
                  class: "oe-btn",
                  href: c(Tf)(e.kind, e.file.id) + "/versions/" + u.revision,
                  target: "_blank",
                  rel: "noopener noreferrer"
                }, [
                  w("span", null, [
                    u.label ? (y(), $("bdi", r9, M(u.label), 1)) : T("", !0),
                    w("time", {
                      datetime: new Date(u.time).toISOString()
                    }, M(c(i).format(u.time)), 9, l9)
                  ]),
                  w("small", null, M(c(Yb)(u.size)), 1),
                  P(c(G2), { "aria-hidden": "true" })
                ], 8, i9)
              ]))), 128))
            ])
          ], 64)) : (y(), $("p", s9, M(c(f)("Dit bestand heeft nog geen eerdere versies.")), 1))
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
};
function u9({ props: e, state: t, sync: n, verify: o, onSaved: a }) {
  const {
    active: s,
    file: i,
    surface: r,
    busy: l,
    dirty: d,
    signal: u,
    revoked: h,
    suspended: p,
    ready: m,
    problem: v,
    readOnly: g
  } = t, { saving: b, conflict: x } = n, k = e.kind === "whiteboards", C = e.kind === "photoeditor", S = e.opened.archived, z = /* @__PURE__ */ F(""), O = /* @__PURE__ */ F(""), A = /* @__PURE__ */ F(
    !!S || C || !!i.value && !i.value.name.toLowerCase().endsWith(Kn[e.kind].suffix)
  ), q = V(
    () => i.value?.name || e.opened.source?.name || xi(e.kind) + Kn[e.kind].suffix
  ), R = V(() => {
    const oe = Ic(q.value) || xi(e.kind);
    return i.value ? f("{name} - kopie", { name: oe }) : oe;
  });
  function B() {
    l.value || (z.value = "", O.value = "", v.value = "");
  }
  function W(oe = !1, L = "") {
    if (!(!m.value || !s.value || l.value || h.value)) {
      if (C && r.value.context().pending) {
        v.value = f("Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.");
        return;
      }
      O.value = L, v.value = "", oe || !i.value || A.value || g.value || x.value ? z.value = "save" : k ? n.flush(!0) : J(i.value.path);
    }
  }
  async function J(oe) {
    if (!(!s.value || !m.value || l.value || h.value)) {
      l.value = !0, v.value = "";
      try {
        if (k && await n.idle(), u.aborted || h.value || z.value === "save" && (i.value || S) && !await o({ copy: !0 })) return;
        const L = await (k ? r.value.serializeCopy() : r.value.serialize());
        ka(e.kind, oe.split("/").pop(), L.size);
        const E = await gy(oe, L, z.value === "save" ? null : i.value, u);
        if (u.aborted) return;
        k ? n.reset(E, r.value.acceptCopy()) : (i.value = E, d.value = !1, C ? m.value = !1 : r.value.saved()), A.value = C, z.value = O.value, O.value = "", a(E.id, C ? { file: E, source: L } : null);
      } catch (L) {
        u.aborted || (L.cause === 401 ? (v.value = "", p.value = !0) : v.value = Do(L));
      } finally {
        l.value = !1;
      }
    }
  }
  async function ue() {
    if (!i.value || d.value && !k || C && r.value.context().pending) {
      W(!0, "share");
      return;
    }
    k && (d.value || b.value) && await n.flush(!0), !(!s.value || l.value || d.value || x.value || n.problem.value || h.value) && await o() && (z.value = "share");
  }
  function se(oe) {
    !s.value || !m.value || z.value || oe.defaultPrevented || (oe.ctrlKey || oe.metaKey) && oe.key.toLowerCase() === "s" && !oe.altKey && (oe.preventDefault(), !g.value && !x.value && W(oe.shiftKey));
  }
  return we(s, (oe) => {
    oe || B();
  }), rt(() => window.addEventListener("keydown", se)), et(() => window.removeEventListener("keydown", se)), { modal: z, converted: A, filename: q, copyName: R, requestSave: W, save: J, share: ue, close: B };
}
function d9(e = Date.now) {
  let t = 0, n = 0, o = "";
  function a() {
    const l = e(), d = l >= t;
    return t = l + 3500, d;
  }
  function s(l, d) {
    n = e();
    const u = JSON.stringify(l.slice().sort((p, m) => p.id.localeCompare(m.id))), h = u !== o;
    return o = u, (h || d) && a(), h;
  }
  function i(l, d) {
    return l ? !d && e() >= t ? l < 10 ? 1400 : 2400 : l < 4 ? 520 : l < 12 ? 820 : Math.min(2600, 1e3 + (l - 12) * 25) : 2650;
  }
  function r(l, d) {
    return e() - n >= i(l, d);
  }
  return { activity: a, received: s, interval: i, overdue: r };
}
const Dn = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), ea = (e) => new Map(e.map((t) => [t.id, t])), f9 = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function Pf(e, { upserts: t, deletes: n }) {
  const o = ea(e);
  for (const a of n) o.delete(a);
  for (const a of t) o.set(a.id, a);
  return Array.from(o.values());
}
function h9(e, t, n) {
  if (!e || !t || !n || t.type !== e.type || n.type !== e.type) return null;
  if (n.locked !== t.locked) {
    const s = e.locked === t.locked ? t : n, i = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(s)]);
    for (const r of i) if (r !== "votes" && !Dn(e[r], s[r])) return null;
  }
  const o = { ...n, votes: { ...n.votes } }, a = (s, i) => f9.some((r) => !Dn(s[r], i[r]));
  if (a(t, e) && a(n, e) && a(t, n)) return null;
  for (const s of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]))
    if (!(s === "votes" || Dn(e[s], t[s]))) {
      if (!Dn(e[s], n[s]) && !Dn(t[s], n[s])) return null;
      Object.hasOwn(t, s) ? o[s] = t[s] : delete o[s];
    }
  for (const s of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(e.votes)]))
    e.votes[s] !== t.votes[s] && (t.votes[s] ? o.votes[s] = !0 : delete o.votes[s]);
  return o;
}
function p9(e, t) {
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
  for (const [a, s] of o) {
    const i = e.x + a * (e.w + 20), r = e.y + s * (e.h + 20);
    if (Math.abs(i) > st || Math.abs(r) > st) continue;
    let l = !0;
    for (const d of t.values())
      if (!(d.type === "frame" && e.type !== "frame" || d.type === "arrow") && i < d.x + d.w && i + e.w > d.x && r < d.y + d.h && r + e.h > d.y) {
        l = !1;
        break;
      }
    if (l) return { x: i, y: r };
  }
  return { x: e.x + (e.x > 0 ? -20 : 20), y: e.y + (e.y > 0 ? -20 : 20) };
}
function v9(e, t, n) {
  const o = ea(t), a = ea(n);
  return e.map((s) => ({ id: s, ours: o.get(s), shared: a.get(s) }));
}
function m9(e, t, n, o = "pause") {
  const a = ea(e), s = ea(t), i = ea(n), r = [];
  for (const d of /* @__PURE__ */ new Set([...a.keys(), ...s.keys()])) {
    const u = a.get(d), h = s.get(d), p = i.get(d);
    if (Dn(h, u) || Dn(h, p)) continue;
    if (Dn(p, u)) {
      h ? i.set(d, h) : i.delete(d);
      continue;
    }
    const m = h9(u, h, p);
    if (m) {
      i.set(d, m);
      continue;
    }
    const v = o instanceof Map ? o.get(d) : o;
    if (v !== "both" && v !== "remote" && r.push(d), v === "both" && h) {
      const g = ga();
      i.set(g, { ...h, id: g, votes: {}, ...p9(h, i) });
    }
  }
  if (r.length) return { conflicts: r, items: t, pending: !0 };
  const { items: l } = Qi({ version: 1, items: Array.from(i.values()) });
  return { conflicts: [], items: l, pending: !Dn(l, n) };
}
const Ml = 128, Df = 192 * 1024;
function g9(e, t) {
  const n = () => ({ content: JSON.stringify({ version: 1, items: t }) });
  if (e.length < 12) return n();
  const o = new Map(e.map((u) => [u.id, u])), a = [], s = /* @__PURE__ */ new Set();
  for (const u of t) {
    s.add(u.id);
    const h = o.get(u.id);
    if (h !== u && JSON.stringify(h) !== JSON.stringify(u) && a.push(u), a.length > Ml) return n();
    o.delete(u.id);
  }
  const i = [...o.keys()], r = i.length + a.length;
  if (!r || r > Ml || r * 2 >= t.length) return n();
  let l = 0;
  for (const u of e)
    if (s.has(u.id) && u.id !== t[l++]?.id) return n();
  const d = JSON.stringify({ upserts: a, deletes: i });
  return new Blob([d]).size <= Df ? { changes: d } : n();
}
function y9(e, t) {
  if (typeof t != "string" || new Blob([t]).size > Df) throw new Error("", { cause: 422 });
  const n = JSON.parse(t);
  if (!Array.isArray(n?.upserts) || !Array.isArray(n.deletes) || n.upserts.length + n.deletes.length > Ml)
    throw new Error("", { cause: 422 });
  const o = Pf(e, n);
  return Qi({ version: 1, items: o }).items;
}
function b9({ active: e, file: t, surface: n, dirty: o, busy: a, revoked: s, suspended: i, signal: r }) {
  const l = d9(), d = /* @__PURE__ */ Le([]), u = /* @__PURE__ */ Le(null), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(!0), g = /* @__PURE__ */ F(!0), b = V(() => g.value ? d.value : []);
  let x = null;
  function k(Y) {
    x = Y;
  }
  function C(Y) {
    p.value = !1, m.value = Y?.id || "", n.value?.follow(Y?.view || null);
  }
  function S(Y) {
    C(null), p.value = Y, x = n.value?.viewport(), G(0);
  }
  we(v, () => {
    J = {}, G(0);
  });
  const z = /* @__PURE__ */ Le(null), O = /* @__PURE__ */ F(""), A = /* @__PURE__ */ F(!1), q = /* @__PURE__ */ F(!document.hidden), R = V(() => e.value && q.value);
  let B = null, W = [], J = {}, ue = 0, se = 0, oe = 0, L, E, I = "", U = null;
  const re = () => B !== null && !!t.value && !r.aborted && !s.value && !i.value;
  function ee() {
    B = W = n.value.snapshot(), G(0);
  }
  function ce(Y, ne) {
    te(), t.value = Y, B = W = ne, z.value = null, ue = 0, U = null, O.value = "", he(), G(0);
  }
  function pe(Y) {
    W = Pf(W, Y), o.value = !0, l.activity(), se ||= Date.now() + 1800, oe = Math.min(se, Date.now() + (d.value.length ? 300 : 450)), ue || G(oe - Date.now());
  }
  function Ce(Y) {
    J = Y || {}, v.value && d.value.length && l.activity() && !ue && !o.value && !E && G(180);
  }
  function he() {
    o.value = !1, oe = se = 0, n.value?.saved();
  }
  function G(Y) {
    clearTimeout(L), !(!re() || !R.value && (!o.value || z.value || !t.value.editable)) && (L = setTimeout(() => {
      H();
    }, Math.max(0, Y)));
  }
  function te() {
    const Y = I;
    d.value = [], l.received([], !1), p.value = !1, u.value = null, m.value && C(null), I = "", J = {}, Y && Io(Y, { leave: !0 }).catch(() => {
    });
  }
  function D(Y, ne, be) {
    const fe = m9(B, W, ne, be);
    if (fe.conflicts.length) {
      z.value = { latest: Y, incoming: ne, entries: v9(fe.conflicts, W, ne) };
      return;
    }
    n.value.applyRemote(fe.items), B = ne, W = fe.items, z.value = null, t.value = Y, fe.pending ? (o.value = !0, oe = Date.now()) : he();
  }
  function ae(Y, ne) {
    if (!z.value || ne && ne !== z.value.entries || Y !== "remote" && !t.value.editable || Y !== "both" && Y !== "remote" && !(Y instanceof Map)) return;
    const { latest: be, incoming: fe } = z.value;
    try {
      D(be, fe, Y), O.value = "", G(0);
    } catch (ke) {
      O.value = Do(ke);
    }
  }
  function Oe(Y, ne, be, fe, ke) {
    if (h.value = !!be, l.received(Y || [], ke) && (d.value = (Y || []).toSorted(
      (xe, je) => +!!je.view - +!!xe.view || xe.name.localeCompare(je.name) || xe.id.localeCompare(je.id)
    )), u.value = ne ? { ...ne, received: Date.now() } : null, fe || (p.value = !1), m.value) {
      const xe = d.value.find((je) => je.id === m.value);
      xe?.view ? n.value?.follow(xe.view) : C(null);
    }
  }
  async function _() {
    const Y = t.value.id, ne = R.value;
    ne && (I = Y);
    const be = z.value?.latest.revision || t.value.revision, fe = z.value?.incoming || B, ke = { snapshot: !0, since: be, changes: !0 };
    ne && Object.assign(ke, { join: ne, point: v.value ? J : {}, present: p.value ? x || {} : {} });
    const {
      peers: xe,
      timer: je,
      live: We,
      content: Fe,
      changes: at,
      ...Ne
    } = await Io(Y, ke, r);
    if (!re()) return;
    if (ne && R.value && Oe(xe, je, We, Ne.editable, Ne.revision !== be), Ne.revision === t.value.revision) {
      z.value = null, Object.keys(Ne).some((Ht) => Ne[Ht] !== t.value[Ht]) && (t.value = Ne);
      return;
    }
    if (t.value = {
      ...t.value,
      editable: Ne.editable,
      shareable: Ne.shareable,
      path: Ne.path,
      name: Ne.name
    }, Ne.revision === z.value?.latest.revision) {
      z.value = { ...z.value, latest: Ne };
      return;
    }
    const Nt = at !== void 0 ? y9(fe, at) : (await P2(Of(Ne, Fe))).items;
    re() && (U && JSON.stringify(U) === JSON.stringify(Nt) && (B = U), U = null, D(Ne, Nt));
  }
  async function j() {
    A.value = !0;
    const Y = W;
    U = Y;
    const ne = await by(t.value, g9(B, Y), r);
    re() && (t.value = ne, B = Y, U = null, W === Y && he());
  }
  async function N(Y) {
    if (!r.aborted) {
      if (Y.cause === 401) {
        i.value = !0;
        return;
      }
      if (Y.cause === 404 || Y.cause === 403 && !A.value) {
        await ki(r) ? s.value = !0 : i.value = !0, te();
        return;
      }
      Y.cause === 403 && (t.value = { ...t.value, editable: !1 }), ue = Math.min(ue + 1, 7), (![409, 412, 423].includes(Y.cause) || ue > 3) && (O.value = Do(Y));
    }
  }
  async function K(Y) {
    try {
      const ne = R.value && l.overdue(d.value.length, p.value || m.value);
      (Y || ue || ne || !o.value || z.value || !t.value.editable || oe > Date.now()) && await _(), re() && o.value && t.value.editable && !z.value && (Y || Date.now() >= oe) && await j(), re() && (O.value = o.value && !t.value.editable ? f("Je kunt dit bord nu alleen bekijken. Sla je wijzigingen op als kopie.") : "", ue = 0);
    } catch (ne) {
      await N(ne);
    } finally {
      A.value = !1;
    }
  }
  function H(Y = !1) {
    return E ? Y ? E.then(() => H(!0)) : E : re() ? a.value ? (G(400), Promise.resolve()) : (E = K(Y).finally(() => {
      E = null;
      const ne = l.interval(d.value.length, p.value || m.value), be = o.value && t.value?.editable && !z.value ? oe - Date.now() : ne;
      G(ue ? Math.min(150 * 2 ** ue, 15e3) + Math.random() * 180 : Math.min(ne, be));
    }), E) : Promise.resolve();
  }
  async function le() {
    E && await E;
  }
  function de() {
    q.value = !document.hidden;
  }
  function ve() {
    G(0);
  }
  return we(R, (Y) => {
    Y || te(), G(0);
  }), rt(() => {
    document.addEventListener("visibilitychange", de), window.addEventListener("online", ve);
  }), et(() => {
    clearTimeout(L), te(), document.removeEventListener("visibilitychange", de), window.removeEventListener("online", ve);
  }), {
    clock: u,
    available: h,
    presenting: p,
    following: m,
    broadcast: v,
    showCursors: g,
    cursors: b,
    viewport: k,
    follow: C,
    present: S,
    peers: d,
    problem: O,
    saving: A,
    conflict: z,
    initialize: ee,
    patch: pe,
    pointer: Ce,
    resolve: ae,
    flush: H,
    idle: le,
    reset: ce
  };
}
function w9({ active: e, board: t, file: n, archived: o, revoked: a, suspended: s, problem: i, signal: r, busy: l }) {
  let d;
  async function u(v, g, b) {
    if (!(r.aborted || n.value !== g))
      if (v.cause === 401) s.value = !0;
      else if ([403, 404].includes(v.cause)) {
        const x = await ki(r);
        !r.aborted && n.value === g && (x ? a.value = !0 : s.value = !0);
      } else (!t || b || !g) && (i.value = f("Kan OneSpace niet bereiken. Controleer je verbinding en probeer het opnieuw."));
  }
  async function h({ copy: v = !1 } = {}) {
    const g = n.value;
    if (r.aborted || a.value) return !1;
    if (s.value) {
      if (!await ki(r)) return !1;
      g || (s.value = !1);
    }
    if (!g && !o) return !0;
    try {
      const b = await Io((g || o).id, {}, r);
      if (r.aborted || n.value !== g) return !1;
      if (s.value = !1, !g || ((b.editable !== g.editable || b.shareable !== g.shareable) && (n.value = { ...g, editable: b.editable, shareable: b.shareable }), v)) return !0;
      const x = b.etag === g.etag && b.path === g.path && b.revision === g.revision;
      return !x && !t && (i.value = f("Het bestand is ergens anders aangepast of verplaatst. Bewaar je werk als kopie.")), x;
    } catch (b) {
      return await u(b, g, v), !1;
    }
  }
  const p = () => t && !!n.value;
  function m() {
    clearTimeout(d), !(p() || r.aborted || !e.value || a.value || document.hidden) && (l.value || h(), d = setTimeout(m, 3e4));
  }
  return we(e, m), rt(() => {
    document.addEventListener("visibilitychange", m), p() || (d = setTimeout(m, 3e4));
  }), et(() => {
    clearTimeout(d), document.removeEventListener("visibilitychange", m);
  }), h;
}
function k9(e) {
  const t = e?.panel;
  if (!t || e.enabled === !1 || !["provider", "id", "alias", "name"].every((i) => typeof t[i] == "string") || !/^[a-z][a-z0-9_]{0,63}$/.test(t.provider) || !/^[a-zA-Z0-9_-]{1,128}$/.test(t.id) || !/^[a-z][a-z0-9_-]{0,63}$/.test(t.alias) || !t.name.trim() || !Array.isArray(e.apps))
    return null;
  const n = e.apps.find((i) => i?.id === t.id);
  if (!n || typeof n.app != "string" || !n.app || n.href !== e.links?.[t.id]) return null;
  const o = Ar(n.href), a = Ar(t.icon), s = Ar(t.script);
  return !o || o.search || o.hash || !a || !s || s.hash || !s.pathname.endsWith("/" + t.provider + "/js/assistant.js") || !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(s.search) ? null : { ...t, app: n.app, href: o.href, icon: a.href, script: s.href };
}
const x9 = {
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
}, $9 = /* @__PURE__ */ new Set(["diagram.select", "diagram.openPage", "board.focus", "board.fit"]);
function M9(e, t) {
  return t.pending || t.ready === !1 ? [] : x9[e].filter((n) => t.readOnly && !$9.has(n) ? !1 : n.endsWith(".undo") ? t.canUndo : n.endsWith(".redo") ? t.canRedo : n === "diagram.template" ? !t.shapeCount && !t.connectorCount : n === "diagram.deleteSelection" ? !!t.selectionCount : n === "board.arrange" ? !!t.canArrange : n === "board.delete" ? !!t.selected?.length : !0);
}
function C9(e, t, n) {
  if (["board.delete", "board.update", "board.vote", "board.focus"].includes(t))
    return t === "board.delete" && !e.selected?.includes(n.id) ? !1 : e.items.some((a) => a.id === n.id);
  if (!t.startsWith("diagram.")) return !0;
  if (t === "diagram.openPage") return e.pages.some((a) => a.id === n.id);
  const o = new Set(e.items.map((a) => a.id));
  return t === "diagram.addConnector" ? o.has(n.from) && o.has(n.to) : t === "diagram.select" || t === "diagram.deleteSelection" ? Array.isArray(n.ids) && n.ids.every((a) => o.has(a)) : t.startsWith("diagram.update") ? o.has(n.id) && (!n.from || o.has(n.from)) && (!n.to || o.has(n.to)) : !0;
}
function S9({ kind: e, anchor: t, editor: n, alive: o, readOnly: a, filename: s, verify: i, signal: r }) {
  if (!k9(ly)) return () => {
  };
  let l = !1, d = 0, u = "";
  const h = () => {
    d++, u = "";
  };
  return we(o, h, { flush: "sync" }), we(
    t,
    (p, m, v) => {
      if (!p) return;
      function g() {
        if (r.aborted || !o.value || !n.value || !p.isConnected || !p.getClientRects().length || !document.body.classList.contains("wp-assistant-ready") || document.hidden || p.closest("[inert]") || document.querySelector("dialog[open],.oe-more[open],.oe-workshop"))
          return null;
        const k = e === "photoeditor" ? n.value.context() : n.value.visibleContext?.();
        if (!k || k.ready === !1 || k.pending) return null;
        k.readOnly = !!k.readOnly || a.value;
        const C = JSON.stringify([s.value, k]);
        return C !== u && (d++, u = C), {
          revision: d,
          title: s.value,
          commands: M9(e, k),
          state: JSON.parse(JSON.stringify(k))
        };
      }
      async function b(k, C, S, z) {
        if (l || z?.aborted || typeof C != "string" || C.length > 500) return !1;
        const O = g();
        if (!O || S !== O.revision || !O.commands.includes(k)) return !1;
        l = !0;
        try {
          const A = JSON.parse(C);
          if (!A || Array.isArray(A) || typeof A != "object" || !C9(O.state, k, A) || !await i() || z?.aborted || r.aborted) return !1;
          const q = g();
          if (!q || q.revision !== S || !q.commands.includes(k)) return !1;
          const R = await n.value.execute(k, A);
          return h(), !!R && R.ok !== !1 && R.changed !== !1;
        } catch {
          return !1;
        } finally {
          l = !1;
        }
      }
      const x = Object.freeze({ version: 1, kind: e, snapshot: g, execute: b });
      Object.defineProperty(p, "oneSpaceEditor", { value: x, configurable: !0 }), v(() => {
        p.oneSpaceEditor === x && delete p.oneSpaceEditor;
      });
    },
    { flush: "post" }
  ), h;
}
const z9 = { class: "oe-person" }, _9 = { key: 0 }, If = {
  __name: "RecipientIdentity",
  props: { user: { type: Object, required: !0 } },
  setup(e) {
    return (t, n) => (y(), $("span", z9, [
      P(c(E8), { "aria-hidden": "true" }),
      w("span", null, [
        w("bdi", null, M(e.user.label), 1),
        e.user.uid !== e.user.label ? (y(), $("small", _9, [
          w("bdi", null, M(e.user.uid), 1)
        ])) : T("", !0)
      ])
    ]));
  }
}, E9 = { class: "oe-filter" }, O9 = ["aria-label", "placeholder"], j9 = {
  key: 0,
  role: "status"
}, A9 = { key: 1 }, L9 = { role: "alert" }, T9 = ["onClick"], P9 = {
  key: 3,
  role: "status"
}, D9 = {
  __name: "RecipientSearch",
  emits: ["select", "change"],
  setup(e, { expose: t }) {
    const n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(""), s = /* @__PURE__ */ F(0), i = /* @__PURE__ */ Le([]), r = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!1);
    we([a, s], ([p], m, v) => {
      if (l.value = !1, i.value = [], r.value = p.trim().length >= 2, !r.value) return;
      const g = new AbortController(), b = setTimeout(async () => {
        try {
          const x = await Qb(p.trim(), g.signal);
          g.signal.aborted || (i.value = x);
        } catch {
          g.signal.aborted || (l.value = !0);
        } finally {
          g.signal.aborted || (r.value = !1);
        }
      }, 280);
      v(() => {
        clearTimeout(b), g.abort();
      });
    });
    function d() {
      n.value?.focus();
    }
    function u() {
      s.value++, d();
    }
    function h(p) {
      if (p.isComposing || p.altKey || p.ctrlKey || p.metaKey) return;
      const m = Array.from(o.value?.querySelectorAll("button") ?? []);
      if (!m.length) return;
      const v = m.indexOf(p.target);
      if (p.key === "Escape" && v >= 0) {
        p.preventDefault(), d();
        return;
      }
      if (!["ArrowDown", "ArrowUp"].includes(p.key)) return;
      p.preventDefault();
      const g = v + (p.key === "ArrowDown" ? 1 : -1);
      v < 0 && p.key === "ArrowUp" ? m.at(-1).focus() : g < 0 || g >= m.length ? d() : m[g].focus();
    }
    return t({ focus: d }), (p, m) => (y(), $("div", {
      class: "oe-invite",
      onKeydown: h
    }, [
      w("label", E9, [
        P(c(vo)),
        At(w("input", {
          ref_key: "field",
          ref: n,
          "onUpdate:modelValue": m[0] || (m[0] = (v) => a.value = v),
          type: "search",
          "aria-label": c(f)("Zoek een persoon"),
          placeholder: c(f)("Zoek een persoon"),
          autocomplete: "off",
          autofocus: "",
          maxlength: "125",
          onInput: m[1] || (m[1] = (v) => p.$emit("change"))
        }, null, 40, O9), [
          [fn, a.value]
        ])
      ]),
      r.value ? (y(), $("p", j9, M(c(f)("Zoeken…")), 1)) : l.value ? (y(), $("div", A9, [
        w("p", L9, M(c(f)("Kan geen personen zoeken. Probeer het opnieuw.")), 1),
        w("button", {
          class: "oe-btn oe-secondary",
          type: "button",
          onClick: u
        }, M(c(f)("Opnieuw proberen")), 1)
      ])) : i.value.length ? (y(), $("div", {
        key: 2,
        ref_key: "results",
        ref: o,
        class: "oe-results"
      }, [
        (y(!0), $(X, null, ge(i.value, (v) => (y(), $("button", {
          key: v.uid,
          class: "oe-btn",
          type: "button",
          onClick: (g) => p.$emit("select", v)
        }, [
          P(If, { user: v }, null, 8, ["user"])
        ], 8, T9))), 128))
      ], 512)) : a.value.trim().length >= 2 ? (y(), $("p", P9, M(c(f)("Geen personen gevonden.")), 1)) : T("", !0)
    ], 32));
  }
}, I9 = { class: "oe-share-document" }, R9 = { class: "oe-selected-person" }, N9 = ["disabled", "aria-label", "title"], B9 = { class: "oe-permissions" }, V9 = ["aria-label", "aria-describedby", "disabled"], q9 = { value: !1 }, F9 = {
  key: 0,
  value: !0
}, H9 = ["disabled"], U9 = {
  key: 1,
  role: "alert"
}, K9 = {
  key: 2,
  role: "status"
}, W9 = { class: "oe-share-link" }, G9 = ["value", "aria-label"], X9 = ["href"], Z9 = ["disabled"], Y9 = {
  __name: "ShareDialog",
  props: { kind: { type: String, required: !0 }, file: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const t = e, n = V(() => Tf(t.kind, t.file.id)), o = V(() => wa("/f/{id}", { id: t.file.id }) + "?openfile=false&opendetails=true"), a = ec(), s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(""), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ Le(null), m = /* @__PURE__ */ F(!1), v = new AbortController();
    et(() => v.abort()), we(
      () => t.file.editable,
      () => {
        h.value = !1;
      }
    );
    function g() {
      d.value = u.value = "", m.value = !1;
    }
    function b(C) {
      g(), p.value = C, h.value = !1, ot(() => {
        C ? i.value?.focus() : s.value?.focus();
      });
    }
    async function x() {
      if (!p.value || l.value || !t.file.shareable) return;
      l.value = !0;
      const { uid: C, label: S } = p.value;
      g();
      try {
        await e9(t.file, C, t.file.editable && h.value, v.signal), b(null), d.value = f("Gedeeld met {name}.", { name: S });
      } catch {
        u.value = f("Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft."), ot(() => i.value?.focus());
      } finally {
        l.value = !1;
      }
    }
    async function k() {
      g();
      try {
        await navigator.clipboard.writeText(n.value), d.value = f("Link gekopieerd");
      } catch {
        m.value = !0, await ot(), r.value?.focus();
      }
    }
    return (C, S) => (y(), Q(Es, {
      title: c(f)("Delen"),
      busy: l.value,
      onClose: S[4] || (S[4] = (z) => C.$emit("close"))
    }, {
      default: Ae(() => [
        w("div", I9, [
          (y(), Q(xt(c(Fc)[e.kind]), { "aria-hidden": "true" })),
          w("bdi", null, M(c(Po)(e.file.name)), 1)
        ]),
        e.file.shareable ? (y(), $(X, { key: 0 }, [
          p.value ? (y(), $("form", {
            key: 1,
            class: "oe-recipient",
            onSubmit: Re(x, ["prevent"])
          }, [
            w("div", R9, [
              P(If, {
                id: c(a),
                user: p.value
              }, null, 8, ["id", "user"]),
              w("button", {
                type: "button",
                class: "oe-btn oe-square",
                disabled: l.value,
                "aria-label": c(f)("Andere persoon kiezen"),
                title: c(f)("Andere persoon kiezen"),
                onClick: S[0] || (S[0] = (z) => b(null))
              }, [
                P(c(ht))
              ], 8, N9)
            ]),
            w("div", B9, [
              At(w("select", {
                ref_key: "permissions",
                ref: i,
                "onUpdate:modelValue": S[1] || (S[1] = (z) => h.value = z),
                "aria-label": c(f)("Rechten"),
                "aria-describedby": c(a),
                disabled: l.value
              }, [
                w("option", q9, M(c(f)("Kan bekijken")), 1),
                e.file.editable ? (y(), $("option", F9, M(c(f)("Kan bewerken")), 1)) : T("", !0)
              ], 8, V9), [
                [u2, h.value]
              ]),
              w("button", {
                class: "oe-btn oe-primary",
                type: "submit",
                disabled: l.value
              }, [
                P(c(z8)),
                ie(M(c(f)("Delen")), 1)
              ], 8, H9)
            ])
          ], 32)) : (y(), Q(D9, {
            key: 0,
            ref_key: "search",
            ref: s,
            onChange: g,
            onSelect: b
          }, null, 512))
        ], 64)) : T("", !0),
        u.value ? (y(), $("p", U9, M(u.value), 1)) : T("", !0),
        d.value ? (y(), $("p", K9, M(d.value), 1)) : T("", !0),
        w("div", W9, [
          w("p", null, M(c(f)("De link werkt alleen voor mensen die al toegang hebben.")), 1),
          m.value ? (y(), $("input", {
            key: 0,
            ref_key: "link",
            ref: r,
            readonly: "",
            value: n.value,
            "aria-label": c(f)("Link"),
            onFocus: S[2] || (S[2] = (z) => z.target.select()),
            onClick: S[3] || (S[3] = (z) => z.target.select())
          }, null, 40, G9)) : T("", !0),
          w("footer", null, [
            w("a", {
              class: "oe-btn",
              href: o.value,
              target: "_blank",
              rel: "noopener noreferrer"
            }, [
              ie(M(c(f)("Rechten beheren")), 1),
              P(c(G2))
            ], 8, X9),
            w("button", {
              class: "oe-btn oe-secondary",
              disabled: l.value,
              type: "button",
              onClick: k
            }, [
              P(c(e6)),
              ie(M(c(f)("Link kopiëren")), 1)
            ], 8, Z9)
          ])
        ])
      ]),
      _: 1
    }, 8, ["title", "busy"]));
  }
}, J9 = {
  key: 2,
  class: "oe-warning",
  role: "alert"
}, Q9 = {
  key: 3,
  class: "oe-warning",
  role: "alert"
}, ew = ["aria-label"], tw = ["inert"], nw = {
  __name: "DocumentDesk",
  props: {
    kind: { type: String, required: !0 },
    active: Boolean,
    opened: { type: Object, required: !0 },
    surface: { type: Object, required: !0 }
  },
  emits: ["back", "saved", "reload"],
  setup(e, { expose: t, emit: n }) {
    const o = e, a = n, s = o.kind === "whiteboards", i = o.kind === "photoeditor", r = new AbortController(), { signal: l } = r, d = /* @__PURE__ */ Le(o.opened.file), u = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(null), p = V(() => h.value?.title), m = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ jh(o, "active"), b = V(() => g.value && !m.value), x = /* @__PURE__ */ F(!1), k = /* @__PURE__ */ F(!1), C = /* @__PURE__ */ F(!1), S = /* @__PURE__ */ F(""), z = /* @__PURE__ */ F(""), O = /* @__PURE__ */ F(!1), A = o.opened.archived, q = V(() => !!d.value && !d.value.editable), R = {
      active: b,
      file: d,
      surface: u,
      dirty: C,
      busy: k,
      revoked: O,
      suspended: m,
      signal: l,
      ready: x,
      problem: S,
      readOnly: q
    }, B = b9(R), { cursors: W, conflict: J } = B, ue = w9({ ...R, board: s, archived: A }), { modal: se, converted: oe, filename: L, copyName: E, requestSave: I, save: U, share: re, close: ee } = u9({
      props: o,
      state: R,
      sync: B,
      verify: ue,
      onSaved: (_, j) => a("saved", _, j)
    }), ce = V(() => d.value?.id || o.opened.history || "new"), pe = V(() => i && q.value && C.value), Ce = V(() => s && !!d.value), he = V(() => !O.value && (C.value || v.value)), G = V(
      () => x.value && b.value && !v.value && !se.value && !k.value && !z.value && !O.value && !J.value && !B.problem.value
    ), te = S9({ kind: o.kind, anchor: p, editor: u, alive: G, readOnly: q, filename: L, verify: ue, signal: l });
    async function D() {
      if (await ot(), !(!u.value || l.aborted) && (s && B.initialize(), x.value = !0, o.opened.template))
        try {
          const _ = await u.value.execute(s ? "board.template" : "diagram.template", {
            name: o.opened.template
          });
          _?.ok === !1 && (S.value = _.error);
        } catch (_) {
          S.value = Do(_);
        }
    }
    function ae(_) {
      C.value = _, te();
    }
    async function Oe() {
      if (!(k.value || !m.value)) {
        k.value = !0;
        try {
          await ue(), !m.value && s && await ot();
        } finally {
          k.value = !1;
        }
        !m.value && s && B.flush(!0);
      }
    }
    return et(() => r.abort()), t({ path: ce, unsaved: he, busy: k }), (_, j) => (y(), $(X, null, [
      O.value || z.value || m.value ? (y(), Q(Ob, {
        key: 0,
        kind: e.kind,
        revoked: O.value,
        failed: z.value,
        busy: k.value,
        retry: !!d.value && !C.value,
        onBack: j[0] || (j[0] = (N) => a("back")),
        onReload: j[1] || (j[1] = (N) => a("reload", ce.value)),
        onResume: Oe
      }, null, 8, ["kind", "revoked", "failed", "busy", "retry"])) : T("", !0),
      !O.value && !z.value ? (y(), $(X, { key: 1 }, [
        m.value ? T("", !0) : (y(), Q(Cb, {
          key: 0,
          ref_key: "bar",
          ref: h,
          kind: e.kind,
          filename: c(L),
          file: d.value,
          session: c(B),
          active: b.value,
          busy: k.value,
          ready: x.value,
          "read-only": q.value,
          dirty: C.value,
          draft: v.value,
          archived: !!c(A),
          converted: c(oe),
          onBack: j[2] || (j[2] = (N) => a("back")),
          onShare: c(re),
          onSave: j[3] || (j[3] = (N) => c(I)()),
          onCopy: j[4] || (j[4] = (N) => c(I)(!0)),
          onHistory: j[5] || (j[5] = (N) => se.value = "history")
        }, null, 8, ["kind", "filename", "file", "session", "active", "busy", "ready", "read-only", "dirty", "draft", "archived", "converted", "onShare"])),
        b.value && c(J) ? (y(), Q(Zb, {
          key: 1,
          conflict: c(J),
          "read-only": q.value,
          onResolve: c(B).resolve,
          onCopy: j[6] || (j[6] = (N) => c(I)(!0))
        }, null, 8, ["conflict", "read-only", "onResolve"])) : T("", !0),
        b.value && pe.value ? (y(), $("div", J9, [
          w("span", null, M(c(f)(
            "Je kunt deze foto nu alleen bekijken. Laat het tabblad open om je wijzigingen te behouden tot je weer mag bewerken."
          )), 1),
          w("button", {
            class: "oe-btn",
            onClick: j[7] || (j[7] = (N) => c(ue)())
          }, [
            P(c(wl)),
            ie(M(c(f)("Opnieuw proberen")), 1)
          ])
        ])) : T("", !0),
        !m.value && (c(B).problem.value || S.value && !c(se)) ? (y(), $("div", Q9, [
          w("span", null, M(c(B).problem.value || S.value), 1),
          c(B).problem.value ? (y(), $("button", {
            key: 0,
            class: "oe-btn",
            onClick: j[8] || (j[8] = (N) => c(B).flush(!0))
          }, [
            P(c(wl)),
            ie(M(c(f)("Opnieuw proberen")), 1)
          ])) : T("", !0),
          d.value && C.value && !i ? (y(), $("button", {
            key: 1,
            class: "oe-btn",
            onClick: j[9] || (j[9] = (N) => c(I)(!0))
          }, M(c(f)("Kopie opslaan")), 1)) : T("", !0),
          c(B).problem.value ? T("", !0) : (y(), $("button", {
            key: 2,
            class: "oe-btn oe-square",
            "aria-label": c(f)("Sluiten"),
            onClick: j[10] || (j[10] = (N) => S.value = "")
          }, [
            P(c(ht))
          ], 8, ew))
        ])) : T("", !0),
        At(w("div", {
          class: "oe-workarea",
          inert: k.value || m.value
        }, [
          (y(), Q(xt(e.surface), zo(
            {
              ref_key: "editor",
              ref: u,
              source: e.opened.source,
              filename: c(L),
              "read-only": q.value || !!c(J),
              active: b.value
            },
            s ? {
              peers: c(W),
              actor: c(zn).editors?.actor,
              displayName: c(zn).name,
              canCreateTask: G.value && !!d.value,
              facilitated: Ce.value && c(B).available.value
            } : {},
            {
              onReady: D,
              onTask: j[11] || (j[11] = (N) => s && d.value && G.value && c(Ab)(N, d.value.id)),
              onDraft: j[12] || (j[12] = (N) => v.value = N),
              onDirty: ae,
              onError: j[13] || (j[13] = (N) => z.value = N),
              onConverted: j[14] || (j[14] = (N) => oe.value = !0),
              onPatch: c(B).patch,
              onViewport: c(B).viewport,
              onUnfollow: j[15] || (j[15] = (N) => c(B).follow(null)),
              onPointer: c(B).pointer
            }
          ), null, 16, ["source", "filename", "read-only", "active", "onPatch", "onViewport", "onPointer"]))
        ], 8, tw), [
          [rc, !m.value]
        ]),
        c(se) === "save" && b.value ? (y(), Q(Lf, {
          key: 4,
          kind: e.kind,
          name: c(E),
          location: c(Nc)(d.value?.path),
          error: S.value,
          busy: k.value,
          onClose: c(ee),
          onSave: c(U),
          onReset: j[16] || (j[16] = (N) => S.value = "")
        }, null, 8, ["kind", "name", "location", "error", "busy", "onClose", "onSave"])) : c(se) === "history" && d.value && b.value ? (y(), Q(c9, {
          key: 5,
          kind: e.kind,
          file: d.value,
          onClose: c(ee)
        }, null, 8, ["kind", "file", "onClose"])) : c(se) === "share" && d.value && b.value ? (y(), Q(Y9, {
          key: 6,
          kind: e.kind,
          file: d.value,
          onClose: c(ee)
        }, null, 8, ["kind", "file", "onClose"])) : T("", !0)
      ], 64)) : T("", !0)
    ], 64));
  }
}, ow = ["data-kind"], aw = {
  key: 0,
  class: "oe-center",
  role: "status"
}, sw = {
  key: 1,
  class: "oe-center",
  role: "alert"
}, iw = {
  __name: "DocumentWindow",
  props: {
    kind: { type: String, required: !0 },
    surface: { type: Object, required: !0 },
    active: Boolean,
    path: { type: String, default: "" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(null);
    let r, l, d = 0;
    function u(x = null, k = "") {
      r = { file: null, source: x, template: k }, Ns(t.kind, "new");
    }
    function h(x, k) {
      k && t.kind === "photoeditor" && (n.value = { key: n.value.key, ...k }), t.active && Ns(t.kind, x, !0);
    }
    function p() {
      o.value?.busy || Ns(t.kind);
    }
    async function m(x) {
      l?.abort(), l = new AbortController();
      const { signal: k } = l;
      if (s.value = "", a.value = !1, n.value = null, !!x) {
        if (x === "new") {
          n.value = { key: ++d, ...r || { source: null, file: null } }, r = null;
          return;
        }
        a.value = !0;
        try {
          const C = dn(x) ? await my(t.kind, x, k) : await xy(t.kind, x, k);
          k.aborted || (n.value = { key: ++d, ...C });
        } catch (C) {
          k.aborted || (s.value = Do(C));
        } finally {
          k.aborted || (a.value = !1);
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
    we(
      () => [t.active, t.path],
      ([x, k], C) => {
        if (!x) return;
        const S = o.value?.path;
        if (S) {
          if (S === k) return;
          if (!k && !C?.[0] || o.value.busy) {
            h(S);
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
    function b(x) {
      !o.value?.unsaved && !o.value?.busy || (x.preventDefault(), x.returnValue = !0);
    }
    return rt(() => window.addEventListener("beforeunload", b)), et(() => {
      l?.abort(), window.removeEventListener("beforeunload", b);
    }), (x, k) => (y(), $("div", {
      class: "oe-window",
      "data-kind": e.kind
    }, [
      a.value ? (y(), $("div", aw, [
        P(c(sr), { class: "oe-spin" }),
        ie(M(c(f)("Bestand openen…")), 1)
      ])) : s.value ? (y(), $("div", sw, [
        P(c(X2)),
        w("span", null, M(s.value), 1),
        w("div", null, [
          w("button", {
            class: "oe-btn",
            onClick: p
          }, M(c(as)(e.kind)), 1),
          w("button", {
            class: "oe-btn oe-primary",
            onClick: k[0] || (k[0] = (C) => m(e.path))
          }, M(c(f)("Opnieuw proberen")), 1)
        ])
      ])) : n.value ? (y(), Q(nw, {
        key: n.value.key,
        ref_key: "desk",
        ref: o,
        kind: e.kind,
        active: e.active,
        opened: n.value,
        surface: e.surface,
        onSaved: h,
        onBack: p,
        onReload: k[1] || (k[1] = (C) => m(C))
      }, null, 8, ["kind", "active", "opened", "surface"])) : (y(), Q(B7, {
        key: 3,
        kind: e.kind,
        active: e.active,
        onOpen: k[2] || (k[2] = (C) => c(Ns)(e.kind, C)),
        onCreate: k[3] || (k[3] = (C) => u(null, C)),
        onImport: k[4] || (k[4] = (C) => u(C))
      }, null, 8, ["kind", "active"])),
      i.value !== null && e.active ? (y(), Q(Es, {
        key: 4,
        title: c(f)("Niet-opgeslagen wijzigingen"),
        onClose: g
      }, {
        default: Ae(() => [
          w("p", null, M(c(f)("Als je dit bestand sluit, gaan je niet-opgeslagen wijzigingen verloren.")), 1),
          w("footer", null, [
            w("button", {
              class: "oe-btn",
              onClick: v
            }, M(c(f)("Wijzigingen weggooien")), 1),
            w("button", {
              autofocus: "",
              class: "oe-btn oe-primary",
              onClick: g
            }, M(c(f)("Verder bewerken")), 1)
          ])
        ]),
        _: 1
      }, 8, ["title"])) : T("", !0)
    ], 8, ow));
  }
};
function rw(e) {
  const { roots: t, children: n } = hc(e.shapes), o = /* @__PURE__ */ new Map(), a = [];
  let s = 36;
  function i(r, l) {
    o.set(r.id, l);
    for (const d of n.get(r.id) || []) i(d, l);
  }
  for (const r of t) {
    if (r.type === "heading") {
      s = Math.max(s, r.y + r.h + 24);
      continue;
    }
    const l = { item: r, before: /* @__PURE__ */ new Set(), after: /* @__PURE__ */ new Set(), depth: 0, rank: a.length };
    a.push(l), i(r, l);
  }
  for (const r of e.connectors) {
    const l = o.get(r.from), d = o.get(r.to);
    !l || !d || l === d || (d.before.add(l), l.after.add(d));
  }
  return { nodes: a, owners: o, top: s };
}
function lw(e) {
  const t = Math.ceil(Math.sqrt(e.length)), n = [];
  for (let o = 0; o < e.length; o += t) n.push(e.slice(o, o + t));
  return n;
}
function cw(e) {
  const t = new Map(e.map((a) => [a, a.before.size])), n = e.filter((a) => !a.before.size), o = [];
  for (; t.size; ) {
    if (!n.length) {
      let i;
      for (const r of t.keys()) (!i || r.depth > i.depth) && (i = r);
      n.push(i);
    }
    const a = n.shift();
    t.delete(a), (o[a.depth] ||= []).push(a);
    for (const i of a.after) {
      if (!t.has(i)) continue;
      i.depth = Math.max(i.depth, a.depth + 1);
      const r = t.get(i) - 1;
      t.set(i, r), r || n.push(i);
    }
  }
  return o;
}
function Vr(e, t) {
  for (const n of e) {
    const o = (a) => [...a[t]].filter((s) => t === "before" ? s.depth < a.depth : s.depth > a.depth);
    for (const a of n) {
      const s = o(a);
      s.length && (a.rank = s.reduce((i, r) => i + r.rank, 0) / s.length);
    }
    n.sort((a, s) => a.rank - s.rank), n.forEach((a, s) => a.rank = s);
  }
}
function uw(e, t, n) {
  let o = 0;
  return e.map((a) => {
    const s = Math.max(...a.map(({ item: l }) => t ? l.w : l.h)), i = a.reduce((l, { item: d }) => l + (t ? d.h : d.w), 0) + (a.length - 1) * 38, r = { level: a, offset: o, span: s, breadth: i };
    return o += s + n, r;
  });
}
function dw(e, t, n, o) {
  const a = n + e.offset + e.span / 2;
  let s = o - e.breadth / 2;
  for (const i of e.level) {
    const { w: r, h: l, x: d, y: u } = i.item;
    i.dx = Math.round(t ? a - r / 2 : s) - d, i.dy = Math.round(t ? s : a - l / 2) - u, s += (t ? l : r) + 38;
  }
}
function fw(e, t) {
  const { nodes: n, owners: o, top: a } = rw(e);
  if (n.length < 2) throw Error(f("Kies een pagina met ten minste twee losse vormen of groepen."));
  const s = t === "grid" || !n.some((k) => k.after.size), i = t === "horizontal" && !s, r = s ? lw(n) : cw(n);
  s || (Vr(r, "before"), Vr(r.toReversed(), "after"), Vr(r, "before"));
  const l = uw(r, i, s ? 38 : 94), d = l.at(-1).offset + l.at(-1).span, u = Math.max(...l.map((k) => k.breadth)), h = Math.max(e.width, 72 + (i ? d : u)), p = Math.max(e.height, a + 36 + (i ? u : d));
  if (Math.max(h, p) > ze.side)
    throw Error(f("Deze indeling is te groot. Probeer een andere richting of verdeel de vormen over meer pagina’s."));
  const m = h / 2, v = a + (p - a - 36) / 2, g = (i ? m : v) - d / 2;
  for (const k of l) dw(k, i, g, i ? v : m);
  const b = e.shapes.map((k) => {
    const C = o.get(k.id);
    return C ? { ...k, x: k.x + C.dx, y: k.y + C.dy } : k;
  }), x = e.connectors.map((k) => {
    const C = o.get(k.from), S = o.get(k.to);
    return C && S ? ps(k, { width: h, height: p }, (C.dx + S.dx) / 2, (C.dy + S.dy) / 2) : k;
  });
  return { ...e, width: h, height: p, shapes: b, connectors: x };
}
const hw = ["title", "aria-label"], pw = {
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
      (y(), Q(xt(e.icon), {
        "aria-hidden": "true",
        size: 17
      })),
      e.caption ? (y(), $("span", pw, M(e.name), 1)) : T("", !0)
    ], 8, hw));
  }
}, vw = ["onKeydown"], mw = {
  key: 0,
  class: "od-export-list od-layout-menu"
}, gw = ["onClick"], yw = { class: "od-hint" }, bw = {
  __name: "LayoutMenu",
  props: { editor: { type: Object, required: !0 } },
  emits: ["fit"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(null), i = [
      ["horizontal", f("Van links naar rechts"), pl],
      ["vertical", f("Van boven naar beneden"), fm],
      ["grid", f("In een raster"), Kg]
    ];
    function r(u) {
      u.currentTarget.contains(u.relatedTarget) || (a.value = !1);
    }
    function l() {
      a.value = !1, s.value?.$el.focus();
    }
    function d(u) {
      const h = n.editor;
      l();
      try {
        h.replace(fw(h.page, u), []) && o("fit");
      } catch (p) {
        h.notice = p.message;
      }
    }
    return (u, h) => (y(), $("div", {
      class: "od-export",
      onFocusout: r,
      onKeydown: zt(Re(l, ["stop"]), ["esc"])
    }, [
      P(Xe, {
        ref_key: "trigger",
        ref: s,
        icon: c(b6),
        name: c(f)("Automatisch indelen"),
        "aria-expanded": a.value,
        disabled: e.editor.page.shapes.length < 2,
        caption: "",
        onClick: h[0] || (h[0] = (p) => a.value = !a.value)
      }, null, 8, ["icon", "name", "aria-expanded", "disabled"]),
      a.value ? (y(), $("div", mw, [
        w("h4", null, M(c(f)("Hele pagina indelen")), 1),
        (y(), $(X, null, ge(i, ([p, m, v]) => w("button", {
          key: p,
          onClick: (g) => d(p)
        }, [
          (y(), Q(xt(v), { size: 17 })),
          ie(M(m), 1)
        ], 8, gw)), 64)),
        w("p", yw, M(c(f)("Groepen blijven bij elkaar. De pagina groeit mee als dat nodig is.")), 1)
      ])) : T("", !0)
    ], 40, vw));
  }
}, ww = ["aria-label"], kw = { class: "od-tools" }, xw = {
  key: 1,
  class: "od-separator"
}, $w = ["onKeydown"], Mw = {
  key: 0,
  class: "od-export-list"
}, Cw = ["onClick"], Sw = {
  __name: "DiagramToolbar",
  props: { editor: { type: Object, required: !0 }, shelf: Boolean, panel: Boolean },
  emits: ["shelf", "panel", "download", "focus", "fit"],
  setup(e, { emit: t }) {
    const o = e.editor, a = t, s = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(null), r = [
      ["graphml", f("GraphML · alle pagina’s"), gg],
      ["vsdx", f("Visio (.vsdx) · alle pagina’s"), bg],
      ["svg", f("SVG · huidige pagina"), kg],
      ["png", f("PNG · huidige pagina"), Mg]
    ];
    function l(p) {
      o.tool = p, a("focus");
    }
    function d(p) {
      h(), a("download", p);
    }
    function u(p) {
      p.currentTarget.contains(p.relatedTarget) || (s.value = !1);
    }
    function h() {
      s.value = !1, i.value?.$el.focus();
    }
    return (p, m) => (y(), $("div", {
      class: "od-toolbar",
      role: "group",
      "aria-label": c(f)("Diagramgereedschap")
    }, [
      w("div", kw, [
        c(o).editable ? (y(), Q(Xe, {
          key: 0,
          icon: c(cf),
          name: c(f)("Bibliotheek"),
          "aria-pressed": e.shelf,
          caption: "",
          onClick: m[0] || (m[0] = (v) => p.$emit("shelf"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : T("", !0),
        c(o).editable ? (y(), $("span", xw)) : T("", !0),
        P(Xe, {
          class: "od-active",
          icon: c(ir),
          name: c(f)("Selecteren"),
          "aria-pressed": c(o).tool === "select",
          onClick: m[1] || (m[1] = (v) => l("select"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        P(Xe, {
          class: "od-active",
          icon: c(Lc),
          name: c(f)("Canvas verschuiven"),
          "aria-pressed": c(o).tool === "pan",
          onClick: m[2] || (m[2] = (v) => l("pan"))
        }, null, 8, ["icon", "name", "aria-pressed"]),
        c(o).editable ? (y(), Q(Xe, {
          key: 2,
          class: "od-active",
          icon: c(mf),
          name: c(f)("Verbinden"),
          "aria-keyshortcuts": "C",
          "aria-pressed": c(o).tool === "connect",
          caption: "",
          onClick: m[3] || (m[3] = (v) => l(c(o).tool === "connect" ? "select" : "connect"))
        }, null, 8, ["icon", "name", "aria-pressed"])) : T("", !0),
        m[14] || (m[14] = w("span", { class: "od-separator" }, null, -1)),
        c(o).editable ? (y(), $(X, { key: 3 }, [
          P(Xe, {
            icon: c(rr),
            name: c(f)("Ongedaan maken"),
            disabled: !c(o).canUndo,
            onClick: m[4] || (m[4] = (v) => c(o).history())
          }, null, 8, ["icon", "name", "disabled"]),
          P(Xe, {
            icon: c(Tc),
            name: c(f)("Opnieuw uitvoeren"),
            disabled: !c(o).canRedo,
            onClick: m[5] || (m[5] = (v) => c(o).history(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          m[12] || (m[12] = w("span", { class: "od-separator" }, null, -1)),
          P(Xe, {
            class: "od-selection-action",
            icon: c(Cs),
            name: c(f)("Selectie dupliceren"),
            disabled: !c(o).selected.some((v) => v.type),
            onClick: m[6] || (m[6] = (v) => c(o).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          P(Xe, {
            class: "od-selection-action",
            icon: c(fa),
            name: c(f)("Selectie verwijderen"),
            disabled: !c(o).selection.length,
            onClick: m[7] || (m[7] = (v) => c(o).remove())
          }, null, 8, ["icon", "name", "disabled"]),
          m[13] || (m[13] = w("span", { class: "od-separator" }, null, -1))
        ], 64)) : T("", !0),
        P(Xe, {
          icon: c(Rg),
          name: c(f)("Raster en uitlijnen"),
          "aria-pressed": c(o).grid,
          onClick: m[8] || (m[8] = (v) => c(o).grid = !c(o).grid)
        }, null, 8, ["icon", "name", "aria-pressed"])
      ]),
      c(o).editable ? (y(), Q(bw, {
        key: 0,
        editor: c(o),
        onFit: m[9] || (m[9] = (v) => p.$emit("fit"))
      }, null, 8, ["editor"])) : T("", !0),
      P(Xe, {
        icon: c(af),
        name: c(f)("Eigenschappen"),
        "aria-pressed": e.panel,
        caption: "",
        onClick: m[10] || (m[10] = (v) => p.$emit("panel"))
      }, null, 8, ["icon", "name", "aria-pressed"]),
      w("div", {
        class: "od-export",
        onFocusout: u,
        onKeydown: zt(Re(h, ["stop"]), ["esc"])
      }, [
        P(Xe, {
          ref_key: "exportButton",
          ref: i,
          icon: c(To),
          name: c(f)("Exporteren"),
          "aria-expanded": s.value,
          caption: "",
          onClick: m[11] || (m[11] = (v) => s.value = !s.value)
        }, null, 8, ["icon", "name", "aria-expanded"]),
        s.value ? (y(), $("div", Mw, [
          (y(), $(X, null, ge(r, ([v, g, b]) => w("button", {
            key: v,
            onClick: (x) => d(v)
          }, [
            (y(), Q(xt(b), { size: 17 })),
            ie(M(g), 1)
          ], 8, Cw)), 64))
        ])) : T("", !0)
      ], 40, $w)
    ], 8, ww));
  }
}, Rf = "application/x-onespace-shape";
function zw(e, t, n) {
  const o = 13 / n, a = Math.min(o, e.w / 4), s = Math.min(o, e.h / 4), i = t.includes("w") ? o : a, r = t.includes("n") ? o : s;
  return {
    x: -i,
    y: -r,
    width: i + (t.includes("e") ? o : a),
    height: r + (t.includes("s") ? o : s)
  };
}
function Ha(e, t, n) {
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
function _w(e, t) {
  return {
    x: Math.min(e.x, t.x),
    y: Math.min(e.y, t.y),
    w: Math.abs(e.x - t.x),
    h: Math.abs(e.y - t.y)
  };
}
function Ew(e, t, n) {
  const o = /* @__PURE__ */ Le(null), a = /* @__PURE__ */ Le({}), s = /* @__PURE__ */ Le(null), i = /* @__PURE__ */ Le(null), r = /* @__PURE__ */ Le(null), l = V(() => o.value || e.page), d = (x) => Ha(t.value, x.clientX, x.clientY), u = V(() => r.value?.kind === "pan");
  function h(x, k, C) {
    (C || !e.selection.includes(k)) && $i(e, k, C), e.editable && e.page.shapes.some((S) => S.id === k) && e.selection.includes(k) && (x.kind = "move", x.ids = fc(e.page, e.selection));
  }
  function p(x, k) {
    $i(e, k), e.single?.type && (x.kind = "link", x.item = e.single, e.tool = "connect");
  }
  function m(x) {
    if (r.value || x.button > 1 || !x.isPrimary) return;
    t.value.focus({ preventScroll: !0 });
    const k = x.target.closest("[data-item],[data-handle],[data-origin],[data-bend]")?.dataset || {}, C = x.shiftKey || x.ctrlKey || x.metaKey, S = d(x), z = e.page, O = { start: S, clientX: x.clientX, clientY: x.clientY, id: x.pointerId, page: z };
    e.tool === "pan" || x.button === 1 ? (O.kind = "pan", O.scrollX = n.value.scrollLeft, O.scrollY = n.value.scrollTop) : k.bend && e.editable ? (O.kind = "bend", O.item = e.single, O.bend = { x: Number(k.x), y: Number(k.y) }) : k.handle && e.single?.type && e.editable ? (O.kind = "resize", O.handle = k.handle, O.item = e.single) : e.editable && (k.origin || e.tool === "connect" && k.item) ? p(O, k.origin || k.item) : k.item ? h(O, k.item, C) : (C || e.select([]), e.tool = "select", O.kind = "marquee", O.ids = e.selection), O.kind && (r.value = O, t.value.setPointerCapture(x.pointerId));
  }
  function v(x) {
    const k = r.value;
    if (!k || k.id !== x.pointerId) return;
    if (k.page !== e.page) return g();
    const C = x.clientX - k.clientX, S = x.clientY - k.clientY;
    if (Math.hypot(C, S) < 3 && !k.moved) return;
    k.moved = !0;
    const z = d(x), O = e.grid && !x.altKey;
    if (k.kind === "pan")
      n.value.scrollLeft = k.scrollX - C, n.value.scrollTop = k.scrollY - S;
    else if (k.kind === "move") {
      const A = C2(k.page, k.ids, { x: z.x - k.start.x, y: z.y - k.start.y }, O);
      o.value = A.page, a.value = A.guides;
    } else if (k.kind === "bend") {
      const A = Mn(k.bend.x + z.x - k.start.x, O), q = Mn(k.bend.y + z.y - k.start.y, O);
      o.value = ul(k.page, [k.item.id], uc(k.page, A, q));
    } else if (k.kind === "resize") {
      const A = dl(k.item, k.handle), q = { x: A.x + z.x - k.start.x, y: A.y + z.y - k.start.y }, R = D3(k.item, k.handle, q, k.page, O);
      o.value = ul(k.page, [k.item.id], R);
    } else k.kind === "link" ? i.value = { start: ft(k.item), end: z } : k.kind === "marquee" && (s.value = _w(k.start, z));
  }
  function g() {
    const x = r.value?.id;
    r.value = null, x != null && t.value?.hasPointerCapture(x) && t.value.releasePointerCapture(x), o.value = null, s.value = null, a.value = {}, i.value = null;
  }
  function b(x) {
    const k = r.value;
    if (!(!k || k.id !== x.pointerId)) {
      if (e.page !== k.page) return g();
      if (o.value && e.editable && e.replace(o.value), s.value) {
        const C = k.page.shapes.filter(
          (S) => Ft(S) ? vs(s.value, S) : ra(s.value, S)
        );
        e.select([.../* @__PURE__ */ new Set([...k.ids, ...C.map((S) => S.id)])]);
      }
      if (i.value && e.editable) {
        const C = d(x), S = k.page.shapes.findLast(
          (z) => z.type !== "lane" && z.type !== "zone" && ra(z, { ...C, w: 1, h: 1 })
        );
        (!S || !e.connect(k.item.id, S.id)) && (e.tool = "select");
      }
      g();
    }
  }
  return { scene: l, area: s, guides: a, line: i, panning: u, start: m, progress: v, end: b, cancel: g, pending: r };
}
function Ow(e, t, n, o, a = {}) {
  if (!e.editable || !o) return;
  const s = Ha(t, n.clientX, n.clientY);
  e.addShape(o.type, {
    ...a,
    x: Mn(s.x - (o.w || 150) / 2, e.grid),
    y: Mn(s.y - (o.h || 70) / 2, e.grid)
  }), t.focus();
}
function jw(e, t, n) {
  const o = e.tool === "connect", a = o ? e.page.shapes : en(e.page), s = o && e.single?.type ? e.single : null, i = o ? n || s : e.selected[0];
  let r = a.indexOf(i);
  r < 0 && t < 0 && (r = 0);
  for (let l = 0; l < a.length; l++)
    if (r = (r + t + a.length) % a.length, a[r] !== s) return a[r];
  return null;
}
const Aw = ["aria-label"], Lw = { class: "od-shelf-top" }, Tw = { class: "od-pane-head" }, Pw = ["aria-label"], Dw = { class: "od-search" }, Iw = ["placeholder", "aria-label"], Rw = ["aria-label"], Nw = ["aria-label"], Bw = ["aria-pressed"], Vw = ["aria-pressed"], qw = {
  key: 0,
  class: "od-insert-mode"
}, Fw = ["title", "aria-label", "aria-pressed"], Hw = ["title", "aria-label", "aria-pressed"], Uw = {
  key: 0,
  class: "od-hint"
}, Kw = ["data-stencil", "title", "aria-label", "onDragstart", "onClick"], Ww = {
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
}, Gw = ["stroke-width"], Xw = ["d", "fill", "stroke-dasharray"], Zw = {
  key: 0,
  d: "M9 13h17v18H9ZM34 16h26m-26 8h20"
}, Yw = { key: 0 }, Jw = {
  __name: "StencilShelf",
  props: { editor: { type: Object, required: !0 } },
  emits: ["insert", "close"],
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(!0), a = /* @__PURE__ */ F(!1), s = [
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
    ].map(({ name: h, keys: p }) => ({ name: h, items: p.map((m) => It.get(m)) })), i = V(() => n.value.trim().toLocaleLowerCase()), r = V(() => i.value ? [...hi, ...s].map((h) => ({
      ...h,
      items: h.items.filter(
        (p) => [p.name, p.id, p.type, p.aliases].join(" ").toLocaleLowerCase().includes(i.value)
      )
    })).filter((h) => h.items.length) : o.value ? hi : s), l = V(() => a.value ? "symbol" : "system");
    function d(h) {
      n.value = "", o.value = h;
    }
    function u(h, p) {
      const m = p.type || l.value + ":" + p.id;
      h.dataTransfer.setData(Rf, m), h.dataTransfer.effectAllowed = "copy";
    }
    return we(
      () => t.editor.page.id,
      () => {
        n.value = "", o.value = t.editor.page.shapes.some((h) => h.icon) || !t.editor.page.shapes.length;
      }
    ), (h, p) => (y(), $("aside", {
      class: "od-shelf od-pane",
      "aria-label": c(f)("Vormen")
    }, [
      w("div", Lw, [
        w("div", Tw, [
          w("h3", null, M(c(f)("Bibliotheek")), 1),
          w("button", {
            "aria-label": c(f)("Vormen sluiten"),
            onClick: p[0] || (p[0] = (m) => h.$emit("close"))
          }, [
            P(c(M6))
          ], 8, Pw)
        ]),
        w("div", Dw, [
          P(c(vo), {
            size: 16,
            "aria-hidden": "true"
          }),
          At(w("input", {
            "onUpdate:modelValue": p[1] || (p[1] = (m) => n.value = m),
            type: "search",
            placeholder: c(f)("Vormen en iconen zoeken"),
            "aria-label": c(f)("Vormen en iconen zoeken")
          }, null, 8, Iw), [
            [fn, n.value]
          ]),
          n.value ? (y(), $("button", {
            key: 0,
            "aria-label": c(f)("Zoekveld wissen"),
            onClick: p[2] || (p[2] = (m) => n.value = "")
          }, [
            P(c(ht), { size: 15 })
          ], 8, Rw)) : T("", !0)
        ]),
        w("div", {
          class: "od-browse",
          role: "group",
          "aria-label": c(f)("Bibliotheekweergave")
        }, [
          w("button", {
            "aria-pressed": o.value && !i.value,
            onClick: p[3] || (p[3] = (m) => d(!0))
          }, [
            P(c(km), { size: 15 }),
            ie(M(c(f)("Systemen")), 1)
          ], 8, Bw),
          w("button", {
            "aria-pressed": !o.value && !i.value,
            onClick: p[4] || (p[4] = (m) => d(!1))
          }, [
            P(c(cf), { size: 15 }),
            ie(M(c(f)("Basisvormen")), 1)
          ], 8, Vw)
        ], 8, Nw),
        o.value || i.value ? (y(), $("div", qw, [
          w("span", null, M(c(f)("{number} iconen", { number: c(pt).size })), 1),
          w("button", {
            title: c(f)("Systeemkaart"),
            "aria-label": c(f)("Systeemkaart"),
            "aria-pressed": !a.value,
            onClick: p[5] || (p[5] = (m) => a.value = !1)
          }, [
            P(c(ng), { size: 16 })
          ], 8, Fw),
          w("button", {
            title: c(f)("Los icoon"),
            "aria-label": c(f)("Los icoon"),
            "aria-pressed": a.value,
            onClick: p[6] || (p[6] = (m) => a.value = !0)
          }, [
            P(c(Ss), { size: 16 })
          ], 8, Hw)
        ])) : T("", !0)
      ]),
      (y(), $("div", {
        key: String(o.value) + i.value,
        class: "od-library-list"
      }, [
        r.value.length ? T("", !0) : (y(), $("p", Uw, M(c(f)("Geen vormen gevonden.")), 1)),
        (y(!0), $(X, null, ge(r.value, (m) => (y(), $("details", {
          key: m.name,
          open: ""
        }, [
          w("summary", null, [
            P(c(Ms), {
              size: 14,
              "aria-hidden": "true"
            }),
            ie(M(m.name), 1)
          ]),
          w("div", {
            class: Ue(m.items[0].type ? "od-symbols" : "od-system-grid")
          }, [
            (y(!0), $(X, null, ge(m.items, (v) => (y(), $("button", {
              key: v.id || v.type,
              draggable: "true",
              "data-stencil": v.type || v.id,
              title: v.name,
              "aria-label": v.name,
              onDragstart: (g) => u(g, v),
              onClick: (g) => h.$emit("insert", v.type || l.value, v.id)
            }, [
              v.id ? (y(), Q(Xi, {
                key: 0,
                name: v.id,
                size: 30,
                plain: ""
              }, null, 8, ["name"])) : (y(), $("svg", Ww, [
                v.type === "text" || v.type === "heading" ? (y(), $("path", {
                  key: 0,
                  d: "M15 10V5H53V10M34 5V38M25 38H43",
                  "stroke-width": v.type === "heading" ? 5 : 3
                }, null, 8, Gw)) : (y(), $(X, { key: 1 }, [
                  (y(!0), $(X, null, ge(c(yc)(v.type, 68, 44), (g, b) => (y(), $("path", {
                    key: b,
                    d: g,
                    fill: b ? "none" : "var(--od-symbol)",
                    "stroke-dasharray": v.type === "zone" ? "5 4" : null
                  }, null, 8, Xw))), 128)),
                  v.type === "system" ? (y(), $("path", Zw)) : T("", !0)
                ], 64))
              ])),
              w("span", null, [
                (y(!0), $(X, null, ge(v.name.split(new RegExp("(?<=[a-z])(?=[A-Z][a-z])")), (g, b) => (y(), $(X, { key: b }, [
                  b ? (y(), $("wbr", Yw)) : T("", !0),
                  ie(M(g), 1)
                ], 64))), 128))
              ])
            ], 40, Kw))), 128))
          ], 2)
        ]))), 128))
      ]))
    ], 8, Aw));
  }
}, Qw = { class: "od-settings" }, ek = ["value", "readonly"], tk = { class: "od-fields" }, nk = ["max", "readonly", "value"], ok = ["max", "readonly", "value"], ak = { class: "od-row" }, sk = {
  __name: "PageSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ F(!1), a = V(() => Vo(n.page.shapes));
    function s(r) {
      const l = va(r.target.value).trim();
      l && l !== n.page.name && n.replace({ ...n.page, name: l }), r.target.value = n.page.name;
    }
    function i(r, l) {
      const d = a.value, u = d ? l === "width" ? d.x + d.w : d.y + d.h : 0, h = l === "width" ? "bendX" : "bendY", p = Math.max(200, u, ...n.page.connectors.map((v) => v[h] || 0)), m = qe(Math.round(Number(r.target.value)), p, ze.side);
      m !== n.page[l] && n.replace({ ...n.page, [l]: m }), r.target.value = n.page[l];
    }
    return we(
      () => n.page.id,
      () => o.value = !1
    ), (r, l) => (y(), $("section", Qw, [
      w("label", null, [
        ie(M(c(f)("Paginanaam")), 1),
        w("input", {
          type: "text",
          maxlength: "100",
          value: c(n).page.name,
          readonly: !c(n).editable,
          onChange: s
        }, null, 40, ek)
      ]),
      w("div", tk, [
        w("label", null, [
          ie(M(c(f)("Breedte")), 1),
          w("input", {
            type: "number",
            min: "200",
            max: c(ze).side,
            readonly: !c(n).editable,
            value: c(n).page.width,
            onChange: l[0] || (l[0] = (d) => i(d, "width"))
          }, null, 40, nk)
        ]),
        w("label", null, [
          ie(M(c(f)("Hoogte")), 1),
          w("input", {
            type: "number",
            min: "200",
            max: c(ze).side,
            readonly: !c(n).editable,
            value: c(n).page.height,
            onChange: l[1] || (l[1] = (d) => i(d, "height"))
          }, null, 40, ok)
        ])
      ]),
      c(n).editable ? (y(), $("button", {
        key: 0,
        class: "od-alt",
        onClick: l[2] || (l[2] = (d) => c(n).duplicatePage())
      }, M(c(f)("Pagina dupliceren")), 1)) : T("", !0),
      c(n).editable && c(n).pages.length > 1 ? (y(), $(X, { key: 1 }, [
        o.value ? (y(), $(X, { key: 1 }, [
          w("p", null, M(c(f)("Deze pagina met alle objecten verwijderen?")), 1),
          w("div", ak, [
            w("button", {
              class: "od-alt",
              onClick: l[4] || (l[4] = (d) => o.value = !1)
            }, M(c(f)("Annuleren")), 1),
            w("button", {
              class: "od-danger",
              onClick: l[5] || (l[5] = (d) => c(n).removePage())
            }, M(c(f)("Verwijderen")), 1)
          ])
        ], 64)) : (y(), $("button", {
          key: 0,
          class: "od-danger",
          onClick: l[3] || (l[3] = (d) => o.value = !0)
        }, M(c(f)("Pagina verwijderen")), 1))
      ], 64)) : T("", !0)
    ]));
  }
}, ik = { class: "od-fields" }, rk = ["max", "value"], lk = ["max", "value"], ck = {
  __name: "BendSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = V(() => n.single), a = V(() => Ja(n.page).get(o.value.id).bend);
    function s(i, r) {
      n.update(uc(n.page, Number(i), Number(r)));
    }
    return (i, r) => o.value.bendX == null ? (y(), Q(Xe, {
      key: 0,
      class: "od-alt",
      icon: c(Jm),
      name: c(f)("Buigpunt toevoegen"),
      caption: "",
      onClick: r[0] || (r[0] = (l) => s(a.value.x, a.value.y))
    }, null, 8, ["icon", "name"])) : (y(), $(X, { key: 1 }, [
      w("div", ik, [
        w("label", null, [
          ie(M(c(f)("Buigpunt X")), 1),
          w("input", {
            type: "number",
            min: "0",
            max: c(n).page.width,
            value: o.value.bendX,
            onChange: r[1] || (r[1] = (l) => s(l.target.value, o.value.bendY))
          }, null, 40, rk)
        ]),
        w("label", null, [
          ie(M(c(f)("Buigpunt Y")), 1),
          w("input", {
            type: "number",
            min: "0",
            max: c(n).page.height,
            value: o.value.bendY,
            onChange: r[2] || (r[2] = (l) => s(o.value.bendX, l.target.value))
          }, null, 40, lk)
        ])
      ]),
      P(Xe, {
        class: "od-alt",
        icon: c(qo),
        name: c(f)("Automatische route herstellen"),
        caption: "",
        onClick: r[3] || (r[3] = (l) => c(n).update(c(ci)))
      }, null, 8, ["icon", "name"])
    ], 64));
  }
}, uk = { class: "od-settings" }, dk = { class: "od-arrange" }, fk = {
  __name: "ArrangeTools",
  props: { total: { type: Number, required: !0 } },
  emits: ["arrange"],
  setup(e) {
    const t = [
      ["back", f("Naar achtergrond"), Y6, 1],
      ["front", f("Naar voorgrond"), $m, 1],
      ["horizontal", f("Horizontaal verdelen"), q5, 3],
      ["vertical", f("Verticaal verdelen"), nm, 3],
      ["left", f("Links uitlijnen"), G5, 2],
      ["center", f("Horizontaal centreren"), H5, 2],
      ["right", f("Rechts uitlijnen"), K5, 2],
      ["top", f("Boven uitlijnen"), lm, 2],
      ["middle", f("Verticaal centreren"), am, 2],
      ["bottom", f("Onder uitlijnen"), im, 2]
    ];
    return (n, o) => (y(), $("section", uk, [
      w("h4", null, M(c(f)("Schikken")), 1),
      w("div", dk, [
        (y(), $(X, null, ge(t, ([a, s, i, r]) => P(Xe, {
          key: a,
          icon: i,
          name: s,
          disabled: e.total < r,
          onClick: (l) => n.$emit("arrange", a)
        }, null, 8, ["icon", "name", "disabled", "onClick"])), 64))
      ])
    ]));
  }
}, hk = { class: "od-settings" }, pk = {
  key: 0,
  class: "od-row"
}, vk = { key: 3 }, mk = ["value", "readonly"], gk = { key: 4 }, yk = ["value", "readonly"], bk = { key: 5 }, wk = { class: "od-icon-picker" }, kk = ["value", "disabled"], xk = ["disabled"], $k = ["label"], Mk = ["value"], Ck = ["value", "disabled", "onChange"], Sk = ["value", "disabled"], zk = { class: "od-fields" }, _k = ["value", "disabled"], Ek = { value: "orthogonal" }, Ok = { value: "straight" }, jk = ["value", "disabled"], Ak = { value: "end" }, Lk = { value: "both" }, Tk = { value: "none" }, Pk = { key: 7 }, Dk = ["value", "disabled"], Ik = ["value"], Rk = {
  key: 0,
  class: "od-settings"
}, Nk = { class: "od-palette" }, Bk = ["aria-label", "aria-pressed", "onClick"], Vk = { class: "od-fields" }, qk = ["value"], Fk = { class: "od-colors" }, Hk = ["value", "onInput"], Uk = { class: "od-fields" }, Kk = ["value"], Wk = ["aria-pressed"], Gk = {
  key: 1,
  class: "od-settings"
}, Xk = { class: "od-fields" }, Zk = ["value", "min", "readonly", "onChange"], Yk = {
  __name: "ItemSettings",
  props: { editor: { type: Object, required: !0 } },
  setup(e) {
    const n = e.editor, o = V(() => n.selected[0]), a = V(() => n.selected.filter((v) => v.type)), s = V(() => a.value.length === n.selected.length), i = [
      ["x", f("X-positie")],
      ["y", f("Y-positie")],
      ["w", f("Breedte")],
      ["h", f("Hoogte")]
    ], r = [
      ["from", f("Van"), "to"],
      ["to", f("Naar"), "from"]
    ], l = [
      ["fill", f("Vulling")],
      ["stroke", f("Lijn")],
      ["color", f("Tekstkleur")]
    ];
    function d(v) {
      n.update(
        { detail: va(v.target.value).slice(0, 120).toWellFormed() },
        n.selection,
        "detail-" + o.value.id
      );
    }
    function u(v) {
      const g = v.target.value, b = { type: g, icon: "", detail: "", ...$2(g) };
      co(g) && (b.icon = o.value.icon || "server", g === "system" && (b.detail = o.value.detail)), n.update(b);
    }
    function h(v) {
      const g = v.target.value, b = { icon: g };
      o.value.label === pt.get(o.value.icon)?.name && g && (b.label = pt.get(g).name), n.update(b);
    }
    function p(v, g, b, x) {
      const k = qe(Math.round(Number(v.target.value)), b, x);
      k !== o.value[g] && n.update({ [g]: k }), v.target.value = o.value[g];
    }
    function m(v, g) {
      n.update({ [g]: v.target.value }, n.selection, "color-" + g);
    }
    return (v, g) => (y(), $(X, null, [
      w("section", hk, [
        c(n).editable ? (y(), $("div", pk, [
          P(Xe, {
            icon: c(Cs),
            name: c(f)("Dupliceren"),
            disabled: !a.value.length,
            caption: "",
            onClick: g[0] || (g[0] = (b) => c(n).paste(!0))
          }, null, 8, ["icon", "name", "disabled"]),
          P(Xe, {
            icon: c(fa),
            name: c(f)("Verwijderen"),
            class: "od-danger",
            caption: "",
            onClick: g[1] || (g[1] = (b) => c(n).remove())
          }, null, 8, ["icon", "name"])
        ])) : T("", !0),
        a.value.length >= 2 && c(n).editable ? (y(), Q(Xe, {
          key: 1,
          icon: c(ar),
          name: c(f)("Selectie omkaderen"),
          caption: "",
          class: "od-alt",
          onClick: g[2] || (g[2] = (b) => c(n).frame())
        }, null, 8, ["icon", "name"])) : T("", !0),
        c(n).single && c(Ft)(o.value) ? (y(), Q(Xe, {
          key: 2,
          icon: c(df),
          name: c(f)("Inhoud selecteren"),
          caption: "",
          class: "od-alt",
          disabled: !c(Xu)(c(n).page, o.value).length,
          onClick: g[3] || (g[3] = (b) => c(n).select(c(Xu)(c(n).page, o.value)))
        }, null, 8, ["icon", "name", "disabled"])) : T("", !0),
        c(n).single ? (y(), $("label", vk, [
          ie(M(c(f)("Label")) + " ", 1),
          w("textarea", {
            maxlength: "1024",
            rows: "2",
            value: o.value.label,
            readonly: !c(n).editable,
            onInput: g[4] || (g[4] = (b) => c(n).label(o.value, b.target.value))
          }, null, 40, mk)
        ])) : T("", !0),
        c(n).single && c(pa)(o.value.type) ? (y(), $("label", gk, [
          ie(M(c(f)("Ondertitel")) + " ", 1),
          w("input", {
            type: "text",
            maxlength: "120",
            value: o.value.detail,
            readonly: !c(n).editable,
            onInput: d
          }, null, 40, yk)
        ])) : T("", !0),
        c(n).single && c(co)(o.value.type) ? (y(), $("label", bk, [
          ie(M(c(f)("Icoon")) + " ", 1),
          w("span", wk, [
            o.value.icon ? (y(), Q(Xi, {
              key: 0,
              name: o.value.icon,
              size: 34
            }, null, 8, ["name"])) : T("", !0),
            w("select", {
              value: o.value.icon,
              disabled: !c(n).editable,
              onChange: h
            }, [
              w("option", {
                value: "",
                disabled: o.value.type === "symbol"
              }, M(c(f)("Geen")), 9, xk),
              (y(!0), $(X, null, ge(c(hi), (b) => (y(), $("optgroup", {
                key: b.name,
                label: b.name
              }, [
                (y(!0), $(X, null, ge(b.items, (x) => (y(), $("option", {
                  key: x.id,
                  value: x.id
                }, M(x.name), 9, Mk))), 128))
              ], 8, $k))), 128))
            ], 40, kk)
          ])
        ])) : T("", !0),
        c(n).single && !o.value.type ? (y(), $(X, { key: 6 }, [
          (y(), $(X, null, ge(r, ([b, x, k]) => w("label", { key: b }, [
            ie(M(x) + " ", 1),
            w("select", {
              value: o.value[b],
              disabled: !c(n).editable,
              onChange: (C) => c(n).update({ [b]: C.target.value })
            }, [
              (y(!0), $(X, null, ge(c(n).page.shapes, (C) => (y(), $("option", {
                key: C.id,
                value: C.id,
                disabled: C.id === o.value[k]
              }, M(C.label || c(It).get(C.type).name) + " · " + M(C.id), 9, Sk))), 128))
            ], 40, Ck)
          ])), 64)),
          w("div", zk, [
            w("label", null, [
              ie(M(c(f)("Route")) + " ", 1),
              w("select", {
                value: o.value.route,
                disabled: !c(n).editable,
                onChange: g[5] || (g[5] = (b) => c(n).update({ route: b.target.value }))
              }, [
                w("option", Ek, M(c(f)("Haaks")), 1),
                w("option", Ok, M(c(f)("Recht")), 1)
              ], 40, _k)
            ]),
            w("label", null, [
              ie(M(c(f)("Pijlen")) + " ", 1),
              w("select", {
                value: o.value.arrows,
                disabled: !c(n).editable,
                onChange: g[6] || (g[6] = (b) => c(n).update({ arrows: b.target.value }))
              }, [
                w("option", Ak, M(c(f)("Einde")), 1),
                w("option", Lk, M(c(f)("Beide")), 1),
                w("option", Tk, M(c(f)("Geen")), 1)
              ], 40, jk)
            ])
          ]),
          c(n).editable ? (y(), Q(ck, {
            key: 0,
            editor: c(n)
          }, null, 8, ["editor"])) : T("", !0)
        ], 64)) : T("", !0),
        c(n).single && o.value.type ? (y(), $("label", Pk, [
          ie(M(c(f)("Vorm")) + " ", 1),
          w("select", {
            value: o.value.type,
            disabled: !c(n).editable,
            onChange: u
          }, [
            (y(!0), $(X, null, ge(c(h2), (b) => (y(), $("option", {
              key: b.type,
              value: b.type
            }, M(b.name), 9, Ik))), 128))
          ], 40, Dk)
        ])) : T("", !0)
      ]),
      c(n).editable ? (y(), $("section", Rk, [
        w("h4", null, M(c(f)("Opmaak")), 1),
        s.value ? (y(), $(X, { key: 0 }, [
          w("div", Nk, [
            (y(!0), $(X, null, ge(c(p2), ([b, x], k) => (y(), $("button", {
              key: b,
              "aria-label": c(f)("Kleurenschema {number}", { number: k + 1 }),
              "aria-pressed": o.value.fill === b && o.value.stroke === x,
              onClick: (C) => c(n).update(c(Wo)(k))
            }, [
              w("span", {
                style: Pe({ background: b, borderColor: x })
              }, null, 4)
            ], 8, Bk))), 128))
          ]),
          w("div", Vk, [
            w("label", null, [
              ie(M(c(f)("Tekstgrootte")), 1),
              w("input", {
                type: "number",
                min: "8",
                max: "48",
                value: o.value.fontSize,
                onChange: g[7] || (g[7] = (b) => p(b, "fontSize", 8, 48))
              }, null, 40, qk)
            ]),
            P(Xe, {
              icon: c(ef),
              name: c(f)("Vet"),
              "aria-pressed": o.value.bold,
              onClick: g[8] || (g[8] = (b) => c(n).update({ bold: !o.value.bold }))
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 64)) : T("", !0),
        w("div", Fk, [
          (y(!0), $(X, null, ge(s.value ? l : [l[1]], ([b, x]) => (y(), $("label", { key: b }, [
            w("input", {
              type: "color",
              value: o.value[b] === "none" ? "#ffffff" : o.value[b],
              onInput: (k) => m(k, b)
            }, null, 40, Hk),
            ie(" " + M(x), 1)
          ]))), 128))
        ]),
        w("div", Uk, [
          w("label", null, [
            ie(M(c(f)("Lijndikte")), 1),
            w("input", {
              type: "number",
              min: "1",
              max: "8",
              value: o.value.strokeWidth,
              onChange: g[9] || (g[9] = (b) => p(b, "strokeWidth", 1, 8))
            }, null, 40, Kk)
          ]),
          w("button", {
            class: "od-alt",
            "aria-pressed": o.value.dashed,
            onClick: g[10] || (g[10] = (b) => c(n).update({ dashed: !o.value.dashed }))
          }, M(c(f)("Gestreept")), 9, Wk)
        ])
      ])) : T("", !0),
      c(n).single && o.value.type ? (y(), $("section", Gk, [
        w("h4", null, M(c(f)("Positie en grootte")), 1),
        w("div", Xk, [
          (y(), $(X, null, ge(i, ([b, x]) => w("label", { key: b }, [
            ie(M(x) + " ", 1),
            w("input", {
              type: "number",
              value: o.value[b],
              min: ["x", "y"].includes(b) ? 0 : c(Rn),
              readonly: !c(n).editable,
              onChange: (k) => p(k, b, 0, 12e3)
            }, null, 40, Zk)
          ])), 64))
        ])
      ])) : T("", !0),
      a.value.length && c(n).editable ? (y(), Q(fk, {
        key: 2,
        total: a.value.length,
        onArrange: c(n).arrange
      }, null, 8, ["total", "onArrange"])) : T("", !0)
    ], 64));
  }
}, Jk = ["aria-label"], Qk = { class: "od-pane-head" }, ex = ["aria-label"], tx = { class: "od-settings" }, nx = {
  key: 0,
  class: "od-hint"
}, ox = {
  key: 0,
  class: "od-search"
}, ax = ["placeholder", "aria-label"], sx = { class: "od-objects" }, ix = ["title", "aria-pressed", "onClick"], rx = { key: 2 }, lx = {
  __name: "InspectorPanel",
  props: { editor: { type: Object, required: !0 } },
  emits: ["close"],
  setup(e) {
    const n = e.editor, o = /* @__PURE__ */ F(""), a = V(() => o.value.trim().toLocaleLowerCase()), s = V(() => n.single ? n.single.type ? It.get(n.single.type).name : f("Verbinding") : n.selection.length ? f("{number} geselecteerd", { number: n.selection.length }) : f("Pagina")), i = (d) => d.label || It.get(d.type).name, r = V(() => {
      const { shapes: d, connectors: u } = n.page, h = new Map(d.map((k) => [k.id, k])), { roots: p, children: m } = hc(d), v = [];
      function g(k, C, S = i(k), z = 0) {
        const O = [S, k.id, k.detail, k.icon, pt.get(k.icon)?.name].join(" ").toLocaleLowerCase();
        (!a.value || O.includes(a.value)) && v.push({ item: k, display: S, kind: C, depth: z });
      }
      function b(k, C = 0) {
        const S = k.type === "heading" ? "heading" : Ft(k) ? "container" : "node";
        g(k, S, i(k), C);
        for (const z of m.get(k.id) || []) b(z, C + 1);
      }
      for (const k of p) b(k);
      const x = (k) => i(h.get(k));
      for (const k of u) g(k, "connector", z2(k, x));
      return v;
    });
    function l(d, u) {
      $i(n, d.id, u.shiftKey || u.ctrlKey || u.metaKey), u.currentTarget.closest(".od-inspector")?.scrollTo({ top: 0 });
    }
    return (d, u) => (y(), $("aside", {
      class: "od-inspector od-pane",
      "aria-label": c(f)("Eigenschappen")
    }, [
      w("div", Qk, [
        w("h3", null, M(s.value), 1),
        w("button", {
          "aria-label": c(f)("Eigenschappen sluiten"),
          onClick: u[0] || (u[0] = (h) => d.$emit("close"))
        }, [
          P(c(af))
        ], 8, ex)
      ]),
      c(n).selection.length ? (y(), Q(Yk, {
        key: 1,
        editor: c(n)
      }, null, 8, ["editor"])) : (y(), Q(sk, {
        key: 0,
        editor: c(n)
      }, null, 8, ["editor"])),
      w("section", tx, [
        w("h4", null, M(c(f)("Objecten")), 1),
        c(n).page.shapes.length ? (y(), $(X, { key: 1 }, [
          c(n).page.shapes.length > 5 || o.value ? (y(), $("div", ox, [
            P(c(vo), {
              size: 15,
              "aria-hidden": "true"
            }),
            At(w("input", {
              "onUpdate:modelValue": u[1] || (u[1] = (h) => o.value = h),
              type: "search",
              placeholder: c(f)("Object zoeken"),
              "aria-label": c(f)("Object zoeken")
            }, null, 8, ax), [
              [fn, o.value]
            ])
          ])) : T("", !0),
          w("div", sx, [
            (y(!0), $(X, null, ge(r.value, ({ item: h, display: p, kind: m, depth: v }) => (y(), $("button", {
              key: h.id,
              class: Ue("od-" + m),
              style: Pe({ paddingInlineStart: 4 + Math.min(3, v) * 14 + "px" }),
              title: p + " · " + h.id,
              "aria-pressed": c(n).selection.includes(h.id),
              onClick: (g) => l(h, g)
            }, [
              h.icon ? (y(), Q(Xi, {
                key: 0,
                size: 20,
                name: h.icon
              }, null, 8, ["name"])) : (y(), Q(xt(m === "heading" ? c(Zg) : h.type ? c(ba) : c(mf)), {
                key: 1,
                size: 16,
                color: h.stroke === "none" ? "currentColor" : h.stroke
              }, null, 8, ["color"])),
              w("span", null, M(p), 1),
              h.detail ? (y(), $("small", rx, M(h.detail), 1)) : T("", !0)
            ], 14, ix))), 128))
          ])
        ], 64)) : (y(), $("p", nx, M(c(f)("Kies een vorm of sleep deze naar het canvas.")), 1))
      ])
    ], 8, Jk));
  }
};
function cx(e) {
  const [t, n] = e;
  return {
    clientX: (t.clientX + n.clientX) / 2,
    clientY: (t.clientY + n.clientY) / 2,
    distance: Math.max(1, Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY))
  };
}
function ux(e, t, n) {
  const o = /* @__PURE__ */ F(0), a = /* @__PURE__ */ F(0), s = /* @__PURE__ */ F(null), i = V(
    () => Math.min((o.value - 48) / e.page.width, (a.value - 48) / e.page.height)
  ), r = V(() => s.value || qe(i.value, 0.02, 1.3)), l = V(() => s.value == null), d = () => s.value = null;
  function u() {
    const { left: k, top: C, width: S, height: z } = n.value.getBoundingClientRect();
    return Ha(t.value, k + S / 2, C + z / 2);
  }
  async function h(k, C) {
    if (await ot(), !t.value) return;
    const S = C ? Ha(t.value, C.clientX, C.clientY) : u();
    n.value.scrollBy((k.x - S.x) * r.value, (k.y - S.y) * r.value);
  }
  function p(k, C, S = C) {
    const z = C ? Ha(t.value, C.clientX, C.clientY) : u();
    return s.value = qe(r.value * k, 0.02, 4), h(z, S);
  }
  function m() {
    const k = Vo(e.selected.filter((S) => S.type));
    if (!k) return;
    const C = Math.min(96, o.value * 0.2, a.value * 0.2);
    return s.value = qe(Math.min((o.value - C) / k.w, (a.value - C) / k.h), 0.02, 2), h(ft(k));
  }
  function v(k) {
    !k.ctrlKey && !k.metaKey || (k.preventDefault(), p(k.deltaY > 0 ? 0.9 : 1 / 0.9, k));
  }
  let g;
  function b(k, C) {
    if (k.touches.length !== 2) {
      g = null;
      return;
    }
    k.cancelable && k.preventDefault(), g || C();
    const S = cx(k.touches);
    g && p(S.distance / g.distance, g, S), g = S;
  }
  let x;
  return rt(() => {
    x = new ResizeObserver(([k]) => {
      o.value = k.contentRect.width, a.value = k.contentRect.height;
    }), x.observe(n.value);
  }), et(() => x?.disconnect()), we(() => e.page.id, d), { zoom: r, fitted: l, fit: d, zoomBy: p, zoomSelection: m, center: u, wheel: v, pinch: b };
}
const dx = { class: "od-desk" }, fx = { class: "od-paper" }, hx = ["width", "height", "viewBox", "aria-label", "aria-describedby"], px = ["id"], vx = ["fill"], mx = ["data-candidate", "x", "y", "width", "height", "rx"], gx = ["x", "y", "width", "height", "stroke-width"], yx = { key: 2 }, bx = ["data-handle", "transform"], wx = ["x", "y", "width", "height", "rx", "stroke-width"], kx = ["transform", "data-origin"], xx = ["transform", "data-bend", "data-x", "data-y"], $x = ["d"], Mx = ["transform"], Cx = ["stroke-width"], Sx = ["x", "y", "width", "height"], zx = ["x1", "x2", "y1", "y2"], _x = ["d"], Ex = ["d"], Ox = ["aria-label", "value"], jx = ["id"], Ax = {
  __name: "DiagramCanvas",
  props: { editor: { type: Object, required: !0 } },
  setup(e, { expose: t }) {
    const o = e.editor, a = ec(), s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(null), {
      zoom: d,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: m,
      pinch: v,
      center: g,
      wheel: b
    } = ux(o, s, i), { scene: x, area: k, guides: C, line: S, panning: z, start: O, progress: A, end: q, cancel: R, pending: B } = Ew(o, s, i), W = /* @__PURE__ */ Le(null);
    we([() => o.tool, () => o.selection, () => o.editable, B], () => {
      W.value = null, !o.editable && o.tool === "connect" && (o.tool = "select");
    });
    function J(te) {
      if (B.value) return;
      const D = jw(o, te, W.value);
      D && (o.tool === "connect" ? W.value = D : o.select([D.id]), s.value.querySelector('[data-item="' + CSS.escape(D.id) + '"]')?.scrollIntoView({ block: "nearest", inline: "nearest" }));
    }
    function ue() {
      W.value ? $i(o, W.value.id) : J(1);
    }
    const se = V(() => !!(l.value || B.value)), oe = V(() => {
      const te = new Set(o.selection);
      return x.value.shapes.filter((D) => te.has(D.id));
    }), L = V(() => o.editable && o.single?.type && oe.value[0]), E = V(() => Math.min(3, 1 / d.value)), I = V(() => {
      const te = L.value, D = te.x + te.w, ae = (x.value.width - D) * d.value < 40 && te.x * d.value >= 40;
      return "translate(" + (ae ? te.x - 27 / d.value : D + 27 / d.value) + " " + ft(te).y + ") scale(" + (ae ? -1 : 1) / d.value + " " + 1 / d.value + ")";
    }), U = V(() => {
      if (!o.editable || o.tool !== "select" || !o.single || o.single.type) return null;
      const te = x.value.connectors.find((Oe) => Oe.id === o.single.id);
      if (!te) return null;
      const D = Ja(x.value).get(te.id).bend, ae = te.label ? Math.min(22, D.y / E.value - 8) : 0;
      return { ...D, offset: ae };
    }), re = V(() => {
      const te = o.single, D = te.type ? ft(te) : Ja(x.value).get(te.id).label;
      return {
        left: D.x * d.value + "px",
        top: D.y * d.value + "px",
        width: Math.max(172, Math.min(320, (te.w || 180) * d.value)) + "px"
      };
    });
    function ee() {
      s.value?.focus({ preventScroll: !0 });
    }
    async function ce() {
      !o.editable || !o.single || (l.value = { id: o.single.id, value: o.single.label }, await ot(), r.value?.select());
    }
    function pe(te = !1) {
      l.value && (te && o.single?.id === l.value.id && o.label(o.single, l.value.value), l.value = null, ee());
    }
    function Ce(te) {
      te.shiftKey || te.isComposing || (te.preventDefault(), pe());
    }
    function he(te) {
      const D = document.elementFromPoint(te.clientX, te.clientY)?.closest("[data-item],[data-bend]");
      !D || !s.value.contains(D) || !o.editable || (o.select([D.dataset.item || D.dataset.bend]), ce());
    }
    function G(te) {
      const [D, ae] = te.dataTransfer.getData(Rf).split(":");
      if (ae && (!co(D) || !pt.has(ae))) return;
      const Oe = ae ? { icon: ae, label: pt.get(ae).name } : {};
      Ow(o, s.value, te, It.get(D), Oe);
    }
    return we(
      () => [o.single?.id, o.editable],
      () => {
        (!o.editable || l.value?.id !== o.single?.id) && (l.value = null);
      }
    ), t({
      busy: se,
      center: g,
      zoom: d,
      fitted: u,
      fit: h,
      zoomBy: p,
      zoomSelection: m,
      focus: ee,
      edit: ce,
      cancel: R,
      candidate: W,
      browse: J,
      confirmShape: ue
    }), (te, D) => (y(), $("div", {
      ref_key: "viewport",
      ref: i,
      class: "od-viewport",
      onWheel: D[9] || (D[9] = (...ae) => c(b) && c(b)(...ae)),
      onTouchstart: D[10] || (D[10] = (ae) => c(v)(ae, c(R))),
      onTouchmove: D[11] || (D[11] = (ae) => c(v)(ae, c(R))),
      onTouchend: D[12] || (D[12] = (ae) => c(v)(ae, c(R))),
      onTouchcancel: D[13] || (D[13] = (ae) => c(v)(ae, c(R)))
    }, [
      w("div", dx, [
        w("div", fx, [
          (y(), $("svg", {
            ref_key: "svg",
            ref: s,
            class: Ue(["od-sheet", ["od-tool-" + c(o).tool, { "od-panning": c(z) }]]),
            width: c(x).width * c(d),
            height: c(x).height * c(d),
            viewBox: "0 0 " + c(x).width + " " + c(x).height,
            tabindex: "0",
            role: "application",
            "aria-label": c(f)("Diagramcanvas"),
            "aria-describedby": c(a) + "-hint",
            onPointerdown: D[0] || (D[0] = (...ae) => c(O) && c(O)(...ae)),
            onPointermove: D[1] || (D[1] = (...ae) => c(A) && c(A)(...ae)),
            onPointerup: D[2] || (D[2] = (...ae) => c(q) && c(q)(...ae)),
            onPointercancel: D[3] || (D[3] = (...ae) => c(R) && c(R)(...ae)),
            onLostpointercapture: D[4] || (D[4] = (...ae) => c(R) && c(R)(...ae)),
            onDblclick: he,
            onDragover: D[5] || (D[5] = Re(() => {
            }, ["prevent"])),
            onDrop: Re(G, ["prevent"])
          }, [
            w("defs", null, [
              w("pattern", {
                id: c(a) + "-dots",
                width: "20",
                height: "20",
                patternUnits: "userSpaceOnUse"
              }, [...D[14] || (D[14] = [
                w("circle", {
                  cx: "1",
                  cy: "1",
                  r: "1",
                  fill: "#c5d0df"
                }, null, -1)
              ])], 8, px)
            ]),
            c(o).grid && c(d) > 0.28 ? (y(), $("rect", {
              key: 0,
              width: "100%",
              height: "100%",
              fill: "url(#" + c(a) + "-dots)"
            }, null, 8, vx)) : T("", !0),
            P(Zi, {
              page: c(x),
              selection: c(o).selection,
              interactive: ""
            }, null, 8, ["page", "selection"]),
            W.value ? (y(), $("rect", {
              key: 1,
              "data-candidate": W.value.id,
              x: W.value.x - 4 / c(d),
              y: W.value.y - 4 / c(d),
              width: W.value.w + 8 / c(d),
              height: W.value.h + 8 / c(d),
              rx: 5 / c(d),
              "pointer-events": "none",
              fill: "none",
              stroke: "#7534b9",
              "stroke-width": "2.5",
              "stroke-dasharray": "6 3",
              "vector-effect": "non-scaling-stroke"
            }, null, 8, mx)) : T("", !0),
            (y(!0), $(X, null, ge(oe.value, (ae) => (y(), $("g", {
              key: ae.id,
              "pointer-events": "none"
            }, [
              w("rect", {
                x: ae.x - 2,
                y: ae.y - 2,
                width: ae.w + 4,
                height: ae.h + 4,
                fill: "none",
                stroke: "#1468d7",
                "stroke-width": 1.7 * E.value
              }, null, 8, gx)
            ]))), 128)),
            L.value && c(o).tool === "select" ? (y(), $("g", yx, [
              (y(!0), $(X, null, ge(c(P3), (ae) => (y(), $("g", {
                key: ae,
                "data-handle": ae,
                style: Pe({ cursor: ae + "-resize" }),
                transform: "translate(" + c(dl)(L.value, ae).x + " " + c(dl)(L.value, ae).y + ")"
              }, [
                w("rect", zo({ ref_for: !0 }, c(zw)(L.value, ae, c(d)), { fill: "transparent" }), null, 16),
                w("rect", {
                  x: -5 * E.value,
                  y: -5 * E.value,
                  width: 10 * E.value,
                  height: 10 * E.value,
                  rx: 2 * E.value,
                  fill: "#fff",
                  stroke: "#1468d7",
                  "stroke-width": 1.5 * E.value,
                  "pointer-events": "none"
                }, null, 8, wx)
              ], 12, bx))), 128)),
              w("g", {
                transform: I.value,
                "data-origin": L.value.id,
                style: { cursor: "crosshair" }
              }, [
                w("title", null, M(c(f)("Sleep naar een andere vorm om te verbinden")), 1),
                D[15] || (D[15] = w("circle", {
                  r: "13",
                  fill: "transparent"
                }, null, -1)),
                D[16] || (D[16] = w("circle", {
                  r: "10",
                  fill: "#145fc3"
                }, null, -1)),
                D[17] || (D[17] = w("path", {
                  d: "M-5 0H5 M1 -4L5 0L1 4",
                  stroke: "#fff",
                  "stroke-width": "1.8",
                  fill: "none",
                  "stroke-linecap": "round"
                }, null, -1))
              ], 8, kx)
            ])) : T("", !0),
            U.value ? (y(), $("g", {
              key: 3,
              transform: "translate(" + U.value.x + " " + U.value.y + ") scale(" + E.value + ")",
              "data-bend": c(o).single.id,
              "data-x": U.value.x,
              "data-y": U.value.y,
              style: { cursor: "move" }
            }, [
              w("title", null, M(c(f)("Sleep om de route aan te passen")), 1),
              U.value.offset ? (y(), $("path", {
                key: 0,
                d: "M0 -7V" + -U.value.offset,
                stroke: "#1468d7",
                "stroke-width": "1.5"
              }, null, 8, $x)) : T("", !0),
              w("g", {
                transform: "translate(0 " + -U.value.offset + ")"
              }, [...D[18] || (D[18] = [
                w("circle", {
                  r: "13",
                  fill: "transparent"
                }, null, -1),
                w("path", {
                  d: "M0 -7L7 0 0 7 -7 0Z",
                  fill: "#1468d7",
                  stroke: "#ffffff",
                  "stroke-width": "1.5"
                }, null, -1)
              ])], 8, Mx)
            ], 8, xx)) : T("", !0),
            w("g", {
              fill: "none",
              stroke: "#1164c6",
              "stroke-width": 1.5 * E.value,
              "pointer-events": "none"
            }, [
              c(k) ? (y(), $("rect", {
                key: 0,
                x: c(k).x,
                y: c(k).y,
                width: c(k).w,
                height: c(k).h,
                fill: "#176ad622",
                "stroke-dasharray": "5 3"
              }, null, 8, Sx)) : T("", !0),
              c(S) ? (y(), $("line", {
                key: 1,
                x1: c(S).start.x,
                x2: c(S).end.x,
                y1: c(S).start.y,
                y2: c(S).end.y,
                "stroke-dasharray": "5 3"
              }, null, 8, zx)) : T("", !0),
              c(C).x != null ? (y(), $("path", {
                key: 2,
                d: "M" + c(C).x + " 0V" + c(x).height,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, _x)) : T("", !0),
              c(C).y != null ? (y(), $("path", {
                key: 3,
                d: "M0 " + c(C).y + "H" + c(x).width,
                stroke: "#b54696",
                "stroke-dasharray": "4 4"
              }, null, 8, Ex)) : T("", !0)
            ], 8, Cx)
          ], 42, hx)),
          l.value && c(o).single ? (y(), $("textarea", {
            key: 0,
            ref_key: "input",
            ref: r,
            class: "od-edit-label",
            style: Pe(re.value),
            "aria-label": c(f)("Tekst bewerken"),
            maxlength: "1024",
            rows: "3",
            value: c(o).single.label,
            onInput: D[6] || (D[6] = (ae) => c(o).label(c(o).single, ae.target.value)),
            onBlur: D[7] || (D[7] = (ae) => pe()),
            onKeydown: [
              zt(Ce, ["enter"]),
              D[8] || (D[8] = zt(Re((ae) => pe(!0), ["stop", "prevent"]), ["esc"]))
            ]
          }, null, 44, Ox)) : T("", !0),
          w("span", {
            id: c(a) + "-hint",
            class: "od-sr"
          }, [
            c(o).editable ? (y(), $(X, { key: 0 }, [
              ie(M(c(f)(
                "Gebruik [ en ] om objecten te kiezen, Enter om tekst te bewerken en de pijltjestoetsen om te verplaatsen."
              )) + " " + M(c(f)(
                "Druk op C om te verbinden. Kies een vorm met de pijltjestoetsen, bevestig met Enter of annuleer met Escape."
              )), 1)
            ], 64)) : (y(), $(X, { key: 1 }, [
              ie(M(c(f)("Gebruik [ en ] om objecten te kiezen.")), 1)
            ], 64))
          ], 8, jx)
        ])
      ])
    ], 544));
  }
}, Lx = { class: "od-picker-wrap" }, Tx = ["aria-label"], Px = { class: "od-row" }, Dx = { class: "od-template-grid" }, Ix = ["onClick"], Rx = {
  viewBox: "0 0 1200 740",
  "aria-hidden": "true"
}, Nx = {
  __name: "TemplatePicker",
  emits: ["choose", "dismiss"],
  setup(e) {
    const t = v2.map((n) => ({ ...n, page: mc(Hn(), n.id) }));
    return (n, o) => (y(), $("div", Lx, [
      w("section", {
        class: "od-picker",
        "aria-label": c(f)("Sjablonen")
      }, [
        w("div", Px, [
          w("h3", null, M(c(f)("Begin met een sjabloon")), 1),
          w("button", {
            class: "od-alt",
            onClick: o[0] || (o[0] = (a) => n.$emit("dismiss"))
          }, [
            P(c(Un), { size: 16 }),
            ie(M(c(f)("Leeg canvas")), 1)
          ])
        ]),
        w("div", Dx, [
          (y(!0), $(X, null, ge(c(t), (a) => (y(), $("button", {
            key: a.id,
            onClick: (s) => n.$emit("choose", a.id)
          }, [
            (y(), $("svg", Rx, [
              P(Zi, {
                page: a.page
              }, null, 8, ["page"])
            ])),
            w("span", null, M(a.name), 1)
          ], 8, Ix))), 128))
        ])
      ], 8, Tx)
    ]));
  }
};
var Ge = Uint8Array, Gt = Uint16Array, Hc = Int32Array, fr = new Ge([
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
]), hr = new Ge([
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
]), Cl = new Ge([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Nf = function(e, t) {
  for (var n = new Gt(31), o = 0; o < 31; ++o)
    n[o] = t += 1 << e[o - 1];
  for (var a = new Hc(n[30]), o = 1; o < 30; ++o)
    for (var s = n[o]; s < n[o + 1]; ++s)
      a[s] = s - n[o] << 5 | o;
  return { b: n, r: a };
}, Bf = Nf(fr, 2), Vf = Bf.b, Sl = Bf.r;
Vf[28] = 258, Sl[258] = 28;
var qf = Nf(hr, 0), Bx = qf.b, _1 = qf.r, zl = new Gt(32768);
for (var nt = 0; nt < 32768; ++nt) {
  var Yn = (nt & 43690) >> 1 | (nt & 21845) << 1;
  Yn = (Yn & 52428) >> 2 | (Yn & 13107) << 2, Yn = (Yn & 61680) >> 4 | (Yn & 3855) << 4, zl[nt] = ((Yn & 65280) >> 8 | (Yn & 255) << 8) >> 1;
}
var kn = (function(e, t, n) {
  for (var o = e.length, a = 0, s = new Gt(t); a < o; ++a)
    e[a] && ++s[e[a] - 1];
  var i = new Gt(t);
  for (a = 1; a < t; ++a)
    i[a] = i[a - 1] + s[a - 1] << 1;
  var r;
  if (n) {
    r = new Gt(1 << t);
    var l = 15 - t;
    for (a = 0; a < o; ++a)
      if (e[a])
        for (var d = a << 4 | e[a], u = t - e[a], h = i[e[a] - 1]++ << u, p = h | (1 << u) - 1; h <= p; ++h)
          r[zl[h] >> l] = d;
  } else
    for (r = new Gt(o), a = 0; a < o; ++a)
      e[a] && (r[a] = zl[i[e[a] - 1]++] >> 15 - e[a]);
  return r;
}), ho = new Ge(288);
for (var nt = 0; nt < 144; ++nt)
  ho[nt] = 8;
for (var nt = 144; nt < 256; ++nt)
  ho[nt] = 9;
for (var nt = 256; nt < 280; ++nt)
  ho[nt] = 7;
for (var nt = 280; nt < 288; ++nt)
  ho[nt] = 8;
var ss = new Ge(32);
for (var nt = 0; nt < 32; ++nt)
  ss[nt] = 5;
var Vx = /* @__PURE__ */ kn(ho, 9, 0), qx = /* @__PURE__ */ kn(ho, 9, 1), Fx = /* @__PURE__ */ kn(ss, 5, 0), Hx = /* @__PURE__ */ kn(ss, 5, 1), qr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, nn = function(e, t, n) {
  var o = t / 8 | 0;
  return (e[o] | e[o + 1] << 8) >> (t & 7) & n;
}, Fr = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, Uc = function(e) {
  return (e + 7) / 8 | 0;
}, Ro = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new Ge(e.subarray(t, n));
}, Ux = [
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
], tt = function(e, t, n) {
  var o = new Error(t || Ux[e]);
  if (o.code = e, Error.captureStackTrace && Error.captureStackTrace(o, tt), !n)
    throw o;
  return o;
}, Ff = function(e, t, n, o) {
  var a = e.length, s = o ? o.length : 0, i = a * 8, r = !n, l = t.i, d = r || l != 2, u = t.f || 0, h = t.p || 0, p = t.b || 0, m = t.l, v = t.d, g = t.m, b = t.n;
  if (!a || u && !m)
    return r ? new Ge(0) : n.subarray(0, t.b || 0);
  r && (n = new Ge(a * 3));
  var x = function(_) {
    var j = n.length;
    if (_ > j) {
      var N = new Ge(Math.max(j * 2, _));
      N.set(n), n = N;
    }
  };
  do {
    if (!m) {
      u = nn(e, h, 1);
      var k = nn(e, h + 1, 3);
      if (h += 3, k)
        if (k == 1)
          m = qx, v = Hx, g = 9, b = 5;
        else if (k == 2) {
          var O = nn(e, h, 31) + 257, A = nn(e, h + 10, 15) + 4, q = O + nn(e, h + 5, 31) + 1;
          h += 14;
          for (var R = new Ge(q), B = new Ge(19), W = 0; W < A; ++W)
            B[Cl[W]] = nn(e, h + W * 3, 7);
          h += A * 3;
          for (var J = qr(B), ue = (1 << J) - 1, se = kn(B, J, 1), W = 0; W < q; ) {
            var oe = se[nn(e, h, ue)];
            h += oe & 15;
            var C = oe >> 4;
            if (C < 16)
              R[W++] = C;
            else {
              var L = 0, E = 0;
              for (C == 16 ? (E = 3 + nn(e, h, 3), h += 2, L = R[W - 1]) : C == 17 ? (E = 3 + nn(e, h, 7), h += 3) : C == 18 && (E = 11 + nn(e, h, 127), h += 7); E--; )
                R[W++] = L;
            }
          }
          var I = R.subarray(0, O), U = R.subarray(O);
          g = qr(I), b = qr(U), m = kn(I, g, 1), v = kn(U, b, 1);
        } else
          tt(1);
      else {
        var C = Uc(h) + 4, S = e[C - 4] | e[C - 3] << 8, z = C + S;
        if (z > a) {
          l && tt(0);
          break;
        }
        d && x(p + S), n.set(e.subarray(C, Math.min(z, C + n.length - p)), p), t.b = p += S, t.p = h = z * 8, t.f = u;
        continue;
      }
      if (h > i) {
        l && tt(0);
        break;
      }
    }
    d && x(p + 131072);
    for (var re = (1 << g) - 1, ee = (1 << b) - 1, ce = h; ; ce = h) {
      var L = m[Fr(e, h) & re], pe = L >> 4;
      if (h += L & 15, h > i) {
        l && tt(0);
        break;
      }
      if (L || tt(2), pe < 256)
        n[p++] = pe;
      else if (pe == 256) {
        ce = h, m = null;
        break;
      } else {
        var Ce = pe - 254;
        if (pe > 264) {
          var W = pe - 257, he = fr[W];
          Ce = nn(e, h, (1 << he) - 1) + Vf[W], h += he;
        }
        var G = v[Fr(e, h) & ee], te = G >> 4;
        G || tt(3), h += G & 15;
        var U = Bx[te];
        if (te > 3) {
          var he = hr[te];
          U += Fr(e, h) & (1 << he) - 1, h += he;
        }
        if (h > i) {
          l && tt(0);
          break;
        }
        d && x(p + 131072);
        var D = p + Ce;
        if (p < U) {
          var ae = s - U, Oe = Math.min(U, D);
          for (ae + p < 0 && tt(3); p < Oe; ++p)
            n[p] = o[ae + p];
        }
        for (; p < D; ++p)
          n[p] = n[p - U];
      }
    }
    t.l = m, t.p = ce, t.b = p, t.f = u, m && (u = 1, t.m = g, t.d = v, t.n = b);
  } while (!u && (d || p < n.length));
  return p != n.length && r ? Ro(n, 0, p) : n.subarray(0, p);
}, jn = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8;
}, _a = function(e, t, n) {
  n <<= t & 7;
  var o = t / 8 | 0;
  e[o] |= n, e[o + 1] |= n >> 8, e[o + 2] |= n >> 16;
}, Hr = function(e, t) {
  for (var n = [], o = 0; o < e.length; ++o)
    e[o] && n.push({ s: o, f: e[o] });
  var a = n.length, s = n.slice();
  if (a <= 1) {
    var i = a && n[0].s, r = new Ge(i + 1);
    return r[i] = 1, { t: r, l: 1 };
  }
  n.sort(function(O, A) {
    return O.f - A.f;
  }), n.push({ s: -1, f: 25001 });
  var l = n[0], d = n[1], u = 0, h = 1, p = 2;
  for (n[0] = { s: -1, f: l.f + d.f, l, r: d }; h != a - 1; )
    l = n[n[u].f < n[p].f ? u++ : p++], d = n[u != h && n[u].f < n[p].f ? u++ : p++], n[h++] = { s: -1, f: l.f + d.f, l, r: d };
  for (var m = s[0].s, o = 1; o < a; ++o)
    s[o].s > m && (m = s[o].s);
  var v = new Gt(m + 1), g = _l(n[h - 1], v, 0);
  if (g > t) {
    var o = 0, b = 0, x = g - t, k = 1 << x;
    for (s.sort(function(A, q) {
      return v[q.s] - v[A.s] || A.f - q.f;
    }); o < a; ++o) {
      var C = s[o].s;
      if (v[C] > t)
        b += k - (1 << g - v[C]), v[C] = t;
      else
        break;
    }
    for (b >>= x; b > 0; ) {
      var S = s[o].s;
      v[S] < t ? b -= 1 << t - v[S]++ - 1 : ++o;
    }
    for (; o >= 0 && b; --o) {
      var z = s[o].s;
      v[z] == t && (--v[z], ++b);
    }
    g = t;
  }
  return { t: new Ge(v), l: g };
}, _l = function(e, t, n) {
  return e.s == -1 ? Math.max(_l(e.l, t, n + 1), _l(e.r, t, n + 1)) : t[e.s] = n;
}, E1 = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new Gt(++t), o = 0, a = e[0], s = 1, i = function(l) {
    n[o++] = l;
  }, r = 1; r <= t; ++r)
    if (e[r] == a && r != t)
      ++s;
    else {
      if (!a && s > 2) {
        for (; s > 138; s -= 138)
          i(32754);
        s > 2 && (i(s > 10 ? s - 11 << 5 | 28690 : s - 3 << 5 | 12305), s = 0);
      } else if (s > 3) {
        for (i(a), --s; s > 6; s -= 6)
          i(8304);
        s > 2 && (i(s - 3 << 5 | 8208), s = 0);
      }
      for (; s--; )
        i(a);
      s = 1, a = e[r];
    }
  return { c: n.subarray(0, o), n: t };
}, Ea = function(e, t) {
  for (var n = 0, o = 0; o < t.length; ++o)
    n += e[o] * t[o];
  return n;
}, Hf = function(e, t, n) {
  var o = n.length, a = Uc(t + 2);
  e[a] = o, e[a + 1] = o >> 8, e[a + 2] = e[a] ^ 255, e[a + 3] = e[a + 1] ^ 255;
  for (var s = 0; s < o; ++s)
    e[a + s + 4] = n[s];
  return (a + 4 + o) * 8;
}, O1 = function(e, t, n, o, a, s, i, r, l, d, u) {
  jn(t, u++, n), ++a[256];
  for (var h = Hr(a, 15), p = h.t, m = h.l, v = Hr(s, 15), g = v.t, b = v.l, x = E1(p), k = x.c, C = x.n, S = E1(g), z = S.c, O = S.n, A = new Gt(19), q = 0; q < k.length; ++q)
    ++A[k[q] & 31];
  for (var q = 0; q < z.length; ++q)
    ++A[z[q] & 31];
  for (var R = Hr(A, 7), B = R.t, W = R.l, J = 19; J > 4 && !B[Cl[J - 1]]; --J)
    ;
  var ue = d + 5 << 3, se = Ea(a, ho) + Ea(s, ss) + i, oe = Ea(a, p) + Ea(s, g) + i + 14 + 3 * J + Ea(A, B) + 2 * A[16] + 3 * A[17] + 7 * A[18];
  if (l >= 0 && ue <= se && ue <= oe)
    return Hf(t, u, e.subarray(l, l + d));
  var L, E, I, U;
  if (jn(t, u, 1 + (oe < se)), u += 2, oe < se) {
    L = kn(p, m, 0), E = p, I = kn(g, b, 0), U = g;
    var re = kn(B, W, 0);
    jn(t, u, C - 257), jn(t, u + 5, O - 1), jn(t, u + 10, J - 4), u += 14;
    for (var q = 0; q < J; ++q)
      jn(t, u + 3 * q, B[Cl[q]]);
    u += 3 * J;
    for (var ee = [k, z], ce = 0; ce < 2; ++ce)
      for (var pe = ee[ce], q = 0; q < pe.length; ++q) {
        var Ce = pe[q] & 31;
        jn(t, u, re[Ce]), u += B[Ce], Ce > 15 && (jn(t, u, pe[q] >> 5 & 127), u += pe[q] >> 12);
      }
  } else
    L = Vx, E = ho, I = Fx, U = ss;
  for (var q = 0; q < r; ++q) {
    var he = o[q];
    if (he > 255) {
      var Ce = he >> 18 & 31;
      _a(t, u, L[Ce + 257]), u += E[Ce + 257], Ce > 7 && (jn(t, u, he >> 23 & 31), u += fr[Ce]);
      var G = he & 31;
      _a(t, u, I[G]), u += U[G], G > 3 && (_a(t, u, he >> 5 & 8191), u += hr[G]);
    } else
      _a(t, u, L[he]), u += E[he];
  }
  return _a(t, u, L[256]), u + E[256];
}, Kx = /* @__PURE__ */ new Hc([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Pa = /* @__PURE__ */ new Ge(0), Wx = function(e, t, n, o, a, s) {
  var i = s.z == null ? e.length : s.z, r = new Ge(o + i + 5 * (1 + Math.ceil(i / 7e3)) + a), l = r.subarray(o, r.length - a), d = s.l, u = (s.r || 0) & 7, h = s.w || 0;
  if (t) {
    u && (l[0] = s.r >> 3);
    for (var p = Kx[t - 1], m = p >> 13, v = p & 8191, g = (1 << n) - 1, b = s.p || new Gt(32768), x = s.h || new Gt(g + 1), k = Math.ceil(n / 3), C = 2 * k, S = function(H) {
      return (e[H] ^ e[H + 1] << k ^ e[H + 2] << C) & g;
    }, z = new Hc(25e3), O = new Gt(288), A = new Gt(32), q = 0, R = 0, B = s.i || 0, W = 0, J = h; B + 2 < i; ++B) {
      var ue = S(B), se = B & 32767, oe = x[ue];
      if (b[se] = oe, x[ue] = se, h <= B) {
        var L = i - B;
        if ((q > 7e3 || W > 24576) && (L > 423 || !d)) {
          u = O1(e, l, 0, z, O, A, R, W, J, B - J, u), W = q = R = 0, J = B;
          for (var E = 0; E < 286; ++E)
            O[E] = 0;
          for (var E = 0; E < 30; ++E)
            A[E] = 0;
        }
        var I = 2, U = 0, re = v, ee = se - oe & 32767;
        if (L > 2 && ue == S(B - ee))
          for (var ce = Math.min(m, L) - 1, pe = Math.min(32767, B), Ce = Math.min(258, L); ee <= pe && --re && se != oe; ) {
            if (e[B + I] == e[B + I - ee]) {
              for (var he = 0; he < Ce && e[B + he] == e[B + he - ee]; ++he)
                ;
              if (he > I) {
                if (I = he, U = ee, he > ce)
                  break;
                for (var G = Math.min(ee, he - 2), te = 0, E = 0; E < G; ++E) {
                  var D = B - ee + E & 32767, ae = b[D], Oe = D - ae & 32767;
                  Oe > te && (te = Oe, oe = D);
                }
              }
            }
            se = oe, oe = b[se], ee += se - oe & 32767;
          }
        if (U) {
          z[W++] = 268435456 | Sl[I] << 18 | _1[U];
          var _ = Sl[I] & 31, j = _1[U] & 31;
          R += fr[_] + hr[j], ++O[257 + _], ++A[j], h = B + I, ++q;
        } else
          z[W++] = e[B], ++O[e[B]];
      }
    }
    for (B = Math.max(B, h); B < i; ++B)
      z[W++] = e[B], ++O[e[B]];
    u = O1(e, l, d, z, O, A, R, W, J, B - J, u), d || (s.r = u & 7 | l[u / 8 | 0] << 3, u -= 7, s.h = x, s.p = b, s.i = B);
  } else {
    for (var N = Math.max(i, h + d), B = h; B < N; B += 65535) {
      var K = B + 65535;
      K >= i && (l[u / 8 | 0] = d, K = i), u = Hf(l, u + 1, e.subarray(B, K));
    }
    s.i = i;
  }
  return Ro(r, 0, o + Uc(u) + a);
}, Gx = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, o = 9; --o; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), Xx = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, o = 0; o < t.length; ++o)
        n = Gx[n & 255 ^ t[o]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, Zx = function(e, t, n, o, a) {
  if (!a && (a = { l: 1 }, t.dictionary)) {
    var s = t.dictionary.subarray(-32768), i = new Ge(s.length + e.length);
    i.set(s), i.set(e, s.length), e = i, a.w = s.length;
  }
  return Wx(e, t.level == null ? 6 : t.level, t.mem == null ? a.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, o, a);
}, Kc = function(e, t) {
  var n = {};
  for (var o in e)
    n[o] = e[o];
  for (var o in t)
    n[o] = t[o];
  return n;
}, Bt = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, Ct = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, Ua = function(e, t) {
  return Ct(e, t) + Ct(e, t + 4) * 4294967296;
}, vt = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Qn = function(e, t, n) {
  for (; n; ++t)
    n -= e[t] = n % 256, n /= 256;
};
function Yx(e, t) {
  return Zx(e, t || {}, 0, 0);
}
var Uf = /* @__PURE__ */ (function() {
  function e(t, n) {
    typeof t == "function" && (n = t, t = {}), this.ondata = n;
    var o = t && t.dictionary && t.dictionary.subarray(-32768);
    this.s = { i: 0, b: o ? o.length : 0 }, this.o = new Ge(32768), this.p = new Ge(0), o && this.o.set(o);
  }
  return e.prototype.e = function(t) {
    if (this.ondata || tt(5), this.d && tt(4), !this.p.length)
      this.p = t;
    else if (t.length) {
      var n = new Ge(this.p.length + t.length);
      n.set(this.p), n.set(t, this.p.length), this.p = n;
    }
  }, e.prototype.c = function(t) {
    this.s.i = +(this.d = t || !1);
    var n = this.s.b, o = Ff(this.p, this.s, this.o);
    if (this.ondata(Ro(o, n, this.s.b), this.d), this.o = new Ge(o.buffer, o.byteOffset), this.s.b > 262144) {
      var a = this.o.subarray(this.s.b - 32768, this.s.b);
      this.o.length > 1048575 && (this.o = new Ge(524288)), this.o.set(a), this.s.b = 32768;
    }
    this.p = Ro(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  }, e.prototype.push = function(t, n) {
    this.e(t), this.c(n);
  }, e;
})();
function Jx(e, t) {
  return Ff(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var Kf = function(e, t, n, o) {
  for (var a in e) {
    var s = e[a], i = t + a, r = o;
    Array.isArray(s) && (r = Kc(o, s[1]), s = s[0]), ArrayBuffer.isView(s) ? n[i] = [s, r] : (n[i += "/"] = [new Ge(0), r], Kf(s, i, n, o));
  }
}, j1 = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), El = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Qx = 0;
try {
  El.decode(Pa, { stream: !0 }), Qx = 1;
} catch {
}
var e$ = function(e) {
  for (var t = "", n = 0; ; ) {
    var o = e[n++], a = (o > 127) + (o > 223) + (o > 239);
    if (n + a > e.length)
      return { s: t, r: Ro(e, n - 1) };
    a ? a == 3 ? (o = ((o & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : a & 1 ? t += String.fromCharCode((o & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((o & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(o);
  }
};
function Ol(e, t) {
  var n;
  if (j1)
    return j1.encode(e);
  for (var o = e.length, a = new Ge(e.length + (e.length >> 1)), s = 0, i = function(d) {
    a[s++] = d;
  }, n = 0; n < o; ++n) {
    if (s + 5 > a.length) {
      var r = new Ge(s + 8 + (o - n << 1));
      r.set(a), a = r;
    }
    var l = e.charCodeAt(n);
    l < 128 || t ? i(l) : l < 2048 ? (i(192 | l >> 6), i(128 | l & 63)) : l > 55295 && l < 57344 ? (l = 65536 + ((l & 1023) << 10) | e.charCodeAt(++n) & 1023, i(240 | l >> 18), i(128 | l >> 12 & 63), i(128 | l >> 6 & 63), i(128 | l & 63)) : (i(224 | l >> 12), i(128 | l >> 6 & 63), i(128 | l & 63));
  }
  return Ro(a, 0, s);
}
function A1(e, t) {
  if (t) {
    for (var n = "", o = 0; o < e.length; o += 16384)
      n += String.fromCharCode.apply(null, e.subarray(o, o + 16384));
    return n;
  } else {
    if (El)
      return El.decode(e);
    var a = e$(e), s = a.s, n = a.r;
    return n.length && tt(8), s;
  }
}
var t$ = function(e, t) {
  return t + 30 + Bt(e, t + 26) + Bt(e, t + 28);
}, Wf = function(e, t, n) {
  return t ? A1(e) : n ? n(e) : A1(e, !0);
}, Gf = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, n$ = function(e, t, n) {
  var o = Bt(e, t + 28), a = Bt(e, t + 30), s = Wf(e.subarray(t + 46, t + 46 + o), Bt(e, t + 8) & 2048, n), i = t + 46 + o, r = Xf(e, i, a, Ct(e, t + 20), Ct(e, t + 24), Ct(e, t + 42)), l = r[0], d = r[1], u = r[2];
  return [Bt(e, t + 10), Gf(Ct(e, t + 12)), l, d, s, i + a + Bt(e, t + 32), Ct(e, t + 38), u];
}, Xf = function(e, t, n, o, a, s) {
  var i = o == 4294967295, r = a == 4294967295, l = s == 4294967295, d = t + n, u = i + r + l;
  if (u) {
    for (; t + 4 < d; t += 4 + Bt(e, t + 2))
      if (Bt(e, t) == 1)
        return [
          i ? Ua(e, t + 4 + 8 * r) : o,
          r ? Ua(e, t + 4) : a,
          l ? Ua(e, t + 4 + 8 * (r + i)) : s,
          1
        ];
  }
  return [o, a, s, 0];
}, Zf = function(e) {
  var t = 0;
  if (e)
    for (var n in e) {
      var o = e[n].length;
      t += o + 4;
    }
  return t > 65535 && tt(9), t;
}, jl = function(e, t, n) {
  return Math.max(e, t, n) > 4294967295 ? n < 0 ? 20 : 28 : 0;
}, L1 = function(e, t, n, o, a, s, i, r) {
  var l = o.length, d = r && r.length, u = n.extra, h = n.size;
  u && u[1] && tt(9), vt(e, t, i >= 0 ? 33639248 : 67324752), t += 4, i >= 0 && (e[t++] = 20, e[t++] = n.os), e[t] = 20, t += 2, e[t++] = n.flag << 1 | (s < 0 && 8), e[t++] = a && 8, e[t++] = n.compression, e[t++] = n.compression >> 8;
  var p = new Date(n.mtime == null ? Date.now() : n.mtime), m = p.getFullYear() - 1980;
  if ((m < 0 || m > 119) && tt(10), vt(e, t, m << 25 | p.getMonth() + 1 << 21 | p.getDate() << 16 | p.getHours() << 11 | p.getMinutes() << 5 | p.getSeconds() >> 1), t += 4, s >= 0) {
    var v = jl(h, s, i);
    if (v) {
      var g = new Ge(v - 4);
      u = Kc(u || {}, { 1: g }), Qn(g, 0, h), Qn(g, 8, s), i >= 0 && (Qn(g, 16, i), i = 4294967295), h = s = 4294967295;
    }
    vt(e, t, n.crc), vt(e, t + 4, s), vt(e, t + 8, h);
  }
  vt(e, t + 12, l), vt(e, t + 14, Zf(u)), t += 16, i >= 0 && (vt(e, t, d), vt(e, t + 6, n.attrs), vt(e, t + 10, i), t += 14), e.set(o, t), t += l;
  for (var b in u) {
    var x = u[b], k = x.length;
    vt(e, t, +b), vt(e, t + 2, k), e.set(x, t + 4), t += 4 + k;
  }
  return d && (e.set(r, t), t += d), t;
}, o$ = function(e, t) {
  return e > 65535 || t > 4294967295 ? 98 : 22;
}, a$ = function(e, t, n, o, a, s) {
  (o > 65535 || s > 4294967295) && (vt(e, t, 101075792), e[t + 4] = 44, e[t + 12] = e[t + 14] = 45, Qn(e, t + 24, o), Qn(e, t + 32, o), Qn(e, t + 40, a), Qn(e, t + 48, s), vt(e, t + 56, 117853008), Qn(e, t + 64, t + n), e[t + 72] = 1, o = 65535, a = s = 4294967295, t += 76), vt(e, t, 101010256), vt(e, t + 8, o), vt(e, t + 10, o), vt(e, t + 12, a), vt(e, t + 16, s);
};
function s$(e, t) {
  t || (t = {});
  var n = /* @__PURE__ */ Object.create(null), o = [];
  Kf(e, "", n, t);
  var a = 0, s = 0;
  for (var i in n) {
    var r = n[i], l = r[0], d = r[1], u = d.level == 0 ? 0 : 8, h = Ol(i), p = h.length, m = d.comment, v = m && Ol(m), g = v ? v.length : 0, b = Zf(d.extra);
    p > 65535 && tt(11), g > 65535 && tt(15);
    var x = u ? Yx(l, d) : l, k = x.length, C = Xx();
    C.p(l), o.push(Kc(d, {
      size: l.length,
      crc: C.d(),
      c: x,
      f: h,
      m: v,
      u: p != i.length || v && m.length != g,
      o: a,
      compression: u
    }));
    var S = 30 + p + b + jl(l.length, k, -1) + k;
    s += S + 46 + p + b + jl(l.length, k, a) + g, a += S;
  }
  for (var z = new Ge(s + o$(o.length, a)), O = a, A = s - a, q = 0; q < o.length; ++q) {
    var h = o[q];
    z.set(h.c, L1(z, h.o, h, h.f, h.u, h.c.length, -1)), a = L1(z, a, h, h.f, h.u, h.c.length, h.o, h.m);
  }
  return a$(z, a, 0, o.length, A, O), z;
}
var i$ = /* @__PURE__ */ (function() {
  function e() {
  }
  return e.prototype.push = function(t, n) {
    this.ondata(null, t, n);
  }, e.compression = 0, e;
})(), r$ = /* @__PURE__ */ (function() {
  function e() {
    var t = this;
    this.i = new Uf(function(n, o) {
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
})(), l$ = /* @__PURE__ */ (function() {
  function e(t) {
    this.onfile = t, this.k = [[]], this.o = {
      0: i$
    }, this.c = 0, this.p = Pa;
  }
  return e.prototype.push = function(t, n) {
    var o = this;
    for (this.onfile || tt(5), this.p || tt(4); ; )
      if (this.c > 0) {
        var a = Math.min(this.c, t.length), s = t.subarray(0, a);
        if (this.c -= a, this.d ? this.d.push(s, !this.c) : this.k[0].push(s), t = t.subarray(a), !t.length)
          break;
      } else {
        var i = 0, r = 0, l = void 0, d = void 0;
        this.p.length ? t.length ? (d = new Ge(this.p.length + t.length), d.set(this.p), d.set(t, this.p.length)) : d = this.p : d = t;
        for (var u = d.length, h = this.c, p = h && this.d, m = function() {
          var x = Ct(d, r);
          if (x == 67324752) {
            i = 1, l = r, v.d = null, v.c = 0;
            var k = Bt(d, r + 6), C = Bt(d, r + 8), S = k & 2048, z = k & 8, O = Bt(d, r + 26), A = Bt(d, r + 28);
            if (u > r + 30 + O + A) {
              var q = [];
              v.k[1] = v.k[0], v.k[0] = q, i = 2;
              var R = Gf(Ct(d, r + 10)), B = Ct(d, r + 18), W = Ct(d, r + 22), J = Wf(d.subarray(r + 30, r += 30 + O), S, v.filenameDecoder), ue = Xf(d, r, A, B, W, 0), se = ue[0], oe = ue[1], L = ue[3];
              z && (se = -1 - L), r += A, v.c = se;
              var E, I = {
                name: J,
                compression: C,
                mtime: R,
                start: function() {
                  if (I.ondata || tt(5), !se)
                    I.ondata(null, Pa, !0);
                  else {
                    var U = o.o[C];
                    U || I.ondata(tt(14, "unknown compression type " + C, 1), null, null), E = se < 0 ? new U(J) : new U(J, se, oe), E.ondata = function(pe, Ce, he) {
                      I.ondata(pe, Ce, he);
                    };
                    for (var re = 0, ee = q; re < ee.length; re++) {
                      var ce = ee[re];
                      E.push(ce, !1);
                    }
                    o.k[0] == q && o.c ? o.d = E : E.push(Pa, !0);
                  }
                },
                terminate: function() {
                  E && E.terminate && E.terminate();
                }
              };
              se >= 0 && (I.size = se, I.originalSize = oe), v.onfile(I);
            }
            return "break";
          } else if (h) {
            if (x == 134695760)
              return l = r += 12 + (h == -2 && 8), i = 3, v.c = 0, "break";
            if (x == 33639248)
              return l = r, i = 3, v.c = 0, "break";
          }
        }, v = this; r < u - 4; ++r) {
          var g = m();
          if (g === "break")
            break;
        }
        if (this.p = Pa, h < 0) {
          var b = i ? d.subarray(0, l - 12 - (h == -2 && 8) - (Ct(d, l - 16) == 134695760 && 4)) : d.subarray(0, r);
          p ? p.push(b, !!i) : this.k[+(i == 2)].push(b);
        }
        if (t = d.subarray(r), i < 2) {
          this.p = t;
          break;
        }
      }
    n && (this.c && tt(13), this.p = null);
  }, e.prototype.register = function(t) {
    this.o[t.compression] = t;
  }, e;
})();
function c$(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), o = e.length, a = o - 22; Ct(e, a) != 101010256; --a)
    (a < 0 || o - a > 65558) && tt(13);
  var s = Bt(e, a + 8), i = Ct(e, a + 16);
  if (Ct(e, a - 20) == 117853008) {
    var r = Ua(e, a - 12);
    Ct(e, r) == 101075792 && (s = Ct(e, r + 32), i = Ua(e, r + 48));
  }
  if (!s)
    return n;
  for (var l = t && t.filter, d = t && t.filenameDecoder, u = 0; u < s; ++u) {
    var h = n$(e, i, d), p = h[0], m = h[1], v = h[2], g = h[3], b = h[4], x = h[5], k = h[6], C = h[7], S = t$(e, C);
    i = x, (i > o || S + v > o || p == 8 && g > v * 1032) && tt(13), (!l || l({
      name: b,
      compression: p,
      mtime: m,
      attrs: k,
      size: v,
      originalSize: g
    })) && (p ? p == 8 ? n[b] = Jx(e.subarray(S, S + v), { out: new Ge(g) }) : tt(14, "unknown compression type " + p) : n[b] = Ro(e, S, S + v));
  }
  return n;
}
const u$ = new TextDecoder("utf-8", { fatal: !0 }), Al = (e) => u$.decode(e), yt = (e, t) => [...e?.children || []].filter((n) => n.localName === t), mt = (e, t) => yt(e, t)[0], me = (e, t) => e?.getAttribute(t) ?? "", Qe = (e, t = 0) => {
  const n = Number(e);
  return e != null && e !== "" && Number.isFinite(n) && Math.abs(n) < 1e7 ? n : t;
};
function He() {
  throw Error(f("Ongeldig of niet-ondersteund diagram. Kies een GraphML-bestand of een Visio-tekening (.vsdx)."));
}
function ct() {
  throw Error(f("Het diagram is te groot of te complex om veilig te openen."));
}
const d$ = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;", "	": "&#9;", "\n": "&#10;" }, kt = (e) => va(e).replace(/[&<>"'\t\n]/g, (t) => d$[t]);
function Zn(e, t = !1, n = ze.label) {
  if (e.length > 32768 && ct(), t) {
    const o = new Map(Object.entries({ amp: "&", lt: "<", gt: ">", nbsp: " ", quot: '"', apos: "'" }));
    e = e.replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, `
`).replace(/<[^<>]*>/g, "").replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (a, s) => {
      if (s[0] !== "#") return o.get(s) || a;
      const i = s[1] === "x" ? parseInt(s.slice(2), 16) : Number(s.slice(1));
      return i > 0 && i <= 1114111 ? String.fromCodePoint(i) : "";
    }).trim();
  }
  return va(e).slice(0, n).toWellFormed();
}
function rn(e) {
  (e.length > ze.expanded || (e.match(/</g)?.length || 0) > 16e4) && ct(), /<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(e) && He();
  const t = new DOMParser().parseFromString(e, "application/xml");
  return (!t.documentElement || t.getElementsByTagNameNS("*", "parsererror").length) && He(), t.documentElement;
}
function Yf(e) {
  const t = [];
  let n = 0;
  return {
    add(o) {
      n += o.byteLength, e.remaining -= o.byteLength, (e.remaining < 0 || n > ze.source) && ct(), t.push(o);
    },
    finish() {
      const o = new Uint8Array(n);
      let a = 0;
      for (const s of t)
        o.set(s, a), a += s.length;
      return Al(o);
    }
  };
}
function Jf(e, t) {
  for (let n = 0; n < t.length; n += 2048)
    e.push(t.subarray(n, n + 2048), n + 2048 >= t.length);
}
function f$(e, t) {
  const n = Uint8Array.from(atob(e), (a) => a.charCodeAt(0)), o = Yf(t);
  return Jf(new Uf(o.add), n), decodeURIComponent(o.finish());
}
const h$ = /^visio\/(?:pages\/(?:pages|page\d+)\.xml|pages\/_rels\/pages\.xml\.rels|masters\/(?:masters|master\d+)\.xml|masters\/_rels\/masters\.xml\.rels)$/;
function p$(e) {
  e.length > ze.source && ct(), (e[0] !== 80 || e[1] !== 75 || e[2] !== 3 || e[3] !== 4) && He();
  const t = /* @__PURE__ */ new Map();
  c$(e, {
    filter(i) {
      return t.has(i.name) && He(), (t.size >= 1536 || i.name.length > 512) && ct(), t.set(i.name, i.originalSize), !1;
    }
  });
  const n = { remaining: ze.expanded }, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), s = new l$((i) => {
    const r = i.name;
    if ((!t.has(r) || a.has(r)) && He(), a.add(r), !h$.test(r)) return;
    (t.get(r) > n.remaining || t.get(r) > ze.source) && ct();
    const l = Yf(n);
    let d = 0;
    i.ondata = (u, h, p) => {
      u && He(), d += h.length, l.add(h), p && (d !== t.get(r) && He(), o.set(r, l.finish()));
    }, i.start();
  });
  return s.register(r$), Jf(s, e), (a.size !== t.size || !o.has("visio/pages/pages.xml")) && He(), o;
}
function v$(e) {
  e.length > 65536 && ct();
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(";", 256)) {
    if (!n) continue;
    const o = n.indexOf("=");
    o < 0 ? t.shape = n : t[n.slice(0, o)] = n.slice(o + 1);
  }
  return t;
}
const m$ = new Map(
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
function g$(e) {
  const t = e.localName === "mxCell" ? e : mt(e, "mxCell");
  if (!t) return null;
  const n = v$(me(t, "style")), o = mt(t, "mxGeometry");
  return {
    key: me(e, "id") || me(t, "id"),
    parent: me(t, "parent"),
    node: t,
    style: n,
    geometry: o,
    hidden: me(t, "visible") === "0",
    label: Zn(
      me(e, "label") || me(t, "value"),
      n.html === "1",
      n.osDetail === "1" ? 1145 : 1024
    ),
    x: Qe(me(o, "x")),
    y: Qe(me(o, "y"))
  };
}
function y$(e) {
  const t = mt(e, "root");
  t || He(), t.childElementCount > ze.perPage * 3 && ct();
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(["0", "1"]);
  let a = 0;
  for (const s of t.children) {
    const i = g$(s);
    if (!i) continue;
    if ((!i.key || n.has(i.key)) && He(), i.id = i.key, !((i.id === "0" || i.id === "1") && !me(i.node, "vertex") && !me(i.node, "edge")) && (!wn(i.id) || o.has(i.id)))
      do
        i.id = "item" + ++a;
      while (o.has(i.id));
    o.add(i.id), n.set(i.key, i);
  }
  return n;
}
function b$(e, t) {
  const n = me(e.node, "edge") === "1";
  let o = n ? 0 : e.x, a = n ? 0 : e.y, s = e.hidden, i = t.get(e.parent), r = 0;
  for (; i; )
    ++r > 48 && He(), o += i.x, a += i.y, s ||= i.hidden, i = t.get(i.parent);
  return { x: o, y: a, hidden: s };
}
function Qf(e, t) {
  return {
    stroke: Cn.test(e.strokeColor) ? e.strokeColor : t,
    strokeWidth: qe(Math.round(Qe(e.strokeWidth, 2)), 1, 8),
    dashed: e.dashed === "1"
  };
}
function w$(e) {
  const t = ["system", "heading", "zone", "process", "symbol"].includes(e.osType) ? e.osType : "", n = e.rounded === "1" && Number(e.arcSize) >= 70;
  return t || m$.get(e.shape) || (n ? "terminator" : "process");
}
function k$(e, t) {
  const { id: n, style: o, geometry: a, label: s } = e, i = w$(o), r = pa(i) && o.osDetail === "1" ? s.lastIndexOf(`
`) : -1, l = i === "text" ? "none" : "#ffffff";
  return ma(n, i, {
    x: Math.round(t.x),
    y: Math.round(t.y),
    w: qe(Math.round(Qe(me(a, "width"), 140)), 24, ze.side),
    h: qe(Math.round(Qe(me(a, "height"), 64)), 24, ze.side),
    label: (r < 0 ? s : s.slice(0, r)).slice(0, 1024).toWellFormed(),
    detail: r < 0 ? "" : s.slice(r + 1, r + 121).toWellFormed(),
    icon: co(i) && pt.has(o.osIcon) ? o.osIcon : "",
    fill: Cn.test(o.fillColor) || o.fillColor === "none" ? o.fillColor : l,
    color: Cn.test(o.fontColor) ? o.fontColor : "#25364d",
    bold: !!(Qe(o.fontStyle) & 1),
    fontSize: qe(Math.round(Qe(o.fontSize, 15)), 8, 48),
    ...Qf(o, o.strokeColor === "none" || i === "text" ? "none" : "#536579")
  });
}
function x$(e, t) {
  const n = yt(e, "Array").find((s) => me(s, "as") === "points");
  if (!n || n.childElementCount !== 1) return {};
  const o = mt(n, "mxPoint"), a = dc(me(o, "x"), me(o, "y"));
  return a.bendX == null ? {} : { bendX: Math.round(a.bendX + t.x), bendY: Math.round(a.bendY + t.y) };
}
function $$({ node: e, id: t, key: n, style: o, label: a, geometry: s, offset: i }, r, l) {
  const d = r.get(me(e, "source")), u = r.get(me(e, "target"));
  if (!d || !u || d === u) return null;
  const h = !!(o.startArrow && o.startArrow !== "none"), p = o.endArrow !== "none", m = h && !p;
  return ms(t, m ? u : d, m ? d : u, {
    label: [a, ...l.get(n) || []].filter(Boolean).join(`
`).slice(0, ze.label).toWellFormed(),
    ...Qf(o, "#506783"),
    ...x$(s, i),
    route: o.noEdgeStyle === "1" || !o.edgeStyle ? "straight" : "orthogonal",
    arrows: h && p ? "both" : h || p ? "end" : "none"
  });
}
function Wc(e, t, n) {
  const o = e.connectors.filter((u) => u.bendX != null), a = o.map((u) => u.bendX), s = o.map((u) => u.bendY), i = Math.min(0, ...a, ...e.shapes.map((u) => u.x)), r = Math.min(0, ...s, ...e.shapes.map((u) => u.y)), l = Math.max(0, ...a, ...e.shapes.map((u) => u.x + u.w)), d = Math.max(0, ...s, ...e.shapes.map((u) => u.y + u.h));
  return (l - i > ze.side || d - r > ze.side) && ct(), e.width = qe(Math.max(Math.round(t), l - i), 200, ze.side), e.height = qe(Math.max(Math.round(n), d - r), 200, ze.side), e.connectors = e.connectors.map((u) => ps(u, e, -i, -r)), e.shapes = e.shapes.map((u) => Fa({ ...u, x: u.x - i, y: u.y - r }, e)), e;
}
function T1(e, t) {
  e.localName !== "mxGraphModel" && He();
  const n = y$(e), o = /* @__PURE__ */ new Map(), a = [], s = /* @__PURE__ */ new Map();
  for (const l of n.values()) {
    const d = b$(l, n);
    if (!d.hidden && (me(l.node, "edge") === "1" && a.push({ ...l, offset: d }), !(me(l.node, "vertex") !== "1" || l.style.shape === "group"))) {
      if (l.style.shape === "edgeLabel" && me(n.get(l.parent)?.node, "edge") === "1") {
        s.has(l.parent) || s.set(l.parent, []), s.get(l.parent).push(l.label);
        continue;
      }
      t.shapes.push(k$(l, d)), o.set(l.key, l.id);
    }
  }
  t.connectors = a.map((l) => $$(l, o, s)).filter(Boolean);
  const i = Qe(me(e, "pageWidth"), t.width), r = Qe(me(e, "pageHeight"), t.height);
  return Wc(t, i, r);
}
function M$(e, t) {
  const n = mt(e, "mxGraphModel");
  if (n) return n;
  const o = e.textContent.trim();
  return o || He(), o.startsWith("<") ? rn(o) : o.startsWith("%3C") ? rn(decodeURIComponent(o)) : rn(f$(o, t));
}
function C$(e) {
  if (e.localName === "mxGraphModel") return [T1(e, Hn())];
  e.localName !== "mxfile" && He();
  const t = [], n = { remaining: ze.expanded };
  for (const o of yt(e, "diagram")) {
    t.length >= ze.pages && ct();
    const a = t.length + 1, s = Zn(me(o, "name")).slice(0, 100).toWellFormed() || f("Pagina {number}", { number: a });
    let i = me(o, "id");
    wn(i) || (i = "p" + a), t.some((r) => r.id === i) && He(), t.push(T1(M$(o, n), Hn(i, s))), jo(t);
  }
  return t.length || He(), t;
}
function S$(e) {
  let t = rn(e);
  if (t.localName === "svg") {
    const n = me(t, "content").trim();
    n || He(), t = rn(n.startsWith("%3C") ? decodeURIComponent(n) : n);
  }
  return { pages: C$(t), converted: !0 };
}
const e0 = "http://graphml.graphdrawing.org/xmlns", z$ = "http://www.yworks.com/xml/graphml", t0 = ["name", "width", "height"], n0 = ["label", "stroke", "strokeWidth", "dashed"], o0 = [...n0, "icon", "detail", "type", "x", "y", "w", "h", "fill", "color", "fontSize", "bold"], a0 = [...n0, "route", "arrows", "bendX", "bendY"], _$ = [
  ["graph", t0],
  ["node", o0],
  ["edge", a0]
], E$ = (e) => ["bold", "dashed"].includes(e) ? "boolean" : ["width", "height", "strokeWidth", "x", "y", "w", "h", "fontSize", "bendX", "bendY"].includes(e) ? "int" : "string";
function Ur(e, t, n) {
  return n.filter((o) => e[o] != null).map((o) => `<data key="${t}-${o}">${kt(e[o])}</data>`).join("");
}
function s0(e) {
  jo(e);
  const t = _$.flatMap(
    ([n, o]) => o.map(
      (a) => `<key id="${n}-${a}" for="${n}" attr.name="${a}" attr.type="${E$(a)}"/>`
    )
  );
  return `<graphml xmlns="${e0}"><desc>OneSpace</desc>` + t.join("") + e.map(O$).join("") + "</graphml>";
}
function O$(e) {
  const t = e.shapes.map(
    (a) => `<node id="${kt(a.id)}">${Ur(a, "node", o0)}</node>`
  ), n = e.connectors.some((a) => a.arrows !== "none"), o = e.connectors.map(
    (a) => `<edge id="${kt(a.id)}" source="${kt(a.from)}" target="${kt(a.to)}"${n && a.arrows === "none" ? ' directed="false"' : ""}>${Ur(a, "edge", a0)}</edge>`
  );
  return `<graph id="${kt(e.id)}" edgedefault="${n ? "directed" : "undirected"}">` + Ur(e, "graph", t0) + t.join("") + o.join("") + "</graph>";
}
class Eo extends Error {
  constructor() {
    super(f("Kies een GraphML-bestand met unieke, vlakke grafen zonder poorten, hyperverbindingen of lussen."));
  }
}
function j$(e) {
  (e.localName !== "graphml" || e.namespaceURI && e.namespaceURI !== e0) && He();
  const t = yt(e, "graph");
  if (!t.length || t.length !== e.getElementsByTagNameNS("*", "graph").length)
    throw new Eo();
  t.length > ze.pages && ct();
  for (const n of t)
    ["directed", "undirected"].includes(me(n, "edgedefault")) || He(), n.childElementCount > ze.perPage + 128 && ct();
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
    const o = t.reduce((a, s) => a + yt(s, n).length, 0);
    if (e.getElementsByTagNameNS("*", n).length !== o) throw new Eo();
  }
  return t;
}
function A$(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of yt(e, "key")) {
    t.size >= 512 && ct();
    const o = me(n, "id");
    (!o || t.has(o)) && He();
    const a = me(n, "for") || "all", s = me(n, "attr.name") || o;
    if (/^(?:layer|layers|layerId|parent|parentId)$/i.test(s)) throw new Eo();
    const i = mt(n, "default")?.textContent;
    i?.length > ze.label && ct(), t.set(o, { scope: a, name: s, fallback: i });
  }
  return t;
}
function Gc(e, t) {
  const n = /* @__PURE__ */ Object.create(null), o = (a) => a.scope === "all" || a.scope === e.localName;
  for (const a of t.values())
    a.fallback != null && o(a) && (n[a.name] = a.fallback);
  for (const a of yt(e, "data")) {
    const s = t.get(me(a, "key"));
    s && o(s) && !a.childElementCount && (n[s.name] = Zn(a.textContent));
  }
  return n;
}
const No = (e, t) => e.getElementsByTagNameNS(z$, t)[0], L$ = new Map(
  Object.entries({
    rectangle: "process",
    roundrectangle: "terminator",
    diamond: "decision",
    parallelogram: "data",
    hexagon: "preparation"
  })
), Zo = (e, t) => Math.round(Qe(e, t)), Mi = (e) => e === "true" || e === "1";
function i0(e, t, n) {
  const o = No(e, n), a = t.stroke || me(o, "color"), s = {
    strokeWidth: qe(Zo(t.strokeWidth || me(o, "width"), 2), 1, 8),
    dashed: Mi(t.dashed) || ["dashed", "dotted", "dashed_dotted"].includes(me(o, "type"))
  };
  return (Cn.test(a) || a === "none" && n === "BorderStyle") && (s.stroke = a), s;
}
function T$(e, t) {
  const n = No(e, "Fill"), o = No(e, "NodeLabel"), a = t.fill || me(n, "color"), s = t.color || me(o, "textColor"), i = {
    ...i0(e, t, "BorderStyle"),
    label: Zn(t.label ?? t.name ?? o?.textContent ?? me(e, "id")),
    bold: Mi(t.bold) || me(o, "fontStyle").includes("bold"),
    fontSize: qe(Zo(t.fontSize || me(o, "fontSize"), 15), 8, 48)
  };
  return (Cn.test(a) || a === "none") && (i.fill = a), Mi(me(n, "transparent")) && (i.fill = "none"), Cn.test(s) && (i.color = s), i;
}
function P$(e, t, n, o) {
  const a = Gc(e, t), s = No(e, "Geometry"), i = a.type || a.shape || me(No(e, "Shape"), "type"), r = It.has(i) ? i : L$.get(i) || "process";
  return ma(o, r, {
    ...T$(e, a),
    icon: co(r) && pt.has(a.icon) ? a.icon : "",
    detail: pa(r) ? (a.detail || "").replaceAll(`
`, " ").slice(0, 120).toWellFormed() : "",
    x: Zo(a.x || me(s, "x"), n.x),
    y: Zo(a.y || me(s, "y"), n.y),
    w: qe(Zo(a.w || a.width || me(s, "width"), 150), 24, ze.side),
    h: qe(Zo(a.h || a.height || me(s, "height"), 70), 24, ze.side)
  });
}
function D$(e, t, n, o, a) {
  const s = o.get(me(e, "source")), i = o.get(me(e, "target"));
  if ((!s || !i) && He(), s === i || e.hasAttribute("sourceport") || e.hasAttribute("targetport")) throw new Eo();
  const r = Gc(e, t), l = No(e, "Arrows"), d = l && me(l, "source") !== "none", u = l ? me(l, "target") !== "none" : e.hasAttribute("directed") ? Mi(me(e, "directed")) : a, h = d && u ? "both" : d || u ? "end" : "none", p = d && !u;
  return ms(n, p ? i : s, p ? s : i, {
    ...i0(e, r, "LineStyle"),
    ...dc(r.bendX, r.bendY),
    route: r.route === "straight" ? "straight" : "orthogonal",
    arrows: ["none", "end", "both"].includes(r.arrows) ? r.arrows : h,
    label: Zn(r.label ?? r.name ?? No(e, "EdgeLabel")?.textContent ?? "")
  });
}
function Ll(e, t) {
  let n = t.size, o = e;
  if (!wn(o) || t.has(o))
    do
      o = "i" + ++n;
    while (t.has(o));
  return t.add(o), o;
}
function I$(e) {
  const t = rn(e), n = j$(t), o = A$(t), a = /* @__PURE__ */ new Set();
  for (const i of n) {
    const r = me(i, "id");
    if (r && a.has(r)) throw new Eo();
    r && a.add(r);
  }
  const s = [];
  for (const i of n) {
    const r = s.length + 1, l = me(i, "id");
    s.push(R$(i, o, r, wn(l) ? l : Ll("p" + r, a))), jo(s);
  }
  return { pages: s, converted: s0(s) !== e };
}
function R$(e, t, n, o) {
  const a = Gc(e, t), s = Hn(o, f("Pagina {number}", { number: n }));
  a.name && (s.name = a.name.slice(0, 100).toWellFormed());
  const i = yt(e, "node"), r = yt(e, "edge");
  i.length + r.length > ze.perPage && ct();
  const l = Math.max(1, Math.ceil(Math.sqrt(i.length))), d = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(["0", "1"]);
  for (const [p, m] of i.entries()) {
    const v = me(m, "id");
    (!v || d.has(v)) && He();
    const g = Ll(v, u);
    d.set(v, g);
    const b = { x: 40 + p % l * 210, y: 40 + Math.floor(p / l) * 130 };
    s.shapes.push(P$(m, t, b, g));
  }
  const h = me(e, "edgedefault") === "directed";
  for (const p of r) {
    const m = Ll(me(p, "id"), u);
    s.connectors.push(D$(p, t, m, d, h));
  }
  return Wc(s, Qe(a.width, s.width), Qe(a.height, s.height)), s;
}
const no = 96, N$ = /* @__PURE__ */ new Set([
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
function pr(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of yt(e, "Cell")) {
    const o = me(n, "N"), a = me(n, "V");
    N$.has(o) && a.length <= 80 && t.set(o, a);
  }
  return t;
}
function B$(e, t) {
  return /decision|diamond|rhombus/i.test(e) ? "decision" : /database|cylinder|stored data/i.test(e) ? "database" : /\b(?:start|end|terminator)\b/i.test(e) ? "terminator" : /preparation|hexagon/i.test(e) ? "preparation" : /document/i.test(e) ? "document" : /subprocess|predefined/i.test(e) ? "subprocess" : /input|output|parallelogram|^data\b/i.test(e) ? "data" : /cloud\b|\bazure\b/i.test(e) ? "cloud" : /server|\bec2\b/i.test(e) ? "server" : /desktop|workstation|computer/i.test(e) ? "screen" : /actor|person/i.test(e) ? "actor" : /circle|ellipse|oval/i.test(e) ? "ellipse" : /swimlane/i.test(e) ? "lane" : /note|annotation/i.test(e) ? "note" : /delay/i.test(e) ? "delay" : /text/i.test(e) || t.get("FillPattern") === "0" && t.get("LinePattern") === "0" ? "text" : "process";
}
function r0(e) {
  const t = e.get("LineColor");
  return {
    stroke: Cn.test(t) ? t : "#465d76",
    strokeWidth: qe(Math.round(no * Qe(e.get("LineWeight"), 0.02)), 1, 8),
    dashed: Qe(e.get("LinePattern")) > 1
  };
}
function V$(e, t) {
  const n = t.get("FillForegnd"), o = yt(e, "Section").find((r) => me(r, "N") === "Character"), a = pr(mt(o, "Row")), s = a.get("Color"), i = r0(t);
  return {
    ...i,
    stroke: t.get("LinePattern") === "0" ? "none" : i.stroke,
    fill: t.get("FillPattern") === "0" ? "none" : Cn.test(n) ? n : "#ffffff",
    color: Cn.test(s) ? s : "#25364d",
    bold: !!(Qe(a.get("Style")) & 1),
    fontSize: qe(Math.round(no * Qe(a.get("Size"), 0.16)), 8, 48)
  };
}
function q$(e, t) {
  const n = Qe(e.get("Width"), 1.5), o = Qe(e.get("Height"), 0.75);
  return {
    x: t.x + Qe(e.get("PinX")) - Qe(e.get("LocPinX"), n / 2),
    y: t.y + Qe(e.get("PinY")) - Qe(e.get("LocPinY"), o / 2),
    w: n,
    h: o
  };
}
function l0(e) {
  const t = yt(e, "Section").find((o) => me(o, "N") === "User"), n = /* @__PURE__ */ Object.create(null);
  for (const o of yt(t, "Row")) {
    const a = me(o, "N");
    if (!/^OneSpace(Type|Icon|Role|Route|BendX|BendY)$/.test(a)) continue;
    const s = me(mt(o, "Cell"), "V");
    s.length <= 60 && (n[a.slice(8)] = s);
  }
  return n;
}
function F$(e) {
  const t = yt(mt(e, "Shapes"), "Shape").find((n) => l0(n).Role === "Subtitle");
  return Zn(mt(t, "Text")?.textContent || "", !1, 120).replaceAll(`
`, " ");
}
function H$(e, t, n, o) {
  const a = It.has(o.Type) ? o.Type : B$([t?.name, me(e, "NameU"), me(e, "Name")].join(" ").trim(), n), s = co(a) && pt.has(o.Icon) ? o.Icon : "", i = pa(a) ? F$(e) : "";
  return { type: a, icon: s, detail: i };
}
function U$(e, t, n) {
  const o = Zn(mt(e, "Text")?.textContent ?? t?.label ?? "");
  return n.Type || n.Route ? o : o.trim();
}
function c0(e, t, n, o = 0) {
  o > 24 && ct();
  for (const a of yt(mt(e, "Shapes"), "Shape")) {
    if (me(a, "Del") === "1") continue;
    const s = me(a, "ID");
    (!/^\d{1,20}$/.test(s) || t.keys.has(s)) && He(), t.keys.add(s), t.keys.size > ze.perPage * 2 && ct();
    const i = t.masters.get(me(a, "Master")), r = new Map([...i?.data || [], ...pr(a)]);
    if (r.get("NoShow") === "1") continue;
    const l = l0(a), d = U$(a, i, l);
    if (r.has("BeginX") || r.has("EndX") || r.get("OneD") === "1") {
      t.lines.set(s, { data: r, label: d, info: l });
      continue;
    }
    const u = q$(r, n), { x: h, y: p, w: m, h: v } = u;
    if (!It.has(l.Type) && mt(a, "Shapes")?.childElementCount && !d) {
      const C = t.page.shapes.length;
      c0(a, t, u, o + 1), t.page.shapes[C] && t.mapping.set(s, t.page.shapes[C].id);
      continue;
    }
    const { type: g, icon: b, detail: x } = H$(a, i, r, l), k = "s" + s;
    It.has(l.Type) && t.native.add(k), t.mapping.set(s, k), t.page.shapes.push(
      ma(k, g, {
        icon: b,
        detail: x,
        label: d,
        ...V$(a, r),
        x: Math.round(no * h),
        y: Math.round(t.page.height - no * (p + v)),
        w: Math.max(24, Math.round(no * m)),
        h: Math.max(24, Math.round(no * v))
      })
    );
  }
}
function K$(e, t) {
  for (const n of yt(mt(e, "Connects"), "Connect")) {
    const o = t.lines.get(me(n, "FromSheet")), a = t.mapping.get(me(n, "ToSheet"));
    if (!o || !a) continue;
    const s = me(n, "FromCell");
    (s === "BeginX" || s === "BeginY") && (o.from = a), (s === "EndX" || s === "EndY") && (o.to = a);
  }
  for (const [n, { data: o, from: a, to: s, label: i, info: r }] of t.lines) {
    if (!a || !s || a === s) continue;
    const l = Qe(o.get("BeginArrow")) > 0, d = Qe(o.get("EndArrow")) > 0, u = l && !d;
    t.page.connectors.push(
      ms("c" + n, u ? s : a, u ? a : s, {
        ...r0(o),
        ...dc(r.BendX, r.BendY),
        route: r.Route === "straight" ? "straight" : "orthogonal",
        label: i,
        arrows: l && d ? "both" : l || d ? "end" : "none"
      })
    );
  }
}
function u0(e, t, n, o = "page") {
  const a = mt(e, "Rel"), s = me(a, "r:id") || me(a, "id") || a?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"), i = "visio/" + o + "s/";
  if (!s || !t.size) return i + o + n + ".xml";
  const r = t.get(s), d = me(r, "Target").replace(/^\//, ""), u = d.startsWith(i) ? d.slice(i.length) : d;
  return (me(r, "TargetMode") === "External" || !u.startsWith(o) || !/^(?:page|master)\d+\.xml$/.test(u)) && He(), i + u;
}
function d0(e, t) {
  const n = t + "s", o = e.get("visio/" + n + "/_rels/" + n + ".xml.rels"), a = /* @__PURE__ */ new Map();
  if (o) for (const s of yt(rn(o), "Relationship")) a.set(me(s, "Id"), s);
  return a;
}
function W$(e) {
  const t = e.get("visio/masters/masters.xml"), n = /* @__PURE__ */ new Map();
  if (!t) return n;
  const o = d0(e, "master"), a = /* @__PURE__ */ new Set();
  for (const s of yt(rn(t), "Master")) {
    n.size > 1024 && ct();
    const i = u0(s, o, n.size + 1, "master");
    a.has(i) && He(), a.add(i);
    const r = e.get(i), l = r && mt(mt(rn(r), "Shapes"), "Shape"), d = (me(s, "NameU") || me(s, "Name")).slice(0, 200), u = Zn(mt(l, "Text")?.textContent || "").trim(), h = pr(l);
    for (const p of ["PinX", "PinY", "LocPinX", "LocPinY"]) h.delete(p);
    n.set(me(s, "ID"), { name: d, label: u, data: h });
  }
  return n;
}
function G$(e, t) {
  for (const n of e.shapes) {
    if (t.has(n.id) || n.type !== "process" || n.w < 150 || n.h < 120) continue;
    e.shapes.some(
      (a) => a.x > n.x && a.y > n.y && a.x + a.w < n.x + n.w && a.y + a.h < n.y + n.h
    ) && (n.type = "lane");
  }
}
function X$(e) {
  const t = p$(e), n = W$(t), o = d0(t, "page"), a = /* @__PURE__ */ new Set(), s = [];
  for (const i of yt(rn(t.get("visio/pages/pages.xml")), "Page")) {
    s.length >= ze.pages && ct();
    const r = s.length + 1, l = u0(i, o, r);
    a.has(l) && He(), a.add(l);
    const d = t.get(l);
    d || He();
    const u = rn(d);
    u.localName !== "PageContents" && He();
    const h = Zn(me(i, "Name") || me(i, "NameU")).slice(0, 100).toWellFormed(), p = Hn("p" + r, h || f("Pagina {number}", { number: r })), m = pr(mt(i, "PageSheet"));
    p.width = Math.round(no * Qe(m.get("PageWidth"), 12.5)), p.height = Math.round(no * Qe(m.get("PageHeight"), 8.5));
    const v = { page: p, native: /* @__PURE__ */ new Set(), masters: n, mapping: /* @__PURE__ */ new Map(), keys: /* @__PURE__ */ new Set(), lines: /* @__PURE__ */ new Map() };
    c0(u, v, { x: 0, y: 0 }), K$(u, v), p.shapes.length + p.connectors.length > ze.perPage && ct(), G$(p, v.native), s.push(Wc(p, p.width, p.height)), jo(s);
  }
  return s.length || He(), { pages: s, converted: !0 };
}
async function Z$(e, t) {
  if (!e) return { pages: [Hn()], converted: !1 };
  e.size > ze.source && ct();
  const n = new Uint8Array(await e.arrayBuffer());
  if (/\.vsdx$/i.test(t) || n[0] === 80 && n[1] === 75) return X$(n);
  if (n.length === 0 && He(), /\.graphml$/i.test(t)) {
    const o = I$(Al(n));
    return n[0] === 239 && n[1] === 187 && n[2] === 191 && (o.converted = !0), o;
  }
  return S$(Al(n));
}
const Os = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', f0 = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Kr = "http://schemas.microsoft.com/visio/2010/relationships", Xc = ' xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="' + f0 + '"', xa = ' LineStyle="0" FillStyle="0" TextStyle="0"', is = (e) => Number(e.toFixed(7)), Ve = (e) => is(e / 96);
function wt(e, t, n = "", o = "") {
  return '<Cell N="' + e + '" V="' + kt(t) + '"' + (n ? ' F="' + kt(n) + '"' : "") + (o ? ' U="' + o + '"' : "") + "/>";
}
function Rt(e) {
  return Object.entries(e).map(([t, n]) => wt(t, n)).join("");
}
function Zc(e) {
  return '<Section N="User">' + Object.entries(e).filter(([, n]) => n != null && n !== "").map(([n, o]) => '<Row N="OneSpace' + n + '">' + wt("Value", o, "", "STR") + "</Row>").join("") + "</Section>";
}
function Yc(e, t, n, o) {
  return Rt({ PinX: Ve(e), PinY: Ve(t), Width: Ve(n), Height: Ve(o) }) + wt("LocPinX", Ve(n / 2), "Width*0.5") + wt("LocPinY", Ve(o / 2), "Height*0.5") + Rt({ Angle: 0, FlipX: 0, FlipY: 0 });
}
function h0(e) {
  const t = e.fill && e.fill !== "none", n = e.stroke !== "none";
  return Rt({
    LineWeight: Ve(e.strokeWidth),
    LineColor: n ? e.stroke : "#000000",
    LinePattern: n ? e.dashed ? 2 : 1 : 0,
    LineCap: 0,
    FillForegnd: t ? e.fill : "#ffffff",
    FillBkgnd: "#ffffff",
    FillPattern: t ? 1 : 0,
    ShdwPattern: 0
  });
}
function Jc(e, t, n, o) {
  return Rt({
    TxtPinX: Ve(e),
    TxtPinY: Ve(t),
    TxtWidth: Ve(n),
    TxtHeight: Ve(o),
    TxtLocPinX: Ve(n / 2),
    TxtLocPinY: Ve(o / 2),
    TxtAngle: 0,
    LeftMargin: 0,
    TopMargin: 0,
    RightMargin: 0,
    BottomMargin: 0,
    VerticalAlign: 1
  });
}
function Qc(e, t = !1) {
  return '<Section N="Character">' + ((o, a, s) => '<Row IX="' + o + '">' + Rt({ Font: "Arial", Color: e.color, Style: Number(s) }) + wt("Size", Ve(a), "", "PT") + "</Row>")(0, e.fontSize, e.bold) + '</Section><Section N="Paragraph"><Row IX="0">' + Rt({ HorzAlign: t ? 0 : 1, SpLine: -1.1, SpBefore: 0, SpAfter: 0 }) + "</Row></Section>";
}
function eu(e) {
  return '<Text><cp IX="0"/><pp IX="0"/>' + kt(e.label) + "</Text>";
}
function Y$(e, t, n, o, a, s) {
  const [i, r] = e, l = t - i, d = n - r, u = Math.abs(l) < 1e-8 || Math.abs(d) < 1e-8, h = s ? Math.PI / 2 : -Math.PI / 2, p = 4 * Math.tan(h / 4) / 3, m = l * d > 0 == !!s, v = u ? (t + i) / 2 : m ? i : t, g = u ? (n + r) / 2 : m ? n : r, b = Math.atan2((r - g) / a, (i - v) / o);
  return Array.from({ length: u ? 2 : 1 }, (x, k) => {
    const C = b + k * h, S = C + h, z = v + o * Math.cos(C), O = g + a * Math.sin(C), A = v + o * Math.cos(S), q = g + a * Math.sin(S);
    return [
      "RelCubBezTo",
      A,
      q,
      z - p * o * Math.sin(C),
      O + p * a * Math.cos(C),
      A + p * o * Math.sin(S),
      q - p * a * Math.cos(S)
    ];
  });
}
function J$(e) {
  const t = e.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|[a-z]/gi), n = [];
  let o = 0, a, s = 0, i = 0, r;
  const l = () => Number(t[o++]);
  for (; o < t.length; ) {
    /^[a-z]$/i.test(t[o]) && (a = t[o++]);
    const d = a === a.toLowerCase() ? s : 0, u = a === a.toLowerCase() ? i : 0, h = a.toUpperCase(), p = [s, i];
    if (h === "Z") [s, i] = r;
    else if (h === "H") s = l() + d;
    else if (h === "V") i = l() + u;
    else if (h === "A") {
      const v = l(), g = l();
      o += 2;
      const b = l();
      s = l() + d, i = l() + u, n.push(...Y$(p, s, i, v, g, b));
      continue;
    } else if (h === "C" || h === "Q") {
      const v = [l() + d, l() + u];
      h === "C" && v.push(l() + d, l() + u), s = l() + d, i = l() + u, n.push([h === "C" ? "RelCubBezTo" : "RelQuadBezTo", s, i, ...v]);
      continue;
    } else
      s = l() + d, i = l() + u;
    const m = h === "M";
    m && (r = [s, i], a = a === "m" ? "l" : "L"), (m || p[0] !== s || p[1] !== i) && n.push([m ? "RelMoveTo" : "RelLineTo", s, i]);
  }
  return n;
}
function Q$([e, ...t], n, o, a) {
  const s = ["X", "Y", "A", "B", "C", "D"], i = t.map((r, l) => [s[l], is(l % 2 === 0 ? r / o : 1 - r / a)]);
  return '<Row T="' + e + '" IX="' + (n + 1) + '">' + Rt(Object.fromEntries(i)) + "</Row>";
}
function eM(e) {
  const { w: t, h: n, type: o } = e;
  return yc(o, t, n).map((a, s) => {
    const i = J$(a).map((l, d) => Q$(l, d, t, n)).join(""), r = Rt({
      NoFill: +(s > 0 || e.fill === "none"),
      NoLine: +(e.stroke === "none"),
      NoShow: 0,
      NoSnap: 0
    });
    return '<Section N="Geometry" IX="' + s + '">' + r + i + "</Section>";
  }).join("");
}
const tu = (e) => e.icon + (e.type === "system" ? ":tile" : ":plain");
function tM(e, t) {
  const { w: n, h: o, type: a, fontSize: s } = e, i = a === "heading", r = a === "zone", l = i ? 0 : r ? 17 : Math.min(15, Math.round(n * 0.07)), d = t && (a === "symbol" || n < 126), u = t ? Math.max(1, Math.min(a === "symbol" ? 80 : r ? 30 : 46, n - 2 * l, o * (d ? 0.5 : 0.64))) : 0, h = d ? n / 2 : l + u / 2, p = r ? o - Math.min(32, o / 2) : d ? o / 2 + s / 2 + 3 : o / 2, m = { size: u, iconX: h, iconY: p };
  if (!["system", "symbol", "zone", "heading"].includes(a)) {
    const b = A2(e);
    return { x: b.x, y: o - b.y, w: b.w, h: b.h, left: !1 };
  }
  if (d)
    return { x: n / 2, y: o / 2 - u / 2 - 3, w: n - 4, h: Math.max(1, o - u - 4), left: !1, picture: m };
  const v = l + (t ? u + (r ? 9 : 13) : 0), g = Math.max(1, n - v - l);
  return { x: v + g / 2, y: p, w: g, h: r ? Math.min(o, 40) : o, left: !0, picture: m };
}
function nM({ size: e, iconX: t, iconY: n }, o, a) {
  return '<Shape ID="' + a + '" NameU="Icon.' + a + '" Type="Foreign"' + xa + ">" + Yc(t, n, e, e) + Rt({
    LinePattern: 0,
    FillPattern: 0,
    ImgWidth: Ve(e),
    ImgHeight: Ve(e),
    ImgOffsetX: 0,
    ImgOffsetY: 0
  }) + '<ForeignData ForeignType="Bitmap" CompressionType="PNG" CompressionLevel="1"><Rel r:id="rId' + o + '"/></ForeignData></Shape>';
}
function oM(e, t, n) {
  const o = Math.max(9, Math.round(e.fontSize * 0.78)), a = { label: e.detail, color: e.color, fontSize: o, bold: !1 }, s = Math.min(t.h / 2, o * 1.6);
  return '<Shape ID="' + n + '" NameU="Subtitle.' + n + '" Type="Shape"' + xa + ">" + Yc(t.x, t.y - e.fontSize * 0.68, t.w, s) + Rt({ LinePattern: 0, FillPattern: 0 }) + Jc(t.w / 2, s / 2, t.w, s) + Zc({ Role: "Subtitle" }) + Qc(a, t.left) + eu(a) + "</Shape>";
}
function aM(e, t, n) {
  const o = n.images.get(tu(e)), { x: a, y: s, w: i, h: r, type: l, icon: d, detail: u } = e, h = o || u ? "Group" : "Shape", p = tM(e, o), m = { ...e }, v = p.y + (u ? e.fontSize * 0.55 : 0), g = (o ? nM(p.picture, o, n.nextId++) : "") + (u ? oM(e, p, n.nextId++) : "");
  return '<Shape ID="' + t + '" NameU="OneSpace.' + t + '" Type="' + h + '"' + xa + ">" + Yc(a + i / 2, n.page.height - s - r / 2, i, r) + h0(e) + Jc(p.x, v, p.w, p.h) + Zc({ Type: l, Icon: d }) + (n.ports.get(e.id) || "") + Qc(m, p.left) + eM(e) + eu(m) + (g ? "<Shapes>" + g + "</Shapes>" : "") + "</Shape>";
}
function P1(e, t, n, o, a) {
  const s = e.indices.get(t), i = e.nodes.get(t), r = n.x - i.x, l = i.y + i.h - n.y, d = e.connections.get(t) || [], u = d.length;
  d.push(
    '<Row T="Connection" IX="' + u + '">' + wt("X", Ve(r), "Width*" + is(r / i.w)) + wt("Y", Ve(l), "Height*" + is(l / i.h)) + Rt({ DirX: 0, DirY: 0, Type: 0 }) + "</Row>"
  ), e.connections.set(t, d);
  const h = u + 1, p = "Sheet." + s + "!Connections.", m = a ? "Begin" : "End";
  e.links.push(
    '<Connect FromSheet="' + o + '" FromCell="' + m + 'X" FromPart="' + (a ? 9 : 12) + '" ToSheet="' + s + '" ToCell="Connections.X' + h + '" ToPart="' + (100 + u) + '"/>'
  );
  const v = "PAR(PNT(" + p + "X" + h + "," + p + "Y" + h + "))";
  return wt(m + "X", Ve(n.x), v) + wt(m + "Y", Ve(e.page.height - n.y), v) + wt(a ? "BegTrigger" : "EndTrigger", 2, "_XFTRIGGER(Sheet." + s + "!EventXFMod)");
}
function sM(e, t, n, o, a) {
  const s = (d, u) => d >= Math.min(0, u) && d <= Math.max(0, u), i = a && !!n != !!o && e.every((d) => s(d.x - t.x, n) && s(t.y - d.y, o));
  if (i) {
    const d = { x: t.x + n / 2, y: t.y - o / 2 };
    e = [t, d, d, e.at(-1)];
  } else e.length === 1 && (e = [t, t]);
  function r(d, u, h, p, m) {
    const v = h ? u / h : i ? +(m >= 2) : +(m === e.length - 1), g = h || !u ? p + "*" + is(v) : "";
    return wt(d, Ve(u), g);
  }
  const l = e.map(
    ({ x: d, y: u }, h) => '<Row T="' + (h ? "LineTo" : "MoveTo") + '" IX="' + (h + 1) + '">' + r("X", d - t.x, n, "Width", h) + r("Y", t.y - u, o, "Height", h) + "</Row>"
  );
  return '<Section N="Geometry" IX="0">' + Rt({ NoFill: 1, NoLine: 0, NoShow: 0 }) + l.join("") + "</Section>";
}
function iM(e, t, n) {
  const o = t[0], a = Math.min(210, Math.max(28, e.label.length * 9 + 5)), s = t.some((l, d) => {
    const u = t[d - 1];
    return !u || Math.abs(l.x - u.x) > Math.abs(l.y - u.y) ? !1 : (n.x - u.x) * (n.x - l.x) <= 0 && (n.y - u.y) * (n.y - l.y) <= 0;
  }), i = n.x - o.x + (s ? a / 2 + 8 : 0), r = o.y - n.y + (s ? -5 : 7);
  return Jc(i, r, a, 50);
}
function rM(e, t, n) {
  const { points: o, label: a } = Ja(n.page).get(e.id), s = o[0], i = o.at(-1), r = i.x - s.x, l = s.y - i.y, d = n.page.height, u = wt("PinX", Ve(s.x + r / 2), "(BeginX+EndX)*0.5") + wt("PinY", Ve(d - s.y + l / 2), "(BeginY+EndY)*0.5") + wt("Width", Ve(r), "GUARD(EndX-BeginX)") + wt("Height", Ve(l), "GUARD(EndY-BeginY)") + wt("LocPinX", Ve(r / 2), "Width*0.5") + wt("LocPinY", Ve(l / 2), "Height*0.5") + wt("Angle", 0, "GUARD(0 deg)"), h = { label: e.label, fontSize: 15, bold: !1, color: "#445c78" };
  return '<Shape ID="' + t + '" Type="Shape" NameU="Connector.' + t + '"' + xa + ">" + u + P1(n, e.from, s, t, !0) + P1(n, e.to, i, t, !1) + h0(e) + Rt({
    BeginArrow: e.arrows === "both" ? 4 : 0,
    EndArrow: e.arrows === "none" ? 0 : 4,
    BeginArrowSize: 1,
    EndArrowSize: 1,
    ObjType: 2,
    ShapeRouteStyle: e.route === "straight" ? 2 : 1
  }) + iM(e, o, a) + Zc({ Route: e.route, BendX: e.bendX, BendY: e.bendY }) + Qc(h) + sM(o, s, r, l, e.route === "orthogonal" && e.bendX == null) + (e.label ? eu(h) : "") + "</Shape>";
}
function Vs(e) {
  const t = e.map(
    ([n, o, a]) => '<Relationship Id="rId' + n + '" Type="' + o + '" Target="' + a + '"/>'
  );
  return Os + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + t.join("") + "</Relationships>";
}
function lM(e) {
  const t = e.map(
    (n, o) => '<Override PartName="/visio/pages/page' + (o + 1) + '.xml" ContentType="application/vnd.ms-visio.page+xml"/>'
  );
  return Os + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/visio/document.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/><Override PartName="/visio/pages/pages.xml" ContentType="application/vnd.ms-visio.pages+xml"/>' + t.join("") + "</Types>";
}
function cM() {
  return Os + "<VisioDocument" + Xc + '><DocumentSettings TopPage="0" DefaultTextStyle="0" DefaultLineStyle="0" DefaultFillStyle="0" DefaultGuideStyle="0"/><FaceNames><FaceName NameU="Arial"/></FaceNames><StyleSheets><StyleSheet ID="0" NameU="Normal" Name="Normal">' + Rt({
    LineColor: "#617997",
    LineWeight: Ve(2),
    LinePattern: 1,
    FillForegnd: "#ffffff",
    FillPattern: 1,
    ShdwPattern: 0
  }) + "</StyleSheet></StyleSheets><DocumentSheet" + xa + "/></VisioDocument>";
}
function uM(e, t) {
  return '<Page ID="' + t + '" Name="' + kt(e.name) + '" NameU="Page-' + (t + 1) + '" ViewScale="-1" ViewCenterX="' + Ve(e.width / 2) + '" ViewCenterY="' + Ve(e.height / 2) + '"><PageSheet' + xa + ">" + Rt({
    PageWidth: Ve(e.width),
    PageHeight: Ve(e.height),
    PageScale: 1,
    DrawingScale: 1,
    DrawingSizeType: 0,
    DrawingScaleType: 0,
    DrawingResizeType: 0,
    PageShapeSplit: 1
  }) + '</PageSheet><Rel r:id="rId' + (t + 1) + '"/></Page>';
}
function dM(e, t) {
  const n = {
    page: e,
    images: t,
    connections: /* @__PURE__ */ new Map(),
    links: [],
    nodes: new Map(e.shapes.map((r) => [r.id, r])),
    indices: new Map(e.shapes.map((r, l) => [r.id, l + 1])),
    nextId: e.shapes.length + e.connectors.length + 1
  }, o = e.connectors.map((r, l) => rM(r, e.shapes.length + l + 1, n));
  n.ports = new Map(
    [...n.connections].map(([r, l]) => [r, '<Section N="Connection">' + l.join("") + "</Section>"])
  );
  const a = (r) => aM(r, n.indices.get(r.id), n), s = e.shapes.filter(Ft).map(a), i = e.shapes.filter((r) => !Ft(r)).map(a);
  return Os + "<PageContents" + Xc + "><Shapes>" + s.join("") + i.join("") + o.join("") + "</Shapes>" + (n.links.length ? "<Connects>" + n.links.join("") + "</Connects>" : "") + "</PageContents>";
}
class p0 extends Error {
}
function D1() {
  throw new p0(f("Deze Visio-tekening is te groot. Exporteer als GraphML of splits het diagram."));
}
function fM(e, t = /* @__PURE__ */ new Map()) {
  jo(e);
  const n = {};
  let o = ze.expanded;
  function a(r, l) {
    const d = typeof l == "string" ? Ol(l) : l;
    o -= d.length, (d.length > ze.source || o < 0 || typeof l == "string" && (l.match(/</g)?.length || 0) > 16e4) && D1(), n[r] = d;
  }
  a("[Content_Types].xml", lM(e)), a("_rels/.rels", Vs([[1, Kr + "/document", "visio/document.xml"]])), a("visio/document.xml", cM()), a("visio/_rels/document.xml.rels", Vs([[1, Kr + "/pages", "pages/pages.xml"]])), a("visio/pages/pages.xml", Os + "<Pages" + Xc + ">" + e.map(uM).join("") + "</Pages>"), a(
    "visio/pages/_rels/pages.xml.rels",
    Vs(e.map((r, l) => [l + 1, Kr + "/page", "page" + (l + 1) + ".xml"]))
  );
  const s = /* @__PURE__ */ new Map();
  for (const [r, l] of t) {
    const d = s.size + 1;
    a("visio/media/icon" + d + ".png", l), s.set(r, d);
  }
  e.forEach((r, l) => {
    const d = "page" + (l + 1) + ".xml";
    a("visio/pages/" + d, dM(r, s));
    const u = new Set(r.shapes.map((h) => s.get(tu(h))).filter(Boolean));
    u.size && a(
      "visio/pages/_rels/" + d + ".rels",
      Vs([...u].map((h) => [h, f0 + "/image", "../media/icon" + h + ".png"]))
    );
  });
  const i = s$(n, { level: 4 });
  return i.length > ze.source && D1(), i;
}
function v0(e) {
  return `strokeColor=${e.stroke};strokeWidth=${e.strokeWidth};dashed=${Number(e.dashed)};html=0;`;
}
function hM(e) {
  const t = x2(e.icon), n = e.detail ? "osDetail=1;" : "";
  if (!t) return n;
  if (e.type === "symbol") return n + "osIcon=" + e.icon + ";image=" + t + ";";
  const o = e.type === "zone" ? 30 : 46, a = e.type === "zone" ? "top" : "middle";
  return n + "shape=label;imageAlign=left;imageVerticalAlign=" + a + ";imageWidth=" + o + ";imageHeight=" + o + ";spacingLeft=" + (o + 12) + ";osIcon=" + e.icon + ";image=" + t + ";";
}
function pM(e) {
  const { id: t, label: n, type: o, fill: a, color: s, fontSize: i, bold: r, x: l, y: d, w: u, h } = e, p = e.detail ? n + `
` + e.detail : n, m = It.get(o).style + ";whiteSpace=wrap;" + v0(e) + hM(e) + `fillColor=${a};fontColor=${s};fontSize=${i};fontStyle=${Number(r)};`;
  return `<mxCell id="${kt(t)}" value="${kt(p)}" style="${m}" vertex="1" parent="1"><mxGeometry x="${l}" y="${d}" width="${u}" height="${h}" as="geometry"/></mxCell>`;
}
function vM(e) {
  const { id: t, label: n, from: o, to: a, route: s, arrows: i } = e, r = (s === "orthogonal" ? "edgeStyle=orthogonalEdgeStyle;" : "noEdgeStyle=1;") + `startArrow=${i === "both" ? "block" : "none"};endArrow=${i === "none" ? "none" : "block"};` + v0(e);
  return `<mxCell id="${kt(t)}" value="${kt(n)}" style="${r}" edge="1" parent="1" source="${kt(o)}" target="${kt(a)}">` + (e.bendX == null ? '<mxGeometry relative="1" as="geometry"/>' : '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="' + e.bendX + '" y="' + e.bendY + '"/></Array></mxGeometry>') + "</mxCell>";
}
function mM(e) {
  return `<diagram id="${kt(e.id)}" name="${kt(e.name)}"><mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="${e.width}" pageHeight="${e.height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` + e.shapes.map(pM).join("") + e.connectors.map(vM).join("") + "</root></mxGraphModel></diagram>";
}
function gM(e) {
  return '<mxfile host="OneSpace" compressed="false">' + e.map(mM).join("") + "</mxfile>";
}
function m0(e) {
  return new Blob([s0(e)], { type: "application/graphml+xml;charset=utf-8" });
}
function g0(e, t = !0, n = 1) {
  const o = document.createElement("div"), { width: a, height: s } = e, i = Jt(
    "svg",
    {
      width: Math.round(a * n),
      height: Math.round(s * n),
      viewBox: `0 0 ${a} ${s}`,
      role: "img",
      content: t ? gM([e]) : null
    },
    [
      Jt("title", e.name),
      b2(e) ? Jt("metadata", pc) : null,
      Jt("rect", { width: a, height: s, fill: "#fff" }),
      Jt(Zi, { page: e })
    ]
  );
  li(i, o);
  const r = new XMLSerializer().serializeToString(o.firstElementChild);
  return li(null, o), new Blob([r], { type: "image/svg+xml" });
}
function yM(e) {
  const t = new TextEncoder().encode("tEXtCopyright\0" + pc), n = new Uint8Array(t.length + 8), o = new DataView(n.buffer);
  o.setUint32(0, t.length - 4), n.set(t, 4);
  let a = -1;
  for (const s of t) {
    a ^= s;
    for (let i = 0; i < 8; i++) a = a >>> 1 ^ (a & 1 ? 3988292384 : 0);
  }
  return o.setUint32(t.length + 4, ~a), new Blob([e.slice(0, 33), n, e.slice(33)], { type: "image/png" });
}
async function y0(e, t, n, o) {
  const a = URL.createObjectURL(e);
  try {
    const s = new Image();
    await new Promise((l, d) => {
      s.onload = l, s.onerror = d, s.src = a;
    });
    const i = document.createElement("canvas");
    i.width = Math.round(t), i.height = Math.round(n), i.getContext("2d").drawImage(s, 0, 0, i.width, i.height);
    const r = await new Promise((l) => i.toBlob(l, "image/png"));
    if (!r) throw Error(f("De afbeelding kan niet worden geëxporteerd."));
    return o ? yM(r) : r;
  } finally {
    URL.revokeObjectURL(a);
  }
}
function bM(e) {
  const t = Math.min(2, 4096 / e.width, 4096 / e.height);
  return y0(g0(e, !1, t), e.width * t, e.height * t, b2(e));
}
async function wM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const o of n.shapes) {
      if (!pt.has(o.icon)) continue;
      const a = tu(o);
      if (t.has(a)) continue;
      const s = new Blob([k2(o.icon, o.type !== "system", 144)], { type: "image/svg+xml" }), i = await y0(s, 144, 144, pt.get(o.icon).brand);
      t.set(a, new Uint8Array(await i.arrayBuffer()));
    }
  return new Blob([fM(e, t)], { type: "application/vnd.ms-visio.drawing" });
}
async function kM(e, t, n) {
  const o = e.page, a = t.replace(/\.(?:diagram\.svg|drawio(?:\.svg)?|xml|vsdx|graphml)$/i, "").replace(/[/\\]/g, "-") || "Diagram", s = n === "svg" ? "diagram.svg" : n, r = await {
    graphml: () => m0(e.pages),
    vsdx: () => wM(e.pages),
    svg: () => g0(o),
    png: () => bM(o)
  }[n](), l = document.createElement("a");
  l.download = a + "." + s, l.href = URL.createObjectURL(r), l.click(), setTimeout(() => URL.revokeObjectURL(l.href), 3e4);
}
const dt = () => {
  throw Error(f("Ongeldige diagramopdracht of selectie."));
}, In = (e, t) => (n) => Number.isInteger(n) && n >= e && n <= t, Ci = (e) => (t) => typeof t == "string" && t.length <= e && va(t) === t, Tl = (e) => typeof e == "string" && Cn.test(e), b0 = (e) => typeof e == "boolean", I1 = (e) => Array.isArray(e) && e.length <= ze.perPage && e.every(wn) && new Set(e).size === e.length, w0 = {
  label: Ci(ze.label),
  stroke: Tl,
  strokeWidth: In(1, 8),
  dashed: b0
}, R1 = {
  ...w0,
  type: (e) => It.has(e),
  icon: (e) => e === "" || pt.has(e),
  detail: (e) => Ci(120)(e) && !e.includes(`
`),
  x: In(0, ze.side),
  y: In(0, ze.side),
  w: In(Rn, ze.side),
  h: In(Rn, ze.side),
  fill: (e) => e === "none" || Tl(e),
  color: Tl,
  fontSize: In(8, 48),
  bold: b0
}, N1 = {
  ...w0,
  bendX: (e) => e === null || In(0, ze.side)(e),
  bendY: (e) => e === null || In(0, ze.side)(e),
  from: wn,
  to: wn,
  route: (e) => ["orthogonal", "straight"].includes(e),
  arrows: (e) => ["none", "end", "both"].includes(e)
}, Wr = {
  read: { offset: In(0, ze.perPage) },
  openPage: { id: wn },
  select: { ids: I1 },
  addShape: R1,
  addConnector: N1,
  updateShape: { id: wn, ...R1 },
  updateConnector: { id: wn, ...N1 },
  deleteSelection: { ids: I1 },
  undo: {},
  redo: {},
  addPage: { name: Ci(100) },
  template: { name: Ci(30) }
};
function xM(e, t) {
  (!Object.hasOwn(Wr, e) || !t || typeof t != "object" || Array.isArray(t)) && dt(), [Object.prototype, null].includes(Object.getPrototypeOf(t)) || dt();
  for (const [n, o] of Object.entries(t))
    (!Object.hasOwn(Wr[e], n) || !Wr[e][n](o)) && dt();
}
function $M(e, t) {
  (e.x + e.w > t.width || e.y + e.h > t.height) && dt();
}
function k0({ type: e, icon: t, detail: n }) {
  (t && !co(e) || n && !pa(e)) && dt(), e === "symbol" && t === "" && dt();
}
function MM(e, t) {
  t.type || dt(), k0(t);
  const n = { ...t };
  t.icon && t.label == null && (n.label = pt.get(t.icon).name);
  const o = It.get(t.type);
  return (t.w > e.page.width || t.h > e.page.height) && dt(), t.x != null && t.x + (t.w || o.w || 150) > e.page.width && dt(), t.y != null && t.y + (t.h || o.h || 70) > e.page.height && dt(), e.addShape(n.type, n);
}
function x0(e, t) {
  (e.bendX == null != (e.bendY == null) || e.bendX > t.width || e.bendY > t.height) && dt();
}
function B1(e, { id: t, ...n }, o) {
  const a = e.page, s = (o ? a.shapes : a.connectors).find((r) => r.id === t);
  (!s || !Object.keys(n).length) && dt(), o && n.type && n.type !== s.type && (co(n.type) || (n.icon ??= ""), pa(n.type) || (n.detail ??= ""), n.type === "symbol" && !s.icon && (n.icon ??= "server"));
  const i = { ...s, ...n };
  if (o)
    $M(i, a), k0(i);
  else {
    x0(i, a);
    const r = new Set(a.shapes.map((l) => l.id));
    (i.from === i.to || !r.has(i.from) || !r.has(i.to)) && dt();
  }
  return e.update(n, [t]);
}
function CM(e, t, n) {
  switch (t) {
    case "addPage":
      return n.name?.trim() || dt(), e.addPage(n.name.trim());
    case "template":
      return e.template(n.name);
    case "addShape":
      return MM(e, n);
    case "addConnector":
      return x0(n, e.page), e.connect(n.from, n.to, n);
    case "updateShape":
      return B1(e, n, !0);
    case "updateConnector":
      return B1(e, n, !1);
    case "deleteSelection": {
      const o = new Set(e.selection);
      return (!n.ids?.length || n.ids.length !== o.size || n.ids.some((a) => !o.has(a))) && dt(), e.remove();
    }
    case "undo":
    case "redo":
      return e.history(t === "redo");
    default:
      dt();
  }
}
function nu(e, t = 0, n = null) {
  if (!e.ready) return { ready: !1 };
  const { id: o, name: a, width: s, height: i, shapes: r, connectors: l } = e.page, d = n ? e.selection.filter((m) => n.ids.has(m)) : e.selection, u = new Set(d), p = en(e.page).filter((m) => !n || n.ids.has(m.id)).sort((m, v) => Number(u.has(v.id)) - Number(u.has(m.id))).slice(t, t + 40);
  return {
    ready: !0,
    readOnly: !e.editable,
    page: { id: o, name: a, width: s, height: i },
    pages: e.pages.filter((m) => !n || n.pages.has(m.id)).map(({ id: m, name: v }) => ({ id: m, name: v })),
    shapeCount: r.length,
    connectorCount: l.length,
    selection: d.slice(0, 40),
    selectionCount: d.length,
    items: p.map((m) => ({
      ...m,
      label: m.label.slice(0, 160).toWellFormed(),
      labelTruncated: m.label.length > 160
    })),
    offset: t,
    truncated: t + p.length < r.length + l.length,
    canUndo: e.canUndo,
    canRedo: e.canRedo
  };
}
async function SM(e, t, n = {}) {
  try {
    (!e.ready || typeof t != "string" || !t.startsWith("diagram.")) && dt();
    const o = t.slice(8);
    if (xM(o, n), o === "read") return { ok: !0, ...nu(e, n.offset) };
    if (o === "openPage")
      e.openPage(n.id) || dt();
    else if (o === "select") {
      const a = new Set(en(e.page).map((s) => s.id));
      (!n.ids || !n.ids.every((s) => a.has(s))) && dt(), e.select([...n.ids]);
    } else {
      if (!e.editable) throw Error(f("Dit diagram is alleen-lezen."));
      CM(e, o, n) || dt();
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
function $0(e) {
  const t = e.getBoundingClientRect(), n = Math.max(0, t.left), o = Math.max(0, t.top), a = Math.min(window.innerWidth, t.right), s = Math.min(window.innerHeight, t.bottom);
  return (i) => {
    const r = i.getBoundingClientRect();
    return Math.max(r.left, n) < Math.min(r.right, a) && Math.max(r.top, o) < Math.min(r.bottom, s);
  };
}
function zM(e, t) {
  const n = /* @__PURE__ */ new Set(), o = t.querySelector(".od-viewport");
  if (!o || t.querySelector(".od-curtain")) return n;
  const a = $0(o);
  for (const s of o.querySelectorAll(".od-sheet [data-item]")) {
    if (!a(s)) continue;
    const i = s.querySelector("text");
    i?.textContent && !a(i) || n.add(s.dataset.item);
  }
  for (const s of e.page.connectors)
    (!n.has(s.from) || !n.has(s.to)) && n.delete(s.id);
  return n;
}
function M0(e, t) {
  return !!(t?.busy || e?.querySelector('.od-inspector :is(input:not([type="search"]),select,textarea):focus:not([readonly]):enabled'));
}
function _M(e, t, n) {
  if (!e.ready || !t?.isConnected || !t.getClientRects().length) return { ready: !1 };
  const o = t.querySelector(".od-tabs");
  if (!o) return { ready: !1 };
  const a = $0(o), s = new Set([...o.querySelectorAll("[data-page]")].filter(a).map((l) => l.dataset.page)), i = M0(t, n), r = i ? /* @__PURE__ */ new Set() : zM(e, t);
  return { ...nu(e, 0, { ids: r, pages: s }), pending: i };
}
function EM(e, t) {
  const n = /* @__PURE__ */ Le([Hn()]), o = /* @__PURE__ */ F(0), a = /* @__PURE__ */ Le([]), s = V(() => n.value[o.value]), i = V(() => {
    const G = new Set(a.value);
    return en(s.value).filter((te) => G.has(te.id));
  }), r = V(() => i.value.length === 1 ? i.value[0] : null), l = /* @__PURE__ */ F(!1), d = V(() => l.value && e.active && !e.readOnly), u = /* @__PURE__ */ Le([]), h = /* @__PURE__ */ Le([]), p = V(() => d.value && !!u.value.length), m = V(() => d.value && !!h.value.length), v = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F("select"), b = /* @__PURE__ */ F(!0);
  let x = n.value, k = "", C = null, S = 0;
  function z(G) {
    jo(G.pages), x = n.value = G.pages, G.converted && t("converted"), l.value = !0, t("ready");
  }
  function O() {
    x = n.value, k = "";
  }
  function A(G) {
    a.value = G, k = "";
  }
  function q() {
    return { pages: n.value, index: o.value, selection: a.value };
  }
  function R(G) {
    n.value = G.pages, o.value = G.index, A(G.selection), v.value = "", g.value = "select", t("dirty", n.value !== x);
  }
  function B(G, te = a.value, D = "", ae = o.value) {
    if (!d.value) return !1;
    try {
      jo(G);
    } catch (Oe) {
      return v.value = Oe.message, !1;
    }
    return (!D || k !== D) && (u.value = [...u.value.slice(-59), q()]), h.value = [], R({ pages: G, index: ae, selection: te }), k = D, !0;
  }
  function W(G, te, D) {
    return s.value === G ? !1 : B(n.value.with(o.value, G), te, D);
  }
  function J(G = !1) {
    const [te, D] = G ? [h, u] : [u, h];
    return !d.value || !te.value.length ? !1 : (D.value = [...D.value, q()], R(te.value.at(-1)), te.value = te.value.slice(0, -1), !0);
  }
  function ue(G) {
    const te = n.value.findIndex((D) => D.id === G);
    return te < 0 ? !1 : (o.value = te, g.value = "select", A([]), !0);
  }
  function se(G) {
    const te = n.value.length + 1, D = Hn($o(n.value, "p"), G || f("Pagina {number}", { number: te }));
    return B([...n.value, D], [], "", te - 1);
  }
  function oe() {
    const G = f("Kopie van {name}", { name: s.value.name }).slice(0, 100).toWellFormed(), te = { ...s.value, id: $o(n.value, "p"), name: G };
    return B(n.value.toSpliced(o.value + 1, 0, te), [], "", o.value + 1);
  }
  function L() {
    const G = Vo(i.value.filter((j) => j.type));
    if (!G) return !1;
    const te = Math.max(0, G.x - 20), D = Math.max(0, G.y - 62), ae = Math.min(s.value.width, G.x + G.w + 20) - te, Oe = Math.min(s.value.height, G.y + G.h + 20) - D, _ = ma($o(en(s.value), "s"), "zone", { x: te, y: D, w: ae, h: Oe });
    return W({ ...s.value, shapes: [_, ...s.value.shapes] }, [_.id]);
  }
  function E() {
    if (n.value.length === 1) return !1;
    const G = n.value.filter((te, D) => D !== o.value);
    return B(G, [], "", Math.min(o.value, G.length - 1));
  }
  function I(G, te, D) {
    const ae = M3(s.value, G, te, D);
    return W({ ...s.value, shapes: [...s.value.shapes, ae] }, [ae.id]);
  }
  function U(G, te, D) {
    const ae = (_) => s.value.shapes.some((j) => j.id === _);
    if (!ae(G) || !ae(te) || G === te) return !1;
    const Oe = ms($o(en(s.value), "c"), G, te, D);
    return W({ ...s.value, connectors: [...s.value.connectors, Oe] }, [Oe.id]);
  }
  function re(G, te = a.value, D = "") {
    const ae = ul(s.value, te, G);
    if (te.length === 1 && (G.x != null || G.y != null)) {
      const Oe = s.value.shapes.find((_) => _.id === te[0] && Ft(_));
      if (Oe) return W(S2(s.value, ae, [Oe]), te, D);
    }
    return W(ae, te, D);
  }
  function ee(G, te) {
    const D = va(te).slice(0, 1024).toWellFormed();
    return D !== G.label && re({ label: D }, [G.id], "label-" + G.id);
  }
  function ce(G = !1) {
    if (!d.value || !a.value.length) return !1;
    const te = Ju(s.value, a.value);
    if (G) {
      const D = new Set(en(te).map((ae) => ae.id));
      if (a.value.some((ae) => !D.has(ae)))
        return v.value = f("Selecteer beide uiteinden van de verbinding om te knippen."), !1;
      if (!W(Yu(s.value, [...D]), [])) return !1;
    }
    return te.shapes.length ? (C = te, S = 0, !0) : !1;
  }
  function pe(G = !1) {
    const te = G ? Ju(s.value, a.value) : C;
    if (!te?.shapes.length) return !1;
    const D = S3(s.value, te, G ? 30 : 30 * ++S);
    return W(D.page, D.selection);
  }
  function Ce() {
    return !!a.value.length && W(Yu(s.value, a.value), []);
  }
  function he(G) {
    if (!i.value.some((D) => D.type)) return !1;
    const te = C2(s.value, fc(s.value, a.value), G, !1);
    return W(te.page, a.value, "nudge");
  }
  return Yl({
    pages: n,
    index: o,
    page: s,
    selection: a,
    selected: i,
    single: r,
    ready: l,
    editable: d,
    notice: v,
    tool: g,
    grid: b,
    canUndo: p,
    canRedo: m,
    initialize: z,
    saved: O,
    select: A,
    replace: W,
    history: J,
    openPage: ue,
    addPage: se,
    removePage: E,
    duplicatePage: oe,
    frame: L,
    addShape: I,
    connect: U,
    update: re,
    label: ee,
    copy: () => ce(),
    cut: () => ce(!0),
    paste: pe,
    remove: Ce,
    nudge: he,
    arrange: (G) => W(I3(s.value, a.value, G)),
    template: (G) => W(mc(s.value, G), [])
  });
}
function OM(e, t) {
  const n = t.shiftKey ? 10 : 1, o = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
  if (!Object.hasOwn(o, t.key) || !e.selected.some((i) => i.type)) return !1;
  const [a, s] = o[t.key];
  return e.nudge({ x: a, y: s }), !0;
}
function jM(e, t, n) {
  const o = {
    a: () => e.select(en(e.page).map((a) => a.id)),
    d: () => e.paste(!0),
    c: () => e.copy(),
    x: () => e.cut(),
    v: () => e.paste(),
    y: () => e.history(!0),
    z: () => e.history(t.shiftKey)
  };
  Object.hasOwn(o, n) && (!e.editable && n !== "a" || (o[n](), t.preventDefault()));
}
function AM(e, t, n, o) {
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
  else return OM(e, n);
  return !0;
}
function LM(e, t, n) {
  if (n.defaultPrevented || n.isComposing || n.target.closest("input,textarea,select,[contenteditable]"))
    return;
  const o = n.key.toLowerCase();
  if (o === "escape") {
    t.cancel(), e.tool !== "connect" && e.select([]), e.tool = "select";
    return;
  }
  if (!n.altKey) {
    if (n.ctrlKey || n.metaKey) {
      jM(e, n, o);
      return;
    }
    if (!n.target.closest("button")) {
      if (o === "[" || o === "]") t.browse(o === "[" ? -1 : 1);
      else if (o === "0") t.fit();
      else if (o === "+" || o === "=") t.zoomBy(1.2);
      else if (o === "-") t.zoomBy(1 / 1.2);
      else if (!AM(e, t, n, o)) return;
      n.preventDefault();
    }
  }
}
const TM = ["aria-label"], PM = { class: "od-body" }, DM = ["aria-label"], IM = { class: "od-stage" }, RM = {
  key: 1,
  class: "od-notice",
  role: "alert"
}, NM = ["aria-label"], BM = ["data-page", "aria-current", "title", "onClick"], VM = ["aria-live", "title"], qM = {
  key: 0,
  class: "od-sr"
}, FM = {
  key: 0,
  class: "od-connect-keys",
  "aria-hidden": "true"
}, HM = { class: "od-zoom" }, UM = {
  key: 1,
  role: "status",
  class: "od-loading"
}, KM = /* @__PURE__ */ Object.assign({ name: "DiagramEditor" }, {
  __name: "Diagrams",
  props: {
    active: Boolean,
    source: { type: Blob, default: null },
    filename: { type: String, default: "Diagram.graphml" },
    readOnly: Boolean
  },
  emits: ["ready", "error", "dirty", "converted"],
  setup(e, { expose: t, emit: n }) {
    const o = e, a = n, s = EM(o, a), i = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(!0), d = /* @__PURE__ */ F(!0), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(""), v = V(
      () => s.editable && !s.page.shapes.length && p.value !== s.page.id
    ), g = V(() => s.editable && s.tool === "connect");
    function b(E) {
      return E.label.trim().replace(/\s+/g, " ") || It.get(E.type).name;
    }
    function x(E) {
      if (E.type) {
        const U = It.get(E.type).name, re = b(E);
        return re === U ? U : re + " · " + U;
      }
      const I = (U) => b(s.page.shapes.find((re) => re.id === U));
      return f("Verbinding") + " · " + z2(E, I);
    }
    const k = V(() => {
      const E = g.value ? r.value?.candidate : s.single;
      if (!E) return "";
      const { shapes: I, connectors: U } = s.page, re = E.type ? I.indexOf(E) : I.length + U.indexOf(E);
      return f("Object {index} van {total}", {
        index: re + 1,
        total: I.length + (g.value ? 0 : U.length)
      });
    }), C = V(() => {
      if (g.value) {
        if (s.page.shapes.length < 2) return f("Je hebt minstens twee vormen nodig.");
        const E = s.single?.type && b(s.single), I = r.value?.candidate, U = f(E ? "Kies een doelvorm" : "Kies een beginvorm");
        return [I ? b(I) : U, E && f("Van") + " " + E].filter(Boolean).join(" · ");
      }
      return s.single ? f("{name} geselecteerd", { name: x(s.single) }) : s.selection.length ? f("{number} geselecteerd", { number: s.selection.length }) : f("{shapes} vormen · {links} verbindingen", {
        shapes: s.page.shapes.length,
        links: s.page.connectors.length
      });
    });
    let S, z = !1, O = "";
    function A(E) {
      if (E < 1) return;
      const I = E < 760 ? "narrow" : E < 1110 ? "medium" : "wide";
      I !== O && (O = I, u.value = O === "narrow", l.value = !u.value, d.value = O === "wide");
    }
    function q() {
      l.value = !l.value, l.value && O !== "wide" && (d.value = !1);
    }
    function R() {
      d.value = !d.value, d.value && O !== "wide" && (l.value = !1);
    }
    function B() {
      l.value = d.value = !1;
    }
    function W() {
      u.value && B(), r.value?.focus();
    }
    function J() {
      r.value?.cancel(), s.tool = "select", W();
    }
    function ue(E, I) {
      const U = pt.has(I) ? { icon: I, label: pt.get(I).name } : {};
      s.addShape(E, U, r.value?.center()), W();
    }
    function se(E) {
      E ? s.template(E) : p.value = s.page.id, W();
    }
    async function oe(E) {
      try {
        await kM(s, o.filename, E);
      } catch (I) {
        s.notice = I instanceof p0 ? I.message : f("Het diagram kan niet worden geëxporteerd.");
      }
    }
    function L(E) {
      !o.active || !r.value || (u.value && E.key === "Escape" && B(), LM(s, r.value, E));
    }
    return we(
      () => o.active,
      (E) => {
        E || r.value?.cancel();
      }
    ), we(
      () => s.page.id,
      async () => {
        await ot(), i.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    ), rt(async () => {
      S = new ResizeObserver(([E]) => A(E.contentRect.width)), S.observe(i.value), A(i.value.clientWidth);
      try {
        const E = await Z$(o.source, o.filename);
        z || s.initialize(E);
      } catch (E) {
        if (z) return;
        m.value = E instanceof Eo ? E.message : f("Kan dit diagram niet openen. Controleer het bestandsformaat, de grootte en de inhoud."), a("error", m.value);
      }
    }), et(() => {
      z = !0, S?.disconnect();
    }), t({
      async serialize() {
        if (!s.ready) throw Error(f("Het diagram is nog niet klaar."));
        return m0(s.pages);
      },
      saved: s.saved,
      context: () => o.active ? nu(s) : { ready: !1 },
      visibleContext: () => o.active ? _M(s, i.value, r.value) : { ready: !1 },
      async execute(E, I) {
        return o.active ? M0(i.value, r.value) ? { ok: !1, error: f("Rond de huidige bewerking eerst af.") } : SM(s, E, I) : { ok: !1, error: f("Dit diagram is niet actief.") };
      }
    }), (E, I) => (y(), $("section", {
      ref_key: "root",
      ref: i,
      class: "os-diagrams",
      "aria-label": c(f)("Diagrameditor"),
      onKeydown: L,
      onFocusin: I[10] || (I[10] = (U) => h.value = U.target.matches("input,textarea")),
      onFocusout: I[11] || (I[11] = (U) => h.value = !1)
    }, [
      c(s).ready ? (y(), $(X, { key: 0 }, [
        P(Sw, {
          editor: c(s),
          shelf: l.value,
          panel: d.value,
          onShelf: q,
          onPanel: R,
          onFocus: W,
          onDownload: oe,
          onFit: I[0] || (I[0] = (U) => r.value?.fit())
        }, null, 8, ["editor", "shelf", "panel"]),
        w("div", PM, [
          u.value && (l.value && c(s).editable || d.value) ? (y(), $("button", {
            key: 0,
            class: "od-curtain",
            "aria-label": c(f)("Zijpanelen sluiten"),
            onClick: B
          }, null, 8, DM)) : T("", !0),
          l.value && c(s).editable ? (y(), Q(Jw, {
            key: 1,
            editor: c(s),
            onInsert: ue,
            onClose: I[1] || (I[1] = (U) => l.value = !1)
          }, null, 8, ["editor"])) : T("", !0),
          w("div", IM, [
            P(Ax, {
              ref_key: "canvas",
              ref: r,
              editor: c(s)
            }, null, 8, ["editor"]),
            v.value ? (y(), Q(Nx, {
              key: 0,
              onChoose: se,
              onDismiss: I[2] || (I[2] = (U) => se())
            })) : T("", !0),
            c(s).notice ? (y(), $("div", RM, [
              ie(M(c(s).notice), 1),
              P(Xe, {
                icon: c(ht),
                name: c(f)("Sluiten"),
                onClick: I[3] || (I[3] = (U) => c(s).notice = "")
              }, null, 8, ["icon", "name"])
            ])) : T("", !0)
          ]),
          d.value ? (y(), Q(lx, {
            key: 2,
            editor: c(s),
            onClose: I[4] || (I[4] = (U) => d.value = !1)
          }, null, 8, ["editor"])) : T("", !0)
        ]),
        w("div", {
          class: Ue(["od-foot", { "od-connecting": g.value }])
        }, [
          w("div", {
            class: "od-tabs",
            role: "group",
            "aria-label": c(f)("Pagina’s")
          }, [
            (y(!0), $(X, null, ge(c(s).pages, (U) => (y(), $("button", {
              key: U.id,
              "data-page": U.id,
              "aria-current": U.id === c(s).page.id ? "page" : null,
              title: U.name,
              onClick: (re) => c(s).openPage(U.id)
            }, [
              w("span", null, M(U.name), 1)
            ], 8, BM))), 128))
          ], 8, NM),
          c(s).editable ? (y(), Q(Xe, {
            key: 0,
            class: "od-add-page",
            icon: c(Un),
            name: c(f)("Pagina toevoegen"),
            onClick: I[5] || (I[5] = (U) => c(s).addPage())
          }, null, 8, ["icon", "name"])) : T("", !0),
          w("div", {
            class: "od-summary",
            role: "status",
            "aria-live": h.value ? "off" : "polite",
            "aria-atomic": "true",
            title: C.value
          }, [
            ie(M(C.value), 1),
            k.value ? (y(), $("span", qM, " · " + M(k.value), 1)) : T("", !0)
          ], 8, VM),
          g.value ? (y(), $(X, { key: 1 }, [
            c(s).page.shapes.length >= 2 ? (y(), $("span", FM, "← → · " + M(c(f)("Enter")), 1)) : T("", !0),
            P(Xe, {
              icon: c(ht),
              name: c(f)("Annuleren"),
              onClick: J
            }, null, 8, ["icon", "name"])
          ], 64)) : T("", !0),
          w("div", HM, [
            c(s).selected.some((U) => U.type) ? (y(), Q(Xe, {
              key: 0,
              icon: c(Pc),
              name: c(f)("Inzoomen op selectie"),
              onClick: I[6] || (I[6] = (U) => r.value.zoomSelection())
            }, null, 8, ["icon", "name"])) : T("", !0),
            P(Xe, {
              icon: c(ns),
              class: "od-zoom-step",
              name: c(f)("Uitzoomen"),
              disabled: r.value?.zoom <= 0.02,
              onClick: I[7] || (I[7] = (U) => r.value.zoomBy(1 / 1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            w("output", null, M(Math.round((r.value?.zoom || 1) * 100)) + "%", 1),
            P(Xe, {
              class: "od-zoom-step",
              icon: c(Un),
              name: c(f)("Inzoomen"),
              disabled: r.value?.zoom >= 4,
              onClick: I[8] || (I[8] = (U) => r.value.zoomBy(1.2))
            }, null, 8, ["icon", "name", "disabled"]),
            P(Xe, {
              icon: c(nf),
              name: c(f)("Pagina passend maken"),
              "aria-pressed": r.value?.fitted,
              onClick: I[9] || (I[9] = (U) => r.value.fit())
            }, null, 8, ["icon", "name", "aria-pressed"])
          ])
        ], 2)
      ], 64)) : (y(), $("p", UM, M(m.value || c(f)("Diagram laden…")), 1))
    ], 40, TM));
  }
}), WM = { class: "pe-top" }, GM = { class: "pe-group-actions" }, XM = ["disabled", "title", "aria-label"], ZM = ["disabled", "title", "aria-label"], YM = ["disabled", "title", "aria-label"], JM = { class: "pe-group-actions" }, QM = ["disabled", "aria-pressed", "title"], eC = ["disabled", "aria-pressed"], V1 = "B", tC = {
  __name: "PhotoActions",
  props: {
    locked: Boolean,
    pending: Boolean,
    status: { type: Object, required: !0 },
    compare: Boolean,
    canCompare: Boolean,
    exporting: Boolean
  },
  emits: ["undo", "redo", "reset", "compare", "export"],
  setup(e, { emit: t }) {
    const n = t;
    return (o, a) => (y(), $("div", WM, [
      w("div", GM, [
        w("button", {
          type: "button",
          disabled: e.locked || !e.pending && !e.status.canUndo,
          class: "pe-icon",
          title: c(f)("Ongedaan maken"),
          "aria-label": c(f)("Ongedaan maken"),
          onClick: a[0] || (a[0] = (s) => n("undo"))
        }, [
          P(c(rr))
        ], 8, XM),
        w("button", {
          type: "button",
          disabled: e.locked || e.pending || !e.status.canRedo,
          class: "pe-icon",
          title: c(f)("Opnieuw uitvoeren"),
          "aria-label": c(f)("Opnieuw uitvoeren"),
          onClick: a[1] || (a[1] = (s) => n("redo"))
        }, [
          P(c(Tc))
        ], 8, ZM),
        w("button", {
          type: "button",
          class: "pe-reset-all",
          disabled: e.locked || e.pending || !e.status.changed,
          title: c(f)("Alle bewerkingen herstellen"),
          "aria-label": c(f)("Alle bewerkingen herstellen"),
          onClick: a[2] || (a[2] = (s) => n("reset"))
        }, [
          P(c(qo)),
          w("span", null, M(c(f)("Herstellen")), 1)
        ], 8, YM)
      ]),
      w("div", JM, [
        w("button", {
          type: "button",
          disabled: e.locked || e.pending || !e.canCompare,
          "aria-pressed": e.compare,
          "aria-keyshortcuts": V1,
          title: c(f)("Vergelijk kleuren met behoud van uitsnede en afschermingen"),
          onClick: a[3] || (a[3] = (s) => n("compare"))
        }, [
          P(c(K2)),
          ie(M(c(f)("Vergelijken")), 1),
          w("kbd", { "aria-hidden": "true" }, M(V1))
        ], 8, QM),
        w("button", {
          type: "button",
          class: "pe-export",
          disabled: e.locked,
          "aria-pressed": e.exporting,
          onClick: a[4] || (a[4] = (s) => n("export"))
        }, [
          P(c(To)),
          ie(M(c(f)("Exporteren")), 1)
        ], 8, eC)
      ])
    ]));
  }
}, nC = ["aria-label"], oC = ["title", "aria-label", "disabled", "aria-pressed", "tabindex", "onFocus", "onClick"], aC = {
  __name: "PhotoTools",
  props: { tool: { type: String, required: !0 }, locked: Boolean },
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = [
      ["adjust", a8, f("Aanpassen")],
      ["filters", of, f("Filters")],
      ["crop", ag, f("Bijsnijden")],
      ["retouch", bi, f("Retouche")],
      ["text", hf, f("Tekst")],
      ["redact", n8, f("Afschermen")]
    ], s = /* @__PURE__ */ F(0);
    function i() {
      s.value = Math.max(
        0,
        a.findIndex(([l]) => l === n.tool)
      );
    }
    we(() => n.tool, i, { immediate: !0 });
    function r(l) {
      if (l.altKey || l.ctrlKey || l.metaKey || l.shiftKey) return;
      const { currentTarget: d, key: u } = l;
      if (u === "Home") s.value = 0;
      else if (u === "End") s.value = a.length - 1;
      else if (u === "ArrowLeft" || u === "ArrowRight") {
        const h = getComputedStyle(d).direction === "rtl", p = u === "ArrowRight" !== h ? 1 : -1;
        s.value = (s.value + p + a.length) % a.length;
      } else return;
      l.preventDefault(), d.children[s.value].focus();
    }
    return (l, d) => (y(), $("div", {
      class: "pe-tools",
      role: "toolbar",
      "aria-label": c(f)("Fotogereedschap"),
      onKeydown: r,
      onFocusout: d[0] || (d[0] = (u) => !u.currentTarget.contains(u.relatedTarget) && i())
    }, [
      (y(), $(X, null, ge(a, ([u, h, p], m) => w("button", {
        type: "button",
        key: u,
        title: p,
        "aria-label": p,
        disabled: e.locked,
        "aria-pressed": e.tool === u,
        tabindex: s.value === m ? 0 : -1,
        onFocus: (v) => s.value = m,
        onClick: (v) => o("select", u)
      }, [
        (y(), Q(xt(h))),
        w("span", null, M(p), 1)
      ], 40, oC)), 64))
    ], 40, nC));
  }
}, Te = (e, t, n) => Math.min(n, Math.max(t, e));
function ou({ width: e, height: t }) {
  return { x: 0, y: 0, width: e, height: t };
}
function po([e, t, n, o, a, s], [i, r, l, d, u, h]) {
  return [e * i + n * r, t * i + o * r, e * l + n * d, t * l + o * d, e * u + n * h + a, t * u + o * h + s];
}
function Fo(e, t) {
  const [n, o, a, s, i, r] = po(e, t.matrix), l = i + n * t.width + a * t.height, d = r + o * t.width + s * t.height, u = Math.floor(Math.min(i, l)), h = Math.floor(Math.min(r, d));
  return [u, h, Math.ceil(Math.max(i, l)) - u, Math.ceil(Math.max(r, d)) - h];
}
function Si(e, t, n, o) {
  const a = e.layers.map((s) => ({ ...s, matrix: po(t, s.matrix) }));
  return { ...e, matrix: po(t, e.matrix), layers: a, width: n, height: o };
}
function sC(e, t) {
  const { width: n, height: o } = e;
  return t === 180 ? Si(e, [-1, 0, 0, -1, n, o], n, o) : Si(e, t === 90 ? [0, 1, -1, 0, o, 0] : [0, -1, 1, 0, 0, n], o, n);
}
function iC(e, t) {
  const { width: n, height: o } = e;
  return Si(e, t === "horizontal" ? [-1, 0, 0, 1, n, 0] : [1, 0, 0, -1, 0, o], n, o);
}
function $a(e, t, n) {
  return n ? e > t * n ? { width: Math.max(1, Math.round(t * n)), height: t } : { width: e, height: Math.max(1, Math.round(e / n)) } : { width: e, height: t };
}
function C0(e, t) {
  const { width: n, height: o } = $a(e.width, e.height, t);
  return { x: Math.floor((e.width - n) / 2), y: Math.floor((e.height - o) / 2), width: n, height: o };
}
function zi(e, t, n, o) {
  return {
    ...e,
    x: Te(Math.round(e.x + n), 0, t.width - e.width),
    y: Te(Math.round(e.y + o), 0, t.height - e.height)
  };
}
function rC(e, t, n, o, a) {
  if (n === "x" || n === "y")
    return zi(e, t, n === "x" ? o - e.x : 0, n === "y" ? o - e.y : 0);
  const s = t.width - e.x, i = t.height - e.y;
  let r = n === "width" ? Te(o, 1, s) : e.width, l = n === "height" ? Te(o, 1, i) : e.height;
  return a && (n === "width" ? l = i : r = s), { ...e, ...$a(r, l, a) };
}
function lC(e, t, n, o) {
  const a = Te(Math.round(t.x), 0, n.width) - e.x, s = Te(Math.round(t.y), 0, n.height) - e.y, { width: i, height: r } = $a(Math.max(1, Math.abs(a)), Math.max(1, Math.abs(s)), o);
  return zi({ x: e.x, y: e.y, width: i, height: r }, n, a < 0 ? -i : 0, s < 0 ? -r : 0);
}
const au = /* @__PURE__ */ new WeakMap(), S0 = /* @__PURE__ */ new WeakMap();
let cC = 0;
function uC(e, t, n, o, a) {
  const s = Object.freeze({ id: ++cC, pixels: e.width * e.height * (a ? 2 : 1) });
  return a && S0.set(s, a), au.set(s, e), {
    kind: "patch",
    tile: s,
    effect: n,
    sealed: o,
    matrix: [1, 0, 0, 1, t.x, t.y],
    width: t.width,
    height: t.height
  };
}
function dC(e, t) {
  if (!au.has(e.tile)) throw new Error(f("Ongeldige selectie."));
  const n = /* @__PURE__ */ new Set([e.tile]);
  for (const a of t) for (const s of a.layers) s.kind === "patch" && n.add(s.tile);
  let o = 0;
  for (const a of n) o += a.pixels;
  if (o > 16e6) throw new Error(f("Bewaar een kopie en open deze opnieuw om meer gebieden te retoucheren."));
  return e;
}
function fC(e, t, n) {
  const [o, a, s, i] = Fo(t, n), [r, l, d, u] = e;
  return [
    Math.sign(r) * s / n.width,
    Math.sign(l) * i / n.width,
    Math.sign(d) * s / n.height,
    Math.sign(u) * i / n.height,
    r + d < 0 ? o + s : o,
    l + u < 0 ? a + i : a
  ];
}
function su(e, t, n) {
  for (const o of t.layers) {
    if (o.kind !== "patch") continue;
    const a = au.get(o.tile);
    if (!a) throw new Error(f("Ongeldige selectie."));
    const s = po(n, o.matrix);
    e.setTransform(...o.sealed ? fC(s, n, o) : s), o.sealed && (o.coversCaptions ? (e.fillStyle = "#000", e.fillRect(0, 0, o.width, o.height)) : e.clearRect(0, 0, o.width, o.height));
    const i = S0.get(o.tile);
    i && (e.globalCompositeOperation = "destination-out", e.drawImage(i, 0, 0, o.width, o.height), e.globalCompositeOperation = "lighter"), o.effect === "erase" && (e.globalCompositeOperation = "destination-out"), o.effect === "keep" && (e.globalCompositeOperation = "destination-in"), (o.effect === "blur" || o.effect === "mosaic") && (e.globalCompositeOperation = "source-atop"), e.drawImage(a, 0, 0, o.width, o.height), e.globalCompositeOperation = "source-over";
  }
}
function z0(e, t, n) {
  const o = n ? e.layers.slice(0, -1) : e.layers;
  if (n && (e.layers.at(-1)?.kind !== "mask" || !t.sealed)) throw new Error(f("Ongeldige selectie."));
  return { ...e, layers: [...o, t] };
}
const iu = { exposure: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0 }, Pl = ["original", "vivid", "warm", "cool", "mono", "fade"], _i = 80, _0 = 120, hC = 60;
function pC({ width: e, height: t }) {
  return { width: e, height: t, matrix: [1, 0, 0, 1, 0, 0], adjustments: { ...iu }, filter: "original", layers: [] };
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
function ta(e, t, n = []) {
  Vt(t.every((o) => Object.hasOwn(e, o))), Vt(Object.keys(e).every((o) => t.includes(o) || n.includes(o)));
}
function Dl(e, t) {
  ta(t, ["x", "y", "width", "height"]);
  const { x: n, y: o, width: a, height: s } = t;
  return Vt(Nn(a, 1, e.width) && Nn(s, 1, e.height)), Vt(Nn(n, 0, e.width - a) && Nn(o, 0, e.height - s)), { x: n, y: o, width: a, height: s };
}
function E0(e, t) {
  if (e.layers.length >= _i)
    throw new Error(f("Je kunt maximaal {count} bewerkingen toevoegen.", { count: _i }));
  return { ...e, layers: [...e.layers, t] };
}
function O0(e, t) {
  ta(t, ["x", "y", "text", "size"], ["color", "opacity"]);
  const { x: n, y: o, text: a, size: s, color: i = "#ffffff", opacity: r = 100 } = t;
  return Vt(typeof a == "string" && a.length <= _0 && a.trim()), Vt(!/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(a)), Vt(Nn(s, 1, Math.min(e.height, 2048)) && Nn(r, 1, 100)), Vt(Nn(n, 0, e.width - 1) && Nn(o, 0, e.height - s)), Vt(i === "#ffffff" || i === "#000000"), E0(e, {
    kind: "text",
    text: a,
    size: s,
    color: i,
    opacity: r,
    maxWidth: e.width - n,
    matrix: [1, 0, 0, 1, n, o]
  });
}
function ru({ x: e, y: t, width: n, height: o }) {
  return { kind: "mask", width: n, height: o, matrix: [1, 0, 0, 1, e, t] };
}
function vC(e, t, n) {
  switch (t) {
    case "photo.adjust": {
      const o = Object.keys(n);
      return Vt(o.length && o.every((a) => Object.hasOwn(iu, a) && Nn(n[a], -100, 100))), { ...e, adjustments: { ...e.adjustments, ...n } };
    }
    case "photo.filter":
      return ta(n, ["name"]), Vt(Pl.includes(n.name)), { ...e, filter: n.name };
    case "photo.rotate":
      return ta(n, ["degrees"]), Vt([-90, 90, 180].includes(n.degrees)), sC(e, n.degrees);
    case "photo.flip":
      return ta(n, ["axis"]), Vt(["horizontal", "vertical"].includes(n.axis)), iC(e, n.axis);
    case "photo.crop": {
      const { x: o, y: a, width: s, height: i } = Dl(e, n);
      return Si(e, [1, 0, 0, 1, -o, -a], s, i);
    }
    case "photo.redact":
      return E0(e, ru(Dl(e, n)));
    case "photo.text":
      return O0(e, n);
    default:
      throw new Error(f("Onbekende fotobewerking."));
  }
}
function qs(e, t) {
  return e === t || JSON.stringify(e) === JSON.stringify(t);
}
function mC(e) {
  const t = pC(e);
  let n = t, o = t, a = null;
  const s = [], i = [], r = () => {
    a = null;
  }, l = () => {
    r(), o = n;
  };
  function d(m, v = {}, g = null) {
    if (Vt(v && typeof v == "object" && [Object.prototype, null].includes(Object.getPrototypeOf(v))), ["photo.undo", "photo.redo", "photo.reset"].includes(m) && ta(v, []), m === "photo.undo" || m === "photo.redo") {
      r();
      const [x, k] = m === "photo.undo" ? [s, i] : [i, s];
      return x.length ? (k.push(n), n = x.pop(), !0) : !1;
    }
    const b = m === "photo.reset" ? t : vC(n, m, v);
    return h(b, g);
  }
  function u(m, v = !1) {
    if (!v && n.layers.length >= _i)
      throw new Error(f("Je kunt maximaal {count} bewerkingen toevoegen.", { count: _i }));
    return dC(m, [n, o, ...s]), h(z0(n, m, v), null);
  }
  function h(m, v) {
    return qs(n, m) ? !1 : ((!v || v !== a) && (s.push(n), s.length > hC && s.shift()), a = v, n = m, i.length = 0, v && qs(n, s.at(-1)) && (s.pop(), r()), !0);
  }
  function p() {
    return {
      canUndo: !!s.length,
      canRedo: !!i.length,
      changed: !qs(n, t),
      dirty: !qs(n, o)
    };
  }
  return {
    commit: d,
    patch: u,
    saved: l,
    status: p,
    end: r,
    get current() {
      return n;
    }
  };
}
const j0 = 32 * 1024 * 1024, gC = 24e6, q1 = 8192, lu = 16384;
function Ze(e) {
  if (!e) throw new Error(f("Kies een geldige JPEG-, PNG- of WebP-afbeelding."));
}
function Il(e) {
  if (!e) throw new Error(f("Animaties worden niet ondersteund. Kies een stilstaande foto."));
}
function rs(e, t) {
  if (Ze(e > 0 && t > 0), e > q1 || t > q1 || e * t > gC)
    throw new Error(f("Gebruik een foto van maximaal 24 megapixel en maximaal 8192 pixels per zijde."));
  return { width: e, height: t };
}
function ls(e, t) {
  return String.fromCharCode(
    e.getUint8(t),
    e.getUint8(t + 1),
    e.getUint8(t + 2),
    e.getUint8(t + 3)
  );
}
function yC(e) {
  Ze(e.getUint32(4) === 218765834 && e.getUint32(8) === 13 && ls(e, 12) === "IHDR");
  const t = rs(e.getUint32(16), e.getUint32(20));
  let n = 33, o = !1;
  for (let a = 0; a < lu && n + 12 <= e.byteLength; a++) {
    const s = e.getUint32(n), i = ls(e, n + 4);
    if (n += s + 12, Ze(n <= e.byteLength && i !== "IHDR"), Il(!["acTL", "fcTL", "fdAT"].includes(i)), i === "IDAT" && (o = !0), i === "IEND")
      return Ze(o && !s && n === e.byteLength), t;
  }
  Ze(!1);
}
function bC(e, t) {
  for (let n = t; n + 1 < e.length; n++) {
    if (e[n] !== 255) continue;
    const o = e[n + 1];
    if (o !== 255) {
      if (o !== 0 && (o < 208 || o > 215)) return n;
      n++;
    }
  }
  Ze(!1);
}
function wC(e) {
  const t = new Uint8Array(e.buffer);
  let n = 2, o, a = !1;
  for (let s = 0; s < lu && n + 2 <= e.byteLength; s++) {
    for (Ze(e.getUint8(n++) === 255); n < e.byteLength && e.getUint8(n) === 255; ) n++;
    Ze(n < e.byteLength);
    const i = e.getUint8(n++);
    if (i === 217)
      return Ze(a && o), o;
    Ze(n + 2 <= e.byteLength && i !== 216);
    const r = e.getUint16(n);
    if (Ze(r >= 2 && n + r <= e.byteLength), i >= 192 && i <= 195 && (Ze(!o && r >= 8), o = rs(e.getUint16(n + 5), e.getUint16(n + 3)), Ze(r === 8 + 3 * e.getUint8(n + 7) && r > 8)), i === 218) {
      Ze(o && r >= 8 && r === 6 + 2 * e.getUint8(n + 2));
      const l = bC(t, n + r);
      Ze(l > n + r), a = !0, n = l;
    } else
      n += r;
  }
  Ze(!1);
}
function kC(e, t, n, o) {
  if (o === "VP8L") {
    Ze(n >= 5 && e.getUint8(t) === 47);
    const a = e.getUint32(t + 1, !0);
    return rs((a & 16383) + 1, (a >>> 14 & 16383) + 1);
  }
  return Ze(n >= 10 && (e.getUint32(t + 2) & 16777215) === 10289450), rs(e.getUint16(t + 6, !0) & 16383, e.getUint16(t + 8, !0) & 16383);
}
function xC(e) {
  Ze(ls(e, 8) === "WEBP" && e.getUint32(4, !0) === e.byteLength - 8);
  let t = 12, n, o;
  for (let a = 0; a < lu && t + 8 <= e.byteLength; a++) {
    const s = ls(e, t), i = e.getUint32(t + 4, !0);
    if (t += 8, Ze(t + i <= e.byteLength), Il(s !== "ANIM" && s !== "ANMF"), s === "VP8X") {
      Ze(i === 10 && !n && !o), Il(!(e.getUint8(t) & 2));
      const r = e.getUint32(t + 4, !0) & 16777215, l = e.getUint32(t + 6, !0) >>> 8;
      n = rs(r + 1, l + 1);
    }
    (s === "VP8 " || s === "VP8L") && (Ze(!o), o = kC(e, t, i, s)), t += i + i % 2;
  }
  return Ze(o && t === e.byteLength), Ze(!n || o.width === n.width && o.height === n.height), o;
}
function $C(e) {
  if (e.byteLength > j0) throw new Error(f("Kies een foto van maximaal 32 MiB."));
  Ze(e.byteLength >= 24);
  const t = new DataView(e);
  return t.getUint32(0) === 2303741511 ? { ...yC(t), type: "image/png" } : t.getUint16(0) === 65496 ? { ...wC(t), type: "image/jpeg" } : (Ze(ls(t, 0) === "RIFF"), { ...xC(t), type: "image/webp" });
}
async function MC(e) {
  if (e.size > j0) throw new Error(f("Kies een foto van maximaal 32 MiB."));
  const t = await e.arrayBuffer(), { width: n, height: o, type: a } = $C(t);
  let s;
  try {
    s = await createImageBitmap(new Blob([t], { type: a }), { imageOrientation: "from-image" });
  } catch {
    throw new Error(f("De browser kan deze afbeelding niet openen. Probeer een andere foto."));
  }
  const i = s.width === n && s.height === o, r = s.width === o && s.height === n;
  return !i && !r && (s.close(), Ze(!1)), s;
}
const CC = {
  original: {},
  vivid: { contrast: 16, saturation: 22 },
  warm: { warmth: 60, saturation: 8, shadows: 12 },
  cool: { warmth: -55, contrast: 6, highlights: 12 },
  mono: { contrast: 16, saturation: -100 },
  fade: { shadows: 40, highlights: -32, saturation: -22, warmth: 18 }
};
function vr({ filter: e, adjustments: t }) {
  const n = CC[e], o = (h) => t[h] + (n[h] || 0), a = Math.pow(2, t.exposure / 50), s = Math.pow(2, o("contrast") / 80), i = o("highlights") * 0.85, r = o("shadows") * 0.85, l = e === "mono" ? 0 : Math.max(0, 1 + o("saturation") / 100), d = l === 0 ? 0 : o("warmth") * 0.26, u = new Float32Array(256);
  for (let h = 0; h < 256; h++) {
    const p = Math.min(1, h * a / 255), m = r * (1 - p) ** 3 + i * p ** 3;
    u[h] = (h * a - 127.5) * s + 127.5 + m;
  }
  return (h) => {
    for (let p = 0; p < h.length; p += 4) {
      const m = u[h[p]] + d, v = u[h[p + 1]] + d * 0.12, g = u[h[p + 2]] - d, b = (0.2126 * m + 0.7152 * v + 0.0722 * g) * (1 - l);
      h[p] = b + m * l, h[p + 1] = b + v * l, h[p + 2] = b + g * l;
    }
  };
}
function Ei(e, t, n) {
  e.width = t, e.height = n;
  const o = e.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function Oi(e, t, n, o, a = !0) {
  e.setTransform(...po(o, n.matrix)), e.imageSmoothingEnabled = a && (o[0] < 1 || o[3] < 1), e.imageSmoothingQuality = "high", e.drawImage(t, 0, 0), su(e, n, o);
}
function SC(e, t) {
  e.globalAlpha = t.opacity / 100, e.font = "600 " + t.size + "px sans-serif", e.textAlign = "left", e.textBaseline = "middle", e.lineJoin = "round", e.lineWidth = t.size * 0.065, e.strokeStyle = t.color === "#ffffff" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)", e.strokeText(t.text, 0, t.size / 2, t.maxWidth), e.fillStyle = t.color, e.fillText(t.text, 0, t.size / 2, t.maxWidth), e.globalAlpha = 1;
}
function A0(e, t, n) {
  for (const [o, a] of t.layers.entries())
    if (a.kind === "text") {
      e.save(), e.resetTransform();
      for (let s = o + 1; s < t.layers.length; s++) {
        const i = t.layers[s];
        i.coversCaptions && (e.beginPath(), e.rect(0, 0, e.canvas.width, e.canvas.height), e.rect(...Fo(n, i)), e.clip("evenodd"));
      }
      e.setTransform(...po(n, a.matrix)), SC(e, a), e.restore();
    }
  Rl(e, t, n);
}
function Rl(e, t, n) {
  e.resetTransform(), e.fillStyle = "#000";
  for (const o of t.layers)
    o.kind === "mask" && e.fillRect(...Fo(n, o));
}
function zC(e, t, n, o) {
  const { width: a, height: s } = e.canvas, i = Math.min(4, Math.sqrt(2e6 / (a * s)), 4096 / Math.max(a, s)), r = Math.min(i, 1 / Math.min(o[0], o[3]));
  if (r <= 1) {
    Oi(e, t, n, o, !1), Rl(e, n, o);
    return;
  }
  const l = document.createElement("canvas");
  try {
    const d = Math.floor(a * r), u = Math.floor(s * r), h = Ei(l, d, u), p = o.map((m, v) => m * (v % 2 ? u / s : d / a));
    Oi(h, t, n, p, !1), Rl(h, n, p), e.imageSmoothingQuality = "high", e.drawImage(l, 0, 0, a, s);
  } finally {
    l.width = 0;
  }
}
function _C(e, t, n, o) {
  const a = e.getImageData(0, n, e.canvas.width, o);
  t(a.data), e.putImageData(a, 0, n);
}
function ji() {
  let e = null;
  return (t, n, o, a, s = !1) => {
    const { width: i, height: r, area: l = ou(o) } = a, d = i / l.width, u = r / l.height, h = [d, 0, 0, u, -l.x * d, -l.y * u], p = o.layers.filter((b) => b.kind !== "text"), m = JSON.stringify([i, r, h, o.matrix, p]), v = Ei(t, i, r), g = !s && Bo(o);
    if (e?.image === n && e.key === m)
      e.output.data.set(e.original);
    else if (e = null, p.some((b) => b.kind === "mask" || b.sealed) ? zC(v, n, o, h) : Oi(v, n, o, h), g) {
      const b = v.getImageData(0, 0, i, r);
      e = { image: n, key: m, output: b, original: b.data.slice() };
    }
    return e && (g && vr(o)(e.output.data), v.putImageData(e.output, 0, 0)), A0(v, o, h), v;
  };
}
function EC(e, t, n) {
  return new Promise((o, a) => {
    e.toBlob(
      (s) => {
        !s || s.type !== t ? a(new Error(f("Dit formaat kon niet worden geëxporteerd. Probeer PNG."))) : o(s);
      },
      t,
      n
    );
  });
}
async function OC(e, t) {
  if (!Bo(t)) return;
  const n = vr(t), o = Math.max(1, Math.floor(262144 / t.width));
  let a = performance.now();
  for (let s = 0; s < t.height; s += o)
    _C(e, n, s, Math.min(o, t.height - s)), performance.now() - a > 24 && (await new Promise((i) => setTimeout(i, 0)), a = performance.now());
}
async function jC(e, t, n = {}) {
  const { type: o = "image/png", quality: a = 0.92, width: s = t.width, height: i = t.height } = n;
  if (!["image/png", "image/jpeg", "image/webp"].includes(o) || !Number.isInteger(s) || !Number.isInteger(i) || s < 1 || i < 1 || s > t.width || i > t.height || !Number.isFinite(a) || a < 0.1 || a > 1)
    throw new Error(f("Ongeldige exportinstellingen."));
  const r = document.createElement("canvas");
  let l = r;
  try {
    let d = Ei(r, t.width, t.height);
    const u = [1, 0, 0, 1, 0, 0];
    if (Oi(d, e, t, u), await OC(d, t), A0(d, t, u), d.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
    if ((s !== t.width || i !== t.height) && (l = document.createElement("canvas"), d = Ei(l, s, i), d.imageSmoothingQuality = "high", d.drawImage(r, 0, 0, s, i), r.width = 0), o === "image/jpeg" && (d.globalCompositeOperation = "destination-over", d.fillStyle = "#fff", d.fillRect(0, 0, s, i)), d.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
    return await EC(l, o, a);
  } finally {
    r.width = 0, l.width = 0;
  }
}
function L0(e, t) {
  const { width: n, height: o } = $a(
    Math.min(224, t.width),
    Math.min(224, t.height),
    t.width / t.height
  ), a = [n / t.width, 0, 0, o / t.height, 0, 0], s = document.createElement("canvas");
  try {
    s.width = n, s.height = o;
    const i = s.getContext("2d", { willReadFrequently: !0 });
    i.imageSmoothingEnabled = !1, i.setTransform(...po(a, t.matrix)), i.drawImage(e, 0, 0), su(i, t, a), i.resetTransform();
    for (const r of t.layers)
      r.kind === "mask" && i.clearRect(...Fo(a, r));
    return i.getImageData(0, 0, n, o).data;
  } finally {
    s.width = 0;
  }
}
function Fs(e, t) {
  let n = 0;
  for (let o = 0; o < e.length; o++)
    if (n += e[o], n >= t) return o;
  return 255;
}
function T0(e) {
  const t = new Uint32Array(256), n = new Uint32Array(256);
  let o = 0;
  for (let b = 0; b < e.length; b += 4) {
    if (e[b + 3] < 128) continue;
    const x = e[b], k = e[b + 1], C = e[b + 2];
    t[Math.round(x * 0.2126 + k * 0.7152 + C * 0.0722)]++, n[Math.max(x, k, C)]++, o++;
  }
  if (!o) return null;
  const a = Fs(t, o * 0.04), s = Fs(t, o * 0.5), i = Fs(t, o * 0.96);
  if (i < 4 || a > 251) return null;
  const r = Fs(n, o * 0.985), l = (a + 2 * s + i) / 4, d = (Te(l, 110, 142) / l) ** 0.72, u = Math.round(50 * Math.log2(Math.min(1.7, d, 270 / r))), h = 2 ** (u / 50), p = Math.round(Te((176 - (i - a) * h) * 0.14, 0, 16)), m = (b) => (b * h - 127.5) * 2 ** (p / 80) + 127.5, v = Math.round(Te((18 - m(a)) * 0.9 + (106 - s * h) * 0.35, 0, 32)), g = Math.round(Te((244 - m(r)) * 1.12, -38, 0));
  return { exposure: u, contrast: p, highlights: g, shadows: v };
}
function AC(e, t) {
  let n = 0, o = 0, a = 0, s = 0, i = 0, r = 0;
  const l = Array.from({ length: 4 }, () => [0, 0, 0]);
  for (let u = 0; u < e.length; u++) {
    const [h, p, ...m] = e[u], v = t[u];
    n += v, o += v * h, a += v * p, s += v * h * h, r += v * p * p, i += v * h * p;
    for (let g = 0; g < 4; g++) {
      const b = m[g] * v;
      l[g][0] += b, l[g][1] += b * h, l[g][2] += b * p;
    }
  }
  o /= n, a /= n, s -= o * o * n - 1e-6, r -= a * a * n - 1e-6, i -= o * a * n;
  const d = s * r - i * i;
  return l.map(([u, h, p]) => {
    const m = ((h - u * o) * r - (p - u * a) * i) / d, v = ((p - u * a) * s - (h - u * o) * i) / d;
    return [u / n - m * o - v * a, m, v];
  });
}
const cu = ([e, t, n], o, a) => e + o * t + a * n;
function P0(e, t, n, o, a) {
  let s = 0;
  for (let i = 0; i < 4; i++) {
    const r = Math.abs(o[a + i] - cu(e[i], t, n));
    s = Math.max(s, r);
  }
  return s;
}
function LC({ data: e, width: t, height: n }, o) {
  const a = [], s = Math.max(1, Math.floor(Math.sqrt(t * n / 3200)));
  function i(u) {
    let h = 123457;
    const p = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0, h / 4294967296);
    for (let m = 0; m < n; m += u)
      for (let v = 0; v < t; v += u) {
        const g = v + Math.floor(p() * Math.min(u, t - v)), b = m + Math.floor(p() * Math.min(u, n - m)), x = b * t + g, k = x * 4;
        !o[x] && e[k + 3] > 16 && a.push([g / t, b / n, e[k], e[k + 1], e[k + 2], e[k + 3]]);
      }
  }
  if (i(s), a.length < 16 && s > 1) {
    a.length = 0;
    let u = 0;
    for (let m = 0; m < o.length; m++) !o[m] && e[m * 4 + 3] > 16 && u++;
    const h = Math.max(1, Math.ceil(u / 3200));
    let p = 0;
    for (let m = 0; m < o.length; m++) {
      const v = m * 4;
      o[m] || e[v + 3] <= 16 || p++ % h || a.push([
        m % t / t,
        Math.floor(m / t) / n,
        e[v],
        e[v + 1],
        e[v + 2],
        e[v + 3]
      ]);
    }
  }
  if (!a.length) return null;
  const r = new Float32Array(a.length).fill(1);
  let l, d;
  for (let u = 0; u < 5; u++) {
    l = AC(a, r);
    const h = a.map((m) => P0(l, m[0], m[1], m, 2));
    d = h.slice().sort((m, v) => m - v)[h.length >> 1];
    const p = Math.max(2, 2 * d);
    for (let m = 0; m < r.length; m++) r[m] = 1 / (1 + (h[m] / p) ** 2);
  }
  return { colors: l, smooth: d < 9, limit: Math.max(7, d * 4) };
}
function D0(e, t) {
  const n = e * t;
  return {
    width: e,
    height: t,
    channels: Array.from({ length: 4 }, () => new Float32Array(n)),
    weight: new Float32Array(n)
  };
}
function TC({ width: e, height: t, data: n }, o, { colors: a, smooth: s, limit: i }) {
  const r = Math.min(1, 320 / Math.max(e, t)), l = D0(Math.ceil(e * r), Math.ceil(t * r));
  for (let d = 0; d < t; d++) {
    const u = Math.floor(d * l.height / t) * l.width;
    for (let h = 0; h < e; h++) {
      const p = d * e + h;
      if (o[p] || n[p * 4 + 3] < 16) continue;
      const m = h / e, v = d / t;
      if (s && P0(a, m, v, n, p * 4) > i) continue;
      const g = u + Math.floor(h * l.width / e);
      l.weight[g]++;
      for (let b = 0; b < 4; b++) l.channels[b][g] += n[p * 4 + b] - cu(a[b], m, v);
    }
  }
  return l;
}
function PC({ width: e, height: t, channels: n, weight: o }) {
  const a = D0(Math.ceil(e / 2), Math.ceil(t / 2));
  for (let s = 0; s < o.length; s++) {
    if (!o[s]) continue;
    const i = (Math.floor(s / e) >> 1) * a.width + (s % e >> 1);
    a.weight[i] += o[s];
    for (let r = 0; r < 4; r++) a.channels[r][i] += n[r][s];
  }
  return a;
}
function DC(e, { width: t, weight: n }, o) {
  for (let a = 0; a < n.length; a++)
    n[a] ? e[a] /= n[a] : o && (e[a] = o[(Math.floor(a / t) >> 1) * Math.ceil(t / 2) + (a % t >> 1)]);
  for (let a = 0; a < 9; a++)
    for (let s = 0; s < n.length; s++) {
      if (n[s]) continue;
      const i = s % t, r = i === 0 ? s : s - 1, l = i === t - 1 ? s : s + 1, d = s < t ? s : s - t, u = s + t >= n.length ? s : s + t;
      e[s] = (e[r] + e[l] + e[d] + e[u]) * 0.25;
    }
}
function I0(e) {
  const t = e.weight.length > 1 ? I0(PC(e)) : null;
  return e.channels.forEach((n, o) => DC(n, e, t?.channels[o])), e;
}
function F1(e, t, n) {
  const o = Math.min(n - 1, Math.max(0, (e + 0.5) * n / t - 0.5));
  return [Math.floor(o), Math.ceil(o), o - Math.floor(o)];
}
function Gr(e, t, n) {
  return e + (t - e) * n;
}
function IC(e, t, { width: n, height: o, channels: a }, s) {
  const { width: i, height: r, data: l } = e, d = Array.from({ length: i }, (u, h) => F1(h, i, n));
  for (let u = 0; u < r; u++) {
    const [h, p, m] = F1(u, r, o);
    for (let v = 0; v < i; v++) {
      const g = u * i + v;
      if (!t[g]) continue;
      const [b, x, k] = d[v];
      for (let C = 0; C < 4; C++) {
        const S = a[C], z = Gr(S[h * n + b], S[h * n + x], k), O = Gr(S[p * n + b], S[p * n + x], k);
        l[g * 4 + C] = cu(s[C], v / i, u / r) + Gr(z, O, m);
      }
    }
  }
}
function RC(e, t) {
  const n = LC(e, t);
  if (!n) return !1;
  const o = I0(TC(e, t, n));
  return IC(e, t, o, n.colors), !0;
}
function Nl(e, t, n) {
  return Te(Math.floor(e.y), 0, n - 1) * t + Te(Math.floor(e.x), 0, t - 1);
}
function NC({ data: e, width: t, height: n }, o, a, s) {
  const i = Nl(o, t, n), r = new Uint8Array(t * n), l = e.subarray(i * 4, i * 4 + 4), d = 3 * a ** 2;
  function u(v) {
    const g = v * 4;
    if (Math.abs(e[g + 3] - l[3]) > a) return !1;
    const b = e[g] - l[0], x = e[g + 1] - l[1], k = e[g + 2] - l[2];
    return b * b + x * x + k * k <= d;
  }
  if (!s) {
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
const R0 = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function BC(e) {
  const t = e.map((r, l) => R0(r, e[(l + 1) % e.length])), n = t.reduce((r, l) => r + l, 0), o = Math.min(4096, Math.ceil(n / 1.35)), a = n / o, s = [];
  let i = 0;
  return e.forEach((r, l) => {
    const d = e[(l + 1) % e.length], u = t[l];
    for (; i < u && s.length < o; ) {
      const h = i / u;
      s.push({ x: r.x + (d.x - r.x) * h, y: r.y + (d.y - r.y) * h }), i += a;
    }
    i -= u;
  }), s;
}
function VC(e, t) {
  const n = e[(t + e.length - 2) % e.length], o = e[(t + 2) % e.length], a = R0(n, o) || 1;
  return { x: (o.y - n.y) / a, y: (n.x - o.x) / a };
}
function qC(e, t, n, o) {
  const { data: a, width: s, height: i } = e, r = Nl({ x: t - o.x * 0.95, y: n - o.y * 0.95 }, s, i) * 4, l = Nl({ x: t + o.x * 0.95, y: n + o.y * 0.95 }, s, i) * 4, d = a[r] - a[l], u = a[r + 1] - a[l + 1], h = a[r + 2] - a[l + 2], p = a[r + 3] - a[l + 3];
  return Math.min(1, Math.hypot(d, u, h, p) / 160);
}
function FC(e, t) {
  let n = t, o = e[t];
  for (let a = Math.max(0, t - 3); a <= Math.min(t + 3, e.length - 1); a++) {
    const s = e[a] + 0.095 * (t - a) ** 2;
    s < o && (o = s, n = a);
  }
  return { prev: n, best: o };
}
function HC(e, t, n) {
  if (!n || t.length < 3) return t;
  const o = BC(t);
  if (o.length < 8) return t;
  const a = Te(Math.round(n), 1, 24), s = a * 2 + 1, i = Math.min(o.length, 32), r = o.length + i * 2, l = new Uint8Array(r * s), d = o.map((v, g) => VC(o, g));
  let u = new Float64Array(s), h = new Float64Array(s);
  for (let v = 0; v < r; v++) {
    const g = (v + o.length - i) % o.length, b = o[g], x = d[g];
    for (let k = 0; k < s; k++) {
      const C = k - a, { prev: S, best: z } = FC(u, k), O = qC(e, b.x + x.x * C, b.y + x.y * C, x);
      h[k] = z + 0.5 * (C / a) ** 2 - O, l[v * s + k] = S;
    }
    [u, h] = [h, u];
  }
  let p = u.indexOf(Math.min(...u));
  const m = Array(o.length);
  for (let v = r - 1; v >= i; v--) {
    const g = v - i;
    if (g < o.length) {
      const b = p - a;
      m[g] = {
        x: Te(o[g].x + d[g].x * b, 0, e.width),
        y: Te(o[g].y + d[g].y * b, 0, e.height)
      };
    }
    p = l[v * s + p];
  }
  return m;
}
function cs(e, t) {
  const n = document.createElement("canvas");
  n.width = e, n.height = t;
  const o = n.getContext("2d", { willReadFrequently: !0 });
  if (!o || o.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  return o;
}
function N0(e, t, n) {
  if (n || t.some((l) => l.mode === "wand")) return ou(e);
  let o = e.width, a = e.height, s = 0, i = 0;
  for (const l of t) {
    const d = l.mode === "brush" ? l.size / 2 : l.mode === "lasso" ? l.radius : 0;
    for (const u of l.points)
      o = Math.min(o, u.x - d), a = Math.min(a, u.y - d), s = Math.max(s, u.x + d), i = Math.max(i, u.y + d);
  }
  const r = Te(Math.round(Math.min(s - o, i - a) * 0.25), 8, 140);
  return o = Te(Math.floor(o - r), 0, e.width - 1), a = Te(Math.floor(a - r), 0, e.height - 1), {
    x: o,
    y: a,
    width: Te(Math.ceil(s + r), o + 1, e.width) - o,
    height: Te(Math.ceil(i + r), a + 1, e.height) - a
  };
}
function B0(e, t, n) {
  const o = Math.min(1, Math.sqrt(2e6 / (n.width * n.height)), 4096 / Math.max(n.width, n.height)), a = Math.max(1, Math.floor(n.width * o)), s = Math.max(1, Math.floor(n.height * o)), i = cs(a, s), r = a / n.width, l = s / n.height, d = [r, 0, 0, l, -n.x * r, -n.y * l];
  i.imageSmoothingEnabled = !1, i.setTransform(...po(d, t.matrix)), i.drawImage(e, 0, 0), su(i, t, d), i.resetTransform();
  for (const h of t.layers)
    h.kind === "mask" && i.clearRect(...Fo(d, h));
  const u = i.getImageData(0, 0, a, s);
  return i.canvas.width = 0, { pixels: u, box: n, sx: r, sy: l };
}
const Xr = /* @__PURE__ */ new WeakMap();
function UC(e, t, n) {
  if (n.mode !== "lasso" || !n.radius) return n;
  if (Xr.has(n)) return Xr.get(n);
  const o = N0(t, [n], !1), { pixels: a, sx: s, sy: i } = B0(e, t, o);
  Bo(t) && vr(t)(a.data);
  const r = n.points.map((u) => ({ x: (u.x - o.x) * s, y: (u.y - o.y) * i })), l = HC(a, r, n.radius * s), d = { ...n, radius: 0, points: l.map((u) => ({ x: u.x / s + o.x, y: u.y / i + o.y })) };
  return Xr.set(n, d), d;
}
function KC(e, t, n, { tolerance: o, connected: a }) {
  const { width: s, height: i } = t, r = NC(t, n, o, a), l = cs(s, i), d = l.createImageData(s, i);
  for (let u = 0; u < r.length; u++) d.data[u * 4 + 3] = r[u];
  l.putImageData(d, 0, 0), e.drawImage(l.canvas, 0, 0), l.canvas.width = 0;
}
function WC(e, t, n, o) {
  const { box: a, sx: s, sy: i } = t, r = o.points.map((u) => ({ x: (u.x - a.x) * s, y: (u.y - a.y) * i })), { x: l, y: d } = r[0];
  if (e.globalCompositeOperation = o.op === "subtract" ? "destination-out" : "source-over", o.mode === "wand") return KC(e, n, r[0], o);
  if (o.mode === "box") {
    e.fillRect(l, d, r[1].x - l, r[1].y - d);
    return;
  }
  e.beginPath(), e.moveTo(l, d);
  for (const u of r) e.lineTo(u.x, u.y);
  o.mode === "brush" && (e.lineWidth = Math.max(1, o.size * s), e.lineJoin = "round", e.lineCap = "round", e.stroke(), e.beginPath(), e.arc(l, d, e.lineWidth / 2, 0, Math.PI * 2)), e.fill();
}
function GC(e, t) {
  const { width: n, height: o } = e.canvas, a = e.getImageData(0, 0, n, o);
  e.canvas.width = 0;
  const s = new Uint8Array(n * o);
  let i = n, r = o, l = -1, d = -1;
  for (let u = 0; u < s.length; u++) {
    const h = a.data[u * 4 + 3];
    if (s[u] = t ? 255 - h : h, !s[u]) continue;
    const p = u % n, m = Math.floor(u / n);
    i = Math.min(i, p), r = Math.min(r, m), l = Math.max(l, p), d = Math.max(d, m);
  }
  if (l < i) throw new Error(f("De selectie is leeg. Selecteer een ander gebied."));
  return { mask: s, crop: { x: i, y: r, width: l - i + 1, height: d - r + 1 } };
}
function XC(e, t, n, o) {
  const a = n.map((p) => UC(e, t, p)), s = N0(t, a, o), i = B0(e, t, s), { width: r, height: l, data: d } = i.pixels;
  let u = i.pixels;
  Bo(t) && a.some((p) => p.mode === "wand") && (u = { width: r, height: l, data: d.slice() }, vr(t)(u.data));
  const h = cs(r, l);
  for (const p of a) WC(h, i, u, p);
  return { ...i, ...GC(h, o) };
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
function V0(e) {
  if (e.length !== 1 || e[0].mode !== "box") return null;
  const [t, n] = e[0].points;
  return { x: Math.min(t.x, n.x), y: Math.min(t.y, n.y), width: Math.abs(t.x - n.x), height: Math.abs(t.y - n.y) };
}
function ZC({ width: e, height: t, data: n }, o) {
  function a(i, r, l, d, u, h) {
    for (let p = 0; p < l; p++) {
      const m = p * h;
      for (let v = 0; v < 4; v++) {
        let g = 0, b = 0;
        for (let x = -o; x < d; x++) {
          const k = m + (x + o) * u, C = m + (x - o - 1) * u;
          x + o < d && (g += i[k + v], b++), x - o > 0 && (g -= i[C + v], b--), x >= 0 && (r[m + x * u + v] = g / b);
        }
      }
    }
  }
  for (let i = 0; i < n.length; i += 4)
    if (n[i + 3] !== 255)
      for (let r = 0; r < 3; r++) n[i + r] *= n[i + 3] / 255;
  const s = new Uint8ClampedArray(n.length);
  for (let i = 0; i < 2; i++)
    a(n, s, t, e, 4, e * 4), a(s, n, e, t, e * 4, 4);
  for (let i = 0; i < n.length; i += 4)
    if (!(!n[i + 3] || n[i + 3] === 255))
      for (let r = 0; r < 3; r++) n[i + r] *= 255 / n[i + 3];
}
function YC({ width: e, height: t, data: n }, o) {
  for (let a = 0; a < t; a += o)
    for (let s = 0; s < e; s += o) {
      const i = Math.min(t, a + o), r = Math.min(e, s + o), l = [0, 0, 0];
      let d = 0;
      for (let h = a; h < i; h++)
        for (let p = s; p < r; p++) {
          const m = (h * e + p) * 4, v = n[m + 3];
          d += v, l[0] += n[m] * v, l[1] += n[m + 1] * v, l[2] += n[m + 2] * v;
        }
      if (!d) continue;
      const u = l.map((h) => Math.round(h / d));
      for (let h = a; h < i; h++) for (let p = s; p < r; p++) n.set(u, (h * e + p) * 4);
    }
}
function JC({ pixels: e, mask: t, sx: n }, { effect: o, color: a, strength: s }, i) {
  const r = Math.max(2, Math.round(s * n));
  if (o === "heal" && !RC(e, t))
    throw new Error(f("Laat wat zichtbare achtergrond over of kies een andere bewerking."));
  o === "blur" && ZC(e, r), o === "mosaic" && YC(e, r);
  const l = a.slice(1).match(/../g).map((h) => parseInt(h, 16)), d = e.data;
  let u = !1;
  for (let h = 0; h < t.length; h++) {
    const p = h * 4;
    !t[h] || o === "erase" ? d[p] = d[p + 1] = d[p + 2] = 0 : o === "color" && d.set(l, p), o === "heal" && !i && t[h] && d[p + 3] < 255 ? (u = !0, d[p + 3] *= t[h] / 255) : d[p + 3] = t[h];
  }
  return u;
}
function q0(e, t, n, o, a = !1) {
  const s = o.effect === "erase" && o.invert, i = XC(e, t, n, o.invert && !s), { pixels: r, crop: l, sx: d, sy: u, box: h } = i, p = (!o.invert || s) && V0(n);
  if (s && h.width === t.width && h.height === t.height && i.mask.every((S) => S === 255))
    throw new Error(f("De selectie is leeg. Selecteer een ander gebied."));
  if (p) for (let S = 0; S < i.mask.length; S++) i.mask[S] && (i.mask[S] = 255);
  const m = JC(i, o, a), v = cs(l.width, l.height);
  v.putImageData(r, -l.x, -l.y);
  const g = !!p && o.effect === "heal";
  let b;
  if (g && a)
    v.globalCompositeOperation = "destination-over", v.fillStyle = "#000", v.fillRect(0, 0, l.width, l.height);
  else if (m && !g) {
    const S = cs(l.width, l.height);
    r.data.fill(0);
    for (let z = 0; z < i.mask.length; z++) r.data[z * 4 + 3] = i.mask[z];
    S.putImageData(r, -l.x, -l.y), b = S.canvas;
  }
  if (v.isContextLost?.()) throw new Error(f("Te weinig geheugen voor deze afbeelding."));
  const x = p || {
    x: h.x + l.x / d,
    y: h.y + l.y / u,
    width: l.width / d,
    height: l.height / u
  }, k = uC(v.canvas, x, s ? "keep" : o.effect, g, b);
  a && (k.coversCaptions = !0);
  const C = { mask: i.mask, width: r.width, crop: l, keep: s };
  return { patch: k, model: z0(t, k, a), bounds: x, outline: C };
}
function QC(e) {
  const t = e?.layers.at(-1);
  if (t?.kind !== "mask") return null;
  const [n, o, a, s] = Fo([1, 0, 0, 1, 0, 0], t), i = Math.max(0, n), r = Math.max(0, o), l = Math.min(e.width, n + a) - i, d = Math.min(e.height, o + s) - r;
  return l > 0 && d > 0 ? { x: i, y: r, width: l, height: d } : null;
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
function eS(e, t, n) {
  const o = Dl(t, n);
  for (const a of t.layers) {
    if (a.kind !== "mask") continue;
    const [s, i, r, l] = Fo([1, 0, 0, 1, 0, 0], a);
    if (s < o.x + o.width && o.x < s + r && i < o.y + o.height && o.y < i + l)
      throw new Error(f("Dit gebied raakt een afscherming. Controleer het vlak in Afschermen."));
  }
  return q0(e, t, [Bl(o)], Vl()).patch;
}
function tS({ image: e, model: t, tool: n, message: o, locked: a }) {
  const s = /* @__PURE__ */ ro(Vl()), i = /* @__PURE__ */ Le([]), r = /* @__PURE__ */ Le(null), l = /* @__PURE__ */ Le(null), d = V(() => !!i.value.length || u.value), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ Le(null), g = V(() => QC(t.value)), b = V(() => V0(i.value)), x = V(() => {
    const J = v.value?.draft;
    return J ? { ...t.value, layers: [...t.value.layers, ru(J)] } : t.value;
  }), k = V(() => !p.value && r.value ? r.value.model : !p.value && h.value && l.value ? l.value : v.value ? x.value : null);
  let C = 0;
  function S() {
    clearTimeout(C), h.value = !1, u.value = !1;
  }
  function z() {
    S(), l.value = null, r.value = null, i.value = [], p.value = !1, m.value = !1, v.value = null, s.invert = !1, s.operation = s.mode === "brush" ? "add" : "replace";
  }
  function O() {
    clearTimeout(C), r.value && (l.value = r.value.model), r.value = null, p.value = !1, h.value = !1, o.value = "", !(!i.value.length || a.value) && (h.value = !0, C = setTimeout(() => {
      try {
        r.value = q0(e.value, x.value, i.value, s, !!v.value);
      } catch (J) {
        o.value = J.constructor === Error ? J.message : f("De voorvertoning kon niet worden getekend.");
      } finally {
        l.value = null, h.value = !1;
      }
    }, 45));
  }
  function A(J) {
    s.mode = J, i.value.length ? J === "brush" && s.operation === "replace" && (s.operation = "add") : s.operation = J === "brush" ? "add" : "replace";
  }
  function q(J) {
    if (!(a.value || v.value)) {
      if (J.op === "replace" || !i.value.length)
        i.value = [{ ...J, op: "replace" }];
      else if (i.value.length < 32)
        i.value = [...i.value, J];
      else {
        o.value = f("Pas de huidige selectie toe voordat je meer gebieden toevoegt.");
        return;
      }
      O();
    }
  }
  function R(J, ue) {
    s[J] = ue;
    const se = i.value.at(-1);
    if (se) {
      if (se.mode === "wand" && ["tolerance", "connected"].includes(J) || se.mode === "lasso" && J === "snap" || se.mode === "brush" && J === "size") {
        const oe = { ...se, [J]: ue };
        J === "snap" && (oe.radius = ue / se.scale), i.value = [...i.value.slice(0, -1), oe];
      }
      O();
    }
  }
  function B() {
    i.value.length < 2 ? z() : i.value = i.value.slice(0, -1), O();
  }
  function W(J) {
    if (a.value) return;
    const ue = J || g.value;
    n.value = "retouch", ue && (Object.assign(s, { mode: "box", effect: "heal", invert: !1 }), v.value = { draft: J || null }, i.value = [Bl(ue)], O());
  }
  return we(
    [n, t],
    ([J, ue], [se, oe]) => {
      z(), (J !== se || !oe) && (Object.assign(s, Vl()), ue && (s.size = Te(Math.round(Math.min(ue.width, ue.height) / 23), 2, 200)));
    },
    { flush: "sync" }
  ), we(
    a,
    (J) => {
      J ? S() : i.value.length && !r.value && O();
    },
    { flush: "sync" }
  ), et(S), /* @__PURE__ */ ro({
    options: s,
    working: h,
    pending: d,
    drawing: u,
    preview: k,
    recent: g,
    bounds: b,
    result: r,
    redaction: v,
    before: p,
    undecorated: m,
    trace(J) {
      u.value = J;
    },
    show(J) {
      p.value = J;
    },
    toggle() {
      m.value = !m.value;
    },
    operation(J) {
      s.operation = J;
    },
    count: V(() => i.value.length),
    choose: A,
    add: q,
    undo: B,
    adjust: R,
    clear: z,
    fromRedact: W,
    select: (J) => q(Bl(J))
  });
}
function nS(e, t) {
  const n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ F(0), a = /* @__PURE__ */ Le(null), s = V(() => n.value || (t.value === "crop" && e.value ? ou(e.value) : null)), i = V(() => !!n.value || !!a.value?.text.trim());
  function r(u) {
    const h = u.width === e.value.width && u.height === e.value.height;
    n.value = t.value === "crop" && h ? null : u;
  }
  function l() {
    if (o.value = 0, n.value = null, !e.value) {
      a.value = null;
      return;
    }
    const { width: u, height: h } = e.value, p = Math.max(1, Math.round(h * 0.065));
    a.value = {
      text: "",
      size: p,
      x: Math.floor(u * 0.06),
      y: Math.floor((h - p) * 0.9),
      color: "#ffffff",
      opacity: 100
    };
  }
  we([t, e], l, { flush: "sync" });
  const d = V(() => {
    if (t.value === "redact" && n.value)
      return { ...e.value, layers: [...e.value.layers, ru(n.value)] };
    if (!a.value?.text.trim()) return e.value;
    try {
      return O0(e.value, a.value);
    } catch {
      return e.value;
    }
  });
  return { box: n, caption: a, selection: s, select: r, pending: i, clear: l, ratio: o, preview: d };
}
function oS(e, t) {
  const n = /* @__PURE__ */ Le(null), o = /* @__PURE__ */ Le(null), a = /* @__PURE__ */ F(""), s = /* @__PURE__ */ Le({}), i = /* @__PURE__ */ Le(null);
  let r = 0;
  function l() {
    r++, o.value = null, i.value = null, n.value?.close?.(), n.value = null, s.value = {};
  }
  async function d(u) {
    l();
    const h = r;
    a.value = "";
    try {
      const p = u ? await MC(u) : q2();
      if (h !== r) {
        p.close?.();
        return;
      }
      n.value = p, i.value = mC(p), o.value = i.value.current, s.value = i.value.status(), await ot(), h === r && t("ready");
    } catch (p) {
      if (h !== r) return;
      a.value = p.constructor === Error ? p.message : f("Deze foto kan niet worden geopend."), t("error", a.value);
    }
  }
  return et(l), { image: n, model: o, message: a, status: s, history: i, load: d };
}
function aS(e, t) {
  const n = /* @__PURE__ */ F(e.readOnly ? "export" : "adjust"), o = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(!1);
  let s = 0;
  const i = oS(e, t), { image: r, model: l, message: d, status: u, history: h } = i, p = nS(l, n), { clear: m } = p, v = V(() => a.value || !e.active || e.readOnly), g = tS({ image: r, model: l, tool: n, message: d, locked: v }), b = V(() => p.pending.value || g.pending), x = V(() => g.preview || p.preview.value), k = f("Pas de selectie toe of annuleer deze voordat je doorgaat.");
  function C() {
    if (!l.value) return { ready: !1, readOnly: !0 };
    const { width: se, height: oe, adjustments: L, filter: E, layers: I } = l.value, U = I.filter((re) => re.kind === "mask").length;
    return {
      ready: !0,
      width: se,
      height: oe,
      adjustments: { ...L },
      filter: E,
      redactionCount: U,
      textCount: I.filter((re) => re.kind === "text").length,
      retouchCount: I.filter((re) => re.kind === "patch").length,
      lastRetouch: I.findLast((re) => re.kind === "patch")?.tile.id || 0,
      canUndo: u.value.canUndo,
      canRedo: u.value.canRedo,
      readOnly: v.value,
      pending: b.value
    };
  }
  function S() {
    u.value = h.value.status(), l.value = h.value.current, Bo(l.value) || (o.value = !1), d.value = "", t("dirty", u.value.dirty || b.value);
  }
  function z(se = !1) {
    if (!l.value || v.value) throw new Error(f("Je kunt deze foto nu niet bewerken."));
    if (!se && b.value) throw new Error(k);
  }
  function O(se, oe, L, E = !1) {
    z(E);
    const I = h.value.commit(se, oe, L);
    return I && S(), I;
  }
  async function A(se, oe = {}) {
    if (se === "photo.smartFill") {
      z();
      try {
        const E = eS(r.value, l.value, oe), I = h.value.patch(E);
        return I && S(), { changed: I, ...C() };
      } catch (E) {
        throw E.constructor === Error && (d.value = E.message), E;
      }
    }
    if (se === "photo.autoLight") {
      if (z(), Object.keys(oe).length) return { changed: !1 };
      const E = T0(L0(r.value, l.value));
      return { changed: !!E && O("photo.adjust", E), ...C() };
    }
    return { changed: O(se, oe), ...C() };
  }
  function q(se, oe, L) {
    try {
      O(se, oe, L);
    } catch (E) {
      d.value = E.message;
    }
  }
  function R() {
    if (!b.value) return;
    const se = n.value;
    try {
      if (se === "retouch") {
        if (z(!0), !g.result || g.drawing || g.before) return;
        h.value.patch(g.result.patch, !!g.redaction && !g.redaction.draft), S();
        return;
      }
      O("photo." + se, se === "text" ? p.caption.value : p.box.value, null, !0), se === "crop" && (n.value = "adjust");
    } catch (oe) {
      d.value = oe.message;
    }
  }
  function B() {
    h.value && (h.value.saved(), u.value = h.value.status(), t("dirty", b.value));
  }
  async function W(se) {
    z(), a.value = !0;
    const oe = r.value, L = s;
    try {
      const E = await jC(oe, l.value, se);
      if (L !== s || e.readOnly) throw new Error(f("Je kunt deze foto nu niet bewerken."));
      if (r.value !== oe) throw new Error(f("De actieve foto is gewijzigd."));
      return E;
    } catch (E) {
      throw E.constructor === Error ? E : new Error(f("De foto kon niet worden geëxporteerd."));
    } finally {
      a.value = !1;
    }
  }
  function J() {
    const se = g.redaction?.draft;
    m(), g.clear(), se && (n.value = "redact", p.select(se)), d.value = "";
  }
  function ue(se) {
    if (se !== n.value) {
      if (b.value) {
        d.value = k;
        return;
      }
      o.value = !1, n.value = se, d.value = "";
    }
  }
  return we(
    b,
    () => {
      b.value && (o.value = !1), t("dirty", u.value.dirty || b.value);
    },
    { flush: "sync" }
  ), we(
    () => e.readOnly,
    (se) => {
      se && (s++, o.value = !1), b.value || (n.value = se ? "export" : "adjust");
    },
    { flush: "sync" }
  ), we(
    () => e.source,
    (se) => {
      o.value = !1, n.value = e.readOnly ? "export" : "adjust", i.load(se);
    },
    { immediate: !0 }
  ), {
    ...i,
    ...p,
    retouch: g,
    pending: b,
    preview: x,
    tool: n,
    compare: o,
    busy: a,
    locked: v,
    saved: B,
    context: C,
    execute: A,
    edit: q,
    apply: R,
    serialize: W,
    switchTool: ue,
    cancel: J
  };
}
function sS(e, t, n, o, a) {
  const s = t.width * n, i = t.height * n, r = (e.width - s) / 2, l = (e.height - i) / 2, d = Math.max(0, -r), u = Math.max(0, -l), h = r + Te(o.x, -d, d), p = l + Te(o.y, -u, u), m = Math.max(0, -h), v = Math.max(0, -p), g = Math.min(e.width, s), b = Math.min(e.height, i), x = Math.min(a, Math.sqrt(2e6 / (g * b)), 4096 / Math.max(g, b));
  return {
    x: h,
    y: p,
    width: s,
    height: i,
    dx: d,
    dy: u,
    paper: { left: h + "px", top: p + "px", width: s + "px", height: i + "px" },
    canvas: { left: m + "px", top: v + "px", width: g + "px", height: b + "px" },
    view: {
      width: Math.max(1, Math.round(g * x)),
      height: Math.max(1, Math.round(b * x)),
      area: { x: m / n, y: v / n, width: g / n, height: b / n }
    }
  };
}
function iS(e, t) {
  const n = /* @__PURE__ */ F(null);
  let o = ji();
  const a = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(null), i = /* @__PURE__ */ Le({ width: 1, height: 1 }), r = /* @__PURE__ */ Le({ x: 0, y: 0 }), l = /* @__PURE__ */ F(0), d = V(() => {
    const { width: S, height: z } = i.value, O = Math.min(56, S * 0.12, z * 0.18);
    return Math.min(8, (S - O) / e.model.width, (z - O) / e.model.height);
  }), u = V(() => l.value || d.value), h = V(() => sS(i.value, e.model, u.value, r.value, window.devicePixelRatio || 1)), p = V(() => Math.min(0.1, d.value)), m = V(() => Math.max(8, d.value * 2));
  function v(S, z) {
    const { dx: O, dy: A } = h.value;
    r.value = { x: Te(S, -O, O), y: Te(z, -A, A) };
  }
  function g(S, z = 0, O = 0) {
    const A = u.value;
    l.value = S ? Te(S, p.value, m.value) : 0;
    const q = u.value / A;
    S ? v(z - (z - r.value.x) * q, O - (O - r.value.y) * q) : v(0, 0);
  }
  function b(S) {
    if (!e.active || !S.deltaY) return;
    const z = n.value.getBoundingClientRect(), O = Math.exp(-Te(S.deltaY, -150, 150) * 2e-3);
    g(u.value * O, S.clientX - z.x - z.width / 2, S.clientY - z.y - z.height / 2);
  }
  let x = 0, k;
  function C() {
    if (cancelAnimationFrame(x), !e.active) {
      o = ji();
      return;
    }
    x = requestAnimationFrame(() => {
      if (a.value)
        try {
          o(a.value, e.image, e.model, h.value.view), s.value && o(s.value, e.image, e.model, h.value.view, !0);
        } catch {
          t("error", f("De voorvertoning kon niet worden getekend."));
        }
    });
  }
  return we([h, () => e.model, () => e.image, () => e.compare, () => e.active], C, {
    flush: "post"
  }), we([() => e.model.width, () => e.model.height], () => g(0)), rt(() => {
    k = new ResizeObserver(([S]) => {
      const { width: z, height: O } = S.contentRect;
      z < 1 || O < 1 || (i.value = { width: z, height: O }, v(r.value.x, r.value.y));
    }), k.observe(n.value), C();
  }), et(() => {
    k?.disconnect(), cancelAnimationFrame(x);
  }), { surface: n, canvas: a, before: s, pan: r, zoom: l, scale: u, layout: h, minimum: p, maximum: m, position: v, changeZoom: g, wheel: b };
}
const rS = ["aria-label", "aria-valuenow", "aria-valuetext"], lS = ["aria-pressed"], cS = ["aria-pressed"], uS = {
  __name: "PhotoCompare",
  props: /* @__PURE__ */ al({ layout: { type: Object, required: !0 } }, {
    modelValue: { type: Number, required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = e, n = nc(e, "modelValue"), o = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(!1), s = V(() => ({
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
      d.button !== 0 || !d.isPrimary || (d.currentTarget.focus({ preventScroll: !0 }), d.currentTarget.setPointerCapture(d.pointerId), a.value = !0);
    }
    function l(d) {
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
      style: Pe(s.value),
      onPointerdown: u[6] || (u[6] = Re(() => {
      }, ["stop"])),
      onPointermove: u[7] || (u[7] = Re(() => {
      }, ["stop"]))
    }, [
      w("div", {
        role: "slider",
        class: Ue(["pe-separator", { "pe-moving": a.value }]),
        tabindex: "0",
        "aria-label": c(f)("Vergelijkingslijn"),
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": n.value,
        "aria-valuetext": c(f)("{before}% vóór en {after}% na kleuraanpassingen", { before: n.value, after: 100 - n.value }),
        onPointerdown: Re(r, ["prevent"]),
        onPointermove: i,
        onLostpointercapture: u[0] || (u[0] = (h) => a.value = !1),
        onDblclick: u[1] || (u[1] = (h) => n.value = 50),
        onKeydown: l
      }, [
        w("span", null, [
          P(c(Dm))
        ])
      ], 42, rS),
      w("button", {
        type: "button",
        class: "pe-label pe-label-before",
        "aria-pressed": n.value === 100,
        onClick: u[2] || (u[2] = (h) => n.value = n.value === 100 ? 50 : 100),
        onKeydown: u[3] || (u[3] = zt(Re(() => {
        }, ["stop"]), ["space"]))
      }, M(c(f)("Vóór kleuraanpassingen")), 41, lS),
      w("button", {
        type: "button",
        class: "pe-label pe-label-after",
        "aria-pressed": n.value === 0,
        onClick: u[4] || (u[4] = (h) => n.value = n.value === 0 ? 50 : 0),
        onKeydown: u[5] || (u[5] = zt(Re(() => {
        }, ["stop"]), ["space"]))
      }, M(c(f)("Na kleuraanpassingen")), 41, cS)
    ], 36));
  }
}, dS = ["aria-label"], fS = ["title", "aria-label", "disabled"], hS = ["title"], pS = ["title", "aria-label", "disabled"], vS = ["title", "aria-label", "aria-pressed"], mS = ["title", "aria-label", "aria-pressed"], gS = ["title", "aria-pressed"], yS = {
  __name: "PhotoZoom",
  props: {
    scale: { type: Number, required: !0 },
    minimum: { type: Number, required: !0 },
    maximum: { type: Number, required: !0 },
    zoom: { type: Number, required: !0 },
    showHand: Boolean,
    hand: Boolean
  },
  emits: ["zoom", "toggle-hand"],
  setup(e, { emit: t }) {
    const n = t;
    return (o, a) => (y(), $("div", {
      class: "pe-zoom",
      role: "group",
      "aria-label": c(f)("Zoomniveau")
    }, [
      w("button", {
        type: "button",
        class: "pe-icon",
        title: c(f)("Uitzoomen"),
        "aria-label": c(f)("Uitzoomen"),
        disabled: e.scale <= e.minimum,
        onClick: a[0] || (a[0] = (s) => n("zoom", e.scale / 1.25))
      }, [
        P(c(ns))
      ], 8, fS),
      w("button", {
        type: "button",
        title: c(f)("Ware grootte"),
        onClick: a[1] || (a[1] = (s) => n("zoom", 1))
      }, M(Math.max(1, Math.round(e.scale * 100))) + "% ", 9, hS),
      w("button", {
        type: "button",
        class: "pe-icon",
        title: c(f)("Inzoomen"),
        "aria-label": c(f)("Inzoomen"),
        disabled: e.scale >= e.maximum,
        onClick: a[2] || (a[2] = (s) => n("zoom", e.scale * 1.25))
      }, [
        P(c(Un))
      ], 8, pS),
      w("button", {
        type: "button",
        class: "pe-icon",
        title: c(f)("Passend maken"),
        "aria-label": c(f)("Passend maken"),
        "aria-pressed": !e.zoom,
        onClick: a[3] || (a[3] = (s) => n("zoom", 0))
      }, [
        P(c(nf))
      ], 8, vS),
      e.showHand ? (y(), $("button", {
        key: 0,
        type: "button",
        class: "pe-icon pe-pan",
        title: c(f)("Foto verschuiven"),
        "aria-label": c(f)("Foto verschuiven"),
        "aria-pressed": e.hand,
        onClick: a[4] || (a[4] = (s) => n("toggle-hand"))
      }, [
        P(c(Lc))
      ], 8, mS)) : T("", !0),
      w("button", {
        class: "pe-actual",
        type: "button",
        title: c(f)("Ware grootte"),
        "aria-pressed": e.zoom === 1,
        onClick: a[5] || (a[5] = (s) => n("zoom", 1))
      }, [
        P(c(Pc)),
        a[6] || (a[6] = ie("1:1 ", -1))
      ], 8, gS)
    ], 8, dS));
  }
}, bS = {
  __name: "TraceOverlay",
  props: {
    retouch: { type: Object, required: !0 },
    model: Object,
    layout: Object,
    scale: Number,
    pan: Boolean
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(null), a = V(() => t.retouch.options), s = V(() => !t.pan && !t.retouch.redaction);
    let i, r, l = 0;
    function d(z) {
      const O = t.layout.view.area, A = n.value.getBoundingClientRect();
      return {
        x: Te(Math.round(O.x + (z.clientX - A.left) * O.width / A.width), 0, t.model.width),
        y: Te(Math.round(O.y + (z.clientY - A.top) * O.height / A.height), 0, t.model.height)
      };
    }
    function u(z) {
      if (z.button !== 0 || !z.isPrimary || i || !s.value) return;
      z.preventDefault(), z.stopPropagation(), n.value.closest(".pe-viewport")?.focus({ preventScroll: !0 }), n.value.setPointerCapture(z.pointerId);
      const { mode: O, operation: A, size: q, snap: R, connected: B, tolerance: W } = a.value, J = z.altKey ? "subtract" : z.shiftKey ? "add" : A;
      i = {
        id: z.pointerId,
        mode: O,
        op: J,
        points: [d(z)],
        scale: t.scale,
        radius: R / t.scale,
        size: q,
        tolerance: W,
        connected: B
      }, t.retouch.trace(!0), r = i.points[0], v();
    }
    function h(z) {
      if (r = d(z), i && z.pointerId === i.id) {
        const O = i.points.at(-1);
        i.mode === "box" ? i.points[1] = r : i.mode !== "wand" && (O.x !== r.x || O.y !== r.y) && (i.points.length >= 4096 && (i.points = i.points.filter((A, q) => !(q % 2))), i.points.push(r));
      }
      (i || a.value.mode === "brush") && v();
    }
    function p(z) {
      if (!i || i.id !== z.pointerId) return;
      h(z);
      const { mode: O, points: A } = i;
      !(O === "box" && (A[0].x === A[1].x || A[0].y === A[1].y)) && !(O === "lasso" && A.length < 3) && t.retouch.add(i), m();
    }
    function m() {
      r = i = null, t.retouch.trace(!1), v();
    }
    function v() {
      l || (l = requestAnimationFrame(k));
    }
    function g(z, { mode: O, points: A, size: q }) {
      const R = A[0];
      if (z.beginPath(), z.moveTo(R.x, R.y), O === "box" && A[1]) z.rect(R.x, R.y, A[1].x - R.x, A[1].y - R.y);
      else for (const B of A) z.lineTo(B.x, B.y);
      if (O === "brush") {
        z.lineWidth = q, z.strokeStyle = "#ac6fff9c", z.lineJoin = z.lineCap = "round", z.stroke();
        return;
      }
      z.closePath(), z.fillStyle = "#aa74ed45", z.fill(), b(z);
    }
    function b(z) {
      z.strokeStyle = "#212030", z.lineWidth = 2 / t.scale, z.stroke(), z.lineWidth = 1.5 / t.scale, z.strokeStyle = "#fff", z.setLineDash([5 / t.scale, 4 / t.scale]), z.stroke();
    }
    function x(z) {
      const { width: O, height: A, area: q } = t.layout.view;
      z.width !== O && (z.width = O), z.height !== A && (z.height = A);
      const R = z.getContext("2d");
      return R.resetTransform(), R.setLineDash([]), R.clearRect(0, 0, O, A), R.scale(O / q.width, A / q.height), R.translate(-q.x, -q.y), R;
    }
    function k() {
      if (l = 0, !n.value) return;
      const z = x(n.value);
      i && g(z, i), r && s.value && a.value.mode === "brush" && (z.beginPath(), z.arc(r.x, r.y, a.value.size / 2, 0, Math.PI * 2), b(z));
    }
    function C() {
      if (!o.value) return;
      const z = x(o.value), O = t.retouch.result;
      if (!O || t.retouch.undecorated) return;
      const {
        bounds: A,
        outline: { mask: q, width: R, crop: B, keep: W }
      } = O, { area: J } = t.layout.view, ue = J.width / z.canvas.width, se = J.height / z.canvas.height, oe = t.retouch.before, L = oe && W, E = L ? 0 : Math.max(0, Math.floor((A.x - J.x) / ue) - 1), I = L ? 0 : Math.max(0, Math.floor((A.y - J.y) / se) - 1), U = L ? z.canvas.width : Math.min(z.canvas.width, Math.ceil((A.x + A.width - J.x) / ue) + 1), re = L ? z.canvas.height : Math.min(z.canvas.height, Math.ceil((A.y + A.height - J.y) / se) + 1);
      if (U <= E || re <= I) return;
      const ee = z.createImageData(U - E, re - I), ce = (Ce, he) => {
        const G = Math.floor((J.x + Ce * ue - A.x) * B.width / A.width), te = Math.floor((J.y + he * se - A.y) * B.height / A.height);
        return G >= 0 && te >= 0 && G < B.width && te < B.height && q[(B.y + te) * R + B.x + G] >= 128;
      }, pe = new Uint8Array(ee.width);
      for (let Ce = 0; Ce < ee.width; Ce++) pe[Ce] = Number(ce(E + Ce + 0.5, I - 0.5));
      for (let Ce = 0; Ce < ee.height; Ce++) {
        let he = ce(E - 0.5, I + Ce + 0.5);
        for (let G = 0; G < ee.width; G++) {
          const te = ce(E + G + 0.5, I + Ce + 0.5), D = (Ce * ee.width + G) * 4;
          if (te !== he || !!pe[G] !== te) {
            const ae = (G + Ce) % 10 < 5 ? 22 : 255;
            ee.data[D] = ee.data[D + 1] = ee.data[D + 2] = ae, ee.data[D + 3] = 240;
          } else oe && (W ? !te : te) && (ee.data[D] = 161, ee.data[D + 1] = 87, ee.data[D + 2] = 255, ee.data[D + 3] = 68);
          pe[G] = Number(te), he = te;
        }
      }
      z.putImageData(ee, E, I);
    }
    const S = [
      () => t.layout.x,
      () => t.layout.y,
      () => t.layout.width,
      () => t.layout.height,
      () => t.layout.view.width,
      () => t.layout.view.height
    ];
    return we([...S, s, () => a.value.mode], m), we(
      () => t.retouch.drawing,
      (z) => {
        !z && i && m();
      }
    ), we(
      [...S, () => t.retouch.result, () => t.retouch.before, () => t.retouch.undecorated],
      C,
      { flush: "post" }
    ), rt(C), et(() => {
      cancelAnimationFrame(l), t.retouch.trace(!1);
    }), (z, O) => (y(), $(X, null, [
      w("canvas", {
        ref_key: "outline",
        ref: o,
        "aria-hidden": "true",
        style: Pe(e.layout.canvas),
        class: "pe-outline"
      }, null, 4),
      w("canvas", {
        ref_key: "trace",
        ref: n,
        "aria-hidden": "true",
        style: Pe(e.layout.canvas),
        class: Ue(["pe-trace", { "pe-pass": !s.value }]),
        onPointerdown: u,
        onPointermove: h,
        onPointerup: p,
        onPointercancel: m,
        onLostpointercapture: m,
        onPointerleave: O[0] || (O[0] = (A) => !c(i) && m())
      }, null, 38)
    ], 64));
  }
}, wS = { class: "pe-stage" }, kS = ["aria-label"], xS = ["aria-label"], $S = ["aria-label"], MS = {
  key: 2,
  class: "pe-trim"
}, CS = ["data-corner"], SS = { class: "pe-foot" }, zS = { class: "pe-dimensions" }, _S = { key: 0 }, ES = {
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
    const n = e, o = t, { surface: a, canvas: s, before: i, pan: r, zoom: l, scale: d, layout: u, minimum: h, maximum: p, position: m, changeZoom: v, wheel: g } = iS(n, o), b = /* @__PURE__ */ F(50), x = /* @__PURE__ */ F(!1), k = /* @__PURE__ */ F(!1), C = /* @__PURE__ */ F(!1), S = V(() => C.value || k.value), z = V(() => !n.locked && !n.compare && ["crop", "redact"].includes(n.tool)), O = V(() => !n.locked && !n.compare && n.tool === "text"), A = V(() => u.value.dx > 0 || u.value.dy > 0), q = V(() => {
      const { x: L, y: E, width: I, height: U } = n.selection;
      return {
        left: L * d.value + "px",
        top: E * d.value + "px",
        width: I * d.value + "px",
        height: U * d.value + "px"
      };
    });
    function R(L) {
      const E = a.value.getBoundingClientRect();
      return {
        x: Te(Math.round((L.clientX - E.left - u.value.x) / d.value), 0, n.model.width),
        y: Te(Math.round((L.clientY - E.top - u.value.y) / d.value), 0, n.model.height)
      };
    }
    function B(L) {
      if (S.value || L.button === 1) return "pan";
      if (L.target.dataset.corner) return L.target.dataset.corner;
      if (L.target === a.value) return "pan";
      if (O.value) return "place";
      if (!z.value) return "pan";
      const E = n.selection, I = E && E.width === n.model.width && E.height === n.model.height;
      return L.target.dataset.move && !I ? "move" : "draw";
    }
    let W;
    function J(L) {
      if (W || !L.isPrimary || ![0, 1].includes(L.button)) return;
      const E = B(L);
      if (a.value.focus({ preventScroll: !0 }), E === "pan" && !A.value) return;
      a.value.setPointerCapture(L.pointerId);
      const I = R(L), U = n.selection;
      let re = I;
      L.target.dataset.corner && U && (re = { x: U.x + (E.endsWith("w") ? U.width : 0), y: U.y + (E.startsWith("n") ? U.height : 0) }), W = { kind: E, box: U, point: I, anchor: re, id: L.pointerId, x: L.clientX, y: L.clientY, pan: r.value }, x.value = E === "pan", E === "place" && ue(L);
    }
    function ue(L) {
      if (!W || W.id !== L.pointerId) return;
      if (W.kind === "pan") {
        m(W.pan.x + L.clientX - W.x, W.pan.y + L.clientY - W.y);
        return;
      }
      if (n.locked) return;
      const E = R(L);
      if (W.kind === "place")
        o("place", E);
      else if (W.kind === "move")
        o("select", zi(W.box, n.model, E.x - W.point.x, E.y - W.point.y));
      else {
        if (W.kind === "draw" && Math.abs(L.clientX - W.x) + Math.abs(L.clientY - W.y) < 3) return;
        o("select", lC(W.anchor, E, n.model, n.ratio));
      }
    }
    function se() {
      x.value = !1, W = null;
    }
    function oe(L) {
      if (L.target !== a.value || L.ctrlKey || L.metaKey || L.altKey) return;
      const E = L.key;
      if (E === " ") k.value = !0;
      else if (["+", "="].includes(E)) v(d.value * 1.25);
      else if (E === "-") v(d.value / 1.25);
      else if (E === "0" || E === "1") v(Number(E));
      else if (E.startsWith("Arrow")) {
        const I = L.shiftKey ? 10 : 1, U = (E === "ArrowLeft" ? -1 : +(E === "ArrowRight")) * I, re = (E === "ArrowUp" ? -1 : +(E === "ArrowDown")) * I;
        z.value && n.selection ? o("select", zi(n.selection, n.model, U, re)) : O.value ? o("place", { x: n.caption.x + U, y: n.caption.y + re }) : m(r.value.x - U * 20, r.value.y - re * 20);
      } else return;
      L.preventDefault();
    }
    return we([() => n.tool, () => n.active, () => n.locked, () => n.compare, A], () => {
      C.value = !1, se();
    }), we(
      () => n.compare,
      (L) => {
        !L && a.value?.querySelector(".pe-comparison")?.contains(document.activeElement) && a.value.focus({ preventScroll: !0 }), b.value = 50;
      }
    ), (L, E) => (y(), $("div", wS, [
      w("div", {
        ref_key: "surface",
        ref: a,
        class: Ue(["pe-viewport", {
          "pe-cross": z.value || O.value,
          "pe-grab": A.value && (S.value || !(z.value || O.value)),
          "pe-pan-mode": S.value,
          "pe-drag": x.value
        }]),
        tabindex: "0",
        role: "group",
        "aria-label": c(f)("Fotovoorbeeld. Gebruik plus of min om te zoomen en de pijltjestoetsen om te verplaatsen."),
        onPointerdown: Re(J, ["prevent"]),
        onPointermove: ue,
        onPointerup: se,
        onPointercancel: se,
        onLostpointercapture: se,
        onWheel: E[1] || (E[1] = Re((...I) => c(g) && c(g)(...I), ["prevent"])),
        onKeydown: oe,
        onKeyup: E[2] || (E[2] = zt((I) => k.value = !1, ["space"])),
        onBlur: E[3] || (E[3] = (I) => k.value = !1)
      }, [
        w("div", {
          class: Ue(["pe-paper", { "pe-split": e.compare }]),
          style: Pe([c(u).paper, { "--pe-cut": b.value + "%" }])
        }, [
          w("canvas", {
            ref_key: "canvas",
            ref: s,
            class: "pe-edited",
            style: Pe(c(u).canvas),
            "aria-label": c(f)("Bewerkte foto")
          }, null, 12, xS),
          e.compare ? (y(), $("canvas", {
            key: 0,
            ref_key: "before",
            ref: i,
            class: "pe-original",
            style: Pe(c(u).canvas),
            "aria-label": c(f)("Vóór kleuraanpassingen")
          }, null, 12, $S)) : T("", !0),
          e.tool === "retouch" && !e.locked && !e.compare ? (y(), Q(bS, {
            key: 1,
            retouch: e.retouch,
            model: e.model,
            layout: c(u),
            scale: c(d),
            pan: S.value || x.value
          }, null, 8, ["retouch", "model", "layout", "scale", "pan"])) : T("", !0),
          z.value && e.selection && e.tool === "crop" ? (y(), $("div", MS, [
            w("span", {
              style: Pe(q.value)
            }, null, 4)
          ])) : T("", !0),
          z.value && e.selection ? (y(), $("div", {
            key: 3,
            class: Ue(["pe-rect", { "pe-veil": e.tool === "redact" }]),
            style: Pe(q.value),
            "data-move": "true"
          }, [
            (y(), $(X, null, ge(["nw", "ne", "sw", "se"], (I) => w("span", {
              key: I,
              "data-corner": I
            }, null, 8, CS)), 64))
          ], 6)) : T("", !0)
        ], 6),
        e.compare ? (y(), Q(uS, {
          key: 0,
          modelValue: b.value,
          "onUpdate:modelValue": E[0] || (E[0] = (I) => b.value = I),
          layout: c(u)
        }, null, 8, ["modelValue", "layout"])) : T("", !0)
      ], 42, kS),
      w("div", SS, [
        w("div", zS, [
          P(c(Ss)),
          e.sample ? (y(), $("span", _S, M(c(f)("Voorbeeldafbeelding")), 1)) : T("", !0),
          ie(M(c(f)("{width} × {height} px", e.model)), 1)
        ]),
        P(yS, {
          scale: c(d),
          minimum: c(h),
          maximum: c(p),
          zoom: c(l),
          "show-hand": A.value && (z.value || O.value || e.tool === "retouch") && !e.locked && !e.compare,
          hand: C.value,
          onZoom: c(v),
          onToggleHand: E[4] || (E[4] = (I) => C.value = !C.value)
        }, null, 8, ["scale", "minimum", "maximum", "zoom", "show-hand", "hand", "onZoom"])
      ])
    ]));
  }
}, OS = { class: "pe-fields" }, jS = ["value", "min", "max", "onChange"], F0 = {
  __name: "PhotoFields",
  props: { model: { type: Object, required: !0 }, selection: Object, ratio: Number },
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = [
      ["width", f("Breedte")],
      ["height", f("Hoogte")],
      ["x", f("Links")],
      ["y", f("Boven")]
    ], s = V(
      () => n.selection || {
        x: 0,
        y: 0,
        width: Math.ceil(n.model.width * 0.3),
        height: Math.ceil(n.model.height * 0.12)
      }
    );
    function i(l) {
      return l === "x" ? n.model.width - s.value.width : l === "y" ? n.model.height - s.value.height : l === "width" ? n.model.width - s.value.x : n.model.height - s.value.y;
    }
    function r(l, d) {
      const u = d.target.valueAsNumber;
      if (!Number.isFinite(u)) {
        d.target.value = s.value[l];
        return;
      }
      const h = rC(s.value, n.model, l, Math.round(u), n.ratio);
      d.target.value = h[l], o("select", h);
    }
    return (l, d) => (y(), $("div", OS, [
      (y(), $(X, null, ge(a, ([u, h]) => w("label", { key: u }, [
        ie(M(h) + " ", 1),
        w("input", {
          type: "number",
          value: s.value[u],
          min: ["x", "y"].includes(u) ? 0 : 1,
          max: i(u),
          onChange: (p) => r(u, p)
        }, null, 40, jS)
      ])), 64))
    ]));
  }
}, AS = { class: "pe-controls" }, LS = { class: "pe-transforms" }, TS = ["disabled", "title", "aria-label", "onClick"], PS = { class: "pe-title" }, DS = ["disabled"], IS = { class: "pe-ratios" }, RS = ["aria-pressed", "onClick"], NS = ["aria-label"], BS = {
  key: 3,
  class: "pe-note"
}, VS = {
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
    const n = e, o = t, a = [
      [qo, f("Linksom draaien"), "photo.rotate", { degrees: -90 }],
      [B6, f("Rechtsom draaien"), "photo.rotate", { degrees: 90 }],
      [c8, f("Horizontaal spiegelen"), "photo.flip", { axis: "horizontal" }],
      [r8, f("Verticaal spiegelen"), "photo.flip", { axis: "vertical" }]
    ], s = [
      [f("Vrij"), 0],
      ["1:1", 1],
      ["4:3", 4 / 3],
      ["3:2", 3 / 2],
      ["16:9", 16 / 9]
    ], i = V(
      () => n.canFillLast && !n.selection ? f("Laatste afscherming opvullen") : f("Slim vullen")
    ), r = V(() => n.model.width / n.model.height);
    function l(d) {
      o("ratio", d), d && o("select", C0(n.model, d));
    }
    return (d, u) => (y(), $("div", AS, [
      e.redact ? (y(), $(X, { key: 0 }, [
        w("h3", null, M(c(f)("Afschermen")), 1),
        w("p", null, M(c(f)("Sleep over persoonlijke gegevens of voer hieronder de positie en afmetingen in.")), 1)
      ], 64)) : (y(), $(X, { key: 1 }, [
        w("h3", null, M(c(f)("Bijsnijden en draaien")), 1),
        w("div", LS, [
          (y(), $(X, null, ge(a, ([h, p, m, v]) => w("button", {
            type: "button",
            key: p,
            disabled: e.pending,
            title: p,
            "aria-label": p,
            onClick: (g) => o("edit", m, v)
          }, [
            (y(), Q(xt(h)))
          ], 8, TS)), 64))
        ]),
        w("div", PS, [
          w("h4", null, M(c(f)("Verhouding")), 1),
          w("button", {
            type: "button",
            class: "pe-link",
            disabled: !e.ratio || e.ratio === 1,
            onClick: u[0] || (u[0] = (h) => l(1 / e.ratio))
          }, [
            P(c(pm)),
            ie(M(c(f)("Omdraaien")), 1)
          ], 8, DS)
        ]),
        w("div", IS, [
          (y(), $(X, null, ge(s, ([h, p]) => w("button", {
            type: "button",
            key: h,
            "aria-pressed": e.ratio === p || e.ratio > 0 && e.ratio < 1 && 1 / e.ratio === p,
            onClick: (m) => l(p > 1 && e.ratio > 0 && e.ratio < 1 ? 1 / p : p)
          }, M(p > 1 && e.ratio > 0 && e.ratio < 1 ? h.split(":").reverse().join(":") : h), 9, RS)), 64)),
          w("button", {
            type: "button",
            onClick: u[1] || (u[1] = (h) => l(r.value))
          }, M(c(f)("Origineel")), 1)
        ]),
        w("p", null, M(c(f)("Sleep de hoeken om de uitsnede te wijzigen. Sleep binnen de selectie om deze te verplaatsen.")), 1)
      ], 64)),
      w("h4", null, M(c(f)("Selectie in pixels")), 1),
      P(F0, {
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
        P(c(bi)),
        w("span", null, [
          w("strong", null, M(i.value), 1),
          w("small", null, M(c(f)("Gebruik de achtergrond in plaats van een zwart vlak.")), 1)
        ]),
        P(c(Lo))
      ], 8, NS)) : T("", !0),
      e.redact ? (y(), $("div", BS, [
        P(c(e8)),
        w("p", null, M(c(f)(
          "Toegepaste vlakken zijn zwart in de opgeslagen kopie. Het origineel bevat nog steeds de verborgen informatie."
        )), 1)
      ])) : T("", !0)
    ]));
  }
}, qS = { class: "pe-controls pe-touch" }, FS = { class: "pe-title" }, HS = ["aria-label"], US = ["aria-pressed", "onClick"], KS = { class: "pe-title" }, WS = ["aria-label"], GS = ["aria-label", "title", "aria-pressed", "disabled", "onClick"], XS = ["aria-pressed", "disabled"], ZS = { class: "pe-title" }, YS = ["aria-label", "min", "max", "value", "onInput"], JS = {
  key: 1,
  class: "pe-adjacent"
}, QS = ["checked"], ez = {
  key: 2,
  class: "pe-coordinates"
}, tz = { key: 1 }, nz = {
  key: 2,
  class: "pe-effect-options"
}, oz = ["aria-label"], az = ["aria-pressed", "onClick"], sz = {
  key: 3,
  class: "pe-color"
}, iz = ["value"], rz = { key: 4 }, lz = { key: 5 }, cz = { key: 6 }, uz = {
  key: 7,
  class: "pe-preview-row"
}, dz = ["aria-label"], fz = ["aria-pressed"], hz = ["aria-pressed"], pz = ["aria-pressed", "title", "aria-label"], vz = {
  key: 8,
  role: "status"
}, mz = {
  __name: "RetouchPanel",
  props: { state: { type: Object, required: !0 }, model: Object },
  setup(e) {
    const t = e, n = V(() => t.state.options), o = [
      ["box", df, f("Rechthoek")],
      ["lasso", Hg, f("Magnetische lasso")],
      ["wand", vf, f("Toverstaf")],
      ["brush", Cm, f("Penseel")]
    ], a = [
      ["replace", ba, f("Nieuwe selectie")],
      ["add", Un, f("Toevoegen aan selectie")],
      ["subtract", ns, f("Aftrekken van selectie")]
    ], s = [
      ["heal", bi, f("Slim vullen")],
      ["erase", fg, f("Transparant maken")],
      ["blur", cg, f("Vervagen")],
      ["mosaic", J2, f("Mozaïek")],
      ["color", k6, f("Kleur")]
    ], i = V(
      () => ({
        box: f("Sleep een kader met een kleine marge. Tik met Toverstaf op een effen vlak om het direct te selecteren."),
        lasso: f("Volg de rand en laat los om de lus te sluiten. Zet randdetectie op nul om vrij te tekenen."),
        brush: f("Schilder over kleine vlekken. Voeg streken toe of haal ze weg met de minknop."),
        wand: f("Klik op een kleur. Verhoog de tolerantie om meer tinten mee te nemen.")
      })[n.value.mode]
    ), r = V(() => {
      const u = [], { mode: h, effect: p } = n.value;
      return h === "brush" && u.push(["size", f("Penseelgrootte"), 1, Math.min(600, Math.max(100, t.model.width))]), h === "lasso" && u.push(["snap", f("Randdetectie"), 0, 24]), h === "wand" && u.push(["tolerance", f("Tolerantie"), 0, 100]), (p === "blur" || p === "mosaic") && u.push(["strength", f(p === "blur" ? "Straal" : "Blokgrootte"), 2, 96]), u;
    });
    function l(u, h) {
      t.state.adjust(u, h);
    }
    function d() {
      t.state.toggle();
    }
    return (u, h) => (y(), $("div", qS, [
      w("div", FS, [
        w("h3", null, M(c(f)("Retoucheren")), 1),
        e.state.count && !e.state.redaction ? (y(), $("button", {
          key: 0,
          type: "button",
          class: "pe-link",
          onClick: h[0] || (h[0] = (...p) => e.state.undo && e.state.undo(...p))
        }, [
          P(c(rr)),
          ie(M(e.state.count > 1 ? c(f)("Laatste streek") : c(f)("Selectie wissen")), 1)
        ])) : T("", !0)
      ]),
      e.state.redaction ? (y(), $("p", tz, M(c(f)("Vul het zwarte vlak met kleuren uit de omgeving. Annuleren behoudt het zwarte vlak.")), 1)) : (y(), $(X, { key: 0 }, [
        e.state.recent && !e.state.pending ? (y(), $("button", {
          key: 0,
          class: "pe-repair-link",
          type: "button",
          onClick: h[1] || (h[1] = (p) => e.state.fromRedact())
        }, [
          P(c(bi)),
          w("strong", null, M(c(f)("Laatste afscherming opvullen")), 1)
        ])) : T("", !0),
        w("div", {
          role: "group",
          "aria-label": c(f)("Selectiegereedschap"),
          class: "pe-methods"
        }, [
          (y(), $(X, null, ge(o, ([p, m, v]) => w("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.mode === p,
            onClick: (g) => e.state.choose(p)
          }, [
            (y(), Q(xt(m))),
            ie(M(v), 1)
          ], 8, US)), 64))
        ], 8, HS),
        w("p", null, M(i.value), 1),
        w("div", KS, [
          w("div", {
            role: "group",
            "aria-label": c(f)("Selectiemodus"),
            class: "pe-switch"
          }, [
            (y(), $(X, null, ge(a, ([p, m, v]) => w("button", {
              key: p,
              type: "button",
              "aria-label": v,
              title: v,
              "aria-pressed": n.value.operation === p,
              disabled: p === "subtract" && !e.state.count,
              onClick: (g) => e.state.operation(p)
            }, [
              (y(), Q(xt(m)))
            ], 8, GS)), 64))
          ], 8, WS),
          w("button", {
            type: "button",
            class: "pe-link",
            "aria-pressed": n.value.invert,
            disabled: !e.state.count,
            onClick: h[2] || (h[2] = (p) => l("invert", !n.value.invert))
          }, [
            P(c(d8)),
            ie(M(c(f)("Omkeren")), 1)
          ], 8, XS)
        ]),
        (y(!0), $(X, null, ge(r.value, ([p, m, v, g]) => (y(), $("label", {
          key: p,
          class: "pe-amount"
        }, [
          w("span", ZS, [
            w("strong", null, M(m), 1),
            w("span", null, M(n.value[p]) + M(p === "tolerance" ? "" : " px"), 1)
          ]),
          w("input", {
            "aria-label": m,
            type: "range",
            min: v,
            max: g,
            value: n.value[p],
            style: Pe({ "--pe-level": (n.value[p] - v) / (g - v) * 100 + "%" }),
            onInput: (b) => l(p, b.target.valueAsNumber)
          }, null, 44, YS)
        ]))), 128)),
        n.value.mode === "wand" ? (y(), $("label", JS, [
          w("input", {
            type: "checkbox",
            checked: n.value.connected,
            onChange: h[3] || (h[3] = (p) => l("connected", p.target.checked))
          }, null, 40, QS),
          ie(M(c(f)("Alleen aaneengesloten pixels")), 1)
        ])) : T("", !0),
        n.value.mode === "box" && (!e.state.count || e.state.bounds) && !n.value.invert ? (y(), $("details", ez, [
          w("summary", null, [
            ie(M(c(f)("Selectie in pixels")), 1),
            P(c(Ms))
          ]),
          P(F0, {
            model: e.model,
            selection: e.state.bounds,
            ratio: 0,
            onSelect: e.state.select
          }, null, 8, ["model", "selection", "onSelect"])
        ])) : T("", !0)
      ], 64)),
      e.state.redaction ? T("", !0) : (y(), $("div", nz, [
        w("h4", null, M(c(f)("Bewerking")), 1),
        w("div", {
          role: "group",
          class: "pe-effects",
          "aria-label": c(f)("Bewerking")
        }, [
          (y(), $(X, null, ge(s, ([p, m, v]) => w("button", {
            key: p,
            type: "button",
            "aria-pressed": n.value.effect === p,
            onClick: (g) => l("effect", p)
          }, [
            (y(), Q(xt(m))),
            ie(M(v), 1)
          ], 8, az)), 64))
        ], 8, oz)
      ])),
      n.value.effect === "color" ? (y(), $("label", sz, [
        ie(M(c(f)("Vulkleur")) + " ", 1),
        w("input", {
          type: "color",
          value: n.value.color,
          onInput: h[4] || (h[4] = (p) => l("color", p.target.value))
        }, null, 40, iz),
        ie(M(n.value.color.toUpperCase()), 1)
      ])) : T("", !0),
      n.value.effect === "heal" ? (y(), $("p", rz, M(c(f)("De omgeving vult je selectie automatisch op. Dit werkt het best op een rustige achtergrond.")), 1)) : n.value.effect === "erase" ? (y(), $("p", lz, M(c(f)("Wissen maakt de selectie transparant. Gebruik Omkeren om alleen het onderwerp te behouden.")), 1)) : n.value.effect !== "color" ? (y(), $("p", cz, M(c(f)("Gebruik Afschermen voor vertrouwelijke gegevens.")), 1)) : T("", !0),
      e.state.result ? (y(), $("div", uz, [
        w("div", {
          class: "pe-switch",
          role: "group",
          "aria-label": c(f)("Voorvertoning")
        }, [
          w("button", {
            type: "button",
            "aria-pressed": e.state.before,
            onClick: h[5] || (h[5] = (p) => e.state.show(!0))
          }, M(c(f)("Voor")), 9, fz),
          w("button", {
            type: "button",
            "aria-pressed": !e.state.before,
            onClick: h[6] || (h[6] = (p) => e.state.show(!1))
          }, M(c(f)("Na")), 9, hz)
        ], 8, dz),
        w("button", {
          class: "pe-icon",
          type: "button",
          "aria-pressed": !e.state.undecorated,
          title: c(f)("Selectierand tonen"),
          "aria-label": c(f)("Selectierand tonen"),
          onClick: d
        }, [
          e.state.undecorated ? (y(), Q(c(ml), { key: 0 })) : (y(), Q(c(gl), { key: 1 }))
        ], 8, pz)
      ])) : T("", !0),
      e.state.working ? (y(), $("p", vz, M(c(f)("Voorbeeld maken…")), 1)) : T("", !0)
    ]));
  }
}, gz = ["aria-label"], yz = {
  __name: "PhotoHistogram",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = ji();
    function a() {
      const d = Array.from({ length: 3 }, () => new Uint32Array(128)), { width: u, height: h } = $a(256, 144, t.model.width / t.model.height), p = document.createElement("canvas"), m = o(p, t.image, t.model, { width: u, height: h }), { data: v } = m.getImageData(0, 0, u, h);
      for (let g = 0; g < v.length; g += 4)
        if (v[g + 3])
          for (let b = 0; b < 3; b++) d[b][v[g + b] >> 1]++;
      return p.width = 0, d;
    }
    function s() {
      if (!n.value?.clientWidth) return;
      const d = n.value.getContext("2d");
      d.clearRect(0, 0, 512, 100);
      const u = a(), h = Math.max(1, ...u.map((m) => Math.max(...m))), p = ["#ed525d", "#30dc93", "#3c8aff"];
      d.globalCompositeOperation = "screen", u.forEach((m, v) => {
        d.beginPath(), d.moveTo(0, 100);
        for (let g = 0; g < 128; g++) d.lineTo(g * 4 + 2, 100 - 94 * Math.sqrt(m[g] / h));
        d.lineTo(512, 100), d.fillStyle = p[v] + "a4", d.fill(), d.strokeStyle = p[v] + "ac", d.lineWidth = 1.6, d.stroke();
      });
    }
    let i = 0;
    function r() {
      cancelAnimationFrame(i), i = requestAnimationFrame(s);
    }
    let l;
    return rt(() => {
      l = new ResizeObserver(r), l.observe(n.value);
    }), et(() => {
      l?.disconnect(), cancelAnimationFrame(i);
    }), we(() => t.model, r), (d, u) => (y(), $("canvas", {
      class: "pe-histogram",
      ref_key: "histogram",
      ref: n,
      width: "512",
      height: "100",
      "aria-label": c(f)("Histogram van rood, groen en blauw")
    }, null, 8, gz));
  }
}, bz = ["aria-label", "value"], wz = ["aria-label", "value"], kz = ["aria-label", "title"], xz = {
  __name: "AdjustmentSlider",
  props: {
    name: { type: String, required: !0 },
    label: { type: String, required: !0 },
    value: { type: Number, required: !0 }
  },
  emits: ["change", "end"],
  setup(e, { emit: t }) {
    const n = t, o = /* @__PURE__ */ F(null);
    function a(i) {
      const r = Te(Math.round(i.target.valueAsNumber || 0), -100, 100);
      i.target.value = r, n("change", r);
    }
    function s() {
      n("change", 0), o.value.focus({ preventScroll: !0 });
    }
    return (i, r) => (y(), $("div", {
      class: Ue(["pe-adjustment", { "pe-modified": e.value !== 0 }])
    }, [
      w("span", null, M(e.label), 1),
      w("input", {
        type: "range",
        ref_key: "range",
        ref: o,
        min: "-100",
        max: "100",
        class: Ue("pe-" + e.name),
        "aria-label": e.label,
        style: Pe({ "--pe-level": 50 + e.value / 2 + "%" }),
        value: e.value,
        onDblclick: s,
        onInput: r[0] || (r[0] = (l) => n("change", l.target.valueAsNumber, !0)),
        onChange: r[1] || (r[1] = (l) => n("end")),
        onBlur: r[2] || (r[2] = (l) => n("end"))
      }, null, 46, bz),
      w("input", {
        type: "number",
        min: "-100",
        max: "100",
        "aria-label": c(f)("Waarde voor {name}", { name: e.label }),
        value: e.value,
        onChange: a
      }, null, 40, wz),
      e.value ? (y(), $("button", {
        key: 0,
        type: "button",
        class: "pe-reset",
        "aria-label": c(f)("{name} herstellen", { name: e.label }),
        title: c(f)("{name} herstellen", { name: e.label }),
        onClick: s
      }, [
        P(c(qo))
      ], 8, kz)) : T("", !0)
    ], 2));
  }
}, $z = { class: "pe-controls" }, Mz = { class: "pe-title" }, Cz = ["disabled"], Sz = { class: "pe-section-heading" }, zz = ["aria-expanded", "onClick"], _z = ["title"], Ez = {
  __name: "PhotoAdjust",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit", "end"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = [
      {
        name: f("Licht"),
        icon: y8,
        controls: [
          ["exposure", f("Belichting")],
          ["contrast", f("Contrast")],
          ["highlights", f("Hooglichten")],
          ["shadows", f("Schaduwen")]
        ]
      },
      {
        name: f("Kleur"),
        icon: of,
        controls: [
          ["saturation", f("Verzadiging")],
          ["warmth", f("Warmte")]
        ]
      }
    ], s = V(() => Object.values(n.model.adjustments).some(Boolean)), i = /* @__PURE__ */ F([!0, !0]), r = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(""), d = (p) => Object.entries(p).every(([m, v]) => n.model.adjustments[m] === v), u = V(() => r.value && d(r.value));
    function h() {
      i.value[0] = !0;
      try {
        const p = T0(L0(n.image, n.model));
        if (r.value = p, !p) {
          l.value = f("Er zijn geen geschikte pixels voor automatische aanpassing.");
          return;
        }
        l.value = d(p) ? f("Het licht is al in balans.") : f("Het licht is automatisch aangepast."), o("edit", "photo.adjust", p);
      } catch {
        l.value = f("De voorvertoning kon niet worden getekend.");
      }
    }
    return we(
      () => n.model,
      (p, m) => {
        (p.layers !== m.layers || p.matrix !== m.matrix || p.width !== m.width || p.height !== m.height) && (r.value = null), u.value || (l.value = "");
      }
    ), (p, m) => (y(), $("div", $z, [
      w("div", Mz, [
        w("h3", null, M(c(f)("Aanpassingen")), 1),
        w("button", {
          type: "button",
          class: "pe-link",
          disabled: !s.value,
          onClick: m[0] || (m[0] = (v) => o("edit", "photo.adjust", c(iu)))
        }, [
          P(c(qo)),
          ie(M(c(f)("Herstellen")), 1)
        ], 8, Cz)
      ]),
      P(yz, {
        image: e.image,
        model: e.model
      }, null, 8, ["image", "model"]),
      (y(), $(X, null, ge(a, (v, g) => w("div", {
        class: "pe-group",
        key: v.name
      }, [
        w("div", Sz, [
          w("button", {
            type: "button",
            class: "pe-section",
            "aria-expanded": i.value[g],
            onClick: (b) => i.value[g] = !i.value[g]
          }, [
            (y(), Q(xt(v.icon))),
            ie(M(v.name), 1),
            P(c(Ms))
          ], 8, zz),
          g === 0 ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "pe-auto",
            title: c(f)("Belichting, contrast, hooglichten en schaduwen automatisch aanpassen"),
            onClick: h
          }, [
            u.value ? (y(), Q(c(or), { key: 0 })) : (y(), Q(c(vf), { key: 1 })),
            ie(M(c(f)("Licht automatisch aanpassen")), 1)
          ], 8, _z)) : T("", !0)
        ]),
        g === 0 ? (y(), $("p", {
          key: 0,
          role: "status",
          class: Ue(["pe-feedback", { "pe-quiet": u.value }])
        }, M(l.value), 3)) : T("", !0),
        (y(!0), $(X, null, ge(v.controls, ([b, x]) => At((y(), Q(xz, {
          key: b,
          name: b,
          label: x,
          value: e.model.adjustments[b],
          onChange: (k, C) => o("edit", "photo.adjust", { [b]: k }, C ? b : null),
          onEnd: m[1] || (m[1] = (k) => o("end"))
        }, null, 8, ["name", "label", "value", "onChange"])), [
          [rc, i.value[g]]
        ])), 128))
      ])), 64))
    ]));
  }
}, Oz = { class: "pe-controls" }, jz = { class: "pe-filters" }, Az = ["aria-pressed", "onClick"], Lz = {
  __name: "PhotoFilters",
  props: { image: { type: Object, required: !0 }, model: { type: Object, required: !0 } },
  emits: ["edit"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = {
      original: f("Origineel"),
      vivid: f("Levendig"),
      warm: f("Warm"),
      cool: f("Koel"),
      mono: f("Zwart-wit"),
      fade: f("Mat")
    }, s = {}, i = ji();
    function r() {
      const l = C0(n.model, 1.5);
      for (const d of Pl)
        i(s[d], n.image, { ...n.model, filter: d }, { width: 270, height: 180, area: l });
    }
    return rt(r), we(() => n.model, r, { flush: "post" }), (l, d) => (y(), $("div", Oz, [
      w("h3", null, M(c(f)("Filters")), 1),
      w("div", jz, [
        (y(!0), $(X, null, ge(c(Pl), (u) => (y(), $("button", {
          type: "button",
          key: u,
          "aria-pressed": e.model.filter === u,
          onClick: (h) => o("edit", "photo.filter", { name: u })
        }, [
          w("canvas", {
            ref_for: !0,
            ref: (h) => s[u] = h,
            "aria-hidden": "true"
          }, null, 512),
          w("span", null, M(a[u]), 1),
          e.model.filter === u ? (y(), Q(c(or), { key: 0 })) : T("", !0)
        ], 8, Az))), 128))
      ])
    ]));
  }
}, Tz = { class: "pe-controls" }, Pz = ["maxlength", "value", "placeholder"], Dz = { class: "pe-colors" }, Iz = ["aria-pressed", "onClick"], Rz = { class: "pe-fields" }, Nz = ["value", "min", "max", "onChange"], Bz = ["aria-label", "value"], Vz = {
  __name: "PhotoText",
  props: { model: { type: Object, required: !0 }, caption: { type: Object, required: !0 } },
  emits: ["caption"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = V(() => ({
      x: n.model.width - 1,
      y: n.model.height - n.caption.size,
      size: Math.min(n.model.height, 2048),
      opacity: 100
    })), s = [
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
    function l(d, u) {
      const h = u.target.valueAsNumber, p = ["size", "opacity"].includes(d) ? 1 : 0, m = Number.isFinite(h) ? Te(Math.round(h), p, a.value[d]) : n.caption[d];
      u.target.value = m, r(d, m);
    }
    return (d, u) => (y(), $("div", Tz, [
      w("h3", null, M(c(f)("Tekst en watermerk")), 1),
      w("label", null, [
        ie(M(c(f)("Tekst")) + " ", 1),
        w("input", {
          type: "text",
          maxlength: c(_0),
          value: e.caption.text,
          autocomplete: "off",
          spellcheck: "false",
          placeholder: c(f)("Bijschrift of naam"),
          onInput: u[0] || (u[0] = (h) => r("text", h.target.value))
        }, null, 40, Pz)
      ]),
      w("div", Dz, [
        (y(), $(X, null, ge(s, ([h, p]) => w("button", {
          type: "button",
          key: h,
          "aria-pressed": e.caption.color === h,
          onClick: (m) => r("color", h)
        }, [
          w("span", {
            style: Pe({ background: h })
          }, null, 4),
          ie(M(p), 1)
        ], 8, Iz)), 64))
      ]),
      w("div", Rz, [
        (y(), $(X, null, ge(i, ([h, p]) => w("label", { key: h }, [
          ie(M(p) + " ", 1),
          w("input", {
            type: "number",
            value: e.caption[h],
            min: ["x", "y"].includes(h) ? 0 : 1,
            max: a.value[h],
            onChange: (m) => l(h, m)
          }, null, 40, Nz)
        ])), 64))
      ]),
      w("input", {
        type: "range",
        min: "1",
        max: "100",
        "aria-label": c(f)("Dekking (%)"),
        value: e.caption.opacity,
        style: Pe({ "--pe-level": e.caption.opacity + "%" }),
        onInput: u[1] || (u[1] = (h) => l("opacity", h))
      }, null, 44, Bz),
      w("p", null, M(c(f)("Klik of sleep op de foto om de tekst te plaatsen. Lange regels worden smaller gemaakt.")), 1)
    ]));
  }
}, qz = { class: "pe-controls" }, Fz = { class: "pe-formats" }, Hz = ["aria-pressed", "onClick"], Uz = {
  key: 0,
  class: "pe-control"
}, Kz = { class: "pe-line" }, Wz = ["value", "aria-label"], Gz = { key: 1 }, Xz = { class: "pe-title" }, Zz = ["disabled"], Yz = { class: "pe-fields" }, Jz = ["max", "value"], Qz = ["max", "value"], e_ = { class: "pe-formats" }, t_ = ["aria-pressed", "onClick"], n_ = { class: "pe-note" }, o_ = { class: "pe-filename" }, a_ = {
  __name: "PhotoExport",
  props: { model: { type: Object, required: !0 }, filename: String, busy: Boolean },
  emits: ["download"],
  setup(e, { emit: t }) {
    const n = e, o = t, a = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"), s = [
      ["image/png", "PNG", "png"],
      ["image/jpeg", "JPEG", "jpg"],
      ...a ? [["image/webp", "WebP", "webp"]] : []
    ], i = /* @__PURE__ */ F("image/png"), r = /* @__PURE__ */ F(92), l = /* @__PURE__ */ F(n.model.width), d = /* @__PURE__ */ F(n.model.height), u = V(() => {
      const g = (n.filename || "").replace(/\.(png|jpe?g|webp)$/i, "").replace(/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "").trim(), b = s.find(([x]) => i.value === x)[2];
      return (g || f("Foto")) + "." + b;
    });
    function h(g, b) {
      const x = $a(g, b, n.model.width / n.model.height);
      l.value = x.width, d.value = x.height;
    }
    function p(g, b) {
      const x = b ? n.model.width : n.model.height, k = Te(Math.round(g.target.valueAsNumber || x), 1, x);
      h(b ? k : n.model.width, b ? n.model.height : k), g.target.value = b ? l.value : d.value;
    }
    function m() {
      h(n.model.width, n.model.height);
    }
    we([() => n.model.width, () => n.model.height], m);
    function v() {
      o(
        "download",
        { type: i.value, width: l.value, height: d.value, quality: r.value / 100 },
        u.value
      );
    }
    return (g, b) => (y(), $("div", qz, [
      w("h3", null, M(c(f)("Downloaden")), 1),
      w("div", Fz, [
        (y(), $(X, null, ge(s, ([x, k]) => w("button", {
          type: "button",
          key: x,
          "aria-pressed": i.value === x,
          onClick: (C) => i.value = x
        }, M(k), 9, Hz)), 64))
      ]),
      i.value !== "image/png" ? (y(), $("div", Uz, [
        w("div", Kz, [
          w("span", null, M(c(f)("Kwaliteit")), 1),
          w("span", null, M(r.value) + "%", 1)
        ]),
        w("input", {
          type: "range",
          min: "10",
          max: "100",
          value: r.value,
          "aria-label": c(f)("Kwaliteit"),
          style: Pe({ "--pe-level": (r.value - 10) / 0.9 + "%" }),
          onInput: b[0] || (b[0] = (x) => r.value = x.target.valueAsNumber)
        }, null, 44, Wz)
      ])) : T("", !0),
      i.value === "image/jpeg" ? (y(), $("p", Gz, M(c(f)("Transparante delen krijgen een witte achtergrond.")), 1)) : T("", !0),
      w("div", Xz, [
        w("h4", null, M(c(f)("Afmetingen in pixels")), 1),
        w("button", {
          type: "button",
          class: "pe-link",
          disabled: l.value === e.model.width && d.value === e.model.height,
          onClick: m
        }, M(c(f)("Origineel")), 9, Zz)
      ]),
      w("div", Yz, [
        w("label", null, [
          ie(M(c(f)("Breedte")), 1),
          w("input", {
            type: "number",
            min: "1",
            max: e.model.width,
            value: l.value,
            onChange: b[1] || (b[1] = (x) => p(x, !0))
          }, null, 40, Jz)
        ]),
        w("label", null, [
          ie(M(c(f)("Hoogte")), 1),
          w("input", {
            type: "number",
            min: "1",
            max: e.model.height,
            value: d.value,
            onChange: b[2] || (b[2] = (x) => p(x, !1))
          }, null, 40, Qz)
        ])
      ]),
      w("div", e_, [
        (y(), $(X, null, ge([1, 0.75, 0.5, 0.25], (x) => w("button", {
          type: "button",
          key: x,
          "aria-pressed": l.value === Math.max(1, Math.round(e.model.width * x)) && d.value === Math.max(1, Math.round(e.model.height * x)),
          onClick: (k) => h(Math.max(1, Math.round(e.model.width * x)), Math.max(1, Math.round(e.model.height * x)))
        }, M(x * 100) + "% ", 9, t_)), 64))
      ]),
      w("div", n_, [
        P(c(zs)),
        w("p", null, M(c(f)(
          "De download bevat geen originele cameragegevens of gps-locatie. Opslaan in OneSpace maakt een PNG op volledige grootte."
        )), 1)
      ]),
      w("button", {
        class: "pe-primary",
        type: "button",
        onClick: v
      }, [
        P(c(To)),
        ie(M(e.busy ? c(f)("Bezig met exporteren…") : c(f)("Bestand downloaden")), 1)
      ]),
      w("p", o_, M(u.value), 1)
    ]));
  }
}, s_ = ["aria-label"], i_ = {
  key: 0,
  class: "pe-loading",
  role: "status"
}, r_ = {
  key: 1,
  class: "pe-inspector"
}, l_ = ["disabled"], c_ = {
  key: 0,
  class: "pe-alert",
  role: "alert"
}, u_ = ["aria-label"], d_ = {
  key: 0,
  class: "pe-apply"
}, f_ = ["disabled"], h_ = ["disabled"], p_ = {
  __name: "PhotoEditor",
  props: { active: Boolean, source: Blob, filename: String, readOnly: Boolean },
  emits: ["dirty", "ready", "error"],
  setup(e, { expose: t, emit: n }) {
    const o = e, a = n, {
      image: s,
      model: i,
      preview: r,
      message: l,
      status: d,
      history: u,
      tool: h,
      compare: p,
      busy: m,
      locked: v,
      pending: g,
      ratio: b,
      retouch: x,
      selection: k,
      caption: C,
      apply: S,
      cancel: z,
      select: O,
      switchTool: A,
      saved: q,
      context: R,
      execute: B,
      edit: W,
      serialize: J
    } = aS(o, a);
    t({ saved: q, context: R, execute: B, serialize: () => J() });
    const ue = {
      heal: f("Slim vullen toepassen"),
      erase: f("Selectie wissen uit foto"),
      blur: f("Selectie vervagen"),
      mosaic: f("Selectie pixeleren"),
      color: f("Vullen met kleur")
    }, se = {
      get retouch() {
        return ue[x.options.effect];
      },
      crop: f("Bijsnijden"),
      text: f("Tekst toevoegen"),
      redact: f("Afschermen")
    }, oe = V(() => Object.hasOwn(se, h.value)), L = /* @__PURE__ */ F(null), E = V(() => h.value === "retouch" && (!x.result || x.before || x.drawing));
    function I() {
      g.value ? h.value === "retouch" && !x.redaction ? x.undo() : z() : W("photo.undo");
    }
    function U() {
      p.value = !1, x.fromRedact(k.value);
    }
    we(h, () => L.value?.scrollTo(0, 0), { flush: "post" }), we(
      l,
      (he) => {
        he && L.value?.scrollTo(0, 0);
      },
      { flush: "post" }
    );
    function re({ x: he, y: G }) {
      C.value = {
        ...C.value,
        x: Te(he, 0, i.value.width - 1),
        y: Te(G, 0, i.value.height - C.value.size)
      };
    }
    function ee(he, G) {
      G !== "enter" && !(G === "s" && (he.ctrlKey || he.metaKey)) || (he.target.blur(), G === "enter" && (he.preventDefault(), he.target.focus({ preventScroll: !0 })));
    }
    function ce(he, G) {
      if (G === "enter" && h.value === "retouch" && g.value && !E.value && he.target.matches(".pe-viewport"))
        return S(), !0;
      if (G !== "escape") return !1;
      if (p.value) p.value = !1;
      else if (g.value) z();
      else return !1;
      return !0;
    }
    function pe(he) {
      if (v.value || !i.value || he.isComposing || he.defaultPrevented) return;
      const G = he.key.toLowerCase();
      if (he.target.type === "number" && ee(he, G), ce(he, G)) {
        he.preventDefault();
        return;
      }
      if (he.target.closest("input:not([type=range]),textarea,select,[contenteditable=true]")) return;
      if (G === "b" && !he.altKey && !he.metaKey && !he.ctrlKey && !he.repeat && !g.value && Bo(i.value)) {
        p.value = !p.value, he.preventDefault();
        return;
      }
      if (!(he.ctrlKey || he.metaKey) || he.altKey || !["y", "z"].includes(G)) return;
      he.preventDefault(), he.stopPropagation();
      const te = G === "y" || he.shiftKey;
      if (g.value) {
        te || I();
        return;
      }
      W(te ? "photo.redo" : "photo.undo");
    }
    async function Ce(he, G) {
      l.value = "";
      try {
        const te = await J(he);
        if (!o.active || o.readOnly) return;
        const D = document.createElement("a");
        D.href = URL.createObjectURL(te), D.download = G, D.click(), setTimeout(() => URL.revokeObjectURL(D.href), 3e4);
      } catch (te) {
        l.value = te.message;
      }
    }
    return (he, G) => (y(), $("div", {
      class: "pe-editor",
      "aria-label": c(f)("Fotobewerker"),
      role: "region",
      onKeydown: pe
    }, [
      c(i) ? (y(), $("div", {
        key: 1,
        class: Ue(["pe-layout", { "pe-view-only": e.readOnly }])
      }, [
        e.readOnly ? T("", !0) : (y(), Q(tC, {
          key: 0,
          status: c(d),
          locked: c(v),
          pending: c(g),
          compare: c(p),
          "can-compare": c(Bo)(c(i)),
          exporting: c(h) === "export",
          onUndo: I,
          onRedo: G[0] || (G[0] = (te) => c(W)("photo.redo")),
          onReset: G[1] || (G[1] = (te) => c(W)("photo.reset")),
          onCompare: G[2] || (G[2] = (te) => p.value = !c(p)),
          onExport: G[3] || (G[3] = (te) => c(A)(c(h) === "export" ? "adjust" : "export"))
        }, null, 8, ["status", "locked", "pending", "compare", "can-compare", "exporting"])),
        P(ES, {
          image: c(s),
          model: c(r),
          sample: !e.source,
          active: e.active,
          locked: c(v),
          compare: c(p),
          tool: c(h),
          selection: c(k),
          ratio: c(b),
          retouch: c(x),
          caption: c(C),
          onSelect: c(O),
          onPlace: re,
          onError: G[4] || (G[4] = (te) => l.value = te)
        }, null, 8, ["image", "model", "sample", "active", "locked", "compare", "tool", "selection", "ratio", "retouch", "caption", "onSelect"]),
        e.readOnly ? T("", !0) : (y(), $("div", r_, [
          P(aC, {
            tool: c(h),
            locked: c(v),
            onSelect: c(A)
          }, null, 8, ["tool", "locked", "onSelect"]),
          w("fieldset", {
            class: "pe-panel",
            ref_key: "panel",
            ref: L,
            disabled: c(v)
          }, [
            c(l) ? (y(), $("div", c_, [
              w("span", null, M(c(l)), 1),
              w("button", {
                type: "button",
                class: "pe-icon",
                "aria-label": c(f)("Sluiten"),
                onClick: G[5] || (G[5] = (te) => l.value = "")
              }, [
                P(c(ht))
              ], 8, u_)
            ])) : T("", !0),
            c(h) === "adjust" ? (y(), Q(Ez, {
              key: 1,
              model: c(i),
              image: c(s),
              onEdit: c(W),
              onEnd: G[6] || (G[6] = (te) => c(u).end())
            }, null, 8, ["model", "image", "onEdit"])) : c(h) === "filters" ? (y(), Q(Lz, {
              key: 2,
              model: c(i),
              image: c(s),
              onEdit: c(W)
            }, null, 8, ["model", "image", "onEdit"])) : c(h) === "retouch" ? (y(), Q(mz, {
              key: 3,
              model: c(i),
              state: c(x)
            }, null, 8, ["model", "state"])) : c(h) === "crop" || c(h) === "redact" ? (y(), Q(VS, {
              key: 4,
              selection: c(k),
              ratio: c(b),
              model: c(i),
              pending: c(g),
              redact: c(h) === "redact",
              "can-fill-last": !!c(x).recent,
              onFill: U,
              onSelect: c(O),
              onRatio: G[7] || (G[7] = (te) => b.value = te),
              onEdit: c(W)
            }, null, 8, ["selection", "ratio", "model", "pending", "redact", "can-fill-last", "onSelect", "onEdit"])) : c(h) === "text" ? (y(), Q(Vz, {
              key: 5,
              model: c(i),
              caption: c(C),
              onCaption: G[8] || (G[8] = (te) => C.value = te)
            }, null, 8, ["model", "caption"])) : (y(), Q(a_, {
              key: 6,
              model: c(i),
              filename: e.filename,
              busy: c(m),
              onDownload: Ce
            }, null, 8, ["model", "filename", "busy"]))
          ], 8, l_),
          oe.value ? (y(), $("div", d_, [
            w("button", {
              type: "button",
              disabled: c(v),
              onClick: G[9] || (G[9] = (te) => c(g) ? c(z)() : c(A)("adjust"))
            }, M(c(f)("Annuleren")), 9, f_),
            w("button", {
              type: "button",
              class: "pe-primary",
              disabled: c(v) || !c(g) || E.value,
              onClick: G[10] || (G[10] = (...te) => c(S) && c(S)(...te))
            }, [
              P(c(or)),
              ie(M(se[c(h)]), 1)
            ], 8, h_)
          ])) : T("", !0)
        ]))
      ], 2)) : (y(), $("div", i_, M(c(l) || c(f)("Foto laden…")), 1))
    ], 40, s_));
  }
}, bt = {
  select: { label: f("Selecteren"), key: "V", icon: ir },
  hand: { label: f("Verschuiven"), key: "H", icon: Lc },
  note: { label: f("Plaknotitie"), key: "N", icon: m8 },
  text: { label: f("Tekst"), key: "T", icon: hf },
  rectangle: { label: f("Rechthoek"), key: "R", icon: ba },
  ellipse: { label: f("Ellips"), key: "O", icon: U2 },
  diamond: { label: f("Ruit"), key: "D", icon: ig },
  arrow: { label: f("Pijl"), key: "A", icon: nr },
  pen: { label: f("Pen"), key: "P", icon: O6 },
  comment: { label: f("Opmerking"), key: "C", icon: yl },
  frame: { label: f("Kader"), key: "F", icon: ar }
}, Zr = ["rectangle", "ellipse", "diamond"], v_ = [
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
function m_(e, t, n, o, a, s) {
  const i = () => t.selected.value.length > 0;
  function r(v, g) {
    const b = {
      z: () => !e.readOnly && !a.cancelCut() && t.reverse(g.shiftKey),
      y: () => !e.readOnly && t.reverse(!0),
      d: () => !e.readOnly && i() && a.run("duplicate"),
      a: () => t.select(t.sorted.value),
      f: () => {
        t.panel.value = "find";
      }
    };
    return Object.hasOwn(b, v) ? b[v] : null;
  }
  function l() {
    const v = t.tool.value;
    if (v === "comment") {
      s.place({ x: n.camera.x, y: n.camera.y });
      return;
    }
    ["select", "hand", "pen"].includes(v) ? t.selected.value.length === 1 && t.edit(t.selected.value[0]) : t.create(v);
  }
  function d() {
    o.cancel(), t.panel.value ? t.panel.value = "" : t.draft.value ? t.draft.value = null : a.cancelCut() || t.select([]), n.stage.value.focus({ preventScroll: !0 });
  }
  function u(v, g) {
    const b = g ? 10 : 1, x = (+(v === "arrowright") - +(v === "arrowleft")) * b, k = (+(v === "arrowdown") - +(v === "arrowup")) * b;
    if (i() && !e.readOnly) a.shift(x, k);
    else {
      const C = n.middle();
      n.place(n.camera, { x: C.x - x * 40, y: C.y - k * 40 });
    }
  }
  function h(v) {
    const g = t.sorted.value;
    if (!g.length) return;
    const b = g.findIndex((z) => z.id === t.ids.value[0]), x = b === -1 ? v > 0 ? 0 : g.length - 1 : (b + v + g.length) % g.length, k = g[x], C = n.screen(k), S = n.workspace("selection");
    C.x < S.x || C.y < S.y || C.x + k.w * n.camera.zoom > S.x + S.width || C.y + k.h * n.camera.zoom > S.y + S.height ? t.focus(k) : t.select([k]);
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
    const b = p(g, v);
    if (b) return b;
    if (g === "enter") return l;
    if (e.readOnly && !["h", "v"].includes(g)) return null;
    if (["delete", "backspace"].includes(g) && i()) return () => a.run("delete");
    const x = Object.keys(bt).find((k) => bt[k].key.toLowerCase() === g);
    if (x) return () => Ai(t, n, x);
  }
  return (v) => {
    if (!e.active || !t.ready.value || v.isComposing || v.target.matches("input,textarea,select") && v.key !== "Escape") return;
    const g = m(v);
    g && (v.preventDefault(), v.stopPropagation(), t.safely(g));
  };
}
function H1(e, t, n) {
  const { width: o, height: a } = e, s = n === "slideshow", i = !s && (o <= 760 || a <= 580), r = s || i ? 19 : 94, l = s ? 26 : i ? 78 : 92, d = n === "selection" && a > 350 ? 146 : l, u = s ? 19 : t.right || (i ? 19 : 32), h = s ? 92 : t.bottom || (i ? 126 : 92);
  return { x: r, y: d, width: Math.max(1, o - r - u), height: Math.max(1, a - d - h) };
}
const us = ({ x: e, y: t, width: n, height: o }) => ({ x: e + n / 2, y: t + o / 2 });
function g_(e, t) {
  const n = /* @__PURE__ */ Le({});
  let o;
  function a(s, i) {
    we(
      [s, i, t],
      () => {
        o?.disconnect();
        const r = e.value, l = !i.value && r?.parentElement.querySelector(".wb-comments,.wb-voting"), d = () => {
          const u = {};
          l?.offsetWidth && (l.offsetLeft > 175 ? u.right = t.width - l.offsetLeft + 22 : l.classList.contains("wb-comments") && (u.bottom = t.height - l.offsetTop + 14)), (u.right !== n.value.right || u.bottom !== n.value.bottom) && (n.value = u);
        };
        l && (o = new ResizeObserver(d), o.observe(l)), d();
      },
      { flush: "post" }
    );
  }
  return et(() => o?.disconnect()), { dock: n, track: a };
}
function y_(e, t) {
  const n = t.workspace(), o = t.screen(e), a = Ye(o.x, n.x, n.x + Math.max(0, n.width - 39)), s = Ye(o.y, n.y + Math.min(n.height, 40), n.y + n.height);
  (o.x !== a || o.y !== s) && t.place(e, { x: a, y: s });
}
function b_() {
  const e = /* @__PURE__ */ F(null), t = /* @__PURE__ */ ro({ width: 0, height: 0 }), { dock: n, track: o } = g_(e, t), a = (O = "artwork") => H1(t, n.value, O), s = /* @__PURE__ */ ro({ x: 0, y: 0, zoom: 1 }), i = () => ({ x: t.width / 2, y: t.height / 2 }), r = (O) => {
    const A = e.value.getBoundingClientRect();
    return { x: O.clientX - A.left, y: O.clientY - A.top };
  }, l = (O) => ({
    x: Dt(s.x + (O.x - t.width / 2) / s.zoom),
    y: Dt(s.y + (O.y - t.height / 2) / s.zoom)
  }), d = (O) => ({
    x: t.width / 2 + (O.x - s.x) * s.zoom,
    y: t.height / 2 + (O.y - s.y) * s.zoom
  }), u = V(() => {
    const O = d({ x: 0, y: 0 });
    return "translate(" + [O.x, O.y] + ") scale(" + s.zoom + ")";
  }), h = V(() => {
    const O = d({ x: 0, y: 0 });
    let A = 24 * s.zoom;
    for (; A < 16; ) A *= 2;
    for (; A > 36; ) A /= 2;
    return {
      backgroundSize: A + "px " + A + "px",
      backgroundPosition: O.x - A / 2 + "px " + (O.y - A / 2) + "px"
    };
  }), p = V(() => {
    const O = (t.width + 140) / s.zoom, A = (t.height + 140) / s.zoom;
    return { x: s.x - O / 2, y: s.y - A / 2, w: O, h: A };
  });
  function m(O, A, q = s.zoom) {
    s.zoom = Ye(q, 5e-5, 5), s.x = Dt(O.x - (A.x - t.width / 2) / s.zoom), s.y = Dt(O.y - (A.y - t.height / 2) / s.zoom);
  }
  function v(O, A = i()) {
    m(l(A), A, O);
  }
  function g(O) {
    const A = O.deltaMode ? 22 : 1;
    if (O.shiftKey || Math.abs(O.deltaX) > Math.abs(O.deltaY)) {
      s.x = Dt(s.x + (O.deltaX || O.deltaY) * A / s.zoom);
      return;
    }
    const q = -O.deltaY * A * (O.ctrlKey ? 9e-3 : 25e-4);
    v(s.zoom * Math.exp(Ye(q, -0.75, 0.75)), r(O));
  }
  let b = null, x;
  const k = () => {
    x = null;
  };
  function C(O, A = 1, q = "artwork") {
    if (!t.width || !t.height) {
      b = () => C(O, A, q);
      return;
    }
    if (b = null, !O.length) {
      k(), m({ x: 0, y: 0 }, i(), 1);
      return;
    }
    const R = jt(O, 14), W = q === "selection" || q === "focus" ? H1(t, {}, q) : a(q);
    m(Yt(R), us(W), Math.min(A, W.width / R.w, W.height / R.h)), x = q === "artwork" ? { ...s, maxZoom: A } : null;
  }
  function S(O) {
    o(O.panel, O.presenting), we(
      [n, t],
      () => {
        !x || !t.width || !t.height || O.presenting.value || O.draft.value || s.x === x.x && s.y === x.y && s.zoom === x.zoom && C(O.sorted.value, x.maxZoom);
      },
      { flush: "post" }
    );
  }
  let z;
  return rt(() => {
    const O = () => {
      t.width = e.value.clientWidth, t.height = e.value.clientHeight, t.width && t.height && b?.();
    };
    z = new ResizeObserver(O), z.observe(e.value), O();
  }), et(() => z?.disconnect()), {
    stage: e,
    size: t,
    camera: s,
    middle: i,
    local: r,
    world: l,
    screen: d,
    transform: u,
    grid: h,
    visible: p,
    place: m,
    zoom: v,
    wheel: g,
    fit: C,
    workspace: a,
    trackPanels: S,
    keepPosition: k
  };
}
const na = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t), uu = (e) => new Map(e.map((t) => [t.id, t]));
function Yr(e, { upserts: t = [], deletes: n = [] }) {
  Me(Array.isArray(t) && Array.isArray(n)), Me(t.length <= uo && n.length <= uo && n.every(Sn));
  const o = t.map(kc), a = /* @__PURE__ */ new Set([...n, ...o.map((d) => d.id)]);
  Me(a.size === t.length + n.length);
  const s = uu(e), i = new Map(s);
  for (const d of n) i.delete(d);
  for (const d of o) i.set(d.id, d);
  const r = [];
  for (const d of a)
    na(s.get(d), i.get(d)) || r.push({ id: d, from: s.get(d), to: i.get(d) });
  if (!r.length) return null;
  const l = [...i.values()];
  return vi(l), { next: l, edits: r, size: JSON.stringify(r).length };
}
const U1 = ["x", "y", "w", "h", "flipX", "flipY", "points", "from", "to"];
function w_(e, t, n) {
  const o = { ...e, votes: { ...e.votes } }, a = U1.every((s) => na(e[s], n[s]));
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    s === "votes" || na(t[s], n[s]) || e.locked && s !== "locked" || (U1.includes(s) ? a : na(e[s], n[s])) && (Object.hasOwn(t, s) ? o[s] = t[s] : delete o[s]);
  for (const s of /* @__PURE__ */ new Set([...Object.keys(t.votes), ...Object.keys(n.votes)]))
    t.votes[s] === n.votes[s] || e.votes[s] !== n.votes[s] || (t.votes[s] ? o.votes[s] = !0 : delete o.votes[s]);
  return o;
}
function k_(e, t) {
  const n = uu(e), o = { upserts: [], deletes: [] }, a = new Set(e.filter((s) => s.type === "comment").map((s) => s.parent));
  for (const { id: s, from: i, to: r } of t) {
    const l = n.get(s);
    na(l, r) ? i ? o.upserts.push(i) : a.has(s) || o.deletes.push(s) : l && i && r && l.type === r.type && o.upserts.push(w_(l, i, r));
  }
  return o;
}
function x_(e, t) {
  e.push(t);
  let n = 0;
  for (let o = e.length - 1; o >= 0; --o)
    if (n += e[o].size, e.length - o > 100 || n > 12 * 1024 * 1024) {
      e.splice(0, o + 1);
      break;
    }
}
function ql(e = []) {
  let t = e;
  const n = [], o = [];
  function a(r, l) {
    if (!r) return null;
    const { next: d, edits: u, size: h } = r;
    return l && x_(l, { edits: u, size: h }), t = d, {
      upserts: u.filter((p) => p.to).map((p) => p.to),
      deletes: u.filter((p) => !p.to).map((p) => p.id)
    };
  }
  const s = (r) => r.at(-1)?.edits.every(({ from: l, to: d }) => (d ?? l).type !== "comment") ?? !1;
  function i(r, l, d) {
    if (!r.length || d && !s(r)) return null;
    const u = Yr(t, k_(t, r.at(-1).edits));
    return r.pop(), a(u, l);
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
      return s(r ? o : n);
    },
    commit(r) {
      const l = a(Yr(t, r), n);
      return l && (o.length = 0), l;
    },
    undo(r = !1) {
      return i(n, o, r);
    },
    redo(r = !1) {
      return i(o, n, r);
    },
    applyPatch(r) {
      a(Yr(t, r));
    },
    replace(r) {
      const l = uu(t);
      t = Qi({ version: 1, items: r }).items.map((u) => {
        const h = l.get(u.id);
        return na(u, h) ? h : u;
      });
    }
  };
}
function $_({ base: e, text: t, fresh: n }, o, a) {
  const s = Math.max(0, ...a.map((i) => i.z)) + 1;
  return n ? t.trim() || e.type !== "text" ? { ...e, text: t, z: s } : null : t === e.text || o?.text === t ? null : !o || o.locked || o.text !== e.text ? un({ ...e, text: t, id: ga(), votes: {}, z: s }, e.w + 24, 0) : { ...o, text: t };
}
function M_(e, { ready: t, draft: n, index: o, items: a, commit: s, accept: i, select: r, notice: l }) {
  let d;
  const u = () => n.value && $_(n.value, o.value.get(n.value.base.id), a.value);
  function h(b) {
    b && n.value && ((n.value.fresh || b.id !== n.value.base.id) && r([b]), !n.value.fresh && b.id !== n.value.base.id && l(f("Iemand anders heeft dit object gewijzigd. Jouw tekst staat in een kopie."))), n.value = null;
  }
  function p() {
    if (!n.value || e.readOnly) return;
    const b = u();
    b && s([b]), h(b);
  }
  async function m() {
    return Me(t.value), p(), vi(a.value);
  }
  async function v() {
    Me(t.value), d = null;
    const b = u(), x = ql(a.value);
    b && x.commit({ upserts: [b] });
    const k = vi(x.items);
    return d = { base: a.value, draft: n.value, text: n.value?.text, entry: b }, k;
  }
  function g() {
    return Me(d && a.value === d.base && n.value === d.draft && n.value?.text === d.text), d.entry && i(d.entry), h(d.entry), d = null, a.value;
  }
  return { finish: p, serialize: m, serializeCopy: v, acceptCopy: g };
}
function C_(e, t, n) {
  const o = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ Le([]), s = V(() => a.value.filter((D) => D.type !== "comment")), i = V(() => new Map(s.value.map((D) => [D.id, D]))), r = V(() => s.value.map((D) => ao(D, i.value)).sort($c)), l = V(() => r.value.filter((D) => D.type === "frame")), d = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F([]), p = V(() => h.value.map((D) => i.value.get(D)).filter(Boolean)), m = V(() => p.value.map((D) => ao(D, i.value))), v = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F(!1), b = /* @__PURE__ */ F(null), x = /* @__PURE__ */ F(""), k = /* @__PURE__ */ F("select"), C = /* @__PURE__ */ F({}), S = /* @__PURE__ */ F("");
  let z = ql(), O, A = !1;
  function q(D) {
    clearTimeout(O), x.value = D, O = setTimeout(() => {
      x.value = "";
    }, 5e3);
  }
  function R(D) {
    try {
      return D();
    } catch (ae) {
      q(ae.message);
    }
  }
  function B() {
    if (Me(o.value && e.active), e.readOnly) throw Error(f("Dit whiteboard is alleen-lezen."));
  }
  function W(D) {
    return a.value = z.items, h.value = h.value.filter((ae) => i.value.has(ae)), !h.value.length && S.value === "detail" && (S.value = ""), v.value = z.canUndo, g.value = z.canRedo, D && (t("patch", D), t("dirty", !0)), !!D;
  }
  function J(D, ae = []) {
    return B(), W(z.commit({ upserts: D, deletes: ae }));
  }
  function ue(D = !1, ae = !1) {
    B();
    const Oe = D ? z.canRedo : z.canUndo, _ = D ? z.redo(ae) : z.undo(ae);
    return !_ && Oe && !ae && q(f("Het object is intussen gewijzigd. De eerdere stappen blijven behouden.")), W(_);
  }
  function se(D) {
    z.replace(D), W();
  }
  function oe(D) {
    z.applyPatch(D), W();
  }
  function L(D) {
    h.value = D.map((ae) => ae.id), k.value = "select", S.value = "";
  }
  function E(D, ae = !0) {
    const Oe = Math.max(0, ...a.value.map((_) => _.z)) + 1;
    return J(D.map((_, j) => ({ ..._, z: Oe + j }))), ae && L(D), D.map((_) => _.id);
  }
  function I(D) {
    const ae = new Set(D.map((j) => j.id)), _ = s.value.filter(
      (j) => j.type === "arrow" && !ae.has(j.id) && (ae.has(j.from) || ae.has(j.to))
    ).map((j) => {
      const N = I2(j, i.value);
      return j.from && !ae.has(j.from) && (N.from = j.from), j.to && !ae.has(j.to) && (N.to = j.to), N;
    });
    J(_, [...ae]);
  }
  function U(D) {
    Me(yn(D));
    const ae = un({ ...D, id: ga(), votes: {}, text: "", locked: !1 }, D.w + 90, 0);
    E([Sc(D, ae), ae], !1), pe(i.value.get(ae.id));
  }
  function re(D) {
    const ae = jt(r.value), Oe = jt(D), _ = Yt(Oe), j = ae ? { x: ae.x + ae.w + 100 + Oe.w / 2, y: ae.y + Oe.h / 2 } : n.camera, N = D.map((H) => un(H, j.x - _.x, j.y - _.y)), K = E(N, !1);
    return L([]), n.fit(N), K;
  }
  function ee(D, ae = !1) {
    const Oe = Ac(D, { x: 0, y: 0 });
    if (ae) for (const _ of Oe) _.type === "note" && (_.text = "");
    return re(Oe);
  }
  function ce(D) {
    Me(D), L([D]), n.fit([ao(D, i.value)], 1.4, e.readOnly ? "focus" : "selection"), n.stage.value.focus({ preventScroll: !0 });
  }
  function pe(D, ae = !1) {
    if (!(!D || ["pen", "arrow"].includes(D.type))) {
      if (e.readOnly || D.locked) {
        !ae && D.text && (L([D]), S.value = "detail");
        return;
      }
      L(ae ? [] : [D]), b.value = { base: D, text: D.text, fresh: ae };
    }
  }
  function Ce(D, ae = n.camera) {
    const Oe = C.value[D], _ = xc(fo(D, Oe ? { color: Oe } : {}), ae);
    he(_);
  }
  function he(D) {
    ["note", "text", "frame"].includes(D.type) ? pe(D, !0) : E([D], D.type !== "pen");
  }
  const G = M_(e, {
    ready: o,
    draft: b,
    index: i,
    items: a,
    commit: J,
    select: L,
    notice: q,
    accept(D) {
      z.commit({ upserts: [D] }), W();
    }
  });
  function te(D) {
    Me(D && Sn(e.actor));
    const ae = { ...D.votes };
    return Object.hasOwn(ae, e.actor) ? delete ae[e.actor] : ae[e.actor] = !0, J([{ ...D, votes: ae }]), Object.hasOwn(ae, e.actor);
  }
  return we(
    () => e.readOnly,
    (D) => {
      D && (b.value?.text === b.value?.base.text && (b.value = null), S.value !== "comments" && L([]));
    }
  ), rt(async () => {
    try {
      const D = await P2(e.source);
      if (A) return;
      z = ql(D.items), W(), o.value = !0, n.fit(r.value), t("ready");
    } catch (D) {
      A || t("error", D.message);
    }
  }), et(() => {
    A = !0, clearTimeout(O);
  }), {
    items: a,
    sorted: r,
    index: i,
    artwork: s,
    frames: l,
    presenting: d,
    commenting: u,
    canReverse: (D) => z.canReverse(D),
    ids: h,
    selected: p,
    displayedSelection: m,
    canUndo: v,
    canRedo: g,
    draft: b,
    message: x,
    tool: k,
    palette: C,
    panel: S,
    ready: o,
    notice: q,
    safely: R,
    writable: B,
    commit: J,
    reverse: ue,
    applyRemote: se,
    applyPatch: oe,
    select: L,
    insert: E,
    extend: U,
    remove: I,
    append: re,
    template: ee,
    focus: ce,
    edit: pe,
    create: Ce,
    placeItem: he,
    ...G,
    vote: te,
    saved: () => t("dirty", !1)
  };
}
const K1 = (e) => Number.isInteger(e) && e > 0 && e <= 65536;
function S_(e, t, n, o) {
  let a, s = !1, i = null;
  const r = V(() => o.workspace(n.presenting.value ? "slideshow" : "presentation"));
  function l() {
    const m = r.value;
    return {
      ...o.world(us(m)),
      zoom: o.camera.zoom,
      width: Math.round(m.width),
      height: Math.round(m.height)
    };
  }
  function d() {
    const { x: m, y: v, zoom: g, width: b, height: x } = i, k = r.value, C = K1(b) && K1(x), S = C ? Math.min(1, k.width / b, k.height / x) : 1;
    s = !0, o.place({ x: m, y: v }, C ? us(k) : o.middle(), g * S), s = !1;
  }
  function u(m) {
    if (!m) {
      i = null;
      return;
    }
    const { x: v, y: g, zoom: b } = m;
    ![v, g, b].every(Number.isFinite) || Math.abs(v) > st || Math.abs(g) > st || b < 5e-5 || b > 5 || (clearTimeout(a), a = null, i = m, o.keepPosition(), d());
  }
  function h() {
    i && (i = null, t("unfollow"));
  }
  function p() {
    a = null, e.active && !i && t("viewport", l());
  }
  return we(r, () => {
    !e.active || !n.ready.value || (i ? d() : a ||= setTimeout(p, 100));
  }), we(
    o.camera,
    () => {
      s || !e.active || !n.ready.value || (h(), a ||= setTimeout(p, 100));
    },
    { flush: "sync" }
  ), et(() => clearTimeout(a)), { viewport: l, follow: u, unfollow: h };
}
function z_(e) {
  const t = e.filter((o) => o.type === "comment").sort((o, a) => o.at - a.at), n = /* @__PURE__ */ new Map();
  for (const o of t)
    o.parent || n.set(o.id, { root: o, replies: [] });
  for (const o of t) {
    if (!o.parent) continue;
    const a = n.get(o.parent);
    a ? a.replies.push(o) : n.set(o.id, { root: o, replies: [] });
  }
  return [...n.values()].reverse();
}
function __(e, t, n) {
  const o = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(!1), r = V(() => z_(t.items.value)), l = V(() => r.value.find(({ root: A }) => A.id === o.value)), d = V(() => !!o.value && !l.value), u = V(() => r.value.filter(({ root: A }) => !A.resolved).length), h = V(() => !e.readOnly && Sn(e.actor)), p = V(() => !!s.value.trim()), m = /* @__PURE__ */ ro(/* @__PURE__ */ new Map()), v = V(() => m.size > 0 || p.value);
  function g(A, q = null) {
    p.value && o.value !== null && m.set(o.value, { text: s.value, point: a.value }), o.value = A, s.value = m.get(A)?.text || "", a.value = q || m.get(A)?.point || null, m.delete(A);
  }
  function b(A) {
    h.value && (t.select([]), g("", A), t.panel.value = "comments");
  }
  function x(A, q = !1) {
    t.select([]);
    const R = r.value.find(({ root: B }) => B.id === A)?.root;
    g(A, R ? { x: R.x, y: R.y } : null), t.panel.value = "comments", R && (i.value = R.resolved), q && a.value && ot(() => {
      a.value && o.value === A && n.place(a.value, us(n.workspace()), Math.max(n.camera.zoom, 0.65));
    });
  }
  function k() {
    g(null);
  }
  function C() {
    s.value = "", l.value || k();
  }
  function S(A = !1) {
    Me(h.value && p.value && d.value === A);
    const q = l.value?.root, R = q || a.value;
    Me(R && !q?.resolved);
    const B = (e.displayName?.trim() || f("Deelnemer")).slice(0, 100).replace(new RegExp("\\p{Cs}$", "u"), ""), W = fo("comment", {
      x: R.x,
      y: R.y,
      text: s.value.trim(),
      author: B,
      by: e.actor,
      at: Date.now(),
      parent: q?.id || null,
      resolved: !1
    });
    t.insert([W], !1), s.value = "", x(q?.id || W.id);
  }
  function z() {
    const A = l.value.root;
    t.commit([{ ...A, resolved: !A.resolved }]), k();
  }
  function O(A) {
    Me(A.by === e.actor && (A.parent || !l.value.replies.length)), t.commit([], [A.id]), o.value === A.id && k();
  }
  return we(
    () => t.panel.value,
    (A) => {
      A !== "comments" && k();
    }
  ), we(
    [a, () => n.workspace()],
    () => {
      a.value && t.panel.value === "comments" && y_(a.value, n);
    },
    { flush: "post" }
  ), we([p, t.panel], () => {
    t.commenting.value = t.panel.value === "comments" && p.value;
  }), {
    current: o,
    point: a,
    text: s,
    resolved: i,
    threads: r,
    thread: l,
    detached: d,
    drafts: m,
    hasDrafts: v,
    openCount: u,
    canWrite: h,
    pending: p,
    place: b,
    open: x,
    back: k,
    discard: C,
    post: S,
    toggle: z,
    remove: O
  };
}
const E_ = ["title", "aria-label"], ye = {
  __name: "BoardButton",
  props: { label: { type: String, required: !0 }, shortcut: String, icon: [Object, Function] },
  setup(e) {
    return (t, n) => (y(), $("button", {
      type: "button",
      class: Ue(["wb-button", { "wb-icon-only": e.icon && !t.$slots.default }]),
      title: e.shortcut ? e.label + " (" + e.shortcut + ")" : e.label,
      "aria-label": e.label
    }, [
      e.icon ? (y(), Q(xt(e.icon), {
        key: 0,
        "aria-hidden": "true"
      })) : T("", !0),
      Dd(t.$slots, "default")
    ], 10, E_));
  }
}, O_ = { class: "wb-pins" }, j_ = ["title", "aria-label", "aria-description", "aria-pressed", "onClick"], A_ = { key: 0 }, L_ = ["aria-label"], T_ = { class: "wb-heading" }, P_ = {
  key: 0,
  class: "wb-draft-list"
}, D_ = ["onClick"], I_ = { class: "wb-tabs" }, R_ = { class: "wb-thread-list" }, N_ = ["onClick"], B_ = { class: "wb-initials" }, V_ = {
  key: 0,
  class: "wb-empty-comments"
}, q_ = { class: "wb-initials" }, F_ = {
  key: 2,
  role: "status"
}, H_ = ["maxlength", "readonly", "aria-label", "placeholder"], U_ = { class: "wb-post-row" }, K_ = { key: 1 }, W_ = {
  __name: "BoardComments",
  props: {
    actor: String,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    discussion: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { panel: n, safely: o } = t.board, {
      current: a,
      thread: s,
      point: i,
      text: r,
      threads: l,
      canWrite: d,
      pending: u,
      resolved: h,
      detached: p,
      drafts: m,
      open: v,
      back: g,
      discard: b,
      post: x,
      toggle: k,
      remove: C
    } = t.discussion, S = V(() => l.value.filter(({ root: se }) => se.resolved === h.value)), z = /* @__PURE__ */ F(null), O = /* @__PURE__ */ F(null), A = new Intl.DateTimeFormat(ia, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), q = (se) => se.split(/\s+/).slice(0, 2).map((oe) => Array.from(oe)[0]).join("").toUpperCase();
    function R(se) {
      const { x: oe, y: L } = t.view.screen(se);
      return { left: oe + "px", top: L + "px" };
    }
    const B = V(() => !d.value || !!s.value?.root.resolved), W = V(() => p.value ? f("Als nieuwe opmerking plaatsen") : s.value ? f("Antwoorden") : f("Plaatsen"));
    function J(se, oe) {
      const L = oe.length ? " " + oe.length : "";
      return f("Opmerking van {name}", { name: se.author }) + " · " + q(se.author) + L;
    }
    function ue(se = !1) {
      B.value || p.value !== se || !u.value || (o(() => x(se)), ot(() => {
        O.value && (O.value.scrollTop = O.value.scrollHeight);
      }));
    }
    return we(i, async () => {
      await ot(), i.value && !s.value && z.value?.focus({ preventScroll: !0 });
    }), (se, oe) => (y(), $(X, null, [
      w("div", O_, [
        (y(!0), $(X, null, ge(c(l), ({ root: L, replies: E }) => (y(), $(X, {
          key: L.id
        }, [
          !L.resolved || c(a) === L.id ? (y(), $("button", {
            key: 0,
            type: "button",
            class: "wb-pin",
            style: Pe(R(L)),
            title: L.author + " · " + L.text.slice(0, 160),
            "aria-label": J(L, E),
            "aria-description": c(f)("Antwoorden: {count}", { count: E.length }),
            "aria-pressed": c(a) === L.id,
            onClick: (I) => c(v)(L.id)
          }, [
            ie(M(q(L.author)), 1),
            E.length ? (y(), $("small", A_, M(" " + E.length), 1)) : T("", !0)
          ], 12, j_)) : T("", !0)
        ], 64))), 128)),
        c(i) && !c(s) ? (y(), $("span", {
          key: 0,
          class: "wb-pin wb-new-pin",
          style: Pe(R(c(i)))
        }, [
          P(c(yl))
        ], 4)) : T("", !0)
      ]),
      c(n) === "comments" ? (y(), $("aside", {
        key: 0,
        class: "wb-box wb-pop wb-comments",
        "aria-label": c(f)("Opmerkingen")
      }, [
        w("div", T_, [
          c(s) || c(i) ? (y(), Q(ye, {
            key: 0,
            label: c(f)("Terug"),
            icon: c(F2),
            onClick: c(g)
          }, null, 8, ["label", "icon", "onClick"])) : T("", !0),
          w("h3", null, M(c(s) ? c(f)("Gesprek") : c(i) ? c(f)("Nieuwe opmerking") : c(f)("Opmerkingen")), 1),
          P(ye, {
            icon: c(ht),
            label: c(f)("Sluiten"),
            onClick: oe[0] || (oe[0] = (L) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        !c(s) && !c(i) ? (y(), $(X, { key: 0 }, [
          c(m).size ? (y(), $("div", P_, [
            (y(!0), $(X, null, ge(c(m), ([L, E]) => (y(), $("button", {
              key: L,
              type: "button",
              class: "wb-thread",
              onClick: (I) => c(v)(L, !0)
            }, [
              P(c(sf), { "aria-hidden": "true" }),
              w("span", null, [
                w("b", null, M(c(f)("Concept")), 1),
                w("span", null, M(E.text), 1)
              ])
            ], 8, D_))), 128))
          ])) : T("", !0),
          w("div", I_, [
            P(ye, {
              label: c(f)("Open"),
              "aria-pressed": !c(h),
              onClick: oe[1] || (oe[1] = (L) => h.value = !1)
            }, {
              default: Ae(() => [
                ie(M(c(f)("Open")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"]),
            P(ye, {
              label: c(f)("Afgehandeld"),
              "aria-pressed": c(h),
              onClick: oe[2] || (oe[2] = (L) => h.value = !0)
            }, {
              default: Ae(() => [
                ie(M(c(f)("Afgehandeld")), 1)
              ]),
              _: 1
            }, 8, ["label", "aria-pressed"])
          ]),
          w("div", R_, [
            (y(!0), $(X, null, ge(S.value, ({ root: L, replies: E }) => (y(), $("button", {
              key: L.id,
              type: "button",
              class: "wb-thread",
              onClick: (I) => c(v)(L.id, !0)
            }, [
              w("span", B_, M(q(L.author)), 1),
              w("span", null, [
                w("b", null, M(L.author), 1),
                w("span", null, M(L.text), 1),
                w("small", null, M(c(A).format(L.at)) + " · " + M(c(f)("Antwoorden: {count}", { count: E.length })), 1)
              ])
            ], 8, N_))), 128)),
            S.value.length ? T("", !0) : (y(), $("div", V_, [
              P(c(yl)),
              w("p", null, M(c(h) ? c(f)("Geen afgehandelde gesprekken") : c(f)("Nog geen open gesprekken")), 1)
            ]))
          ]),
          c(d) ? (y(), Q(ye, {
            key: 1,
            label: c(f)("Opmerking plaatsen"),
            icon: c(u6),
            class: "wb-primary",
            onClick: oe[3] || (oe[3] = (L) => c(Ai)(e.board, e.view, "comment"))
          }, {
            default: Ae(() => [
              ie(M(c(f)("Opmerking plaatsen")), 1)
            ]),
            _: 1
          }, 8, ["label", "icon"])) : T("", !0)
        ], 64)) : (y(), $(X, { key: 1 }, [
          c(s) ? (y(), $("div", {
            key: 0,
            ref_key: "scroller",
            ref: O,
            class: "wb-thread-list"
          }, [
            (y(!0), $(X, null, ge([c(s).root, ...c(s).replies], (L) => (y(), $("article", {
              key: L.id,
              class: "wb-thread"
            }, [
              w("span", q_, M(q(L.author)), 1),
              w("span", null, [
                w("b", null, M(L.author), 1),
                w("small", null, M(c(A).format(L.at)), 1),
                w("span", null, M(L.text), 1)
              ]),
              c(d) && e.actor === L.by && (L.parent || !c(s).replies.length) ? (y(), Q(ye, {
                key: 0,
                icon: c(fa),
                label: c(f)("Opmerking verwijderen"),
                onClick: (E) => c(o)(() => c(C)(L))
              }, null, 8, ["icon", "label", "onClick"])) : T("", !0)
            ]))), 128))
          ], 512)) : T("", !0),
          c(s) && c(d) ? (y(), Q(ye, {
            key: 1,
            icon: c(s).root.resolved ? c(qo) : c(_m),
            label: c(s).root.resolved ? c(f)("Heropenen") : c(f)("Afhandelen"),
            onClick: oe[4] || (oe[4] = (L) => c(o)(c(k)))
          }, {
            default: Ae(() => [
              ie(M(c(s).root.resolved ? c(f)("Heropenen") : c(f)("Afhandelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : T("", !0),
          c(p) ? (y(), $("p", F_, M(c(f)("Het oorspronkelijke gesprek is verwijderd.")), 1)) : T("", !0),
          c(u) || !B.value && !c(p) ? (y(), $("form", {
            key: 3,
            class: "wb-reply",
            onSubmit: oe[9] || (oe[9] = Re((L) => ue(), ["prevent"]))
          }, [
            At(w("textarea", {
              ref_key: "editor",
              ref: z,
              "onUpdate:modelValue": oe[5] || (oe[5] = (L) => /* @__PURE__ */ lt(r) ? r.value = L : null),
              rows: "3",
              maxlength: c(Qa),
              readonly: B.value,
              "aria-label": c(s) ? c(f)("Antwoord") : c(f)("Opmerking"),
              placeholder: c(s) ? c(f)("Schrijf een antwoord…") : c(f)("Laat een opmerking achter…"),
              onKeydown: [
                oe[6] || (oe[6] = zt(Re((L) => ue(), ["ctrl", "prevent"]), ["enter"])),
                oe[7] || (oe[7] = zt(Re((L) => ue(), ["meta", "prevent"]), ["enter"]))
              ]
            }, null, 40, H_), [
              [fn, c(r)]
            ]),
            w("div", U_, [
              c(u) ? (y(), Q(ye, {
                key: 0,
                icon: c(fa),
                label: c(f)("Concept verwijderen"),
                onClick: c(b)
              }, null, 8, ["icon", "label", "onClick"])) : T("", !0),
              B.value ? (y(), $("span", K_, M(c(f)("Alleen-lezen")), 1)) : (y(), Q(ye, {
                key: 2,
                icon: c(s) ? c(bm) : c(or),
                label: W.value,
                class: "wb-primary",
                disabled: !c(u),
                onClick: oe[8] || (oe[8] = (L) => ue(c(p)))
              }, {
                default: Ae(() => [
                  ie(M(W.value), 1)
                ]),
                _: 1
              }, 8, ["icon", "label", "disabled"]))
            ])
          ], 32)) : T("", !0)
        ], 64))
      ], 8, L_)) : T("", !0)
    ], 64));
  }
};
function G_(e, t) {
  const { frames: n, presenting: o, sorted: a } = e, s = /* @__PURE__ */ F(null), i = V(() => n.value.findIndex((b) => b.id === o.value)), r = V(() => n.value[i.value]), l = V(() => !!o.value), d = V(() => {
    const b = r.value || jt(a.value);
    if (!b) return {};
    const { x, y: k } = t.screen(b);
    return {
      left: x - 4 + "px",
      top: k - 4 + "px",
      width: b.w * t.camera.zoom + 8 + "px",
      height: b.h * t.camera.zoom + 8 + "px"
    };
  });
  let u;
  function h() {
    l.value && t.fit(r.value ? [r.value] : a.value, 3, "slideshow");
  }
  async function p(b) {
    u = { ...t.camera };
    const x = e.selected.value.find((k) => k.type === "frame");
    e.select([]), o.value = (b || x || n.value[0])?.id || "*", h(), await ot(), s.value?.focus({ preventScroll: !0 });
  }
  function m() {
    o.value = "", u && t.place(u, t.middle(), u.zoom), ot(() => t.stage.value?.focus({ preventScroll: !0 }));
  }
  function v(b) {
    if (!n.value.length) return;
    const x = Ye(i.value + b, 0, n.value.length - 1);
    o.value = n.value[x].id, h();
  }
  function g(b) {
    const x = {
      ArrowLeft: () => v(-1),
      ArrowRight: () => v(1),
      PageUp: () => v(-1),
      PageDown: () => v(1),
      Escape: m
    };
    Object.hasOwn(x, b.key) && (b.preventDefault(), b.stopPropagation(), x[b.key]());
  }
  return we([r, t.size], () => {
    l.value && (!r.value && o.value !== "*" ? m() : h());
  }), { root: s, current: i, frame: r, frames: n, active: l, spotlight: d, start: p, step: v, stop: m, keydown: g };
}
const X_ = ["aria-label"], Z_ = { class: "wb-show-bar wb-box" }, Y_ = ["aria-label"], J_ = { class: "wb-heading" }, Q_ = {
  key: 0,
  class: "wb-empty-comments"
}, eE = {
  key: 1,
  class: "wb-frame-list"
}, tE = ["onClick"], nE = ["aria-label"], oE = { class: "wb-heading" }, aE = ["viewBox"], sE = ["x", "y", "width", "height", "fill", "opacity"], iE = {
  __name: "BoardFrames",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    show: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, { root: n, frame: o, frames: a, current: s, active: i, spotlight: r, start: l, step: d, stop: u } = t.show, { panel: h, sorted: p, focus: m } = t.board, { camera: v, size: g, place: b, middle: x } = t.view, k = /* @__PURE__ */ F(8), C = /* @__PURE__ */ F(null), S = V(() => {
      const q = jt(p.value, 36);
      return q ? [q.x, q.y, q.w, q.h].join(" ") : "0 0 1 1";
    }), z = V(() => {
      const q = g.width / v.zoom, R = g.height / v.zoom;
      return { x: v.x - q / 2, y: v.y - R / 2, width: q, height: R };
    }), O = (q) => p.value.filter((R) => mi(R, q)).slice(0, 60);
    function A(q) {
      const B = new DOMPoint(q.clientX, q.clientY).matrixTransform(C.value.getScreenCTM().inverse());
      b(B, x());
    }
    return (q, R) => c(i) ? (y(), $("div", {
      key: 0,
      ref_key: "root",
      ref: n,
      class: "wb-show",
      tabindex: "-1",
      role: "region",
      "aria-label": c(f)("Presentatie")
    }, [
      w("div", {
        class: "wb-spotlight",
        style: Pe(c(r))
      }, null, 4),
      w("div", Z_, [
        P(c(m6), { "aria-hidden": "true" }),
        w("b", null, M(c(o)?.text || c(f)("Whiteboard")), 1),
        c(a).length ? (y(), $(X, { key: 0 }, [
          P(ye, {
            icon: c(H2),
            label: c(f)("Vorig kader"),
            disabled: c(s) <= 0,
            onClick: R[0] || (R[0] = (B) => c(d)(-1))
          }, null, 8, ["icon", "label", "disabled"]),
          w("span", null, M(c(s) + 1) + " / " + M(c(a).length), 1),
          P(ye, {
            icon: c(Lo),
            label: c(f)("Volgend kader"),
            disabled: c(s) >= c(a).length - 1,
            onClick: R[1] || (R[1] = (B) => c(d)(1))
          }, null, 8, ["icon", "label", "disabled"])
        ], 64)) : T("", !0),
        R[5] || (R[5] = w("i", { class: "wb-divider" }, null, -1)),
        P(ye, {
          icon: c(ht),
          label: c(f)("Presentatie beëindigen"),
          shortcut: "Esc",
          onClick: c(u)
        }, null, 8, ["icon", "label", "onClick"])
      ])
    ], 8, X_)) : c(h) === "frames" ? (y(), $("aside", {
      key: 1,
      class: "wb-box wb-pop wb-frames",
      "aria-label": c(f)("Kaders")
    }, [
      w("div", J_, [
        w("h3", null, M(c(f)("Kaders")), 1),
        P(ye, {
          label: c(f)("Sluiten"),
          icon: c(ht),
          onClick: R[2] || (R[2] = (B) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      c(a).length ? (y(), $("div", eE, [
        (y(!0), $(X, null, ge(c(a).slice(0, k.value), (B, W) => (y(), $("div", {
          key: B.id
        }, [
          w("button", {
            type: "button",
            class: "wb-frame-row",
            onClick: (J) => c(m)(B)
          }, [
            P(er, {
              items: O(B),
              frame: B,
              padding: 5
            }, null, 8, ["items", "frame"]),
            w("span", null, [
              w("small", null, M(c(f)("Kader {number}", { number: W + 1 })), 1),
              w("b", null, M(B.text || c(f)("Naamloos")), 1)
            ])
          ], 8, tE),
          P(ye, {
            icon: c(os),
            label: c(f)("Presenteren vanaf kader {number}", { number: W + 1 }),
            onClick: (J) => c(l)(B)
          }, null, 8, ["icon", "label", "onClick"])
        ]))), 128)),
        k.value < c(a).length ? (y(), Q(ye, {
          key: 0,
          label: c(f)("Meer laden"),
          onClick: R[3] || (R[3] = (B) => k.value += 8)
        }, {
          default: Ae(() => [
            ie(M(c(f)("Meer laden")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : T("", !0)
      ])) : (y(), $("div", Q_, [
        P(c(ar)),
        w("p", null, M(c(f)("Voeg een kader toe om dit deel van het bord te presenteren.")), 1)
      ]))
    ], 8, Y_)) : c(h) === "map" ? (y(), $("aside", {
      key: 2,
      class: "wb-box wb-pop wb-map",
      "aria-label": c(f)("Minikaart")
    }, [
      w("div", oE, [
        w("h3", null, M(c(f)("Minikaart")), 1),
        P(ye, {
          label: c(f)("Sluiten"),
          icon: c(ht),
          onClick: R[4] || (R[4] = (B) => h.value = "")
        }, null, 8, ["label", "icon"])
      ]),
      (y(), $("svg", {
        ref_key: "map",
        ref: C,
        viewBox: S.value,
        width: "100%",
        height: "150",
        "aria-hidden": "true",
        onPointerdown: A
      }, [
        (y(!0), $(X, null, ge(c(p), (B) => (y(), $("rect", {
          key: B.id,
          x: B.x,
          y: B.y,
          width: B.w,
          height: B.h,
          fill: B.color,
          opacity: B.type === "frame" ? 0.2 : 0.95
        }, null, 8, sE))), 128)),
        w("rect", zo(z.value, {
          class: "wb-marquee",
          "vector-effect": "non-scaling-stroke"
        }), null, 16)
      ], 40, aE))
    ], 8, nE)) : T("", !0);
  }
}, rE = ["aria-label"], lE = {
  key: 0,
  class: "wb-divider"
}, cE = {
  key: 0,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round"
}, uE = {
  key: 1,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linejoin": "round",
  "stroke-width": "1.5"
}, dE = {
  key: 2,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": "true",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "stroke-width": "1.7"
}, fE = {
  class: "wb-hover-key",
  "aria-hidden": "true"
}, hE = {
  key: 0,
  class: "wb-tool-options wb-box"
}, pE = { class: "wb-heading" }, vE = {
  key: 0,
  class: "wb-shape-picker"
}, mE = { class: "wb-swatches" }, gE = {
  key: 1,
  class: "wb-paste-hint"
}, yE = {
  __name: "BoardTools",
  props: {
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 },
    readOnly: Boolean,
    canComment: Boolean
  },
  setup(e) {
    const t = e, { tool: n, palette: o, panel: a } = t.board, s = /* @__PURE__ */ F(!1), i = V(() => Zr.includes(n.value)), r = V(() => {
      const h = ["select", "hand"];
      return t.readOnly || (h.push("note", "text", i.value ? n.value : "rectangle", "arrow", "pen", "frame"), t.canComment && h.push("comment")), h;
    }), l = V(() => ["arrow", "pen", "text"].includes(n.value) ? _o : Go);
    function d(h) {
      s.value = h !== n.value || !s.value, Ai(t.board, t.view, h);
    }
    function u(h) {
      o.value[n.value] = h, s.value = !1, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return (h, p) => (y(), $(X, null, [
      w("div", {
        class: "wb-tools wb-box",
        role: "group",
        "aria-label": c(f)("Gereedschap")
      }, [
        (y(!0), $(X, null, ge(r.value, (m) => (y(), $(X, { key: m }, [
          m === "note" || m === "frame" ? (y(), $("i", lE)) : T("", !0),
          P(ye, {
            label: c(bt)[m].label,
            shortcut: c(bt)[m].key,
            "aria-pressed": c(n) === m,
            "data-tool": m,
            onClick: (v) => d(m)
          }, {
            default: Ae(() => [
              m === "note" ? (y(), $("svg", cE, [...p[1] || (p[1] = [
                w("path", {
                  d: "M4.75 3.5H19c1 0 1.5.65 1.5 1.5v10l-6 6H5c-1 0-1.6-.6-1.6-1.6V5c0-.9.4-1.5 1.35-1.5Z",
                  fill: "#ffdf72",
                  stroke: "#996421",
                  "stroke-width": "1.45"
                }, null, -1),
                w("path", {
                  d: "M14.4 20.7v-4.1c0-1 .6-1.7 1.7-1.7h4",
                  stroke: "#996421",
                  "stroke-width": "1.5"
                }, null, -1),
                w("path", {
                  d: "M7.8 8h8.4m-8.4 3.4h5.7",
                  stroke: "#80561b",
                  "stroke-linecap": "round",
                  "stroke-width": "1.45"
                }, null, -1)
              ])])) : c(Zr).includes(m) ? (y(), $("svg", uE, [...p[2] || (p[2] = [
                w("rect", {
                  x: "2.5",
                  y: "3",
                  width: "13.5",
                  height: "13",
                  rx: "3",
                  stroke: "#2661bf",
                  fill: "#a6ccff"
                }, null, -1),
                w("circle", {
                  cx: "15.8",
                  cy: "15.8",
                  r: "6",
                  stroke: "#7852b1",
                  fill: "#ddcaff"
                }, null, -1)
              ])])) : m === "pen" ? (y(), $("svg", dE, [...p[3] || (p[3] = [
                w("path", {
                  d: "M3 20.6c3-1.3 6.7.7 10.1-.1 2.2-.5 4.1-.8 7.3-.1",
                  stroke: "#ec7193",
                  "stroke-width": "2.65"
                }, null, -1),
                w("path", {
                  d: "m4.7 16.8 1.5-4 9.5-9.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3l-9.5 9.5-4 1.5Z",
                  stroke: "currentColor"
                }, null, -1),
                w("path", {
                  d: "m14 5 4 4",
                  stroke: "currentColor"
                }, null, -1)
              ])])) : (y(), Q(xt(c(bt)[m].icon), {
                key: 3,
                "aria-hidden": "true"
              })),
              w("span", fE, [
                ie(M(c(bt)[m].label), 1),
                w("kbd", null, M(c(bt)[m].key), 1)
              ])
            ]),
            _: 2
          }, 1032, ["label", "shortcut", "aria-pressed", "data-tool", "onClick"])
        ], 64))), 128))
      ], 8, rE),
      !e.readOnly && s.value && !c(a) && !["select", "hand", "frame", "comment"].includes(c(n)) ? (y(), $("div", hE, [
        w("div", pE, [
          w("h3", null, M(i.value ? c(f)("Vormen") : c(bt)[c(n)].label), 1),
          P(ye, {
            label: c(f)("Sluiten"),
            icon: c(ht),
            onClick: p[0] || (p[0] = (m) => s.value = !1)
          }, null, 8, ["label", "icon"])
        ]),
        i.value ? (y(), $("div", vE, [
          (y(!0), $(X, null, ge(c(Zr), (m) => (y(), Q(ye, {
            key: m,
            icon: c(bt)[m].icon,
            label: c(bt)[m].label,
            "aria-pressed": c(n) === m,
            onClick: (v) => c(Ai)(e.board, e.view, m)
          }, null, 8, ["icon", "label", "aria-pressed", "onClick"]))), 128))
        ])) : T("", !0),
        w("div", mE, [
          (y(!0), $(X, null, ge(l.value, (m) => (y(), Q(ye, {
            key: m,
            label: c(f)("Kleur {color}", { color: m }),
            "aria-pressed": (c(o)[c(n)] || c(Ov)(c(n))) === m,
            onClick: (v) => u(m)
          }, {
            default: Ae(() => [
              w("span", {
                style: Pe({ backgroundColor: m })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ]),
        c(n) === "note" ? (y(), $("p", gE, M(c(f)("Plak een lijst op het bord om meerdere notities te maken.")), 1)) : T("", !0)
      ])) : T("", !0)
    ], 64));
  }
};
function bE(e, t) {
  const n = e.filter((o) => !o.locked);
  return la(n, t).filter((o) => !o.locked);
}
function wE(e, t) {
  return t && !t.locked && ["x", "y", "w", "h"].every((n) => t[n] === e[n]);
}
function kE(e, t, n, o, a, s) {
  const i = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ Le(null), l = /* @__PURE__ */ Le([]), d = /* @__PURE__ */ F(""), u = V(() => o.transform.value + d.value), h = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ Le(null), m = /* @__PURE__ */ new Map();
  let v = null, g = -1 / 0;
  const b = V(() => {
    const L = new Map(n.sorted.value.map((E) => [E.id, E]));
    for (const E of l.value) L.set(E.id, E);
    if (n.draft.value) {
      const E = n.draft.value.base;
      L.set(E.id, E);
    }
    return [...L.values()].map((E) => ao(E, L)).filter((E) => mi(E, o.visible.value));
  }), x = V(() => {
    if (!n.selected.value.length || n.draft.value || n.tool.value !== "select") return null;
    const L = new Map(l.value.map((E) => [E.id, E]));
    return jt(n.selected.value.map((E) => L.get(E.id) || ao(E, n.index.value)));
  }), k = V(() => i.value || n.tool.value === "hand" ? h.value ? "grabbing" : "grab" : n.tool.value === "text" ? "text" : n.tool.value === "select" ? "default" : "crosshair");
  function C() {
    v = null, l.value = [], d.value = "", r.value = null, h.value = !1, p.value = null;
  }
  function S() {
    m.clear(), i.value = !1, C();
  }
  we(() => [e.active, e.readOnly], S);
  const z = () => v && ["move", "resize", "draw", "comment"].includes(v.kind);
  we(
    [o.camera, o.size],
    () => {
      z() && S();
    },
    { flush: "sync" }
  );
  function O() {
    const L = [...m.values()].slice(0, 2);
    return { point: Yt(jt(L)), length: Math.max(Gs(...L), 1) };
  }
  function A(L, E) {
    const I = L.target.closest("[data-item]")?.dataset.item, U = L.target.closest("[data-corner]")?.dataset.corner, re = n.index.value.get(I);
    if (U && !e.readOnly)
      return { kind: "resize", start: E, corner: U, entries: n.selected.value };
    if (!re)
      return L.shiftKey || n.select([]), { kind: "area", start: E, keep: [...n.selected.value] };
    const ee = n.ids.value.includes(I);
    if (L.shiftKey && ee)
      return n.select(n.selected.value.filter((pe) => pe.id !== I)), null;
    if (ee || n.select(L.shiftKey ? [...n.selected.value, re] : [re]), e.readOnly || re.locked || ya(re) && n.selected.value.length === 1) return null;
    const ce = bE(n.selected.value, n.artwork.value);
    return { kind: "move", start: E, entries: ce, all: ce.length === n.items.value.length ? n.items.value : null };
  }
  function q(L) {
    if (L.button > 1 || !e.active || !n.ready.value || (o.stage.value.focus({ preventScroll: !0 }), n.draft.value)) return;
    n.panel.value = "", L.preventDefault();
    const E = o.local(L), I = o.world(E);
    if (m.set(L.pointerId, E), o.stage.value.setPointerCapture(L.pointerId), m.size >= 2) {
      C();
      const ee = O();
      v = { kind: "pinch", ...ee, anchor: o.world(ee.point), zoom: o.camera.zoom };
      return;
    }
    const U = L.target.closest("[data-link]")?.dataset.link, re = U ? "arrow" : n.tool.value;
    if (re === "hand" || i.value || L.button === 1) v = { kind: "pan", start: I };
    else if (re === "select") v = A(L, I);
    else if (re === "comment") v = { kind: "comment", start: I };
    else if (!e.readOnly) {
      const ee = U ? n.index.value.get(U) : re === "arrow" ? d1(n.sorted.value, I) : null;
      v = { kind: "draw", start: I, tool: re, points: [I], from: ee, anchor: U };
    }
    z() && s();
  }
  function R(L, E) {
    const { start: I, points: U, tool: re } = v;
    re === "pen" && U.length < bc && Gs(U.at(-1), L) * o.camera.zoom >= 1.5 && U.push(L);
    const ee = Mc(I, L, re, n.palette.value[re], U, E);
    if (ee.id = l.value[0]?.id || ee.id, re === "arrow" && !E) {
      const ce = n.index.value.get(v.from?.id);
      return p.value = d1(n.sorted.value, L, ce?.id), D2(ee, ce, p.value);
    }
    return ee;
  }
  function B(L) {
    const { kind: E, start: I, entries: U, corner: re } = v;
    if (!h.value && Gs(I, L) * o.camera.zoom < 3) return;
    h.value = !0;
    const ee = L.x - I.x, ce = L.y - I.y;
    if (E === "move") {
      if (v.all === n.items.value) {
        d.value = " translate(" + [ee, ce] + ")";
        return;
      }
      d.value = "", l.value = U.map((pe) => un(pe, ee, ce));
    }
    E === "resize" && (l.value = [Iv(U[0], re, ee, ce)]), E === "area" && (r.value = jt([I, L])), E === "draw" && (l.value = [R(L, !1)]);
  }
  function W(L) {
    const E = o.local(L), I = o.world(E);
    if (L.timeStamp - g >= 55 && e.active && (g = L.timeStamp, t("pointer", I)), !(!m.has(L.pointerId) || !v))
      if (m.set(L.pointerId, E), v.kind === "pinch") {
        const { point: U, length: re } = O();
        o.place(v.anchor, U, v.zoom * re / v.length);
      } else v.kind === "pan" ? (h.value = !0, o.place(v.start, E)) : B(I);
  }
  function J(L) {
    const { start: E, entries: I } = v;
    if (!I.every((ee) => wE(ee, n.index.value.get(ee.id)))) {
      n.notice(f("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
      return;
    }
    const re = d.value ? I.map((ee) => un(ee, L.x - E.x, L.y - E.y)) : l.value;
    n.commit(re.map(({ id: ee, x: ce, y: pe, w: Ce, h: he }) => ({ ...n.index.value.get(ee), x: ce, y: pe, w: Ce, h: he })));
  }
  function ue(L) {
    if (v.kind === "comment" && a.place(L), v.kind === "draw" && (!h.value && v.anchor ? n.extend(n.index.value.get(v.anchor)) : n.placeItem(R(L, !h.value))), v.kind === "area" && r.value) {
      const E = new Set(v.keep.map((I) => I.id));
      for (const I of n.sorted.value)
        (I.type === "frame" ? gi(r.value, I) : mi(r.value, I)) && E.add(I.id);
      n.ids.value = [...E];
    }
    ["move", "resize"].includes(v.kind) && h.value && J(L);
  }
  function se(L) {
    m.has(L.pointerId) && (v && (W(L), n.safely(() => ue(o.world(o.local(L))))), m.delete(L.pointerId), C(), m.size === 1 && (v = { kind: "pan", start: o.world([...m.values()][0]) }));
  }
  function oe(L) {
    if (n.tool.value !== "select" || i.value || n.draft.value) return;
    const E = document.elementFromPoint(L.clientX, L.clientY);
    if (!E || E.closest("[data-corner]")) return;
    const I = E.closest("[data-item]")?.dataset.item;
    I ? n.edit(n.index.value.get(I)) : e.readOnly || n.create("note", o.world(o.local(L)));
  }
  return { transform: u, target: p, down: q, move: W, up: se, cancel: S, doubleClick: oe, space: i, scene: b, box: x, cursor: k, moving: h, marquee: r };
}
const W1 = 24, du = (e) => e.length >= 2 && e.every((t) => !t.locked && yn(t));
function G1(e) {
  let t = 0;
  return { offsets: e.map((o) => {
    const a = t;
    return t += o + W1, a;
  }), total: t - W1 };
}
function fu(e) {
  Me(du(e));
  const t = e.length === 3 ? 3 : Math.ceil(Math.sqrt(e.length)), n = e.toSorted((u, h) => u.y - h.y || u.x - h.x), o = [], a = Array(t).fill(0);
  for (let u = 0; u < e.length; u += t) {
    const h = n.slice(u, u + t).sort((p, m) => p.x - m.x);
    o.push(h), h.forEach((p, m) => {
      a[m] = Math.max(a[m], p.w);
    });
  }
  const s = G1(a), i = G1(o.map((u) => Math.max(...u.map((h) => h.h)))), r = jt(e), l = Ye(r.x, -st, st - s.total), d = Ye(r.y, -st, st - i.total);
  return o.flatMap(
    (u, h) => u.map((p, m) => ({ ...p, x: l + s.offsets[m], y: d + i.offsets[h] }))
  );
}
function xE(e, t) {
  if (!e || e.length > Yi) return null;
  const n = [];
  for (const [s] of e.matchAll(/[^\r\n]+/g)) {
    const i = s.trim();
    if (i && n.push(i), n.length > uo) break;
  }
  const o = e.length <= Qa && t > 0, a = n.length > 1 && n.length <= t && n.every((s) => s.length <= Qa);
  return { text: e, lines: n, single: o, multiple: a };
}
function $E(e, t, n, o) {
  Me(t ? e.multiple : e.single);
  const s = (t ? e.lines : [e.text]).map((u) => fo("note", n ? { text: u, color: n } : { text: u })), i = t ? fu(s) : s, r = Yt(jt(i)), l = Ye(o.x - r.x, -st, st - r.x * 2), d = Ye(o.y - r.y, -st, st - r.y * 2);
  return i.map((u) => un(u, l, d));
}
const X1 = "application/x-onespace-whiteboard", ME = ["type", "x", "y", "w", "h", "flipX", "flipY", "from", "to"], CE = (e, t) => t && !t.locked && ME.every((n) => e[n] === t[n]) && (e.points === t.points || JSON.stringify(e.points) === JSON.stringify(t.points));
function SE(e, t, n) {
  const o = /* @__PURE__ */ Le(null), a = /* @__PURE__ */ Le(null);
  let s, i = [];
  we(t.panel, (g) => {
    g !== "paste" && (o.value = null);
  });
  function r() {
    return a.value ? (a.value = null, i = [], !0) : !1;
  }
  we(() => [e.active, e.readOnly], r);
  function l(g) {
    if (!t.selected.value.length || !g.clipboardData || !e.active) return;
    g.preventDefault();
    const b = la(t.displayedSelection.value, t.sorted.value), x = g.type === "cut" && !e.readOnly, k = new Map(b.map(({ id: S }) => [S, t.index.value.get(S)]));
    if (x && b.some((S) => S.locked)) {
      t.notice(f("De selectie bevat vergrendelde objecten. Er is niets geknipt."));
      return;
    }
    if (x && b.some((S) => ya(S) && !k.has(S.from) && !k.has(S.to))) {
      t.notice(f("Selecteer ook een verbonden object om de pijl te verplaatsen."));
      return;
    }
    const C = ga();
    g.clipboardData.setData("text/plain", b.map((S) => S.text).join(`
`)), g.clipboardData.setData(X1, C), i = b, s = C, a.value = x ? k : null;
  }
  function d(g, b) {
    const x = Yt(jt(g)), k = n.world(us(n.workspace()));
    return b && Math.hypot(k.x - x.x, k.y - x.y) * n.camera.zoom > 32 ? { dx: k.x - x.x, dy: k.y - x.y } : { dx: 30, dy: 30 };
  }
  function u(g, b = !1) {
    if (!g.length) return;
    const { dx: x, dy: k } = d(g, b);
    t.insert(Bv(g, x, k));
  }
  function h() {
    r(), t.notice(f("De selectie is ondertussen gewijzigd. Probeer opnieuw."));
  }
  function p() {
    const g = a.value;
    if (!g || t.draft.value || e.readOnly || !e.active) return;
    const b = [];
    for (const [A, q] of g) {
      const R = t.index.value.get(A);
      if (!CE(q, R)) return h();
      b.push(R);
    }
    if (la(b, t.sorted.value).some(({ id: A }) => !g.has(A))) return h();
    const x = d(i, !0), k = b.map((A) => A.x), C = b.map((A) => A.y), S = Ye(x.dx, -st - Math.min(...k), st - Math.max(...k)), z = Ye(x.dy, -st - Math.min(...C), st - Math.max(...C)), O = b.map((A) => un(A, S, z));
    t.commit(O) && (a.value = null, t.select(O), n.stage.value.focus({ preventScroll: !0 }));
  }
  function m(g = !1) {
    const b = $E(o.value, g, t.palette.value.note, n.camera);
    t.insert(b), o.value = null, g && n.fit(b, 1, "selection");
  }
  function v(g) {
    if (t.draft.value || e.readOnly || !e.active) return;
    if (s && g.clipboardData?.getData(X1) === s) {
      g.preventDefault(), a.value ? p() : u(i, !0);
      return;
    }
    const b = g.clipboardData?.getData("text/plain");
    if (!b) return;
    g.preventDefault(), r();
    const x = xE(b, uo - t.items.value.length);
    if (!x || !x.single && !x.multiple) {
      const k = !x || t.items.value.length + x.lines.length > uo;
      t.notice(
        f(k ? "Het whiteboard is te groot. Verwijder enkele objecten." : "Deze tekst is te lang voor één notitie.")
      );
      return;
    }
    x.lines.length && (o.value = x, x.lines.length >= 2 ? t.panel.value = "paste" : m());
  }
  return { copy: l, paste: v, duplicate: u, insertNotes: m, clipboard: o, cutting: a, cancelCut: r, moveHere: p };
}
function zE(e, t, n) {
  const o = SE(e, t, n), a = () => t.selected.value.filter((p) => !p.locked), s = () => la(a(), t.artwork.value).filter((p) => !p.locked);
  function i(p) {
    const m = a();
    if (p.color)
      for (const v of m) t.palette.value[v.type] = p.color;
    t.commit(m.map((v) => ({ ...v, ...p })));
  }
  function r() {
    t.remove(a());
  }
  function l(p, m) {
    t.commit(s().map((v) => un(v, p, m)));
  }
  function d(p) {
    const m = t.items.value.map((b) => b.z), v = a(), g = p ? Math.max(...m) + 1 : Math.min(...m) - v.length;
    t.commit(v.map((b, x) => ({ ...b, z: g + x })));
  }
  function u() {
    const p = t.selected.value, m = !p.every((v) => v.locked);
    t.commit(p.map((v) => ({ ...v, locked: m })));
  }
  function h(p, m) {
    const v = t.selected.value, g = v[0], b = {
      edit: () => t.edit(g),
      detach: () => ya(g) && t.commit([I2(g, t.index.value)]),
      duplicate: () => o.duplicate(la(t.displayedSelection.value, t.sorted.value)),
      vote: () => t.vote(g),
      delete: r,
      font: () => i({ fontSize: m }),
      bold: () => i({ bold: !g.bold }),
      color: () => i({ color: m }),
      lock: u,
      align: () => t.commit(Rv(a(), m)),
      grid: () => {
        const x = fu(v);
        t.commit(x) && n.fit(x, 1.4, "selection");
      },
      front: () => d(!0),
      back: () => d(!1)
    };
    t.panel.value = "", t.safely(() => b[p]()), n.stage.value.focus({ preventScroll: !0 });
  }
  return { run: h, shift: l, ...o };
}
const Z1 = ["text", "x", "y", "w", "h", "color", "bold", "fontSize", "flipX", "flipY", "points"];
function Hs(e) {
  const { id: t, type: n, x: o, y: a, w: s, h: i, color: r, text: l, fontSize: d, bold: u, locked: h, votes: p } = e;
  return {
    id: t,
    type: n,
    x: o,
    y: a,
    w: s,
    h: i,
    color: r,
    text: l.slice(0, 500).replace(new RegExp("\\p{Cs}$", "u"), ""),
    fontSize: d,
    bold: u,
    locked: h,
    votes: Object.keys(p).length
  };
}
function _E(e, t, n, o) {
  function a({ offset: m = 0, limit: v = 20 } = {}) {
    Me(Number.isSafeInteger(m) && m >= 0 && Number.isInteger(v) && v >= 1 && v <= 50);
    const g = t.sorted.value.slice(m, m + v).map(Hs);
    return { total: t.sorted.value.length, offset: m, items: g, selected: t.ids.value.slice(0, 50) };
  }
  function s(m) {
    const { width: v, height: g } = n.size;
    if (!e.active || !t.ready.value || !v || !g) return !1;
    const { x: b, y: x } = n.screen(m);
    return b < v && x < g && b + m.w * n.camera.zoom > 0 && x + m.h * n.camera.zoom > 0;
  }
  function i() {
    const m = t.selected.value;
    return !e.readOnly && m.length <= 20 && du(m) && m.every(s);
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
  function l() {
    return { ...a(), ...r(), selectedItems: t.displayedSelection.value.slice(0, 10).map(Hs) };
  }
  function d() {
    const m = t.displayedSelection.value.filter(s), v = new Set(m.map((b) => b.id)), g = t.sorted.value.filter((b) => !v.has(b.id) && s(b));
    return {
      total: m.length + g.length,
      offset: 0,
      items: [...m, ...g].slice(0, 20).map(Hs),
      selected: [...v].slice(0, 50),
      selectedItems: m.slice(0, 10).map(Hs),
      ...r()
    };
  }
  function u(m) {
    const { type: v, ...g } = m;
    Me(v !== "comment"), Me(Object.keys(g).every((C) => Z1.includes(C)));
    const b = fo(v, g), k = { ...xc(b, n.camera), ...g };
    return t.insert([k]), { id: k.id };
  }
  function h(m, v) {
    const { id: g, ...b } = v, x = t.index.value.get(g);
    if (Me(x), m === "board.vote") return { id: g, voted: t.vote(x) };
    if (x.locked) throw Error(f("Dit object is vergrendeld."));
    return m === "board.delete" ? t.remove([x]) : (Me(Object.keys(b).every((k) => Z1.includes(k))), t.commit([{ ...x, ...b }])), { id: g };
  }
  async function p(m, v = {}) {
    if (Me(t.ready.value && e.active && ys(v)), m === "board.list") return a(v);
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
        const g = fu(t.selected.value), b = t.commit(g);
        return b && n.fit(g, 1.4, "selection"), { count: g.length, changed: b };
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
  return { context: l, visibleContext: d, execute: p };
}
const EE = { class: "wb-intro" }, OE = { class: "wb-intro-actions" }, jE = { class: "wb-starters" }, AE = ["onClick"], LE = {
  __name: "BoardIntro",
  emits: ["note", "templates", "workshop"],
  setup(e) {
    return (t, n) => (y(), $("div", EE, [
      n[2] || (n[2] = P4('<svg viewBox="0 0 280 128" width="252" height="115" fill="none" aria-hidden="true"><g transform="translate(48 27) rotate(-13 39 38)"><path d="M4 0H72Q76 0 76 4V65L63 78H4Q0 78 0 74V4Q0 0 4 0Z" fill="#aedaff"></path><path d="M63 78V67Q63 65 65 65H76" fill="#629bd9"></path><path d="M15 22h39M15 34h27m-27 12h34" stroke="#487dc6" stroke-width="4" stroke-linecap="round"></path></g><g transform="translate(158 18) rotate(12 38 38)"><path d="M5 0H70Q75 0 75 5V64L62 77H5Q0 77 0 72V5Q0 0 5 0Z" fill="#ffb9cf"></path><path d="M62 77V66Q62 64 64 64H75" fill="#d9789a"></path><path d="m31 35 9 9 18-21" stroke="#bd517c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path></g><g transform="translate(98 29) rotate(4 42 43)"><path d="M5 0H79Q84 0 84 5V70L68 86H5Q0 86 0 81V5Q0 0 5 0Z" fill="#ffe17d"></path><path d="M68 86V73Q68 70 71 70H84" fill="#e6ad3e"></path><path d="M36 50c0-7-8-8-8-17a14 14 0 0 1 28 0c0 9-8 10-8 17Zm1 6h10m-8 6h6" stroke="#805519" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.1"></path><path d="M20 31h-5m13-13-4-4m36 4 4-4m0 17h5" stroke="#a16b20" stroke-linecap="round" stroke-width="3"></path></g><path d="M4 74c11-18 25-7 13 1C6 82 3 59 34 54l-9-5m9 5-6 10" stroke="#5870a7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><path d="m242 79 27 12-10 4 7 11-6 4-7-11-6 9Z" fill="#805ddd" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"></path><path d="m236 74-8-4m17-1 1-8m7 13 7-5" stroke="#957be1" stroke-width="2.7" stroke-linecap="round"></path></svg>', 1)),
      w("h3", null, M(c(f)("Waar wil je beginnen?")), 1),
      w("p", null, M(c(f)("Dubbelklik op een lege plek om daar een notitie te plaatsen.")), 1),
      w("div", OE, [
        P(ye, {
          icon: c(Un),
          class: "wb-primary",
          label: c(f)("Notitie toevoegen"),
          onClick: n[0] || (n[0] = (o) => t.$emit("note"))
        }, {
          default: Ae(() => [
            ie(M(c(f)("Notitie toevoegen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"]),
        P(ye, {
          icon: c(Q2),
          label: c(f)("Sjabloon kiezen"),
          onClick: n[1] || (n[1] = (o) => t.$emit("templates"))
        }, {
          default: Ae(() => [
            ie(M(c(f)("Sjabloon kiezen")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label"])
      ]),
      w("div", jE, [
        (y(!0), $(X, null, ge(c(V2).slice(0, 3), (o) => (y(), $("button", {
          key: o.name,
          type: "button",
          class: "wb-starter",
          onClick: (a) => t.$emit("workshop", o.name)
        }, [
          P(er, {
            items: o.items,
            padding: 38
          }, null, 8, ["items"]),
          w("span", null, [
            ie(M(o.title), 1),
            P(c(nr), { "aria-hidden": "true" })
          ])
        ], 8, AE))), 128))
      ])
    ]));
  }
}, TE = {
  key: 0,
  class: "wb-box wb-retained"
}, PE = { role: "status" }, DE = ["readonly", "maxlength", "aria-label", "placeholder"], IE = {
  __name: "BoardDraft",
  props: {
    readOnly: Boolean,
    board: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), { draft: o, safely: a, finish: s } = t.board, i = V(() => {
      const { screen: u, camera: h, size: p } = t.view, m = o.value.base, { x: v, y: g } = u(m), b = m.type === "frame", x = m.type === "text", k = Ye(m.w * h.zoom, 164, Math.min(640, p.width - 24)), C = Ye(
        (b ? 59 : m.h) * h.zoom,
        58,
        Math.min(480, p.height - (t.readOnly ? 120 : 24))
      );
      return {
        left: Ye(v, 12, p.width - k - 12) + "px",
        top: Ye(g, t.readOnly ? 100 : 12, p.height - C - 12) + "px",
        width: k + "px",
        height: C + "px",
        fontFamily: zc,
        fontSize: Ye(m.fontSize * h.zoom, 16, 48) + "px",
        fontWeight: m.bold ? "700" : "400",
        textAlign: b || x ? "left" : "center",
        backgroundColor: x ? "var(--wb-paper)" : m.color,
        color: x ? "var(--wb-ink)" : fl(m.color)
      };
    });
    function r(u) {
      u.isComposing || u.shiftKey || t.readOnly || o.value.base.type === "text" && !u.ctrlKey && !u.metaKey || (u.preventDefault(), a(s), t.view.stage.value.focus({ preventScroll: !0 }));
    }
    function l(u) {
      u.isComposing || u.altKey || !(u.ctrlKey || u.metaKey) || u.key.toLowerCase() === "s" && a(s);
    }
    function d() {
      o.value = null, t.view.stage.value.focus({ preventScroll: !0 });
    }
    return we(
      () => t.readOnly,
      async (u) => {
        u || (await ot(), n.value?.focus({ preventScroll: !0 }));
      }
    ), rt(() => {
      n.value.focus({ preventScroll: !0 }), n.value.select();
    }), (u, h) => (y(), $(X, null, [
      e.readOnly ? (y(), $("div", TE, [
        w("span", PE, M(c(f)("Alleen-lezen. Kopieer de tekst of bewaar het bord als kopie.")), 1),
        P(ye, {
          icon: c(fa),
          label: c(f)("Concept verwijderen"),
          onClick: d
        }, null, 8, ["icon", "label"])
      ])) : T("", !0),
      At(w("textarea", {
        ref_key: "input",
        ref: n,
        "onUpdate:modelValue": h[0] || (h[0] = (p) => c(o).text = p),
        class: "wb-draft",
        style: Pe(i.value),
        readonly: e.readOnly,
        maxlength: c(Qa),
        "aria-label": c(f)("Tekst bewerken"),
        placeholder: c(f)("Typ hier…"),
        onKeydown: [
          l,
          zt(r, ["enter"])
        ],
        onBlur: h[1] || (h[1] = (p) => c(a)(c(s)))
      }, null, 44, DE), [
        [fn, c(o).text]
      ])
    ], 64));
  }
}, Fl = "!outside";
function RE(e, t) {
  if (e.type === "comment") return null;
  const n = Object.keys(e.votes).length, o = ["pen", "arrow"].includes(e.type) ? "" : e.text.trim();
  return !n && (e.type !== "note" || !o) ? null : {
    id: e.id,
    title: o || bt[e.type].label,
    color: e.color,
    sticky: e.type === "note" && !!o,
    mine: !!t && Object.hasOwn(e.votes, t),
    score: n
  };
}
function NE(e, t) {
  return t.row.score - e.row.score || e.item.y - t.item.y || e.item.x - t.item.x || (e.item.id < t.item.id ? -1 : 1);
}
function BE(e, t, n, o) {
  const a = t.find((r) => r.id === n);
  if (n && !a && (n !== Fl || !t.length)) return null;
  const s = [];
  for (const r of e) {
    const l = RE(r, o);
    l && (a && !gi(a, r) || n === Fl && t.some((d) => gi(d, r)) || s.push({ row: l, item: r }));
  }
  s.sort(NE);
  let i = null;
  return s.map(({ row: r }, l) => {
    const d = s[l - 1]?.row.score, u = s[l + 1]?.row.score;
    return r.score !== d && (i = r.score ? l + 1 : null), { ...r, rank: i, tied: !!i && (r.score === d || r.score === u) };
  });
}
function VE(e, t, n) {
  const o = t.trim().toLocaleLowerCase(ia), a = (e || []).filter(
    (r) => (!n || r.score) && (!o || r.title.toLocaleLowerCase(ia).includes(o))
  ), s = a.reduce((r, l) => r + l.score, 0), i = a.filter((r) => r.mine).length;
  return { rows: a, total: s, mine: i, maximum: e?.[0]?.score || 0 };
}
function Y1(e) {
  const t = String(e).replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, " ").trim(), n = t.normalize("NFKC").replace(/^[\s\p{Cf}]+/u, "");
  return '"' + (/^[=+@-]/u.test(n) ? "'" + t : t).replaceAll('"', '""') + '"';
}
function qE(e) {
  const t = [f("Rang"), f("Idee"), f("Aantal stemmen")].map(Y1).join(","), n = e.map(({ rank: o, title: a, score: s }) => [o ?? "", a, s].map(Y1).join(","));
  return "\uFEFF" + [t, ...n, ""].join(`\r
`);
}
function FE(e) {
  Me(e.length > 0);
  const { x: t, y: n, w: o, h: a } = jt(e, 44), s = Math.min(2, 4096 / Math.max(o, a)), i = Math.max(1, Math.ceil(o * s)), r = Math.max(1, Math.ceil(a * s)), l = document.createElement("div"), d = [t, n, o, a].join(" "), u = e.toSorted($c).map((v) => Jt(_c, { item: v, exporting: !0 })), h = Jt("rect", { x: t, y: n, width: o, height: a, fill: "#f8fafc" });
  li(Jt("svg", { viewBox: d, width: i, height: r }, [h, ...u]), l);
  const p = new XMLSerializer().serializeToString(l.firstElementChild);
  li(null, l);
  const m = p.replace(new RegExp("(?![\\t\\n\\r])(?:\\p{Cc}|\\ufffe|\\uffff)", "gu"), "�");
  return new Blob([m], { type: "image/svg+xml;charset=utf-8" });
}
async function HE(e) {
  const t = URL.createObjectURL(e);
  try {
    const n = new Image();
    n.src = t, await n.decode();
    const o = document.createElement("canvas");
    return o.width = n.naturalWidth, o.height = n.naturalHeight, o.getContext("2d").drawImage(n, 0, 0), await new Promise((a) => o.toBlob(a, "image/png"));
  } finally {
    URL.revokeObjectURL(t);
  }
}
async function UE(e, t, n) {
  const o = FE(e), a = n === "png" ? await HE(o) : o;
  if (!a) throw Error(f("Exporteren mislukt. Probeer een kleinere selectie."));
  H0(a, (t || "Whiteboard").replace(/\.osboard$/i, "") + "." + n);
}
function H0(e, t) {
  const n = document.createElement("a");
  n.download = t, n.href = URL.createObjectURL(e), n.click(), setTimeout(() => URL.revokeObjectURL(n.href), 3e4);
}
const KE = ["aria-label", "onKeydown"], WE = { class: "wb-heading" }, GE = {
  class: "wb-totals",
  role: "status",
  "aria-atomic": "true"
}, XE = { key: 0 }, ZE = { class: "wb-vote-controls" }, YE = {
  key: 0,
  class: "wb-scope"
}, JE = ["aria-label"], QE = { value: "" }, eO = ["value"], tO = ["value"], nO = ["value"], oO = { class: "wb-vote-filter" }, aO = { class: "wb-search" }, sO = ["aria-label", "placeholder"], iO = ["aria-label"], rO = ["aria-posinset", "aria-setsize"], lO = { class: "wb-rank" }, cO = { class: "wb-sr" }, uO = { "aria-hidden": "true" }, dO = {
  key: 0,
  "aria-hidden": "true"
}, fO = ["aria-label", "title", "onClick"], hO = {
  key: 0,
  class: "wb-vote-track",
  "aria-hidden": "true"
}, pO = {
  key: 1,
  class: "wb-score"
}, vO = { class: "wb-sr" }, mO = {
  key: 1,
  class: "wb-no-results"
}, gO = { class: "wb-vote-foot" }, yO = { key: 0 }, bO = { key: 0 }, Oa = 50, wO = {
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
    const n = e, o = t, { panel: a, tool: s, selected: i, sorted: r, frames: l, index: d, vote: u, focus: h, safely: p, ready: m, draft: v } = n.board, g = /* @__PURE__ */ F(""), b = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F(!1), k = /* @__PURE__ */ F(null), C = /* @__PURE__ */ F(null), S = /* @__PURE__ */ F(Oa), z = V(() => n.active && !n.readOnly && Sn(n.actor)), O = V(() => BE(r.value, l.value, g.value, n.actor)), A = V(() => VE(O.value, b.value, x.value)), q = V(() => A.value.rows.slice(0, S.value)), R = V(() => O.value ? b.value.trim() || x.value || g.value ? f("Geen ideeën voor deze filters.") : f("Voeg plaknotities toe om ideeën te verzamelen.") : f("Kies een ander kader om de resultaten te bekijken."));
    function B(U, re) {
      return U.text.trim() ? re + 1 + " · " + U.text.trim().slice(0, 120) : f("Kader {number}", { number: re + 1 });
    }
    function W(U) {
      if (!U.rank) return f("Nog geen stemmen");
      const re = { number: U.rank };
      return U.tied ? f("Gedeelde plaats {number}", re) : f("Plaats {number}", re);
    }
    function J(U) {
      const re = { idea: U.title };
      return (U.mine ? f("Trek stem op {idea} in", re) : f("Stem op {idea}", re)) + " · " + U.score;
    }
    function ue() {
      a.value = "", n.view.stage.value?.focus({ preventScroll: !0 });
    }
    function se(U) {
      const re = d.value.get(U);
      re && h(re);
    }
    function oe(U) {
      const re = d.value.get(U);
      !z.value || !re || p(() => u(re));
    }
    async function L() {
      const U = document.activeElement;
      if (!C.value?.contains(U)) return;
      const re = U.matches(":focus-visible");
      if (await ot(), !(document.activeElement !== document.body && document.activeElement !== U)) {
        if (!U.isConnected) return k.value?.focus({ preventScroll: !0 });
        document.activeElement !== U && U.focus({ preventScroll: !0 }), re && U.scrollIntoView({ block: "nearest" });
      }
    }
    we(() => a.value === "voting" && A.value.rows, L);
    async function E() {
      const U = S.value;
      S.value += Oa, await ot(), C.value?.querySelectorAll(".wb-jump")[U]?.focus();
    }
    function I(U) {
      !U.isTrusted || !n.active || !m.value || v.value || !A.value.rows.length || p(() => {
        const re = qE(A.value.rows);
        H0(new Blob([re], { type: "text/csv;charset=utf-8" }), "voting-results.csv");
      });
    }
    return we([g, b, x], () => {
      S.value = Oa, C.value && (C.value.scrollTop = 0);
    }), we(a, async (U) => {
      U === "voting" && (S.value = Oa, s.value = "select", i.value.length === 1 && i.value[0].type === "frame" && (g.value = i.value[0].id), await ot(), k.value?.focus({ preventScroll: !0 }));
    }), (U, re) => c(a) === "voting" ? (y(), $("aside", {
      key: 0,
      ref_key: "root",
      ref: k,
      class: "wb-box wb-pop wb-voting",
      tabindex: "-1",
      "aria-label": c(f)("Stemresultaten"),
      onKeydown: zt(Re(ue, ["prevent", "stop"]), ["esc"])
    }, [
      w("div", WE, [
        P(c(vl), { "aria-hidden": "true" }),
        w("h3", null, M(c(f)("Stemresultaten")), 1),
        P(ye, {
          icon: c(ht),
          label: c(f)("Sluiten"),
          onClick: ue
        }, null, 8, ["icon", "label"])
      ]),
      w("div", GE, [
        w("span", null, [
          w("b", null, M(A.value.rows.length), 1),
          ie(M(c(f)("Ideeën")), 1)
        ]),
        w("span", null, [
          w("b", null, M(A.value.total), 1),
          ie(M(c(f)("Aantal stemmen")), 1)
        ]),
        z.value ? (y(), $("span", XE, [
          w("b", null, M(A.value.mine), 1),
          ie(M(c(f)("Mijn stemmen")), 1)
        ])) : T("", !0)
      ]),
      w("div", ZE, [
        c(l).length || g.value ? (y(), $("div", YE, [
          P(c(ar), { "aria-hidden": "true" }),
          At(w("select", {
            "onUpdate:modelValue": re[0] || (re[0] = (ee) => g.value = ee),
            "aria-label": c(f)("Filter op kader")
          }, [
            w("option", QE, M(c(f)("Hele bord")), 1),
            O.value ? T("", !0) : (y(), $("option", {
              key: 0,
              disabled: "",
              value: g.value
            }, M(c(f)("Kader verwijderd")), 9, eO)),
            (y(!0), $(X, null, ge(c(l), (ee, ce) => (y(), $("option", {
              key: ee.id,
              value: ee.id
            }, M(B(ee, ce)), 9, tO))), 128)),
            c(l).length ? (y(), $("option", {
              key: 1,
              value: c(Fl)
            }, M(c(f)("Buiten kaders")), 9, nO)) : T("", !0)
          ], 8, JE), [
            [u2, g.value]
          ]),
          P(c(Ms), { "aria-hidden": "true" })
        ])) : T("", !0),
        w("div", oO, [
          w("div", aO, [
            P(c(vo), { "aria-hidden": "true" }),
            At(w("input", {
              "onUpdate:modelValue": re[1] || (re[1] = (ee) => b.value = ee),
              type: "search",
              "aria-label": c(f)("Zoek een idee"),
              placeholder: c(f)("Zoek een idee")
            }, null, 8, sO), [
              [fn, b.value]
            ])
          ]),
          P(ye, {
            icon: x.value ? c(uf) : c(ba),
            label: c(f)("Alleen met stemmen"),
            "aria-pressed": x.value,
            onClick: re[2] || (re[2] = (ee) => x.value = !x.value)
          }, {
            default: Ae(() => [
              ie(M(c(f)("Alleen met stemmen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"])
        ])
      ]),
      A.value.rows.length ? (y(), $("div", {
        key: 0,
        ref_key: "list",
        ref: C,
        class: "wb-ballots"
      }, [
        w("ol", {
          "aria-label": c(f)("Ideeën")
        }, [
          (y(!0), $(X, null, ge(q.value, (ee, ce) => (y(), $("li", {
            "aria-posinset": ce + 1,
            "aria-setsize": A.value.rows.length,
            key: ee.id,
            class: Ue({ "wb-first": ee.rank === 1 })
          }, [
            w("div", lO, [
              w("span", cO, M(W(ee)), 1),
              w("b", uO, M(ee.rank || "—"), 1),
              ee.tied ? (y(), $("small", dO, M(c(f)("Gelijkspel")), 1)) : T("", !0)
            ]),
            w("button", {
              type: "button",
              class: "wb-jump",
              "aria-label": c(f)("Ga naar {idea}", { idea: ee.title }),
              title: ee.title,
              onClick: (pe) => se(ee.id)
            }, [
              w("span", null, [
                w("i", {
                  style: Pe({ backgroundColor: ee.color })
                }, null, 4),
                ie(M(ee.title), 1)
              ]),
              A.value.maximum ? (y(), $("span", hO, [
                w("i", {
                  style: Pe({ width: ee.score / A.value.maximum * 100 + "%" })
                }, null, 4)
              ])) : T("", !0)
            ], 8, fO),
            z.value ? (y(), Q(ye, {
              key: 0,
              class: "wb-score",
              icon: c(kl),
              label: J(ee),
              "aria-pressed": ee.mine,
              onClick: (pe) => oe(ee.id)
            }, {
              default: Ae(() => [
                ie(M(ee.score), 1)
              ]),
              _: 2
            }, 1032, ["icon", "label", "aria-pressed", "onClick"])) : (y(), $("span", pO, [
              P(c(kl), { "aria-hidden": "true" }),
              w("span", vO, M(c(f)("Aantal stemmen")), 1),
              ie(M(ee.score), 1)
            ])),
            ee.sticky && e.canCreateTask && !e.readOnly ? (y(), Q(ye, {
              key: 2,
              class: "wb-create-task",
              icon: c(tf),
              label: c(f)("Taak maken van {idea}", { idea: ee.title }),
              onClick: (pe) => o("task", pe, ee.id)
            }, {
              default: Ae(() => [
                w("span", null, M(c(f)("Taak maken")), 1)
              ]),
              _: 1
            }, 8, ["icon", "label", "onClick"])) : T("", !0)
          ], 10, rO))), 128))
        ], 8, iO),
        S.value < A.value.rows.length ? (y(), Q(ye, {
          key: 0,
          label: c(f)("Meer tonen"),
          onClick: E
        }, {
          default: Ae(() => [
            ie(M(c(f)("Meer tonen")), 1)
          ]),
          _: 1
        }, 8, ["label"])) : T("", !0)
      ], 512)) : (y(), $("p", mO, M(R.value), 1)),
      w("div", gO, [
        A.value.rows.length ? (y(), $("p", yO, M(z.value ? c(f)("Eén stem per idee. Kies een idee om ernaartoe te gaan.") : c(f)("Kies een idee om het op het bord te bekijken.")), 1)) : T("", !0),
        P(ye, {
          label: c(f)("Resultaten als CSV"),
          icon: c(To),
          disabled: !A.value.rows.length,
          "aria-description": c(f)("Alleen rang, idee en aantal stemmen worden geëxporteerd."),
          onClick: I
        }, {
          default: Ae(() => [
            ie(M(c(f)("Resultaten als CSV")), 1),
            A.value.rows.length > Oa ? (y(), $("span", bO, "(" + M(A.value.rows.length) + ")", 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["label", "icon", "disabled", "aria-description"])
      ])
    ], 40, KE)) : T("", !0);
  }
}, kO = { class: "wb-history wb-box" }, xO = { class: "wb-label" }, $O = { class: "wb-label" }, MO = {
  key: 0,
  class: "wb-badge"
}, CO = { key: 0 }, SO = {
  key: 0,
  class: "wb-box wb-pop wb-timer"
}, zO = { class: "wb-heading" }, _O = { class: "wb-timer-row" }, EO = {
  "aria-live": "polite",
  "aria-atomic": "true"
}, OO = { class: "wb-secondary wb-box" }, jO = { class: "wb-label" }, AO = {
  key: 0,
  class: "wb-badge"
}, LO = { class: "wb-label" }, TO = { class: "wb-zoom wb-box" }, PO = {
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
    const t = e, { panel: n, canUndo: o, canRedo: a, sorted: s, frames: i, reverse: r, safely: l, notice: d } = t.board, { camera: u, zoom: h, fit: p } = t.view, m = /* @__PURE__ */ F(5), v = /* @__PURE__ */ F(0), g = /* @__PURE__ */ F(!1), b = V(() => Math.floor(v.value / 60) + ":" + String(v.value % 60).padStart(2, "0")), x = V(() => (u.zoom * 100).toFixed(u.zoom < 0.1 ? 2 : 0) + "%");
    let k, C;
    function S(q) {
      n.value = n.value === q ? "" : q;
    }
    function z() {
      clearInterval(k), g.value = !1, v.value = 0;
    }
    function O() {
      v.value = Math.max(0, Math.ceil((C - Date.now()) / 1e3)), v.value || (z(), d(f("De tijd is om.")));
    }
    function A() {
      if (g.value) {
        clearInterval(k), g.value = !1;
        return;
      }
      v.value ||= m.value * 60, C = Date.now() + v.value * 1e3, g.value = !0, k = setInterval(O, 250), n.value = "";
    }
    return we(
      () => t.facilitated,
      (q) => {
        q && (z(), n.value === "timer" && (n.value = ""));
      }
    ), et(z), (q, R) => (y(), $(X, null, [
      w("div", kO, [
        e.readOnly ? T("", !0) : (y(), $(X, { key: 0 }, [
          P(ye, {
            icon: c(rr),
            label: c(f)("Ongedaan maken"),
            shortcut: "Ctrl + Z",
            disabled: !c(o),
            onClick: R[0] || (R[0] = (B) => c(l)(() => c(r)()))
          }, null, 8, ["icon", "label", "disabled"]),
          P(ye, {
            icon: c(Tc),
            label: c(f)("Opnieuw uitvoeren"),
            shortcut: "Ctrl + Shift + Z",
            disabled: !c(a),
            onClick: R[1] || (R[1] = (B) => c(l)(() => c(r)(!0)))
          }, null, 8, ["icon", "label", "disabled"]),
          R[20] || (R[20] = w("i", { class: "wb-divider" }, null, -1)),
          P(ye, {
            icon: c(Q2),
            label: c(f)("Sjablonen"),
            "aria-expanded": c(n) === "templates",
            onClick: R[2] || (R[2] = (B) => S("templates"))
          }, {
            default: Ae(() => [
              w("span", xO, M(c(f)("Sjablonen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-expanded"])
        ], 64)),
        P(ye, {
          icon: c(Pg),
          label: c(f)("Kaders") + (c(i).length ? " " + c(i).length : ""),
          "aria-expanded": c(n) === "frames",
          onClick: R[3] || (R[3] = (B) => S("frames"))
        }, {
          default: Ae(() => [
            w("span", $O, M(c(f)("Kaders")), 1),
            c(i).length ? (y(), $("small", MO, M(" " + c(i).length), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ye, {
          icon: c(vo),
          label: c(f)("Zoeken op bord"),
          shortcut: "Ctrl + F",
          "aria-expanded": c(n) === "find",
          onClick: R[4] || (R[4] = (B) => S("find"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        e.facilitated ? T("", !0) : (y(), Q(ye, {
          key: 1,
          class: "wb-countdown",
          icon: c(ff),
          label: v.value ? c(f)("Timer") + " " + b.value : c(f)("Timer"),
          "aria-expanded": c(n) === "timer",
          onClick: R[5] || (R[5] = (B) => S("timer"))
        }, {
          default: Ae(() => [
            v.value ? (y(), $("span", CO, M(b.value), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]))
      ]),
      !e.facilitated && c(n) === "timer" ? (y(), $("div", SO, [
        w("div", zO, [
          w("h3", null, M(c(f)("Mijn timer")), 1),
          P(ye, {
            icon: c(ht),
            label: c(f)("Sluiten"),
            onClick: R[6] || (R[6] = (B) => n.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        w("div", _O, [
          v.value ? (y(), $(X, { key: 0 }, [
            P(ye, {
              icon: c(qo),
              label: c(f)("Opnieuw instellen"),
              onClick: z
            }, null, 8, ["icon", "label"]),
            w("strong", null, M(b.value), 1)
          ], 64)) : (y(), $(X, { key: 1 }, [
            P(ye, {
              icon: c(ns),
              label: c(f)("Minuut eraf"),
              disabled: m.value <= 1,
              onClick: R[7] || (R[7] = (B) => m.value--)
            }, null, 8, ["icon", "label", "disabled"]),
            w("strong", EO, M(c(f)("{minutes} min", { minutes: m.value })), 1),
            P(ye, {
              icon: c(Un),
              label: c(f)("Minuut erbij"),
              disabled: m.value >= 90,
              onClick: R[8] || (R[8] = (B) => m.value++)
            }, null, 8, ["icon", "label", "disabled"])
          ], 64)),
          P(ye, {
            icon: g.value ? c(bl) : c(os),
            class: "wb-primary",
            label: g.value ? c(f)("Pauzeren") : c(f)("Starten"),
            onClick: A
          }, null, 8, ["icon", "label"])
        ])
      ])) : T("", !0),
      w("div", OO, [
        P(ye, {
          class: "wb-voting-wide",
          icon: c(vl),
          label: c(f)("Stemronde"),
          "aria-expanded": c(n) === "voting",
          onClick: R[9] || (R[9] = (B) => S("voting"))
        }, {
          default: Ae(() => [
            w("span", jO, M(c(f)("Stemronde")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ye, {
          icon: c(h6),
          label: c(f)("Opmerkingen") + (e.count ? " " + e.count : ""),
          "aria-expanded": c(n) === "comments",
          onClick: R[10] || (R[10] = (B) => S("comments"))
        }, {
          default: Ae(() => [
            e.count ? (y(), $("small", AO, M(e.count), 1)) : T("", !0)
          ]),
          _: 1
        }, 8, ["icon", "label", "aria-expanded"]),
        P(ye, {
          icon: c(To),
          label: c(f)("Exporteren"),
          "aria-expanded": c(n) === "export",
          onClick: R[11] || (R[11] = (B) => S("export"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        R[21] || (R[21] = w("i", { class: "wb-divider" }, null, -1)),
        P(ye, {
          icon: c(os),
          label: c(f)("Presenteren"),
          class: "wb-present",
          disabled: !c(s).length,
          onClick: R[12] || (R[12] = (B) => e.show.start())
        }, {
          default: Ae(() => [
            w("span", LO, M(c(f)("Presenteren")), 1)
          ]),
          _: 1
        }, 8, ["icon", "label", "disabled"])
      ]),
      w("div", TO, [
        P(ye, {
          class: "wb-voting-small",
          icon: c(vl),
          label: c(f)("Stemronde"),
          "aria-expanded": c(n) === "voting",
          onClick: R[13] || (R[13] = (B) => S("voting"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        P(ye, {
          icon: c(qg),
          label: c(f)("Sneltoetsen"),
          shortcut: "?",
          "aria-expanded": c(n) === "shortcuts",
          onClick: R[14] || (R[14] = (B) => S("shortcuts"))
        }, null, 8, ["icon", "label", "aria-expanded"]),
        P(ye, {
          icon: c(r6),
          label: c(f)("Minikaart"),
          disabled: !c(s).length,
          "aria-expanded": c(n) === "map",
          onClick: R[15] || (R[15] = (B) => S("map"))
        }, null, 8, ["icon", "label", "disabled", "aria-expanded"]),
        R[22] || (R[22] = w("i", { class: "wb-divider" }, null, -1)),
        P(ye, {
          icon: c(ns),
          label: c(f)("Uitzoomen"),
          shortcut: "−",
          disabled: c(u).zoom <= 5e-5,
          onClick: R[16] || (R[16] = (B) => c(h)(c(u).zoom / 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        P(ye, {
          label: c(f)("Terug naar 100%") + (x.value === "100%" ? "" : " · " + x.value),
          shortcut: "0",
          onClick: R[17] || (R[17] = (B) => c(h)(1))
        }, {
          default: Ae(() => [
            ie(M(x.value), 1)
          ]),
          _: 1
        }, 8, ["label"]),
        P(ye, {
          icon: c(Un),
          label: c(f)("Inzoomen"),
          shortcut: "+",
          disabled: c(u).zoom >= 5,
          onClick: R[18] || (R[18] = (B) => c(h)(c(u).zoom * 1.25))
        }, null, 8, ["icon", "label", "disabled"]),
        R[23] || (R[23] = w("i", { class: "wb-divider" }, null, -1)),
        P(ye, {
          icon: c(Pc),
          label: c(f)("Alles in beeld"),
          shortcut: "Shift + 1",
          onClick: R[19] || (R[19] = (B) => c(p)(c(s)))
        }, null, 8, ["icon", "label"])
      ])
    ], 64));
  }
}, DO = ["rectangle", "ellipse", "diamond", "text", "arrow", "line", "freedraw", "frame"], Mo = (e) => Number.isFinite(e) && Math.abs(e) <= st;
function IO(e, t) {
  const { points: n, type: o, strokeColor: a } = e;
  Me(Array.isArray(n) && n.length >= 2 && n.length <= bc);
  const s = n.map((r) => {
    Me(Array.isArray(r) && r.length === 2 && r.every(Mo));
    const l = t.x + r[0], d = t.y + r[1];
    return Me(Mo(l) && Mo(d)), { x: l, y: d };
  }), i = Ji(a) ? a : void 0;
  return Mc(s[0], s.at(-1), o === "arrow" ? "arrow" : "pen", i, s);
}
function RO(e) {
  const { type: t, x: n, y: o, width: a, height: s, backgroundColor: i, strokeColor: r, fontSize: l } = e;
  if (Me(Mo(n) && Mo(o)), ["line", "arrow", "freedraw"].includes(t)) return IO(e, { x: n, y: o });
  Me(Mo(a) && Mo(s) && a >= 0 && s >= 0);
  const d = { x: n, y: o, w: Math.max(1, a), h: Math.max(1, s) }, u = t === "text" ? r : i;
  return Ji(u) && (d.color = u), t === "text" && (d.text = e.text, Number.isFinite(l) && (d.fontSize = Ye(l, 10, 96))), t === "frame" && (d.text = e.name || ""), fo(t, d);
}
async function NO(e) {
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
  for (const a of t.elements)
    if (Me(ys(a)), !a.isDeleted) {
      if (!DO.includes(a.type)) {
        ++o;
        continue;
      }
      n.push(RO(a));
    }
  if (!n.length) throw Error(f("Deze tekening bevat geen ondersteunde objecten."));
  return { entries: n, skipped: o };
}
const BO = ["aria-label"], VO = { class: "wb-gallery-body" }, qO = { class: "wb-gallery-top" }, FO = {
  key: 0,
  role: "alert"
}, HO = { class: "wb-samples" }, UO = ["onClick"], KO = { class: "wb-import-picture" }, WO = ["aria-label"], GO = {
  __name: "BoardGallery",
  props: { board: { type: Object, required: !0 } },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(""), { panel: i, template: r, append: l, notice: d } = t.board;
    function u(p) {
      try {
        r(p, a.value);
      } catch (m) {
        s.value = m.message;
      }
    }
    async function h() {
      const p = o.value.files[0];
      if (p) {
        o.value.value = "";
        try {
          const { entries: m, skipped: v } = await NO(p);
          if (!n.value?.open) return;
          l(m), v && d(f("Niet-ondersteunde objecten overgeslagen: {count}", { count: v }));
        } catch (m) {
          s.value = m.message;
        }
      }
    }
    return rt(() => n.value.showModal()), (p, m) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-gallery",
      "aria-label": c(f)("Sjablonen"),
      onCancel: m[3] || (m[3] = Re((v) => i.value = "", ["prevent"])),
      onClick: m[4] || (m[4] = Re((v) => i.value = "", ["self"]))
    }, [
      w("div", VO, [
        w("div", qO, [
          w("h3", null, M(c(f)("Sjablonen")), 1),
          P(ye, {
            icon: a.value ? c(uf) : c(ba),
            label: c(f)("Met lege notities beginnen"),
            "aria-pressed": a.value,
            onClick: m[0] || (m[0] = (v) => a.value = !a.value)
          }, {
            default: Ae(() => [
              ie(M(c(f)("Met lege notities beginnen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label", "aria-pressed"]),
          P(ye, {
            icon: c(ht),
            label: c(f)("Sluiten"),
            onClick: m[1] || (m[1] = (v) => i.value = "")
          }, null, 8, ["icon", "label"])
        ]),
        s.value ? (y(), $("p", FO, M(s.value), 1)) : T("", !0),
        w("div", HO, [
          (y(!0), $(X, null, ge(c(V2), (v) => (y(), $("button", {
            key: v.name,
            type: "button",
            class: "wb-template",
            onClick: (g) => u(v.name)
          }, [
            P(er, {
              items: v.items,
              padding: 50
            }, null, 8, ["items"]),
            w("span", null, [
              w("b", null, M(v.title), 1),
              P(c(nr), { "aria-hidden": "true" })
            ]),
            w("small", null, M(v.hint), 1)
          ], 8, UO))), 128)),
          w("button", {
            type: "button",
            class: "wb-import",
            onClick: m[2] || (m[2] = (v) => o.value.click())
          }, [
            w("span", KO, [
              P(c(Sg), { "aria-hidden": "true" })
            ]),
            w("b", null, M(c(f)("Excalidraw importeren")), 1),
            w("small", null, M(c(f)("Alleen basisvormen, lijnen, kaders en tekst.")), 1)
          ]),
          w("input", {
            ref_key: "upload",
            ref: o,
            type: "file",
            accept: ".excalidraw",
            hidden: "",
            "aria-label": c(f)("Excalidraw-bestand"),
            onChange: h
          }, null, 40, WO)
        ])
      ])
    ], 40, BO));
  }
}, XO = ["aria-label"], ZO = { class: "wb-heading" }, YO = {
  key: 0,
  class: "wb-detail-text"
}, JO = { class: "wb-search" }, QO = ["aria-label", "placeholder"], ej = {
  key: 0,
  class: "wb-results"
}, tj = ["onClick"], nj = { key: 0 }, oj = { key: 1 }, aj = {
  key: 3,
  class: "wb-key-list"
}, sj = {
  __name: "BoardPanels",
  props: { board: { type: Object, required: !0 }, filename: String, readOnly: Boolean },
  setup(e) {
    const t = e, { sorted: n, displayedSelection: o, panel: a, focus: s, notice: i } = t.board, r = {
      shortcuts: f("Sneltoetsen"),
      find: f("Zoeken op bord"),
      export: f("Exporteren"),
      detail: f("Tekst")
    }, l = /* @__PURE__ */ F(null), d = /* @__PURE__ */ F(""), u = /* @__PURE__ */ F(!1), h = (v) => Object.keys(v.votes).length, p = V(() => {
      const v = d.value.toLocaleLowerCase().trim(), g = n.value.filter(
        (b) => (b.text + " " + bt[b.type].label).toLocaleLowerCase().includes(v)
      );
      return u.value && g.sort((b, x) => h(x) - h(b)), g;
    });
    we(
      a,
      async () => {
        await ot(), a.value === "find" && l.value?.focus();
      },
      { immediate: !0 }
    );
    async function m(v, g) {
      a.value = "";
      try {
        await UE(v, t.filename, g);
      } catch {
        i(f("Exporteren mislukt. Probeer een kleinere selectie."));
      }
    }
    return (v, g) => c(a) === "templates" && !e.readOnly ? (y(), Q(GO, {
      key: 0,
      board: e.board
    }, null, 8, ["board"])) : Object.hasOwn(r, c(a)) ? (y(), $("div", {
      key: 1,
      class: Ue(["wb-box wb-pop", "wb-" + c(a)]),
      role: "region",
      "aria-label": r[c(a)]
    }, [
      w("div", ZO, [
        w("h3", null, M(r[c(a)]), 1),
        P(ye, {
          icon: c(ht),
          label: c(f)("Sluiten"),
          onClick: g[0] || (g[0] = (b) => a.value = "")
        }, null, 8, ["icon", "label"])
      ]),
      c(a) === "detail" ? (y(), $("p", YO, M(c(o)[0]?.text), 1)) : c(a) === "find" ? (y(), $(X, { key: 1 }, [
        w("div", JO, [
          P(c(vo), { "aria-hidden": "true" }),
          At(w("input", {
            ref_key: "search",
            ref: l,
            "onUpdate:modelValue": g[1] || (g[1] = (b) => d.value = b),
            type: "search",
            "aria-label": c(f)("Tekst of objecttype"),
            placeholder: c(f)("Tekst of objecttype")
          }, null, 8, QO), [
            [fn, d.value]
          ]),
          P(ye, {
            icon: c(um),
            label: c(f)("Sorteren op stemmen"),
            "aria-pressed": u.value,
            onClick: g[2] || (g[2] = (b) => u.value = !u.value)
          }, null, 8, ["icon", "label", "aria-pressed"])
        ]),
        p.value.length ? (y(), $("div", ej, [
          (y(!0), $(X, null, ge(p.value, (b) => (y(), $("button", {
            key: b.id,
            type: "button",
            onClick: (x) => c(s)(b)
          }, [
            (y(), Q(xt(c(bt)[b.type].icon), { "aria-hidden": "true" })),
            w("span", null, M(b.text || c(bt)[b.type].label), 1),
            u.value || h(b) ? (y(), $("small", nj, M(c(f)("Stemmen: {count}", { count: h(b) })), 1)) : T("", !0)
          ], 8, tj))), 128))
        ])) : (y(), $("p", oj, M(c(f)("Geen objecten gevonden")), 1))
      ], 64)) : c(a) === "export" ? (y(), $(X, { key: 2 }, ge(["png", "svg"], (b) => (y(), $(X, { key: b }, [
        P(ye, {
          icon: c(To),
          disabled: !c(n).length,
          label: c(f)("Bord als {format}", { format: b.toUpperCase() }),
          onClick: (x) => m(c(n), b)
        }, {
          default: Ae(() => [
            ie(M(c(f)("Bord als {format}", { format: b.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "disabled", "label", "onClick"]),
        c(o).length ? (y(), Q(ye, {
          key: 0,
          icon: c(To),
          label: c(f)("Selectie als {format}", { format: b.toUpperCase() }),
          onClick: (x) => m(c(la)(c(o), c(n)), b)
        }, {
          default: Ae(() => [
            ie(M(c(f)("Selectie als {format}", { format: b.toUpperCase() })), 1)
          ]),
          _: 2
        }, 1032, ["icon", "label", "onClick"])) : T("", !0)
      ], 64))), 64)) : c(a) === "shortcuts" ? (y(), $("div", aj, [
        (y(!0), $(X, null, ge(c(bt), (b) => (y(), $("div", {
          key: b.key
        }, [
          w("span", null, M(b.label), 1),
          w("kbd", null, M(b.key), 1)
        ]))), 128)),
        (y(!0), $(X, null, ge(c(v_), ([b, x]) => (y(), $("div", { key: b }, [
          w("span", null, M(x), 1),
          w("kbd", null, M(b), 1)
        ]))), 128))
      ])) : T("", !0)
    ], 10, XO)) : T("", !0);
  }
}, ij = ["aria-label"], rj = { class: "wb-heading" }, lj = { class: "wb-pasted-lines" }, cj = { key: 0 }, uj = ["disabled"], dj = ["disabled"], fj = { "aria-hidden": "true" }, hj = {
  key: 0,
  role: "alert"
}, pj = {
  __name: "BoardPaste",
  props: {
    board: { type: Object, required: !0 },
    actions: { type: Object, required: !0 },
    view: { type: Object, required: !0 }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(""), { clipboard: a } = t.actions, { panel: s } = t.board;
    function i() {
      s.value = "", ot(() => t.view.stage.value?.focus({ preventScroll: !0 }));
    }
    function r(l) {
      try {
        t.actions.insertNotes(l), i();
      } catch (d) {
        o.value = d.message;
      }
    }
    return rt(() => n.value.showModal()), (l, d) => (y(), $("dialog", {
      ref_key: "modal",
      ref: n,
      class: "wb-paste",
      "aria-label": c(f)("Notities plakken"),
      onKeydown: d[2] || (d[2] = Re(() => {
      }, ["stop"])),
      onCancel: Re(i, ["prevent"]),
      onClick: Re(i, ["self"])
    }, [
      w("div", null, [
        w("div", rj, [
          w("h3", null, M(c(f)("Notities plakken")), 1),
          P(ye, {
            icon: c(ht),
            label: c(f)("Sluiten"),
            onClick: i
          }, null, 8, ["icon", "label"])
        ]),
        w("div", lj, [
          (y(!0), $(X, null, ge(c(a).lines.slice(0, 3), (u, h) => (y(), $("p", { key: h }, M(u.slice(0, 200)), 1))), 128)),
          c(a).lines.length > 3 ? (y(), $("p", cj, "…")) : T("", !0)
        ]),
        w("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !c(a).single,
          onClick: d[0] || (d[0] = (u) => r(!1))
        }, [
          d[3] || (d[3] = w("span", { "aria-hidden": "true" }, [
            w("i")
          ], -1)),
          w("span", null, [
            w("b", null, M(c(f)("Eén plaknotitie")), 1),
            w("small", null, M(c(f)("Behoud de tekst en regeleinden.")), 1)
          ]),
          P(c(pl), { "aria-hidden": "true" })
        ], 8, uj),
        w("button", {
          type: "button",
          class: "wb-paste-choice",
          disabled: !c(a).multiple,
          onClick: d[1] || (d[1] = (u) => r(!0))
        }, [
          w("span", fj, [
            (y(), $(X, null, ge(4, (u) => w("i", { key: u })), 64))
          ]),
          w("span", null, [
            w("b", null, M(c(f)("Eén notitie per regel")), 1),
            w("small", null, M(c(f)("Maak {count} notities in een raster.", { count: c(a).lines.length })), 1)
          ]),
          P(c(pl), { "aria-hidden": "true" })
        ], 8, dj),
        o.value ? (y(), $("p", hj, M(o.value), 1)) : T("", !0)
      ])
    ], 40, ij));
  }
}, vj = ["aria-label"], mj = ["data-above"], gj = {
  key: 0,
  class: "wb-swatches"
}, yj = {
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
    const n = e, o = t, a = /* @__PURE__ */ F(""), s = V(() => n.selected[0]), i = V(() => n.selected.length === 1), r = V(() => n.selected.filter((b) => !b.locked)), l = V(() => !!r.value.length), d = V(() => i.value && !["pen", "arrow"].includes(s.value.type)), u = V(() => Object.hasOwn(s.value.votes, n.actor)), h = [
      ["left", em, f("Links uitlijnen")],
      ["center", B5, f("Centreren")],
      ["top", J5, f("Boven uitlijnen")],
      ["spread", Z5, f("Horizontaal verdelen")]
    ], p = V(() => {
      const { size: b, screen: x, camera: k } = n.view, { w: C, h: S } = n.box, { x: z, y: O } = x(n.box), A = O + S * k.zoom, q = z + C * k.zoom;
      if (A < 0 || O > b.height || z > b.width || q < 0) return { display: "none" };
      const R = Math.min(196, b.width / 2), B = Ye((z + q) / 2, R, b.width - R), W = b.width <= 760 || b.height <= 580 ? 118 : 76, J = O > 140 ? O - 64 : A + 68 < b.height - W ? A + 16 : 76;
      return {
        left: B + "px",
        top: J + "px",
        "--wb-menu-offset": J > 205 || J > 148 && a.value !== "more" ? "auto" : "100%"
      };
    });
    we(s, () => {
      a.value = "";
    });
    function m(b) {
      a.value = a.value === b ? "" : b;
    }
    function v(b) {
      o("task", b, s.value.id), a.value = "";
    }
    function g(b, x) {
      a.value = "", o("run", b, x);
    }
    return (b, x) => (y(), $("div", {
      class: "wb-selected wb-box",
      style: Pe(p.value),
      role: "group",
      "aria-label": c(f)("Selectie bewerken"),
      onKeydown: x[14] || (x[14] = zt(Re((k) => a.value = "", ["stop"]), ["esc"]))
    }, [
      l.value ? (y(), $(X, { key: 0 }, [
        P(ye, {
          label: c(f)("Kleur"),
          "aria-expanded": a.value === "color",
          onClick: x[0] || (x[0] = (k) => m("color"))
        }, {
          default: Ae(() => [
            w("span", {
              class: "wb-sample",
              style: Pe({ backgroundColor: s.value.color })
            }, null, 4)
          ]),
          _: 1
        }, 8, ["label", "aria-expanded"]),
        i.value && c(ya)(s.value) ? (y(), Q(ye, {
          key: 0,
          icon: c(Jg),
          label: c(f)("Pijl losmaken"),
          onClick: x[1] || (x[1] = (k) => g("detach"))
        }, null, 8, ["icon", "label"])) : T("", !0),
        d.value ? (y(), $(X, { key: 1 }, [
          P(ye, {
            icon: c(sf),
            label: c(f)("Tekst bewerken"),
            onClick: x[2] || (x[2] = (k) => g("edit"))
          }, null, 8, ["icon", "label"]),
          P(ye, {
            label: c(f)("Tekstgrootte") + " " + s.value.fontSize,
            "aria-expanded": a.value === "font",
            onClick: x[3] || (x[3] = (k) => m("font"))
          }, {
            default: Ae(() => [
              ie(M(s.value.fontSize), 1)
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          P(ye, {
            icon: c(ef),
            label: c(f)("Vet"),
            "aria-pressed": s.value.bold,
            onClick: x[4] || (x[4] = (k) => g("bold"))
          }, null, 8, ["icon", "label", "aria-pressed"])
        ], 64)) : T("", !0),
        r.value.length > 1 ? (y(), $(X, { key: 2 }, [
          c(du)(e.selected) ? (y(), Q(ye, {
            key: 0,
            icon: c(J2),
            label: c(f)("In een raster plaatsen"),
            onClick: x[5] || (x[5] = (k) => g("grid"))
          }, null, 8, ["icon", "label"])) : T("", !0),
          (y(), $(X, null, ge(h, ([k, C, S]) => P(ye, {
            key: k,
            label: S,
            icon: C,
            disabled: k === "spread" && r.value.length < 3,
            onClick: (z) => g("align", k)
          }, null, 8, ["label", "icon", "disabled", "onClick"])), 64))
        ], 64)) : T("", !0),
        x[15] || (x[15] = w("i", { class: "wb-divider" }, null, -1))
      ], 64)) : T("", !0),
      i.value && c(Sn)(e.actor) ? (y(), Q(ye, {
        key: 1,
        label: u.value ? c(f)("Stem intrekken") : c(f)("Stemmen"),
        "aria-pressed": u.value,
        icon: c(kl),
        onClick: x[6] || (x[6] = (k) => g("vote"))
      }, null, 8, ["label", "aria-pressed", "icon"])) : T("", !0),
      l.value ? T("", !0) : (y(), Q(ye, {
        key: 2,
        icon: c(a6),
        label: c(f)("Ontgrendelen"),
        onClick: x[7] || (x[7] = (k) => g("lock"))
      }, null, 8, ["icon", "label"])),
      P(ye, {
        icon: c(Cs),
        label: c(f)("Dupliceren"),
        shortcut: "Ctrl + D",
        onClick: x[8] || (x[8] = (k) => g("duplicate"))
      }, null, 8, ["icon", "label"]),
      l.value ? (y(), Q(ye, {
        key: 3,
        class: "wb-danger",
        icon: c(fa),
        label: c(f)("Verwijderen"),
        onClick: x[9] || (x[9] = (k) => g("delete"))
      }, null, 8, ["icon", "label"])) : T("", !0),
      l.value ? (y(), Q(ye, {
        key: 4,
        icon: c(W2),
        label: c(f)("Meer opties"),
        "aria-expanded": a.value === "more",
        onClick: x[10] || (x[10] = (k) => m("more"))
      }, null, 8, ["icon", "label", "aria-expanded"])) : T("", !0),
      a.value ? (y(), $("div", {
        key: 5,
        class: Ue(["wb-box wb-selection-pop", "wb-" + a.value]),
        "data-above": p.value["--wb-menu-offset"] === "auto"
      }, [
        a.value === "color" ? (y(), $("div", gj, [
          (y(!0), $(X, null, ge([...c(Go), ...c(_o)], (k) => (y(), Q(ye, {
            key: k,
            label: c(f)("Kleur {color}", { color: k }),
            "aria-pressed": s.value.color === k,
            onClick: (C) => g("color", k)
          }, {
            default: Ae(() => [
              w("span", {
                style: Pe({ backgroundColor: k })
              }, null, 4)
            ]),
            _: 2
          }, 1032, ["label", "aria-pressed", "onClick"]))), 128))
        ])) : T("", !0),
        a.value === "font" ? (y(), $(X, { key: 1 }, ge([12, 16, 20, 24, 32, 48, 64], (k) => P(ye, {
          key: k,
          label: String(k),
          "aria-pressed": s.value.fontSize === k,
          onClick: (C) => g("font", k)
        }, {
          default: Ae(() => [
            ie(M(k), 1)
          ]),
          _: 2
        }, 1032, ["label", "aria-pressed", "onClick"])), 64)) : T("", !0),
        a.value === "more" ? (y(), $(X, { key: 2 }, [
          i.value && e.canCreateTask && s.value.type === "note" && s.value.text.trim() ? (y(), Q(ye, {
            key: 0,
            icon: c(tf),
            label: c(f)("Taak maken"),
            onClick: v
          }, {
            default: Ae(() => [
              ie(M(c(f)("Taak maken")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])) : T("", !0),
          P(ye, {
            icon: c(Rm),
            label: c(f)("Naar voorgrond"),
            onClick: x[11] || (x[11] = (k) => g("front"))
          }, {
            default: Ae(() => [
              ie(M(c(f)("Naar voorgrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          P(ye, {
            icon: c(Tm),
            label: c(f)("Naar achtergrond"),
            onClick: x[12] || (x[12] = (k) => g("back"))
          }, {
            default: Ae(() => [
              ie(M(c(f)("Naar achtergrond")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"]),
          P(ye, {
            icon: c(zs),
            label: c(f)("Vergrendelen"),
            onClick: x[13] || (x[13] = (k) => g("lock"))
          }, {
            default: Ae(() => [
              ie(M(c(f)("Vergrendelen")), 1)
            ]),
            _: 1
          }, 8, ["icon", "label"])
        ], 64)) : T("", !0)
      ], 10, mj)) : T("", !0)
    ], 44, vj));
  }
}, bj = ["aria-label"], wj = ["inert", "aria-label", "aria-description"], kj = {
  class: "wb-scene",
  width: "100%",
  height: "100%"
}, xj = ["transform"], $j = ["data-link", "transform"], Mj = ["data-corner"], Cj = ["cx", "cy", "r"], Sj = ["cx", "cy", "r"], zj = {
  key: 1,
  class: "wb-empty"
}, _j = {
  key: 2,
  class: "wb-tip",
  role: "status"
}, Ej = {
  class: "wb-sr",
  "aria-live": "polite",
  "aria-atomic": "true"
}, Oj = {
  key: 1,
  class: "wb-toast",
  role: "status"
}, jj = {
  key: 2,
  class: "wb-toast wb-cut-actions"
}, Aj = { role: "status" }, Lj = /* @__PURE__ */ Object.assign({ name: "OneSpaceWhiteboard" }, {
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
    const o = e, a = n, s = b_(), { stage: i, screen: r, camera: l, wheel: d, grid: u } = s, h = C_(o, a, s), { items: p, selected: m, draft: v, panel: g, tool: b, ready: x, message: k, safely: C } = h;
    s.trackPanels(h);
    const { viewport: S, follow: z, unfollow: O } = S_(o, a, h, s), A = __(o, h, s), { openCount: q, canWrite: R, hasDrafts: B } = A;
    we(
      () => B.value || v.value?.text !== v.value?.base.text,
      (N) => a("draft", N)
    );
    const W = G_(h, s), { active: J } = W, ue = kE(o, a, h, s, A, O), { transform: se, target: oe, scene: L, box: E, cursor: I, space: U, moving: re, marquee: ee } = ue, ce = zE(o, h, s);
    we(
      () => o.active,
      (N) => {
        !N && ["paste", "templates"].includes(g.value) && (g.value = "");
      }
    );
    const pe = m_(o, h, s, ue, ce, A), { cutting: Ce } = ce, he = _E(o, h, s, Ce), G = V(() => {
      if (!E.value || o.readOnly || m.value.length !== 1 || m.value[0].locked || ya(m.value[0]))
        return [];
      const { x: N, y: K, w: H, h: le } = E.value;
      return [
        ["nw", N, K],
        ["ne", N + H, K],
        ["sw", N, K + le],
        ["se", N + H, K + le]
      ];
    }), te = V(() => {
      if (m.value.length !== 1)
        return m.value.length ? f("Geselecteerd: {count}", { count: m.value.length }) : "";
      const [N] = m.value, K = N.text?.trim().slice(0, 100), H = h.sorted.value.findIndex(({ id: de }) => de === N.id) + 1, le = [bt[N.type].label, K, H + " / " + h.sorted.value.length].filter(Boolean).join(" · ");
      return f("{name} geselecteerd", { name: le });
    }), D = ({ x: N, y: K, w: H, h: le }) => ({ x: N, y: K, width: H, height: le }), ae = V(
      () => o.peers.filter((N) => Number.isFinite(N.x) && Number.isFinite(N.y)).slice(0, 100)
    ), Oe = (N) => {
      const { x: K, y: H } = r(N);
      return {
        transform: "translate(" + K + "px," + H + "px)",
        "--wb-peer": Ji(N.color) ? N.color : "#175ab8"
      };
    };
    function _() {
      ce.cancelCut(), i.value.focus({ preventScroll: !0 });
    }
    function j(N, K) {
      if (!N?.isTrusted || N.type !== "click" || !(N.currentTarget instanceof HTMLButtonElement) || !o.canCreateTask || o.readOnly || !o.active || !x.value || J.value || v.value) return;
      const H = h.index.value.get(K);
      H?.type === "note" && H.text.trim() && a("task", H.text.trim());
    }
    return t({
      viewport: S,
      follow: z,
      serialize: h.serialize,
      serializeCopy: h.serializeCopy,
      acceptCopy: h.acceptCopy,
      snapshot: () => p.value,
      saved: h.saved,
      context: he.context,
      visibleContext: he.visibleContext,
      execute: he.execute,
      applyRemote: h.applyRemote,
      applyPatch: h.applyPatch
    }), (N, K) => (y(), $("section", {
      class: "os-whiteboard",
      "aria-label": c(f)("Whiteboard"),
      onKeydown: K[15] || (K[15] = (H) => c(J) ? c(W).keydown(H) : c(pe)(H)),
      onKeyup: K[16] || (K[16] = zt((H) => U.value = !1, ["space"]))
    }, [
      w("div", {
        ref_key: "stage",
        ref: i,
        inert: c(J),
        class: "wb-stage",
        tabindex: "0",
        role: "application",
        "aria-label": c(f)("Tekenbord"),
        "aria-description": c(f)("Gebruik [ en ] om objecten te kiezen."),
        style: Pe({ ...c(u), cursor: c(I) }),
        onPointerdown: K[0] || (K[0] = (...H) => c(ue).down && c(ue).down(...H)),
        onPointerdownCapture: K[1] || (K[1] = (H) => c(g) && c(s).keepPosition()),
        onPointermove: K[2] || (K[2] = (...H) => c(ue).move && c(ue).move(...H)),
        onPointerup: K[3] || (K[3] = (...H) => c(ue).up && c(ue).up(...H)),
        onPointercancel: K[4] || (K[4] = (...H) => c(ue).cancel && c(ue).cancel(...H)),
        onDblclick: K[5] || (K[5] = (...H) => c(ue).doubleClick && c(ue).doubleClick(...H)),
        onWheel: K[6] || (K[6] = Re((...H) => c(d) && c(d)(...H), ["prevent"])),
        onBlur: K[7] || (K[7] = (H) => U.value = !1),
        onCopy: K[8] || (K[8] = (H) => c(C)(() => c(ce).copy(H))),
        onCut: K[9] || (K[9] = (H) => c(C)(() => c(ce).copy(H))),
        onPaste: K[10] || (K[10] = (H) => c(C)(() => c(ce).paste(H)))
      }, [
        (y(), $("svg", kj, [
          w("g", { transform: c(se) }, [
            (y(!0), $(X, null, ge(c(L), (H) => (y(), Q(_c, {
              key: H.id,
              item: H,
              editing: c(v)?.base.id === H.id,
              voted: !!e.actor && Object.hasOwn(H.votes, e.actor),
              "data-item": H.id,
              class: Ue({ "wb-cut": c(Ce)?.has(H.id) }),
              "aria-label": H.text || c(bt)[H.type].label,
              role: "img"
            }, null, 8, ["item", "editing", "voted", "data-item", "class", "aria-label"]))), 128)),
            c(oe) ? (y(), $("rect", zo({ key: 0 }, D(c(oe)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            G.value.length && c(yn)(c(m)[0]) && !c(re) && !c(g) ? (y(), $("g", {
              key: 1,
              "data-link": c(m)[0].id,
              class: "wb-anchor",
              transform: "translate(" + [c(E).x + c(E).w + 30 / c(l).zoom, c(E).y + c(E).h / 2] + ") scale(" + 1 / c(l).zoom + ")"
            }, [
              w("title", null, M(c(f)("Sleep om te verbinden of klik om een object toe te voegen.")), 1),
              K[17] || (K[17] = w("circle", {
                r: "16",
                class: "wb-touch"
              }, null, -1)),
              K[18] || (K[18] = w("circle", { r: "10.5" }, null, -1)),
              K[19] || (K[19] = w("path", {
                d: "M-5 0H5M0 -5V5",
                stroke: "white",
                "stroke-width": "1.8",
                "stroke-linecap": "round"
              }, null, -1))
            ], 8, $j)) : T("", !0),
            c(ee) ? (y(), $("rect", zo({ key: 2 }, D(c(ee)), {
              class: "wb-marquee",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            c(E) ? (y(), $("rect", zo({ key: 3 }, D(c(E)), {
              class: "wb-outline",
              "vector-effect": "non-scaling-stroke"
            }), null, 16)) : T("", !0),
            (y(!0), $(X, null, ge(G.value, ([H, le, de]) => (y(), $("g", {
              key: H,
              "data-corner": H,
              style: Pe({ cursor: H + "-resize" })
            }, [
              w("circle", {
                cx: le + (H.endsWith("w") ? -4 : 4) / c(l).zoom,
                cy: de + (H.startsWith("n") ? -4 : 4) / c(l).zoom,
                r: 15 / c(l).zoom,
                fill: "transparent"
              }, null, 8, Cj),
              w("circle", {
                cx: le,
                cy: de,
                r: 4.3 / c(l).zoom,
                class: "wb-handle",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, Sj)
            ], 12, Mj))), 128))
          ], 8, xj)
        ])),
        (y(!0), $(X, null, ge(ae.value, (H) => (y(), $("div", {
          key: H.id,
          class: "wb-peer",
          style: Pe(Oe(H)),
          "aria-hidden": "true"
        }, [
          P(c(ir)),
          w("span", null, M(H.name), 1)
        ], 4))), 128))
      ], 44, wj),
      c(x) ? (y(), $(X, { key: 0 }, [
        P(iE, {
          board: c(h),
          view: c(s),
          show: c(W)
        }, null, 8, ["board", "view", "show"]),
        At(w("div", null, [
          P(PO, {
            show: c(W),
            board: c(h),
            count: c(q),
            facilitated: e.facilitated,
            view: c(s),
            "read-only": e.readOnly
          }, null, 8, ["show", "board", "count", "facilitated", "view", "read-only"])
        ], 512), [
          [rc, !c(J) && !(e.readOnly && c(v))]
        ]),
        c(J) ? T("", !0) : (y(), $(X, { key: 0 }, [
          !c(p).length && !c(v) && !e.readOnly && c(b) === "select" && !c(g) && !c(U) && !c(re) ? (y(), Q(LE, {
            key: 0,
            onNote: K[11] || (K[11] = (H) => c(C)(() => c(h).create("note"))),
            onTemplates: K[12] || (K[12] = (H) => g.value = "templates"),
            onWorkshop: K[13] || (K[13] = (H) => c(C)(() => c(h).template(H)))
          })) : T("", !0),
          !c(p).length && e.readOnly && !c(v) ? (y(), $("p", zj, M(c(f)("Dit whiteboard is leeg.")), 1)) : T("", !0),
          !["select", "hand"].includes(c(b)) && !c(re) && !c(g) ? (y(), $("p", _j, [
            (y(), Q(xt(c(bt)[c(b)].icon), { "aria-hidden": "true" })),
            ie(" " + M(c(b) === "comment" ? c(f)("Klik op het bord om een opmerking te plaatsen.") : c(b) === "pen" ? c(f)("Sleep om te tekenen.") : c(f)("Klik of sleep op het bord om een object te plaatsen.")), 1)
          ])) : T("", !0),
          P(W_, {
            board: c(h),
            view: c(s),
            actor: e.actor,
            discussion: c(A)
          }, null, 8, ["board", "view", "actor", "discussion"]),
          !e.readOnly || !c(v) ? (y(), Q(yE, {
            key: 3,
            board: c(h),
            view: c(s),
            "read-only": e.readOnly,
            "can-comment": c(R)
          }, null, 8, ["board", "view", "read-only", "can-comment"])) : T("", !0),
          c(g) === "paste" && !e.readOnly && c(ce).clipboard.value ? (y(), Q(pj, {
            key: 4,
            board: c(h),
            actions: c(ce),
            view: c(s)
          }, null, 8, ["board", "actions", "view"])) : T("", !0),
          P(wO, {
            board: c(h),
            view: c(s),
            actor: e.actor,
            active: e.active,
            "read-only": e.readOnly,
            "can-create-task": e.canCreateTask,
            onTask: j
          }, null, 8, ["board", "view", "actor", "active", "read-only", "can-create-task"]),
          P(sj, {
            board: c(h),
            filename: e.filename,
            "read-only": e.readOnly
          }, null, 8, ["board", "filename", "read-only"]),
          c(E) && !c(re) && !c(g) && !e.readOnly && !c(U) ? (y(), Q(yj, {
            key: 5,
            selected: c(m),
            box: c(E),
            view: c(s),
            actor: e.actor,
            "can-create-task": e.canCreateTask,
            onTask: j,
            onRun: c(ce).run
          }, null, 8, ["selected", "box", "view", "actor", "can-create-task", "onRun"])) : T("", !0),
          c(v) ? (y(), Q(IE, {
            key: 6,
            board: c(h),
            view: c(s),
            "read-only": e.readOnly
          }, null, 8, ["board", "view", "read-only"])) : T("", !0),
          w("p", Ej, M(te.value), 1)
        ], 64)),
        c(k) ? (y(), $("p", Oj, M(c(k)), 1)) : c(Ce) && !c(J) && !c(v) && !c(g) ? (y(), $("div", jj, [
          w("span", Aj, M(c(f)("Plak om te verplaatsen")), 1),
          w("button", {
            type: "button",
            onClick: K[14] || (K[14] = (H) => c(C)(c(ce).moveHere))
          }, M(c(f)("Hier plaatsen")), 1),
          w("button", {
            type: "button",
            onClick: _
          }, M(c(f)("Annuleren")), 1)
        ])) : T("", !0)
      ], 64)) : T("", !0)
    ], 40, bj));
  }
}), Tj = { diagrams: KM, photoeditor: p_, whiteboards: Lj };
function Pj(e) {
  return e === "diagrams" ? v2.map(({ name: t, id: n }) => ({ id: n, name: t, page: mc(Hn(), n) })) : e === "whiteboards" ? Object.entries(yi).map(([t, { title: n }]) => ({
    id: t,
    name: n,
    items: Ac(t, { x: 0, y: 0 })
  })) : [];
}
function Ij(e, t) {
  const n = /* @__PURE__ */ $d(t), o = Tj[t.kind];
  if (!o) throw new Error("Unknown editor");
  const a = bp({ render: () => Jt(iw, { ...n, surface: o }) });
  return a.provide("library", { DiagramScene: Zi, BoardPreview: er, previews: Pj, samplePhoto: q2 }), a.mount(e), {
    update(s) {
      Object.assign(n, s);
    },
    unmount: () => a.unmount()
  };
}
export {
  Ij as mount
};
