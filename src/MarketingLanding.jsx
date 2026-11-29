import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-700.css'
import './landing-v2.css'
import { PRODUCT_NAME } from './product-config.js'

const SHOT = (name) => `/images/vitrine/${name}.webp?v=3`

const INVITE_SCREENS = [
  ['convite-capa', 'A capa', 'Tela inicial de um convite de exemplo, com a foto do casal, a data e o botão Confirmar presença'],
  ['convite-evento', 'O local', 'Bloco do evento com data, endereço, botão de localização e traje sugerido'],
  ['convite-presentes', 'Os presentes', 'Lista de presentes com fotos, valores e botão Presentear'],
  ['convite-fotos', 'As fotos', 'Galeria de fotos no convite'],
  ['convite-individual', 'A entrada', 'Convite individual com presença confirmada e QR code de entrada'],
]

const PANEL_ROWS = [
  ['painel-convidados', 'Convidados num lugar só', 'Cadastrem um a um ou por planilha, enviem o link de cada pessoa pelo WhatsApp e acompanhem quem respondeu.', 'Área Convidados do painel, com resumo de confirmações e lista de pessoas'],
  ['painel-presentes', 'Presentes direto no Pix de vocês', 'Usem as listas prontas ou criem os seus. O convidado escolhe e transfere do próprio banco para a chave do casal.', 'Área Presentes do painel, com a chave Pix e as formas de adicionar presentes'],
  ['painel-personalizar', 'O convite com a cara do casal', 'Fotos, tema, cores, letras e textos mudam com a prévia ao lado. Os convidados só veem depois que vocês publicam.', 'Área Personalizar do painel, com as opções do convite e a prévia ao lado'],
]

const THEMES = [
  ['tema-garden', 'Jardim'],
  ['tema-floral', 'Floral'],
  ['tema-beach', 'Praia'],
  ['tema-night', 'Noite'],
]

const DAY = [
  ['Portaria com QR code', 'A equipe lê o convite pelo celular e vê na hora se pode liberar. Funciona mesmo quando o sinal do salão falha.'],
  ['Visão do cerimonial', 'Dias que faltam, quantos confirmaram e quantos chegaram, sem acesso ao restante do painel.'],
  ['Planilha no fim da festa', 'Quem confirmou, quem chegou e quem entrou de última hora, pronta para abrir no Excel.'],
  ['Fotos dos convidados', 'Um QR code impresso leva à câmera. As fotos vão para o álbum privado do casal.'],
  ['Contas em dia', 'Fornecedores, valores, vencimentos e pagamentos anotados junto do casamento.'],
  ['Cada um com o seu link', 'O convite individual mostra só os eventos para os quais a pessoa foi chamada.'],
]

const STEPS = [
  ['Criem a conta', 'Informem os nomes e a data. O restante pode ficar para depois.'],
  ['Montem o convite', 'Escolham as fotos, o tema e os textos, e publiquem quando estiver do jeito de vocês.'],
  ['Enviem e acompanhem', 'Mandem o link de cada convidado e vejam as respostas chegando no painel.'],
]

const FAQ = [
  ['Os convidados precisam instalar um aplicativo?', 'Não. O convite abre direto pelo link, no navegador do celular.'],
  ['Como funciona o Pix dos presentes?', 'O casal publica uma chave Pix. O convidado escolhe os presentes e transfere o total pelo próprio banco, direto aos noivos. A plataforma não recebe nem confirma o pagamento.'],
  ['Como compartilho o convite?', 'Depois de publicar, enviem o link individual de cada convidado por mensagem. O endereço do casal também pode ser compartilhado.'],
  ['A equipe consegue conferir a entrada?', 'Sim. A equipe usa o leitor de QR code, registra entradas de última hora e consulta a lista do evento.'],
  ['Posso mudar o convite depois de enviar?', 'Sim. Editem no painel e publiquem. Os links já enviados passam a mostrar a versão nova.'],
]

function Phone({ name, alt, eager = false }) {
  return <div className="lp-phone"><img src={SHOT(name)} alt={alt} width="600" height="1200" loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>
}

function Browser({ name, alt, width = 1600, height = 1000, eager = false }) {
  return <div className="lp-browser"><span className="lp-browser-bar" aria-hidden="true"><i /><i /><i /></span><img src={SHOT(name)} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} /></div>
}

export default function MarketingLanding() {
  return <div className="lp">
    <a className="lp-skip" href="#conteudo">Ir para o conteúdo</a>
    <header className="lp-header">
      <div className="lp-bar">
        <a className="lp-brand" href="/" aria-label={PRODUCT_NAME}><img src="/images/branding/marca-meu-altar.png" alt="" width="44" height="44" /><span>{PRODUCT_NAME}</span></a>
        <nav aria-label="Principal">
          <a href="#convite">Convite</a>
          <a href="#painel">Painel</a>
          <a href="#temas">Temas</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <div className="lp-bar-actions"><a className="lp-enter" href="/painel">Entrar</a><a className="lp-btn" href="/cadastro">Criar meu site</a></div>
      </div>
    </header>
    <main id="conteudo">
      <section className="lp-hero" aria-labelledby="t-hero">
        <div className="lp-hero-copy">
          <h1 id="t-hero">Site de casamento com convite, presentes e <em>lista de convidados</em></h1>
          <p>Vocês escolhem as fotos e as cores. Cada convidado recebe o próprio link, confirma presença pelo celular e mostra o QR code na entrada.</p>
          <div className="lp-actions"><a className="lp-btn" href="/cadastro">Criar meu site</a><a className="lp-btn lp-btn-line" href="#convite">Ver um exemplo de convite</a></div>
        </div>
        <div className="lp-hero-art">
          <Browser name="convite-computador" width={1600} height={1000} alt="Site de casamento de exemplo aberto no computador" eager />
          <Phone name="convite-capa" alt="O mesmo convite aberto no celular" eager />
        </div>
      </section>

      <section className="lp-invite" id="convite" aria-labelledby="t-invite">
        <div className="lp-head">
          <h2 id="t-invite">O convite de Lívia &amp; Caio</h2>
          <p>É assim que os convidados veem no celular. Os nomes, a data, o local e as fotos são de exemplo.</p>
        </div>
        <ul className="lp-screens" tabIndex="0" aria-label="Telas do convite">
          {INVITE_SCREENS.map(([name, title, alt]) => <li key={name}><h3>{title}</h3><Phone name={name} alt={alt} /></li>)}
        </ul>
      </section>

      <section className="lp-panel" id="painel" aria-labelledby="t-panel">
        <div className="lp-head">
          <h2 id="t-panel">O painel dos noivos</h2>
          <p>Contagem regressiva, link do convite e os números do casamento logo na entrada. Os convidados e valores mostrados são de exemplo.</p>
        </div>
        <Browser name="painel-inicio" alt="Início do painel de um casamento de exemplo, com contagem regressiva e resumo de convidados, presentes, eventos e despesas" />
        {PANEL_ROWS.map(([name, title, text, alt]) => <div className="lp-row" key={name}>
          <div><h3>{title}</h3><p>{text}</p></div>
          <Browser name={name} alt={alt} />
        </div>)}
      </section>

      <section className="lp-themes" id="temas" aria-labelledby="t-themes">
        <div className="lp-head">
          <h2 id="t-themes">Escolham o tema de vocês</h2>
          <p>A mesma foto muda de clima com o tema e a paleta. Os nomes abaixo são de exemplo.</p>
        </div>
        <ul>{THEMES.map(([name, title]) => <li key={name}><Phone name={name} alt={`Exemplo de convite no tema ${title}`} /><h3>{title}</h3></li>)}</ul>
      </section>

      <section className="lp-day" aria-labelledby="t-day">
        <h2 id="t-day">Do primeiro convite ao fim da festa</h2>
        <ul>{DAY.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ul>
      </section>

      <section className="lp-steps" id="como-funciona" aria-labelledby="t-steps">
        <h2 id="t-steps">Como funciona</h2>
        <ol>{STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>

      <section className="lp-faq" id="duvidas" aria-labelledby="t-faq">
        <h2 id="t-faq">Dúvidas comuns</h2>
        <div>{FAQ.map(([question, answer]) => <details key={question} name="faq"><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="lp-closing" aria-labelledby="t-close">
        <img src="/images/fotos/fechamento.webp" alt="Casal de recém-casados caminhando de mãos dadas após a cerimônia" width="1800" height="1200" loading="lazy" decoding="async" />
        <div>
          <h2 id="t-close">Vamos preparar o convite de vocês?</h2>
          <div className="lp-actions"><a className="lp-btn lp-btn-light" href="/cadastro">Criar meu site</a><a className="lp-closing-link" href="/painel">Já tenho uma conta</a></div>
        </div>
      </section>
    </main>
    <footer className="lp-footer">
      <div className="lp-footer-top">
        <a className="lp-brand" href="/" aria-label={PRODUCT_NAME}><img src="/images/branding/marca-meu-altar.png" alt="" width="44" height="44" loading="lazy" /><span>{PRODUCT_NAME}</span></a>
        <nav aria-label="Rodapé">
          <a href="/cadastro">Criar meu site</a>
          <a href="/painel">Entrar</a>
          <a href="/ajuda">Ajuda</a>
        </nav>
        <p className="lp-contact"><strong>Henrique Souza</strong><a href="https://wa.me/5531988924409" target="_blank" rel="noreferrer">WhatsApp (31) 98892-4409</a></p>
      </div>
      <p className="lp-credits">Fotos ilustrativas: <a href="https://www.pexels.com/photo/bride-and-groom-kissing-passionately-7119190/" target="_blank" rel="noreferrer">Pavel Danilyuk</a>, <a href="https://www.pexels.com/photo/beautiful-wedding-bouquet-10074782/" target="_blank" rel="noreferrer">Melike B</a>, <a href="https://www.pexels.com/photo/romantic-outdoor-wedding-ceremony-under-floral-arch-37710821/" target="_blank" rel="noreferrer">Alexander Mass</a>, <a href="https://www.pexels.com/photo/forman-table-setting-in-a-reception-12317806/" target="_blank" rel="noreferrer">Key Notez</a>, <a href="https://www.pexels.com/photo/elegant-wedding-gift-wrapped-in-soft-ribbon-30151961/" target="_blank" rel="noreferrer">Letícia Alvares</a>, <a href="https://www.pexels.com/photo/elegant-wedding-flat-lay-with-invitations-34579982/" target="_blank" rel="noreferrer">Taylor Thompson</a> e <a href="https://www.pexels.com/photo/newlyweds-holding-hands-and-walking-together-19841050/" target="_blank" rel="noreferrer">Jonathan Borba</a>, via Pexels.</p>
    </footer>
  </div>
}
