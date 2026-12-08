import logoCp2eJr from '../assets/logo-cp2ejr.webp';
import { MEMBROS_EQUIPE, obterNomeCurto } from '../data/mockProjects';

function Navbar({
  paginaAtual,
  setPaginaAtual,
  setProjetoSelecionado,
  usuarioAtual = 'Samuel Zanebone',
}) {
  const membroAtual = MEMBROS_EQUIPE.find(
    (m) => m.nome.toLowerCase() === usuarioAtual.toLowerCase()
  );

  function irParaDashboard() {
    setPaginaAtual('dashboard');
    setProjetoSelecionado(null);
  }

  function irParaProjetos() {
    setPaginaAtual('projetos');
    setProjetoSelecionado(null);
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-esquerda">
          <button
            type="button"
            className="navbar-marca"
            onClick={irParaDashboard}
          >
            <span className="navbar-emblema">
              <img
                src={logoCp2eJr}
                alt="CP2eJr"
                width="806"
                height="397"
                className="navbar-logo"
              />
            </span>
            <span className="navbar-identidade">
              <span className="navbar-org">CP2eJr</span>
              <span className="navbar-barra" aria-hidden="true">
                /
              </span>
              <span className="navbar-titulo">Projetos Internos</span>
            </span>
          </button>

          <nav className="navbar-botoes" aria-label="Navegação principal">
            <button
              type="button"
              className={paginaAtual === 'dashboard' ? 'nav-btn ativo' : 'nav-btn'}
              aria-current={paginaAtual === 'dashboard' ? 'page' : undefined}
              onClick={irParaDashboard}
            >
              Visão Geral
            </button>

            <button
              type="button"
              className={paginaAtual === 'projetos' ? 'nav-btn ativo' : 'nav-btn'}
              aria-current={paginaAtual === 'projetos' ? 'page' : undefined}
              onClick={irParaProjetos}
            >
              Projetos
            </button>
          </nav>
        </div>

        <div
          className="navbar-usuario"
          title={`${usuarioAtual}${membroAtual ? ` · ${membroAtual.cargo}` : ''}`}
        >
          <span className="navbar-status-ponto" aria-hidden="true" />
          <span className="navbar-usuario-nome">
            {obterNomeCurto(usuarioAtual)}
          </span>
          {membroAtual && (
            <span className="navbar-usuario-cargo">{membroAtual.cargo}</span>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
