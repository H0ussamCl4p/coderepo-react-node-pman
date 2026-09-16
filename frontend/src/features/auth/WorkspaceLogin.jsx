import { useEffect, useRef, useState } from "react";

export function WorkspaceLogin({ error = "", loading = false, onLogin = () => {} }) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [failed, setFailed] = useState(false);
	const wasLoading = useRef(false);

	useEffect(() => {
		if (wasLoading.current && !loading) setFailed(true);
		wasLoading.current = loading;
	}, [loading]);

	const message = error || (failed ? "We couldn’t sign you in. Check your email and password, then try again." : "");

	const submit = (event) => {
		event.preventDefault();
		setFailed(false);
		onLogin(email.trim(), password);
	};

	return (
		<main className="workspace-login-page">
			<section className="workspace-login-card" aria-labelledby="workspace-login-title">
				<div className="workspace-login-mark">
					<span
						aria-hidden="true"
						className="brand-date"
						style={{ background: "linear-gradient(135deg, #ea4335 0 72%, #c5221f 72%)" }}
					>
						⚡
					</span>
				</div>
				<h1 id="workspace-login-title">Sign in</h1>
				<p className="workspace-login-subtitle">to continue to PMan API Client</p>
				<form aria-busy={loading} onSubmit={submit}>
					<div className="outlined-input">
						<input
							aria-describedby={message ? "workspace-login-error" : undefined}
							aria-invalid={message ? "true" : undefined}
							autoComplete="username"
							data-testid="email-input"
							disabled={loading}
							id="workspace-email"
							inputMode="email"
							name="email"
							placeholder=" "
							required
							type="email"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
						/>
						<label htmlFor="workspace-email">Email</label>
					</div>
					<div className="outlined-input">
						<input
							aria-describedby={message ? "workspace-login-error" : undefined}
							aria-invalid={message ? "true" : undefined}
							autoComplete="current-password"
							className="workspace-password-input"
							data-testid="password-input"
							disabled={loading}
							id="workspace-password"
							name="password"
							placeholder=" "
							required
							type="password"
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
						<label htmlFor="workspace-password">Password</label>
					</div>
					{message && (
						<p className="workspace-login-error" id="workspace-login-error" role="alert">
							{message}
						</p>
					)}
					<div className="workspace-login-actions">
						<button className="primary-button" disabled={loading} type="submit">
							{loading ? "Signing in…" : "Next"}
						</button>
					</div>
					<p className="sr-only" role="status">
						{loading ? "Signing in, please wait." : ""}
					</p>
				</form>
			</section>
			<footer className="workspace-login-footer">
				<span>English (United States)</span>
				<span>Privacy</span>
				<span>Terms</span>
			</footer>
		</main>
	);
}
