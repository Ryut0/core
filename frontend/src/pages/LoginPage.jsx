import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { googleLogin, resend2fa, verify2fa } from "../services/authService";

const RESEND_COOLDOWN_SECONDS = 60;

function LoginPage() {
  const { signIn, completeSignIn, isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState("admin@core.local");
  const [password, setPassword] = useState("");
  const [requestId, setRequestId] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendCounter, setResendCounter] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!resendCounter) return undefined;
    const id = setInterval(() => {
      setResendCounter((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [resendCounter]);

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleCredentialsSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    try {
      const result = await signIn(email, password);
      if (result.requires2fa) {
        setRequestId(result.requestId);
        setStep(2);
        setResendCounter(RESEND_COOLDOWN_SECONDS);
        setInfo("Te enviamos un codigo de 6 digitos a tu correo.");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleOtpSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    try {
      const session = await verify2fa({ requestId, code });
      completeSignIn(session);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleResendOtp() {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const result = await resend2fa({ requestId });
      setResendCounter(result.cooldownSeconds || RESEND_COOLDOWN_SECONDS);
      setInfo(result.message || "Codigo reenviado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  async function handleGoogleSuccess(response) {
    try {
      setError("");
      setInfo("");
      const session = await googleLogin({ credential: response.credential });
      completeSignIn(session);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleGoogleError() {
    setError("No se pudo autenticar con Google.");
  }

  function backToStepOne() {
    setStep(1);
    setCode("");
    setRequestId("");
    setInfo("");
    setError("");
    setResendCounter(0);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded border bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-2xl font-semibold text-slate-800">Iniciar sesion</h2>
        <p className="mb-4 text-sm text-slate-500">
          {step === 1 ? "Paso 1 de 2: credenciales" : "Paso 2 de 2: codigo de verificacion"}
        </p>

        {step === 1 ? (
          <form className="space-y-4" onSubmit={handleCredentialsSubmit}>
            <div>
              <label className="mb-1 block text-sm text-slate-700">Email</label>
              <input
                className="w-full rounded border px-3 py-2"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-700">Contrasena</label>
              <input
                className="w-full rounded border px-3 py-2"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={loading}
              className="w-full rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-70"
              type="submit"
            >
              {loading ? "Validando..." : "Continuar"}
            </button>
            <div className="py-1 text-center text-xs text-slate-500">o</div>
            <div className="flex justify-center">
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
            </div>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={handleOtpSubmit}>
            <div>
              <label className="mb-1 block text-sm text-slate-700">Codigo OTP</label>
              <input
                className="w-full rounded border px-3 py-2 tracking-widest"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                required
              />
            </div>
            {info && <p className="text-sm text-blue-700">{info}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={backToStepOne}
                className="w-full rounded border px-4 py-2 text-slate-700 hover:bg-slate-100"
              >
                Volver
              </button>
              <button
                className="w-full rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700"
                type="submit"
              >
                Verificar codigo
              </button>
            </div>
            <button
              type="button"
              disabled={resending || resendCounter > 0}
              onClick={handleResendOtp}
              className="w-full rounded border px-4 py-2 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {resendCounter > 0
                ? `Reenviar codigo en ${resendCounter}s`
                : resending
                  ? "Reenviando..."
                  : "Reenviar codigo"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
