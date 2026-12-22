export async function cloud(b) {
  const me = firebase.auth().currentUser?.uid;
  if (!me) return { error: "Sign in to use shared trips." };
  let trips = firebase.firestore().collection("trips"),
    code = b.code,
    alias = (b.alias || "").trim();
  if (b.op === "create" || b.op === "join") {
    if (!alias) return { error: "Enter your name." };
    let user = { id: me, n: alias };
    if (b.op === "create") {
      code = crypto.randomUUID();
      await trips.doc(code).set({ name: b.name.trim(), ids: [me], m: [user] });
    } else {
      code = code.trim();
      if (!/^[a-f0-9-]{36}$/.test(code))
        return { error: "Check your invitation code." };
      const add = firebase.firestore.FieldValue.arrayUnion;
      if (
        !(await trips.where("ids", "array-contains", me).get()).docs.some(
          (d) => d.id === code,
        )
      )
        await trips.doc(code).update({ ids: add(me), m: add(user) });
    }
  }
  if (b.op === "add") {
    const { name, a, p, s, c } = b;
    await trips
      .doc(code)
      .collection("entries")
      .add({ name, a, p, s, c, by: me, date: Date.now() });
  }
  if (b.op === "remove")
    await trips.doc(code).collection("entries").doc(String(b.id)).delete();
  const groups = await trips.where("ids", "array-contains", me).get();
  return {
    me,
    code,
    trips: await Promise.all(
      groups.docs.map(async (g) => ({
        ...g.data(),
        code: g.id,
        e: (
          await g.ref.collection("entries").orderBy("date", "desc").get()
        ).docs.map((d) => ({ ...d.data(), id: d.id })),
      })),
    ),
  };
}
