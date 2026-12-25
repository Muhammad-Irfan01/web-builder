import { useState } from 'react';
import { contact as contactApi } from '../lib/api';

/**
 * "Send us a message" on the contact page. The message goes to the store's CRM as a lead; the form used to show
 * "Thank you" without sending anything.
 */
export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setState('sending');
    try {
      await contactApi.send(form);
      setState('sent');
    } catch {
      setState('idle');
      setError('Your message could not be sent. Please try again in a moment.');
    }
  };

  if (state === 'sent') {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
        <p>Thank you! We'll get back to you shortly.</p>
      </div>
    );
  }

  return (
    <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} onSubmit={submit}>
      <input className="sf-input" placeholder="Your Name" maxLength={120} value={form.name} onChange={(e) => set('name', e.target.value)} required />
      <input className="sf-input" type="email" placeholder="Your Email" maxLength={254} value={form.email} onChange={(e) => set('email', e.target.value)} required />
      <input className="sf-input" placeholder="Subject" maxLength={150} value={form.subject} onChange={(e) => set('subject', e.target.value)} required />
      <textarea className="sf-input" rows={5} placeholder="Your Message" maxLength={4000} style={{ resize: 'none' }} value={form.message} onChange={(e) => set('message', e.target.value)} required />
      {error && <p style={{ color: '#f87171', fontSize: '0.85rem' }}>{error}</p>}
      <button type="submit" className="sf-btn-primary" style={{ justifyContent: 'center' }} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
