import { Crown, FileSpreadsheet, ListChecks, MessageCircle, Settings2, Users } from 'lucide-react'
import './guest-sections.css'

const SECTIONS = [
  ['list', 'Lista', Users, 'Quem vocês convidaram', 'Adicionem uma pessoa ou várias por arquivo e toquem em “Convite” para pegar o link e o QR code dela.'],
  ['answers', 'Confirmações', ListChecks, 'Quem vai à festa', 'Aprovem acompanhantes, vejam as respostas e anotem quem respondeu por telefone ou mensagem.'],
  ['sheet', 'Planilha', FileSpreadsheet, 'Planilha de presença', 'Quem confirmou, quem chegou pelo QR code ou pelo registro da portaria e quem entrou de última hora. Baixem no fim da festa para contar.'],
  ['godparents', 'Padrinhos', Crown, 'Recados para padrinhos e madrinhas', 'Enviem tarefas e combinados. Antes, marquem a pessoa como padrinho ou madrinha na Lista.'],
  ['messages', 'Recados', MessageCircle, 'Mensagens deixadas no convite', 'Só aparecem no convite os recados que vocês aprovarem.'],
  ['rules', 'Regras', Settings2, 'Acompanhantes e acessos', 'Escolham se o convidado pode levar alguém e bloqueiem o acesso de uma pessoa, se precisar.'],
]

export default function GuestSections({ value, onChange, summary, pending }) {
  const current = SECTIONS.find(([id]) => id === value) || SECTIONS[0]
  return <div className="guest-sections">
    <ul className="guest-summary" aria-label="Resumo dos convidados">{summary.map((item) => <li key={item.label} className={item.highlight ? 'guest-summary-highlight' : undefined}><button type="button" onClick={() => onChange(item.section)}><strong>{item.value}</strong><span>{item.label}</span></button></li>)}</ul>
    <div className="guest-section-tabs" role="tablist" aria-label="O que fazer com os convidados">{SECTIONS.map(([id, label, Icon]) => <button type="button" role="tab" key={id} aria-selected={current[0] === id} onClick={() => onChange(id)}><Icon size={20} aria-hidden="true" /> {label}{id === 'answers' && pending > 0 && <em aria-label={`${pending} para aprovar`}>{pending}</em>}</button>)}</div>
    <div className="guest-section-help"><h2>{current[3]}</h2><p>{current[4]}</p></div>
  </div>
}
