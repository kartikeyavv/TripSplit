import React from "react";
export function Login() {
  const [msg, set] = React.useState("");
  async function login(e) {
    e.preventDefault();
    try {
      let auth = firebase.auth(),
        form = e.currentTarget,
        op = e.nativeEvent.submitter.value,
        email = form.elements.email.value.trim(),
        pass = form.elements.pass.value;
      if (op === "google")
        await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      else if (op === "reset") {
        await auth.sendPasswordResetEmail(email);
        return set("Check your email for reset instructions.");
      } else if (op === "create")
        await auth.createUserWithEmailAndPassword(email, pass);
      else await auth.signInWithEmailAndPassword(email, pass);
      location.reload();
    } catch (x) {
      set(x.code || "Check your connection or hosting setup.");
    }
  }
  return (
    <form onSubmit={login}>
      <button className="primary" value="google" formNoValidate>
        Continue with Google
      </button>
      <p>Or use email</p>
      <label>
        Email
        <input type="email" name="email" required />
      </label>
      <label>
        Password
        <input type="password" name="pass" minLength="6" required />
      </label>
      <button className="primary" value="email">
        Sign in
      </button>
      <button value="create">Create account</button>
      <button value="reset" formNoValidate>
        Reset password
      </button>
      <p>{msg}</p>
    </form>
  );
}
