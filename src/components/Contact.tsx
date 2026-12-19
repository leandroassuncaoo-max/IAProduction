import { useState, type FormEvent, type ReactNode } from 'react';
import { Loader2, CheckCircle2, AlertCircle, MessageCircle, Mail, ArrowUpRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { whatsappLink, whatsappWith, SITE } from '@/lib/constants';
import RevealWords from '@/components/RevealWords';

/*
 * Contato: o diagnóstico em três perguntas.
 * Em vez de um formulário, a pessoa responde com botões (o que publicar, onde, com que frequência)
 * e vê o pedido se escrever sozinho, como um roteiro. No último passo entram os dados de contato.
 * O envio é o mesmo de antes: banco (Supabase) quando configurado, ou mensagem pronta no WhatsApp.
 */

type Status = 'idle' | 'loading' | 'success' | 'error';
/** text: como a resposta entra na frase do pedido. Uma opção pode virar mais de um item da lista. */
type Option = { label: string; text: string[] };

const UNSURE = 'Ainda não sei';
const QUESTIONS: { key: 'what' | 'where' | 'freq'; title: string; hint: string; multi: boolean; options: Option[] }[] = [
  {
    key: 'what',
    title: 'O que você quer publicar?',
    hint: 'Pode marcar mais de um.',
    multi: true,
    options: [
      { label: 'Redes sociais', text: ['vídeos para redes sociais'] },
      { label: 'Posicionamento no LinkedIn', text: ['vídeos de posicionamento'] },
      { label: 'Treinamentos', text: ['treinamentos'] },
      { label: 'Comunicação interna', text: ['comunicados internos'] },
      { label: 'Institucional e campanhas', text: ['vídeos institucionais', 'campanhas'] },
      { label: UNSURE, text: [] },
    ],
  },
  {
    key: 'where',
    title: 'Onde esses vídeos vão aparecer?',
    hint: 'Pode marcar mais de um.',
    multi: true,
    options: [
      { label: 'Instagram e TikTok', text: ['no Instagram', 'no TikTok'] },
      { label: 'LinkedIn', text: ['no LinkedIn'] },
      { label: 'YouTube', text: ['no YouTube'] },
      { label: 'Plataforma de treinamento', text: ['na plataforma de treinamento'] },
      { label: 'Canais internos', text: ['nos canais internos'] },
      { label: UNSURE, text: [] },
    ],
  },
  {
    key: 'freq',
    title: 'Com que frequência?',
    hint: 'Escolha uma opção.',
    multi: false,
    options: [
      { label: 'Um vídeo para testar', text: ['começando por um vídeo piloto'] },
      { label: 'Toda semana', text: ['toda semana'] },
      { label: 'Todo mês', text: ['todo mês'] },
      { label: UNSURE, text: [] },
    ],
  },
];
const STEPS = QUESTIONS.length + 1; // as três perguntas e o contato

/** "a, b e c" */
const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentVia, setSentVia] = useState<'form' | 'whatsapp'>('form');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({ what: [], where: [], freq: [] });

  const texts = (key: string) =>
    QUESTIONS.find((q) => q.key === key)!
      .options.filter((o) => answers[key].includes(o.label))
      .flatMap((o) => o.text);
  const what = list(texts('what'));
  const where = list(texts('where'));
  const freq = texts('freq')[0] ?? '';
  const sentence = `Quero publicar ${what || 'vídeos'}${where ? ` ${where}` : ''}${freq ? `, ${freq}` : ''}.`;

  function toggle(key: string, label: string, multi: boolean) {
    setAnswers((prev) => {
      const cur = prev[key];
      let next: string[];
      if (!multi || label === UNSURE) next = cur.includes(label) ? [] : [label];
      else next = cur.includes(label) ? cur.filter((l) => l !== label) : [...cur.filter((l) => l !== UNSURE), label];
      return { ...prev, [key]: next };
    });
  }

  function reset() {
    setStatus('idle');
    setStep(0);
    setAnswers({ what: [], where: [], freq: [] });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Enter nas perguntas avança; só o último passo envia.
    if (step < STEPS - 1) {
      if (answers[QUESTIONS[step].key].length > 0) setStep(step + 1);
      return;
    }
    setStatus('loading');
    setErrorMsg('');

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const company = String(data.get('company') || '').trim();
    const note = String(data.get('message') || '').trim();

    if (!name || !email) {
      setStatus('error');
      setErrorMsg('Preencha pelo menos o nome e o e-mail.');
      return;
    }

    // O cliente do banco só é baixado aqui, na hora do envio, para não pesar no carregamento da página.
    const { supabase } = await import("@/lib/supabase");

    // Sem banco configurado, o pedido vira uma mensagem pronta no WhatsApp.
    if (!supabase) {
      const lines = [
        'Olá! Vim pelo site da Takeia e quero um diagnóstico.',
        '',
        sentence,
        '',
        `Nome: ${name}`,
        `E-mail: ${email}`,
        phone ? `Telefone: ${phone}` : null,
        company ? `Empresa: ${company}` : null,
        note ? `Mais detalhes: ${note}` : null,
      ].filter((l): l is string => l !== null);
      window.open(whatsappWith(lines.join('\n')), '_blank', 'noopener,noreferrer');
      setSentVia('whatsapp');
      setStatus('success');
      return;
    }

    const { error } = await supabase.from('leads').insert({
      name,
      email,
      phone: phone || null,
      company: company || null,
      service: answers.what.join(', ') || null,
      message: [sentence, note].filter(Boolean).join('\n\n'),
      source: 'website',
    });

    if (error) {
      setStatus('error');
      setErrorMsg('Não deu para enviar agora. Tente de novo daqui a pouco ou fale com a gente no WhatsApp.');
      return;
    }

    setSentVia('form');
    setStatus('success');
  }

  const question = QUESTIONS[step];
  const canAdvance = question ? answers[question.key].length > 0 : true;

  return (
    <section id="contato" className="section-py relative overflow-hidden">
      <div className="pointer-events-none absolute -right-40 top-48 h-[560px] w-[560px] rounded-full bg-rec-500/[0.12] blur-[140px]" />

      <div className="container-px relative">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* Esquerda: chamada e canais diretos */}
          <div className="reveal flex flex-col">
            <span className="eyebrow">
              <span className="eyebrow-dot animate-blink" />
              Contato
            </span>
            <h2 className="heading-xl mt-6 text-balance">
              <RevealWords>
                Pronto para o <span className="accent-serif text-rec-400">primeiro take?</span>
              </RevealWords>
            </h2>
            <p className="body-lg mt-6 max-w-lg">
              Três perguntas rápidas e a gente volta com um diagnóstico e uma proposta, sem custo. Se preferir, chame no
              WhatsApp.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:mt-auto lg:pt-12">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 p-5 transition-colors hover:border-success-500/40 hover:bg-white/[0.03]"
              >
                <span className="flex items-center gap-3.5">
                  <MessageCircle className="h-5 w-5 shrink-0 text-success-400" />
                  <span>
                    <span className="block font-semibold text-paper">WhatsApp</span>
                    <span className="block text-xs text-stone-500">Resposta rápida em horário comercial</span>
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-500 transition-colors group-hover:text-paper" />
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 p-5 transition-colors hover:border-rec-500/40 hover:bg-white/[0.03]"
              >
                <span className="flex min-w-0 items-center gap-3.5">
                  <Mail className="h-5 w-5 shrink-0 text-rec-400" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-paper">E-mail</span>
                    <span className="block truncate text-xs text-stone-500">{SITE.email}</span>
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-500 transition-colors group-hover:text-paper" />
              </a>
            </div>
          </div>

          {/* Direita: o diagnóstico */}
          <div className="reveal relative rounded-3xl border border-white/10 bg-ink-900 p-6 sm:p-10">
            {status === 'success' ? (
              <div className="flex h-full min-h-[24rem] flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-14 w-14 text-success-400" />
                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-paper">
                  {sentVia === 'whatsapp' ? 'Falta só enviar!' : 'Recebemos seu pedido!'}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-stone-400">
                  {sentVia === 'whatsapp'
                    ? 'Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em enviar. Respondemos em até 1 dia útil.'
                    : 'Vamos responder em até 1 dia útil com o diagnóstico e a proposta.'}
                </p>
                <button type="button" onClick={reset} className="btn-secondary mt-6">
                  Fazer outro pedido
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate={step < STEPS - 1}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold tracking-tight text-paper">Diagnóstico gratuito</h3>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-stone-400" aria-live="polite">
                    {step + 1} de {STEPS}
                  </span>
                </div>
                <div className="mt-4 flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: STEPS }, (_, i) => (
                    <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-rec-500' : 'bg-white/10'}`} />
                  ))}
                </div>

                {/* O pedido, escrito como um roteiro, conforme as respostas. */}
                <div className="mt-6 rounded-2xl bg-paper p-5 text-ink-950">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Seu pedido · rascunho</p>
                  <p className="mt-2 font-serif text-xl leading-snug sm:text-[1.45rem]" aria-live="polite">
                    Quero publicar <Blank filled={what} placeholder="o quê" />
                    {(where || step >= 1) && (
                      <>
                        {' '}
                        <Blank filled={where} placeholder="onde" />
                      </>
                    )}
                    {(freq || step >= 2) && (
                      <>
                        , <Blank filled={freq} placeholder="com que frequência" />
                      </>
                    )}
                    .
                  </p>
                </div>

                <div className="mt-7 min-h-[15.5rem]">
                  {question ? (
                    <fieldset key={question.key} className="diag-step">
                      <legend className="font-display text-lg font-semibold tracking-tight text-paper sm:text-xl">{question.title}</legend>
                      <p className="mt-1 text-sm text-stone-500">{question.hint}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {question.options.map((o) => {
                          const on = answers[question.key].includes(o.label);
                          return (
                            <button
                              key={o.label}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggle(question.key, o.label, question.multi)}
                              className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 ${
                                on ? 'border-rec-500 bg-rec-500 text-ink-950' : 'border-white/15 text-stone-300 hover:border-white/40 hover:text-paper'
                              }`}
                            >
                              {o.label}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ) : (
                    <div className="diag-step space-y-4">
                      <p className="font-display text-lg font-semibold tracking-tight text-paper sm:text-xl">Para onde mandamos o diagnóstico?</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Nome*" htmlFor="name">
                          <input id="name" name="name" type="text" required autoComplete="name" className="form-input" placeholder="Seu nome" />
                        </Field>
                        <Field label="E-mail*" htmlFor="email">
                          <input id="email" name="email" type="email" required autoComplete="email" className="form-input" placeholder="voce@empresa.com" />
                        </Field>
                        <Field label="WhatsApp" htmlFor="phone">
                          <input id="phone" name="phone" type="tel" autoComplete="tel" className="form-input" placeholder="(11) 99999-9999" />
                        </Field>
                        <Field label="Empresa" htmlFor="company">
                          <input id="company" name="company" type="text" autoComplete="organization" className="form-input" placeholder="Nome da empresa" />
                        </Field>
                      </div>
                      <Field label="Quer contar mais alguma coisa? (opcional)" htmlFor="message">
                        <textarea id="message" name="message" rows={2} className="form-input resize-none" />
                      </Field>
                    </div>
                  )}
                </div>

                {status === 'error' && (
                  <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-error-500/30 bg-error-500/10 p-3 text-sm text-error-400">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={step === 0}
                    className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-stone-400 transition-colors hover:text-paper disabled:invisible"
                  >
                    <ArrowLeft className="h-4 w-4" /> Voltar
                  </button>
                  {step < STEPS - 1 ? (
                    <button type="button" onClick={() => setStep(step + 1)} disabled={!canAdvance} className="btn-light disabled:cursor-not-allowed disabled:opacity-40">
                      Continuar <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-70">
                      {status === 'loading' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
                        </>
                      ) : (
                        <>
                          Pedir diagnóstico <ArrowUpRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p className="mt-4 text-center text-xs text-stone-500">Respondemos em até 1 dia útil. Não compartilhamos seus dados com ninguém.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Lacuna do pedido: sublinhada e apagada enquanto vazia, em coral quando preenchida. */
function Blank({ filled, placeholder }: { filled: string; placeholder: string }) {
  return filled ? (
    <span className="text-rec-700">{filled}</span>
  ) : (
    <span className="border-b-2 border-dashed border-ink-950/40 text-ink-950/60">{placeholder}</span>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-stone-400">
        {label}
      </label>
      {children}
    </div>
  );
}
