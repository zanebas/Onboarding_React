import { useState } from 'react';
import { ArrowRight, Heart, MessageSquare } from 'lucide-react';
import {
  MEMBROS_EQUIPE,
  estaAtrasado,
  obterNomeCurto,
  ordenarProjetosPorPrioridade,
} from '../data/mockProjects';

const CARGO_POR_NOME = Object.fromEntries(
  MEMBROS_EQUIPE.map((m) => [m.nome.toLowerCase(), m.cargo])
);

const PALETA_MEMBROS = ['#4F75FF', '#A78BFA', '#F5B83D', '#34D399', '#38BDF8'];

const COR_POR_MEMBRO = Object.fromEntries(
  MEMBROS_EQUIPE.map((m, idx) => [
    m.nome.toLowerCase(),
    PALETA_MEMBROS[idx % PALETA_MEMBROS.length],
  ])
);

function obterCorMembro(nome) {
  return COR_POR_MEMBRO[String(nome ?? '').toLowerCase()] ?? '#858A96';
}

function AnelExecucao({ valor, nomeProjeto }) {
  const pct = Math.max(0, Math.min(100, valor ?? 0));
  const raio = 6.5;
  const circunferencia = 2 * Math.PI * raio;
  const deslocamento = circunferencia - (pct / 100) * circunferencia;
  const concluido = pct === 100;

  return (
    <div
      className="vg-execucao"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Progresso de ${nomeProjeto}`}
    >
      <svg
        className="vg-anel-svg"
        width="18"
        height="18"
        viewBox="0 0 18 18"
        aria-hidden="true"
      >
        <circle
          className="vg-anel-trilha"
          cx="9"
          cy="9"
          r={raio}
          fill="none"
          strokeWidth="2"
        />
        {pct > 0 && (
          <circle
            className={
              concluido
                ? 'vg-anel-progresso vg-anel-concluido'
                : 'vg-anel-progresso'
            }
            cx="9"
            cy="9"
            r={raio}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circunferencia}
            strokeDashoffset={deslocamento}
            transform="rotate(-90 9 9)"
          />
        )}
      </svg>
      <span className="vg-pct">{pct}%</span>
    </div>
  );
}

function Dashboard({
  projetos,
  usuarioAtual = 'Samuel Zanebone',
  feedAtividades,
  onAdicionarPostFeed,
  onCurtirFeed,
  onComentarFeed,
  onCurtirComentario,
  onAbrirProjeto,
  irParaProjetos,
}) {
  const [novoPost, setNovoPost] = useState('');
  const [filtroEntregas, setFiltroEntregas] = useState('todas');
  const [comentariosAbertos, setComentariosAbertos] = useState({ 1: true });
  const [textoComentarios, setTextoComentarios] = useState({});

  const projetosPorNome = new Map(projetos.map((p) => [p.nome, p]));

  const equipe = MEMBROS_EQUIPE.map((membro) => {
    const alocados = projetos.filter(
      (p) =>
        p.membrosAlocados?.some(
          (alocado) => alocado.toLowerCase() === membro.nome.toLowerCase()
        ) || p.gerente.toLowerCase() === membro.nome.toLowerCase()
    );
    const unicos = Array.from(new Map(alocados.map((p) => [p.id, p])).values());
    const ativos = unicos.filter((p) => p.status !== 'Entregue').length;
    return {
      ...membro,
      projetosAlocados: unicos,
      ativosCount: ativos,
    };
  });

  const emAndamento = ordenarProjetosPorPrioridade(projetos).filter(
    (p) => p.status !== 'Entregue'
  );
  const atrasadosCount = emAndamento.filter((p) => estaAtrasado(p)).length;
  const altaPrioCount = emAndamento.filter(
    (p) => p.prioridade === 'Alta'
  ).length;
  const entreguesCount = projetos.filter((p) => p.status === 'Entregue').length;

  const totalTarefas = projetos.reduce((acc, p) => acc + p.tarefas.length, 0);
  const tarefasConcluidas = projetos.reduce(
    (acc, p) => acc + p.tarefas.filter((t) => t.concluida).length,
    0
  );
  const tarefasPendentes = totalTarefas - tarefasConcluidas;

  const taxaTarefas = totalTarefas
    ? Math.round((tarefasConcluidas / totalTarefas) * 100)
    : 0;
  const taxaEntrega = projetos.length
    ? Math.round((entreguesCount / projetos.length) * 100)
    : 0;
  const emDiaCount = Math.max(0, emAndamento.length - atrasadosCount);

  const entregasFiltradas = emAndamento.filter((p) => {
    if (filtroEntregas === 'atrasadas') return estaAtrasado(p);
    if (filtroEntregas === 'alta') return p.prioridade === 'Alta';
    return true;
  });

  function handlePublicarFeed(e) {
    e.preventDefault();
    const texto = novoPost.trim();
    if (!texto) return;
    onAdicionarPostFeed(texto);
    setNovoPost('');
  }

  function handleKeyDownNovoPost(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      e.currentTarget.form?.requestSubmit();
    }
  }

  function alternarComentarios(itemId) {
    setComentariosAbertos((atuais) => ({
      ...atuais,
      [itemId]: !atuais[itemId],
    }));
  }

  function handleEnviarComentario(e, itemId) {
    e.preventDefault();
    const texto = (textoComentarios[itemId] || '').trim();
    if (!texto) return;
    onComentarFeed(itemId, texto);
    setTextoComentarios((atuais) => ({ ...atuais, [itemId]: '' }));
    setComentariosAbertos((atuais) => ({ ...atuais, [itemId]: true }));
  }

  function handleCliqueLinhaEntrega(e, projeto) {
    if (e.target.closest('button, a, input, select')) return;
    if (window.getSelection()?.toString()) return;
    onAbrirProjeto?.(projeto);
  }

  return (
    <div className="vg-pagina">
      {/* 1. Panorama Editorial Assimétrico */}
      <section className="vg-panorama" aria-label="Panorama operacional">
        <div className="vg-panorama-principal">
          <div className="vg-eyebrow">
            <span>Panorama operacional</span>
          </div>

          <div className="vg-hero-metrica">
            <strong className="vg-hero-numero">{emAndamento.length}</strong>
            <div className="vg-hero-descricao">
              <h1>
                {emAndamento.length === 1
                  ? 'entrega ativa'
                  : 'entregas ativas'}
              </h1>
              <p>
                {atrasadosCount > 0 ? (
                  <>
                    <span className="vg-texto-alerta">
                      {atrasadosCount}{' '}
                      {atrasadosCount === 1
                        ? 'com prazo vencido'
                        : 'com prazo vencido'}
                    </span>{' '}
                    de {projetos.length} projetos no portfólio
                  </>
                ) : (
                  <>Cronograma em dia em todos os {projetos.length} projetos</>
                )}
              </p>
            </div>
          </div>

          <div className="vg-espectro-bloco">
            <div className="vg-espectro-barra" aria-hidden="true">
              {emDiaCount > 0 && (
                <span
                  className="vg-espectro-seg seg-no-prazo"
                  style={{ flex: emDiaCount }}
                />
              )}
              {atrasadosCount > 0 && (
                <span
                  className="vg-espectro-seg seg-atraso"
                  style={{ flex: atrasadosCount }}
                />
              )}
              {entreguesCount > 0 && (
                <span
                  className="vg-espectro-seg seg-entregue"
                  style={{ flex: entreguesCount }}
                />
              )}
            </div>

            <div className="vg-espectro-legenda">
              {emDiaCount > 0 && (
                <span className="vg-legenda-item">
                  <i className="ponto-no-prazo" aria-hidden="true" />
                  {emDiaCount} no prazo
                </span>
              )}
              {atrasadosCount > 0 && (
                <span className="vg-legenda-item">
                  <i className="ponto-atraso" aria-hidden="true" />
                  {atrasadosCount} em atraso
                </span>
              )}
              <span className="vg-legenda-item">
                <i className="ponto-entregue" aria-hidden="true" />
                {entreguesCount}{' '}
                {entreguesCount === 1 ? 'entregue' : 'entregues'}
              </span>
            </div>
          </div>
        </div>

        <div className="vg-panorama-lateral">
          <div className="vg-topo-acao">
            <button
              type="button"
              className="vg-link-projetos"
              onClick={irParaProjetos}
            >
              <span>Ver todos os projetos</span>
              <ArrowRight size={14} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          <div className="vg-stats-dupla">
            <div className="vg-stat-bloco">
              <span className="vg-stat-rotulo">Backlog de tarefas</span>
              <div className="vg-stat-valor-linha">
                <strong className="vg-stat-numero">{tarefasPendentes}</strong>
                <span className="vg-stat-fracao">/{totalTarefas}</span>
              </div>
              <span className="vg-stat-apoio">
                {tarefasConcluidas} concluídas · {taxaTarefas}% executado
              </span>
            </div>

            <div className="vg-stat-bloco">
              <span className="vg-stat-rotulo">Projetos entregues</span>
              <div className="vg-stat-valor-linha">
                <strong className="vg-stat-numero">{entreguesCount}</strong>
              </div>
              <span className="vg-stat-apoio">
                {taxaEntrega}% do portfólio concluído
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Entregas em Andamento — Superfície Principal */}
      <section className="vg-secao-entregas" aria-labelledby="vg-titulo-entregas">
        <div className="vg-entregas-topo">
          <div className="vg-entregas-titulo">
            <h2 id="vg-titulo-entregas">Entregas em andamento</h2>
            <span className="vg-entregas-sub">
              {entregasFiltradas.length}{' '}
              {entregasFiltradas.length === 1 ? 'listada' : 'listadas'}
            </span>
          </div>

          <div
            className="vg-filtros"
            role="tablist"
            aria-label="Filtrar entregas"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'todas'}
              className={
                filtroEntregas === 'todas'
                  ? 'vg-filtro-btn ativo'
                  : 'vg-filtro-btn'
              }
              onClick={() => setFiltroEntregas('todas')}
            >
              Todas <span>{emAndamento.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'atrasadas'}
              className={
                filtroEntregas === 'atrasadas'
                  ? 'vg-filtro-btn ativo'
                  : 'vg-filtro-btn'
              }
              onClick={() => setFiltroEntregas('atrasadas')}
            >
              Em atraso <span>{atrasadosCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'alta'}
              className={
                filtroEntregas === 'alta'
                  ? 'vg-filtro-btn ativo'
                  : 'vg-filtro-btn'
              }
              onClick={() => setFiltroEntregas('alta')}
            >
              Alta prioridade <span>{altaPrioCount}</span>
            </button>
          </div>
        </div>

        <div className="vg-ledger">
          {entregasFiltradas.length === 0 ? (
            <div className="vg-vazio">
              Nenhuma entrega encontrada para este filtro.
            </div>
          ) : (
            <div className="vg-tabela-scroll">
              <div
                className="vg-tabela"
                role="table"
                aria-label="Entregas em andamento"
              >
                <div className="vg-tabela-head" role="row">
                  <span role="columnheader">Projeto</span>
                  <span role="columnheader">Responsável</span>
                  <span role="columnheader">Prazo</span>
                  <span role="columnheader">Prioridade</span>
                  <span role="columnheader" className="vg-col-fim">
                    Execução
                  </span>
                </div>

                <div className="vg-tabela-body" role="rowgroup">
                  {entregasFiltradas.map((projeto) => {
                    const atrasado = estaAtrasado(projeto);
                    const progresso = projeto.progresso ?? 0;
                    const prioSlug =
                      projeto.prioridade === 'Alta'
                        ? 'alta'
                        : projeto.prioridade === 'Baixa'
                          ? 'baixa'
                          : 'media';

                    return (
                      <div
                        key={projeto.id}
                        role="row"
                        className={
                          atrasado
                            ? 'vg-linha vg-linha-atrasada'
                            : 'vg-linha'
                        }
                        onClick={(e) => handleCliqueLinhaEntrega(e, projeto)}
                      >
                        <div role="cell" className="vg-cel-projeto">
                          <button
                            type="button"
                            className="vg-projeto-btn"
                            onClick={() => onAbrirProjeto?.(projeto)}
                          >
                            <span className="vg-projeto-nome">
                              {projeto.nome}
                            </span>
                            <ArrowRight
                              size={13}
                              strokeWidth={2}
                              className="vg-linha-seta"
                              aria-hidden="true"
                            />
                          </button>
                          <span
                            className="vg-projeto-cliente"
                            title={projeto.cliente}
                          >
                            {projeto.cliente}
                          </span>
                        </div>

                        <div role="cell" className="vg-cel-responsavel">
                          <span
                            className="vg-marca-membro"
                            style={{
                              backgroundColor: obterCorMembro(projeto.gerente),
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="vg-responsavel-texto"
                            title={projeto.gerente}
                          >
                            {obterNomeCurto(projeto.gerente)}
                          </span>
                        </div>

                        <div role="cell" className="vg-cel-prazo">
                          <span
                            className={
                              atrasado
                                ? 'vg-prazo-data atrasado'
                                : 'vg-prazo-data'
                            }
                          >
                            {projeto.dataEntrega}
                          </span>
                          {atrasado && (
                            <span className="vg-prazo-status">em atraso</span>
                          )}
                        </div>

                        <div role="cell" className="vg-cel-prio">
                          <span className={`vg-prio vg-prio-${prioSlug}`}>
                            {projeto.prioridade}
                          </span>
                        </div>

                        <div role="cell" className="vg-cel-exec vg-col-fim">
                          <AnelExecucao
                            valor={progresso}
                            nomeProjeto={projeto.nome}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Área Inferior Assimétrica: Mural (Changelog) + Equipe */}
      <div className="vg-workspace-inferior">
        <section className="vg-mural" aria-labelledby="vg-titulo-mural">
          <header className="vg-subsecao-topo">
            <h2 id="vg-titulo-mural">Mural de atualizações</h2>
            <span>Registro recente da equipe</span>
          </header>

          <form className="vg-composer" onSubmit={handlePublicarFeed}>
            <label htmlFor="novo-post-feed" className="sr-only">
              Publicar atualização no mural
            </label>
            <textarea
              id="novo-post-feed"
              name="novoPost"
              rows={2}
              placeholder="Escreva uma atualização..."
              value={novoPost}
              onChange={(e) => setNovoPost(e.target.value)}
              onKeyDown={handleKeyDownNovoPost}
            />
            <div className="vg-composer-barra">
              <span className="vg-composer-autor">
                <i
                  className="vg-marca-membro"
                  style={{ backgroundColor: obterCorMembro(usuarioAtual) }}
                  aria-hidden="true"
                />
                {obterNomeCurto(usuarioAtual)}
              </span>
              <button
                type="submit"
                className="vg-btn-publicar"
                disabled={!novoPost.trim()}
              >
                Publicar
              </button>
            </div>
          </form>

          <div className="vg-changelog">
            {feedAtividades.map((item, idx) => {
              const aberto = !!comentariosAbertos[item.id];
              const totalComentarios = item.comentarios?.length ?? 0;
              const cargoAutor = CARGO_POR_NOME[item.autor.toLowerCase()];
              const primeiroNome = item.autor.split(' ')[0];
              const recente = idx === 0;

              return (
                <article key={item.id} className="vg-nota">
                  <div className="vg-nota-eixo" aria-hidden="true">
                    <span
                      className={
                        recente
                          ? 'vg-nodo-timeline vg-nodo-recente'
                          : 'vg-nodo-timeline'
                      }
                      style={
                        recente
                          ? { borderColor: obterCorMembro(item.autor) }
                          : undefined
                      }
                    />
                    {idx < feedAtividades.length - 1 && (
                      <span className="vg-fio-timeline" />
                    )}
                  </div>

                  <div className="vg-nota-conteudo">
                    <header className="vg-nota-meta">
                      <div className="vg-nota-autor-linha">
                        <strong title={item.autor}>
                          {obterNomeCurto(item.autor)}
                        </strong>
                        {cargoAutor && (
                          <span className="vg-nota-cargo">{cargoAutor}</span>
                        )}
                      </div>
                      <time className="vg-nota-tempo">{item.tempo}</time>
                    </header>

                    <p className="vg-nota-texto">{item.texto}</p>

                    <div className="vg-nota-acoes">
                      <button
                        type="button"
                        className={
                          item.curtido
                            ? 'vg-reacao-btn curtido'
                            : 'vg-reacao-btn'
                        }
                        aria-pressed={item.curtido}
                        onClick={() => onCurtirFeed(item.id)}
                      >
                        <Heart
                          size={13}
                          strokeWidth={1.8}
                          fill={item.curtido ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>{item.curtidas}</span>
                      </button>

                      <button
                        type="button"
                        className={
                          aberto ? 'vg-reacao-btn ativo' : 'vg-reacao-btn'
                        }
                        aria-expanded={aberto}
                        aria-controls={`comentarios-feed-${item.id}`}
                        onClick={() => alternarComentarios(item.id)}
                      >
                        <MessageSquare
                          size={13}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>
                          {totalComentarios > 0
                            ? `${totalComentarios} ${totalComentarios === 1 ? 'resposta' : 'respostas'}`
                            : 'Responder'}
                        </span>
                      </button>
                    </div>

                    {aberto && (
                      <div
                        id={`comentarios-feed-${item.id}`}
                        className="vg-thread"
                      >
                        {totalComentarios > 0 && (
                          <div className="vg-thread-lista">
                            {item.comentarios.map((c) => (
                              <div key={c.id} className="vg-resposta">
                                <div className="vg-resposta-cabecalho">
                                  <span
                                    className="vg-marca-membro"
                                    style={{
                                      backgroundColor: obterCorMembro(c.autor),
                                    }}
                                    aria-hidden="true"
                                  />
                                  <strong title={c.autor}>
                                    {obterNomeCurto(c.autor)}
                                  </strong>
                                  <span className="vg-resposta-tempo">
                                    {c.tempo}
                                  </span>

                                  <button
                                    type="button"
                                    className={
                                      c.curtido
                                        ? 'vg-curtir-resposta curtido'
                                        : 'vg-curtir-resposta'
                                    }
                                    aria-pressed={c.curtido}
                                    aria-label={`Curtir resposta de ${c.autor}`}
                                    onClick={() =>
                                      onCurtirComentario(item.id, c.id)
                                    }
                                  >
                                    <Heart
                                      size={11}
                                      strokeWidth={1.8}
                                      fill={c.curtido ? 'currentColor' : 'none'}
                                      aria-hidden="true"
                                    />
                                    <span>{c.curtidas}</span>
                                  </button>
                                </div>
                                <p className="vg-resposta-texto">{c.texto}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          className="vg-form-resposta"
                          onSubmit={(e) => handleEnviarComentario(e, item.id)}
                        >
                          <label
                            htmlFor={`input-comentario-${item.id}`}
                            className="sr-only"
                          >
                            Responder publicação de {item.autor}
                          </label>
                          <input
                            id={`input-comentario-${item.id}`}
                            name="comentario"
                            type="text"
                            placeholder={`Responder a ${primeiroNome}...`}
                            value={textoComentarios[item.id] || ''}
                            onChange={(e) =>
                              setTextoComentarios((atuais) => ({
                                ...atuais,
                                [item.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="submit"
                            className="vg-btn-responder"
                            disabled={
                              !(textoComentarios[item.id] || '').trim()
                            }
                          >
                            Enviar
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Coluna Direita: Alocação da Equipe sem avatares circulares repetitivos */}
        <aside className="vg-equipe" aria-labelledby="vg-titulo-equipe">
          <header className="vg-subsecao-topo">
            <h2 id="vg-titulo-equipe">Alocação da equipe</h2>
            <span>{equipe.length} integrantes</span>
          </header>

          <div className="vg-equipe-matriz">
            {equipe.map((membro) => {
              const ehUsuarioAtual =
                membro.nome.toLowerCase() === usuarioAtual.toLowerCase();

              return (
                <div key={membro.id} className="vg-pessoa">
                  <div className="vg-pessoa-linha">
                    <div className="vg-pessoa-id">
                      <span
                        className="vg-marca-membro vg-marca-maior"
                        style={{
                          backgroundColor: obterCorMembro(membro.nome),
                        }}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="vg-pessoa-nome-wrap">
                          <span
                            className="vg-pessoa-nome"
                            title={membro.nome}
                          >
                            {obterNomeCurto(membro.nome)}
                          </span>
                          {ehUsuarioAtual && (
                            <span className="vg-selo-voce">você</span>
                          )}
                        </div>
                        <span className="vg-pessoa-cargo">{membro.cargo}</span>
                      </div>
                    </div>

                    <span className="vg-pessoa-carga">
                      <strong>{membro.ativosCount}</strong>{' '}
                      {membro.ativosCount === 1 ? 'ativo' : 'ativos'}
                    </span>
                  </div>

                  {membro.projetosAlocados.length > 0 && (
                    <div className="vg-pessoa-projetos">
                      {membro.projetosAlocados.map((proj) => {
                        const concluido = proj.status === 'Entregue';
                        const refProjeto =
                          projetosPorNome.get(proj.nome) ?? proj;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            className={
                              concluido
                                ? 'vg-projeto-link-tag concluido'
                                : 'vg-projeto-link-tag'
                            }
                            title={`Abrir ${proj.nome} (${proj.status})`}
                            onClick={() => onAbrirProjeto?.(refProjeto)}
                          >
                            {proj.nome}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;
