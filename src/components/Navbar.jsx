import logoCp2eJr from '../assets/logo-cp2ejr.webp';
import { MEMBROS_EQUIPE, obterIniciais } from '../data/mockProjects';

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
            <img
              src={logoCp2eJr}
              alt="Logo CP2eJr"
              width="806"
              height="397"
              className="navbar-logo"
            />
            <span className="navbar-divisor" aria-hidden="true" />
            <span className="navbar-titulo">Projetos Internos</span>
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
          <span className="navbar-avatar" aria-hidden="true">
            {obterIniciais(usuarioAtual)}
          </span>
          <span className="navbar-usuario-nome">{usuarioAtual}</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
