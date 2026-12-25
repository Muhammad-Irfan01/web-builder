import { useEffect, useRef } from 'react';
import { contact as contactApi } from '../lib/api';

/**
 * A page made in the page editor (plain HTML and CSS). Its forms have nowhere to post to: submitting one used to
 * reload the page and lose what the visitor typed. Every form on such a page is sent to the store as an enquiry
 * (a lead in the CRM) instead, and the visitor sees a confirmation.
 */
export function TemplatePage({ html, css }: { html: string; css?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const onSubmit = async (event: Event) => {
      const form = event.target as HTMLFormElement;
      if (!form || form.tagName !== 'FORM') return;
      event.preventDefault();
      if (form.dataset.sfSending === '1') return;

      const lines: string[] = [];
      let name = '', email = '', phone = '';
      form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea').forEach((el) => {
        const type = (el.getAttribute('type') || '').toLowerCase();
        if (['submit', 'button', 'hidden', 'password', 'file'].includes(type)) return;
        if ((type === 'checkbox' || type === 'radio') && !(el as HTMLInputElement).checked) return;
        const value = (el.tagName === 'SELECT' ? (el as HTMLSelectElement).selectedOptions[0]?.textContent : el.value)?.trim() || '';
        if (!value) return;
        const label = (el.getAttribute('placeholder') || el.getAttribute('aria-label') || el.getAttribute('name') || el.id || 'Field').trim();
        const hint = `${label} ${el.getAttribute('name') || ''} ${type}`.toLowerCase();
        if (!email && (type === 'email' || /e-?mail/.test(hint))) email = value;
        else if (!phone && (type === 'tel' || /phone|mobile|whatsapp|tel\b/.test(hint))) phone = value;
        else if (!name && /name/.test(hint)) name = value;
        lines.push(`${label}: ${value}`);
      });

      const note = form.querySelector<HTMLElement>('[data-sf-form-note]') || form.appendChild(Object.assign(document.createElement('p'), { style: 'margin-top:12px;font-size:0.9rem;' }));
      note.setAttribute('data-sf-form-note', '');
      if (!email && !phone) { note.textContent = 'Please add a phone number or an email address so we can reach you.'; return; }

      const button = form.querySelector<HTMLButtonElement>('button[type="submit"], button:not([type]), input[type="submit"]');
      const subject = (button?.textContent || (button as any)?.value || 'Website enquiry').trim().slice(0, 150);
      form.dataset.sfSending = '1';
      if (button) button.disabled = true;
      note.textContent = 'Sending…';
      try {
        await contactApi.send({ name: (name || email || phone).slice(0, 120), email: email || undefined, phone: phone ? phone.slice(0, 30) : undefined, subject, message: lines.join('\n').slice(0, 4000) || subject });
        form.reset();
        note.textContent = 'Thank you! We have received your request and will contact you shortly.';
      } catch {
        note.textContent = 'This could not be sent. Please try again in a moment.';
      } finally {
        form.dataset.sfSending = '';
        if (button) button.disabled = false;
      }
    };
    root.addEventListener('submit', onSubmit);
    return () => root.removeEventListener('submit', onSubmit);
  }, [html]);

  return (
    <div className="grapesjs-storefront-wrapper" ref={ref}>
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
