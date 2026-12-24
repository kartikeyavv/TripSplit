import React from "react";
import { createRoot } from "react-dom/client";
import { Login } from "./login";
import { cloud } from "./cloud";
import "./globals.css";
// @ts-nocheck
("use client");
import { useState as state, useEffect } from "react";
import { calc, guess } from "./math";
const cats = ["Stay", "Transport", "Food", "Activities", "Other", "Settlement"],
  colors = ["#7048e8", "#3185df", "#ed8035", "#14a986", "#c95594", "#16946e"],
  paths = [
    "M3 19V5M3 16H21V19M3 13H21V16M7 13V9H3M11 13V8H18Q21 8 21 11V13",
    "M3 11L6 5H18L21 11V18H3ZM3 11H21M6 14H8M16 14H18M5 18V20M19 18V20",
    "M4 3V9Q7 14 10 9V3M7 3V21M18 21V3Q13 7 14 13H18",
    "M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z",
    "M3 5H21V19H3ZM3 10H21M7 15H9",
    "M4 8H20L16 4M20 16H4L8 20",
    "M12 4V20M4 12H20",
    "M6 9L12 15L18 9",
    "M8 4L10 10L16 12L10 14L8 20L6 14L1 12L6 10ZM18 2V8M15 5H21M18 16V22M15 19H21",
    "M4 21V7H20V21ZM8 4H16V7M8 7V21M16 7V21",
    "M2 20V18Q2 14 8 14T14 18V20M8 4A4 4 0 1 0 8.01 4M16 5Q23 8 16 12M17 14Q22 15 22 20",
    "M12 3V15M7 10L12 15L17 10M4 15V21H20V15",
  ];
function I({ i }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[i]} />
    </svg>
  );
}
const money = (a) =>
    "₹" +
    (Math.abs(a) / 100).toLocaleString("en-IN", {
      minimumFractionDigits: a % 100 ? 2 : 0,
    }),
  demo = {
    name: "Goa Getaway",
    code: "demo",
    m: ["Kartikeya", "Ananya", "Rahul", "Meera"].map((n, i) => ({
      n,
      id: String(i),
    })),
    e: [
      ["Beachside dinner", 2400, 2, 1, "012"],
      ["Airport cab", 1600, 1, 0, "0123"],
      ["Sunset cruise", 3600, 3, 2, "023"],
      ["Ocean View Resort", 12000, 0, 0, "0123"],
      ["Cafe breakfast", 1200, 2, 3, "013"],
    ].map(([name, a, c, p, s], i) => ({
      name,
      a: a * 100,
      c,
      p: String(p),
      s: s.split(""),
      by: "0",
      id: i,
    })),
  };
export default function Home() {
  const [data, D] = state({ trips: [] }),
    [sample, S] = state(demo),
    [key, K] = state("demo"),
    [modal, M] = state(""),
    [tab, T] = state("Expenses"),
    [title, N] = state(""),
    [cat, C] = state(-1),
    [sel, L] = state([]),
    [amt, A] = state(""),
    [item, E] = state(null),
    [err, H] = state(""),
    [busy, B] = state(false),
    [filter, F] = state(-1);
  let t = data.trips.find((x) => x.code === key) || sample,
    test = t.code === "demo",
    me = test ? "0" : data.me,
    { rows, moves, total } = calc(t),
    member = (id) => rows.find((x) => x.id === id),
    you = member(me),
    who = (id) => (id === me ? "You" : member(id).n),
    category = cat < 0 ? guess(title) : cat;
  function open(m, x = null) {
    H("");
    E(x);
    M(m);
    N("");
    C(-1);
    L(rows.map((x) => x.id));
    A("");
  }
  function select(code) {
    K(code);
    localStorage.trip = code;
    T("Expenses");
    F(-1);
    open("");
  }
  async function api(b) {
    B(true);
    H("");
    try {
      if (test && ["add", "remove"].includes(b.op)) {
        const next = {
          ...sample,
          e:
            b.op === "add"
              ? [
                  { ...b, by: me, id: Date.now(), date: Date.now() },
                  ...sample.e,
                ]
              : sample.e.filter((x) => x.id !== b.id),
        };
        localStorage.example = JSON.stringify(next);
        S(next);
        open("");
        F(-1);
        return;
      }
      const r = await cloud(b);
      if (r.error)
        return H(
          b.op === "list" && r.error.startsWith("Sign in") ? "" : r.error,
        );
      D(r);
      if (b.op === "list") {
        if (!location.hash) K(localStorage.trip || r.trips[0]?.code || "demo");
      } else {
        if (location.hash) history.replaceState(null, "", "/");
        select(r.code);
      }
    } catch {
      H("Could not sync. Check your connection and refresh.");
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    if (localStorage.example) S(JSON.parse(localStorage.example));
    if (location.hash) open("Join trip");
    let off = () => {};
    fetch("/__/firebase/init.json")
      .then((r) => r.json())
      .then((config) => {
        if (!firebase.apps.length) firebase.initializeApp(config);
        off = firebase.auth().onAuthStateChanged((u) => {
          if (u) api({ op: "list" });
          else D({ trips: [] });
        });
      })
      .catch(() => H("Cloud services unavailable. Sample trip only."));
    let reload = () => {
      if (!document.querySelector("dialog") && window.firebase?.apps?.length)
        api({ op: "list" });
    };
    window.addEventListener("focus", reload);
    return () => {
      off();
      window.removeEventListener("focus", reload);
    };
  }, []);
  const avatar = (x) => (
    <span
      key={x.id}
      className="avatar"
      style={{
        background: ["#dfd4ff", "#ffd4af", "#bce8e1", "#ffcee3", "#bfdcff"][
          rows.indexOf(x) % 5
        ],
      }}
    >
      {x.n[0].toUpperCase()}
    </span>
  );
  function submit(ev) {
    ev.preventDefault();
    if (busy) return;
    let f = Object.fromEntries(new FormData(ev.target));
    if (modal === "Add expense")
      return api({
        op: "add",
        code: key,
        name: title.trim(),
        a: Math.round(+amt * 100),
        p: f.payer,
        s: sel,
        c: category,
      });
    api({ ...f, op: modal === "Join trip" ? "join" : "create" });
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <img src="/favicon.svg" />
            TallyRoam
          </strong>
          <button onClick={() => open("My trips")}>
            <I i={9} /> My trips <I i={7} />
          </button>
          <button
            aria-label="Install app"
            onClick={() => open("Install TallyRoam")}
          >
            <I i={11} />
            <span>Install app</span>
          </button>
          {!data.me ? (
            <button onClick={() => open("Sign in")}>Sign in</button>
          ) : (
            <button className="profile" onClick={() => open("My trips")}>
              {test ? "K" : you.n[0]}
            </button>
          )}
        </nav>
      </header>
      <main>
        {err && !modal && <p>{err}</p>}
        <section className="hero">
          <button className="tag" onClick={() => open("My trips")}>
            {test ? "Sample trip" : "Shared trip"} <I i={7} />
          </button>
          <h1>{t.name}</h1>
          <div className="line">
            <div className="faces">{rows.slice(0, 5).map(avatar)}</div>
            {rows.length} {rows.length === 1 ? "traveller" : "travellers"}
            <button
              className="invite"
              onClick={() => open(test ? "Create trip" : "Invite friends")}
            >
              <I i={6} />
              {test ? "New trip" : "Invite"}
            </button>
          </div>
        </section>
        <div className="stats">
          {[
            ["Total trip cost", total, 4],
            ["You paid", you.paid, 1],
            ["Your share", you.cost, 10],
            [
              you.b < 0 ? "You owe" : you.b ? "You get back" : "Settled",
              you.b,
              5,
            ],
          ].map(([l, v, i], j) => (
            <section key={l}>
              <small>{l}</small>
              <b>{money(v)}</b>
              <i style={{ color: colors[i] }}>
                <I i={i} />
              </i>
            </section>
          ))}
        </div>
        <div className="grid">
          <section className="panel">
            <div className="line">
              {["Expenses", "Balances"].map((z) => (
                <button
                  key={z}
                  className={tab === z ? "active" : "tab"}
                  onClick={() => T(z)}
                >
                  {z}
                </button>
              ))}
              <button
                className="primary push"
                onClick={() => open("Add expense")}
              >
                <I i={6} />
                Add expense
              </button>
            </div>
            {tab === "Expenses" ? (
              <>
                <div className="line sub">
                  {t.e.length} records
                  <select
                    aria-label="Filter categories"
                    value={filter}
                    onChange={(e) => F(+e.target.value)}
                  >
                    <option value="-1">All categories</option>
                    {cats.map((x, i) => (
                      <option key={x} value={i}>
                        {x}
                      </option>
                    ))}
                  </select>
                </div>
                {!t.e.some((x) => filter < 0 || filter === x.c) && (
                  <p>No entries here yet.</p>
                )}
                {t.e
                  .filter((x) => filter < 0 || filter === x.c)
                  .map((x) => (
                    <button
                      key={x.id}
                      className="row"
                      onClick={() => open("Details", x)}
                    >
                      <i style={{ color: colors[x.c] }}>
                        <I i={x.c} />
                      </i>
                      <div>
                        {x.name}
                        <small>
                          {who(x.p)} paid ·{" "}
                          {x.c === 5
                            ? "to " + who(x.s[0])
                            : "Split " + x.s.length + " ways"}
                        </small>
                      </div>
                      <div className="push">
                        {money(x.a)}
                        <small>
                          {x.c === 5
                            ? "Settled"
                            : x.s.includes(me)
                              ? "Your share " +
                                money(
                                  Math.floor(x.a / x.s.length) +
                                    (x.s.indexOf(me) < x.a % x.s.length
                                      ? 1
                                      : 0),
                                )
                              : "Excluded"}
                        </small>
                      </div>
                    </button>
                  ))}
              </>
            ) : (
              rows.map((x) => (
                <div className="row" key={x.id}>
                  {avatar(x)}
                  <div>
                    {who(x.id)}
                    <small>
                      Paid {money(x.paid)} · Share {money(x.cost)}
                    </small>
                  </div>
                  <div className="push">
                    {money(x.b)}
                    <small>
                      {x.b < 0 ? "owes" : x.b ? "gets back" : "settled"}
                    </small>
                  </div>
                </div>
              ))
            )}
          </section>
          <aside>
            <section className="panel">
              <h2>
                <I i={8} />
                Smart settle
              </h2>
              <p>
                {moves.length
                  ? moves.length + " suggested transfers to settle up"
                  : "All settled up"}
              </p>
              {moves.map(({ from, to, a }, i) => (
                <button
                  className="row"
                  key={i}
                  onClick={() => open("Transfer", { from, to, a })}
                >
                  {avatar(member(from.id))}
                  <div>
                    {who(from.id)} → {who(to.id)}
                  </div>
                  <b className="push">{money(a)}</b>
                </button>
              ))}
            </section>
            <section className="panel">
              <h2>Spending by category</h2>
              <div className="bar">
                {cats.slice(0, 5).map((x, i) => (
                  <div
                    key={x}
                    style={{
                      background: colors[i],
                      width:
                        (100 *
                          t.e
                            .filter((y) => y.c === i)
                            .reduce((s, y) => s + y.a, 0)) /
                          (total || 1) +
                        "%",
                    }}
                  />
                ))}
              </div>
              {cats.slice(0, 5).map((x, i) => {
                let v = t.e
                  .filter((y) => y.c === i)
                  .reduce((s, y) => s + y.a, 0);
                return v ? (
                  <p className="line" key={x}>
                    <em style={{ background: colors[i] }} />
                    {x}
                    <b className="push">{money(v)}</b>
                  </p>
                ) : null;
              })}
            </section>
          </aside>
        </div>
        <footer>Shared journeys. Fair expenses.<br />© 2026 TallyRoam · Made by kartikeyavv</footer>
      </main>
      {modal && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) open("");
          }}
        >
          <dialog open>
            <button className="close" disabled={busy} onClick={() => open("")}>
              ×
            </button>
            <h2>{modal}</h2>
            {modal === "Sign in" && <Login />}
            {modal === "My trips" && (
              <>
                {data.me && (
                  <button
                    onClick={async () => {
                      await firebase.auth().signOut();
                      location.replace("/");
                    }}
                  >
                    Sign out
                  </button>
                )}
                {[...data.trips, sample].map((x) => (
                  <button
                    key={x.code}
                    className="row"
                    onClick={() => select(x.code)}
                  >
                    {x.name} ·{" "}
                    {x.code === "demo" ? "Sample" : x.m.length + " members"}
                  </button>
                ))}
                <button className="primary" onClick={() => open("Create trip")}>
                  Create trip
                </button>
                <button onClick={() => open("Join trip")}>Join trip</button>
              </>
            )}
            {["Create trip", "Join trip", "Add expense"].includes(modal) &&
              (!data.me && modal !== "Add expense" ? (
                <Login />
              ) : (
                <form key={modal} onSubmit={submit}>
                  {modal === "Add expense" ? (
                    <>
                      <p>
                        {t.name}
                        {test ? " · Sample saved on this device" : ""}
                      </p>
                      <label>
                        Description
                        <input
                          required
                          pattern=".*\S.*"
                          maxLength={50}
                          placeholder="e.g. Airport taxi"
                          value={title}
                          onChange={(e) => N(e.target.value)}
                        />
                      </label>
                      <label>
                        Amount (₹)
                        <input
                          type="number"
                          required
                          inputMode="decimal"
                          step=".01"
                          min=".01"
                          max="1000000000"
                          value={amt}
                          onChange={(e) => A(e.target.value)}
                        />
                      </label>
                      <label>
                        Category
                        <select
                          value={cat}
                          onChange={(e) => C(+e.target.value)}
                        >
                          <option value="-1">
                            Auto · {cats[guess(title)]}
                          </option>
                          {cats.slice(0, 5).map((x, i) => (
                            <option key={x} value={i}>
                              {x}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Paid by
                        <select name="payer" defaultValue={me}>
                          {rows.map((x) => (
                            <option key={x.id} value={x.id}>
                              {who(x.id)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="line">
                        Split between
                        <button
                          type="button"
                          className="push"
                          onClick={() =>
                            L(
                              sel.length === rows.length
                                ? []
                                : rows.map((x) => x.id),
                            )
                          }
                        >
                          {sel.length === rows.length ? "Clear" : "All"}
                        </button>
                      </div>
                      {rows.map((x) => (
                        <label className="line" key={x.id}>
                          <input
                            type="checkbox"
                            checked={sel.includes(x.id)}
                            onChange={(e) =>
                              L(
                                e.target.checked
                                  ? [...sel, x.id]
                                  : sel.filter((y) => y !== x.id),
                              )
                            }
                          />
                          {who(x.id)}
                          <b className="push">
                            {sel.includes(x.id)
                              ? money(
                                  Math.floor(
                                    Math.round(+amt * 100) / sel.length,
                                  ) +
                                    (sel.indexOf(x.id) <
                                    Math.round(+amt * 100) % sel.length
                                      ? 1
                                      : 0),
                                )
                              : "—"}
                          </b>
                        </label>
                      ))}
                    </>
                  ) : (
                    <>
                      {modal === "Create trip" ? (
                        <label>
                          Trip name
                          <input required name="name" maxLength={50} />
                        </label>
                      ) : (
                        <label>
                          Invite code
                          <input
                            required
                            name="code"
                            defaultValue={location.hash.slice(1)}
                          />
                        </label>
                      )}
                      <label>
                        Your display name
                        <input required name="alias" maxLength={32} />
                      </label>
                      <p>Shared with your trip members.</p>
                    </>
                  )}
                  <button
                    disabled={busy || (modal === "Add expense" && !sel.length)}
                    className="primary"
                  >
                    {modal === "Add expense" ? "Save expense" : modal}
                  </button>
                </form>
              ))}
            {modal === "Invite friends" && (
              <>
                <p>
                  Anyone with site access and this code can join and see all
                  expenses.
                </p>
                <input readOnly value={key} />
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        location.origin + "/#" + key,
                      );
                      H("Link copied");
                    } catch {
                      H("Copy the code above.");
                    }
                  }}
                >
                  Copy invite link
                </button>
              </>
            )}
            {modal === "Details" && (
              <>
                <h3>
                  {item.name} · {money(item.a)}
                </h3>
                <p>
                  {cats[item.c]} · {who(item.p)} paid{" "}
                  {item.date
                    ? new Date(item.date).toLocaleDateString("en-IN")
                    : ""}
                </p>
                {item.s.map((id, i) => (
                  <p className="line" key={id}>
                    {who(id)}
                    <b className="push">
                      {money(
                        Math.floor(item.a / item.s.length) +
                          (i < item.a % item.s.length ? 1 : 0),
                      )}
                    </b>
                  </p>
                ))}
                {item.by === me && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Delete entry?") &&
                      api({ op: "remove", code: key, id: item.id })
                    }
                  >
                    Delete entry
                  </button>
                )}
              </>
            )}
            {modal === "Transfer" && (
              <>
                <h3>
                  {who(item.from.id)} → {who(item.to.id)} · {money(item.a)}
                </h3>
                <p>
                  Only the sender can record a completed transfer. TallyRoam
                  does not move money.
                </p>
                {item.from.id === me && (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() =>
                      api({
                        op: "add",
                        code: key,
                        name: "Repayment",
                        a: item.a,
                        c: 5,
                        p: me,
                        s: [item.to.id],
                      })
                    }
                  >
                    I have paid {money(item.a)}
                  </button>
                )}
              </>
            )}
            {modal === "Install TallyRoam" && (
              <>
                <p>
                  iPhone · Open in Safari, tap Share, then Add to Home Screen.
                </p>
                <p>
                  Android · Open in Chrome, tap ⋮, then Add to Home screen or
                  Install app.
                </p>
              </>
            )}
            {err && <p>{err}</p>}
          </dialog>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("app")).render(<Home />);
