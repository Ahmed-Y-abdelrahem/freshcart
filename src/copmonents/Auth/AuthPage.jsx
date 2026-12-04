import { useContext, useState } from 'react';
import axios from 'axios';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';

const api = 'https://ecommerce.routemisr.com/api/v1/auth';
const normalizePhone = (value = '') => value.trim().replace(/[\s()-]/g, '').replace(/^(?:\+20|0020)(?:0)?/, '0');
const email = Yup.string().trim().email('Enter a valid email address.').required('Enter your email address.');
const signInSchema = Yup.object({
  email,
  password: Yup.string().required('Enter your password.'),
});
const signUpSchema = Yup.object({
  name: Yup.string().trim().min(3, 'Use at least 3 characters.').required('Enter your name.'),
  email,
  phone: Yup.string().required('Enter your mobile number.').test('mobile', 'Enter an Egyptian mobile number such as 01012345678.', (value) => !value || /^01[0125]\d{8}$/.test(normalizePhone(value))),
  password: Yup.string().min(6, 'Use at least 6 characters.').required('Create a password.'),
  rePassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords do not match.').required('Confirm your password.'),
});
const fields = {
  name: { label: 'Full name', autoComplete: 'name', placeholder: 'Your full name' },
  email: { label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  phone: { label: 'Mobile number', type: 'tel', autoComplete: 'tel', placeholder: '01012345678' },
  password: { label: 'Password', type: 'password' },
  rePassword: { label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
};

function AuthField({ name, form, signUp }) {
  const [visible, setVisible] = useState(false);
  const { label, type = 'text', autoComplete, placeholder } = fields[name];
  const isPassword = type === 'password';
  const error = form.touched[name] && form.errors[name];
  const hint = signUp && name === 'password' ? 'Use at least 6 characters.' : '';
  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className="auth-input">
        <input {...form.getFieldProps(name)} id={name} type={visible ? 'text' : type}
          placeholder={placeholder} autoComplete={autoComplete || (signUp ? 'new-password' : 'current-password')}
          aria-invalid={Boolean(error)} aria-describedby={error || hint ? name + '-help' : undefined} required />
        {isPassword && <button type="button" className="password-toggle" onClick={() => setVisible(!visible)}
          aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()} aria-controls={name}>
          {visible ? 'Hide' : 'Show'}
        </button>}
      </div>
      <p id={name + '-help'} className={error ? 'field-error' : 'field-hint'}>{error || hint}</p>
    </div>
  );
}

export default function AuthPage({ signUp = false }) {
  const { setuserLogin } = useContext(UserContext);
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const names = signUp ? ['name', 'email', 'phone', 'password', 'rePassword'] : ['email', 'password'];
  const form = useFormik({
    initialValues: Object.fromEntries(names.map((name) => [name, ''])),
    validationSchema: signUp ? signUpSchema : signInSchema,
    onSubmit: async (values) => {
      setError('');
      const payload = { ...values, email: values.email.trim() };
      if (signUp) {
        payload.name = values.name.trim();
        payload.phone = normalizePhone(values.phone);
      }

      try {
        const { data } = await axios.post(api + (signUp ? '/signup' : '/signin'), payload, { timeout: 12000 });
        if (typeof data.token === 'string' && data.token.trim()) {
          localStorage.setItem('userToken', data.token);
          setuserLogin(data.token);
          navigate(state?.from || '/', { replace: true });
        } else if (signUp) {
          navigate('/login', { replace: true, state: { from: state?.from, created: true } });
        } else {
          setError('We could not start your session. Please try again.');
        }
      } catch (requestError) {
        const response = requestError.response;
        const message = response?.data?.errors?.msg || response?.data?.message;
        if (!signUp && [400, 401].includes(response?.status)) {
          setError('That email and password did not match. Please try again.');
        } else if (response?.status < 500 && typeof message === 'string') {
          setError(message);
        } else {
          setError('We could not reach FreshCart. Check your connection and try again.');
        }
      }
    },
  });

  return (
    <section className="auth-layout">
      <div className="auth-visual">
        <div><span className="fc-eyebrow">FreshCart</span><p>Find something<br />worth adding.</p></div>
      </div>
      <div className="auth-panel">
        <Link to="/" className="fc-back">← Back to shop</Link>
        <h1>{signUp ? 'Create an account' : 'Welcome back'}</h1>
        <p className="auth-intro">{signUp ? 'Save favourites and make checkout easier.' : 'Sign in to your FreshCart account.'}</p>
        {state?.created && <p role="status" className="auth-success">Your account is ready. Sign in to continue.</p>}
        <form noValidate onSubmit={form.handleSubmit} aria-busy={form.isSubmitting}>
          {names.map((name) => <AuthField key={name} name={name} form={form} signUp={signUp} />)}
          {!signUp && <Link className="auth-forgot" to="/forgetpass">Forgot password?</Link>}
          {error && <p role="alert" className="auth-error">{error}</p>}
          <button type="submit" className="fc-button auth-submit" disabled={form.isSubmitting}>
            {form.isSubmitting ? (signUp ? 'Creating account…' : 'Signing in…') : (signUp ? 'Create account' : 'Sign in')}
          </button>
        </form>
        <p className="auth-switch">
          {signUp ? 'Already have an account?' : 'New to FreshCart?'}{' '}
          <Link to={signUp ? '/login' : '/contact'} state={{ from: state?.from }}>{signUp ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </section>
  );
}
