'use client';

import { useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useInView } from '@/shared/hooks/useInView';
import {
  FiSend,
  FiMail,
  FiLoader,
  FiCheck,
  FiX,
  FiExternalLink,
  FiCopy,
  FiCalendar,
  FiPhone,
  FiMapPin,
  FiGithub,
  FiTwitter,
  FiLinkedin,
  FiFileText,
  SiDiscord,
  FiAlertCircle,
} from '@/shared/ui/Icon';
import { useContactForm } from '../model/useContactForm';
import type { ContactFormData } from '../model/contacts';
import { fieldConfigs, contactItems, socialLinks } from '@/entities/contact';
import type { ContactInfoItem } from '@/entities/contact';

// Mirrors the hook: the confirmation line is shown only when the auto-reply template is configured.
const hasAutoReply = Boolean(process.env.NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID);

const iconMap = {
  calendar: FiCalendar,
  mail: FiMail,
  phone: FiPhone,
  mapPin: FiMapPin,
  file: FiFileText,
  github: FiGithub,
  twitter: FiTwitter,
  linkedin: FiLinkedin,
  discord: SiDiscord,
} as const;

/*  Form Field ─ */

function FormField({
  config,
  value,
  error,
  touched,
  onChange,
  onBlur,
}: {
  config: (typeof fieldConfigs)[0];
  value: string;
  error?: string;
  touched?: boolean;
  onChange: (name: keyof ContactFormData, value: string) => void;
  onBlur: (name: keyof ContactFormData) => void;
}) {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    onChange(config.name, e.target.value);
  };

  const isError = Boolean(error && touched);

  const inputBase = [
    'w-full resize-y rounded-[6px] border bg-[var(--bg-elevated)] px-3 py-[0.7rem] font-sans text-base text-[var(--text)] transition-[border-color,background-color] duration-150 placeholder:text-[var(--text-dim)] focus:border-[var(--border-hover)] focus:bg-[var(--bg)] focus:outline-none sm:text-[0.88rem]',
    isError ? 'border-[var(--accent-danger)]' : 'border-[var(--border)]',
  ].join(' ');

  return (
    <div className="relative flex flex-col gap-[0.4rem]" data-field={config.name}>
      <label
        className="text-[0.8rem] font-medium text-[var(--text-secondary)]"
        htmlFor={config.name}
      >
        {config.label}
        {config.required && (
          <span className="ml-[0.2rem] text-[var(--text-dim)]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {config.type === 'textarea' ? (
        <textarea
          id={config.name}
          name={config.name}
          className={`${inputBase} min-h-[144px] leading-[1.65]`}
          value={value}
          onChange={handleChange}
          onBlur={() => onBlur(config.name)}
          placeholder={config.placeholder}
          rows={5}
          maxLength={config.maxLength}
          aria-invalid={isError ? 'true' : 'false'}
          aria-describedby={isError ? `${config.name}-error` : undefined}
          aria-required={config.required}
        />
      ) : config.type === 'select' ? (
        <div className="relative">
          <select
            id={config.name}
            name={config.name}
            className={`${inputBase} cursor-pointer appearance-none`}
            value={value}
            onChange={handleChange}
            onBlur={() => onBlur(config.name)}
            aria-invalid={isError ? 'true' : 'false'}
            aria-describedby={isError ? `${config.name}-error` : undefined}
            aria-required={config.required}
          >
            <option value="" disabled>
              {config.placeholder}
            </option>
            {config.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span
            className="pointer-events-none absolute right-[0.85rem] top-1/2 -translate-y-1/2 text-[0.7rem] text-[var(--text-ghost)]"
            aria-hidden="true"
          >
            ▾
          </span>
        </div>
      ) : (
        <input
          id={config.name}
          name={config.name}
          type={config.type}
          className={inputBase}
          value={value}
          onChange={handleChange}
          onBlur={() => onBlur(config.name)}
          placeholder={config.placeholder}
          maxLength={config.maxLength}
          aria-invalid={isError ? 'true' : 'false'}
          aria-describedby={isError ? `${config.name}-error` : undefined}
          aria-required={config.required}
        />
      )}

      {config.maxLength && config.type !== 'select' && value.length >= config.maxLength * 0.75 && (
        <div
          className={`pointer-events-none absolute bottom-[0.45rem] font-mono text-[10px] text-[var(--text-dim)] ${
            config.type === 'textarea' ? 'right-[0.85rem]' : 'right-[0.7rem]'
          }`}
          aria-hidden="true"
        >
          {value.length} / {config.maxLength}
        </div>
      )}

      {isError && (
        <p
          id={`${config.name}-error`}
          className="m-0 flex items-center gap-[0.35rem] text-[0.68rem] text-[var(--accent-danger)]"
          role="alert"
        >
          <FiX size={10} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/*  Contact Form ── */

function ContactForm() {
  const { submit, isSubmitting, isSuccess, delivery, error, reset } = useContactForm();

  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: 'general',
    message: '',
  });
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormData, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const validateField = useCallback(
    (name: keyof ContactFormData, val: string): string | undefined => {
      const config = fieldConfigs.find((f) => f.name === name);
      if (!config) return undefined;
      if (config.required && !val.trim()) return `${config.label} is required`;
      if (name === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))
        return 'Please enter a valid email address';
      if (config.maxLength && val.length > config.maxLength)
        return `${config.label} must be ${config.maxLength} characters or less`;
      return undefined;
    },
    [],
  );

  const handleChange = useCallback(
    (name: keyof ContactFormData, val: string) => {
      setFormData((prev) => ({ ...prev, [name]: val }));
      if (touched[name]) {
        setErrors((prev) => ({ ...prev, [name]: validateField(name, val) }));
      }
    },
    [touched, validateField],
  );

  const handleBlur = useCallback(
    (name: keyof ContactFormData) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      setErrors((prev) => ({ ...prev, [name]: validateField(name, formData[name]) }));
    },
    [formData, validateField],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Partial<Record<keyof ContactFormData, string>> = {};
    let hasErrors = false;
    fieldConfigs.forEach((config) => {
      const err = validateField(config.name, formData[config.name]);
      if (err) {
        newErrors[config.name] = err;
        hasErrors = true;
      }
    });
    setTouched(fieldConfigs.reduce((acc, f) => ({ ...acc, [f.name]: true }), {}));
    setErrors(newErrors);
    if (hasErrors) {
      const first = fieldConfigs.find((f) => newErrors[f.name]);
      if (first) {
        (
          document.querySelector(
            `[data-field="${first.name}"] input, [data-field="${first.name}"] textarea, [data-field="${first.name}"] select`,
          ) as HTMLElement
        )?.focus();
      }
      return;
    }
    await submit(formData);
  };

  const handleReset = () => {
    setFormData({ name: '', email: '', subject: 'general', message: '' });
    setTouched({});
    setErrors({});
    reset();
  };

  if (isSuccess) {
    return (
      <div
        className="flex min-h-[360px] flex-col items-start justify-center border-y border-[var(--border)] py-10"
        role="status"
        aria-live="polite"
      >
        <FiCheck className="mb-5 text-[var(--accent-success)]" size={26} />
        <h3 className="m-0 font-display text-[1.8rem] font-medium tracking-[var(--tracking-tight)] text-[var(--text)]">
          {delivery === 'sent' ? 'Message sent' : 'Email draft ready'}
        </h3>
        <p className="m-0 max-w-[42ch] text-[0.82rem] leading-[1.55] text-muted-foreground">
          {delivery === 'sent'
            ? `Thanks for reaching out — I usually reply within a day.${hasAutoReply ? ' A confirmation is on its way to your inbox.' : ''}`
            : 'Your email app should open with the message filled in. Send it there to finish.'}
        </p>
        <button
          onClick={handleReset}
          type="button"
          className="mt-4 inline-flex cursor-pointer items-center gap-2 border-b border-[var(--border)] bg-transparent py-2 text-[0.8rem] text-[var(--text-secondary)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)]"
        >
          <FiSend size={13} aria-hidden="true" />
          send another
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-[1.1rem]" noValidate>
      <div className="mb-2 flex flex-col gap-2 border-b border-[var(--border)] pb-5">
        <h3
          id="form-title"
          className="m-0 font-display text-[1.5rem] font-medium tracking-[var(--tracking-tight)] text-[var(--text)]"
        >
          Send a note
        </h3>
        <p className="m-0 text-[0.82rem] leading-relaxed text-[var(--text-secondary)]">
          A little context helps me get back to you with a useful answer.
        </p>
      </div>
      <div className="flex flex-col gap-5" role="group" aria-labelledby="form-title">
        <div className="grid grid-cols-2 gap-4 max-[560px]:grid-cols-1">
          <FormField
            config={fieldConfigs[0]}
            value={formData.name}
            error={errors.name}
            touched={touched.name}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          <FormField
            config={fieldConfigs[1]}
            value={formData.email}
            error={errors.email}
            touched={touched.email}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </div>
        <FormField
          config={fieldConfigs[2]}
          value={formData.subject}
          error={errors.subject}
          touched={touched.subject}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        <FormField
          config={fieldConfigs[3]}
          value={formData.message}
          error={errors.message}
          touched={touched.message}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      </div>

      {error && (
        <div
          className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--accent-danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--accent-danger)_10%,transparent)] px-[0.8rem] py-[0.55rem] text-[0.75rem] text-[var(--accent-danger)]"
          role="alert"
        >
          <FiAlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        className="group inline-flex min-h-10 cursor-pointer items-center justify-center gap-2.5 self-start rounded-[6px] border border-[var(--text)] bg-[var(--text)] px-4 py-2 text-[13px] font-medium text-[var(--bg)] transition-[opacity,transform] duration-150 hover:opacity-88 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <span className="inline-flex items-center justify-center" aria-hidden="true">
              <FiLoader size={15} className="animate-spin" />
            </span>
            <span>Sending…</span>
          </>
        ) : (
          <>
            <span>Send message</span>
            <FiSend
              size={14}
              className="transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </>
        )}
      </button>
    </form>
  );
}

/*  Aside ─ three clearly different kinds of content:
    1. Actions   (schedule a call, resume)  → boxed buttons
    2. Details   (email, phone, location)   → plain label / value rows, no icons
    3. Profiles  (social networks)          → small bordered chips            */

const ACTION_ICONS: ReadonlyArray<ContactInfoItem['icon']> = ['calendar', 'file'];

// The call goes first, anything else that is an action (e.g. resume) follows.
const actionItems = contactItems
  .filter((item) => ACTION_ICONS.includes(item.icon))
  .sort((a, b) => Number(b.icon === 'calendar') - Number(a.icon === 'calendar'));
const detailItems = contactItems.filter((item) => !ACTION_ICONS.includes(item.icon));

const focusRing =
  'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]';

const sectionLabel = 'm-0 mb-3 text-[0.72rem] font-medium text-[var(--text-dim)]';

function ActionButton({ item }: { item: ContactInfoItem }) {
  const IconComponent = iconMap[item.icon];
  const primary = item.icon === 'calendar';

  const className = `group flex items-center gap-3.5 rounded-[var(--radius-sm)] border bg-[var(--bg-elevated)] px-4 py-3.5 text-inherit no-underline transition-[border-color,background-color] duration-200 hover:border-[var(--text)] hover:bg-[var(--glass-hover)] ${focusRing} ${
    primary ? 'border-[var(--border-hover)]' : 'border-[var(--border)]'
  }`;

  const content = (
    <>
      <span
        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors ${
          primary
            ? 'bg-[var(--text)] text-[var(--bg)]'
            : 'border border-[var(--border)] text-[var(--text-secondary)] group-hover:text-[var(--text)]'
        }`}
        aria-hidden="true"
      >
        <IconComponent size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.9rem] font-medium leading-[1.3] text-[var(--text)]">
          {item.title}
        </span>
        <span className="mt-[0.2rem] block truncate text-[0.75rem] text-[var(--text-secondary)]">
          {item.subtitle}
        </span>
      </span>
      <FiExternalLink
        size={13}
        className="shrink-0 text-[var(--text-dim)] transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--text)]"
        aria-hidden="true"
      />
    </>
  );

  if (!item.href) return <div className={className}>{content}</div>;

  return (
    <a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      className={className}
      aria-label={item.actionLabel ? `${item.actionLabel} ${item.title}` : item.title}
    >
      {content}
    </a>
  );
}

function DetailRow({ item }: { item: ContactInfoItem }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!item.copyText) return;
    try {
      await navigator.clipboard.writeText(item.copyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }, [item.copyText]);

  return (
    <div className="flex flex-col gap-1 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="shrink-0 text-[0.76rem] text-[var(--text-dim)] sm:w-[5.5rem]">{item.title}</dt>
      <dd className="m-0 flex min-w-0 flex-1 items-center justify-between gap-2.5 sm:items-baseline sm:gap-3">
        {item.href ? (
          <a
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            className={`min-w-0 break-all rounded-sm text-[0.84rem] text-[var(--text)] no-underline decoration-[var(--border-hover)] underline-offset-4 hover:underline sm:truncate ${focusRing}`}
          >
            {item.subtitle}
          </a>
        ) : (
          <span className="min-w-0 break-words text-[0.84rem] text-[var(--text)] sm:truncate">
            {item.subtitle}
          </span>
        )}
        {item.copyText && (
          <button
            onClick={handleCopy}
            type="button"
            className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm bg-transparent px-1.5 text-[0.72rem] text-[var(--text-dim)] transition-colors hover:text-[var(--text)] ${focusRing}`}
            aria-label={copied ? `${item.title} copied` : `Copy ${item.title.toLowerCase()}`}
            aria-pressed={copied}
          >
            {copied ? (
              <>
                <FiCheck size={11} aria-hidden="true" />
                <span>copied</span>
              </>
            ) : (
              <>
                <FiCopy size={11} aria-hidden="true" />
                <span>copy</span>
              </>
            )}
          </button>
        )}
      </dd>
    </div>
  );
}

function Profiles() {
  return (
    <div>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {socialLinks.map((link) => {
          const IconComponent = iconMap[link.icon];
          return (
            <li key={link.id}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                title={link.description}
                aria-label={link.label}
                className={`group inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-[0.8rem] text-[var(--text-secondary)] no-underline transition-colors duration-200 hover:border-[var(--text-dim)] hover:text-[var(--text)] ${focusRing}`}
              >
                <IconComponent size={14} aria-hidden="true" />
                <span>{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ContactAside() {
  return (
    <aside className="flex min-w-0 flex-col" aria-label="Other ways to reach me">
      <div className="mb-6 flex flex-col gap-2 border-b border-[var(--border)] pb-5">
        <h3 className="m-0 font-display text-[1.5rem] font-medium tracking-[var(--tracking-tight)] text-[var(--text)]">
          Directly
        </h3>
        <p className="m-0 text-[0.82rem] leading-relaxed text-[var(--text-secondary)]">
          A call is thirty minutes. Write when there is a brief to read.
        </p>
      </div>

      {actionItems.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {actionItems.map((item) => (
            <ActionButton key={item.id} item={item} />
          ))}
        </div>
      )}

      {detailItems.length > 0 && (
        <div className="mt-8">
          <h4 className={sectionLabel}>Details</h4>
          <dl className="m-0">
            {detailItems.map((item) => (
              <DetailRow key={item.id} item={item} />
            ))}
          </dl>
        </div>
      )}

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <Profiles />
      </div>
    </aside>
  );
}

export default function Contacts() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [sectionRef, isInView] = useInView<HTMLDivElement>({ threshold: 0.08 });

  return (
    <section
      id="contact"
      className="relative z-10 overflow-x-clip border-t border-[var(--border)] bg-[var(--bg)]"
    >
      {/* Right-edge peeking hand-drawn portrait waving with a paper plane */}
      <div className="pointer-events-none hidden xl:flex xl:flex-col xl:items-end xl:absolute xl:right-0 xl:bottom-0 xl:z-10 xl:w-[clamp(200px,17vw,255px)]">
        <div
          className="relative mr-5 mb-1 max-w-[165px] rotate-[1.5deg] select-none"
          style={{
            fontFamily: "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 180 76"
            fill="none"
            className="pointer-events-none absolute -inset-x-3 -inset-y-1.5 h-[calc(100%+20px)] w-[calc(100%+24px)] text-[var(--text)]"
            preserveAspectRatio="none"
          >
            <path
              d="M16 10 C 56 6, 128 7, 164 11 C 173 13, 175 24, 174 40 C 173 54, 168 60, 154 61 C 142 62, 134 62, 128 62 C 132 68, 137 72, 142 74 C 128 71, 118 66, 110 62 C 74 62, 34 61, 16 58 C 7 56, 6 44, 7 30 C 8 18, 10 11, 16 10 Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <p className="relative m-0 px-3 py-1.5 text-[16px] font-bold leading-tight text-[var(--text)]">
            Say hi!
          </p>
        </div>

        <div className="relative aspect-[683/1025] w-full">
          <Image
            src="/images/contact-peeking.png"
            alt="Illustration of Vyacheslav waving with a folded paper plane"
            fill
            sizes="(max-width: 1440px) 210px, 255px"
            className={`object-contain object-right-bottom select-none ${
              isLight ? 'opacity-95' : 'invert opacity-90'
            }`}
          />
        </div>
      </div>

      <div
        ref={sectionRef}
        className={`relative mx-auto w-full max-w-[1400px] px-[4vw] py-24 transition-[opacity,transform] duration-700 ease-out max-[700px]:px-5 max-[700px]:py-16 xl:pr-[clamp(220px,19vw,275px)] ${isInView ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}
      >
        <header className="mb-14 grid grid-cols-[minmax(0,1fr)_minmax(260px,0.65fr)] items-end gap-10 max-[760px]:mb-10 max-[760px]:grid-cols-1 max-[760px]:gap-5">
          <div>
            <p className="mb-4 text-[0.78rem] text-[var(--text-dim)]">
              A good conversation starts somewhere
            </p>
            <div className="flex items-end gap-4">
              <h2 className="m-0 font-display text-[clamp(2.65rem,11vw,4rem)] font-semibold leading-[0.94] tracking-[-0.075em] text-[var(--text)] sm:text-[clamp(3rem,7vw,6rem)]">
                Let&apos;s talk.
              </h2>
              {/* Hand-drawn paper plane & dotted trail */}
              <svg
                aria-hidden="true"
                viewBox="0 0 110 54"
                width="92"
                height="46"
                fill="none"
                className="mb-1 hidden shrink-0 text-[var(--text-secondary)] sm:block"
              >
                <path
                  d="M4 46 C 22 42, 34 30, 48 26"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeDasharray="3.5 5"
                  strokeLinecap="round"
                />
                <path
                  d="M54 24 L 102 8 L 76 44 L 68 29 L 54 24 Z M 102 8 L 68 29 L 69 40 L 76 34"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <p className="m-0 max-w-[42ch] text-[clamp(0.95rem,1.25vw,1.05rem)] leading-[1.75] text-[var(--text-secondary)]">
            Have a project in mind, a role to discuss, or just want to say hello? Send a note — I
            usually reply within a day.
          </p>
        </header>

        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] items-start gap-x-16 gap-y-12 border-t border-[var(--border)] pt-8 max-[900px]:grid-cols-1 max-[900px]:gap-y-10">
          <div className="min-w-0">
            <ContactForm />
          </div>
          <ContactAside />
        </div>
      </div>
    </section>
  );
}
