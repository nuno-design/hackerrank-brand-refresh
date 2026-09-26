import { BRAND_BLOCK_WIDTH, BRAND_BLOCK_HEIGHT } from "./brandGeometry";
import { useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import './AuthPage.css';
import AuthGlass from './AuthGlass';

export default function AuthPage({ signup }) {
  const [showPassword, setShowPassword] = useState(false);
  const [reset, setReset] = useState(false);
  const [notice, setNotice] = useState('');
  const heading = reset ? 'Reset your password.' : signup ? 'Start your free trial' : 'Good to have\nyou back.';
  function submit(event) {
    event.preventDefault();
    setNotice(reset ? 'This is a preview. Password reset emails are not sent yet.' : 'This is a preview. Account authentication is not connected yet.');
  }
  return <div className="auth-page">
    <header className="auth-header"><a className="auth-brand" href="/hiring/chakra" aria-label="HackerRank home"><svg viewBox="0 0 32 20" fill="none" aria-hidden="true"><path d="M4.19141 0.25V7.90234H10.8857V0.25H14.8271V19.75H10.8857V12.1621H4.19141V19.75H0.25V0.25H4.19141Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="0.5" /><rect x="19" width={BRAND_BLOCK_WIDTH} height={BRAND_BLOCK_HEIGHT} fill="var(--primary-cta)" /></svg></a><a href={signup ? '/sign-in' : '/sign-up'}>{signup ? 'Already have an account?' : 'New to HackerRank?'} <strong className="raised-button">{signup ? 'Log in' : 'Sign up'}</strong></a></header>
    <main id="main" className="auth-main">
      <AuthGlass />
      <section className="auth-form-panel" aria-labelledby="auth-title">
        
        <h1 id="auth-title">{heading}</h1>
        <p className="auth-intro">{reset ? 'Enter the email you use for your account.' : signup ? 'No credit card required. Sign up with your work email.' : 'Log in to continue your conversations.'}</p>
        <form onSubmit={submit} onChange={() => setNotice('')}>
          {signup && !reset && <label>Full name<input name="name" placeholder="Enter your full name" autoComplete="name" required /></label>}
          <label>Work email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label>
          {!reset && !signup && <label>Password<div className="auth-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} placeholder={signup ? 'At least 8 characters' : 'Enter your password'} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>}
          {!signup && !reset && <button className="auth-forgot" type="button" onClick={() => { setReset(true); setNotice(''); }}>Forgot password?</button>}
          <button className="auth-submit" type="submit">{reset ? 'Send reset link' : signup ? 'Sign up' : 'Log in'}<ArrowRight size={15} /></button>
        </form>
        {reset ? <button className="auth-forgot" type="button" onClick={() => { setReset(false); setNotice(''); }}>Back to log in</button> : <>
          <div className="auth-or"><span />{signup ? 'Or sign up with' : 'Or log in with'}<span /></div>
          <div className="auth-providers"><button className="raised-button" type="button" onClick={() => setNotice('Google sign-in is not connected in this preview.')}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.31 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.39 13.91a6 6 0 0 1 0-3.82V7.5H3.04a10 10 0 0 0 0 9l3.35-2.59Z"/><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.61 9.61 0 0 0 12 2a10 10 0 0 0-8.96 5.5l3.35 2.59C7.18 7.72 9.39 5.96 12 5.96Z"/></svg>Google</button><button className="raised-button" type="button" onClick={() => setNotice('Microsoft sign-in is not connected in this preview.')}><span className="auth-microsoft" aria-hidden="true"><i /><i /><i /><i /></span>Microsoft</button></div>
        </>}
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        {signup && <p className="auth-terms">By signing up, you agree to our <a href="https://www.hackerrank.com/msa/">master subscription agreement</a> and <a href="https://www.hackerrank.com/privacy/">privacy policy</a>.</p>}
      
      </section>
    </main>
    <section className="auth-trust" aria-label="Trusted companies"><p>Trusted by thousands of companies</p><div>{[['airbnb', 'Airbnb'], ['stripe', 'Stripe'], ['snap', 'Snap Inc.'], ['canva', 'Canva'], ['atlassian', 'Atlassian'], ['goldman-sachs', 'Goldman Sachs']].map(([file, name]) => <span key={file} className="auth-company-logo" role="img" aria-label={name} style={{ '--company-logo': "url('/assets/auth/" + file + ".svg')" }} />)}</div></section>
  </div>;
}
