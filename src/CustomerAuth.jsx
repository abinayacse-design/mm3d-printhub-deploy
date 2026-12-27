
import { useState } from "react";
import { supabase } from "./supabase";

function CustomerAuth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Login successful!");
        onLogin(data.user);
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            phone,
            role: "customer"
          }
        }
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Registration successful! Check your email if confirmation is enabled."
        );
      }
    }
  }

  return (
    <div className="customer-auth">
      <button
        type="button"
        className="back-home-btn"
        onClick={() => window.location.reload()}
      >
        ← Back to Home
      </button>

      <h2>{isLogin ? "Customer Login" : "Create Account"}</h2>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <input
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          {isLogin ? "Login" : "Register"}
        </button>
      </form>

      <p>{message}</p>

      <button
        type="button"
        className="auth-toggle"
        onClick={() => {
          setIsLogin(!isLogin);
          setMessage("");
        }}
      >
        {isLogin
          ? "Create a new account"
          : "Already have an account? Login"}
      </button>
    </div>
  );
}

export default CustomerAuth;
