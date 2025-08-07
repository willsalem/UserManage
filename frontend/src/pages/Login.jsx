import React, { useState } from "react";
import { useNavigate } from "react-router-dom";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

const handleCreateAccount = () => {
  navigate("/signup");
};


  const handleForgotPassword = () => {
    // Remplacez par votre logique
    console.log("Mot de passe oublié");
  };

  // Styles en ligne
  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      fontFamily: "ui-sans-serif, system-ui, sans-serif",
    },
    leftSection: {
      display: "none",
      "@media (min-width: 1024px)": {
        display: "flex",
      },
      width: "50%",
      background: "linear-gradient(to bottom right, #a855f7, #3b82f6, #06b6d4)",
      position: "relative",
      overflow: "hidden",
    },
    leftSectionVisible: {
      display: "flex",
      width: "50%",
      background: "linear-gradient(to bottom right, #a855f7, #3b82f6, #06b6d4)",
      position: "relative",
      overflow: "hidden",
    },
    circle1: {
      position: "absolute",
      top: "80px",
      left: "80px",
      width: "128px",
      height: "128px",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
    },
    circle2: {
      position: "absolute",
      top: "160px",
      right: "128px",
      width: "96px",
      height: "96px",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
    },
    circle3: {
      position: "absolute",
      bottom: "128px",
      left: "128px",
      width: "80px",
      height: "80px",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
    },
    circle4: {
      position: "absolute",
      bottom: "80px",
      right: "80px",
      width: "64px",
      height: "64px",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
    },
    leftContent: {
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      textAlign: "center",
      color: "white",
      padding: "48px",
      position: "relative",
      zIndex: 10,
    },
    rightSection: {
      flex: 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px",
      backgroundColor: "#f9fafb",
    },
    formContainer: {
      width: "100%",
      maxWidth: "448px",
      backgroundColor: "white",
      padding: "32px",
      borderRadius: "12px",
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
    },
    input: {
      width: "100%",
      height: "48px",
      padding: "12px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      fontSize: "14px",
      outline: "none",
      transition: "border-color 0.2s, box-shadow 0.2s",
    },
    inputFocus: {
      borderColor: "#9333ea",
      boxShadow: "0 0 0 3px rgba(147, 51, 234, 0.1)",
    },
    button: {
      width: "100%",
      height: "48px",
      background: "linear-gradient(to right, #a855f7, #3b82f6)",
      color: "white",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s",
      transform: "scale(1)",
    },
    buttonHover: {
      background: "linear-gradient(to right, #9333ea, #2563eb)",
      transform: "scale(1.05)",
    },
    link: {
      color: "#9333ea",
      textDecoration: "none",
      fontWeight: "500",
      cursor: "pointer",
      transition: "color 0.2s",
    },
    linkHover: {
      color: "#7c3aed",
    },
  };

  return (
    <div style={styles.container}>
      {/* Section gauche - Gradient de bienvenue */}
      <div
        style={
          window.innerWidth >= 1024
            ? styles.leftSectionVisible
            : styles.leftSection
        }
      >
        <div style={styles.circle1}></div>
        <div style={styles.circle2}></div>
        <div style={styles.circle3}></div>
        <div style={styles.circle4}></div>

        <div style={styles.leftContent}>
          <h1
            style={{
              fontSize: "36px",
              fontWeight: "700",
              marginBottom: "16px",
            }}
          >
            Welcome Page
          </h1>
          <p style={{ fontSize: "18px", opacity: "0.9", marginBottom: "32px" }}>
            Sign in to Your Account
          </p>
          <div style={{ fontSize: "14px", opacity: "0.8" }}>
            www.yoursite.com
          </div>
        </div>
      </div>

      {/* Section droite - Formulaire de connexion */}
      <div style={styles.rightSection}>
        <div style={styles.formContainer}>
          {/* En-tête mobile */}
          <div
            style={{
              display: window.innerWidth < 1024 ? "block" : "none",
              textAlign: "center",
              marginBottom: "24px",
            }}
          >
            <h1
              style={{
                fontSize: "24px",
                fontWeight: "700",
                color: "#1f2937",
                marginBottom: "8px",
              }}
            >
              Nous sommes ravi de vous revoir !
            </h1>
            <p style={{ color: "#6b7280" }}>Connectez-vous à votre compte</p>
          </div>

          {/* Salutation */}
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <p style={{ color: "#6b7280" }}>Bienvenue !</p>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "600",
                color: "#1f2937",
                marginTop: "8px",
              }}
            >
              <span style={{ color: "#9333ea" }}>Connexion</span> à votre compte
            </h2>
          </div>

          {/* Formulaire de connexion */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                onFocus={(e) =>
                  Object.assign(e.target.style, styles.inputFocus)
                }
                onBlur={(e) => Object.assign(e.target.style, styles.input)}
                required
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                onFocus={(e) =>
                  Object.assign(e.target.style, styles.inputFocus)
                }
                onBlur={(e) => Object.assign(e.target.style, styles.input)}
                required
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "14px",
                marginBottom: "16px",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ marginRight: "8px", accentColor: "#9333ea" }}
                />
                <span style={{ color: "#6b7280" }}>Se souvenir de moi</span>
              </label>
              <span
                onClick={handleForgotPassword}
                style={styles.link}
                onMouseEnter={(e) =>
                  (e.target.style.color = styles.linkHover.color)
                }
                onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
              >
                Mot de passe oublié ?
              </span>
            </div>

            <button
              type="submit"
              style={styles.button}
              onMouseEnter={(e) => {
                Object.assign(e.target.style, styles.buttonHover);
              }}
              onMouseLeave={(e) => {
                Object.assign(e.target.style, styles.button);
              }}
            >
              Se Connecter
            </button>
          </form>

          {/* Lien Créer un compte */}
          <div style={{ textAlign: "center", paddingTop: "16px" }}>
            <span
              onClick={handleCreateAccount}
              style={styles.link}
              onMouseEnter={(e) =>
                (e.target.style.color = styles.linkHover.color)
              }
              onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
            >
              Créer un compte
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
